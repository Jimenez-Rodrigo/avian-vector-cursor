export interface WingPoseValues {
  shY: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  tipX: number;
  tipY: number;
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  p3x: number;
  p3y: number;
  p4x: number;
  p4y: number;
  p5x: number;
  p5y: number;
  p6x: number;
  p6y: number;
  tr1x: number;
  tr1y: number;
  tr2x: number;
  tr2y: number;
  rootY: number;
}

export interface FlightFrame extends WingPoseValues {
  name: string;
  shortName: string;
  caption: string;
}

export interface InterpolatedPose extends WingPoseValues {
  frameIndex: number;
  frameName: string;
  shortName: string;
}

export type WingDriveMode = 'scroll' | 'hybrid' | 'auto';
export type CardinalHeading = 0 | 90 | 180 | 270;

export interface CursorStudioConfig {
  size: number;
  turnSpeed: number;
  flapSensitivity: number;
  color: string;
  showReticle: boolean;
  wingMode: WingDriveMode;
  allowHorizontalScroll: boolean;
}

/**
 * Top-Down Streamlined Avian Body Path (viewBox="0 0 100 100")
 * Exact Beak Tip Hotspot is pinned at SVG coordinate (50, 8).
 * Features tapered head, aerodynamic torso, and symmetrical fanned tail.
 */
export const TORSO_PATH_D = [
  'M 50 8',
  'L 51.35 13.4',
  'C 53.55 15.1, 54.35 18.1, 53.55 21.4',
  'C 53.15 23.3, 54.5 25.4, 55.2 29.5',
  'C 56.0 34.5, 55.2 42.0, 53.15 48.6',
  'L 56.9 63.6',
  'C 57.2 64.9, 56.1 65.9, 54.85 65.55',
  'C 54.2 66.85, 52.8 67.25, 51.7 66.55',
  'C 50.8 67.65, 49.2 67.65, 48.3 66.55',
  'C 47.2 67.25, 45.8 66.85, 45.15 65.55',
  'C 43.9 65.9, 42.8 64.9, 43.1 63.6',
  'L 46.85 48.6',
  'C 44.8 42.0, 44.0 34.5, 44.8 29.5',
  'C 45.5 25.4, 46.85 23.3, 46.45 21.4',
  'C 45.65 18.1, 46.45 15.1, 48.65 13.4',
  'Z',
].join(' ');

/**
 * 8 Parametric Top-Down Avian Flight Keyframes
 * Each frame specifies the left wing in viewBox 0..100 (mirrored cleanly across x = 50 for the right wing).
 * - Carpal wrist curvature (c1, c2) delivers realistic top-down perspective foreshortening with zero rigid V-spikes.
 * - 6 notched primary flight feathers (tip -> p1 -> p2 -> p3 -> p4 -> p5 -> p6) transition into the secondary trailing edge.
 */
