import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, MousePointer2, Share2 } from 'lucide-react';
import {
  clamp,
  FLIGHT_FRAMES,
  getInterpolatedPose,
  getWingPaths,
  type CardinalHeading,
  type CursorStudioConfig,
  type WingDriveMode,
} from './engine/flightKinematics';
import { BirdCursorOverlay } from './components/BirdCursorOverlay';
import { FlightDeckHeader } from './components/FlightDeckHeader';
import { SpriteSheetAndTargets } from './components/SpriteSheetAndTargets';
import { HorizontalCrosswindTrack } from './components/HorizontalCrosswindTrack';
import { AltitudeCorridor } from './components/AltitudeCorridor';
import { StudioExporter } from './components/StudioExporter';
import { ShareCardModal } from './components/ShareCardModal';

const DEFAULT_STUDIO_CONFIG: CursorStudioConfig = {
  size: 68,
  turnSpeed: 1.0,
  flapSensitivity: 1.0,
  color: '#181b20',
  showReticle: true,
  wingMode: 'scroll',
  allowHorizontalScroll: true,
};

function formatHeadingLabel(heading: CardinalHeading): string {
  switch (heading) {
    case 90:
      return '→ 90° RIGHT';
    case 180:
      return '↓ 180° DOWN';
    case 270:
      return '← 270° LEFT';
    default:
      return '↑ 0° UP';
  }
}

