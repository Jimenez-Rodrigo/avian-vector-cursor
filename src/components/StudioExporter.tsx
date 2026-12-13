import { useMemo, useState, type RefObject } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Download,
  Lock,
  LockOpen,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {
  generateStandaloneSnippet,
  type CardinalHeading,
  type CursorStudioConfig,
} from '../engine/flightKinematics';

export interface StudioTelemetryRefs {
  headingPillRef: RefObject<HTMLSpanElement | null>;
  targetValRef: RefObject<HTMLSpanElement | null>;
  currentValRef: RefObject<HTMLSpanElement | null>;
  bankValRef: RefObject<HTMLSpanElement | null>;
}

interface StudioExporterProps {
  config: CursorStudioConfig;
  orientationLocked: boolean;
  lockedHeading: CardinalHeading;
  telemetryRefs: StudioTelemetryRefs;
  onConfigChange: (patch: Partial<CursorStudioConfig>) => void;
  onPointHeading: (heading: CardinalHeading) => void;
  onToggleLock: () => void;
  onResetDefaults: () => void;
  onOpenShareCard: () => void;
  onNotify: (message: string) => void;
}

const COLOR_SWATCHES = [
  { hex: '#181b20', label: 'Obsidian Ink' },
  { hex: '#1d4ed8', label: 'Cobalt Falcon' },
  { hex: '#be123c', label: 'Crimson Swift' },
  { hex: '#0f766e', label: 'Teal Kingfisher' },
  { hex: '#ffffff', label: 'Albatross White (dark contour)' },
];

