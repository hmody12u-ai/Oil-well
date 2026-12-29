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
import type { M13AnimState, M13ViewportState } from '../../types/module13';

interface M13AnimationControlsProps {
  label?: string;
  anim: M13AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
  viewport?: M13ViewportState;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onFitToScreen?: () => void;
}

const SPEEDS = [
  { label: 'Slow', value: 0.45 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

export function M13AnimationControls({
  label = 'Simulation Controls',
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
  viewport,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
}: M13AnimationControlsProps) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-cyan-300 mr-1 whitespace-nowrap">{label}</span>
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
            <span>{anim.timeSec > 0.05 ? 'Resume' : 'Play'}</span>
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
          {SPEEDS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onSpeed(opt.value)}
              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer transition whitespace-nowrap ${
                Math.abs(anim.speed - opt.value) < 0.05
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {viewport && onZoomIn && onZoomOut && onFitToScreen && (
          <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
            <button
              type="button"
              onClick={onZoomOut}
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
              aria-label="Zoom in"
              className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onFitToScreen}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10.5px] text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Fit to Screen</span>
            </button>
            <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-slate-500 pl-1">
              <Move className="w-3 h-3" />
              Drag to pan
            </span>
          </div>
        )}
        <span className="text-[10px] font-mono-tech text-slate-400">
          {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ACTIVE' : 'PAUSED'}
        </span>
      </div>
    </div>
  );
}