export default function App() {
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [orientationLocked, setOrientationLocked] = useState(false);
  const [lockedHeading, setLockedHeading] = useState<CardinalHeading>(0);
  const [inspectedFrame, setInspectedFrame] = useState<number | null>(null);
  const [studioConfig, setStudioConfig] = useState<CursorStudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [shareCardOpen, setShareCardOpen] = useState(false);

  // Direct DOM refs for zero-React-rerender 60-120fps kinetic animation
  const cursorRootRef = useRef<HTMLDivElement | null>(null);
  const cursorPivotRef = useRef<HTMLDivElement | null>(null);
  const wingLeftRef = useRef<SVGPathElement | null>(null);
  const wingRightRef = useRef<SVGPathElement | null>(null);
  const hoverRingRef = useRef<SVGCircleElement | null>(null);

  // Sticky flight deck telemetry refs
  const headingBadgeRef = useRef<HTMLSpanElement | null>(null);
  const targetAngleRef = useRef<HTMLSpanElement | null>(null);
  const currentAngleRef = useRef<HTMLSpanElement | null>(null);
  const bankAngleRef = useRef<HTMLSpanElement | null>(null);
  const wingFrameRef = useRef<HTMLSpanElement | null>(null);
  const altitudeRef = useRef<HTMLSpanElement | null>(null);

  // Studio telemetry refs
  const studioHeadingPillRef = useRef<HTMLSpanElement | null>(null);
  const studioTargetValRef = useRef<HTMLSpanElement | null>(null);
  const studioCurrentValRef = useRef<HTMLSpanElement | null>(null);
  const studioBankValRef = useRef<HTMLSpanElement | null>(null);

  // Sprite sheet card refs for live active-frame highlighting
  const frameCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  // Mutable high-frequency physics state read inside RAF loop
  const physicsRef = useRef({
    pointerX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    pointerY: typeof window !== 'undefined' ? window.innerHeight * 0.34 : 260,
    renderX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    renderY: typeof window !== 'undefined' ? window.innerHeight * 0.34 : 260,
    prevX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    prevY: typeof window !== 'undefined' ? window.innerHeight * 0.34 : 260,

    // Heading: 0° = UP, 90° = RIGHT, 180° = DOWN, 270° = LEFT
    currentHeading: 0,
    targetHeading: 0 as CardinalHeading,
    currentBank: 0,
    orientationLocked: false,

    // Wing cycle phase (0.25 = Frame 3: Full Horizontal Glide)
    phase: 0.25,
    targetPhase: 0.25,
    wingMode: DEFAULT_STUDIO_CONFIG.wingMode as WingDriveMode,
    allowHorizontalScroll: DEFAULT_STUDIO_CONFIG.allowHorizontalScroll,
    turnSpeed: DEFAULT_STUDIO_CONFIG.turnSpeed,
    flapSensitivity: DEFAULT_STUDIO_CONFIG.flapSensitivity,

    lastScrollX: typeof window !== 'undefined' ? window.scrollX : 0,
    lastScrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    lastWheelTs: 0,
    lastTouchX: null as number | null,
    lastTouchY: null as number | null,
    lastImpulseTime: performance.now(),
    inspectHoldUntil: 0,
    prevHighlightedFrame: -1,
  });

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  // Keep native OS cursor hidden when custom bird cursor is active
  useEffect(() => {
    const html = document.documentElement;
    if (cursorEnabled) {
      html.classList.add('bird-cursor-enabled');
    } else {
      html.classList.remove('bird-cursor-enabled');
    }
    return () => {
      html.classList.remove('bird-cursor-enabled');
    };
  }, [cursorEnabled]);

  // Sync studio settings into high-frequency physics ref
  useEffect(() => {
    const p = physicsRef.current;
    p.wingMode = studioConfig.wingMode;
    p.allowHorizontalScroll = studioConfig.allowHorizontalScroll;
    p.turnSpeed = studioConfig.turnSpeed;
    p.flapSensitivity = studioConfig.flapSensitivity;
    if (studioConfig.wingMode !== 'scroll') {
      p.inspectHoldUntil = 0;
      setInspectedFrame(null);
    }
    if (
      !studioConfig.allowHorizontalScroll &&
      (p.targetHeading === 90 || p.targetHeading === 270)
    ) {
      p.targetHeading = 0;
      if (p.orientationLocked) {
        setLockedHeading(0);
      }
    }
  }, [
    studioConfig.wingMode,
    studioConfig.allowHorizontalScroll,
    studioConfig.turnSpeed,
    studioConfig.flapSensitivity,
  ]);

  const registerScrollImpulse = useCallback((deltaX: number, deltaY: number) => {
    const p = physicsRef.current;
    const adx = p.allowHorizontalScroll && Number.isFinite(deltaX) ? Math.abs(deltaX) : 0;
    const ady = Number.isFinite(deltaY) ? Math.abs(deltaY) : 0;
    const magnitude = Math.max(adx, ady);
    if (magnitude < 0.2) return;

    const now = performance.now();
    p.lastImpulseTime = now;
    p.inspectHoldUntil = 0;

    if (!p.orientationLocked) {
      if (p.allowHorizontalScroll && adx > ady) {
        p.targetHeading = deltaX > 0 ? 90 : 270;
      } else if (ady >= 0.2) {
        p.targetHeading = deltaY > 0 ? 180 : 0;
      }
    }

    const clampedDelta = Math.min(magnitude, 140);
    if (p.wingMode === 'scroll' || p.wingMode === 'hybrid') {
      p.targetPhase += (clampedDelta / 380) * p.flapSensitivity;
    }
  }, []);

  // Main Kinetic Engine: Pointer, Boundary-Free Wheel/Scroll/Touch & RAF Morphing Loop
  useEffect(() => {
    const p = physicsRef.current;

    const handlePointerMove = (e: PointerEvent) => {
      p.pointerX = e.clientX;
      p.pointerY = e.clientY;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('button, a, input, select, textarea, label, [role="button"]')
      );
      if (hoverRingRef.current) {
        hoverRingRef.current.setAttribute('opacity', interactive ? '0.82' : '0');
        hoverRingRef.current.setAttribute('r', interactive ? '6.8' : '5.2');
      }
    };

    const handleWheel = (e: WheelEvent) => {
      p.lastWheelTs = performance.now();
      const shiftAsHorizontal =
        p.allowHorizontalScroll && e.shiftKey && Math.abs(e.deltaX) < 0.2;
      const dx = shiftAsHorizontal ? e.deltaY : e.deltaX;
      const dy = shiftAsHorizontal ? 0 : e.deltaY;
      registerScrollImpulse(dx, dy);
    };

    const handleScroll = () => {
      const currentX = window.scrollX;
      const currentY = window.scrollY;
      const dx = currentX - p.lastScrollX;
      const dy = currentY - p.lastScrollY;
      p.lastScrollX = currentX;
      p.lastScrollY = currentY;
      // Avoid double-counting within 16ms of wheel input
      if (performance.now() - p.lastWheelTs > 16) {
        registerScrollImpulse(dx, dy);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        p.lastTouchX = e.touches[0].clientX;
        p.lastTouchY = e.touches[0].clientY;
        p.pointerX = e.touches[0].clientX;
        p.pointerY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        p.pointerX = touch.clientX;
        p.pointerY = touch.clientY;
        if (p.lastTouchY !== null && p.lastTouchX !== null) {
          const dx = p.lastTouchX - touch.clientX;
          const dy = p.lastTouchY - touch.clientY;
          registerScrollImpulse(dx * 1.6, dy * 1.6);
        }
        p.lastTouchX = touch.clientX;
        p.lastTouchY = touch.clientY;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    let rafId = 0;
    let lastFrameTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      // 1. Wingbeat Phase Update (Scroll-only, Auto + Scroll hybrid, or Auto-Flap)
      if (p.wingMode === 'auto') {
        p.targetPhase += dt * 1.45 * p.flapSensitivity;
        p.phase += (p.targetPhase - p.phase) * Math.min(1, dt * 18);
      } else if (p.wingMode === 'hybrid') {
        // Continuous cruise wingbeat boosted smoothly by scroll impulses
        p.targetPhase += dt * 1.05 * p.flapSensitivity;
        p.phase += (p.targetPhase - p.phase) * Math.min(1, dt * 18);
      } else {
        p.phase += (p.targetPhase - p.phase) * Math.min(1, dt * 18);

        if (now > p.inspectHoldUntil && now - p.lastImpulseTime > 420) {
          const wrapped = ((p.targetPhase % 1) + 1) % 1;
          let diff = 0.25 - wrapped;
          if (diff > 0.5) diff -= 1;
          if (diff < -0.5) diff += 1;
          p.targetPhase += diff * Math.min(1, dt * 2.4);
        }
      }

      // 2. Responsive Pointer Tracking
      const posLerp = Math.min(1, dt * 44);
      p.renderX += (p.pointerX - p.renderX) * posLerp;
      p.renderY += (p.pointerY - p.renderY) * posLerp;

      const vx = (p.renderX - p.prevX) / Math.max(dt, 0.001);
      const vy = (p.renderY - p.prevY) / Math.max(dt, 0.001);
      p.prevX = p.renderX;
      p.prevY = p.renderY;

      // 3. Heading Interpolation (Strictly bounded 0°–180° in vertical mode; spin-free shortest-arc 4-way in horizontal mode)
      const headingLerp = clamp(dt * 12 * p.turnSpeed, 0, 1);
      if (p.allowHorizontalScroll) {
        let diff = ((p.targetHeading - p.currentHeading + 540) % 360) - 180;
        if (Math.abs(Math.abs(diff) - 180) < 0.01) {
          diff = p.targetHeading === 180 || p.targetHeading === 90 ? 180 : -180;
        }
        p.currentHeading = (p.currentHeading + diff * headingLerp + 360) % 360;
        if (Math.abs(diff) < 0.05) {
          p.currentHeading = p.targetHeading;
        }
      } else {
        p.targetHeading = p.targetHeading >= 90 ? 180 : 0;
        p.currentHeading = clamp(
          p.currentHeading + (p.targetHeading - p.currentHeading) * headingLerp,
          0,
          180
        );
        if (Math.abs(p.targetHeading - p.currentHeading) < 0.04) {
          p.currentHeading = p.targetHeading;
        }
      }

      // 4. Direction-Aware 2D Lateral Banking (±20°)
      const headingRad = (p.currentHeading * Math.PI) / 180;
      const lateralSpeed = p.allowHorizontalScroll
        ? vx * Math.cos(headingRad) + vy * Math.sin(headingRad)
        : vx * Math.cos(headingRad);
      const rawBank = p.orientationLocked ? 0 : lateralSpeed * 0.012;
      const targetBank = clamp(rawBank, -20, 20);
      p.currentBank = clamp(
        p.currentBank + (targetBank - p.currentBank) * clamp(dt * 14, 0, 1),
        -20,
        20
      );
      if (Math.abs(p.currentBank) < 0.02 && Math.abs(targetBank) < 0.02) {
        p.currentBank = 0;
      }

      const totalAngle = p.allowHorizontalScroll
        ? p.currentHeading + p.currentBank
        : clamp(p.currentHeading + p.currentBank, -25, 205);

      // 5. Pin Beak-Tip Hotspot at SVG (50, 8) using (-50%, -8%) translation
      if (cursorRootRef.current) {
        cursorRootRef.current.style.transform = `translate3d(${p.renderX.toFixed(2)}px, ${p.renderY.toFixed(2)}px, 0) translate(-50%, -8%)`;
      }
      if (cursorPivotRef.current) {
        cursorPivotRef.current.style.transform = `rotate(${totalAngle.toFixed(2)}deg)`;
      }

      // 6. Morph Left & Right Symmetrical SVG Wings
      const pose = getInterpolatedPose(p.phase);
      const { left, right } = getWingPaths(pose);
      if (wingLeftRef.current) wingLeftRef.current.setAttribute('d', left);
      if (wingRightRef.current) wingRightRef.current.setAttribute('d', right);

      // 7. Highlight Active Sprite Card & Update Live Telemetry Readouts
      if (pose.frameIndex !== p.prevHighlightedFrame) {
        const prevCard = frameCardRefs.current[p.prevHighlightedFrame];
        if (prevCard) {
          prevCard.classList.remove('ring-2', 'ring-slate-900', 'bg-white');
        }
        const nextCard = frameCardRefs.current[pose.frameIndex];
        if (nextCard) {
          nextCard.classList.add('ring-2', 'ring-slate-900', 'bg-white');
        }
        if (wingFrameRef.current) {
          wingFrameRef.current.textContent = `F${pose.frameIndex + 1} ${pose.shortName}`;
        }
        p.prevHighlightedFrame = pose.frameIndex;
      }

      const badgeText = formatHeadingLabel(p.targetHeading);
      const targetStr = `${p.targetHeading}°`;
      const currentStr = `${p.currentHeading.toFixed(1)}°`;
      const bankStr = `${p.currentBank >= 0 ? '+' : ''}${p.currentBank.toFixed(1)}°`;

      if (headingBadgeRef.current) headingBadgeRef.current.textContent = badgeText;
      if (targetAngleRef.current) targetAngleRef.current.textContent = targetStr;
      if (currentAngleRef.current) currentAngleRef.current.textContent = currentStr;
      if (bankAngleRef.current) bankAngleRef.current.textContent = bankStr;

      if (studioHeadingPillRef.current) studioHeadingPillRef.current.textContent = badgeText;
      if (studioTargetValRef.current) studioTargetValRef.current.textContent = targetStr;
      if (studioCurrentValRef.current) studioCurrentValRef.current.textContent = currentStr;
      if (studioBankValRef.current) studioBankValRef.current.textContent = bankStr;

      if (altitudeRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const scrollRatio = clamp(window.scrollY / maxScroll, 0, 1);
        const altFt = Math.round(10000 - scrollRatio * 9500);
        altitudeRef.current.textContent = `${altFt.toLocaleString()} ft`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [registerScrollImpulse]);

  const handlePointHeading = useCallback(
    (heading: CardinalHeading) => {
      physicsRef.current.targetHeading = heading;
      if (physicsRef.current.orientationLocked) {
        setLockedHeading(heading);
      }
      showToast(`Heading set to ${formatHeadingLabel(heading)}`);
    },
    [showToast]
  );

  const handlePointUp = useCallback(() => handlePointHeading(0), [handlePointHeading]);
  const handlePointDown = useCallback(() => handlePointHeading(180), [handlePointHeading]);

  const handleToggleLock = useCallback(() => {
    const p = physicsRef.current;
    const nextLocked = !p.orientationLocked;
    p.orientationLocked = nextLocked;
    p.currentBank = 0;
    if (nextLocked) {
      p.currentHeading = p.targetHeading;
      setLockedHeading(p.targetHeading);
      showToast(`Orientation reset & locked at ${p.targetHeading}°`);
    } else {
      showToast('Orientation unlocked — scroll up or down to steer');
    }
    setOrientationLocked(nextLocked);
  }, [showToast]);

  const handleSetWingMode = useCallback(
    (mode: WingDriveMode) => {
      setStudioConfig((prev) => ({ ...prev, wingMode: mode }));
      const labels: Record<WingDriveMode, string> = {
        scroll: 'Scroll-Driven flight (settles to glide when idle)',
        hybrid: 'Auto-Flap + Scroll-Driven (steady cruise boosted by scroll)',
        auto: 'Auto-Flap demo (continuous wingbeats)',
      };
      showToast(labels[mode]);
    },
    [showToast]
  );

  const handleCycleWingMode = useCallback(() => {
    const order: WingDriveMode[] = ['scroll', 'hybrid', 'auto'];
    setStudioConfig((prev) => {
      const next = order[(order.indexOf(prev.wingMode) + 1) % order.length];
      const labels: Record<WingDriveMode, string> = {
        scroll: 'Wing Mode: Scroll-Driven',
        hybrid: 'Wing Mode: Auto-Flap + Scroll-Driven',
        auto: 'Wing Mode: Auto-Flap Demo',
      };
      showToast(labels[next]);
      return { ...prev, wingMode: next };
    });
  }, [showToast]);

  const handleSelectFrame = useCallback(
    (index: number) => {
      setStudioConfig((prev) => ({ ...prev, wingMode: 'scroll' }));
      setInspectedFrame(index);
      const p = physicsRef.current;
      p.targetPhase = index / FLIGHT_FRAMES.length;
      p.inspectHoldUntil = performance.now() + 3200;
      p.lastImpulseTime = performance.now();
      showToast(`Previewing Frame ${index + 1}: ${FLIGHT_FRAMES[index].name}`);
    },
    [showToast]
  );

  const handleTargetHit = useCallback(
    (targetName: string): CardinalHeading => {
      const heading = physicsRef.current.targetHeading;
      showToast(`${targetName} clicked cleanly at ${formatHeadingLabel(heading)}`);
      return heading;
    },
    [showToast]
  );

  const handleToggleHorizontalScroll = useCallback(() => {
    setStudioConfig((prev) => {
      const next = !prev.allowHorizontalScroll;
      showToast(
        next
          ? 'Horizontal scroll enabled (0° / 90° / 180° / 270°)'
          : 'Vertical-only scroll (strictly bounded 0° / 180°)'
      );
      return { ...prev, allowHorizontalScroll: next };
    });
  }, [showToast]);

  const handleHorizontalTrackScroll = useCallback(
    (dx: number) => {
      registerScrollImpulse(dx, 0);
    },
    [registerScrollImpulse]
  );

  const handleStudioChange = useCallback((patch: Partial<CursorStudioConfig>) => {
    setStudioConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    setStudioConfig(DEFAULT_STUDIO_CONFIG);
    setOrientationLocked(false);
    setLockedHeading(0);
    setInspectedFrame(null);
    const p = physicsRef.current;
    p.orientationLocked = false;
    p.targetHeading = 0;
    p.currentHeading = 0;
    p.currentBank = 0;
    p.inspectHoldUntil = 0;
    p.targetPhase = 0.25;
    showToast('Flight parameters reset to defaults');
  }, [showToast]);

  const handleDiveToCorridor = useCallback(() => {
    physicsRef.current.targetHeading = 180;
    document.getElementById('altitude-corridor')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleClimbToTop = useCallback(() => {
    physicsRef.current.targetHeading = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDiveToStudio = useCallback(() => {
    physicsRef.current.targetHeading = 180;
    document.getElementById('studio-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const setFrameCardRef = useCallback((index: number, el: HTMLButtonElement | null) => {
    frameCardRefs.current[index] = el;
  }, []);

  return (
    <div id="top" className="min-h-screen">
      {/* Fixed Pointer-Safe Top-Down Bird Cursor Overlay */}
      <BirdCursorOverlay
        refs={{
          rootRef: cursorRootRef,
          pivotRef: cursorPivotRef,
          wingLeftRef,
          wingRightRef,
          hoverRingRef,
        }}
        enabled={cursorEnabled}
        size={studioConfig.size}
        color={studioConfig.color}
        showReticle={studioConfig.showReticle}
      />

      {/* Sticky Top Flight Deck & Real-Time Telemetry */}
      <FlightDeckHeader
        telemetryRefs={{
          headingBadgeRef,
          targetAngleRef,
          currentAngleRef,
          bankAngleRef,
          wingFrameRef,
          altitudeRef,
        }}
        orientationLocked={orientationLocked}
        lockedHeading={lockedHeading}
        wingMode={studioConfig.wingMode}
        onPointUp={handlePointUp}
        onPointDown={handlePointDown}
        onToggleLock={handleToggleLock}
        onCycleWingMode={handleCycleWingMode}
      />

      <main>
        {/* Hero Overview */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 shadow-sm ring-1 ring-slate-900/15">
              <img
                src="/src/assets/images/avian_cursor_logo_1797164033436.jpg"
                alt="Avian Vector Cursor app icon"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="font-mono text-xs font-medium text-slate-500">
              Scroll Down to Dive 180° · Scroll Up to Climb 0° · Beak-Tip Hotspot (50, 8)
            </p>

            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-balance text-slate-900 sm:text-5xl lg:text-6xl">
              Top-Down Flying Bird Vector Cursor
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Scroll anywhere—even at the very top edge. The minimalist avian silhouette beats across 8 cosine-eased wing keyframes, pivots smoothly between <strong className="font-semibold text-slate-900">0° upward</strong> and <strong className="font-semibold text-slate-900">180° downward</strong> flight, and banks cleanly into lateral turns.
            </p>

            {/* Primary Repository CTA */}
            <div className="mt-8 flex justify-center">
              <a
                href="https://github.com/Jimenez-Rodrigo/avian-vector-cursor"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span>View on GitHub</span>
              </a>
            </div>

            {/* Interactive Flight Testing Controls */}
            <div className="mx-auto mt-8 max-w-2xl border-t border-slate-200/90 pt-6">
              <p className="text-xs font-medium text-slate-500">
                Try the live flight controls — switch wing modes, toggle the custom cursor, or dive into the altitude strata:
              </p>

              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDiveToCorridor}
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98]"
                >
                  <span>Dive Through Strata</span>
                  <ArrowDown className="h-3.5 w-3.5 text-slate-500" />
                </button>

                <div
                  role="group"
                  aria-label="Wing drive mode"
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-300 bg-white p-1"
                >
                  <button
                    type="button"
                    onClick={() => handleSetWingMode('scroll')}
                    className={`h-8 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      studioConfig.wingMode === 'scroll'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Scroll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetWingMode('hybrid')}
                    className={`h-8 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      studioConfig.wingMode === 'hybrid'
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Auto + Scroll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetWingMode('auto')}
                    className={`h-8 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      studioConfig.wingMode === 'auto'
                        ? 'bg-blue-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Auto-Flap
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCursorEnabled((prev) => !prev)}
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98]"
                >
                  <MousePointer2 className="h-3.5 w-3.5 text-slate-500" />
                  <span>Custom Cursor: {cursorEnabled ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 8-Frame Sprite Sheet & Beak-Tip Precision Pad */}
        <SpriteSheetAndTargets
          cursorColor={studioConfig.color}
          inspectedFrame={inspectedFrame}
          onSelectFrame={handleSelectFrame}
          setFrameCardRef={setFrameCardRef}
          onPointUp={handlePointUp}
          onPointDown={handlePointDown}
          onTargetHit={handleTargetHit}
        />

        {/* Horizontal Scroll Crosswind Test Area */}
        <HorizontalCrosswindTrack
          enabled={studioConfig.allowHorizontalScroll}
          onToggleEnabled={handleToggleHorizontalScroll}
          onHorizontalScrollDelta={handleHorizontalTrackScroll}
          onPointHeading={handlePointHeading}
          onWaypointHit={(wp) => handleTargetHit(wp)}
        />

        {/* Tall Scrollable Altitude Corridor (10,000 ft -> 500 ft) */}
        <AltitudeCorridor
          onClimbToTop={handleClimbToTop}
          onDiveToStudio={handleDiveToStudio}
        />

        {/* Customization & Standalone Code Export Studio */}
        <StudioExporter
          config={studioConfig}
          orientationLocked={orientationLocked}
          lockedHeading={lockedHeading}
          telemetryRefs={{
            headingPillRef: studioHeadingPillRef,
            targetValRef: studioTargetValRef,
            currentValRef: studioCurrentValRef,
            bankValRef: studioBankValRef,
          }}
          onConfigChange={handleStudioChange}
          onPointHeading={handlePointHeading}
          onToggleLock={handleToggleLock}
          onResetDefaults={handleResetDefaults}
          onOpenShareCard={() => setShareCardOpen(true)}
          onNotify={showToast}
        />
      </main>

      <footer className="border-t border-slate-200/90 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2.5 px-4 sm:flex-row sm:px-6">
          <span>
            Concept and design by{' '}
            <a
              href="https://rodrigojimenez.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900"
            >
              Rodrigo Jiménez
            </a>
            . Built with Google AI Studio.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-mono tabular-nums">
              Avian Vector Cursor · Hotspot (50, 8)
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <a
              href="https://github.com/Jimenez-Rodrigo/avian-vector-cursor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 hover:decoration-slate-900"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span>GitHub</span>
            </a>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={() => setShareCardOpen(true)}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 hover:decoration-slate-900"
            >
              <Share2 className="h-3 w-3" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </footer>

      <ShareCardModal
        open={shareCardOpen}
        onClose={() => setShareCardOpen(false)}
        onNotify={showToast}
      />

      {/* Non-blocking Feedback Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-200 ${
          toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        <div className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toastMessage ?? ''}
        </div>
      </div>
    </div>
  );
}
