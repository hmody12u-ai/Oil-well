import { useMemo } from 'react';
import { Activity, AlertTriangle, Compass, Layers, ShieldCheck, Wrench } from 'lucide-react';
import { M15_PHASES } from '../../data/bucs151hModule15Data';
import {
  BUCS151H_FORMATIONS,
  BUCS151H_TRAJECTORY_STATIONS,
  findFormationByMd,
  interpolateStationByMd,
} from '../../data/bucs151hWellModelData';
import { LithologyPatternsDefs } from '../module14/LithologyPatternsDefs';
import type { M15ComputedOperation } from '../../types/module15';

interface Part15RigWellScene2DProps {
  activeOp: M15ComputedOperation;
  currentDay: number;
  currentDepthMd: number;
  plannedTdMd: number;
  totalSimDays: number;
  timeSec: number;
  running: boolean;
  onJumpPrevOp: () => void;
  onJumpNextOp: () => void;
}

// Piecewise depth-to-Y mapping matching full well from surface (y=158) to Mishrif MB21 lateral (y=368)
const TVD_BANDS: Array<[number, number]> = [
  [0, 158],
  [121, 184],
  [2097.7, 224],
  [2410.7, 240],
  [2651.7, 254],
  [2825.7, 270],
  [2853.7, 282],
  [3002.7, 294],
  [3350.0, 314],
  [3622.7, 330],
  [3844.7, 348],
  [3850.7, 372],
];

function tvdToY(tvd: number): number {
  if (tvd <= 0) return TVD_BANDS[0][1];
  for (let i = 0; i < TVD_BANDS.length - 1; i++) {
    const [t0, y0] = TVD_BANDS[i];
    const [t1, y1] = TVD_BANDS[i + 1];
    if (tvd >= t0 && tvd <= t1) {
      return y0 + ((tvd - t0) / Math.max(0.0001, t1 - t0)) * (y1 - y0);
    }
  }
  return TVD_BANDS[TVD_BANDS.length - 1][1];
}

const WELL_X0 = 330;
function vsectToX(vs: number): number {
  return WELL_X0 + (vs / 932.56) * 410;
}