export function StudioExporter({
  config,
  orientationLocked,
  lockedHeading,
  telemetryRefs,
  onConfigChange,
  onPointHeading,
  onToggleLock,
  onResetDefaults,
  onOpenShareCard,
  onNotify,
}: StudioExporterProps) {
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => generateStandaloneSnippet(config), [config]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(snippet);
      } else {
        const ta = document.createElement('textarea');
        ta.value = snippet;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      onNotify('Standalone HTML/CSS/JS snippet copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Select the code block and press Ctrl/Cmd+C to copy');
    }
  };

  const handleDownloadHtml = () => {
    const standaloneDoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Top-Down Flying Bird Vector Cursor</title>
  <style>
    body {
      margin: 0;
      min-height: 300vh;
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(180deg, #edf3f8 0%, #f7f6f2 65%, #eeebe3 100%);
      color: #0f172a;
      display: flex;
      justify-content: center;
      padding: 4rem 1.5rem;
    }
    main { max-width: 42rem; text-align: center; }
    p { color: #475569; line-height: 1.6; }
  </style>
</head>
<body>
  <main>
    <h1>Top-Down Flying Bird Vector Cursor</h1>
    <p>Scroll down to dive (180°) and scroll up to climb (0°). Pause scrolling for 420ms to settle into horizontal glide.</p>
  </main>
${snippet}
</body>
</html>`;

    const blob = new Blob([standaloneDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'avian-vector-cursor.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Downloaded standalone avian-vector-cursor.html');
  };

  return (
    <section id="studio-section" className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-8 lg:p-10">
        {/* Studio Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium text-slate-500">
              Customization &amp; Standalone Export Studio
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Tune Flight Parameters &amp; Export Snippet
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Adjust silhouette scale, turn speed, flap responsiveness, color, and optical reticle visibility. The standalone HTML/CSS/JS snippet updates live.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 self-start md:self-auto">
            <a
              href="https://github.com/Jimenez-Rodrigo/avian-vector-cursor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span>GitHub</span>
            </a>
            <button
              type="button"
              onClick={onOpenShareCard}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Configuration Column */}
          <div className="space-y-6 lg:col-span-5">
            {/* Live Orientation & Wing Mode Controls */}
            <div className="rounded-xl border border-slate-200 bg-[#f8f9fb] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Heading &amp; Wing Drive
                </span>
                <span
                  ref={telemetryRefs.headingPillRef}
                  className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white"
                >
                  ↑ 0° UP
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-white py-2 text-center font-mono text-xs tabular-nums">
                <div>
                  <span className="block text-[10px] text-slate-500">Target</span>
                  <span ref={telemetryRefs.targetValRef} className="font-semibold text-slate-900">
                    0°
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">Current</span>
                  <span ref={telemetryRefs.currentValRef} className="font-semibold text-slate-900">
                    0.0°
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">Bank</span>
                  <span ref={telemetryRefs.bankValRef} className="font-semibold text-slate-900">
                    +0.0°
                  </span>
                </div>
              </div>

              <div
                className={`mt-3 grid gap-2 ${
                  config.allowHorizontalScroll ? 'grid-cols-4' : 'grid-cols-2'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPointHeading(0)}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span>{config.allowHorizontalScroll ? '0°' : 'Point Up (0°)'}</span>
                </button>
                {config.allowHorizontalScroll && (
                  <button
                    type="button"
                    onClick={() => onPointHeading(90)}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>90°</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onPointHeading(180)}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  <span>{config.allowHorizontalScroll ? '180°' : 'Point Down (180°)'}</span>
                </button>
                {config.allowHorizontalScroll && (
                  <button
                    type="button"
                    onClick={() => onPointHeading(270)}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>270°</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onToggleLock}
                className={`mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-95 ${
                  orientationLocked
                    ? 'border-amber-600 bg-amber-600 text-white hover:bg-amber-700'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {orientationLocked ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <LockOpen className="h-3.5 w-3.5 text-slate-500" />
                )}
                <span>
                  {orientationLocked
                    ? `Orientation Locked at ${lockedHeading}° — Unlock`
                    : 'Reset & Lock Orientation'}
                </span>
              </button>

              <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => onConfigChange({ wingMode: 'scroll' })}
                  className={`h-8 whitespace-nowrap rounded-md px-1.5 text-xs font-semibold transition-colors ${
                    config.wingMode === 'scroll'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Scroll
                </button>
                <button
                  type="button"
                  onClick={() => onConfigChange({ wingMode: 'hybrid' })}
                  className={`h-8 whitespace-nowrap rounded-md px-1.5 text-xs font-semibold transition-colors ${
                    config.wingMode === 'hybrid'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Auto + Scroll
                </button>
                <button
                  type="button"
                  onClick={() => onConfigChange({ wingMode: 'auto' })}
                  className={`h-8 whitespace-nowrap rounded-md px-1.5 text-xs font-semibold transition-colors ${
                    config.wingMode === 'auto'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Auto-Flap
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-500">
                {config.wingMode === 'hybrid'
                  ? 'Continuous steady cruising wingbeats that surge faster whenever you scroll.'
                  : config.wingMode === 'auto'
                    ? 'Constant rhythmic flapping independent of scroll speed; scrolling still steers 0° / 180°.'
                    : 'Wings beat solely in response to scroll impulses and settle into Frame 3 glide after 420 ms.'}
              </p>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="studio-size" className="font-semibold text-slate-800">
                    Silhouette Size
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {config.size} px
                  </span>
                </div>
                <input
                  id="studio-size"
                  type="range"
                  min={42}
                  max={120}
                  step={2}
                  value={config.size}
                  onChange={(e) => onConfigChange({ size: Number(e.target.value) })}
                  className="studio-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>42px</span>
                  <span>80px</span>
                  <span>120px</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="studio-turn" className="font-semibold text-slate-800">
                    180° Turn Speed
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {config.turnSpeed.toFixed(1)}×
                  </span>
                </div>
                <input
                  id="studio-turn"
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={config.turnSpeed}
                  onChange={(e) => onConfigChange({ turnSpeed: Number(e.target.value) })}
                  className="studio-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>0.3× Slow</span>
                  <span>1.0×</span>
                  <span>2.5× Crisp</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="studio-flap" className="font-semibold text-slate-800">
                    Flap Sensitivity
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {config.flapSensitivity.toFixed(1)}×
                  </span>
                </div>
                <input
                  id="studio-flap"
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={config.flapSensitivity}
                  onChange={(e) => onConfigChange({ flapSensitivity: Number(e.target.value) })}
                  className="studio-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>0.3× Calm</span>
                  <span>1.0×</span>
                  <span>2.5× Rapid</span>
                </div>
              </div>
            </div>

            {/* Silhouette Color Picker */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Silhouette Color</span>
                <span className="font-mono text-[11px] text-slate-500">
                  {config.color.toUpperCase()}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const active = config.color.toLowerCase() === swatch.hex.toLowerCase();
                  const bgClass =
                    swatch.hex === '#181b20'
                      ? 'bg-[#181b20]'
                      : swatch.hex === '#1d4ed8'
                        ? 'bg-[#1d4ed8]'
                        : swatch.hex === '#be123c'
                          ? 'bg-[#be123c]'
                          : swatch.hex === '#0f766e'
                            ? 'bg-[#0f766e]'
                            : 'bg-white border border-slate-300';
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      aria-label={swatch.label}
                      onClick={() => onConfigChange({ color: swatch.hex })}
                      className={`h-8 w-8 rounded-full transition-transform hover:scale-105 ${bgClass} ${
                        active ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                      }`}
                    />
                  );
                })}

                <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-[#f8f9fb] px-2.5 text-xs font-medium text-slate-700">
                  <span>Custom</span>
                  <input
                    type="color"
                    aria-label="Custom silhouette color"
                    value={config.color}
                    onChange={(e) => onConfigChange({ color: e.target.value })}
                    className="h-5 w-5 border-0 bg-transparent p-0"
                  />
                </label>
              </div>
            </div>

            {/* Horizontal Scroll Toggle */}
            <label
              htmlFor="studio-horizontal-toggle"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8f9fb] px-4 py-3"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-900">
                  Horizontal Scroll Flight (90° / 270°)
                </span>
                <span className="block text-xs text-slate-500">
                  Enables 4-way heading turns &amp; 2D banking on lateral scroll
                </span>
              </div>
              <input
                id="studio-horizontal-toggle"
                type="checkbox"
                checked={config.allowHorizontalScroll}
                onChange={(e) =>
                  onConfigChange({ allowHorizontalScroll: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 accent-slate-900"
              />
            </label>

            {/* Optical Reticle Toggle */}
            <label
              htmlFor="studio-reticle-toggle"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8f9fb] px-4 py-3"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-900">
                  Beak-Tip Optical Crosshair
                </span>
                <span className="block text-xs text-slate-500">
                  Displays subtle crosshair &amp; red dot at (50, 8)
                </span>
              </div>
              <input
                id="studio-reticle-toggle"
                type="checkbox"
                checked={config.showReticle}
                onChange={(e) => onConfigChange({ showReticle: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-slate-900"
              />
            </label>
          </div>

          {/* Right Standalone Code Export Column */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-b-0 border-slate-800 bg-slate-900 px-4 py-3">
              <span className="font-mono text-xs text-slate-300">
                avian-vector-cursor.html
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 active:scale-95"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .html</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 active:scale-95"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre className="max-h-[480px] flex-1 overflow-auto rounded-b-xl border border-slate-800 bg-[#0d1117] p-4 font-mono text-[11.5px] leading-relaxed text-slate-200">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