export const FLIGHT_FRAMES: FlightFrame[] = [
  {
    name: 'High Upstroke',
    shortName: 'High Up',
    caption: 'Elevated carpal wrist arc with top-down perspective foreshortening',
    shY: 25.0,
    c1x: 37.8,
    c1y: 21.8,
    c2x: 30.2,
    c2y: 14.0,
    tipX: 23.4,
    tipY: 13.6,
    p1x: 22.8,
    p1y: 16.9,
    p2x: 23.3,
    p2y: 20.1,
    p3x: 24.7,
    p3y: 23.2,
    p4x: 26.9,
    p4y: 26.0,
    p5x: 29.7,
    p5y: 28.4,
    p6x: 32.8,
    p6y: 30.5,
    tr1x: 36.4,
    tr1y: 32.8,
    tr2x: 40.8,
    tr2y: 35.0,
    rootY: 37.5,
  },
  {
    name: 'Mid Upstroke',
    shortName: 'Mid Up',
    caption: 'Broadening primary feather camber as wings extend outward',
    shY: 25.2,
    c1x: 38.6,
    c1y: 23.6,
    c2x: 26.8,
    c2y: 16.8,
    tipX: 13.8,
    tipY: 16.2,
    p1x: 13.6,
    p1y: 19.6,
    p2x: 14.8,
    p2y: 23.0,
    p3x: 17.0,
    p3y: 26.1,
    p4x: 20.0,
    p4y: 28.9,
    p5x: 23.6,
    p5y: 31.3,
    p6x: 27.6,
    p6y: 33.2,
    tr1x: 33.0,
    tr1y: 34.8,
    tr2x: 39.2,
    tr2y: 36.2,
    rootY: 38.0,
  },
  {
    name: 'Full Horizontal Glide',
    shortName: 'Full Glide',
    caption: 'Neutral soaring wingspan and default resting posture',
    shY: 25.5,
    c1x: 37.5,
    c1y: 25.4,
    c2x: 22.0,
    c2y: 21.0,
    tipX: 5.8,
    tipY: 23.2,
    p1x: 6.8,
    p1y: 26.4,
    p2x: 8.9,
    p2y: 29.4,
    p3x: 12.1,
    p3y: 31.9,
    p4x: 16.1,
    p4y: 33.9,
    p5x: 20.7,
    p5y: 35.4,
    p6x: 25.8,
    p6y: 36.4,
    tr1x: 32.0,
    tr1y: 37.0,
    tr2x: 38.8,
    tr2y: 37.4,
    rootY: 38.5,
  },
  {
    name: 'Early Downstroke',
    shortName: 'Early Down',
    caption: 'Carpal wrists arch forward to catch air pressure',
    shY: 25.5,
    c1x: 38.2,
    c1y: 23.6,
    c2x: 24.4,
    c2y: 18.6,
    tipX: 10.0,
    tipY: 33.6,
    p1x: 11.7,
    p1y: 36.3,
    p2x: 14.3,
    p2y: 38.0,
    p3x: 17.6,
    p3y: 38.8,
    p4x: 21.4,
    p4y: 38.7,
    p5x: 25.5,
    p5y: 38.0,
    p6x: 29.8,
    p6y: 37.4,
    tr1x: 34.6,
    tr1y: 37.0,
    tr2x: 40.0,
    tr2y: 37.4,
    rootY: 38.5,
  },
  {
    name: 'Mid Downstroke',
    shortName: 'Mid Down',
    caption: 'Deepening power stroke sweeping primary tips rearward',
    shY: 25.5,
    c1x: 39.2,
    c1y: 22.8,
    c2x: 27.0,
    c2y: 17.6,
    tipX: 15.2,
    tipY: 43.4,
    p1x: 17.2,
    p1y: 45.6,
    p2x: 19.8,
    p2y: 46.4,
    p3x: 22.8,
    p3y: 45.8,
    p4x: 26.1,
    p4y: 44.2,
    p5x: 29.4,
    p5y: 42.1,
    p6x: 32.9,
    p6y: 40.1,
    tr1x: 36.8,
    tr1y: 38.6,
    tr2x: 40.8,
    tr2y: 37.8,
    rootY: 38.5,
  },
  {
    name: 'Deep Power Downstroke',
    shortName: 'Deep Down',
    caption: 'Maximum backward wing sweep and forward thrust apex',
    shY: 25.5,
    c1x: 40.2,
    c1y: 22.4,
    c2x: 30.0,
    c2y: 18.2,
    tipX: 21.0,
    tipY: 50.4,
    p1x: 23.1,
    p1y: 51.6,
    p2x: 25.6,
    p2y: 51.2,
    p3x: 28.2,
    p3y: 49.6,
    p4x: 30.8,
    p4y: 47.0,
    p5x: 33.2,
    p5y: 44.0,
    p6x: 35.7,
    p6y: 41.3,
    tr1x: 38.6,
    tr1y: 39.4,
    tr2x: 41.8,
    tr2y: 38.2,
    rootY: 38.5,
  },
  {
    name: 'Recovery Lift',
    shortName: 'Recovery',
    caption: 'Wings unload and begin lifting cleanly toward horizontal',
    shY: 25.5,
    c1x: 38.8,
    c1y: 24.0,
    c2x: 26.0,
    c2y: 19.6,
    tipX: 13.6,
    tipY: 37.6,
    p1x: 15.2,
    p1y: 40.0,
    p2x: 17.7,
    p2y: 41.2,
    p3x: 20.8,
    p3y: 41.2,
    p4x: 24.2,
    p4y: 40.2,
    p5x: 27.9,
    p5y: 39.0,
    p6x: 31.6,
    p6y: 38.0,
    tr1x: 35.8,
    tr1y: 37.4,
    tr2x: 40.4,
    tr2y: 37.4,
    rootY: 38.5,
  },
  {
    name: 'Wing Spread',
    shortName: 'Wing Spread',
    caption: 'Wide recovery extension preparing for the next upstroke',
    shY: 25.2,
    c1x: 38.2,
    c1y: 24.6,
    c2x: 25.2,
    c2y: 18.8,
    tipX: 10.2,
    tipY: 18.4,
    p1x: 10.3,
    p1y: 21.8,
    p2x: 11.8,
    p2y: 25.2,
    p3x: 14.5,
    p3y: 28.4,
    p4x: 18.2,
    p4y: 31.1,
    p5x: 22.5,
    p5y: 33.4,
    p6x: 27.1,
    p6y: 35.1,
    tr1x: 32.6,
    tr1y: 36.1,
    tr2x: 39.0,
    tr2y: 36.8,
    rootY: 38.2,
  },
];

