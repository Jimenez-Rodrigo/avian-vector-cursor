import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Crosshair } from 'lucide-react';
import type { CardinalHeading } from '../engine/flightKinematics';

interface HorizontalCrosswindTrackProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  onHorizontalScrollDelta: (dx: number) => void;
  onPointHeading: (heading: CardinalHeading) => void;
  onWaypointHit: (waypoint: string) => void;
}

const WAYPOINTS = [
  {
    code: 'WPT 01',
    distance: '000 NM',
    title: 'Westbound Departure Gate',
    note: 'Swipe horizontally, hold Shift + Wheel, or drag the track to pivot cleanly to 90° East or 270° West.',
  },
  {
    code: 'WPT 02',
    distance: '100 NM',
    title: 'Crosswind Shear Channel',
    note: 'Notice how moving your cursor vertically while flying East or West banks the bird ±20° naturally into turns.',
  },
  {
    code: 'WPT 03',
    distance: '200 NM',
    title: 'Mid-Span Heading Check',
    note: 'Shortest-arc angular transitions eliminate 360° spin loops across every 0° / 90° / 180° / 270° quadrant.',
  },
  {
    code: 'WPT 04',
    distance: '300 NM',
    title: 'Beak-Tip Lateral Calibration',
    note: 'Click any waypoint check button while facing 90° or 270°—the hotspot stays locked to SVG coordinate (50, 8).',
  },
  {
    code: 'WPT 05',
    distance: '400 NM',
    title: 'Tailwind Cruise Segment',
    note: 'Combine Horizontal Scroll with Auto + Scroll mode for continuous cruising wingbeats boosted by swipe speed.',
  },
  {
    code: 'WPT 06',
    distance: '500 NM',
    title: 'Eastbound Horizon Boundary',
    note: 'Even at the far right edge, wheel impulses keep driving wingbeats and heading turns without stalling.',
  },
];

export function HorizontalCrosswindTrack({
  enabled,
  onToggleEnabled,
  onHorizontalScrollDelta,
  onPointHeading,
  onWaypointHit,
}: HorizontalCrosswindTrackProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollLeftRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number; startScroll: number }>({
    active: false,
    startX: 0,
    startScroll: 0,
  });

  const [progressNm, setProgressNm] = useState(0);
  const [captureWheel, setCaptureWheel] = useState(false);

  const handleTrackScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const current = el.scrollLeft;
    const dx = current - lastScrollLeftRef.current;
    lastScrollLeftRef.current = current;

    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgressNm(Math.round((current / maxScroll) * 500));

    if (Math.abs(dx) >= 0.2) {
      onHorizontalScrollDelta(dx);
    }
  };

  const handleTrackWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el || !enabled) return;

    // Optional single-axis mouse wheel redirect inside the runway track
    if (captureWheel && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
      onHorizontalScrollDelta(e.deltaY);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const delta = dragRef.current.startX - e.clientX;
    el.scrollLeft = dragRef.current.startScroll + delta;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const glideBy = (amount: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (enabled) {
      onPointHeading(amount > 0 ? 90 : 270);
    }
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section
      id="horizontal-test-area"
      aria-label="Horizontal Scroll Crosswind Test Area"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-8">
        {/* Header & Mode Switch */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-medium text-slate-500">
              Lateral Airspace Test Area · 000 NM to 500 NM
            </p>
            <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Horizontal Scroll Crosswind Track
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Swipe horizontally, hold <span className="font-mono text-xs text-slate-800">Shift + Wheel</span>, drag the runway, or use the glide controls to steer <strong className="font-semibold text-slate-900">90° Right</strong> and <strong className="font-semibold text-slate-900">270° Left</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleEnabled}
              className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-95 ${
                enabled
                  ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Horizontal Scroll: {enabled ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCaptureWheel((prev) => !prev)}
              disabled={!enabled}
              title="Convert vertical mouse-wheel scrolling into horizontal movement while hovering this runway"
              className={`inline-flex h-9 items-center whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-95 disabled:opacity-45 ${
                captureWheel && enabled
                  ? 'border-blue-700 bg-blue-50 text-blue-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Wheel → Horizontal: {captureWheel && enabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        {/* Runway Telemetry & Quick Glide Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-slate-600">
            <span>
              Distance:{' '}
              <strong className="font-semibold text-slate-900">
                {String(progressNm).padStart(3, '0')} NM
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Mode:{' '}
              <strong className="font-semibold text-slate-900">
                {enabled ? '4-Way (0° / 90° / 180° / 270°)' : 'Vertical Only (0° / 180°)'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => glideBy(-420)}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Glide West (270°)</span>
            </button>
            <button
              type="button"
              onClick={() => glideBy(420)}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <span>Glide East (90°)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Horizontal Runway */}
        <div
          ref={scrollerRef}
          onScroll={handleTrackScroll}
          onWheel={handleTrackWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-[#f8f9fb] pb-3 pt-4 select-none"
        >
          <div className="flex w-max items-stretch gap-4 px-4">
            {WAYPOINTS.map((wp) => (
              <article
                key={wp.code}
                className="flex w-[310px] shrink-0 flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 sm:w-[340px]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums text-slate-500">
                    <span className="font-semibold text-slate-900">{wp.distance}</span>
                    <span>{wp.code}</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2.5 flex items-center gap-1.5"
                  >
                    <span className="h-2 w-px bg-slate-400" />
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="h-1.5 w-px bg-slate-300" />
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="h-2 w-px bg-slate-400" />
                  </div>
                  <h3 className="mt-3.5 font-display text-base font-bold tracking-tight text-slate-900">
                    {wp.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {wp.note}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onWaypointHit(`${wp.code} (${wp.distance})`)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white active:scale-95"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>Check Hotspot</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => onPointHeading(270)}
                      title="Orient West (270°)"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => onPointHeading(90)}
                      title="Orient East (90°)"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
