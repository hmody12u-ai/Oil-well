import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FastForward,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import type { M14AnimState, M14ViewMode } from '../../types/module14';

interface M14AnimationControlsProps {
  anim: M14AnimState;
  stepCount: number;
  showLabels: boolean;
  viewMode: M14ViewMode;
  reducedMotion: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onToggleLabels: () => void;
  onViewMode: (mode: M14ViewMode) => void;
}

const SPEEDS = [
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '2×', value: 2 },
];

export function M14AnimationControls({
  anim,
  stepCount,
  showLabels,
  viewMode,
  reducedMotion,
  onToggleRun,
  onReset,
  onSpeed,
  onPrevStep,
  onNextStep,
  onToggleLabels,
  onViewMode,
}: M14AnimationControlsProps) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
      {/* Playback & Speed */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleRun}
          className={`px-3 py-1 rounded-md text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
            anim.running ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {anim.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{anim.running ? 'Pause' : 'Start'}</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>

        <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
          <FastForward className="w-3 h-3 text-slate-400" />
          {SPEEDS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onSpeed(s.value)}
              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer whitespace-nowrap ${
                Math.abs(anim.speed - s.value) < 0.05
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Step Navigation */}
        <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={anim.stepIndex <= 0}
            aria-label="Previous step"
            className="p-1 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10.5px] font-mono-tech text-slate-300 tabular-nums px-1 whitespace-nowrap">
            Step {anim.stepIndex + 1}/{stepCount}
          </span>
          <button
            type="button"
            onClick={onNextStep}
            disabled={anim.stepIndex >= stepCount - 1}
            aria-label="Next step"
            className="p-1 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Labels & Mode */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleLabels}
          className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          {showLabels ? <Eye className="w-3 h-3 text-cyan-300" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
          <span>{showLabels ? 'Hide Labels' : 'Show Labels'}</span>
        </button>

        <div className="flex rounded-md overflow-hidden border border-slate-700">
          <button
            type="button"
            onClick={() => onViewMode('cross-section')}
            className={`px-2.5 py-1 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              viewMode === 'cross-section'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Cross-Section</span>
          </button>
          <button
            type="button"
            onClick={() => onViewMode('equipment')}
            className={`px-2.5 py-1 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap border-l border-slate-700 ${
              viewMode === 'equipment'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-3 h-3" />
            <span>Equipment</span>
          </button>
        </div>

        <span className="hidden sm:inline text-[9.5px] font-mono-tech text-slate-500 pl-1">
          {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'RUNNING' : 'PAUSED'}
        </span>
      </div>
    </div>
  );
}
