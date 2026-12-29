import React, { useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { ATT3_EQUIPMENT_ITEMS } from '../../data/bucs151hAttachment3Data';
import type {
  Att3EquipmentId,
  Att3JobParams,
  Att3JobProfile,
  Att3SimStepState,
  Att3VolumeBreakdown,
} from '../../types/attachment3';
import type { Att3FaultMode } from '../../engine/cementingEngine';
import { OilfieldBackdrop, OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface LiveGaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  subText: string;
  color: string;
  warning?: boolean;
}

const LiveRadialGauge: React.FC<LiveGaugeProps> = ({
  label,
  value,
  min,
  max,
  unit,
  subText,
  color,
  warning,
}) => {
  const frac = Math.max(0, Math.min(1, (value - min) / Math.max(0.001, max - min)));
  const r = 36;
  const cx = 48;
  const cy = 48;
  const startAngle = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const endAngle = startAngle + sweep * frac;
  const arcPath = (a0: number, a1: number) => {
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const stroke = warning ? '#f43f5e' : color;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center">
      <div className="text-[10.5px] font-semibold text-slate-400 text-center truncate w-full">
        {label}
      </div>
      <svg viewBox="0 0 96 84" className="w-24 h-20 mt-0.5" role="img" aria-label={`${label}: ${value} ${unit}`}>
        <path
          d={arcPath(startAngle, startAngle + sweep)}
          fill="none"
          stroke="#1e293b"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {frac > 0.005 && (
          <path
            d={arcPath(startAngle, endAngle)}
            fill="none"
            stroke={stroke}
            strokeWidth="8"
            strokeLinecap="round"
          />
        )}
        <text x={cx} y={cy + 3} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800" fontFamily="monospace">
          {value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          {unit}
        </text>
      </svg>
      <div className="text-[10px] font-mono-tech text-slate-400 text-center truncate w-full">
        {subText}
      </div>
    </div>
  );
};

interface CementingSystem2DProps {
  profile: Att3JobProfile;
  params: Att3JobParams;
  vols: Att3VolumeBreakdown;
  state: Att3SimStepState;
  faultMode: Att3FaultMode;
  isPlaying: boolean;
  reducedMotion: boolean;
}

export const CementingSystem2D: React.FC<CementingSystem2DProps> = ({
  profile,
  params,
  vols,
  state,
  faultMode,
  isPlaying,
  reducedMotion,
}) => {
  const [selectedEq, setSelectedEq] = useState<Att3EquipmentId>('cement-head');

  const animate = isPlaying && !state.plugBumped && state.pumpRateM3Min > 0 && !reducedMotion;
  const durSec = Math.max(0.5, Math.min(2.8, 1.35 / Math.max(0.25, state.pumpRateM3Min)));

  const eqInfo =
    ATT3_EQUIPMENT_ITEMS.find((e) => e.id === selectedEq) ?? ATT3_EQUIPMENT_ITEMS[0];
  const isSel = (id: Att3EquipmentId) => selectedEq === id;
  const strokeFor = (id: Att3EquipmentId, base: string) => (isSel(id) ? '#fbbf24' : base);
  const swFor = (id: Att3EquipmentId) => (isSel(id) ? 3 : 1.6);

  // Wellbore pixel geometry
  const wbTop = 216;
  const wbBot = 492;
  const wbH = wbBot - wbTop;
  const wellCx = 665;
  const casingW = profile.id === '20-in' ? 68 : profile.id === '13-3-8-in' ? 56 : profile.id === '7-in-liner' ? 40 : 48;
  const annGap = 24;
  const holeLeft = wellCx - casingW / 2 - annGap;
  const holeRight = wellCx + casingW / 2 + annGap;
  const casLeft = wellCx - casingW / 2;
  const casRight = wellCx + casingW / 2;
  const collarY = wbBot - Math.max(22, Math.min(48, (params.shoeTrackLenM / Math.max(80, params.shoeDepthM)) * wbH + 22));

  // Color of active pumped fluid entering the treating line
  const activeLineColor =
    state.phase === 'Pumping Preflush / Spacer'
      ? '#38bdf8'
      : state.phase === 'Pumping Lead Slurry'
        ? '#f59e0b'
        : state.phase === 'Pumping Tail Slurry'
          ? '#e2e8f0'
          : state.phase === 'Displacing Cement'
            ? '#94a3b8'
            : '#475569';

  const maxGaugePressure = profile.id === '9-5-8-s1' || profile.id === '9-5-8-s2' ? 30 : 22;
  const ecdHighWarn = state.shoeEcdGcm3 > params.mudDensityGcm3 + 0.35;

  return (
    <div className="space-y-4">
      {/* Coupled Live Radial Gauges (Zero Fake Gauges — 100% Connected to Engine!) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
        <LiveRadialGauge
          label="Surface Pump Pressure"
          value={state.surfacePressureMpa}
          min={0}
          max={maxGaugePressure}
          unit="MPa"
          subText={`${state.surfacePressurePsi.toLocaleString()} psi`}
          color="#38bdf8"
          warning={faultMode === 'flash-set' || state.surfacePressureMpa > maxGaugePressure * 0.88}
        />
        <LiveRadialGauge
          label="Pump Rate"
          value={state.pumpRateM3Min}
          min={0}
          max={2.4}
          unit="m³/min"
          subText={`Return: ${state.returnFlowM3Min.toFixed(2)} m³/min`}
          color="#10b981"
          warning={faultMode === 'loss' && state.returnFlowM3Min < state.pumpRateM3Min * 0.9}
        />
        <LiveRadialGauge
          label="Shoe ECD (Live)"
          value={state.shoeEcdGcm3}
          min={0.9}
          max={2.6}
          unit="g/cm³"
          subText={`BHP: ${state.bhpAtShoeMpa.toFixed(2)} MPa`}
          color="#f59e0b"
          warning={ecdHighWarn || faultMode === 'high-friction'}
        />
        <LiveRadialGauge
          label="Cumulative Pumped"
          value={state.cumVolM3}
          min={0}
          max={Math.max(10, vols.totalJobPumpVolM3)}
          unit="m³"
          subText={`of ${vols.totalJobPumpVolM3.toFixed(1)} m³ (${state.progressPct.toFixed(0)}%)`}
          color="#a78bfa"
        />
        <div className="col-span-2 lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
          <div className="text-[10.5px] font-semibold text-slate-400">Active Job Phase</div>
          <div className="text-xs font-bold text-white leading-snug">{state.phase}</div>
          <div className="pt-2 border-t border-slate-800 space-y-1 text-[10.5px] font-mono-tech">
            <div className="flex justify-between">
              <span className="text-slate-400">ΔP Hydro:</span>
              <span className="text-cyan-300">{state.hydrostaticDeltaMpa.toFixed(2)} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ΔP Friction:</span>
              <span className="text-amber-300">{state.frictionPressureMpa.toFixed(2)} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Elapsed:</span>
              <span className="text-white">{state.elapsedMin.toFixed(1)} min</span>
            </div>
          </div>
        </div>
      </div>

      {state.statusWarning && (
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-950/50 border border-rose-500/45 text-xs text-rose-100">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="font-semibold">{state.statusWarning}</span>
        </div>
      )}

      {/* Main Layout: Detailed Animated 2D Engineering Schematic + Component Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div>
              <h3 className="text-xs font-bold text-white tracking-wide">
                Live 2D Cementing Engineering System — {profile.shortLabel}
              </h3>
              <p className="text-[11px] text-slate-400">
                Click any surface or downhole component to inspect its operating principle. Fluid columns update directly from the hydraulic engine.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-tech text-slate-300">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#334155] inline-block" /> Mud</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#38bdf8] inline-block" /> Spacer</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#f59e0b] inline-block" /> Lead</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#cbd5e1] inline-block" /> Tail</span>
            </div>
          </div>

          <svg
            viewBox="0 0 920 535"
            className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800"
            role="img"
            aria-label="Live animated 2D cementing engineering system"
          >
            <OilfieldSvgDefs prefix="att3" />
            <OilfieldBackdrop width={920} groundY={216} height={535} prefix="att3" />

            {/* Rich Module-11-style Textured Subsurface Formations */}
            <g>
              <rect x="0" y="216" width="920" height="68" fill="#8b6236" fillOpacity="0.45" />
              <rect x="0" y="216" width="920" height="68" fill="url(#att3-sand)" />
              <text x="14" y="254" fill="#fde68a" fillOpacity="0.72" fontSize="9" fontFamily="monospace">Shallow Sandstone</text>

              <rect x="0" y="284" width="920" height="72" fill="#475569" fillOpacity="0.52" />
              <rect x="0" y="284" width="920" height="72" fill="url(#att3-shale)" />
              <text x="14" y="324" fill="#cbd5e1" fillOpacity="0.7" fontSize="9" fontFamily="monospace">Reactive Shale</text>

              <rect x="0" y="356" width="920" height="64" fill="#64748b" fillOpacity="0.42" />
              <rect x="0" y="356" width="920" height="64" fill="url(#att3-limestone)" />
              <text x="14" y="392" fill="#e2e8f0" fillOpacity="0.7" fontSize="9" fontFamily="monospace">Carbonate Layer</text>

              <rect x="0" y="420" width="920" height="54" fill="#334155" fillOpacity="0.58" />
              <rect x="0" y="420" width="920" height="54" fill="url(#att3-anhydrite)" />
              <text x="14" y="451" fill="#cbd5e1" fillOpacity="0.7" fontSize="9" fontFamily="monospace">Lower Caprock</text>

              <rect x="0" y="474" width="920" height="61" fill="url(#att3-pay-zone)" fillOpacity="0.48" />
              <rect x="0" y="474" width="920" height="61" fill="url(#att3-grainstone)" />
              <text x="14" y="508" fill="#fef08a" fillOpacity="0.88" fontSize="9" fontWeight="700" fontFamily="monospace">Target Zone · {params.shoeDepthM.toFixed(1)} m MD</text>
            </g>

            {/* Pad Ground Shadows under Equipment */}
            <ellipse cx="74" cy="212" rx="48" ry="4" fill="#020617" fillOpacity="0.65" />
            <ellipse cx="216" cy="212" rx="58" ry="4" fill="#020617" fillOpacity="0.65" />
            <ellipse cx="378" cy="212" rx="68" ry="4" fill="#020617" fillOpacity="0.65" />
            <ellipse cx="519" cy="212" rx="40" ry="3.5" fill="#020617" fillOpacity="0.6" />
            <ellipse cx="847" cy="212" rx="48" ry="3.5" fill="#020617" fillOpacity="0.6" />

            <text x="14" y="205" fill="#cbd5e1" fontSize="9" fontFamily="monospace" fontWeight="700">
              PAD bs217h · SURFACE CEMENTING SPREAD
            </text>

            {/* Previous Casing Shoe Marker (when applicable) */}
            {params.prevShoeDepthM > 0 && params.prevShoeDepthM < params.shoeDepthM && (
              <>
                <line
                  x1={holeLeft - 18}
                  y1={wbTop + (params.prevShoeDepthM / params.shoeDepthM) * wbH}
                  x2={holeRight + 18}
                  y2={wbTop + (params.prevShoeDepthM / params.shoeDepthM) * wbH}
                  stroke="#64748b"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <text
                  x={holeLeft - 24}
                  y={wbTop + (params.prevShoeDepthM / params.shoeDepthM) * wbH + 3}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  Prev. Shoe {params.prevShoeDepthM.toFixed(0)} m
                </text>
              </>
            )}

            {/* === STATIC CONNECTING LINES === */}
            {/* Bulk silo -> Jet mixer */}
            <path d="M 118 118 L 160 118" stroke="#64748b" strokeWidth="6" />
            {/* Jet mixer -> Cement unit */}
            <path d="M 272 135 L 315 135" stroke="#475569" strokeWidth="7" />
            {/* Cement unit -> Manifold */}
            <path d="M 442 135 L 482 135" stroke="#475569" strokeWidth="7" />
            {/* Manifold -> Treating Line -> Cementing Head */}
            <path d="M 556 125 L 598 125 L 598 86 L 665 86 L 665 110" fill="none" stroke="#334155" strokeWidth="9" strokeLinejoin="round" />
            {/* Annulus Return Flowline */}
            <path d={`M ${holeRight} 204 L 845 204 L 845 148`} fill="none" stroke="#334155" strokeWidth="8" strokeLinejoin="round" />

            {/* === ANIMATED TREATING LINE FLOW === */}
            <path
              d="M 556 125 L 598 125 L 598 86 L 665 86 L 665 110"
              fill="none"
              stroke={activeLineColor}
              strokeWidth="4"
              strokeDasharray="9 8"
            >
              {animate && (
                <animate attributeName="stroke-dashoffset" from="34" to="0" dur={`${durSec}s`} repeatCount="indefinite" />
              )}
            </path>

            {/* === ANIMATED RETURN FLOWLINE === */}
            <path
              d={`M ${holeRight} 204 L 845 204 L 845 148`}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeDasharray="8 8"
              opacity={state.returnFlowM3Min > 0 ? 0.9 : 0.25}
            >
              {animate && state.returnFlowM3Min > 0 && (
                <animate attributeName="stroke-dashoffset" from="32" to="0" dur={`${durSec * 1.15}s`} repeatCount="indefinite" />
              )}
            </path>
            <g>
              <rect x="802" y="122" width="90" height="82" rx="4" fill="url(#att3-steel-v)" stroke="#38bdf8" strokeWidth="1.5" />
              <rect x="808" y="150" width="78" height="44" rx="2" fill="#042f2e" stroke="#14b8a6" strokeWidth="0.9" />
              <rect x="808" y="164" width="78" height="30" fill="url(#att3-teal-mud)" />
              <line x1="802" y1="115" x2="892" y2="115" stroke="#facc15" strokeWidth="1.2" />
              <line x1="810" y1="115" x2="810" y2="122" stroke="#facc15" strokeWidth="1" />
              <line x1="884" y1="115" x2="884" y2="122" stroke="#facc15" strokeWidth="1" />
              <text x="847" y="138" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="700">Returns Pit</text>
              <text x="847" y="182" textAnchor="middle" fill="#ecfeff" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                {state.returnFlowM3Min.toFixed(2)} m³/m
              </text>
            </g>

            {/* === 1. INDUSTRIAL BULK CEMENT SILO (CLASS G) === */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('bulk-silo')}>
              {/* Structural support legs */}
              <line x1="40" y1="158" x2="34" y2="210" stroke="#64748b" strokeWidth="3.5" />
              <line x1="108" y1="158" x2="114" y2="210" stroke="#64748b" strokeWidth="3.5" />
              <line x1="37" y1="186" x2="111" y2="186" stroke="#475569" strokeWidth="1.6" />
              {/* Cylindrical silo dome & body */}
              <ellipse cx="74" cy="54" rx="44" ry="12" fill="#94a3b8" stroke={strokeFor('bulk-silo', '#cbd5e1')} strokeWidth="1.4" />
              <rect x="30" y="54" width="88" height="90" fill="url(#att3-steel-h)" stroke={strokeFor('bulk-silo', '#94a3b8')} strokeWidth={swFor('bulk-silo')} />
              <path d="M 30 144 L 62 178 L 86 178 L 118 144 Z" fill="url(#att3-steel-v)" stroke={strokeFor('bulk-silo', '#94a3b8')} strokeWidth={swFor('bulk-silo')} />
              {/* Dry cement level cutaway strip */}
              <rect x="100" y="72" width="10" height="58" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="0.7" />
              <rect x="101" y="88" width="8" height="41" rx="1" fill="#e2e8f0" />
              <rect x="36" y="72" width="60" height="62" rx="4" fill="#0f172a" fillOpacity="0.72" />
              <text x="66" y="89" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">Bulk Silo</text>
              <text x="66" y="104" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">API Class G</text>
              <text x="66" y="118" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontWeight="700" fontFamily="monospace">{vols.estimatedCementTonnes.toFixed(1)} t</text>
              <text x="66" y="130" textAnchor="middle" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">{vols.estimatedTotalSacks} sks</text>
            </g>

            {/* === 2. JET MIXER SKID & SLURRY TUB === */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('jet-mixer')}>
              <rect x="158" y="198" width="116" height="12" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
              <rect x="160" y="96" width="112" height="102" rx="5" fill="url(#att3-steel-v)" stroke={strokeFor('jet-mixer', '#f59e0b')} strokeWidth={swFor('jet-mixer')} />
              {/* Cutaway Slurry Mixing Tub */}
              <rect x="168" y="140" width="96" height="48" rx="3" fill="#090f1d" stroke="#f59e0b" strokeWidth="1.2" />
              <rect x="169" y="152" width="94" height="35" rx="2" fill="url(#att3-gold-slurry)" />
              {/* Agitator shaft */}
              <line x1="216" y1="90" x2="216" y2="178" stroke="#cbd5e1" strokeWidth="2.5" />
              <rect x="205" y="84" width="22" height="12" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="0.9" />
              <text x="216" y="114" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">Jet Mixer</text>
              <text x="216" y="128" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace">
                L {params.leadDensityGcm3.toFixed(2)} / T {params.tailDensityGcm3.toFixed(2)}
              </text>
              <text x="216" y="172" textAnchor="middle" fill="#0f172a" fontSize="8.5" fontWeight="700" fontFamily="monospace">Mixing Tub</text>
            </g>

            {/* === 3. HIGH-PRESSURE CEMENTING PUMPER UNIT === */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('cement-unit')}>
              {/* Heavy skid base + tires */}
              <rect x="312" y="186" width="134" height="14" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
              {[330, 354, 426].map((wx) => (
                <g key={wx}>
                  <circle cx={wx} cy="202" r="9" fill="#0f172a" stroke="#64748b" strokeWidth="2.4" />
                  <circle cx={wx} cy="202" r="3.5" fill="#94a3b8" />
                </g>
              ))}
              {/* Displacement Tank + Engine Cowling */}
              <rect x="315" y="102" width="102" height="84" rx="6" fill="url(#att3-steel-v)" stroke={strokeFor('cement-unit', '#10b981')} strokeWidth={swFor('cement-unit')} />
              {/* Forward Cab */}
              <path d="M 417 122 L 439 122 L 446 150 L 446 186 L 417 186 Z" fill="#059669" stroke="#a7f3d0" strokeWidth="1" />
              <polygon points="424,128 436,128 442,149 424,149" fill="#0f172a" />
              {/* Rotating Triplex Pump Flywheel */}
              <circle cx="348" cy="146" r="18" fill="#090f1d" stroke="#10b981" strokeWidth="2.4" />
              <circle cx="348" cy="146" r="6" fill="#059669" />
              <line x1="348" y1="129" x2="348" y2="163" stroke="#34d399" strokeWidth="2.2">
                {animate && (
                  <animateTransform attributeName="transform" type="rotate" from="0 348 146" to="360 348 146" dur={`${Math.max(0.45, durSec * 0.6)}s`} repeatCount="indefinite" />
                )}
              </line>
              <text x="390" y="128" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">Cement</text>
              <text x="390" y="141" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">Pumper</text>
              <text x="390" y="160" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="700" fontFamily="monospace">
                {state.pumpRateM3Min.toFixed(2)} m³/m
              </text>
            </g>

            {/* === 4. HIGH-PRESSURE MANIFOLD & VALVES === */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('manifold')}>
              <rect x="486" y="196" width="66" height="14" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <rect x="482" y="112" width="74" height="84" rx="5" fill="url(#att3-steel-v)" stroke={strokeFor('manifold', '#38bdf8')} strokeWidth={swFor('manifold')} />
              <line x1="490" y1="142" x2="548" y2="142" stroke="#cbd5e1" strokeWidth="3.5" />
              <circle cx="504" cy="142" r="7" fill={animate ? '#10b981' : '#475569'} stroke="#e2e8f0" strokeWidth="1.2" />
              <circle cx="534" cy="142" r="7" fill={state.plugBumped ? '#f59e0b' : '#334155'} stroke="#e2e8f0" strokeWidth="1.2" />
              <text x="519" y="128" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">Manifold</text>
              <text x="519" y="172" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">HP Valves</text>
            </g>

            {/* Treating line hitbox label */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('treat-lines')}>
              <text x="598" y="74" textAnchor="middle" fill={isSel('treat-lines') ? '#fbbf24' : '#e2e8f0'} fontSize="8.8" fontWeight="700" fontFamily="monospace">
                HP Treating Line ({state.surfacePressureMpa.toFixed(1)} MPa)
              </text>
            </g>

            {/* === 6. METALLIC 3D-SHADED CEMENTING HEAD (WITH PLUGS) === */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('cement-head')}>
              <rect x={wellCx - 30} y="102" width="60" height="8" rx="2" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />
              <rect
                x={wellCx - 24}
                y="110"
                width="48"
                height="94"
                rx="4"
                fill="url(#att3-steel-h)"
                stroke={strokeFor('cement-head', '#cbd5e1')}
                strokeWidth={swFor('cement-head')}
              />
              {/* Side Manifold Valves */}
              <rect x={wellCx + 24} y="124" width="12" height="7" rx="1" fill="#ef4444" stroke="#0f172a" strokeWidth="0.7" />
              <rect x={wellCx + 24} y="156" width="12" height="7" rx="1" fill="#10b981" stroke="#0f172a" strokeWidth="0.7" />
              {state.topPlugFrac === null && profile.methodCategory !== 'inner-string' && (
                <rect x={wellCx - 11} y="123" width="22" height="11" rx="2" fill="#f97316" stroke="#fff7ed" strokeWidth="0.8" />
              )}
              {state.bottomPlugFrac === null && profile.methodCategory !== 'inner-string' && (
                <rect x={wellCx - 11} y="155" width="22" height="11" rx="2" fill="#facc15" stroke="#fefce8" strokeWidth="0.8" />
              )}
              <text x={wellCx + 42} y="142" fill="#ffffff" fontSize="10" fontWeight="700">
                Cementing Head
              </text>
              <text x={wellCx + 42} y="156" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
                {profile.methodCategory === 'inner-string' ? 'Inner Stinger' : state.plugBumped ? 'Plugs Released' : 'Pin-Release Ready'}
              </text>
            </g>

            {/* === WELLBORE ANNULUS BACKGROUND & LIVE FLUID SEGMENTS === */}
            <rect x={holeLeft} y={wbTop} width={holeRight - holeLeft} height={wbH} fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
            {state.annulusSegments.map((seg, i) => {
              const y = wbTop + seg.topFrac * wbH;
              const h = Math.max(0.5, (seg.botFrac - seg.topFrac) * wbH);
              return (
                <g key={`ann-${i}`}>
                  <rect x={holeLeft + 1} y={y} width={annGap - 1} height={h} fill={seg.color} opacity="0.82" />
                  <rect x={casRight} y={y} width={annGap - 1} height={h} fill={seg.color} opacity="0.82" />
                </g>
              );
            })}

            {/* === CASING INTERIOR & LIVE FLUID SEGMENTS === */}
            <rect x={casLeft} y={wbTop} width={casingW} height={wbH} fill="#0b1220" stroke="#e2e8f0" strokeWidth="2.5" />
            {state.casingSegments.map((seg, i) => {
              const y = wbTop + seg.topFrac * wbH;
              const h = Math.max(0.5, (seg.botFrac - seg.topFrac) * wbH);
              return (
                <rect key={`cas-${i}`} x={casLeft + 2} y={y} width={casingW - 4} height={h} fill={seg.color} opacity="0.88" />
              );
            })}

            {/* Centralizers (Clickable) */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('casing-centralizers')}>
              {[0.22, 0.45, 0.68, 0.85].map((f) => {
                const y = wbTop + f * wbH;
                return (
                  <g key={`cent-${f}`}>
                    <path d={`M ${casLeft} ${y - 8} L ${holeLeft + 2} ${y} L ${casLeft} ${y + 8}`} fill="none" stroke={strokeFor('casing-centralizers', '#94a3b8')} strokeWidth="2.5" />
                    <path d={`M ${casRight} ${y - 8} L ${holeRight - 2} ${y} L ${casRight} ${y + 8}`} fill="none" stroke={strokeFor('casing-centralizers', '#94a3b8')} strokeWidth="2.5" />
                  </g>
                );
              })}
            </g>

            {/* Optional DV Stage Collar (9-5/8") or Liner Hanger (7") */}
            {(profile.hasDvCollar || profile.isLiner) && (
              <g className="cursor-pointer" onClick={() => setSelectedEq('stage-hanger')}>
                <rect
                  x={casLeft - 6}
                  y={wbTop + 0.36 * wbH}
                  width={casingW + 12}
                  height="14"
                  rx="2"
                  fill="#0ea5e9"
                  opacity="0.85"
                  stroke={strokeFor('stage-hanger', '#e0f2fe')}
                  strokeWidth={swFor('stage-hanger')}
                />
                <text
                  x={holeLeft - 10}
                  y={wbTop + 0.36 * wbH + 10}
                  textAnchor="end"
                  fill="#7dd3fc"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {profile.isLiner ? `Liner Hanger @ ${profile.linerTopM} m` : `DV Collar @ ${profile.dvDepthM} m`}
                </text>
              </g>
            )}

            {/* Traveling Bottom Plug */}
            {state.bottomPlugFrac !== null && (
              <g className="cursor-pointer" onClick={() => setSelectedEq('bottom-plug')}>
                <rect
                  x={casLeft + 3}
                  y={wbTop + state.bottomPlugFrac * (collarY - wbTop - 10)}
                  width={casingW - 6}
                  height="10"
                  rx="2"
                  fill="#facc15"
                  stroke={strokeFor('bottom-plug', '#713f12')}
                  strokeWidth={swFor('bottom-plug')}
                />
              </g>
            )}

            {/* Traveling Top Plug */}
            {state.topPlugFrac !== null && (
              <g className="cursor-pointer" onClick={() => setSelectedEq('top-plug')}>
                <rect
                  x={casLeft + 3}
                  y={wbTop + state.topPlugFrac * (collarY - wbTop - 10) - 2}
                  width={casingW - 6}
                  height="11"
                  rx="2"
                  fill="#f97316"
                  stroke={strokeFor('top-plug', '#7c2d12')}
                  strokeWidth={swFor('top-plug')}
                />
              </g>
            )}

            {/* Float Collar / Landing Collar */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('float-collar')}>
              <rect x={casLeft} y={collarY} width={casingW} height="8" fill="#1e293b" stroke={strokeFor('float-collar', '#38bdf8')} strokeWidth={swFor('float-collar')} />
              <text x={holeRight + 10} y={collarY + 7} fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                Float/Landing Collar ({(params.shoeDepthM - params.shoeTrackLenM).toFixed(1)} m)
              </text>
            </g>

            {/* Float Shoe */}
            <g className="cursor-pointer" onClick={() => setSelectedEq('float-shoe')}>
              <path
                d={`M ${casLeft - 2} ${wbBot - 4} L ${casRight + 2} ${wbBot - 4} L ${wellCx + 10} ${wbBot + 14} L ${wellCx - 10} ${wbBot + 14} Z`}
                fill="#475569"
                stroke={strokeFor('float-shoe', '#e2e8f0')}
                strokeWidth={swFor('float-shoe')}
              />
              <text x={holeRight + 10} y={wbBot + 6} fill="#ffffff" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                Float Shoe ({params.shoeDepthM.toFixed(1)} m)
              </text>
            </g>

            {/* Direction hints */}
            <text x={wellCx} y={wbTop + 18} textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
              ▼ Down
            </text>
            <text x={holeRight + 10} y={wbTop + 26} fill="#7dd3fc" fontSize="9" fontFamily="monospace">
              ▲ Annulus Return
            </text>
          </svg>
        </div>

        {/* Selectable Equipment Inspector */}
        <div className="xl:col-span-4 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-mono-tech text-cyan-400">
                  {eqInfo.category.toUpperCase()}
                </div>
                <h4 className="text-sm font-bold text-white mt-0.5">{eqInfo.name}</h4>
              </div>
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Purpose</div>
                <p className="text-slate-200 leading-relaxed">{eqInfo.purpose}</p>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Operating Principle</div>
                <p className="text-slate-200 leading-relaxed">{eqInfo.operatingPrinciple}</p>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Live Simulation Link</div>
                <p className="text-cyan-200 leading-relaxed">{eqInfo.simConnection}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] font-semibold text-slate-300 mb-2">
              All 12 Cementing Equipment Components
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ATT3_EQUIPMENT_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedEq(item.id)}
                  className={`px-2 py-1.5 rounded-md text-left text-[11px] font-medium border truncate cursor-pointer transition ${
                    selectedEq === item.id
                      ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {item.name.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