const POSE_KEYS: (keyof WingPoseValues)[] = [
  'shY',
  'c1x',
  'c1y',
  'c2x',
  'c2y',
  'tipX',
  'tipY',
  'p1x',
  'p1y',
  'p2x',
  'p2y',
  'p3x',
  'p3y',
  'p4x',
  'p4y',
  'p5x',
  'p5y',
  'p6x',
  'p6y',
  'tr1x',
  'tr1y',
  'tr2x',
  'tr2y',
  'rootY',
];

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Cosine ease-in-out interpolation across the 8 circular flight keyframes.
 * Phase 0.25 corresponds cleanly to Frame 3 (Full Horizontal Glide).
 */
export function getInterpolatedPose(phase: number): InterpolatedPose {
  const count = FLIGHT_FRAMES.length;
  const wrapped = ((phase % 1) + 1) % 1;
  const scaled = wrapped * count;
  const iA = Math.floor(scaled) % count;
  const iB = (iA + 1) % count;
  const rawT = scaled - Math.floor(scaled);
  const t = 0.5 - 0.5 * Math.cos(rawT * Math.PI);

  const a = FLIGHT_FRAMES[iA];
  const b = FLIGHT_FRAMES[iB];

  const pose = {} as InterpolatedPose;
  for (const key of POSE_KEYS) {
    pose[key] = a[key] + (b[key] - a[key]) * t;
  }

  const nearestIdx = Math.round(scaled) % count;
  pose.frameIndex = nearestIdx;
  pose.frameName = FLIGHT_FRAMES[nearestIdx].name;
  pose.shortName = FLIGHT_FRAMES[nearestIdx].shortName;
  return pose;
}

/**
 * Generates symmetrical left and right SVG wing paths with 6 crisp notched primary flight feathers.
 */
