import type { RefObject } from 'react';
import {
  FLIGHT_FRAMES,
  getWingPaths,
  needsDarkContour,
  TORSO_PATH_D,
} from '../engine/flightKinematics';

export interface BirdCursorRefs {
  rootRef: RefObject<HTMLDivElement | null>;
  pivotRef: RefObject<HTMLDivElement | null>;
  wingLeftRef: RefObject<SVGPathElement | null>;
  wingRightRef: RefObject<SVGPathElement | null>;
  hoverRingRef: RefObject<SVGCircleElement | null>;
}

interface BirdCursorOverlayProps {
  refs: BirdCursorRefs;
  enabled: boolean;
  size: number;
  color: string;
  showReticle: boolean;
}

const INITIAL_WINGS = getWingPaths(FLIGHT_FRAMES[2]);

export function BirdCursorOverlay({
  refs,
  enabled,
  size,
  color,
  showReticle,
}: BirdCursorOverlayProps) {
  const contour = needsDarkContour(color);

  return (
    <div
      ref={refs.rootRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[99999] will-change-transform ${
        enabled ? 'block' : 'hidden'
      }`}
    >
      <div
        ref={refs.pivotRef}
        className="origin-[50%_8%] will-change-transform"
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block overflow-visible drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)]"
        >
          {/* Subtle Optical Reticle & Red Hotspot Dot anchored at Beak Tip (50, 8) */}
          <g
            stroke="#64748b"
            strokeWidth="1.05"
            strokeLinecap="round"
            className={showReticle ? 'opacity-100' : 'opacity-0'}
          >
            <line x1="50" y1="0.5" x2="50" y2="4.4" opacity="0.7" />
            <line x1="42" y1="8" x2="46.4" y2="8" opacity="0.7" />
            <line x1="53.6" y1="8" x2="58" y2="8" opacity="0.7" />
            <circle cx="50" cy="8" r="1.35" fill="#dc2626" stroke="none" opacity="0.92" />
          </g>

          {/* Subtle Hover Ring that expands on interactive buttons, links, and inputs */}
          <circle
            ref={refs.hoverRingRef}
            cx="50"
            cy="8"
            r="5.2"
            stroke="#0f172a"
            strokeWidth="1.1"
            fill="none"
            opacity="0"
            className="transition-[opacity,r] duration-150"
          />

          {/* Top-Down Avian Silhouette */}
          <g
            fill={color}
            stroke={contour ? '#1e293b' : 'none'}
            strokeWidth={contour ? '1.35' : undefined}
            strokeLinejoin={contour ? 'round' : undefined}
          >
            <path ref={refs.wingLeftRef} d={INITIAL_WINGS.left} />
            <path ref={refs.wingRightRef} d={INITIAL_WINGS.right} />
            <path d={TORSO_PATH_D} />
          </g>
        </svg>
      </div>
    </div>
  );
}
