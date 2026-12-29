import { FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import {
  M9_CASING_RECORDS,
  M9_DRILL_SIZES,
  M9_DRILLING_TORQUE_ROWS,
  M9_HYDRAULIC_RECORDS,
} from '../../data/bucs151hModule09Data';
import type {
  M9AnimState,
  M9CasingId,
  M9DrillSizeId,
  M9HydraulicColId,
  M9OperationName,
  M9SimMode,
} from '../../types/module09';
import { M9TagBadge } from './M9TagBadge';
import { OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface M9AnimatedLoop2DProps {
  mode: M9SimMode;
  onSelectMode: (m: M9SimMode) => void;
  hydraulicId: M9HydraulicColId;
  drillSizeId: M9DrillSizeId;
  drillOp: M9OperationName;
  casingId: M9CasingId;
  anim: M9AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

const SPEEDS = [
  { label: 'Slow', value: 0.45 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

export function M9AnimatedLoop2D({
  mode,
  onSelectMode,
  hydraulicId,
  drillSizeId,
  drillOp,
  casingId,
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M9AnimatedLoop2DProps) {
  const hyd =
    M9_HYDRAULIC_RECORDS.find((r) => r.id === hydraulicId) ?? M9_HYDRAULIC_RECORDS[0];
  const drillSize =
    M9_DRILL_SIZES.find((s) => s.id === drillSizeId) ?? M9_DRILL_SIZES[0];
  const drillRow =
    M9_DRILLING_TORQUE_ROWS.find((r) => r.operation === drillOp) ??
    M9_DRILLING_TORQUE_ROWS[2];
  const drillVal = drillRow.values[drillSizeId];
  const cas =
    M9_CASING_RECORDS.find((c) => c.id === casingId) ?? M9_CASING_RECORDS[0];

  const t = reducedMotion ? 0 : anim.timeSec;

  // Dynamic visual speed scaled proportionally to real source values (strictly conceptual visual cue)
  const jetFactor = mode === 'hydraulic' ? hyd.jettingVelocityMs / 35 : 1;
  const downOffset = -(t * 58 * jetFactor);
  const upOffset = t * 40 * (mode === 'hydraulic' ? Math.max(0.5, hyd.minAnnulusVelocityMs) : 0.7);
  const isRotating =
    mode === 'hydraulic' ||
    (mode === 'drilling' && (drillVal.torqueNm ?? 0) > 0) ||
    (mode === 'casing' && cas.torqueNm !== null);
  const rotPhase = isRotating ? (t * 1.45) % 1 : 0;
  const pipeShiftY =
    mode === 'drilling'
      ? drillOp === 'POOH'
        ? -Math.sin(t * 1.3) * 14 - 4
        : drillOp === 'RIH'
          ? Math.sin(t * 1.3) * 14 + 4
          : Math.sin(t * 2.2) * 3
      : mode === 'casing'
        ? Math.sin(t * 1.1) * 14
        : 0;
  const agitatorPulse =
    mode === 'drilling' && drillSizeId === '6'
      ? Math.sin(t * 18) * 1.8
      : 0;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Header + Mode Switcher + Playback Bar */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Interactive 2D Engineering Visualizer — Section 9
              </h3>
              <M9TagBadge category="CONCEPTUAL VISUALIZATION" compact />
              <M9TagBadge category="PLANNED CALCULATION" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              Visual motion driven strictly by the selected BUCS-151H Table 9-1, 9-2, or 9-3 planned record (not live telemetry).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {[
              { id: 'hydraulic' as const, label: 'Table 9-1 · Hydraulics' },
              { id: 'drilling' as const, label: 'Table 9-2 · Drilling' },
              { id: 'casing' as const, label: 'Table 9-3 · Casings' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectMode(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold transition cursor-pointer whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playback Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {anim.running ? (
              <button
                type="button"
                onClick={onPause}
                className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlayResume}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>{anim.timeSec > 0.05 ? 'Resume' : 'Play'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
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
                  className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${
                    Math.abs(anim.speed - opt.value) < 0.05
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[10px] font-mono-tech text-slate-400">
            {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ANIMATING' : 'PAUSED'} · t={anim.timeSec.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Main SVG Stage + Source Value Readout Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-[#090d16] p-3 border-b lg:border-b-0 lg:border-r border-slate-800 flex items-center justify-center">
          <svg
            viewBox="0 0 460 390"
            className="w-full max-w-[520px] h-auto rounded-xl border border-slate-800"
            role="img"
            aria-label={`Animated 2D engineering schematic for ${mode}`}
          >
            <OilfieldSvgDefs prefix="m9" />
            <defs>
              <linearGradient id="m9PipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="25%" stopColor="#94a3b8" />
                <stop offset="48%" stopColor="#f8fafc" />
                <stop offset="76%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="m9GoldBit" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="45%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
              <linearGradient id="m9CasingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0c4a6e" />
                <stop offset="26%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#e0f2fe" />
                <stop offset="78%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#082f49" />
              </linearGradient>
              <clipPath id="m9PipeClip">
                <rect x="206" y="34" width="48" height="270" />
              </clipPath>
            </defs>

            {/* Layered Earthy Geological Strata with Lithology Patterns */}
            {[
              { col: '#6e5239', pat: 'sand' },
              { col: '#4a3c31', pat: 'shale' },
              { col: '#8a6b48', pat: 'limestone' },
              { col: '#3c342d', pat: 'anhydrite' },
              { col: '#7a5c3c', pat: 'sand' },
              { col: '#57493d', pat: 'shale' },
              { col: '#6b6256', pat: 'limestone' },
              { col: '#4e3e2f', pat: 'shale' },
              { col: '#8d6e4c', pat: 'grainstone' },
              { col: '#3b3229', pat: 'anhydrite' },
              { col: '#634e3a', pat: 'sand' },
              { col: '#41352c', pat: 'shale' },
            ].map((band, i) => (
              <g key={i}>
                <path
                  d={`M0 ${i * 33} L460 ${i * 33 + (i % 2 === 0 ? 2 : -2)} L460 ${i * 33 + 34} L0 ${i * 33 + 34} Z`}
                  fill={band.col}
                />
                <path
                  d={`M0 ${i * 33} L460 ${i * 33 + (i % 2 === 0 ? 2 : -2)} L460 ${i * 33 + 34} L0 ${i * 33 + 34} Z`}
                  fill={`url(#m9-${band.pat})`}
                  opacity="0.72"
                />
                <line x1="0" y1={i * 33} x2="460" y2={i * 33 + (i % 2 === 0 ? 2 : -2)} stroke="#0f172a" strokeOpacity="0.5" strokeWidth="1" />
              </g>
            ))}

            {/* Surface Rig Floor / Rotary Bushing & BOP Cap */}
            <rect x="0" y="0" width="460" height="24" fill="url(#m9-sky)" />
            <rect x="0" y="20" width="460" height="5" fill="url(#m9-pad)" />
            <rect x="132" y="14" width="196" height="10" rx="2" fill="url(#m9-amber-metal)" stroke="#78350f" strokeWidth="0.9" />
            <rect x="148" y="22" width="164" height="7" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />

            {/* Open Wellbore */}
            <rect x="142" y="28" width="176" height="322" fill="#081222" stroke="#c29b70" strokeWidth="4.5" rx="6" />
            <rect x="145" y="31" width="170" height="316" fill="url(#m9-cyan-fluid)" fillOpacity="0.14" rx="4" />
            <rect x="118" y="346" width="224" height="34" rx="4" fill="#2c2219" stroke="#d4b48c" strokeWidth="1.5" />

            {/* Annular Return Streamlines */}
            <line x1="162" y1="336" x2="162" y2="32" stroke="#22d3ee" strokeWidth="2.6" strokeDasharray="10 10" strokeDashoffset={upOffset} opacity="0.72" />
            <line x1="298" y1="336" x2="298" y2="32" stroke="#22d3ee" strokeWidth="2.6" strokeDasharray="10 10" strokeDashoffset={upOffset} opacity="0.72" />

            {/* Animated Cuttings in Annulus */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const p = ((t * 0.22 * (mode === 'hydraulic' ? Math.max(0.6, hyd.minAnnulusVelocityMs) : 0.7)) + idx * 0.17) % 1;
              const isL = idx % 2 === 0;
              return (
                <circle
                  key={idx}
                  cx={isL ? 156 + ((idx * 13) % 24) : 284 + ((idx * 13) % 24)}
                  cy={332 - p * 290}
                  r={2.2 + (idx % 2) * 0.9}
                  fill="#d6b48c"
                  opacity={1 - p * 0.45}
                />
              );
            })}

            {/* Moving String / Casing Group */}
            <g transform={`translate(0 ${pipeShiftY + agitatorPulse})`}>
              {mode === 'casing' ? (
                <g>
                  {/* Large Casing / Liner Body */}
                  <rect x="186" y="24" width="88" height="296" fill="url(#m9CasingGrad)" stroke="#bae6fd" strokeWidth="1.4" />
                  {/* Casing collars */}
                  {[78, 152, 226, 294].map((cy) => (
                    <rect key={cy} x="181" y={cy} width="98" height="10" rx="1.5" fill="url(#m9PipeGrad)" stroke="#334155" strokeWidth="0.9" />
                  ))}
                  {/* Guide shoe */}
                  <path d="M186 320 L274 320 L262 338 L198 338 Z" fill="url(#m9GoldBit)" stroke="#fde68a" strokeWidth="1.2" />
                  <text x="230" y="190" textAnchor="middle" fill="#082f49" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {cas.casingOdInch}
                  </text>
                </g>
              ) : (
                <g>
                  {/* Drill String */}
                  <rect x="206" y="24" width="48" height="280" fill="url(#m9PipeGrad)" stroke="#64748b" strokeWidth="1.2" />
                  <g clipPath="url(#m9PipeClip)">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const ph = (rotPhase + i / 6) % 1;
                      const sx = 206 + ph * 48;
                      return (
                        <line
                          key={i}
                          x1={sx}
                          y1="34"
                          x2={Math.min(254, sx + 12)}
                          y2="304"
                          stroke={isRotating ? '#f59e0b' : '#475569'}
                          strokeWidth="2.2"
                          opacity={isRotating ? 0.25 + Math.sin(ph * Math.PI) * 0.72 : 0.2}
                        />
                      );
                    })}
                  </g>
                  {/* Internal downward mud flow */}
                  <line x1="230" y1="30" x2="230" y2="304" stroke="#38bdf8" strokeWidth="3.2" strokeDasharray="9 9" strokeDashoffset={downOffset} />
                  {/* Nozzle Jets at Bit */}
                  <line x1="214" y1="322" x2="154" y2="344" stroke="#38bdf8" strokeWidth="3.4" strokeDasharray="7 6" strokeDashoffset={downOffset} />
                  <line x1="246" y1="322" x2="306" y2="344" stroke="#38bdf8" strokeWidth="3.4" strokeDasharray="7 6" strokeDashoffset={downOffset} />
                  {/* Gold Bit */}
                  <path d="M196 304 L264 304 L270 326 L254 342 L206 342 L190 326 Z" fill="url(#m9GoldBit)" stroke="#fde68a" strokeWidth="1.4" />
                </g>
              )}

              {/* Rotary Arc if rotating */}
              {isRotating && (
                <g>
                  <path d="M174 68 A 56 14 0 1 0 286 68" fill="none" stroke="#f59e0b" strokeWidth="2.6" strokeDasharray="7 5" strokeDashoffset={-(t * 30)} />
                  <polygon points="286,68 278,60 280,75" fill="#f59e0b" />
                </g>
              )}
            </g>

            {/* Bottom label */}
            <text x="230" y="366" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              {mode === 'hydraulic'
                ? `${hyd.holeSizeLabel} · Nozzles ${hyd.nozzleDisplay} · ${hyd.jettingVelocityMs.toFixed(2)} m/s`
                : mode === 'drilling'
                  ? `${drillSize.label} · ${drillOp} @ ${drillSize.depthM} m`
                  : `${cas.casingOdInch} · Depth ${cas.runningDepthM} m`}
            </text>
          </svg>
        </div>

        {/* Right Side Planned Values Summary Card */}
        <div className="lg:col-span-5 p-4 bg-slate-900 flex flex-col gap-3">
          {mode === 'hydraulic' && (
            <>
              <div className="text-sm font-extrabold text-cyan-300">
                Table 9-1 Selected Record — {hyd.shortLabel}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['MW', `${hyd.mwGcm3.toFixed(2)} g/cm³`],
                  ['ECD on Bottom', `${hyd.ecdOnBottomGcm3.toFixed(2)} g/cm³`],
                  ['Flow Rate', `${hyd.flowRateLmin} L/min`],
                  ['RPM', hyd.rpmDisplay],
                  ['Nozzle (1/32")', hyd.nozzleDisplay],
                  ['SPP', `${hyd.sppPsi} psi`],
                  ['Nozzle Loss', `${hyd.nozzleLossPsi} psi`],
                  ['Bit Power', `${hyd.bitHydraulicPowerHhp} HHP`],
                  ['Jet Velocity', `${hyd.jettingVelocityMs.toFixed(2)} m/s`],
                  ['Jet Impact', `${hyd.jetImpactForceLb.toFixed(1)} lb`],
                  ['Min Ann. Vel.', `${hyd.minAnnulusVelocityMs.toFixed(2)} m/s`],
                ].map(([k, v]) => (
                  <div key={k} className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2">
                    <div className="text-[10px] text-slate-400">{k}</div>
                    <div className="font-mono-tech font-bold text-white tabular-nums">{v}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {mode === 'drilling' && (
            <>
              <div className="text-sm font-extrabold text-amber-300">
                Table 9-2 Selected Record — {drillSize.label} · {drillOp}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-slate-400">Section Depth</div>
                  <div className="font-mono-tech font-bold text-white tabular-nums">{drillSize.depthM} m</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-slate-400">Operation</div>
                  <div className="font-bold text-white">{drillOp}</div>
                </div>
                <div className="bg-slate-950 border border-cyan-500/35 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-cyan-300">Planned WOH</div>
                  <div className="text-base font-mono-tech font-bold text-white tabular-nums">
                    {drillVal.wohKn.toFixed(1)} kN
                  </div>
                </div>
                <div className="bg-slate-950 border border-amber-500/35 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-amber-300">Planned Torque</div>
                  <div className="text-base font-mono-tech font-bold text-white tabular-nums">
                    {drillVal.torqueNm === null ? '—' : `${drillVal.torqueNm.toFixed(1)} N·m`}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-300 bg-slate-950 border border-slate-800 rounded-lg p-3 leading-relaxed">
                {drillSizeId === '6'
                  ? '6" hole visual includes subtle axial jitter representing the source program recommendation for an Agitator (Hydraulic Vibration Tool) to reduce friction.'
                  : 'Helical stripes rotate when planned torque > 0. Vertical oscillation depicts POOH/RIH axial travel conceptually.'}
              </div>
            </>
          )}

          {mode === 'casing' && (
            <>
              <div className="text-sm font-extrabold text-sky-300">
                Table 9-3 Selected Record — {cas.casingOdInch}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-slate-400">Unit Weight</div>
                  <div className="font-mono-tech font-bold text-white">{cas.unitWeightPpf} PPF</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-slate-400">Running Depth</div>
                  <div className="font-mono-tech font-bold text-white">{cas.runningDepthM} m</div>
                </div>
                <div className="bg-slate-950 border border-rose-500/35 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-rose-300">Tripping Out</div>
                  <div className="text-base font-mono-tech font-bold text-white tabular-nums">
                    {cas.trippingOutWeightKn.toFixed(1)} kN
                  </div>
                </div>
                <div className="bg-slate-950 border border-emerald-500/35 rounded-lg px-3 py-2.5">
                  <div className="text-[10px] text-emerald-300">Running In</div>
                  <div className="text-base font-mono-tech font-bold text-white tabular-nums">
                    {cas.runningInWeightKn.toFixed(1)} kN
                  </div>
                </div>
              </div>
              <div className="bg-slate-950 border border-amber-500/35 rounded-lg px-3 py-2.5 text-xs">
                <span className="text-slate-400">Torque: </span>
                <span className="font-mono-tech font-bold text-amber-300">
                  {cas.torqueNm !== null ? `${cas.torqueNm.toFixed(1)} N·m (Rotary Hanger)` : '— (Not listed)'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