export function getWingPaths(p: WingPoseValues): { left: string; right: string } {
  const f = (n: number) => n.toFixed(2);
  const m = (x: number) => (100 - x).toFixed(2);

  // Computes an inward feather notch control point between adjacent primary feather tips
  const notch = (ax: number, ay: number, bx: number, by: number, depth: number) => {
    const midX = (ax + bx) * 0.5;
    const midY = (ay + by) * 0.5;
    const dx = 46.0 - midX;
    const dy = 31.0 - midY;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: midX + (dx / len) * depth,
      y: midY + (dy / len) * depth,
    };
  };

  const n1 = notch(p.tipX, p.tipY, p.p1x, p.p1y, 2.35);
  const n2 = notch(p.p1x, p.p1y, p.p2x, p.p2y, 2.25);
  const n3 = notch(p.p2x, p.p2y, p.p3x, p.p3y, 2.1);
  const n4 = notch(p.p3x, p.p3y, p.p4x, p.p4y, 1.9);
  const n5 = notch(p.p4x, p.p4y, p.p5x, p.p5y, 1.65);
  const n6 = notch(p.p5x, p.p5y, p.p6x, p.p6y, 1.35);

  const left = [
    `M 46.2 ${f(p.shY)}`,
    `C ${f(p.c1x)} ${f(p.c1y)}, ${f(p.c2x)} ${f(p.c2y)}, ${f(p.tipX)} ${f(p.tipY)}`,
    `Q ${f(n1.x)} ${f(n1.y)}, ${f(p.p1x)} ${f(p.p1y)}`,
    `Q ${f(n2.x)} ${f(n2.y)}, ${f(p.p2x)} ${f(p.p2y)}`,
    `Q ${f(n3.x)} ${f(n3.y)}, ${f(p.p3x)} ${f(p.p3y)}`,
    `Q ${f(n4.x)} ${f(n4.y)}, ${f(p.p4x)} ${f(p.p4y)}`,
    `Q ${f(n5.x)} ${f(n5.y)}, ${f(p.p5x)} ${f(p.p5y)}`,
    `Q ${f(n6.x)} ${f(n6.y)}, ${f(p.p6x)} ${f(p.p6y)}`,
    `Q ${f(p.tr1x)} ${f(p.tr1y + 1.1)}, ${f(p.tr2x)} ${f(p.tr2y)}`,
    `Q 43.2 ${f(p.rootY - 1.1)}, 46.2 ${f(p.rootY)}`,
    'Z',
  ].join(' ');

  const right = [
    `M 53.8 ${f(p.shY)}`,
    `C ${m(p.c1x)} ${f(p.c1y)}, ${m(p.c2x)} ${f(p.c2y)}, ${m(p.tipX)} ${f(p.tipY)}`,
    `Q ${m(n1.x)} ${f(n1.y)}, ${m(p.p1x)} ${f(p.p1y)}`,
    `Q ${m(n2.x)} ${f(n2.y)}, ${m(p.p2x)} ${f(p.p2y)}`,
    `Q ${m(n3.x)} ${f(n3.y)}, ${m(p.p3x)} ${f(p.p3y)}`,
    `Q ${m(n4.x)} ${f(n4.y)}, ${m(p.p4x)} ${f(p.p4y)}`,
    `Q ${m(n5.x)} ${f(n5.y)}, ${m(p.p5x)} ${f(p.p5y)}`,
    `Q ${m(n6.x)} ${f(n6.y)}, ${m(p.p6x)} ${f(p.p6y)}`,
    `Q ${m(p.tr1x)} ${f(p.tr1y + 1.1)}, ${m(p.tr2x)} ${f(p.tr2y)}`,
    `Q 56.8 ${f(p.rootY - 1.1)}, 53.8 ${f(p.rootY)}`,
    'Z',
  ].join(' ');

  return { left, right };
}

/**
 * Determines whether a light silhouette color needs a subtle dark contour to remain legible.
 */
export function needsDarkContour(hexColor: string): boolean {
  const clean = hexColor.replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Relative luminance check — add crisp dark stroke for very light/white birds
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.82;
}

/**
 * Generates a clean, self-contained HTML/CSS/JS drop-in snippet reflecting current studio parameters.
 */
