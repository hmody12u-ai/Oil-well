import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Droplets,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import { CompletionAndSchematic2D } from './CompletionAndSchematic2D';

interface ProductionSimulatorTabProps {
  timeSec: number;
  reducedMotion: boolean;
}

export const ProductionSimulatorTab: React.FC<ProductionSimulatorTabProps> = ({
  timeSec,
  reducedMotion,
}) => {
  const { params, results, updateParam } = useWellLifecycle();
  const [selectedMonth, setSelectedMonth] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const t = window.setInterval(() => {
      setSelectedMonth((m) => (m >= results.forecast.length - 1 ? 0 : m + 1));
    }, 320);
    return () => window.clearInterval(t);
  }, [playing, reducedMotion, results.forecast.length]);

  const activePt =
    results.forecast[Math.min(results.forecast.length - 1, Math.max(0, selectedMonth))] ??
    results.forecast[0];
  const lastPt = results.forecast[results.forecast.length - 1] ?? activePt;

  // === IPR / VLP SVG Chart Geometry ===
  const nw = 460;
  const nh = 260;
  const npL = 52;
  const npR = 16;
  const npT = 20;
  const npB = 38;
  const npw = nw - npL - npR;
  const nph = nh - npT - npB;
  const maxQ = Math.max(
    1000,
    ...results.nodalCurve.map((c) => c.qLiquidStbd)
  );
  const maxP = Math.max(
    params.currentPressurePsig * 1.08,
    ...results.nodalCurve.map((c) => c.pwfVlpPsig),
    3000
  );
  const nx = (q: number) => npL + Math.min(1, Math.max(0, q / maxQ)) * npw;
  const ny = (p: number) => npT + nph - Math.min(1, Math.max(0, p / maxP)) * nph;
  const iprPath = results.nodalCurve.map((c) => `${nx(c.qLiquidStbd).toFixed(1)},${ny(c.pwfIprPsig).toFixed(1)}`).join(' ');
  const vlpPath = results.nodalCurve.map((c) => `${nx(c.qLiquidStbd).toFixed(1)},${ny(c.pwfVlpPsig).toFixed(1)}`).join(' ');

  // === 60-Month Forecast Chart Geometry ===
  const fw = 520;
  const fh = 260;
  const fpL = 52;
  const fpR = 46;
  const fpT = 20;
  const fpB = 38;
  const fpw = fw - fpL - fpR;
  const fph = fh - fpT - fpB;
  const maxFMonths = Math.max(12, results.forecast.length - 1);
  const maxRate = Math.max(
    500,
    ...results.forecast.map((d) => Math.max(d.qOilStbd, d.qWaterStbd))
  ) * 1.15;
  const fx = (m: number) => fpL + (m / maxFMonths) * fpw;
  const fyRate = (r: number) => fpT + fph - (r / maxRate) * fph;
  const fyWc = (wc: number) => fpT + fph - (wc / 100) * fph;

  const oilLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyRate(d.qOilStbd).toFixed(1)}`).join(' ');
  const waterLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyRate(d.qWaterStbd).toFixed(1)}`).join(' ');
  const wcLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyWc(d.waterCutPct).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-4">
      {/* Honesty stamp */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-amber-200 font-semibold">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>ILLUSTRATIVE MODEL-PREDICTED PRODUCTION — NOT ACTUAL FIELD RESULTS</span>
        </div>
        <span className="text-[11px] text-amber-100/80">
          Anchored to BU-1 PVT ({params.currentPressurePsig} psig, Pb {params.bubblePointPsig} psig, Bo {params.oilFvfRbStb}, GOR {params.initialGorScfBbl}) + user-entered reservoir &amp; lift assumptions.
        </span>
      </div>

      {/* Live Month KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Oil Rate (Sim)</span>
            <Flame className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-extrabold font-mono-tech text-amber-300 mt-1 tabular-nums">
            {activePt.qOilStbd.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">STB/d · Cum {activePt.cumOilMMstb.toFixed(2)} MMstb</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Water Rate (Sim)</span>
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-extrabold font-mono-tech text-cyan-300 mt-1 tabular-nums">
            {activePt.qWaterStbd.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">BWPD · WC {activePt.waterCutPct.toFixed(1)}%</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Gas Rate (Sim)</span>
            <Activity className="w-3.5 h-3.5 text-yellow-300" />
          </div>
          <div className="text-xl font-extrabold font-mono-tech text-yellow-200 mt-1 tabular-nums">
            {activePt.qGasMmscfd.toFixed(2)}
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">MMscf/d · GOR {activePt.gorScfBbl}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Reservoir Pressure</span>
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold font-mono-tech text-emerald-300 mt-1 tabular-nums">
            {activePt.resPressurePsig.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">psig (Month {activePt.month})</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 col-span-2 lg:col-span-1">
          <div className="text-[11px] text-slate-400">5-Yr Cumulative (Sim)</div>
          <div className="text-xl font-extrabold font-mono-tech text-white mt-1 tabular-nums">
            {lastPt.cumOilMMstb.toFixed(2)} <span className="text-xs font-normal text-slate-400">MMstb</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">
            Gas {lastPt.cumGasBscf.toFixed(2)} Bscf
          </div>
        </div>
      </section>

      {/* Time-scrubber animating the 2D wellbore + forecast */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/85 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause Life Sim' : 'Play 5-Yr Life'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setSelectedMonth(0);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>First Oil</span>
          </button>
        </div>

        <label className="flex items-center gap-3 flex-1 min-w-[200px] max-w-lg text-xs">
          <span className="font-mono-tech text-slate-300 whitespace-nowrap">
            Month {selectedMonth} / {maxFMonths}
          </span>
          <input
            type="range"
            min={0}
            max={maxFMonths}
            value={selectedMonth}
            onChange={(e) => {
              setPlaying(false);
              setSelectedMonth(Number(e.target.value));
            }}
            className="w-full accent-amber-400"
          />
        </label>

        <div className="text-[11px] font-mono-tech text-cyan-300">
          J_H = {results.operatingPoint.productivityIndexStbdPsi.toFixed(2)} STB/d/psi
        </div>
      </div>

      {/* Nodal Analysis + 60-Month Forecast Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Nodal IPR / VLP */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white">Nodal Analysis — IPR vs. VLP (Month 0)</span>
            <div className="flex items-center gap-3 font-mono-tech text-[10px]">
              <span className="text-amber-300">── IPR (Joshi+Vogel)</span>
              <span className="text-cyan-300">── VLP ({params.artificialLift})</span>
            </div>
          </div>
          <svg viewBox={`0 0 ${nw} ${nh}`} className="w-full h-auto block" role="img" aria-label="IPR versus VLP Nodal Analysis plot">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gx = npL + t * npw;
              const gy = npT + t * nph;
              return (
                <g key={t}>
                  <line x1={gx} y1={npT} x2={gx} y2={npT + nph} stroke="#1e293b" strokeWidth="1" />
                  <line x1={npL} y1={gy} x2={npL + npw} y2={gy} stroke="#1e293b" strokeWidth="1" />
                  <text x={gx} y={nh - 18} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round(t * maxQ)}
                  </text>
                  <text x={npL - 6} y={gy + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * maxP)}
                  </text>
                </g>
              );
            })}
            {/* Bubble point marker */}
            <line
              x1={npL}
              y1={ny(params.bubblePointPsig)}
              x2={npL + npw}
              y2={ny(params.bubblePointPsig)}
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text x={npL + 6} y={ny(params.bubblePointPsig) - 4} fill="#94a3b8" fontSize="8" fontFamily="monospace">
              Pb = {params.bubblePointPsig} psig
            </text>

            <polyline points={iprPath} fill="none" stroke="#f59e0b" strokeWidth="2.4" />
            <polyline points={vlpPath} fill="none" stroke="#22d3ee" strokeWidth="2.4" />

            {results.operatingPoint.flows && (
              <g>
                <circle
                  cx={nx(results.operatingPoint.qLiquidStbd)}
                  cy={ny(results.operatingPoint.pwfPsig)}
                  r="5.5"
                  fill="#10b981"
                  stroke="#ecfdf5"
                  strokeWidth="1.5"
                />
                <text
                  x={Math.min(nw - 90, nx(results.operatingPoint.qLiquidStbd) + 10)}
                  y={Math.max(30, ny(results.operatingPoint.pwfPsig) - 8)}
                  fill="#6ee7b7"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {results.operatingPoint.qLiquidStbd} STB/d
                </text>
              </g>
            )}

            <text x={npL + npw / 2} y={nh - 4} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Liquid Rate (STB/d)
            </text>
            <text x={12} y={npT + nph / 2} textAnchor="middle" fill="#94a3b8" fontSize="9.5" transform={`rotate(-90 12 ${npT + nph / 2})`}>
              Pwf (psig)
            </text>
          </svg>
          <p className="text-[11px] text-slate-400">{results.operatingPoint.note}</p>
        </div>

        {/* 60-Month Forecast Profile */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white">Forecast Profile — Oil, Water &amp; WC%</span>
            <div className="flex items-center gap-3 font-mono-tech text-[10px]">
              <span className="text-amber-300">── Oil</span>
              <span className="text-cyan-300">── Water</span>
              <span className="text-rose-300">┄┄ WC%</span>
            </div>
          </div>
          <svg viewBox={`0 0 ${fw} ${fh}`} className="w-full h-auto block" role="img" aria-label="60 month production forecast chart">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gx = fpL + t * fpw;
              const gy = fpT + t * fph;
              return (
                <g key={t}>
                  <line x1={gx} y1={fpT} x2={gx} y2={fpT + fph} stroke="#1e293b" strokeWidth="1" />
                  <line x1={fpL} y1={gy} x2={fpL + fpw} y2={gy} stroke="#1e293b" strokeWidth="1" />
                  <text x={gx} y={fh - 18} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    M{Math.round(t * maxFMonths)}
                  </text>
                  <text x={fpL - 6} y={gy + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * maxRate)}
                  </text>
                  <text x={fpL + fpw + 6} y={gy + 3} fill="#fda4af" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * 100)}%
                  </text>
                </g>
              );
            })}

            <polyline points={oilLine} fill="none" stroke="#f59e0b" strokeWidth="2.4" />
            <polyline points={waterLine} fill="none" stroke="#22d3ee" strokeWidth="2" />
            <polyline points={wcLine} fill="none" stroke="#fb7185" strokeWidth="1.8" strokeDasharray="5 3" />

            {/* Current month cursor */}
            <line
              x1={fx(selectedMonth)}
              y1={fpT}
              x2={fx(selectedMonth)}
              y2={fpT + fph}
              stroke="#e2e8f0"
              strokeWidth="1.3"
              strokeDasharray="3 3"
            />
            <circle cx={fx(selectedMonth)} cy={fyRate(activePt.qOilStbd)} r="4" fill="#f59e0b" stroke="#020617" />

            <text x={fpL + fpw / 2} y={fh - 4} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Production Time (Months)
            </text>
            <text x={12} y={fpT + fph / 2} textAnchor="middle" fill="#94a3b8" fontSize="9.5" transform={`rotate(-90 12 ${fpT + fph / 2})`}>
              Rate (STB/d · BWPD)
            </text>
          </svg>
        </div>
      </div>

      {/* Forecast Sensitivity Controls */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/85 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-300">Initial Water Cut</span>
            <span className="font-mono-tech text-cyan-300">{params.initialWaterCutPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={params.initialWaterCutPct}
            onChange={(e) => updateParam('initialWaterCutPct', Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-300">Max Edge-Water Cut</span>
            <span className="font-mono-tech text-rose-300">{params.maxWaterCutPct}%</span>
          </div>
          <input
            type="range"
            min={25}
            max={92}
            step={1}
            value={params.maxWaterCutPct}
            onChange={(e) => updateParam('maxWaterCutPct', Number(e.target.value))}
            className="w-full accent-rose-400"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-300">Water Breakthrough</span>
            <span className="font-mono-tech text-amber-300">Mo {params.waterBreakthroughMonths}</span>
          </div>
          <input
            type="range"
            min={6}
            max={54}
            step={1}
            value={params.waterBreakthroughMonths}
            onChange={(e) => updateParam('waterBreakthroughMonths', Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-300">Annual P_res Decline</span>
            <span className="font-mono-tech text-emerald-300">{params.pressureDeclinePctPerYear}%/yr</span>
          </div>
          <input
            type="range"
            min={0}
            max={14}
            step={0.5}
            value={params.pressureDeclinePctPerYear}
            onChange={(e) => updateParam('pressureDeclinePctPerYear', Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
        </label>
      </div>

      {/* Live animated 2D wellbore showing active month's multiphase flow */}
      <CompletionAndSchematic2D timeSec={timeSec} selectedMonth={selectedMonth} compact />

      {/* Engineering Calculation Integrity Cards */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">
            Calculation Integrity Audit (Equations, Units, Sources &amp; Status)
          </h3>
          <span className="text-[10.5px] font-mono-tech text-slate-400">
            6 live coupled calculations
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
          {results.integrityCards.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white text-[11.5px]">{c.title}</span>
                <span
                  className={`px-1.5 py-0.5 rounded border text-[9px] font-mono-tech shrink-0 ${
                    c.validationStatus === 'VALID'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : c.validationStatus === 'WARNING'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        : 'bg-amber-500/15 text-amber-200 border-amber-500/35'
                  }`}
                >
                  {c.validationStatus}
                </span>
              </div>
              <div className="font-mono-tech text-lg font-extrabold text-cyan-300 tabular-nums">
                {c.outputValue} <span className="text-[10.5px] font-normal text-slate-400">{c.unit}</span>
              </div>
              <div className="font-mono-tech text-[10px] text-slate-300 break-words">{c.equation}</div>
              <div className="text-[10px] text-slate-400">Inputs: {c.inputsSummary}</div>
              <div className="text-[10px] text-slate-400">Assumptions: {c.assumptions}</div>
              <div className="text-[9.5px] font-mono-tech text-cyan-300/80 pt-0.5">
                {c.provenance} · {c.sourceTag}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
