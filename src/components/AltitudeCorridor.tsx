import { ArrowDown, ArrowUp } from 'lucide-react';

interface AltitudeCorridorProps {
  onClimbToTop: () => void;
  onDiveToStudio: () => void;
}

interface StratumItem {
  elevation: string;
  code: string;
  title: string;
  summary: string;
  specs: { label: string; value: string }[];
}

const ALTITUDE_STRATA: StratumItem[] = [
  {
    elevation: '10,000 ft',
    code: 'Stratum 01 · Boundary-Free Sensing',
    title: 'Immediate Wheel, Scroll & Touch Reaction',
    summary:
      'Standard scroll handlers stall whenever window.scrollY reaches 0 or the bottom of the page. This engine listens to wheel, scroll, and touchmove impulses simultaneously so upward and downward gestures trigger wingbeats and 0° / 180° orientation changes even at the viewport edges.',
    specs: [
      { label: 'Input Channels', value: 'wheel · scroll · touchmove' },
      { label: 'Edge Response', value: 'Active at 0px & max scroll' },
      { label: 'Dedup Window', value: '16 ms wheel priority' },
    ],
  },
  {
    elevation: '7,500 ft',
    code: 'Stratum 02 · Carpal Wrist Kinematics',
    title: 'Cosine-Eased 8-Frame Wing Morphing',
    summary:
      'Left and right wing paths are computed symmetrically across x = 50 from cubic leading-edge Bezier curves and six inward-notched primary flight feathers. Cosine ease-in-out interpolation prevents abrupt snaps between upstroke foreshortening and full horizontal soaring.',
    specs: [
      { label: 'Interpolation', value: '0.5 - 0.5 · cos(πt)' },
      { label: 'Primary Feathers', value: '6 notched slots / wing' },
      { label: 'Render Cadence', value: 'Direct RAF SVG path update' },
    ],
  },
  {
    elevation: '5,000 ft',
    code: 'Stratum 03 · Aerodynamic Settling',
    title: 'Idle Glide Recovery at 420 ms',
    summary:
      'As soon as scroll impulses pause for roughly 420 milliseconds, the wing phase eases smoothly back toward phase 0.25—Frame 3 (Full Horizontal Glide)—leaving the bird poised in a balanced soaring silhouette while you read or click.',
    specs: [
      { label: 'Rest Posture', value: 'Frame 3 · Full Glide (0.25)' },
      { label: 'Settle Delay', value: '420 ms after last impulse' },
      { label: 'Wrap Continuity', value: 'Shortest circular phase arc' },
    ],
  },
  {
    elevation: '2,500 ft',
    code: 'Stratum 04 · Bounded Heading & Banking',
    title: 'Strictly Bounded 0°–180° Pitch & ±20° Roll',
    summary:
      'Linear interpolation clamps currentHeading strictly inside [0°, 180°], eliminating 360° modulo wrap-around spin loops. Horizontal cursor velocity applies damped banking tilt scaled by cos(currentHeading) and clamped to [-20°, +20°], keeping total rotation strictly inside [-25°, 205°].',
    specs: [
      { label: 'Heading Bounds', value: '0° (Up) ↔ 180° (Down)' },
      { label: 'Banking Clamp', value: '[-20°, +20°] · cos(θ)' },
      { label: 'Total Rotation', value: 'Strictly [-25°, 205°]' },
    ],
  },
  {
    elevation: '500 ft',
    code: 'Stratum 05 · Approach & Export Threshold',
    title: 'Ready for Custom Tuning & Single-File Export',
    summary:
      'You have descended 9,500 simulated feet from stratospheric entry to ground approach. Scroll back upward to test an immediate 0° climbing pivot, or continue into the studio below to tune silhouette scale, turn responsiveness, color, and export a standalone drop-in snippet.',
    specs: [
      { label: 'Corridor Span', value: '10,000 ft → 500 ft' },
      { label: 'Hotspot Pin', value: 'translate(-50%, -8%)' },
      { label: 'Pivot Anchor', value: 'transform-origin: 50% 8%' },
    ],
  },
];

export function AltitudeCorridor({
  onClimbToTop,
  onDiveToStudio,
}: AltitudeCorridorProps) {
  return (
    <section
      id="altitude-corridor"
      aria-label="Scrollable Altitude Flight Corridor"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      {/* Corridor Header */}
      <div className="flex flex-col justify-between gap-4 border-t border-slate-300/90 pt-10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium text-slate-500">
            Vertical Flight Test Corridor · 10,000 ft to 500 ft
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Scroll Through Five Altitude Strata
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClimbToTop}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Climb to 10,000 ft</span>
          </button>
          <button
            type="button"
            onClick={onDiveToStudio}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-95"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span>Dive to Studio</span>
          </button>
        </div>
      </div>

      {/* Tall Architectural Altitude Strata (generates generous 300vh+ total scroll travel) */}
      <div className="divide-y divide-slate-200/90 border-y border-slate-200/90">
        {ALTITUDE_STRATA.map((stratum, idx) => (
          <article
            key={stratum.elevation}
            className="grid min-h-[54vh] grid-cols-1 items-center gap-8 py-14 md:grid-cols-12 md:gap-10"
          >
            {/* Left Elevation Column */}
            <div className="flex flex-row items-baseline justify-between md:col-span-3 md:flex-col md:justify-start">
              <div className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 sm:text-4xl">
                {stratum.elevation}
              </div>
              <div className="mt-1 font-mono text-xs text-slate-500">
                {stratum.code}
              </div>
              {/* Subtle Hairline Altitude Scale Ticks */}
              <div
                aria-hidden="true"
                className="mt-6 hidden w-24 flex-col gap-2 md:flex"
              >
                <span className="h-px w-full bg-slate-400" />
                <span className="h-px w-12 bg-slate-300" />
                <span className="h-px w-16 bg-slate-300" />
                <span className="h-px w-10 bg-slate-300" />
              </div>
            </div>

            {/* Right Architectural Stratum Content */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 sm:p-8 md:col-span-9">
              <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {stratum.title}
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                {stratum.summary}
              </p>

              {/* Unboxed Precision Spec Strip */}
              <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                {stratum.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs font-medium text-slate-500">{spec.label}</dt>
                    <dd className="mt-1 font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {idx === 2 && (
                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={onClimbToTop}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Reverse &amp; Climb (Watch 0° Turn)</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDiveToStudio}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-95"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>Continue Descent to Studio</span>
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
