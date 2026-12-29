import {
  FastForward,
  Maximize2,
  Move,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { M11AnimState, M11ViewportState } from '../../types/module11';

interface CementingAnimationControlsProps {
  label?: string;
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
  onSeekProgress?: (progress: number) => void;
  steps?: Array<{ id: number; label: string; progress: number }>;
  viewport?: M11ViewportState;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetView?: () => void;
}

const SPEED_OPTIONS = [
  { label: 'Slow', value: 0.45 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

export function CementingAnimationControls({
  label = 'Animation Controls',
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
  onSeekProgress,
  steps,
  viewport,
  onZoomIn,
  onZoomOut,
  onResetView,
}: CementingAnimationControlsProps) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Playback + Speed */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-cyan-300 mr-1 whitespace-nowrap">
            {label}
          </span>
          {anim.running ? (
            <button
              type="button"
              onClick={onPause}
              className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
            >
              <Pause className="w-3 h-3" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayResume}
              className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
            >
              <Play className="w-3 h-3" />
              <span>{anim.progress > 0.02 || anim.timeSec > 0.05 ? 'Resume' : 'Play'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <FastForward className="w-3 h-3 text-slate-400" />
            {SPEED_OPTIONS.map((opt) => {
              const active = Math.abs(anim.speed - opt.value) < 0.05;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onSpeed(opt.value)}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer transition whitespace-nowrap ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Zoom / Pan Controls + Readout */}
        <div className="flex flex-wrap items-center gap-2">
          {viewport && onZoomIn && onZoomOut && onResetView && (
            <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
              <button
                type="button"
                onClick={onZoomOut}
                title="Zoom out"
                aria-label="Zoom out"
                className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10.5px] font-mono-tech text-slate-300 tabular-nums w-11 text-center">
                {Math.round(viewport.zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={onZoomIn}
                title="Zoom in"
                aria-label="Zoom in"
                className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onResetView}
                title="Return to default view"
                aria-label="Return to default view"
                className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10.5px] text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Default</span>
              </button>
              <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-slate-500 pl-1">
                <Move className="w-3 h-3" />
                Drag to pan
              </span>
            </div>
          )}

          <span className="text-[10px] font-mono-tech text-slate-400 tabular-nums whitespace-nowrap">
            {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ANIMATING' : 'PAUSED'} ·{' '}
            {Math.round(anim.progress * 100)}%
          </span>
        </div>
      </div>

      {/* Optional step-by-step scrubber & phase buttons */}
      {steps && onSeekProgress && (
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-mono-tech text-slate-400 whitespace-nowrap">
              Stage Scrub
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={anim.progress}
              onChange={(e) => onSeekProgress(Number(e.target.value))}
              aria-label="Cement placement stage progress"
              className="flex-1 accent-cyan-400 cursor-pointer h-1.5"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {steps.map((st, idx) => {
              const nextP = idx < steps.length - 1 ? steps[idx + 1].progress : 1.01;
              const isCurrent = anim.progress >= (idx === 0 ? 0 : st.progress - 0.05) && anim.progress < nextP - 0.04;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSeekProgress(st.progress)}
                  className={`px-2 py-1 rounded text-[10px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                    isCurrent
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {idx + 1}. {st.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
