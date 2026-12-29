import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Settings2 } from 'lucide-react';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type { ArtificialLiftType, CompletionType } from '../../types/module18';

interface CompletionAndSchematic2DProps {
  timeSec: number;
  selectedMonth?: number;
  compact?: boolean;
}

interface HardwareCallout {
  id: string;
  label: string;
  spec: string;
  role: string;
  source: string;
}

export const CompletionAndSchematic2D: React.FC<CompletionAndSchematic2DProps> = ({
  timeSec,
  selectedMonth = 0,
  compact = false,
}) => {
  const { params, results, updateParam } = useWellLifecycle();
  const [selectedId, setSelectedId] = useState<string>('tubing');

  const activePoint =
    results.forecast[Math.min(results.forecast.length - 1, Math.max(0, selectedMonth))] ??
    results.forecast[0];

  const isFlowing = activePoint ? activePoint.qLiquidStbd > 0 : results.operatingPoint.flows;
  const qOil = activePoint ? activePoint.qOilStbd : results.operatingPoint.qOilStbd;
  const qWater = activePoint ? activePoint.qWaterStbd : results.operatingPoint.qWaterStbd;
  const qGas = activePoint ? activePoint.qGasMmscfd : results.operatingPoint.qGasMmscfd;
  const wcPct = activePoint ? activePoint.waterCutPct : params.initialWaterCutPct;
  const pRes = activePoint ? activePoint.resPressurePsig : params.currentPressurePsig;

  // Animation dash speed scaled to liquid rate (gentle and clear)
  const flowSpeed = isFlowing ? 16 + Math.min(48, (qOil + qWater) / 140) : 0;
  const oilDash = -(timeSec * flowSpeed);

  const hwList: HardwareCallout[] = useMemo(
    () => [
      {
        id: 'xmas',
        label: 'Surface X-mas Tree & Choke',
        spec: `WHP ${params.wellheadPressurePsig} psig · Choke ${params.chokeSize64th}/64"`,
        role: 'Controls surface flowrate and isolates wellhead during shut-in or maintenance.',
        source: 'ILLUSTRATIVE — deferred outside BUCS-151H drilling program',
      },
      {
        id: 'tubing',
        label: 'Production Tubing String',
        spec: `${params.tubingOdIn}" OD / ${params.tubingIdIn}" ID`,
        role: 'Primary vertical/build conduit carrying multiphase hydrocarbons from packer to surface.',
        source: 'USER-ENTERED / ILLUSTRATIVE',
      },
      {
        id: 'lift',
        label:
          params.artificialLift === 'esp'
            ? 'Electric Submersible Pump (ESP)'
            : params.artificialLift === 'gas-lift'
              ? 'Gas-Lift Injection Valve'
              : 'Natural Flow (No Artificial Lift)',
        spec:
          params.artificialLift === 'esp'
            ? `+${params.espBoostPsi} psi boost`
            : params.artificialLift === 'gas-lift'
              ? `Mandrel @ ${params.gasLiftDepthMdM} m MD`
              : `Reservoir drive P_res = ${pRes} psig`,
        role:
          params.artificialLift === 'esp'
            ? 'Adds mechanical discharge head to overcome hydrostatic column & rising water cut.'
            : params.artificialLift === 'gas-lift'
              ? 'Injects high-pressure gas into tubing to lighten fluid gradient.'
              : 'Relies on Buzurgan Mishrif edge-water & reservoir pressure to reach surface.',
        source: 'ILLUSTRATIVE MODEL OPTION',
      },
      {
        id: 'packer',
        label: 'Production Packer',
        spec: `Set @ ${params.packerDepthMdM} m MD inside 7" Liner (ID ${params.liner7IdIn}")`,
        role: 'Isolates tubing–casing annulus so produced fluid & pressure stay inside tubing.',
        source: 'USER-ENTERED (7" liner ID from BUCS-151H Sec. 5)',
      },
      {
        id: 'lateral',
        label:
          params.completionType === 'open-hole'
            ? 'Open-Hole Barefoot Lateral'
            : params.completionType === 'slotted-liner'
              ? 'Slotted Liner Completion'
              : 'Standalone Sand-Control Screen',
        spec: `${params.finalHoleDiameterIn}" hole · L = ${params.lateralLengthM.toFixed(1)} m in Mishrif MB21`,
        role: 'Provides inflow area across the horizontal grainstone reservoir pay zone.',
        source: 'Hole/L from BUCS-151H; completion type ILLUSTRATIVE',
      },
      {
        id: 'casings',
        label: 'Cemented Casing Envelope',
        spec: '20" @120m · 13-3/8" @2178m · 9-5/8" @2826m · 7" Liner @4201m',
        role: 'Permanent structural steel and cement barriers isolating shallower formations.',
        source: 'BUCS-151H SOURCE DATA (Sec. 5 & 11)',
      },
    ],
    [params, pRes]
  );

  const activeCallout = hwList.find((h) => h.id === selectedId) ?? hwList[1];

  // Dynamic OWC line Y coordinate based on standoff (visual clamp keeping legibility)
  const owcOffsetPx = Math.max(18, Math.min(72, results.owcStandoffM * 0.72));
  const lateralY = 398;
  const owcY = lateralY + owcOffsetPx;

  return (
    <div className={`grid grid-cols-1 ${compact ? '' : 'xl:grid-cols-12'} gap-4 items-start`}>
      {/* Main 2D Completion & Production SVG */}
      <div
        className={`${compact ? '' : 'xl:col-span-8'} rounded-xl border border-slate-800 bg-slate-950/90 overflow-hidden`}
      >
        {/* Toolbar */}
        <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="font-bold text-white">
              BUCS-151H 2D Completion &amp; Production Wellbore
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[10.5px]">
            <span className="text-amber-300">Oil {qOil.toLocaleString()} STB/d</span>
            <span className="text-cyan-300">Water {qWater.toLocaleString()} BWPD</span>
            <span className="text-yellow-200">Gas {qGas.toFixed(2)} MMscf/d</span>
            <span className="px-2 py-0.5 rounded border border-amber-500/35 bg-amber-500/15 text-amber-200 text-[9.5px]">
              Month {selectedMonth} · MODEL
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 880 515"
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive 2D BUCS-151H completion and multiphase production wellbore diagram"
        >
          <defs>
            <linearGradient id="c18-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="c18-pay" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#78350f" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#b45309" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="c18-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.72" />
            </linearGradient>
            <marker id="c18-arr-oil" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
            </marker>
          </defs>

          {/* Sky / Surface Zone */}
          <rect x="0" y="0" width="880" height="96" fill="url(#c18-sky)" />

          {/* Formation Strata Background */}
          <rect x="0" y="96" width="880" height="419" fill="#1c1917" />
          {/* Upper Fars */}
          <rect x="0" y="96" width="880" height="72" fill="#3b3124" opacity="0.55" />
          <text x="16" y="138" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">Upper Fars (0 – 2,097.7 m)</text>
          {/* Lower Fars evaporites */}
          <rect x="0" y="168" width="880" height="84" fill="#312e47" opacity="0.65" />
          <text x="16" y="212" fill="#c4b5fd" fontSize="9.5" fontFamily="monospace">Lower Fars MB5–MB1 (Evaporites)</text>
          {/* Jeribe / Kirkuk / Jaddala / Cretaceous */}
          <rect x="0" y="252" width="880" height="106" fill="#1e293b" opacity="0.82" />
          <text x="16" y="308" fill="#93c5fd" fontSize="9.5" fontFamily="monospace">Jeribe / Kirkuk / Shiranish / Khasib</text>
          {/* Mishrif Reservoir MB21 Pay Zone */}
          <rect x="0" y="358" width="880" height={owcY - 358} fill="url(#c18-pay)" />
          <text x="16" y="382" fill="#fde68a" fontSize="10" fontWeight="700" fontFamily="monospace">
            Mishrif MB21 Grainstone (Pay)
          </text>
          <text x="16" y="396" fill="#fcd34d" fontSize="9" fontFamily="monospace">
            Top {params.mb21TopTvdM.toFixed(1)} m TVD
          </text>

          {/* Aquifer below OWC */}
          <rect x="0" y={owcY} width="880" height={515 - owcY} fill="url(#c18-water)" />
          <line x1="0" y1={owcY} x2="880" y2={owcY} stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="7 5" />
          <text x="16" y={Math.min(502, owcY + 15)} fill="#7dd3fc" fontSize="9.5" fontWeight="700" fontFamily="monospace">
            MB21 South Dome OWC ({params.owcSouthDomeTvdssM} m TVDSS) · Standoff: {results.owcStandoffM.toFixed(1)} m
          </text>

          {/* Ground level line */}
          <line x1="0" y1="96" x2="880" y2="96" stroke="#94a3b8" strokeWidth="2" />
          <text x="720" y="88" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">GL = +22 m · RTKB = 32.7 m</text>

          {/* === SURFACE X-MAS TREE & FLOWLINE === */}
          <g
            onClick={() => setSelectedId('xmas')}
            className="cursor-pointer"
          >
            {/* Tree body */}
            <rect x="242" y="42" width="24" height="54" rx="2" fill={selectedId === 'xmas' ? '#0ea5e9' : '#dc2626'} stroke="#fecaca" strokeWidth="1.4" />
            {/* Master valves */}
            <rect x="234" y="64" width="40" height="8" rx="1.5" fill="#94a3b8" />
            <rect x="234" y="78" width="40" height="8" rx="1.5" fill="#94a3b8" />
            {/* Wing line to separator */}
            <path d="M 266 56 L 470 56 L 470 68" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" />
            {isFlowing && (
              <path
                d="M 266 56 L 470 56"
                fill="none"
                stroke={wcPct > 50 ? '#38bdf8' : '#f59e0b'}
                strokeWidth="3.2"
                strokeDasharray="10 8"
                strokeDashoffset={oilDash}
              />
            )}
            {/* Choke box */}
            <rect x="330" y="46" width="38" height="20" rx="3" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.4" />
            <text x="349" y="59" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace" fontWeight="700">
              {params.chokeSize64th}/64
            </text>
            {/* Test Separator icon */}
            <rect x="442" y="66" width="128" height="24" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.4" />
            <text x="506" y="81" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace" fontWeight="700">
              SEPARATOR (SIM)
            </text>
            <text x="155" y="58" fill="#fde68a" fontSize="9.5" fontWeight="700" fontFamily="monospace">
              WHP: {params.wellheadPressurePsig} psig
            </text>
          </g>

          {/* === CEMENTED CASINGS & WELLBORE GEOMETRY (Vertical + Build + Horizontal) === */}
          <g onClick={() => setSelectedId('casings')} className="cursor-pointer">
            {/* 20" Surface Casing (96 -> 136) */}
            <rect x="218" y="96" width="72" height="40" fill="#475569" opacity="0.4" />
            <rect x="224" y="96" width="60" height="40" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.4" />

            {/* 13-3/8" Intermediate (96 -> 212) */}
            <rect x="228" y="96" width="52" height="116" fill="#64748b" opacity="0.32" />
            <rect x="234" y="96" width="40" height="116" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />

            {/* 9-5/8" Intermediate (96 -> 276) */}
            <rect x="236" y="96" width="36" height="180" fill="#0284c7" opacity="0.22" />
            <rect x="240" y="96" width="28" height="180" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.8" />

            {/* 7" Production Liner curving from build (246) into landing T1 (x=420, y=lateralY) */}
            <path
              d={`M 254 246 L 254 316 Q 254 ${lateralY} 352 ${lateralY} L 420 ${lateralY}`}
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="22"
              strokeLinecap="butt"
              opacity="0.24"
            />
            <path
              d={`M 254 246 L 254 316 Q 254 ${lateralY} 352 ${lateralY} L 420 ${lateralY}`}
              fill="none"
              stroke={selectedId === 'casings' ? '#67e8f9' : '#2dd4bf'}
              strokeWidth="16"
            />
            <path
              d={`M 254 246 L 254 316 Q 254 ${lateralY} 352 ${lateralY} L 420 ${lateralY}`}
              fill="none"
              stroke="#0b1120"
              strokeWidth="11"
            />

            {/* Depth callouts on left */}
            <text x="208" y="133" textAnchor="end" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">20" @ 120 m</text>
            <text x="218" y="209" textAnchor="end" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">13-3/8" @ 2,178 m</text>
            <text x="228" y="274" textAnchor="end" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">9-5/8" @ 2,826 m</text>
            <text x="242" y="346" textAnchor="end" fill="#5eead4" fontSize="8.5" fontFamily="monospace">7" Shoe @ {params.linerShoeMdM} m</text>
          </g>

          {/* === 6" HORIZONTAL LATERAL COMPLETION (x=420 -> 790) === */}
          <g onClick={() => setSelectedId('lateral')} className="cursor-pointer">
            {/* Open borehole envelope */}
            <rect
              x="420"
              y={lateralY - 12}
              width="370"
              height="24"
              rx="6"
              fill="#1c1917"
              stroke={selectedId === 'lateral' ? '#38bdf8' : '#d97706'}
              strokeWidth="1.8"
            />

            {/* Hardware overlay by completionType */}
            {params.completionType === 'slotted-liner' && (
              <g stroke="#cbd5e1" strokeWidth="1.6">
                <line x1="422" y1={lateralY - 7} x2="786" y2={lateralY - 7} />
                <line x1="422" y1={lateralY + 7} x2="786" y2={lateralY + 7} />
                {Array.from({ length: 16 }).map((_, i) => (
                  <line
                    key={i}
                    x1={436 + i * 21}
                    y1={lateralY - 4}
                    x2={446 + i * 21}
                    y2={lateralY - 4}
                    stroke="#f59e0b"
                    strokeWidth="2"
                  />
                ))}
              </g>
            )}

            {params.completionType === 'sand-screen' && (
              <g>
                {Array.from({ length: 42 }).map((_, i) => (
                  <line
                    key={i}
                    x1={426 + i * 8.5}
                    y1={lateralY - 8}
                    x2={426 + i * 8.5}
                    y2={lateralY + 8}
                    stroke="#94a3b8"
                    strokeWidth="1.4"
                  />
                ))}
              </g>
            )}

            {/* Animated Multiphase Inflow into Horizontal Lateral */}
            {isFlowing && (
              <>
                <path
                  d={`M 780 ${lateralY} L 420 ${lateralY}`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="4"
                  strokeDasharray="11 10"
                  strokeDashoffset={oilDash}
                />
                {wcPct > 18 && (
                  <path
                    d={`M 776 ${lateralY + 4} L 422 ${lateralY + 4}`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.4"
                    strokeDasharray="7 13"
                    strokeDashoffset={oilDash * 0.9}
                  />
                )}
                {/* Reservoir inflow arrows */}
                {[470, 560, 650, 740].map((ax) => (
                  <line
                    key={ax}
                    x1={ax}
                    y1={lateralY - 29}
                    x2={ax}
                    y2={lateralY - 14}
                    stroke="#f59e0b"
                    strokeWidth="1.6"
                    markerEnd="url(#c18-arr-oil)"
                  />
                ))}
              </>
            )}

            {/* T1 / T2 markers */}
            <circle cx="420" cy={lateralY - 18} r="4" fill="#2dd4bf" />
            <text x="420" y={lateralY - 27} textAnchor="middle" fill="#5eead4" fontSize="9" fontFamily="monospace" fontWeight="700">
              T1 ({params.linerShoeMdM} m)
            </text>
            <circle cx="790" cy={lateralY - 18} r="4" fill="#f59e0b" />
            <text x="786" y={lateralY - 27} textAnchor="end" fill="#fde68a" fontSize="9" fontFamily="monospace" fontWeight="700">
              T2 / TD ({params.tdMdM.toFixed(1)} m MD)
            </text>
            <text x="605" y={lateralY + 26} textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">
              {params.finalHoleDiameterIn}" {params.completionType.toUpperCase()} · L = {params.lateralLengthM.toFixed(1)} m
            </text>
          </g>

          {/* === PRODUCTION TUBING + PACKER + ARTIFICIAL LIFT === */}
          <g onClick={() => setSelectedId('tubing')} className="cursor-pointer">
            {/* Tubing pipe curving to packer */}
            <path
              d={`M 254 96 L 254 316 Q 254 ${lateralY} 352 ${lateralY} L 395 ${lateralY}`}
              fill="none"
              stroke={selectedId === 'tubing' ? '#fde047' : '#cbd5e1'}
              strokeWidth="6.5"
            />
            {isFlowing && (
              <path
                d={`M 395 ${lateralY} L 352 ${lateralY} Q 254 ${lateralY} 254 316 L 254 96`}
                fill="none"
                stroke={wcPct > 55 ? '#38bdf8' : '#f59e0b'}
                strokeWidth="3.2"
                strokeDasharray="10 9"
                strokeDashoffset={oilDash}
              />
            )}
          </g>

          {/* Production Packer */}
          <g onClick={() => setSelectedId('packer')} className="cursor-pointer">
            <rect
              x="384"
              y={lateralY - 10}
              width="14"
              height="20"
              rx="2"
              fill={selectedId === 'packer' ? '#38bdf8' : '#eab308'}
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            <text x="391" y={lateralY + 26} textAnchor="middle" fill="#fde047" fontSize="8.2" fontFamily="monospace">
              Packer
            </text>
          </g>

          {/* Artificial Lift Hardware */}
          {params.artificialLift !== 'natural' && (
            <g onClick={() => setSelectedId('lift')} className="cursor-pointer">
              {params.artificialLift === 'esp' ? (
                <>
                  <rect x="245" y="294" width="18" height="28" rx="3" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.3" />
                  <text x="272" y="311" fill="#6ee7b7" fontSize="8.8" fontFamily="monospace" fontWeight="700">
                    ESP (+{params.espBoostPsi} psi)
                  </text>
                </>
              ) : (
                <>
                  <rect x="245" y="232" width="18" height="14" rx="2" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.2" />
                  <line x1="205" y1="239" x2="245" y2="239" stroke="#c084fc" strokeWidth="2" strokeDasharray="4 3" />
                  <text x="272" y="242" fill="#d8b4fe" fontSize="8.8" fontFamily="monospace" fontWeight="700">
                    Gas-Lift Mandrel
                  </text>
                </>
              )}
            </g>
          )}

          {/* Legend */}
          <g transform="translate(560, 470)" fontSize="8.5" fontFamily="monospace">
            <rect x="-8" y="-12" width="318" height="26" rx="5" fill="#020617" fillOpacity="0.85" stroke="#334155" />
            <circle cx="8" cy="1" r="4" fill="#f59e0b" />
            <text x="18" y="4" fill="#fde68a">Oil</text>
            <circle cx="58" cy="1" r="4" fill="#38bdf8" />
            <text x="68" y="4" fill="#7dd3fc">Water</text>
            <circle cx="122" cy="1" r="4" fill="#2dd4bf" />
            <text x="132" y="4" fill="#99f6e4">7" Liner</text>
            <circle cx="204" cy="1" r="4" fill="#eab308" />
            <text x="214" y="4" fill="#fef08a">Packer</text>
            <text x="266" y="4" fill="#94a3b8">NTS</text>
          </g>
        </svg>

        {/* Active Callout Detail Strip */}
        <div className="px-4 py-3 border-t border-slate-800 bg-slate-900/75 flex flex-wrap items-start justify-between gap-3 text-xs">
          <div className="space-y-0.5 max-w-2xl">
            <div className="font-bold text-cyan-300 flex items-center gap-2">
              <span>{activeCallout.label}</span>
              <span className="font-mono-tech text-[10.5px] text-amber-200">
                {activeCallout.spec}
              </span>
            </div>
            <p className="text-slate-300 text-[11px]">{activeCallout.role}</p>
          </div>
          <span className="text-[10px] font-mono-tech text-slate-400">
            {activeCallout.source}
          </span>
        </div>
      </div>

      {/* Right Completion Configuration Panel (when not compact) */}
      {!compact && (
        <div className="xl:col-span-4 rounded-xl border border-slate-800 bg-slate-900/85 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-cyan-400" />
              <span>Completion Configuration</span>
            </h3>
            <span className="px-2 py-0.5 rounded border text-[9.5px] font-mono-tech bg-amber-500/15 text-amber-200 border-amber-500/35">
              ILLUSTRATIVE
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Completion &amp; X-mas tree specs are deferred outside the BUCS-151H drilling program.
            Changes here immediately update the 2D wellbore schematic, VLP curve, and production forecast.
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <div className="text-slate-300 font-semibold mb-1.5">Lateral Completion Type</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['open-hole', 'Open-Hole'],
                    ['slotted-liner', 'Slotted'],
                    ['sand-screen', 'Screen'],
                  ] as Array<[CompletionType, string]>
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => updateParam('completionType', val)}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                      params.completionType === val
                        ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-slate-300 font-semibold mb-1.5">Artificial Lift Method</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['natural', 'Natural'],
                    ['gas-lift', 'Gas Lift'],
                    ['esp', 'ESP'],
                  ] as Array<[ArtificialLiftType, string]>
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => updateParam('artificialLift', val)}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                      params.artificialLift === val
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Tubing ID (in)</span>
                <span className="font-mono-tech text-cyan-300">{params.tubingIdIn.toFixed(3)}"</span>
              </div>
              <input
                type="range"
                min={2.441}
                max={4.892}
                step={0.05}
                value={params.tubingIdIn}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  updateParam('tubingIdIn', id);
                  updateParam('tubingOdIn', Number((id + 0.51).toFixed(2)));
                }}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Wellhead Pressure — WHP</span>
                <span className="font-mono-tech text-amber-300">{params.wellheadPressurePsig} psig</span>
              </div>
              <input
                type="range"
                min={150}
                max={1200}
                step={10}
                value={params.wellheadPressurePsig}
                onChange={(e) => updateParam('wellheadPressurePsig', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Choke Size</span>
                <span className="font-mono-tech text-white">{params.chokeSize64th}/64"</span>
              </div>
              <input
                type="range"
                min={16}
                max={96}
                step={2}
                value={params.chokeSize64th}
                onChange={(e) => updateParam('chokeSize64th', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            {params.artificialLift === 'esp' && (
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-emerald-300">ESP Discharge Boost</span>
                  <span className="font-mono-tech text-emerald-300">+{params.espBoostPsi} psi</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={2600}
                  step={50}
                  value={params.espBoostPsi}
                  onChange={(e) => updateParam('espBoostPsi', Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </label>
            )}
          </div>

          {/* Coupling status */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-1.5 text-[11px]">
            {results.warnings.length > 0 ? (
              <div className="flex items-start gap-2 text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{results.warnings[0]}</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Completion geometry compatible with BUCS-151H 7" liner (ID {params.liner7IdIn}") and flowing naturally.</span>
              </div>
            )}
            <div className="text-[10px] font-mono-tech text-slate-400">
              7" Liner Cement Check: {results.annularCementCheckM3} m³ (at {params.cementExcessPct}% excess)
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
