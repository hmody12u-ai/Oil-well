import { FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import type { M10AnimState } from '../../types/module10';

interface M10AnimControlsBarProps {
  label?: string;
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

const SPEED_OPTIONS = [
  { label: 'Slow', value: 0.45 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

export function M10AnimControlsBar({
  label = 'Animation Controls',
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10AnimControlsBarProps) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-cyan-300 mr-1 whitespace-nowrap">
          {label}:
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

      <span className="text-[10px] font-mono-tech text-slate-400 whitespace-nowrap">
        {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ANIMATING' : 'PAUSED'} ·{' '}
        {anim.speed === 0.45 ? 'Slow' : anim.speed === 2 ? 'Fast' : 'Normal'} · t={anim.timeSec.toFixed(1)}s
      </span>
    </div>
  );
}