function buildTrajPath(mdStart: number, mdEnd: number): string {
  if (mdEnd <= mdStart) {
    const p = interpolateStationByMd(mdStart);
    return `M ${vsectToX(p.vsect).toFixed(1)} ${tvdToY(p.tvd).toFixed(1)}`;
  }
  const pts: Array<{ x: number; y: number }> = [];
  const s = interpolateStationByMd(mdStart);
  pts.push({ x: vsectToX(s.vsect), y: tvdToY(s.tvd) });
  for (const st of BUCS151H_TRAJECTORY_STATIONS) {
    if (st.md > mdStart && st.md < mdEnd) {
      pts.push({ x: vsectToX(st.vsect), y: tvdToY(st.tvd) });
    }
  }
  const e = interpolateStationByMd(mdEnd);
  pts.push({ x: vsectToX(e.vsect), y: tvdToY(e.tvd) });
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

function getActiveEquipment(op: M15ComputedOperation): {
  modeLabel: string;
  bopLabel: string;
  casingState: string;
  equipment: string[];
  accentColor: string;
} {
  const isCementing = /cement|woc/i.test(op.operation);
  const isFitOrTest = /fit|pressure test/i.test(op.operation);
  const isLogging = op.category === 'Logging / Evaluation' || /trip log/i.test(op.operation);
  const isBop = op.category === 'Wellhead / BOP';
  const isDirectional = op.no >= 23 && op.no <= 26;
  const isHorizontal = op.no === 32;

  const bopLabel =
    op.no < 5
      ? 'Surface Cellar (Pre-BOP)'
      : op.no < 11
        ? '21-1/4" × 14 MPa Annular BOP'
        : op.no < 18
          ? '13-5/8" × 35/70 MPa BOP Stack'
          : '11" Tubing Head + 13-5/8" Stack';

  const casingState =
    op.no < 4
      ? 'Open 26" Surface Hole'
      : op.no < 10
        ? '20" Casing @ ~120 m'
        : op.no < 17
          ? '20" + 13-3/8" @ 2177.7 m'
          : op.no < 29
            ? '20" + 13-3/8" + 4-Sec 9-5/8" @ 2826.3 m'
            : 'All Casings + 7" Liner (2676–4201 m)';

  const equipment: string[] = ['Rig 70DB (BHDC-36)', 'Top Drive & Hoist', 'Mud Tanks & Pumps', 'Shale Shakers'];

  if (op.no === 1) {
    equipment.push('26" Spud Assembly', 'Wellhead Cellar');
  } else if (isBop) {
    equipment.push(bopLabel, 'Casing Head Housing', 'Test Pump & Choke Manifold');
  } else if (isCementing) {
    equipment.push('Cementing Pump Unit', 'Displacement Plugs & Head', op.no === 17 ? 'DV Stage Collar (1900 m)' : op.no === 29 ? '7" Liner Hanger & Packer' : 'Float Collar & Shoe');
  } else if (isLogging) {
    equipment.push('Wireline Logging Unit', /bond/i.test(op.operation) ? 'CBL / VDL Acoustic Tool' : 'Open-Hole GR / Resistivity Suite');
  } else if (isHorizontal) {
    equipment.push('6" Bit & Steerable BHA', 'LWD GR / Resistivity Tool', 'Solid-Free Drill-In Fluid');
  } else if (isDirectional) {
    equipment.push('8-1/2" Directional Bit', 'Steerable Mud Motor', op.no >= 26 ? 'LWD Suite' : 'MWD Telemetry Tool');
  } else if (isFitOrTest) {
    equipment.push('BOP Annular / Rams', 'Surface Pressure Test Pump', 'LOT / FIT Gauge Manifold');
  } else if (op.category === 'Casing / Liner') {
    equipment.push('Casing Running Tools', 'Centralizers & Float Equipment');
  } else if (op.category === 'Tripping / Conditioning') {
    equipment.push('Drillstring & Elevators', 'Degasser & Solids Control');
  } else if (op.category === 'Handover') {
    equipment.push('Trip Log / Wiper BHA', 'Wellhead Isolation Cap', 'Completion Handover Package');
  } else {
    equipment.push('PDC / Roller-Cone Bit', 'Stabilized Drilling BHA');
  }

  const modeLabel =
    op.simDelayHours > 0 || op.status === 'Delayed'
      ? 'DELAY / NPT ACTIVE'
      : isCementing
        ? 'CEMENTING / WOC'
        : isLogging
          ? 'LOGGING / EVALUATION'
          : isBop
            ? 'WELLHEAD / BOP INSTALL'
            : isFitOrTest
              ? 'PRESSURE / FIT TEST'
              : isHorizontal
                ? 'HORIZONTAL DRILLING'
                : isDirectional
                  ? 'DIRECTIONAL BUILD'
                  : op.category.toUpperCase();

  const accentColor =
    op.simDelayHours > 0 || op.status === 'Delayed'
      ? '#ef4444'
      : isCementing
        ? '#cbd5e1'
        : isLogging
          ? '#c084fc'
          : isBop
            ? '#f59e0b'
            : isHorizontal
              ? '#fbbf24'
              : isDirectional
                ? '#38bdf8'
                : '#10b981';

  return { modeLabel, bopLabel, casingState, equipment, accentColor };
}

export function Part15RigWellScene2D({
  activeOp,
  currentDay,
  currentDepthMd,
  plannedTdMd,
  totalSimDays,
  timeSec,
  running,
  onJumpPrevOp,
  onJumpNextOp,
}: Part15RigWellScene2DProps) {
  const phase = M15_PHASES.find((p) => p.id === activeOp.phaseId) ?? M15_PHASES[0];
  const eq = useMemo(() => getActiveEquipment(activeOp), [activeOp]);
  const st = useMemo(() => interpolateStationByMd(currentDepthMd), [currentDepthMd]);
  const fmAtBit = useMemo(() => findFormationByMd(currentDepthMd), [currentDepthMd]);

  const isCementing = /cement|woc/i.test(activeOp.operation);
  const isLogging = activeOp.category === 'Logging / Evaluation' || /trip log/i.test(activeOp.operation);
  const isBop = activeOp.category === 'Wellhead / BOP';
  const isDrilling = activeOp.category === 'Drilling';
  const isTripping = activeOp.category === 'Tripping / Conditioning';
  const isDelayed = activeOp.simDelayHours > 0 || activeOp.status === 'Delayed';

  // Surface equipment animations
  const dashFlow = running || !isDelayed ? -timeSec * 38 : 0;
  const blockY = 46 + Math.sin(timeSec * (isTripping ? 4.2 : isDrilling ? 1.8 : 0.7)) * (isTripping ? 16 : isDrilling ? 7 : 2);
  const shakerShake = isDrilling || isTripping ? Math.sin(timeSec * 28) * 1.6 : 0;
  const pistonShift = isDrilling || isCementing || isTripping ? Math.sin(timeSec * 10) * 5 : 0;

  // Installed casing checks strictly tied to Table 15-1 op sequence
  const has20Csg = activeOp.no >= 4;
  const has1338Csg = activeOp.no >= 10;
  const has958Csg = activeOp.no >= 17;
  const has7Liner = activeOp.no >= 29;
  const hasBop21 = activeOp.no >= 5 && activeOp.no < 11;
  const hasBop13 = activeOp.no >= 11;

  // Logging sonde position travels up/down drilled section
  const logMd = Math.max(80, Math.min(currentDepthMd, currentDepthMd * (0.25 + 0.7 * (0.5 + 0.5 * Math.sin(timeSec * 1.1)))));
  const logPt = interpolateStationByMd(isLogging ? logMd : currentDepthMd);

  // Active drilled trajectory
  const drilledPath = useMemo(() => buildTrajPath(0, Math.max(10, currentDepthMd)), [currentDepthMd]);
  const fullPlannedPath = useMemo(() => buildTrajPath(0, plannedTdMd), [plannedTdMd]);
  const bitX = vsectToX(st.vsect);
  const bitY = tvdToY(st.tvd);

  // Formation backdrop strips for crisp geological context
  const formationStrips = useMemo(() => {
    const pick = [
      { id: 'upper-fars', label: 'Upper Fars' },
      { id: 'lf-mb5', label: 'LF MB5' },
      { id: 'lf-mb4', label: 'LF MB4' },
      { id: 'lf-mb3', label: 'LF MB3' },
      { id: 'lf-mb2', label: 'Salt MB2' },
      { id: 'lf-mb1', label: 'LF MB1' },
      { id: 'jeribe-euphrate', label: 'Jeribe-Euphr.' },
      { id: 'ml-kirkuk', label: 'Kirkuk' },
      { id: 'jaddala', label: 'Jaddala (KOP)' },
      { id: 'sadi', label: 'Sadi / Cret.' },
      { id: 'mishrif-mb11', label: 'Mishrif MA/MB1' },
      { id: 'mishrif-mb21', label: 'Mishrif MB21 (Pay)' },
    ];
    return pick.map((p, i) => {
      const fm = BUCS151H_FORMATIONS.find((f) => f.id === p.id) ?? BUCS151H_FORMATIONS[0];
      const next = pick[i + 1] ? BUCS151H_FORMATIONS.find((f) => f.id === pick[i + 1].id) : null;
      const y1 = tvdToY(fm.topTvdRtkb ?? 0);
      const y2 = next ? tvdToY(next.topTvdRtkb ?? 3850.7) : 374;
      return { ...p, fm, y1, h: Math.max(8, y2 - y1) };
    });
  }, []);

  const progressPct = Math.min(100, (currentDepthMd / Math.max(1, plannedTdMd)) * 100);

  return (
    <section className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden">
      {/* Section Header */}
      <div className="px-3.5 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-cyan-300 shrink-0" />
          <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            Live 2D Drilling Rig &amp; Wellbore Simulation — Tier 3
          </h3>
          <span
            className="text-[10px] font-mono-tech font-bold px-2 py-0.5 rounded border"
            style={{
              color: eq.accentColor,
              borderColor: `${eq.accentColor}66`,
              backgroundColor: `${eq.accentColor}1a`,
            }}
          >
            {eq.modeLabel}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10.5px] font-mono-tech">
          <button
            type="button"
            onClick={onJumpPrevOp}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
          >
            ← Prev Op
          </button>
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-cyan-300 font-bold">
            Op #{activeOp.no} / 33 · D{currentDay.toFixed(1)}
          </span>
          <button
            type="button"
            onClick={onJumpNextOp}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
          >
            Next Op →
          </button>
        </div>
      </div>

      {/* Main Split: Wide Animated 2D Rig + Wellbore Scene | Dynamic Equipment & Depth Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px]">
        {/* Large 2D Animated Rig & Complete BUCS-151H Wellbore SVG */}
        <div className="bg-[#070f1d] border-b xl:border-b-0 xl:border-r border-slate-800 relative">
          <svg
            viewBox="0 0 820 404"
            className="w-full h-auto block"
            role="img"
            aria-label={`Animated 2D Rig 70DB and BUCS-151H wellbore simulation showing operation ${activeOp.no}: ${activeOp.operation}`}
          >
            <LithologyPatternsDefs idPrefix="p15" />
            <defs>
              <linearGradient id="p15-sky-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#081224" />
                <stop offset="70%" stopColor="#12243f" />
                <stop offset="100%" stopColor="#1e3552" />
              </linearGradient>
            </defs>

            {/* 1. Sky, Horizon & Pad Ground */}
            <rect x="0" y="0" width="820" height="158" fill="url(#p15-sky-grad)" />
            <path d="M0 158 L0 142 Q140 136 280 145 T560 139 T820 146 L820 158 Z" fill="#1e293b" fillOpacity="0.65" />
            <rect x="0" y="154" width="820" height="6" fill="#78716c" />

            {/* 2. Surface Equipment Array (Dynamic appearance based on active operation!) */}
            {/* Left Side: Mud Pumps & Power Module */}
            <g>
              <rect x="134" y="122" width="76" height="32" rx="3" fill="#0f766e" stroke="#5eead4" strokeWidth="1.2" />
              <rect x="144" y="110" width="26" height="12" rx="1.5" fill="#475569" />
              {/* Animated reciprocating pistons */}
              <line x1={154 + pistonShift} y1="138" x2={196} y2="138" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={154 + pistonShift} cy="138" r="3" fill="#fbbf24" />
              <text x="172" y="106" fontSize="8" fontFamily="monospace" fill="#99f6e4" textAnchor="middle">
                MUD PUMPS
              </text>
              {/* Standpipe / mud delivery line */}
              <path
                d="M 210 136 L 296 136 L 296 106 L 328 106"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.8"
                strokeDasharray="6 6"
                strokeDashoffset={dashFlow}
              />
            </g>

            {/* Optional Cementing Pump Unit (highlighted during cementing / WOC ops!) */}
            <g opacity={isCementing ? 1 : 0.32}>
              <rect x="28" y="120" width="82" height="34" rx="3" fill={isCementing ? '#475569' : '#1e293b'} stroke={isCementing ? '#f8fafc' : '#475569'} strokeWidth={isCementing ? 1.8 : 0.8} />
              <rect x="38" y="108" width="22" height="12" rx="1.5" fill={isCementing ? '#e2e8f0' : '#334155'} />
              <rect x="68" y="108" width="22" height="12" rx="1.5" fill={isCementing ? '#cbd5e1' : '#334155'} />
              <text x="69" y="103" fontSize="7.8" fontFamily="monospace" fill={isCementing ? '#f8fafc' : '#64748b'} textAnchor="middle" fontWeight={isCementing ? '700' : '400'}>
                CEMENT UNIT
              </text>
              {isCementing && (
                <path d="M 110 132 L 320 132" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeDasharray="5 4" strokeDashoffset={dashFlow} />
              )}
            </g>

            {/* Right Side: Shale Shakers & Mud Tanks */}
            <g>
              <g transform={`translate(${shakerShake}, 0)`}>
                <rect x="444" y="124" width="60" height="30" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
                <line x1="450" y1="134" x2="498" y2="128" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="4 2" />
                {(isDrilling || isTripping) && [0, 1, 2].map((i) => (
                  <circle key={i} cx={506 + i * 3} cy={138 + ((timeSec * 22 + i * 5) % 14)} r="1.8" fill="#a8a29e" />
                ))}
              </g>
              <text x="474" y="118" fontSize="7.8" fontFamily="monospace" fill="#cbd5e1" textAnchor="middle">
                SHAKERS
              </text>
              {[518, 566, 614].map((tx) => (
                <g key={tx}>
                  <rect x={tx} y="118" width="42" height="36" rx="2" fill="#1e3a5f" stroke="#64748b" strokeWidth="1" />
                  <rect x={tx + 3} y="128" width="36" height="23" fill="#0369a1" fillOpacity="0.8" />
                </g>
              ))}
              <text x="587" y="112" fontSize="7.8" fontFamily="monospace" fill="#93c5fd" textAnchor="middle">
                ACTIVE MUD TANKS
              </text>
              {/* Return flow line */}
              <path
                d="M 348 140 L 444 140"
                fill="none"
                stroke="#d97706"
                strokeWidth="2.6"
                strokeDasharray="5 5"
                strokeDashoffset={-dashFlow}
              />
            </g>

            {/* Optional Wireline Logging Truck (highlighted during logging / CBL ops!) */}
            <g opacity={isLogging ? 1 : 0.32}>
              <rect x="684" y="120" width="96" height="34" rx="3" fill={isLogging ? '#581c87' : '#1e293b'} stroke={isLogging ? '#e879f9' : '#475569'} strokeWidth={isLogging ? 1.8 : 0.8} />
              <rect x="752" y="128" width="24" height="18" rx="1" fill={isLogging ? '#c084fc' : '#334155'} />
              <text x="732" y="114" fontSize="7.8" fontFamily="monospace" fill={isLogging ? '#f0abfc' : '#64748b'} textAnchor="middle" fontWeight={isLogging ? '700' : '400'}>
                WIRELINE / CBL
              </text>
              {isLogging && (
                <path d="M 684 128 L 330 22" fill="none" stroke="#e879f9" strokeWidth="1.4" strokeDasharray="4 3" strokeDashoffset={dashFlow} />
              )}
            </g>

            {/* Rig 70DB Derrick Lattice Mast */}
            <g>
              <polygon points="292,126 318,16 342,16 368,126" fill="none" stroke="#e2e8f0" strokeWidth="2.6" />
              {[38, 60, 82, 104].map((y, idx) => {
                const inset = (4 - idx) * 4.8;
                return (
                  <g key={y} stroke="#94a3b8" strokeWidth="1">
                    <line x1={296 + inset} y1={y} x2={364 - inset} y2={y} />
                    <line x1={296 + inset} y1={y} x2={364 - inset} y2={y + 22} />
                    <line x1={364 - inset} y1={y} x2={296 + inset} y2={y + 22} />
                  </g>
                );
              })}
              {/* Crown block */}
              <rect x="312" y="8" width="36" height="9" rx="2" fill="#dc2626" stroke="#0f172a" />
              {/* Delay/NPT flashing beacon */}
              {isDelayed && (
                <circle
                  cx="330"
                  cy="6"
                  r="6"
                  fill="#ef4444"
                  fillOpacity={0.45 + 0.55 * Math.sin(timeSec * 10)}
                />
              )}
              {/* Moving Top Drive / Traveling Block */}
              <rect x="321" y={blockY} width="18" height="20" rx="2.5" fill={eq.accentColor} stroke="#0f172a" strokeWidth="1.2" />
              <line x1="330" y1="17" x2="330" y2={blockY} stroke="#e2e8f0" strokeWidth="1.6" />
              {/* Substructure & Rig Floor */}
              <rect x="272" y="124" width="116" height="9" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
              <rect x="278" y="133" width="12" height="25" fill="#334155" />
              <rect x="370" y="133" width="12" height="25" fill="#334155" />
              {/* Wellhead & Dynamic BOP Stack */}
              <rect
                x="317"
                y="133"
                width="26"
                height="21"
                rx="2"
                fill={isBop ? '#fbbf24' : hasBop13 ? '#ef4444' : hasBop21 ? '#f97316' : '#334155'}
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <rect x="312" y="151" width="36" height="7" rx="1" fill="#06b6d4" stroke="#0f172a" />
              <text x="380" y="147" fontSize="7.4" fontFamily="monospace" fill={isBop ? '#fde68a' : '#94a3b8'}>
                {hasBop13 ? '13-5/8" BOP' : hasBop21 ? '21-1/4" BOP' : 'CELLAR'}
              </text>
            </g>

            {/* 3. Geological Stratigraphy Bands */}
            {formationStrips.map((strip) => (
              <g key={strip.id}>
                <rect
                  x="64"
                  y={strip.y1}
                  width="748"
                  height={strip.h}
                  fill={`url(#p15-pat-${strip.fm.patternId})`}
                  fillOpacity={strip.fm.isMainTarget ? 0.96 : 0.84}
                  stroke={strip.fm.accentBorder}
                  strokeWidth="0.6"
                />
                {strip.fm.isMainTarget && (
                  <rect x="64" y={strip.y1} width="748" height={strip.h} fill="url(#p15-res-glow)" />
                )}
                {strip.h >= 12 && (
                  <text
                    x="805"
                    y={strip.y1 + strip.h / 2 + 2.5}
                    fontSize="7.5"
                    fill={strip.fm.isMainTarget ? '#fef08a' : '#f1f5f9'}
                    textAnchor="end"
                    fontWeight={strip.fm.isMainTarget ? '700' : '500'}
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
                  >
                    {strip.label}
                  </text>
                )}
              </g>
            ))}

            {/* Depth Ruler Left */}
            <rect x="0" y="158" width="64" height="222" fill="#08101f" stroke="#1e293b" />
            {[0, 121, 2097.7, 2825.7, 3350, 3844.7, 3850.7].map((tvd) => {
              const y = tvdToY(tvd);
              const mdLbl = tvd === 3844.7 ? '4204' : tvd === 3850.7 ? '4564' : tvd.toFixed(0);
              return (
                <g key={tvd}>
                  <line x1="56" y1={y} x2="64" y2={y} stroke="#38bdf8" strokeWidth="1" />
                  <text x="53" y={y + 3} fontSize="7.6" fill={tvd >= 3844 ? '#fde68a' : '#94a3b8'} textAnchor="end" fontFamily="monospace">
                    {mdLbl}m
                  </text>
                </g>
              );
            })}
            <text x="30" y="153" fontSize="7" fill="#38bdf8" textAnchor="middle" fontFamily="monospace" fontWeight="700">
              MD (ref)
            </text>

            {/* Bottom horizontal displacement scale */}
            <rect x="64" y="380" width="748" height="24" fill="#08101f" stroke="#1e293b" />
            {[0, 200, 400, 572.8, 800, 932.6].map((vs) => (
              <g key={vs}>
                <line x1={vsectToX(vs)} y1="380" x2={vsectToX(vs)} y2="386" stroke="#38bdf8" />
                <text x={vsectToX(vs)} y="396" fontSize="7.6" fill={vs > 570 ? '#fde68a' : '#94a3b8'} textAnchor="middle" fontFamily="monospace">
                  {vs.toFixed(0)} m
                </text>
              </g>
            ))}

            {/* 4. Planned Full Well Path Ghost Line */}
            <path
              d={fullPlannedPath}
              fill="none"
              stroke="#f8fafc"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              strokeOpacity="0.35"
            />

            {/* 5. Installed Casing Strings (dynamically progressive by Operation #!) */}
            {/* 20" Surface Casing (Op >= 4) */}
            {has20Csg && (
              <g>
                <rect x={WELL_X0 - 20} y="158" width="40" height={tvdToY(120) - 158} fill="url(#p15-cement)" />
                <rect x={WELL_X0 - 15} y="158" width="30" height={tvdToY(120) - 158} fill="#0b1120" stroke="#94a3b8" strokeWidth="2.4" />
              </g>
            )}
            {/* 13-3/8" Intermediate Casing (Op >= 10) */}
            {has1338Csg && (
              <g>
                <rect x={WELL_X0 - 14} y="158" width="28" height={tvdToY(2177.7) - 158} fill="url(#p15-cement)" />
                <rect x={WELL_X0 - 10} y="158" width="20" height={tvdToY(2177.7) - 158} fill="#0b1120" stroke="#cbd5e1" strokeWidth="2.1" />
              </g>
            )}
            {/* 9-5/8" Multi-Section Casing (Op >= 17) */}
            {has958Csg && (
              <g>
                <rect x={WELL_X0 - 9} y="158" width="18" height={tvdToY(2826.3) - 158} fill="url(#p15-cement)" />
                <rect x={WELL_X0 - 6.5} y="158" width="13" height={tvdToY(1900) - 158} fill="#09101d" stroke="#38bdf8" strokeWidth="2" />
                <rect x={WELL_X0 - 6.5} y={tvdToY(1900)} width="13" height={tvdToY(2390) - tvdToY(1900)} fill="#09101d" stroke="#0ea5e9" strokeWidth="2" />
                <rect x={WELL_X0 - 6.5} y={tvdToY(2390)} width="13" height={tvdToY(2704) - tvdToY(2390)} fill="#09101d" stroke="#f59e0b" strokeWidth="2" />
                <rect x={WELL_X0 - 6.5} y={tvdToY(2704)} width="13" height={tvdToY(2826.3) - tvdToY(2704)} fill="#09101d" stroke="#0284c7" strokeWidth="2" />
                {/* DV Collar @ 1900 m */}
                <rect x={WELL_X0 - 10} y={tvdToY(1900) - 2.5} width="20" height="5" rx="1" fill="#fbbf24" />
              </g>
            )}
            {/* 7" Production Liner (Op >= 29) */}
            {has7Liner && (
              <g>
                <path d={buildTrajPath(2676, 4201)} fill="none" stroke="url(#p15-cement)" strokeWidth="14" />
                <path d={buildTrajPath(2676, 4201)} fill="none" stroke="#2dd4bf" strokeWidth="9" />
                <path d={buildTrajPath(2676, 4201)} fill="none" stroke="#0b1120" strokeWidth="4.8" />
                <rect x={WELL_X0 - 8} y={tvdToY(2676) - 3} width="16" height="6" rx="1" fill="#14b8a6" />
              </g>
            )}

            {/* 6. Active Drilled Hole + Animated Circulation / Cement Pulse */}
            {currentDepthMd > 5 && (
              <path
                d={drilledPath}
                fill="none"
                stroke="#0f172a"
                strokeWidth={currentDepthMd <= 125 ? 18 : currentDepthMd <= 2180 ? 12 : currentDepthMd <= 2830 ? 9 : 6.5}
                strokeLinecap="round"
                strokeOpacity="0.88"
              />
            )}
            {currentDepthMd > 5 && (
              <path
                d={drilledPath}
                fill="none"
                stroke={isCementing ? '#f8fafc' : isDelayed ? '#ef4444' : eq.accentColor}
                strokeWidth={isCementing ? 4.2 : 2.6}
                strokeDasharray={isCementing ? '8 5' : '6 6'}
                strokeDashoffset={dashFlow}
              />
            )}

            {/* 7. Active Bit / BHA or Wireline Sonde */}
            {isLogging ? (
              <g>
                <rect
                  x={vsectToX(logPt.vsect) - 4}
                  y={tvdToY(logPt.tvd) - 7}
                  width="8"
                  height="14"
                  rx="2"
                  fill="#e879f9"
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <circle cx={vsectToX(logPt.vsect)} cy={tvdToY(logPt.tvd)} r="10" fill="none" stroke="#e879f9" strokeWidth="1.2" strokeOpacity="0.65" />
              </g>
            ) : (
              <g>
                <circle cx={bitX} cy={bitY} r="6.5" fill={isDelayed ? '#ef4444' : '#fbbf24'} stroke="#0f172a" strokeWidth="1.5" />
                <circle
                  cx={bitX}
                  cy={bitY}
                  r={11 + Math.sin(timeSec * 6) * 2.5}
                  fill="none"
                  stroke={isDelayed ? '#ef4444' : '#fde047'}
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />
              </g>
            )}

            {/* 8. Key Callout Badges */}
            <g fontSize="8" fontFamily="monospace">
              <circle cx={vsectToX(0)} cy={tvdToY(3350)} r="3" fill="#38bdf8" />
              <text x={vsectToX(0) - 8} y={tvdToY(3350) + 3} fill="#7dd3fc" textAnchor="end" fontWeight="700">
                KOP 3350m
              </text>
              <circle cx={vsectToX(572.82)} cy={tvdToY(3844.7)} r="3.8" fill="#f87171" />
              <text x={vsectToX(572.82)} y={tvdToY(3844.7) - 8} fill="#fecaca" textAnchor="middle" fontWeight="700">
                T1
              </text>
              <circle cx={vsectToX(932.56)} cy={tvdToY(3850.7)} r="3.8" fill="#4ade80" />
              <text x={vsectToX(932.56)} y={tvdToY(3850.7) - 8} fill="#bbf7d0" textAnchor="middle" fontWeight="700">
                T2 (TD)
              </text>
            </g>

            {/* Live Overlay HUD inside SVG top-left */}
            <rect x="12" y="10" width="222" height="58" rx="6" fill="#09111f" fillOpacity="0.9" stroke="#334155" />
            <text x="22" y="26" fontSize="9" fontFamily="monospace" fill="#38bdf8" fontWeight="700">
              BUCS-151H · {phase.shortTitle.toUpperCase()}
            </text>
            <text x="22" y="40" fontSize="8.5" fontFamily="monospace" fill="#f8fafc">
              Day {currentDay.toFixed(2)} / {totalSimDays.toFixed(2)} d · {progressPct.toFixed(1)}% TD
            </text>
            <text x="22" y="54" fontSize="8.5" fontFamily="monospace" fill="#fde68a">
              Bit: {currentDepthMd.toFixed(1)} m MD ({st.tvd.toFixed(1)} m TVD)
            </text>
          </svg>
        </div>

        {/* Synchronized Dynamic Equipment, Depth & Status Panel */}
        <div className="p-3.5 bg-slate-950/75 flex flex-col justify-between gap-3 text-xs">
          <div className="space-y-2.5">
            <div>
              <div className="text-[10px] font-mono-tech text-cyan-300 font-bold">
                SELECTED OPERATION #{activeOp.no}
              </div>
              <div className="font-bold text-white text-sm leading-snug mt-0.5">
                {activeOp.operation}
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                {phase.title} · {activeOp.category}
              </div>
            </div>

            {/* Key Synced Metrics */}
            <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-tech">
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                <div className="text-[9px] text-slate-400 font-sans">Depth (MD)</div>
                <div className="text-amber-300 font-bold">{currentDepthMd.toFixed(1)} m</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                <div className="text-[9px] text-slate-400 font-sans">Est. TVD</div>
                <div className="text-cyan-300 font-bold">{st.tvd.toFixed(1)} m</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                <div className="text-[9px] text-slate-400 font-sans">Inc / Azi</div>
                <div className="text-white font-bold">
                  {st.inc.toFixed(1)}° / {st.azi.toFixed(1)}°
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                <div className="text-[9px] text-slate-400 font-sans">Duration</div>
                <div className="text-emerald-300 font-bold">
                  {activeOp.hours} h ({activeOp.daysSource.toFixed(2)} d)
                </div>
              </div>
            </div>

            {/* Active Formation & Casing State */}
            <div className="space-y-1.5 bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[10.5px]">
              <div className="flex items-start gap-2">
                <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400">Formation:</span>{' '}
                  <span className="text-white font-semibold">{fmAtBit.name}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Compass className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400">Casing State:</span>{' '}
                  <span className="text-slate-200 font-mono-tech text-[10px]">{eq.casingState}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400">Wellhead/BOP:</span>{' '}
                  <span className="text-slate-200 font-mono-tech text-[10px]">{eq.bopLabel}</span>
                </div>
              </div>
            </div>

            {/* Active Equipment Badges */}
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-bold text-slate-300 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-cyan-300" />
                <span>Active Equipment at This Stage</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {eq.equipment.map((item) => (
                  <span
                    key={item}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {isDelayed && (
            <div className="bg-rose-950/40 border border-rose-500/50 rounded-lg px-2.5 py-2 flex items-start gap-2 text-[10.5px] text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Simulated delay active (+{activeOp.simDelayHours} h) on Op #{activeOp.no}. Downstream operations shifted automatically.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