export function generateStandaloneSnippet(config: CursorStudioConfig): string {
  const compactFrames = FLIGHT_FRAMES.map(
    ({ name: _name, shortName: _shortName, caption: _caption, ...coords }) => coords
  );
  const useContour = needsDarkContour(config.color);
  const strokeAttrs = useContour
    ? ' stroke="#1e293b" stroke-width="1.35" stroke-linejoin="round"'
    : '';

  const reticleMarkup = config.showReticle
    ? `      <g id="avian-reticle" stroke="#64748b" stroke-width="1.1" stroke-linecap="round">
        <line x1="50" y1="0.5" x2="50" y2="4.5" opacity="0.75" />
        <line x1="42" y1="8" x2="46.5" y2="8" opacity="0.75" />
        <line x1="53.5" y1="8" x2="58" y2="8" opacity="0.75" />
        <circle cx="50" cy="8" r="1.35" fill="#dc2626" stroke="none" />
        <circle id="avian-hover-ring" cx="50" cy="8" r="5.5" stroke="#0f172a" stroke-width="1.1" fill="none" opacity="0" />
      </g>\n`
    : `      <circle id="avian-hover-ring" cx="50" cy="8" r="5.5" stroke="#0f172a" stroke-width="1.1" fill="none" opacity="0" />\n`;

  const impulsePhaseLine =
    config.wingMode === 'auto'
      ? ''
      : `\n    targetPhase += (Math.min(Math.abs(magnitude), 140) / 380) * FLAP;`;

  const wingLoopLogic =
    config.wingMode === 'auto'
      ? `    targetPhase += dt * 1.45 * FLAP;
    phase += (targetPhase - phase) * Math.min(1, dt * 18);`
      : config.wingMode === 'hybrid'
        ? `    targetPhase += dt * 1.05 * FLAP;
    phase += (targetPhase - phase) * Math.min(1, dt * 18);`
        : `    phase += (targetPhase - phase) * Math.min(1, dt * 18);
    if (now - lastImpulse > 420) {
      let diff = 0.25 - (((targetPhase % 1) + 1) % 1);
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      targetPhase += diff * Math.min(1, dt * 2.4);
    }`;

  const horizontalHandlers = config.allowHorizontalScroll
    ? `  let lastX = scrollX, lastTouchX = null;

  function onImpulse(dx, dy) {
    const adx = Number.isFinite(dx) ? Math.abs(dx) : 0;
    const ady = Number.isFinite(dy) ? Math.abs(dy) : 0;
    const magnitude = Math.max(adx, ady);
    if (magnitude < 0.2) return;
    lastImpulse = performance.now();
    if (adx > ady) {
      targetHeading = dx > 0 ? 90 : 270;
    } else {
      targetHeading = dy > 0 ? 180 : 0;
    }${impulsePhaseLine}
  }

  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const interactive = e.target && e.target.closest && e.target.closest('button, a, input, select, textarea, label, [role="button"]');
    if (hoverRing) {
      hoverRing.setAttribute('opacity', interactive ? '0.8' : '0');
      hoverRing.setAttribute('r', interactive ? '6.8' : '5.5');
    }
  });
  addEventListener('wheel', (e) => {
    lastWheel = performance.now();
    const dx = e.shiftKey && Math.abs(e.deltaX) < 0.2 ? e.deltaY : e.deltaX;
    const dy = e.shiftKey && Math.abs(e.deltaX) < 0.2 ? 0 : e.deltaY;
    onImpulse(dx, dy);
  }, { passive: true });
  addEventListener('scroll', () => {
    const dx = scrollX - lastX; lastX = scrollX;
    const dy = scrollY - lastY; lastY = scrollY;
    if (performance.now() - lastWheel > 16) onImpulse(dx, dy);
  }, { passive: true });
  addEventListener('touchstart', (e) => {
    if (e.touches[0]) { lastTouchX = e.touches[0].clientX; lastTouch = e.touches[0].clientY; }
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (e.touches[0] && lastTouch !== null && lastTouchX !== null) {
      onImpulse((lastTouchX - e.touches[0].clientX) * 1.6, (lastTouch - e.touches[0].clientY) * 1.6);
      lastTouchX = e.touches[0].clientX;
      lastTouch = e.touches[0].clientY;
    }
  }, { passive: true });`
    : `  function onImpulse(dy) {
    const magnitude = Number.isFinite(dy) ? Math.abs(dy) : 0;
    if (magnitude < 0.2) return;
    lastImpulse = performance.now();
    targetHeading = dy > 0 ? 180 : 0;${impulsePhaseLine}
  }

  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const interactive = e.target && e.target.closest && e.target.closest('button, a, input, select, textarea, label, [role="button"]');
    if (hoverRing) {
      hoverRing.setAttribute('opacity', interactive ? '0.8' : '0');
      hoverRing.setAttribute('r', interactive ? '6.8' : '5.5');
    }
  });
  addEventListener('wheel', (e) => { lastWheel = performance.now(); onImpulse(e.deltaY); }, { passive: true });
  addEventListener('scroll', () => {
    const dy = scrollY - lastY;
    lastY = scrollY;
    if (performance.now() - lastWheel > 16) onImpulse(dy);
  }, { passive: true });
  addEventListener('touchstart', (e) => { if (e.touches[0]) lastTouch = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (e.touches[0] && lastTouch !== null) {
      onImpulse((lastTouch - e.touches[0].clientY) * 1.6);
      lastTouch = e.touches[0].clientY;
    }
  }, { passive: true });`;

  const rotationLoopLogic = config.allowHorizontalScroll
    ? `    const vx = (rx - px) / Math.max(dt, 0.001);
    const vy = (ry - py) / Math.max(dt, 0.001);
    px = rx; py = ry;

    // Spin-free shortest-arc 4-way heading interpolation (0° / 90° / 180° / 270°)
    let diff = ((targetHeading - currentHeading + 540) % 360) - 180;
    if (Math.abs(Math.abs(diff) - 180) < 0.01) {
      diff = targetHeading === 180 || targetHeading === 90 ? 180 : -180;
    }
    currentHeading = (currentHeading + diff * clamp(dt * 12 * TURN_SPEED, 0, 1) + 360) % 360;

    // Direction-aware 2D lateral banking clamped strictly to [-20°, +20°]
    const rad = (currentHeading * Math.PI) / 180;
    const lateralSpeed = vx * Math.cos(rad) + vy * Math.sin(rad);
    const targetBank = clamp(lateralSpeed * 0.012, -20, 20);
    currentBank = clamp(currentBank + (targetBank - currentBank) * clamp(dt * 14, 0, 1), -20, 20);

    const totalAngle = currentHeading + currentBank;`
    : `    const vx = (rx - px) / Math.max(dt, 0.001);
    px = rx;

    // Strictly bounded 0° <-> 180° heading interpolation (never wraps 360°)
    targetHeading = targetHeading >= 90 ? 180 : 0;
    currentHeading = clamp(currentHeading + (targetHeading - currentHeading) * clamp(dt * 12 * TURN_SPEED, 0, 1), 0, 180);

    // Direction-aware banking tilt clamped to [-20°, +20°]
    const targetBank = clamp(vx * 0.012 * Math.cos((currentHeading * Math.PI) / 180), -20, 20);
    currentBank = clamp(currentBank + (targetBank - currentBank) * clamp(dt * 14, 0, 1), -20, 20);

    const totalAngle = clamp(currentHeading + currentBank, -25, 205);`;

  return `<!-- Top-Down Flying Bird Silhouette Vector Cursor (Exact Beak-Tip Hotspot at 50,8) -->
<style>
  html, body, a, button, input, select, textarea, [role="button"] {
    cursor: none !important;
  }
  #avian-cursor {
    position: fixed;
    top: 0;
    left: 0;
    pointer-events: none;
    z-index: 99999;
    will-change: transform;
  }
  #avian-pivot {
    transform-origin: 50% 8%;
    will-change: transform;
  }
</style>

<div id="avian-cursor" aria-hidden="true">
  <div id="avian-pivot">
    <svg width="${config.size}" height="${config.size}" viewBox="0 0 100 100" fill="none" style="display:block;overflow:visible;filter:drop-shadow(0 6px 12px rgba(15,23,42,0.16));">
${reticleMarkup}      <g fill="${config.color}"${strokeAttrs}>
        <path id="avian-wing-l" />
        <path id="avian-wing-r" />
        <path d="${TORSO_PATH_D}" />
      </g>
    </svg>
  </div>
</div>

<script>
(() => {
  const SIZE = ${config.size};
  const TURN_SPEED = ${config.turnSpeed.toFixed(1)};
  const FLAP = ${config.flapSensitivity.toFixed(1)};
  const FRAMES = ${JSON.stringify(compactFrames)};

  const root = document.getElementById('avian-cursor');
  const pivot = document.getElementById('avian-pivot');
  const wL = document.getElementById('avian-wing-l');
  const wR = document.getElementById('avian-wing-r');
  const hoverRing = document.getElementById('avian-hover-ring');
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  let mx = innerWidth * 0.5, my = innerHeight * 0.4, rx = mx, ry = my, px = rx, py = ry;
  let currentHeading = 0, targetHeading = 0, currentBank = 0;
  let phase = 0.25, targetPhase = 0.25;
  let lastY = scrollY, lastWheel = 0, lastTouch = null, lastImpulse = performance.now();

${horizontalHandlers}

  function notch(ax, ay, bx, by, depth) {
    const midX = (ax + bx) * 0.5, midY = (ay + by) * 0.5;
    const dx = 46 - midX, dy = 31 - midY, len = Math.hypot(dx, dy) || 1;
    return [midX + (dx / len) * depth, midY + (dy / len) * depth];
  }

  function morphWings(ph) {
    const w = ((ph % 1) + 1) % 1, s = w * 8, i = Math.floor(s) % 8, j = (i + 1) % 8;
    const t = 0.5 - 0.5 * Math.cos((s - Math.floor(s)) * Math.PI);
    const a = FRAMES[i], b = FRAMES[j], p = {};
    for (const k in a) p[k] = a[k] + (b[k] - a[k]) * t;
    const f = (n) => n.toFixed(2), m = (x) => (100 - x).toFixed(2);
    const n1 = notch(p.tipX, p.tipY, p.p1x, p.p1y, 2.35);
    const n2 = notch(p.p1x, p.p1y, p.p2x, p.p2y, 2.25);
    const n3 = notch(p.p2x, p.p2y, p.p3x, p.p3y, 2.1);
    const n4 = notch(p.p3x, p.p3y, p.p4x, p.p4y, 1.9);
    const n5 = notch(p.p4x, p.p4y, p.p5x, p.p5y, 1.65);
    const n6 = notch(p.p5x, p.p5y, p.p6x, p.p6y, 1.35);

    wL.setAttribute('d', \`M 46.2 \${f(p.shY)} C \${f(p.c1x)} \${f(p.c1y)}, \${f(p.c2x)} \${f(p.c2y)}, \${f(p.tipX)} \${f(p.tipY)} Q \${f(n1[0])} \${f(n1[1])}, \${f(p.p1x)} \${f(p.p1y)} Q \${f(n2[0])} \${f(n2[1])}, \${f(p.p2x)} \${f(p.p2y)} Q \${f(n3[0])} \${f(n3[1])}, \${f(p.p3x)} \${f(p.p3y)} Q \${f(n4[0])} \${f(n4[1])}, \${f(p.p4x)} \${f(p.p4y)} Q \${f(n5[0])} \${f(n5[1])}, \${f(p.p5x)} \${f(p.p5y)} Q \${f(n6[0])} \${f(n6[1])}, \${f(p.p6x)} \${f(p.p6y)} Q \${f(p.tr1x)} \${f(p.tr1y + 1.1)}, \${f(p.tr2x)} \${f(p.tr2y)} Q 43.2 \${f(p.rootY - 1.1)}, 46.2 \${f(p.rootY)} Z\`);
    wR.setAttribute('d', \`M 53.8 \${f(p.shY)} C \${m(p.c1x)} \${f(p.c1y)}, \${m(p.c2x)} \${f(p.c2y)}, \${m(p.tipX)} \${f(p.tipY)} Q \${m(n1[0])} \${f(n1[1])}, \${m(p.p1x)} \${f(p.p1y)} Q \${m(n2[0])} \${f(n2[1])}, \${m(p.p2x)} \${f(p.p2y)} Q \${m(n3[0])} \${f(n3[1])}, \${m(p.p3x)} \${f(p.p3y)} Q \${m(n4[0])} \${f(n4[1])}, \${m(p.p4x)} \${f(p.p4y)} Q \${m(n5[0])} \${f(n5[1])}, \${m(p.p5x)} \${f(p.p5y)} Q \${m(n6[0])} \${f(n6[1])}, \${m(p.p6x)} \${f(p.p6y)} Q \${m(p.tr1x)} \${f(p.tr1y + 1.1)}, \${m(p.tr2x)} \${f(p.tr2y)} Q 56.8 \${f(p.rootY - 1.1)}, 53.8 \${f(p.rootY)} Z\`);
  }

  let prev = performance.now();
  function loop(now) {
    const dt = Math.min((now - prev) / 1000, 0.05);
    prev = now;
${wingLoopLogic}
    rx += (mx - rx) * Math.min(1, dt * 42);
    ry += (my - ry) * Math.min(1, dt * 42);
${rotationLoopLogic}
    root.style.transform = \`translate3d(\${(rx - SIZE * 0.5).toFixed(2)}px, \${(ry - SIZE * 0.08).toFixed(2)}px, 0)\`;
    pivot.style.transform = \`rotate(\${totalAngle.toFixed(2)}deg)\`;
    morphWings(phase);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
</script>`;
}
