import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Crosshair, RotateCcw } from 'lucide-react';
import {
  FLIGHT_FRAMES,
  getWingPaths,
  needsDarkContour,
  TORSO_PATH_D,
  type CardinalHeading,
} from '../engine/flightKinematics';

interface SpriteSheetAndTargetsProps {
  cursorColor: string;
  inspectedFrame: number | null;
  onSelectFrame: (index: number) => void;
  setFrameCardRef: (index: number, el: HTMLButtonElement | null) => void;
  onPointUp: () => void;
  onPointDown: () => void;
  onTargetHit: (targetName: string) => CardinalHeading;
}

interface PrecisionHits {
  up: number;
  down: number;
  lateral: number;
  lastTarget: string | null;
  lastHeading: CardinalHeading | null;
}

const TARGET_PADS = [
  { id: 'A', label: 'Target A', subtitle: 'Standard pad' },
  { id: 'B', label: 'Target B', subtitle: 'Test at 0° Up' },
  { id: 'C', label: 'Target C', subtitle: 'Test at 180° Down' },
  { id: 'D', label: 'Target D', subtitle: 'Micro-center 18px' },
];

export function SpriteSheetAndTargets({
  cursorColor,
  inspectedFrame,
  onSelectFrame,
  setFrameCardRef,
  onPointUp,
  onPointDown,
  onTargetHit,
}: SpriteSheetAndTargetsProps) {
  const [hits, setHits] = useState<PrecisionHits>({
    up: 0,
    down: 0,
    lateral: 0,
    lastTarget: null,
    lastHeading: null,
  });

  const contour = needsDarkContour(cursorColor);

  const precomputedWings = useMemo(
    () => FLIGHT_FRAMES.map((frame) => getWingPaths(frame)),
    []
  );

  const handlePadClick = (label: string) => {
    const activeHeading = onTargetHit(label);
    setHits((prev) => ({
      up: activeHeading === 0 ? prev.up + 1 : prev.up,
      down: activeHeading === 180 ? prev.down + 1 : prev.down,
      lateral: activeHeading === 90 || activeHeading === 270 ? prev.lateral + 1 : prev.lateral,
      lastTarget: label,
      lastHeading: activeHeading,
    }));
  };

  const resetHits = () => {
    setHits({ up: 0, down: 0, lateral: 0, lastTarget: null, lastHeading: null });
  };

  const activeCaption =
    inspectedFrame !== null
      ? `Frame ${inspectedFrame + 1} · ${FLIGHT_FRAMES[inspectedFrame].name} — ${FLIGHT_FRAMES[inspectedFrame].caption}`
      : 'Scroll anywhere to drive the 8-frame cycle live, or click any frame to hold that wing posture on the cursor.';

  return (
    <section id="kinematics-lab" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      {/* 8-Frame Interactive Sprite Sheet */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              8-Frame Top-Down Flight Cycle
            </h2>
            <p className="mt-1 text-sm text-slate-600">{activeCaption}</p>
          </div>
          <div className="shrink-0 font-mono text-xs tabular-nums text-slate-500">
            Hotspot (50, 8) · 6 Primary Feathers
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {FLIGHT_FRAMES.map((frame, index) => {
            const wings = precomputedWings[index];
            const isInspected = inspectedFrame === index;
            return (
              <button
                key={frame.name}
                ref={(el) => setFrameCardRef(index, el)}
                type="button"
                onClick={() => onSelectFrame(index)}
                className={`group flex flex-col items-center rounded-xl border p-3 text-center transition-all duration-150 hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] ${
                  isInspected
                    ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700'
                    : 'border-slate-200 bg-[#f8f9fb]'
                }`}
              >
                <div className="flex h-20 w-full items-center justify-center">
                  <svg
                    className="h-20 w-20 overflow-visible transition-transform duration-150 group-hover:scale-105"
                    viewBox="0 0 100 100"
                    fill="none"
                    aria-hidden="true"
                  >
                    <g stroke="#94a3b8" strokeWidth="1.05" strokeLinecap="round">
                      <line x1="50" y1="1" x2="50" y2="4.5" opacity="0.65" />
                      <line x1="43" y1="8" x2="46.5" y2="8" opacity="0.65" />
                      <line x1="53.5" y1="8" x2="57" y2="8" opacity="0.65" />
                      <circle cx="50" cy="8" r="1.2" fill="#dc2626" stroke="none" />
                    </g>
                    <g
                      fill={cursorColor}
                      stroke={contour ? '#1e293b' : 'none'}
                      strokeWidth={contour ? '1.35' : undefined}
                      strokeLinejoin={contour ? 'round' : undefined}
                    >
                      <path d={wings.left} />
                      <path d={wings.right} />
                      <path d={TORSO_PATH_D} />
                    </g>
                  </svg>
                </div>
                <span className="mt-1.5 font-mono text-[11px] font-semibold tabular-nums text-slate-900">
                  F{index + 1}
                </span>
                <span className="mt-0.5 text-[11px] leading-tight text-slate-600">
                  {frame.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Beak-Tip Click Precision Test Pad */}
      <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
              Beak-Tip Hotspot Precision Pad
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Because the SVG container translates by <span className="font-mono text-xs text-slate-800">(-50%, -8%)</span> and rotates around <span className="font-mono text-xs text-slate-800">50% 8%</span>, the beak tip stays pinned to your exact click coordinates in both 0° and 180° headings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPointUp}
              className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Test 0° Up</span>
            </button>
            <button
              type="button"
              onClick={onPointDown}
              className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              <span>Test 180° Down</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Telemetry Row for Hits */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
            <span>
              Total Hits:{' '}
              <strong className="font-semibold text-slate-900">
                {hits.up + hits.down + hits.lateral}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              0° Up: <strong className="font-semibold text-slate-900">{hits.up}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              180° Down: <strong className="font-semibold text-slate-900">{hits.down}</strong>
            </span>
            {hits.lateral > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  90°/270° Lateral:{' '}
                  <strong className="font-semibold text-slate-900">{hits.lateral}</strong>
                </span>
              </>
            )}
            {hits.lastTarget && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  Last: {hits.lastTarget} ({hits.lastHeading}°)
                </span>
              </>
            )}
          </div>

          {hits.up + hits.down + hits.lateral > 0 && (
            <button
              type="button"
              onClick={resetHits}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset count</span>
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TARGET_PADS.map((pad) => {
            const isMicro = pad.id === 'D';
            return (
              <div
                key={pad.id}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#f8f9fb] p-4"
              >
                {isMicro ? (
                  <button
                    type="button"
                    onClick={() => handlePadClick(pad.label)}
                    aria-label="Hit micro 18px beak-tip target"
                    className="group flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-slate-400 bg-white transition-all hover:border-slate-900 hover:bg-slate-900 active:scale-90"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-600/15 group-hover:bg-red-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePadClick(pad.label)}
                    className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 transition-all hover:border-slate-900 hover:bg-slate-900 hover:text-white active:scale-95"
                  >
                    <Crosshair className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-red-400" />
                    <span className="font-mono">{pad.label}</span>
                  </button>
                )}
                <span className="mt-2.5 text-xs font-medium text-slate-600">{pad.subtitle}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
