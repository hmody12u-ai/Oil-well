import { Pause, Play, RotateCcw, FastForward } from 'lucide-react';
import { SIMULATION_SCENARIOS } from '../data/bucs151hData';
import type { ScenarioId, SimulationSnapshot } from '../types/module01';

interface SimulationControlsBarProps {
  snapshot: SimulationSnapshot;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onScenarioChange: (scenarioId: ScenarioId) => void;
}

const SPEEDS = [0.5, 1, 2, 4];

export function SimulationControlsBar({
  snapshot,
  onStart,
  onPause,
  onResume,
  onReset,
  onSpeedChange,
  onScenarioChange,
}: SimulationControlsBarProps) {
  const statusColor =
    snapshot.systemStatusLabel === 'Elevated'
      ? 'text-rose-400'
      : snapshot.systemStatusLabel === 'Cooling'
        ? 'text-sky-400'
        : snapshot.systemStatusLabel === 'Idle'
          ? 'text-slate-400'
          : 'text-emerald-400';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {snapshot.status === 'idle' && (
            <button
              type="button"
              onClick={onStart}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Simulation</span>
            </button>
          )}
          {snapshot.status === 'running' && (
            <button
              type="button"
              onClick={onPause}
              className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Simulation</span>
            </button>
          )}
          {snapshot.status === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Simulation</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <FastForward className="w-3.5 h-3.5 text-slate-400 mr-1" />
            {SPEEDS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                className={`px-2 py-1.5 rounded-md text-xs font-mono-tech font-semibold transition cursor-pointer ${
                  snapshot.speed === spd
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Status Summary */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech">
          <span className="text-sky-400 font-semibold">SIMULATED</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className={`font-semibold ${statusColor}`}>
            Status: {snapshot.systemStatusLabel}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-300">t = {snapshot.elapsedSec.toFixed(1)} s</span>
        </div>
      </div>

      {/* Scenario Selector + Event Explanation */}
      <div className="pt-2.5 border-t border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 mr-1">Scenario:</span>
          {SIMULATION_SCENARIOS.map((sc) => {
            const active = snapshot.scenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onScenarioChange(sc.id)}
                title={sc.description}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-sky-500 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-300 leading-snug xl:text-right">
          <span className="text-amber-400 font-semibold">Event: </span>
          {snapshot.lastEventMessage}
        </p>
      </div>
    </div>
  );
}
