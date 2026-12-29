import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { WC_KICK_SCENARIOS } from '../../data/bucs151hModule17Data';
import type { WcKickScenarioDef, WcKickScenarioId } from '../../types/module17';

const SEVERITY_STYLE: Record<WcKickScenarioDef['severity'], string> = {
  Nominal: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35',
  Caution: 'bg-sky-500/15 text-sky-200 border-sky-500/35',
  Warning: 'bg-amber-500/15 text-amber-200 border-amber-500/40',
  Alert: 'bg-rose-500/15 text-rose-200 border-rose-500/40',
};

interface TrendCardProps {
  title: string;
  unit: string;
  values: number[];
  stepIndex: number;
  stroke: string;
  minVal: number;
  maxVal: number;
  baseline?: number;
}

const TrendChartCard: React.FC<TrendCardProps> = ({
  title,
  unit,
  values,
  stepIndex,
  stroke,
  minVal,
  maxVal,
  baseline,
}) => {
  const w = 280;
  const h = 112;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 22;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const range = Math.max(0.01, maxVal - minVal);

  const visibleCount = Math.max(1, Math.min(values.length, stepIndex + 1));
  const points = values
    .slice(0, visibleCount)
    .map((v, i) => {
      const x = padL + (i / Math.max(1, values.length - 1)) * pw;
      const y = padT + ph - ((v - minVal) / range) * ph;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const currentVal = values[visibleCount - 1] ?? 0;
  const lastX = padL + ((visibleCount - 1) / Math.max(1, values.length - 1)) * pw;
  const lastY = padT + ph - ((currentVal - minVal) / range) * ph;
  const baseY =
    baseline !== undefined ? padT + ph - ((baseline - minVal) / range) * ph : null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <span className="text-xs font-semibold text-slate-200">{title}</span>
        <span className="font-mono-tech text-sm font-bold text-white tabular-nums">
          {currentVal > 0 && title.includes('Pit') ? '+' : ''}
          {currentVal.toFixed(currentVal % 1 === 0 ? 0 : 2)}{' '}
          <span className="text-[10px] font-normal text-slate-400">{unit}</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block" role="img" aria-label={`${title} demonstration trend`}>
        {/* Horizontal grid */}
        {[0, 0.5, 1].map((t) => {
          const yy = padT + ph - t * ph;
          const label = minVal + t * range;
          return (
            <g key={t}>
              <line x1={padL} y1={yy} x2={padL + pw} y2={yy} stroke="#1e293b" strokeWidth="1" />
              <text x={padL - 5} y={yy + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                {label.toFixed(Math.abs(range) <= 10 ? 1 : 0)}
              </text>
            </g>
          );
        })}

        {/* Baseline reference */}
        {baseY !== null && (
          <line
            x1={padL}
            y1={baseY}
            x2={padL + pw}
            y2={baseY}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
        )}

        {/* Active trend line */}
        <polyline points={points} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={lastX} cy={lastY} r="4" fill={stroke} stroke="#020617" strokeWidth="1.5" />

        {/* Time ticks */}
        <text x={padL} y={h - 6} fill="#64748b" fontSize="8.5" fontFamily="monospace">
          t=0
        </text>
        <text x={padL + pw / 2} y={h - 6} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
          t={visibleCount - 1} min (demo)
        </text>
        <text x={padL + pw} y={h - 6} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
          t={values.length - 1}
        </text>
      </svg>
    </div>
  );
};

interface KickDetectionLabProps {
  reducedMotion?: boolean;
  onInspectBop?: () => void;
}

export const KickDetectionLab: React.FC<KickDetectionLabProps> = ({
  reducedMotion = false,
  onInspectBop,
}) => {
  const [scenarioId, setScenarioId] = useState<WcKickScenarioId>('pit-gain');
  const [stepIndex, setStepIndex] = useState<number>(6);
  const [playing, setPlaying] = useState<boolean>(!reducedMotion);

  const scenario = useMemo(
    () => WC_KICK_SCENARIOS.find((s) => s.id === scenarioId) ?? WC_KICK_SCENARIOS[0],
    [scenarioId]
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev >= scenario.pitTrend.length - 1 ? 0 : prev + 1));
    }, 1150);
    return () => window.clearInterval(timer);
  }, [playing, scenario.pitTrend.length]);

  const selectScenario = (id: WcKickScenarioId) => {
    setScenarioId(id);
    setStepIndex(0);
    setPlaying(!reducedMotion);
  };

  return (
    <div className="space-y-4">
      {/* Strong provenance stamp */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-semibold">
            DEMONSTRATION DATA — NOT LIVE BUCS-151H READINGS
          </span>
        </div>
        <span className="text-amber-100/80 text-[11px]">
          Synthetic strip-chart trends strictly for kick-indicator pattern recognition &amp; educational awareness.
        </span>
      </div>

      {/* Scenario picker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {WC_KICK_SCENARIOS.map((s) => {
          const active = s.id === scenario.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => selectScenario(s.id)}
              className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                active
                  ? 'border-cyan-400/65 bg-cyan-950/35'
                  : 'border-slate-800 bg-slate-900/75 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span
                  className={`px-1.5 py-0.5 rounded border text-[9.5px] font-mono-tech ${
                    SEVERITY_STYLE[s.severity]
                  }`}
                >
                  {s.severity}
                </span>
                <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="text-xs font-semibold text-white leading-snug">{s.title}</div>
            </button>
          );
        })}
      </div>

      {/* Controls & step scrubber */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIndex(0);
              setPlaying(false);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <label className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md text-xs">
          <span className="text-slate-400 whitespace-nowrap font-mono-tech">
            Demo Time: {stepIndex} / {scenario.pitTrend.length - 1}
          </span>
          <input
            type="range"
            min={0}
            max={scenario.pitTrend.length - 1}
            value={stepIndex}
            onChange={(e) => {
              setPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
            className="w-full accent-cyan-400"
          />
        </label>

        {onInspectBop && (
          <button
            type="button"
            onClick={onInspectBop}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:border-cyan-400/50 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
          >
            Open 2D BOP Stack
          </button>
        )}
      </div>

      {/* 4 animated strip-chart trend panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TrendChartCard
          title="Pit Volume Δ (Gain / Loss)"
          unit="m³"
          values={scenario.pitTrend}
          stepIndex={stepIndex}
          stroke={scenario.id === 'return-loss' ? '#38bdf8' : scenario.id === 'pit-gain' ? '#fb7185' : '#22d3ee'}
          minVal={-5}
          maxVal={5}
          baseline={0}
        />
        <TrendChartCard
          title="Return Flow Out"
          unit="%"
          values={scenario.flowOutTrend}
          stepIndex={stepIndex}
          stroke={scenario.id === 'flow-increase' ? '#fbbf24' : scenario.id === 'return-loss' ? '#38bdf8' : '#34d399'}
          minVal={10}
          maxVal={90}
          baseline={48}
        />
        <TrendChartCard
          title="Total Gas (Gas Trap)"
          unit="%"
          values={scenario.gasTrend}
          stepIndex={stepIndex}
          stroke={scenario.id === 'drilling-break-gas' || scenario.id === 'pit-gain' ? '#f97316' : '#a78bfa'}
          minVal={0}
          maxVal={10}
          baseline={0.5}
        />
        <TrendChartCard
          title="Rate of Penetration (ROP)"
          unit="m/h"
          values={scenario.ropTrend}
          stepIndex={stepIndex}
          stroke="#60a5fa"
          minVal={0}
          maxVal={30}
          baseline={8.3}
        />
      </div>

      {/* Diagnostic awareness panel */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
            Indicator Signature
          </div>
          <p className="text-slate-200 leading-relaxed">{scenario.indicatorSummary}</p>
        </div>
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
            Why It Matters
          </div>
          <p className="text-slate-300 leading-relaxed">{scenario.whyItMatters}</p>
        </div>
        <div className="space-y-1.5 rounded-lg border border-slate-700/80 bg-slate-950/70 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-cyan-300">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Educational Awareness ({scenario.sourceRuleLink})</span>
          </div>
          <p className="text-slate-200 leading-relaxed">{scenario.educationalAwareness}</p>
          <p className="text-[10.5px] text-slate-400">
            Suggested simulator state:{' '}
            <span className="font-mono-tech text-amber-200">
              {scenario.bopSuggestedState === 'shut-in-edu'
                ? 'Shut-In Awareness (Edu)'
                : scenario.bopSuggestedState === 'monitor'
                  ? 'Heightened Flow Watch (Edu)'
                  : 'Open / Normal Circulation'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
