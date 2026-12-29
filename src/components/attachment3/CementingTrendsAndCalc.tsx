import React, { useMemo } from 'react';
import { Activity, Calculator, RotateCcw } from 'lucide-react';
import { generateTrendSeries, type Att3FaultMode } from '../../engine/cementingEngine';
import type {
  Att3JobParams,
  Att3JobProfile,
  Att3SimStepState,
  Att3VolumeBreakdown,
} from '../../types/attachment3';

interface CementingCalculationsLabProps {
  profile: Att3JobProfile;
  params: Att3JobParams;
  vols: Att3VolumeBreakdown;
  onUpdateParam: <K extends keyof Att3JobParams>(key: K, val: number) => void;
  onResetParams: () => void;
}

export const CementingCalculationsLab: React.FC<CementingCalculationsLabProps> = ({
  profile,
  params,
  vols,
  onUpdateParam,
  onResetParams,
}) => {
  const numField = (key: keyof Att3JobParams, label: string, unit: string, step = 0.1) => (
    <label className="space-y-1">
      <span className="text-[10.5px] text-slate-400 flex justify-between">
        <span>{label}</span>
        <span className="font-mono-tech text-slate-500">{unit}</span>
      </span>
      <input
        type="number"
        step={step}
        value={params[key]}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (Number.isFinite(v) && v >= 0) onUpdateParam(key, v);
        }}
        className="w-full px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-white font-mono-tech text-xs"
      />
    </label>
  );

  const cards = [
    {
      title: '1. Casing Internal Capacity & Shoe Track',
      formula: 'Cap = (π/4) × ID² | V_track = Cap × L_track',
      value: `${(vols.casingCapM3PerM * 1000).toFixed(2)} L/m · Track ${vols.shoeTrackVolM3.toFixed(2)} m³`,
      detail: `Full casing internal volume = ${vols.totalCasingInternalM3.toFixed(2)} m³ (${(vols.totalCasingInternalM3 * 6.2898).toFixed(1)} bbl).`,
      assumption: 'Ideal uniform nominal casing ID without drift/collar tolerances.',
    },
    {
      title: '2. Annular Capacities (Open Hole & Cased)',
      formula: 'AnnCap = (π/4) × (D_hole² − OD_casing²)',
      value: `OH ${(vols.openHoleAnnCapM3PerM * 1000).toFixed(2)} L/m · Cased ${(vols.casedAnnCapM3PerM * 1000).toFixed(2)} L/m`,
      detail: `Hole ID ${params.holeIdIn}" / Prev. Casing ID ${params.prevCasingIdIn}" / Casing OD ${params.casingOdIn}".`,
      assumption: 'Gauge borehole prior to applying excess %. Source recommends caliper adjustment for 7" liner & 9-5/8".',
    },
    {
      title: '3. Lead & Tail Slurry Volumes (With Excess)',
      formula: 'V_slurry = V_base × (1 + Excess%/100) [+ Shoe Track for Tail]',
      value: `Lead ${vols.leadVolWithExcessM3.toFixed(2)} m³ · Tail ${vols.tailVolWithExcessM3.toFixed(2)} m³`,
      detail: `Total Slurry: Base ${vols.totalSlurryBaseM3.toFixed(2)} m³ → With Excess ${vols.totalSlurryWithExcessM3.toFixed(2)} m³.`,
      assumption: `Lead excess ${params.leadExcessPct}%, Tail excess ${params.tailExcessPct}%.`,
    },
    {
      title: '4. Displacement Volume',
      formula:
        profile.methodCategory === 'inner-string'
          ? 'V_disp = (π/4) × ID_stinger² × L_stinger'
          : profile.isLiner
            ? 'V_disp = V_workstring + V_liner_above_landing_collar'
            : 'V_disp = V_casing_internal − V_shoe_track',
      value: `${vols.displacementVolM3.toFixed(2)} m³ (${(vols.displacementVolM3 * 6.2898).toFixed(1)} bbl)`,
      detail:
        profile.sourceDisplacementM3 !== null
          ? `BUCS-151H Attachment III source ref: ${profile.sourceDisplacementM3.toFixed(2)} m³.`
          : 'Work-string + liner bore computed from 4.276" drill stem ID down to landing collar.',
      assumption: 'Assumes 100% pump volumetric efficiency (zero slip). Verify tally before pumping.',
    },
    {
      title: '5. Estimated Cement Quantity (Class G)',
      formula: 'Sacks = ⌈V_slurry_excess / (Yield_L/sack / 1000)⌉ | Tonnes = Sacks × kg / 1000',
      value: `${vols.estimatedTotalSacks.toLocaleString()} sacks (${vols.estimatedCementTonnes.toFixed(1)} t)`,
      detail: `Lead: ${vols.estimatedLeadSacks.toLocaleString()} sks · Tail: ${vols.estimatedTailSacks.toLocaleString()} sks.`,
      assumption: `Illustrative yield ${params.slurryYieldLPerSack} L/sack @ ${params.sackWeightKg} kg/sack dry Class G cement.`,
    },
    {
      title: '6. Total Pump Volume & Est. Duration',
      formula: 'V_total = V_spacer + V_lead + V_tail + V_disp | t = V_total / Q_pump',
      value: `${vols.totalJobPumpVolM3.toFixed(1)} m³ · ${vols.estPumpDurationMin.toFixed(1)} min`,
      detail: `Check vs. thickening time: ${profile.sourceThickeningMin}.`,
      assumption: `Constant average pump rate ${params.pumpRateM3Min.toFixed(2)} m³/min (excludes plug-drop pause time).`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Editable Slurry Design, Volume &amp; Displacement Lab — {profile.shortLabel}
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Modify any parameter below and immediately see its coupled effect on volumes, cement sacks, live gauges, 2D animations, and trend curves.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetParams}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Source Defaults</span>
        </button>
      </div>

      {/* Live Editable Inputs Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {numField('holeIdIn', 'Hole ID', 'in', 0.125)}
        {numField('casingOdIn', 'Casing OD', 'in', 0.125)}
        {numField('casingIdIn', 'Casing ID', 'in', 0.05)}
        {numField('shoeDepthM', 'Shoe Depth', 'm', 1)}
        {numField('tocTargetM', 'TOC Target', 'm', 10)}
        {numField('shoeTrackLenM', 'Shoe Track', 'm', 1)}
        {numField('leadLengthM', 'Lead Length', 'm', 10)}
        {numField('mudDensityGcm3', 'Mud Density', 'g/cm³', 0.01)}
        {numField('spacerDensityGcm3', 'Spacer Dens.', 'g/cm³', 0.01)}
        {numField('spacerVolM3', 'Spacer Vol.', 'm³', 0.5)}
        {numField('leadDensityGcm3', 'Lead Density', 'g/cm³', 0.01)}
        {numField('tailDensityGcm3', 'Tail Density', 'g/cm³', 0.01)}
        {numField('leadExcessPct', 'Lead Excess', '%', 5)}
        {numField('tailExcessPct', 'Tail Excess', '%', 5)}
        {numField('pumpRateM3Min', 'Pump Rate', 'm³/min', 0.05)}
      </div>

      {/* Transparent Formula Result Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.title} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold text-white">{c.title}</div>
            <div className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 font-mono-tech text-[10.5px] text-cyan-300">
              {c.formula}
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300">{c.value}</div>
            <div className="text-[11px] text-slate-300">{c.detail}</div>
            <div className="text-[10.5px] text-slate-400">
              <strong>Assumption:</strong> {c.assumption}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface CementingTrendsPanelProps {
  profile: Att3JobProfile;
  params: Att3JobParams;
  vols: Att3VolumeBreakdown;
  state: Att3SimStepState;
  faultMode: Att3FaultMode;
  onScrubVol: (volM3: number) => void;
}

export const CementingTrendsPanel: React.FC<CementingTrendsPanelProps> = ({
  profile,
  params,
  vols,
  state,
  faultMode,
  onScrubVol,
}) => {
  const series = useMemo(
    () => generateTrendSeries(profile, params, vols, faultMode, 60),
    [profile, params, vols, faultMode]
  );

  const w = 780;
  const h = 210;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const maxV = Math.max(10, vols.totalJobPumpVolM3);
  const maxP = Math.max(12, ...series.map((s) => s.surfacePressureMpa)) * 1.1;
  const maxEcd = Math.max(params.mudDensityGcm3 + 0.3, ...series.map((s) => s.shoeEcdGcm3)) + 0.08;
  const minEcd = Math.max(0.85, Math.min(...series.map((s) => s.shoeEcdGcm3)) - 0.08);
  const maxQ = Math.max(1.5, params.pumpRateM3Min * 1.35);

  const xOf = (v: number) => padL + (v / maxV) * innerW;
  const yP = (p: number) => padT + innerH - (p / maxP) * innerH;
  const yEcd = (e: number) => padT + innerH - ((e - minEcd) / Math.max(0.1, maxEcd - minEcd)) * innerH;
  const yQ = (q: number) => padT + innerH - (q / maxQ) * innerH;

  const pathP = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.cumVolM3).toFixed(1)} ${yP(s.surfacePressureMpa).toFixed(1)}`).join(' ');
  const pathFric = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.cumVolM3).toFixed(1)} ${yP(s.frictionPressureMpa).toFixed(1)}`).join(' ');
  const pathEcd = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.cumVolM3).toFixed(1)} ${yEcd(s.shoeEcdGcm3).toFixed(1)}`).join(' ');
  const pathPump = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.cumVolM3).toFixed(1)} ${yQ(s.pumpRateM3Min).toFixed(1)}`).join(' ');
  const pathRet = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.cumVolM3).toFixed(1)} ${yQ(s.returnFlowM3Min).toFixed(1)}`).join(' ');

  const cursorX = xOf(state.cumVolM3);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * w;
    const clamped = Math.max(padL, Math.min(w - padR, relX));
    const vol = ((clamped - padL) / innerW) * maxV;
    onScrubVol(vol);
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-white">
            Cementing Operation Monitoring — Pressure, ECD &amp; Return-Flow Trends
          </h3>
        </div>
        <span className="text-[10.5px] font-mono-tech text-slate-400">
          Click any chart to jump the 2D simulation timeline
        </span>
      </div>

      {/* Chart 1: Surface Pump Pressure & Friction vs Cumulative Volume */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between px-1 mb-1 text-[11px]">
          <span className="font-bold text-white">Surface Pump Pressure vs. Cumulative Volume (MPa)</span>
          <span className="font-mono-tech flex items-center gap-3">
            <span className="text-sky-300">── Surface P: {state.surfacePressureMpa.toFixed(2)} MPa</span>
            <span className="text-amber-300">┄┄ Friction P: {state.frictionPressureMpa.toFixed(2)} MPa</span>
          </span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[600px] h-auto cursor-crosshair bg-[#090f1d] rounded border border-slate-800" onClick={handleSvgClick}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={padL} y1={padT + innerH * t} x2={w - padR} y2={padT + innerH * t} stroke="#1e293b" strokeWidth="1" />
              <text x={padL - 8} y={padT + innerH * t + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
                {(maxP * (1 - t)).toFixed(1)}
              </text>
            </g>
          ))}
          <path d={pathFric} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          <path d={pathP} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1={cursorX} y1={padT} x2={cursorX} y2={h - padB} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={cursorX} cy={yP(state.surfacePressureMpa)} r="4.5" fill="#fbbf24" />
          <text x={w / 2} y={h - 10} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Cumulative Pumped Volume (0 → {maxV.toFixed(1)} m³)
          </text>
        </svg>
      </div>

      {/* Chart 2 & 3 Side-by-Side: Shoe ECD & Flow Balance */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex items-center justify-between px-1 mb-1 text-[11px]">
            <span className="font-bold text-white">Live Shoe ECD (g/cm³)</span>
            <span className="font-mono-tech text-amber-300">Now: {state.shoeEcdGcm3.toFixed(3)} g/cm³</span>
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[420px] h-auto cursor-crosshair bg-[#090f1d] rounded border border-slate-800" onClick={handleSvgClick}>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line x1={padL} y1={padT + innerH * t} x2={w - padR} y2={padT + innerH * t} stroke="#1e293b" strokeWidth="1" />
                <text x={padL - 8} y={padT + innerH * t + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
                  {(maxEcd - (maxEcd - minEcd) * t).toFixed(2)}
                </text>
              </g>
            ))}
            <path d={pathEcd} fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            <line x1={cursorX} y1={padT} x2={cursorX} y2={h - padB} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx={cursorX} cy={yEcd(state.shoeEcdGcm3)} r="4.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1" />
            <text x={w / 2} y={h - 10} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              Cumulative Volume (m³)
            </text>
          </svg>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex items-center justify-between px-1 mb-1 text-[11px]">
            <span className="font-bold text-white">Pump Rate vs. Return Flow (m³/min)</span>
            <span className="font-mono-tech flex gap-2">
              <span className="text-emerald-300">In: {state.pumpRateM3Min.toFixed(2)}</span>
              <span className="text-cyan-300">Out: {state.returnFlowM3Min.toFixed(2)}</span>
            </span>
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[420px] h-auto cursor-crosshair bg-[#090f1d] rounded border border-slate-800" onClick={handleSvgClick}>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line x1={padL} y1={padT + innerH * t} x2={w - padR} y2={padT + innerH * t} stroke="#1e293b" strokeWidth="1" />
                <text x={padL - 8} y={padT + innerH * t + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
                  {(maxQ * (1 - t)).toFixed(2)}
                </text>
              </g>
            ))}
            <path d={pathPump} fill="none" stroke="#10b981" strokeWidth="2.5" />
            <path d={pathRet} fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5 4" />
            <line x1={cursorX} y1={padT} x2={cursorX} y2={h - padB} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={w / 2} y={h - 10} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              Cumulative Volume (m³)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
