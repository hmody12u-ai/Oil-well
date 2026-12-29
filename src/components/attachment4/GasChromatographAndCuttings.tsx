import React, { useMemo, useState } from 'react';
import { AlertTriangle, Flame, Microscope } from 'lucide-react';
import {
  ATT4_OVEN_TEMP_LIMITS,
  ATT4_SAMPLE_PRESETS,
  ATT4_SOURCE_H2S_SPEC,
  ATTACHMENT4_META,
} from '../../data/bucs151hAttachment4Data';
import { calculateLagTimeMin } from '../../engine/mudLoggingEngine';
import type {
  Att4CuttingsSample,
  Att4DaqSnapshot,
  Att4ManualInputs,
} from '../../types/attachment4';

interface GasLoggingPanelProps {
  snap: Att4DaqSnapshot;
  inputs: Att4ManualInputs;
  onUpdateInput: <K extends keyof Att4ManualInputs>(key: K, val: number) => void;
}

export const GasLoggingPanel: React.FC<GasLoggingPanelProps> = ({
  snap,
  inputs,
  onUpdateInput,
}) => {
  const peaks = [
    { label: 'C1', val: snap.c1Pct, color: '#38bdf8', rt: 12 },
    { label: 'C2', val: snap.c2Pct, color: '#22d3ee', rt: 26 },
    { label: 'C3', val: snap.c3Pct, color: '#10b981', rt: 40 },
    { label: 'iC4', val: snap.ic4Pct, color: '#84cc16', rt: 52 },
    { label: 'nC4', val: snap.nc4Pct, color: '#eab308', rt: 62 },
    { label: 'iC5', val: snap.ic5Pct, color: '#f59e0b', rt: 74 },
    { label: 'nC5', val: snap.nc5Pct, color: '#f97316', rt: 85 },
  ];

  const maxPeak = Math.max(0.5, ...peaks.map((p) => p.val)) * 1.15;

  // Build smooth Gaussian chromatograph SVG waveform path
  const chromPath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 100; x += 0.5) {
      let yVal = 0.01;
      for (const pk of peaks) {
        const d = (x - pk.rt) / 2.2;
        yVal += pk.val * Math.exp(-d * d);
      }
      const px = 40 + x * 6.8;
      const py = 176 - (yVal / maxPeak) * 145;
      pts.push(`${x === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [maxPeak, snap.c1Pct, snap.c2Pct, snap.c3Pct, snap.ic4Pct, snap.nc4Pct, snap.ic5Pct, snap.nc5Pct]);

  return (
    <div className="space-y-4">
      {/* Header & Source-Specific H2S Disclaimer */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Gas Logging &amp; C1–nC5 Chromatograph Analyzer
            </h3>
          </div>
          <span
            className={`px-2.5 py-1 rounded border text-[11px] font-mono-tech font-bold ${
              snap.h2sPpm > 25
                ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                : snap.h2sPpm >= 15
                  ? 'bg-amber-950/60 border-amber-500 text-amber-200'
                  : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
            }`}
          >
            H₂S: {snap.h2sAlarmTier}
          </span>
        </div>
        <p className="text-[11px] text-amber-200/90 leading-relaxed">
          {ATTACHMENT4_META.h2sSourceDisclaimer}
        </p>
      </div>

      {/* Live Chromatograph Waveform SVG */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between px-1 mb-1 text-xs">
          <span className="font-bold text-white">Simulated Gas Chromatograph Spectrum (Double-Suite Ref.)</span>
          <span className="font-mono-tech text-[11px]">
            TG: <strong className={snap.gasThresholdExceeded ? 'text-rose-300' : 'text-cyan-300'}>{snap.totalGasPct.toFixed(2)}%</strong> · 5× BG Thr: <strong>{snap.gasThresholdPct.toFixed(2)}%</strong> · CO₂: <strong>{snap.co2Pct.toFixed(2)}%</strong>
          </span>
        </div>
        <svg viewBox="0 0 760 212" className="w-full min-w-[600px] h-auto bg-[#080e1c] rounded border border-slate-800">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1="40" y1={31 + t * 145} x2="720" y2={31 + t * 145} stroke="#1e293b" />
              <text x="34" y={35 + t * 145} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
                {(maxPeak * (1 - t)).toFixed(2)}
              </text>
            </g>
          ))}
          <path d={chromPath} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          {peaks.map((pk) => {
            const px = 40 + pk.rt * 6.8;
            const py = 176 - (pk.val / maxPeak) * 145;
            return (
              <g key={pk.label}>
                <circle cx={px} cy={py} r="3.5" fill={pk.color} />
                <text x={px} y="194" textAnchor="middle" fill={pk.color} fontSize="10" fontWeight="700" fontFamily="monospace">
                  {pk.label}
                </text>
                <text x={px} y={Math.max(18, py - 8)} textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">
                  {pk.val.toFixed(2)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Editable Gas Controls & Alarm Ladder */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {(
            [
              ['totalGasPct', 'Total Gas (%)', 0.05],
              ['backgroundGasPct', 'Background Gas (%)', 0.05],
              ['co2Pct', 'CO₂ (%)', 0.05],
              ['h2sPpm', 'H₂S (ppm)', 1],
              ['c1Pct', 'C1 Methane (%)', 0.05],
              ['c2Pct', 'C2 Ethane (%)', 0.02],
              ['c3Pct', 'C3 Propane (%)', 0.01],
              ['ic4Pct', 'iC4 (%)', 0.005],
              ['nc4Pct', 'nC4 (%)', 0.005],
              ['ic5Pct', 'iC5 (%)', 0.005],
              ['nc5Pct', 'nC5 (%)', 0.005],
            ] as const
          ).map(([key, label, step]) => (
            <label key={key} className="space-y-1">
              <span className="text-[10.5px] text-slate-400">{label}</span>
              <input
                type="number"
                step={step}
                min={0}
                value={inputs[key]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 0) onUpdateInput(key, v);
                }}
                className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
              />
            </label>
          ))}
        </div>

        <div className="xl:col-span-5 space-y-3">
          {/* Source H2S Alarm Thresholds */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs space-y-2">
            <div className="font-bold text-white">Source H₂S Alarm Thresholds (Att. IV p. 159)</div>
            <div className="space-y-1.5 font-mono-tech text-[11px]">
              <div className={`flex justify-between px-2.5 py-1 rounded ${snap.h2sPpm > 0 && snap.h2sPpm < 10 ? 'bg-yellow-500/20 text-yellow-200 border border-yellow-500/40' : 'bg-slate-950 text-slate-400'}`}>
                <span>Reminder Alarm</span>
                <span>&lt; {ATT4_SOURCE_H2S_SPEC.reminderBelowPpm} ppm</span>
              </div>
              <div className={`flex justify-between px-2.5 py-1 rounded ${snap.h2sPpm >= 15 && snap.h2sPpm <= 25 ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40' : 'bg-slate-950 text-slate-400'}`}>
                <span>TLV Alarm</span>
                <span>{ATT4_SOURCE_H2S_SPEC.tlvAlarmPpm} ppm</span>
              </div>
              <div className={`flex justify-between px-2.5 py-1 rounded ${snap.h2sPpm > 25 ? 'bg-rose-500/25 text-rose-200 border border-rose-500/50' : 'bg-slate-950 text-slate-400'}`}>
                <span>High-Concentration Dangerous Alarm</span>
                <span>&gt; {ATT4_SOURCE_H2S_SPEC.dangerousOverPpm} ppm</span>
              </div>
            </div>
          </div>

          {/* Educational Gas Ratios (clearly separated from raw PDF source) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">Gas Ratios</span>
              <span className="text-[9.5px] font-mono-tech text-cyan-300">EDUCATIONAL CONCEPT</span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-tech text-center pt-1">
              <div className="bg-slate-950 rounded p-2">
                <div className="text-[10px] text-slate-400">Wh (%)</div>
                <div className="text-sm font-bold text-white">{snap.wetnessRatioPct}</div>
              </div>
              <div className="bg-slate-950 rounded p-2">
                <div className="text-[10px] text-slate-400">Bh</div>
                <div className="text-sm font-bold text-white">{snap.balanceRatio}</div>
              </div>
              <div className="bg-slate-950 rounded p-2">
                <div className="text-[10px] text-slate-400">Ch</div>
                <div className="text-sm font-bold text-white">{snap.characterRatio}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CuttingsSampleLabProps {
  currentDepthM: number;
  flowRateLpm: number;
}

export const CuttingsSampleLab: React.FC<CuttingsSampleLabProps> = ({
  currentDepthM,
  flowRateLpm,
}) => {
  const [holeIdIn, setHoleIdIn] = useState<number>(6.0);
  const [pipeOdIn, setPipeOdIn] = useState<number>(3.5);
  const [lagDepthM, setLagDepthM] = useState<number>(currentDepthM);
  const [measuredLagMin, setMeasuredLagMin] = useState<number>(84);
  const [sample, setSample] = useState<Att4CuttingsSample>(ATT4_SAMPLE_PRESETS[0]);

  const lag = useMemo(
    () => calculateLagTimeMin(holeIdIn, pipeOdIn, lagDepthM, flowRateLpm, measuredLagMin),
    [holeIdIn, pipeOdIn, lagDepthM, flowRateLpm, measuredLagMin]
  );

  const ovenWarning = sample.isHydrocarbonZone
    ? sample.ovenTempC >= ATT4_OVEN_TEMP_LIMITS.hydrocarbonMaxC
    : sample.ovenTempC < ATT4_OVEN_TEMP_LIMITS.generalMinC ||
      sample.ovenTempC > ATT4_OVEN_TEMP_LIMITS.generalMaxC;

  return (
    <div className="space-y-4">
      {/* Theoretical vs. Measured Lag Time */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">
            Theoretical vs. Measured Lag Time (Plastic-Chip Indicator)
          </h3>
          <span className="text-[10.5px] font-mono-tech text-cyan-300">Att. IV, pp. 157 &amp; 159</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Hole ID (in)</span>
            <input type="number" step="0.25" value={holeIdIn} onChange={(e) => setHoleIdIn(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Pipe OD (in)</span>
            <input type="number" step="0.25" value={pipeOdIn} onChange={(e) => setPipeOdIn(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Depth (m)</span>
            <input type="number" value={lagDepthM} onChange={(e) => setLagDepthM(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Measured Lag (min)</span>
            <input type="number" value={measuredLagMin} onChange={(e) => setMeasuredLagMin(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 flex flex-col justify-center font-mono-tech">
            <span className="text-[10px] text-slate-400">Theoretical / Diff</span>
            <span className="text-sm font-bold text-cyan-300">
              {lag.theoreticalLagMin}m ({lag.deltaMin !== null && lag.deltaMin >= 0 ? `+${lag.deltaMin}` : lag.deltaMin}m)
            </span>
          </div>
        </div>
      </div>

      {/* Cuttings Sample Examination & Fluorescence */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Microscope className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              Microscopic Cuttings Sample Examination &amp; Drying Control
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ATT4_SAMPLE_PRESETS.map((pr) => (
              <button
                key={pr.lithology}
                type="button"
                onClick={() => setSample({ ...pr })}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                  sample.lithology === pr.lithology
                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {pr.lithology.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Sample Depth (m)</span>
            <input type="number" value={sample.sampleDepthM} onChange={(e) => setSample({ ...sample, sampleDepthM: Number(e.target.value) || 0 })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Lithology</span>
            <input type="text" value={sample.lithology} onChange={(e) => setSample({ ...sample, lithology: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Percentage (%)</span>
            <input type="number" value={sample.percentagePct} onChange={(e) => setSample({ ...sample, percentagePct: Number(e.target.value) || 0 })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Oven Dry Temp (°C)</span>
            <input type="number" value={sample.ovenTempC} onChange={(e) => setSample({ ...sample, ovenTempC: Number(e.target.value) || 0 })} className={`w-full px-2 py-1.5 rounded bg-slate-950 border font-mono-tech text-white ${ovenWarning ? 'border-rose-500' : 'border-slate-700'}`} />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Color</span>
            <input type="text" value={sample.color} onChange={(e) => setSample({ ...sample, color: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Hardness</span>
            <input type="text" value={sample.hardness} onChange={(e) => setSample({ ...sample, hardness: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Grain Size</span>
            <input type="text" value={sample.grainSize} onChange={(e) => setSample({ ...sample, grainSize: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Shape</span>
            <input type="text" value={sample.shape} onChange={(e) => setSample({ ...sample, shape: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Mineral Composition</span>
            <input type="text" value={sample.mineralComp} onChange={(e) => setSample({ ...sample, mineralComp: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Porosity</span>
            <input type="text" value={sample.porosity} onChange={(e) => setSample({ ...sample, porosity: e.target.value })} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-slate-400">Wet / Dry Fluorescence</span>
            <input type="text" value={`${sample.wetFluorescence} / ${sample.dryFluorescence}`} readOnly className="w-full px-2 py-1.5 rounded bg-slate-950/60 border border-slate-800 text-slate-200" />
          </label>
          <label className="space-y-1 flex items-end gap-2 pb-1">
            <input type="checkbox" checked={sample.isHydrocarbonZone} onChange={(e) => setSample({ ...sample, isHydrocarbonZone: e.target.checked })} className="accent-amber-400" />
            <span className="text-[11px] text-slate-300">Hydrocarbon Zone (&lt;80°C oven)</span>
          </label>
        </div>

        <div className={`px-3 py-2 rounded-lg text-[11px] border flex items-center gap-2 ${ovenWarning ? 'bg-rose-950/40 border-rose-500/40 text-rose-200' : 'bg-slate-950 border-slate-800 text-slate-300'}`}>
          {ovenWarning && <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />}
          <span>
            <strong>Source drying limit (Att. IV p. 158):</strong> Air/sun dry when weather allows; oven 90–110°C general, or strictly below 80°C for hydrocarbon zones.{' '}
            {ovenWarning ? 'Current entered oven temperature is outside source guideline!' : 'Entered temperature complies with source guideline.'}
          </span>
        </div>
      </div>
    </div>
  );
};
