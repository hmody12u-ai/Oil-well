import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Gauge,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  ATT4_DIAGNOSTIC_RULES,
  ATT4_OPS_CHECKLIST,
  ATT4_SCENARIO_ORDER,
  ATT4_SOURCE_H2S_SPEC,
  ATTACHMENT4_META,
} from '../../data/bucs151hAttachment4Data';
import type {
  Att4DaqSnapshot,
  Att4ManualInputs,
  Att4OpsChecklistItem,
  Att4ScenarioId,
} from '../../types/attachment4';

export interface DaqHistoryPoint {
  tickSec: number;
  depthMdM: number;
  snap: Att4DaqSnapshot;
}

interface EngineeringAndFluidMonitorProps {
  snap: Att4DaqSnapshot;
  inputs: Att4ManualInputs;
  history: DaqHistoryPoint[];
  scenario: Att4ScenarioId;
  mode: 'engineering' | 'pressure';
  onUpdateInput: <K extends keyof Att4ManualInputs>(key: K, val: number) => void;
}

function buildPolyline(
  points: DaqHistoryPoint[],
  xAxis: 'time' | 'depth',
  valueFn: (s: Att4DaqSnapshot) => number,
  yMin: number,
  yMax: number,
  x0: number,
  w: number,
  y0: number,
  h: number
): string {
  if (points.length === 0) return '';
  const xVals = points.map((p) => (xAxis === 'time' ? p.tickSec : p.depthMdM));
  const minX = Math.min(...xVals);
  const maxX = Math.max(...xVals);
  const xSpan = Math.max(0.001, maxX - minX);
  const ySpan = Math.max(0.001, yMax - yMin);

  return points
    .map((pt, idx) => {
      const xv = xAxis === 'time' ? pt.tickSec : pt.depthMdM;
      const yv = Math.max(yMin, Math.min(yMax, valueFn(pt.snap)));
      const px = points.length === 1 ? x0 + w / 2 : x0 + ((xv - minX) / xSpan) * w;
      const py = y0 + h - ((yv - yMin) / ySpan) * h;
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');
}

export const EngineeringAndFluidMonitor: React.FC<EngineeringAndFluidMonitorProps> = ({
  snap,
  inputs,
  history,
  scenario,
  mode,
  onUpdateInput,
}) => {
  const [xAxis, setXAxis] = useState<'time' | 'depth'>('time');
  const rule = ATT4_DIAGNOSTIC_RULES[scenario];

  const effectiveHistory = useMemo<DaqHistoryPoint[]>(() => {
    if (history.length >= 2) return history;
    const base = history[0] ?? { tickSec: snap.tickSec, depthMdM: snap.depthMdM, snap };
    return [
      { ...base, tickSec: Math.max(0, base.tickSec - 1), depthMdM: Math.max(0, base.depthMdM - 0.1) },
      base,
    ];
  }, [history, snap]);

  const axisRange = useMemo(() => {
    const vals = effectiveHistory.map((p) => (xAxis === 'time' ? p.tickSec : p.depthMdM));
    return { min: Math.min(...vals), max: Math.max(...vals) };
  }, [effectiveHistory, xAxis]);

  const dcDelta = Number((snap.dcExponent - snap.normalTrendDc).toFixed(3));
  const mwDelta = Number((snap.mwOutGcm3 - snap.mwInGcm3).toFixed(3));
  const tempDelta = Number((snap.tempOutC - snap.tempInC).toFixed(1));
  const condDelta = Number((snap.condOutMsCm - snap.condInMsCm).toFixed(0));

  const correlationRows = [
    {
      param: 'PVT Δ (Active Pits)',
      current: `${snap.pvtDeltaM3 >= 0 ? '+' : ''}${snap.pvtDeltaM3.toFixed(2)} m³`,
      ref: '0.0 ± 0.5 m³ baseline',
      status:
        snap.pvtDeltaM3 >= 1.0
          ? 'GAIN'
          : snap.pvtDeltaM3 <= -1.0
            ? 'LOSS'
            : 'NORMAL',
      note: 'Gain correlates with potential influx; loss correlates with lost circulation (Att. IV p. 163).',
    },
    {
      param: 'Ultrasonic Flow-Out %',
      current: `${snap.flowOutPct.toFixed(1)} %`,
      ref: 'Stable ~48% at 120 SPM',
      status:
        snap.flowOutPct >= 56
          ? 'GAIN'
          : snap.flowOutPct <= 38
            ? 'LOSS'
            : 'NORMAL',
      note: 'Primary early kick/loss indicator correlated against pump SPM & PVT.',
    },
    {
      param: 'Total Gas (TG)',
      current: `${snap.totalGasPct.toFixed(2)} %`,
      ref: `5× BG Thr: ${snap.gasThresholdPct.toFixed(2)} %`,
      status: snap.gasThresholdExceeded ? 'HIGH' : 'NORMAL',
      note: 'Source p. 159 default gas alarm threshold is 5× background gas.',
    },
    {
      param: 'Mud Weight Out vs In',
      current: `${snap.mwOutGcm3.toFixed(2)} vs ${snap.mwInGcm3.toFixed(2)} g/cm³`,
      ref: `Δ ${mwDelta >= 0 ? '+' : ''}${mwDelta.toFixed(2)} g/cm³`,
      status: mwDelta <= -0.05 ? 'HIGH' : 'NORMAL',
      note: 'Lower MW out may reflect gas-cut mud or formation fluid entry (p. 162).',
    },
    {
      param: 'Standpipe Pressure (SPP)',
      current: `${snap.sppMpa.toFixed(1)} MPa`,
      ref: `${snap.spm} SPM (${snap.flowRateLpm} L/min)`,
      status:
        snap.sppMpa >= 22 || snap.sppMpa <= 15.5 ? 'WATCH' : 'NORMAL',
      note: 'Evaluate alongside SPM: rising = plugged nozzle/balling; falling = leak/lost nozzle/kick.',
    },
    {
      param: 'dc-exponent vs Normal Trend',
      current: `${snap.dcExponent.toFixed(3)} vs ${snap.normalTrendDc.toFixed(2)}`,
      ref: `Δ ${dcDelta >= 0 ? '+' : ''}${dcDelta.toFixed(3)}`,
      status: dcDelta <= -0.2 ? 'WATCH' : 'NORMAL',
      note: 'Shift left of normal trend is an educational overpressure awareness cue.',
    },
    {
      param: 'Sigma-exponent (Carbonate)',
      current: `${snap.sigmaExponent.toFixed(3)}`,
      ref: `Eq. MW est: ${snap.eqMudDensityGcm3.toFixed(3)} g/cm³`,
      status: snap.eqMudDensityGcm3 > snap.mwInGcm3 + 0.08 ? 'WATCH' : 'NORMAL',
      note: 'Source pp. 163–166 carbonate awareness indicator (educational scaled output).',
    },
    {
      param: 'H₂S Sensor Network (×4)',
      current: `${snap.h2sPpm.toFixed(0)} ppm`,
      ref: 'Source ref: <10 / 15 / >25 ppm',
      status:
        snap.h2sPpm > ATT4_SOURCE_H2S_SPEC.dangerousOverPpm
          ? 'HIGH'
          : snap.h2sPpm >= ATT4_SOURCE_H2S_SPEC.tlvAlarmPpm
            ? 'WATCH'
            : snap.h2sPpm > 0
              ? 'WATCH'
              : 'NORMAL',
      note: 'Source-specific p. 159 reference ladder, NOT universal safety limits.',
    },
  ];

  const abnormalCount = correlationRows.filter((r) => r.status !== 'NORMAL').length;

  return (
    <div className="space-y-4">
      {/* Header & Axis Mode Toggle */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {mode === 'engineering' ? (
            <Activity className="w-4 h-4 text-cyan-400" />
          ) : (
            <TrendingUp className="w-4 h-4 text-amber-400" />
          )}
          <div>
            <h3 className="text-sm font-bold text-white">
              {mode === 'engineering'
                ? 'Real-Time Engineering Logging, Fluid Monitoring & Multi-Track DAQ'
                : 'Formation Pressure Evaluation & Well Kick Correlation Matrix'}
            </h3>
            <p className="text-[11px] text-slate-400">
              Synchronized {xAxis === 'time' ? 'Time-Based' : 'Depth-Based'} strip charts ·{' '}
              {history.length} buffered points · Training simulation only
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setXAxis('time')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                xAxis === 'time' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              Time-Based
            </button>
            <button
              type="button"
              onClick={() => setXAxis('depth')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                xAxis === 'depth' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              Depth-Based
            </button>
          </div>
          <span className="text-[10px] font-mono-tech text-amber-300">TRAINING SIMULATION</span>
        </div>
      </div>

      {/* Synchronized Multi-Track SVG Strip Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mb-2 text-[10.5px] font-mono-tech px-1">
          <div className="text-slate-300">
            <strong className="text-cyan-300">Track 1 · Engineering:</strong>{' '}
            <span className="text-sky-400">ROP ({snap.ropMhr.toFixed(1)})</span> ·{' '}
            <span className="text-amber-300">SPP ({snap.sppMpa.toFixed(1)})</span> ·{' '}
            <span className="text-violet-300">Torque ({snap.torqueKnm.toFixed(1)})</span>
          </div>
          <div className="text-slate-300">
            <strong className="text-emerald-300">Track 2 · Fluid / PVT:</strong>{' '}
            <span className="text-emerald-400">Flow-Out ({snap.flowOutPct.toFixed(0)}%)</span> ·{' '}
            <span className="text-rose-300">PVT Δ ({snap.pvtDeltaM3 >= 0 ? '+' : ''}{snap.pvtDeltaM3.toFixed(1)})</span> ·{' '}
            <span className="text-sky-300">MW Out ({snap.mwOutGcm3.toFixed(2)})</span>
          </div>
          <div className="text-slate-300">
            <strong className="text-amber-300">Track 3 · Gas &amp; Pressure:</strong>{' '}
            <span className="text-rose-400">TG ({snap.totalGasPct.toFixed(2)}%)</span> ·{' '}
            <span className="text-emerald-300">dc ({snap.dcExponent.toFixed(2)})</span> ·{' '}
            <span className="text-cyan-300">σ ({snap.sigmaExponent.toFixed(2)})</span>
          </div>
        </div>

        <svg
          viewBox="0 0 900 228"
          className="w-full min-w-[680px] h-auto rounded-lg bg-[#080e1c] border border-slate-800"
          role="img"
          aria-label="Synchronized multi-track DAQ strip charts"
        >
          {/* Track Backgrounds */}
          {[
            { x: 24, label: 'TRACK 1: ENGINEERING (ROP / SPP / TORQUE)' },
            { x: 318, label: 'TRACK 2: FLUID & PVT (FLOW% / PVT Δ / MW)' },
            { x: 612, label: 'TRACK 3: GAS & PRESSURE (TG / dc / σ)' },
          ].map((trk) => (
            <g key={trk.label}>
              <rect x={trk.x} y="24" width="264" height="168" fill="#0b1324" stroke="#1e293b" />
              {[0.25, 0.5, 0.75].map((f) => (
                <line
                  key={f}
                  x1={trk.x}
                  y1={24 + f * 168}
                  x2={trk.x + 264}
                  y2={24 + f * 168}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
              ))}
              <text x={trk.x + 6} y="16" fill="#94a3b8" fontSize="8.8" fontWeight="700" fontFamily="monospace">
                {trk.label}
              </text>
              <text x={trk.x} y="208" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                {xAxis === 'time' ? `${axisRange.min.toFixed(0)}s` : `${axisRange.min.toFixed(1)}m`}
              </text>
              <text x={trk.x + 264} y="208" textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                {xAxis === 'time' ? `${axisRange.max.toFixed(0)}s` : `${axisRange.max.toFixed(1)}m`}
              </text>
            </g>
          ))}

          {/* Track 1 Traces */}
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.ropMhr, 0, 50, 24, 264, 24, 168)} fill="none" stroke="#38bdf8" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.sppMpa, 0, 30, 24, 264, 24, 168)} fill="none" stroke="#fbbf24" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.torqueKnm, 0, 35, 24, 264, 24, 168)} fill="none" stroke="#a78bfa" strokeWidth="1.8" />

          {/* Track 2 Traces */}
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.flowOutPct, 0, 100, 318, 264, 24, 168)} fill="none" stroke="#10b981" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.pvtDeltaM3, -6, 6, 318, 264, 24, 168)} fill="none" stroke="#fb7185" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.mwOutGcm3, 0.9, 1.4, 318, 264, 24, 168)} fill="none" stroke="#7dd3fc" strokeWidth="1.8" />

          {/* Track 3 Traces + 5x BG Threshold dashed line */}
          <line
            x1="612"
            y1={24 + 168 - (Math.min(10, snap.gasThresholdPct) / 10) * 168}
            x2="876"
            y2={24 + 168 - (Math.min(10, snap.gasThresholdPct) / 10) * 168}
            stroke="#f43f5e"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.totalGasPct, 0, 10, 612, 264, 24, 168)} fill="none" stroke="#f43f5e" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.dcExponent, 0.4, 2.6, 612, 264, 24, 168)} fill="none" stroke="#34d399" strokeWidth="2" />
          <path d={buildPolyline(effectiveHistory, xAxis, (s) => s.sigmaExponent, 0.4, 2.8, 612, 264, 24, 168)} fill="none" stroke="#22d3ee" strokeWidth="1.8" />

          <text x="24" y="222" fill="#64748b" fontSize="8" fontFamily="monospace">
            Scales: ROP 0–50 m/h · SPP 0–30 MPa · Torque 0–35 kN·m · Flow 0–100% · PVT ±6 m³ · MW 0.9–1.4 g/cm³ · TG 0–10% (dashed = 5× BG) · dc 0.4–2.6 · σ 0.4–2.8
          </text>
        </svg>
      </div>

      {mode === 'engineering' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Manual Engineering & Fluid Inputs */}
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold text-white">Manual Sensor Parameter Overrides</h4>
              </div>
              <span className="text-[10.5px] font-mono-tech text-slate-400">
                Temp Δ: {tempDelta >= 0 ? `+${tempDelta}` : tempDelta}°C · Cond Δ: {condDelta >= 0 ? `+${condDelta}` : condDelta} mS/cm
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 text-xs">
              {(
                [
                  ['depthMdM', 'Depth MD (m)', 0.5, 0],
                  ['hookLoadKn', 'Hook Load (kN)', 10, 0],
                  ['wobKn', 'WOB (kN)', 5, 0],
                  ['ropMhr', 'ROP (m/hr)', 0.5, 0],
                  ['torqueKnm', 'Torque (kN·m)', 0.5, 0],
                  ['rpm', 'RPM (rev/min)', 5, 0],
                  ['sppMpa', 'SPP (MPa)', 0.2, 0],
                  ['casingPressMpa', 'Casing P (MPa)', 0.1, 0],
                  ['spm', 'Pump SPM', 2, 0],
                  ['flowRateLpm', 'Flow In (L/min)', 20, 0],
                  ['flowOutPct', 'Flow-Out (%)', 1, 0],
                  ['pitVolM3', 'Pit Vol (m³)', 0.5, 0],
                  ['pvtDeltaM3', 'PVT Δ (m³)', 0.1, -30],
                  ['mwInGcm3', 'MW In (g/cm³)', 0.01, 0.8],
                  ['mwOutGcm3', 'MW Out (g/cm³)', 0.01, 0.8],
                  ['tempInC', 'Temp In (°C)', 0.5, 0],
                  ['tempOutC', 'Temp Out (°C)', 0.5, 0],
                  ['condInMsCm', 'Cond In (mS/cm)', 5, 0],
                  ['condOutMsCm', 'Cond Out (mS/cm)', 5, 0],
                  ['normalTrendDc', 'Normal Trend dc', 0.05, 0.4],
                ] as const
              ).map(([key, label, step, min]) => (
                <label key={key} className="space-y-1">
                  <span className="text-[10px] text-slate-400">{label}</span>
                  <input
                    type="number"
                    step={step}
                    min={min}
                    value={inputs[key]}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v) && v >= min) onUpdateInput(key, v);
                    }}
                    className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Active Diagnosis + Source Diagnostic Reference */}
          <div className="xl:col-span-5 space-y-3">
            <div className={`border rounded-xl p-4 space-y-2 ${snap.abnormalFlag ? 'bg-rose-950/30 border-rose-500/45' : 'bg-slate-900 border-slate-800'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-mono-tech text-amber-300">{rule.sourcePageRef}</span>
                <span className={`text-[10px] font-mono-tech font-bold ${snap.abnormalFlag ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {snap.abnormalFlag ? 'ABNORMAL CUE' : 'BASELINE'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white">{rule.title}</h4>
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong>Signature:</strong> {rule.signature}
              </p>
              <p className="text-xs text-cyan-200 leading-relaxed">
                <strong>Action:</strong> {rule.suggestedAction}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Attachment IV Diagnostic Signatures</span>
                <span className="text-[10px] font-mono-tech text-slate-400">pp. 160–166</span>
              </div>
              <div className="max-h-[245px] overflow-y-auto space-y-1.5 pr-1">
                {ATT4_SCENARIO_ORDER.map((sid) => {
                  const r = ATT4_DIAGNOSTIC_RULES[sid];
                  return (
                    <div
                      key={sid}
                      className={`p-2 rounded-lg border text-[11px] ${
                        sid === scenario
                          ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>{r.title}</span>
                        <span className="text-[9.5px] font-mono-tech text-slate-400">{r.sourcePageRef.replace('Attachment IV, ', '')}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 mt-0.5">{r.signature}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Derived Formation Pressure KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              ['d-exponent', snap.dExponent.toFixed(3), 'Jordan & Shirley eq.'],
              ['dc-exponent', snap.dcExponent.toFixed(3), `Normal trend: ${snap.normalTrendDc.toFixed(2)}`],
              ['Sigma-exponent', snap.sigmaExponent.toFixed(3), 'Carbonate indicator'],
              ['Eq. Mud Density', `${snap.eqMudDensityGcm3.toFixed(3)} g/cm³`, 'Scaled pore-trend cue'],
              ['Abnormal Signals', `${abnormalCount} / ${correlationRows.length}`, abnormalCount > 0 ? 'Cross-check kick matrix' : 'All baseline'],
            ].map(([label, val, sub]) => (
              <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="text-[10px] text-slate-400">{label}</div>
                <div className="text-base font-bold font-mono-tech text-white mt-0.5">{val}</div>
                <div className="text-[10px] text-cyan-300 mt-0.5">{sub}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Educational Conceptual Pore / Mud / Fracture Window */}
            <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-white">Conceptual Pressure Gradient Window</h4>
                <span className="text-[9.5px] font-mono-tech text-cyan-300">EDUCATIONAL CONCEPT</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Illustrates relative balance between pore pressure, mud weight in/out, and fracture gradient — NOT actual BUCS-151H measured formation pressures. Source pp. 163–166 require offset SDT ΔT–H, dc-exponent, and Sigma-exponent logs.
              </p>

              <svg viewBox="0 0 380 210" className="w-full h-auto rounded bg-[#080e1c] border border-slate-800">
                <rect x="44" y="18" width="316" height="156" fill="#0b1324" stroke="#1e293b" />
                {[0.8, 1.0, 1.2, 1.4, 1.6, 1.8].map((g) => {
                  const x = 44 + ((g - 0.8) / 1.0) * 316;
                  return (
                    <g key={g}>
                      <line x1={x} y1="18" x2={x} y2="174" stroke="#1e293b" strokeDasharray="3 3" />
                      <text x={x} y="190" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">{g.toFixed(1)}</text>
                    </g>
                  );
                })}
                {/* Conceptual Pore / Overburden / Fracture Lines */}
                <path d="M 110 18 L 128 80 L 178 135 L 210 174" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
                <path d="M 218 18 L 258 95 L 298 174" fill="none" stroke="#f43f5e" strokeWidth="2.5" />
                <path d="M 275 18 L 315 110 L 340 174" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
                {/* Current Simulated MW In / Out & Eq. Pore Indicator */}
                <line
                  x1={44 + ((Math.max(0.8, Math.min(1.8, snap.mwInGcm3)) - 0.8) / 1.0) * 316}
                  y1="18"
                  x2={44 + ((Math.max(0.8, Math.min(1.8, snap.mwInGcm3)) - 0.8) / 1.0) * 316}
                  y2="174"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                />
                <line
                  x1={44 + ((Math.max(0.8, Math.min(1.8, snap.mwOutGcm3)) - 0.8) / 1.0) * 316}
                  y1="18"
                  x2={44 + ((Math.max(0.8, Math.min(1.8, snap.mwOutGcm3)) - 0.8) / 1.0) * 316}
                  y2="174"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
                <circle
                  cx={44 + ((Math.max(0.8, Math.min(1.8, snap.eqMudDensityGcm3)) - 0.8) / 1.0) * 316}
                  cy="128"
                  r="5.5"
                  fill="#fbbf24"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                <text x="202" y="204" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                  Equivalent Density (g/cm³) — Yellow: Pore Trend · Blue: MW In · Green: MW Out · Red: Frac · Gray: OBG
                </text>
              </svg>
            </div>

            {/* Well Kick Correlation Matrix */}
            <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className={`w-4 h-4 ${abnormalCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`} />
                  <h4 className="text-xs font-bold text-white">Well Kick &amp; Abnormal Indication Correlation Matrix</h4>
                </div>
                <span className="text-[10.5px] font-mono-tech text-slate-400">Att. IV, pp. 162–166</span>
              </div>

              <table className="w-full min-w-[560px] text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10.5px] text-slate-400 text-left">
                    <th className="py-1.5 pr-2">Channel</th>
                    <th className="py-1.5 px-2">Simulated Value</th>
                    <th className="py-1.5 px-2">Reference / Baseline</th>
                    <th className="py-1.5 px-2">Status</th>
                    <th className="py-1.5 pl-2">Interpretation Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {correlationRows.map((row) => {
                    const cls =
                      row.status === 'GAIN' || row.status === 'HIGH'
                        ? 'text-rose-300'
                        : row.status === 'LOSS' || row.status === 'WATCH'
                          ? 'text-amber-300'
                          : 'text-emerald-300';
                    return (
                      <tr key={row.param} className="align-top">
                        <td className="py-2 pr-2 font-semibold text-white whitespace-nowrap">{row.param}</td>
                        <td className="py-2 px-2 font-mono-tech text-cyan-200 whitespace-nowrap">{row.current}</td>
                        <td className="py-2 px-2 font-mono-tech text-slate-400 text-[10.5px] whitespace-nowrap">{row.ref}</td>
                        <td className={`py-2 px-2 font-mono-tech font-bold text-[10.5px] whitespace-nowrap ${cls}`}>{row.status}</td>
                        <td className="py-2 pl-2 text-[11px] text-slate-300">{row.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface OperationalModulesPanelProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onResetChecks: () => void;
  snap: Att4DaqSnapshot;
  onExportReport: (format: 'json' | 'md' | 'html') => void;
}

const CATEGORIES: Array<'All' | Att4OpsChecklistItem['category']> = [
  'All',
  'Preparation',
  'Calibration',
  'Tripping',
  'Casing & Cement',
  'Wireline',
  'Well Test',
  'Well Control',
];

export const OperationalModulesPanel: React.FC<OperationalModulesPanelProps> = ({
  checkedIds,
  onToggleCheck,
  onResetChecks,
  snap,
  onExportReport,
}) => {
  const [category, setCategory] = useState<'All' | Att4OpsChecklistItem['category']>('All');
  const [pipeOdIn, setPipeOdIn] = useState<number>(3.5);
  const [pipeIdIn, setPipeIdIn] = useState<number>(2.764);
  const [standsPulled, setStandsPulled] = useState<number>(10);
  const [standLengthM, setStandLengthM] = useState<number>(27.5);
  const [actualFillM3, setActualFillM3] = useState<number>(0.64);

  const tripCalc = useMemo(() => {
    const odM = Math.max(0.01, pipeOdIn * 0.0254);
    const idM = Math.max(0.0, Math.min(odM - 0.002, pipeIdIn * 0.0254));
    const steelAreaM2 = (Math.PI / 4) * (odM * odM - idM * idM);
    const lengthM = Math.max(0, standsPulled * standLengthM);
    const expectedFillM3 = steelAreaM2 * lengthM;
    const diffM3 = actualFillM3 - expectedFillM3;
    return {
      lengthM: Number(lengthM.toFixed(1)),
      expectedFillM3: Number(expectedFillM3.toFixed(3)),
      diffM3: Number(diffM3.toFixed(3)),
    };
  }, [pipeOdIn, pipeIdIn, standsPulled, standLengthM, actualFillM3]);

  const filteredItems = useMemo(
    () =>
      category === 'All'
        ? ATT4_OPS_CHECKLIST
        : ATT4_OPS_CHECKLIST.filter((item) => item.category === category),
    [category]
  );

  const completedCount = ATT4_OPS_CHECKLIST.filter((i) => checkedIds.includes(i.id)).length;
  const pctDone = Math.round((completedCount / Math.max(1, ATT4_OPS_CHECKLIST.length)) * 100);

  return (
    <div className="space-y-4">
      {/* Progress & Filter Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-white">
                Operational Logging Checklist (Modules 1, 2, 6, 10, 11, 12 &amp; 13)
              </h3>
              <p className="text-[11px] text-slate-400">
                Strict procedural items traced to BUCS-151H Attachment IV (printed pp. 156–167).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-tech text-emerald-300 font-bold">
              {completedCount} / {ATT4_OPS_CHECKLIST.length} ({pctDone}%)
            </span>
            <button
              type="button"
              onClick={onResetChecks}
              className="px-2.5 py-1 rounded border border-slate-700 bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pctDone}%` }} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                category === cat
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist + Tripping Calculator & Reports */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          {filteredItems.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleCheck(item.id)}
                className={`w-full text-left p-2.5 rounded-lg border flex items-start gap-2.5 transition cursor-pointer ${
                  done
                    ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-semibold text-cyan-300">{item.module}</span>
                    <span className="font-mono-tech text-slate-400">Att. IV, {item.sourcePageRef}</span>
                  </div>
                  <div className={`text-xs mt-0.5 ${done ? 'line-through text-emerald-200/80' : 'text-slate-200'}`}>
                    {item.requirement}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="xl:col-span-5 space-y-3">
          {/* Interactive Trip-Tank Fill-Up vs Steel Volume Pulled Out */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white">Trip-Tank Fill-Up vs. Steel Volume (POOH)</h4>
              <span className="text-[10px] font-mono-tech text-cyan-300">Att. IV, p. 161</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400">Pipe OD (in)</span>
                <input type="number" step="0.125" value={pipeOdIn} onChange={(e) => setPipeOdIn(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400">Pipe ID (in)</span>
                <input type="number" step="0.1" value={pipeIdIn} onChange={(e) => setPipeIdIn(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400">Stands Pulled</span>
                <input type="number" step="1" min={0} value={standsPulled} onChange={(e) => setStandsPulled(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400">Stand Len (m)</span>
                <input type="number" step="0.5" value={standLengthM} onChange={(e) => setStandLengthM(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[10px] text-slate-400">Actual Trip-Tank Fill-Up (m³)</span>
                <input type="number" step="0.05" value={actualFillM3} onChange={(e) => setActualFillM3(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono-tech text-xs">
              <div className="bg-slate-950 border border-slate-800 rounded p-2">
                <div className="text-[9.5px] text-slate-400">Pulled Length</div>
                <div className="font-bold text-white">{tripCalc.lengthM} m</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded p-2">
                <div className="text-[9.5px] text-slate-400">Expected Fill</div>
                <div className="font-bold text-cyan-300">{tripCalc.expectedFillM3} m³</div>
              </div>
              <div className={`bg-slate-950 border rounded p-2 ${Math.abs(tripCalc.diffM3) > 0.15 ? 'border-rose-500/60' : 'border-emerald-500/40'}`}>
                <div className="text-[9.5px] text-slate-400">Actual − Exp.</div>
                <div className={`font-bold ${Math.abs(tripCalc.diffM3) > 0.15 ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {tripCalc.diffM3 >= 0 ? `+${tripCalc.diffM3}` : tripCalc.diffM3} m³
                </div>
              </div>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              {tripCalc.diffM3 < -0.15
                ? 'Under-fill alert (simulated): Less fluid entered the hole than steel removed — possible swabbing or influx cue.'
                : tripCalc.diffM3 > 0.15
                  ? 'Over-fill note (simulated): More fluid entered than steel removed — check for mud loss or tank valve leakage.'
                  : 'Balanced displacement (simulated): Actual trip-tank fill matches pulled pipe steel volume.'}
            </p>
          </div>

          {/* Emergency Kit Reference (Source p. 167) */}
          <div className="bg-amber-950/35 border border-amber-500/35 rounded-xl p-3.5 text-[11px] text-amber-100 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Well Control Emergency Kit Reference</div>
              <div>{ATT4_SOURCE_H2S_SPEC.emergencyKitNote}</div>
              <div className="text-amber-200/80">{ATTACHMENT4_META.h2sSourceDisclaimer}</div>
            </div>
          </div>

          {/* Morning & Weekly Reports Export Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white">Morning / Weekly Mud Logging Reports</h4>
              <span className="text-[9.5px] font-mono-tech text-amber-300">TRAINING SIMULATION</span>
            </div>
            <div className="text-[11px] text-slate-300 space-y-1 bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 font-mono-tech">
              <div>Well: {ATTACHMENT4_META.wellName} · Depth: {snap.depthMdM.toFixed(1)} m</div>
              <div>Active State: {snap.scenarioDiagnosis}</div>
              <div>TG: {snap.totalGasPct.toFixed(2)}% (Thr {snap.gasThresholdPct.toFixed(2)}%) · H₂S: {snap.h2sPpm} ppm</div>
              <div>Wireline: Compile resistance, SPP, caliper &amp; survey into Mudlog/Masterlog</div>
              <div>Well Test: Cl⁻, gas/oil analysis, fluid type, P/T -&gt; Pressure Log</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onExportReport('json')}
                className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => onExportReport('md')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export MD</span>
              </button>
              <button
                type="button"
                onClick={() => onExportReport('html')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export HTML</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
