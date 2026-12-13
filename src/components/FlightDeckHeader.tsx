import { useState, type RefObject } from 'react';
import { ArrowDown, ArrowUp, Lock, LockOpen, Play, Wind } from 'lucide-react';
import {
  FLIGHT_FRAMES,
  getWingPaths,
  TORSO_PATH_D,
  type CardinalHeading,
  type WingDriveMode,
} from '../engine/flightKinematics';

export interface FlightDeckTelemetryRefs {
  headingBadgeRef: RefObject<HTMLSpanElement | null>;
  targetAngleRef: RefObject<HTMLSpanElement | null>;
  currentAngleRef: RefObject<HTMLSpanElement | null>;
  bankAngleRef: RefObject<HTMLSpanElement | null>;
  wingFrameRef: RefObject<HTMLSpanElement | null>;
  altitudeRef: RefObject<HTMLSpanElement | null>;
}

interface FlightDeckHeaderProps {
  telemetryRefs: FlightDeckTelemetryRefs;
  orientationLocked: boolean;
  lockedHeading: CardinalHeading;
  wingMode: WingDriveMode;
  onPointUp: () => void;
  onPointDown: () => void;
  onToggleLock: () => void;
  onCycleWingMode: () => void;
}

const BRAND_WINGS = getWingPaths(FLIGHT_FRAMES[2]);

export function FlightDeckHeader({
  telemetryRefs,
  orientationLocked,
  lockedHeading,
  wingMode,
  onPointUp,
  onPointDown,
  onToggleLock,
  onCycleWingMode,
}: FlightDeckHeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  const modeLabel =
    wingMode === 'hybrid'
      ? 'Auto + Scroll'
      : wingMode === 'auto'
        ? 'Auto-Flap'
        : 'Scroll Flap';
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-[#f7f8fa]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-slate-900 text-white ring-1 ring-slate-900/10">
            {logoFailed ? (
              <svg className="h-5 w-5" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
                <path d={BRAND_WINGS.left} />
                <path d={BRAND_WINGS.right} />
                <path d={TORSO_PATH_D} />
              </svg>
            ) : (
              <img
                src="/src/assets/images/avian_cursor_logo_1797164033436.jpg"
                alt="Avian Cursor logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-cover"
              />
            )}
          </span>
          <span className="font-display text-sm font-bold tracking-tight">Avian Cursor</span>
        </a>

        {/* Live Telemetry Readout (tabular monospace, zero layout jitter) */}
        <div className="hidden min-w-0 items-center gap-4 border-x border-slate-200/90 px-4 text-xs lg:flex">
          <span
            ref={telemetryRefs.headingBadgeRef}
            className="inline-flex min-w-[92px] shrink-0 items-center justify-center rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-white"
          >
            ↑ 0° UP
          </span>

          <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-600">
            <span className="whitespace-nowrap">
              Tgt{' '}
              <strong ref={telemetryRefs.targetAngleRef} className="font-semibold text-slate-900">
                0°
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span className="whitespace-nowrap">
              Cur{' '}
              <strong
                ref={telemetryRefs.currentAngleRef}
                className="inline-block w-[46px] text-right font-semibold text-slate-900"
              >
                0.0°
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span className="whitespace-nowrap">
              Bank{' '}
              <strong
                ref={telemetryRefs.bankAngleRef}
                className="inline-block w-[48px] text-right font-semibold text-slate-900"
              >
                +0.0°
              </strong>
            </span>
          </div>

          <span aria-hidden="true" className="h-4 w-px bg-slate-200" />

          <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-600">
            <span className="whitespace-nowrap">
              Wing{' '}
              <strong
                ref={telemetryRefs.wingFrameRef}
                className="inline-block w-[92px] font-semibold text-slate-900"
              >
                F3 Full Glide
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="whitespace-nowrap">
              Alt{' '}
              <strong
                ref={telemetryRefs.altitudeRef}
                className="inline-block w-[66px] text-right font-semibold text-slate-900"
              >
                10,000 ft
              </strong>
            </span>
          </div>
        </div>

        {/* Flight Deck Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPointUp}
            title="Set heading to 0° Up"
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300/90 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 active:scale-95"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">0°</span>
          </button>

          <button
            type="button"
            onClick={onPointDown}
            title="Set heading to 180° Down"
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300/90 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 active:scale-95"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">180°</span>
          </button>

          <button
            type="button"
            onClick={onToggleLock}
            title="Reset bank angle and lock or unlock orientation"
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-95 ${
              orientationLocked
                ? 'border-amber-600 bg-amber-600 text-white hover:bg-amber-700'
                : 'border-slate-300/90 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            {orientationLocked ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <LockOpen className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="hidden sm:inline">
              {orientationLocked ? `Locked ${lockedHeading}°` : 'Reset / Lock'}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleWingMode}
            title="Cycle wing mode: Scroll Flap → Auto + Scroll → Auto-Flap"
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors active:scale-95 ${
              wingMode === 'hybrid'
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : wingMode === 'auto'
                  ? 'bg-blue-700 text-white hover:bg-blue-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {wingMode === 'scroll' ? (
              <Play className="h-3 w-3 fill-current" />
            ) : (
              <Wind className="h-3.5 w-3.5" />
            )}
            <span>{modeLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
