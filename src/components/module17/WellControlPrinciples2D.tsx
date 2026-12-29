import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Gauge,
  Layers,
  Shield,
  Sliders,
} from 'lucide-react';
import {
  MODULE17_META,
  WC_KICK_TOLERANCE_ROWS,
  WC_PRINCIPLES,
} from '../../data/bucs151hModule17Data';
import type { WcPrincipleConcept, WcProvenance } from '../../types/module17';

const PROV_CLASS: Record<WcProvenance, string> = {
  'SOURCE DOCUMENT DATA': 'bg-cyan-500/15 text-cyan-200 border-cyan-500/35',
  'VERIFIED TECHNICAL DATA': 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35',
  'USER-ENTERED DATA': 'bg-sky-500/15 text-sky-200 border-sky-500/35',
  'DEMONSTRATION DATA': 'bg-amber-500/15 text-amber-200 border-amber-500/35',
  'PENDING VERIFICATION': 'bg-slate-600/25 text-slate-300 border-slate-500/40',
};

const GROUP_ICON: Record<WcPrincipleConcept['group'], React.FC<{ className?: string }>> = {
  Barriers: Shield,
  Pressures: Gauge,
  'Well Events': AlertTriangle,
};

interface WellControlPrinciples2DProps {
  reducedMotion?: boolean;
}

export const WellControlPrinciples2D: React.FC<WellControlPrinciples2DProps> = ({
  reducedMotion = false,
}) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | WcPrincipleConcept['group']>('ALL');
  const [selectedId, setSelectedId] = useState<string>(WC_PRINCIPLES[0].id);

  // Interactive educational mud-weight window sliders
  const [tvdM, setTvdM] = useState<number>(2177.7);
  const [mwGcm3, setMwGcm3] = useState<number>(2.28);
  const [poreEmw, setPoreEmw] = useState<number>(2.12);
  const [fracEmw, setFracEmw] = useState<number>(2.37);
  const [presetLabel, setPresetLabel] = useState<string>('12-1/4" Hole Ref (Sec. 13.5.1)');
  const [afpMpa, setAfpMpa] = useState<number>(1.2); // illustrative annular friction pressure

  const filtered = useMemo(
    () =>
      groupFilter === 'ALL'
        ? WC_PRINCIPLES
        : WC_PRINCIPLES.filter((p) => p.group === groupFilter),
    [groupFilter]
  );

  const selected = useMemo(
    () => WC_PRINCIPLES.find((p) => p.id === selectedId) ?? WC_PRINCIPLES[0],
    [selectedId]
  );

  const applyPreset = (rowId: string) => {
    const row = WC_KICK_TOLERANCE_ROWS.find((r) => r.id === rowId);
    if (!row) return;
    if (row.id === 'kt-1225') {
      setTvdM(2177.7);
      setMwGcm3(row.mudWeightGcm3);
      setPoreEmw(2.14);
      setFracEmw(row.formationStrengthGcm3);
      setAfpMpa(1.2);
      setPresetLabel('12-1/4" Hole Ref (Sec. 13.5.1 — MW & FIT from source; Pore EMW illustrative)');
    } else if (row.id === 'kt-850') {
      setTvdM(2905.7);
      setMwGcm3(row.mudWeightGcm3);
      setPoreEmw(1.22);
      setFracEmw(row.formationStrengthGcm3);
      setAfpMpa(0.9);
      setPresetLabel('8-1/2" Hole Ref (Sec. 13.5.3 — MW & Weak Strength from source; Pore EMW illustrative)');
    } else {
      setTvdM(3850.7);
      setMwGcm3(row.mudWeightGcm3);
      setPoreEmw(1.1);
      setFracEmw(row.formationStrengthGcm3);
      setAfpMpa(0.7);
      setPresetLabel('6" Hole Ref (Sec. 13.5.4 — MW & Strength from source; TVD 3,850.7 m; Pore EMW illustrative)');
    }
  };

  // Pressure calculations (MPa)
  const g = MODULE17_META.gravityConstMpaPerMGcm3;
  const pHydro = g * mwGcm3 * tvdM;
  const pBhpDyn = pHydro + afpMpa;
  const pPore = g * poreEmw * tvdM;
  const pFrac = g * fracEmw * tvdM;
  const overbalance = pHydro - pPore;
  const fracMargin = pFrac - pBhpDyn;

  const balanceStatus: {
    label: string;
    tone: string;
    bg: string;
    mode: 'overbalanced' | 'balanced' | 'underbalanced' | 'fracture';
    note: string;
  } = useMemo(() => {
    if (pBhpDyn >= pFrac) {
      return {
        label: 'Fracture / Lost Circulation Risk',
        tone: 'text-rose-300',
        bg: 'border-rose-500/45 bg-rose-950/35',
        mode: 'fracture',
        note: 'Dynamic BHP meets or exceeds formation fracture limit. Fluid loss can lower annulus head and induce a secondary kick.',
      };
    }
    if (pHydro < pPore) {
      return {
        label: 'Underbalanced — Kick Influx Risk',
        tone: 'text-amber-300',
        bg: 'border-amber-500/45 bg-amber-950/35',
        mode: 'underbalanced',
        note: 'Static hydrostatic pressure sits below formation pore pressure. Formation fluids would tend to enter the wellbore.',
      };
    }
    if (overbalance < 0.8) {
      return {
        label: 'Near-Balanced / Narrow Margin',
        tone: 'text-sky-300',
        bg: 'border-sky-500/40 bg-sky-950/30',
        mode: 'balanced',
        note: 'Very slim positive overbalance (< 0.8 MPa). Swab pressure while tripping out could temporarily reduce BHP below pore pressure.',
      };
    }
    return {
      label: 'Overbalanced — Safe Window (Edu)',
      tone: 'text-emerald-300',
      bg: 'border-emerald-500/40 bg-emerald-950/30',
      mode: 'overbalanced',
      note: 'Hydrostatic pressure exceeds pore pressure while dynamic BHP remains below the formation fracture limit.',
    };
  }, [pBhpDyn, pFrac, pHydro, pPore, overbalance]);

  // SVG Pressure vs Depth plot geometry
  const chartW = 420;
  const chartH = 290;
  const padL = 52;
  const padR = 18;
  const padT = 22;
  const padB = 38;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxP = Math.max(pFrac * 1.15, pBhpDyn * 1.12, 20);
  const maxD = Math.max(tvdM * 1.05, 1000);

  const px = (p: number) => padL + Math.min(1, Math.max(0, p / maxP)) * plotW;
  const py = (d: number) => padT + Math.min(1, Math.max(0, d / maxD)) * plotH;

  const poreLine = `${px(0)},${py(0)} ${px(pPore)},${py(tvdM)}`;
  const fracLine = `${px(0)},${py(0)} ${px(pFrac)},${py(tvdM)}`;
  const hydroLine = `${px(0)},${py(0)} ${px(pHydro)},${py(tvdM)}`;
  const bhpLine = `${px(0)},${py(0)} ${px(pBhpDyn)},${py(tvdM)}`;
  const safeWindowPoly = `${px(0)},${py(0)} ${px(pFrac)},${py(tvdM)} ${px(pPore)},${py(tvdM)}`;

  // Arrow lengths for wellbore force balance
  const mudArrow = Math.min(34, Math.max(12, (mwGcm3 / Math.max(fracEmw, 0.5)) * 28));
  const formArrow = Math.min(34, Math.max(12, (poreEmw / Math.max(fracEmw, 0.5)) * 28));

  return (
    <div className="space-y-4">
      {/* Top disclaimer bar */}
      <div className="rounded-xl border border-cyan-500/30 bg-slate-900/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-cyan-200">
          <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="font-semibold">
            11 Interactive Well Control Principles &amp; Pressure-Balance Simulator
          </span>
        </div>
        <span className="px-2 py-0.5 rounded border text-[10px] font-mono-tech bg-amber-500/15 text-amber-200 border-amber-500/35">
          EDUCATIONAL MODEL · PORE EMW &amp; AFP ARE ILLUSTRATIVE
        </span>
      </div>

      {/* Main grid: Left 11 concepts selector + Right active visual & details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Concept list */}
        <div className="xl:col-span-4 rounded-xl border border-slate-800 bg-slate-900/75 p-3 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Barriers', 'Pressures', 'Well Events'] as const).map((gName) => (
              <button
                key={gName}
                type="button"
                onClick={() => setGroupFilter(gName)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
                  groupFilter === gName
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                    : 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                {gName === 'ALL' ? `All (${WC_PRINCIPLES.length})` : gName}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {filtered.map((concept) => {
              const Icon = GROUP_ICON[concept.group];
              const isSelected = concept.id === selected.id;
              return (
                <button
                  key={concept.id}
                  type="button"
                  onClick={() => setSelectedId(concept.id)}
                  className={`w-full text-left rounded-lg border px-3 py-2.5 transition cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400/60 bg-cyan-950/35'
                      : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-cyan-300' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-xs font-semibold text-white truncate">
                        {concept.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono-tech text-slate-400 shrink-0">
                      {concept.group}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                    {concept.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected concept detail + interactive SVG simulator */}
        <div className="xl:col-span-8 space-y-4">
          {/* Active concept explanation card */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{selected.title}</h3>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-mono-tech ${
                      PROV_CLASS[selected.provenance]
                    }`}
                  >
                    {selected.provenance}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {selected.summary}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md border border-slate-700 bg-slate-950 text-[11px] font-mono-tech text-cyan-300">
                {selected.group}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Key Engineering Relation
                </div>
                <div className="font-mono-tech text-cyan-200 mt-1 break-words">
                  {selected.keyRelation}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  BUCS-151H Context
                </div>
                <div className="text-slate-300 mt-1 leading-relaxed">
                  {selected.bucsContext}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive pressure balance visuals */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Wellbore fluid/formation force-balance SVG */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white">
                  Wellbore Force Balance
                </span>
                <span className="text-[10px] font-mono-tech text-slate-400">
                  TVD {tvdM.toFixed(1)} m
                </span>
              </div>

              <svg viewBox="0 0 280 290" className="w-full h-auto block" role="img" aria-label="Wellbore hydrostatic versus formation pressure diagram">
                <defs>
                  <linearGradient id="wcMudGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#0369a1" stopOpacity="0.72" />
                  </linearGradient>
                  <linearGradient id="wcRockGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#1e293b" />
                  </linearGradient>
                  <marker id="arrBlue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
                  </marker>
                  <marker id="arrAmber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#fbbf24" />
                  </marker>
                  <marker id="arrRose" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#fb7185" />
                  </marker>
                </defs>

                {/* Formation rock left & right */}
                <rect x="0" y="34" width="84" height="240" fill="url(#wcRockGrad)" />
                <rect x="196" y="34" width="84" height="240" fill="url(#wcRockGrad)" />
                {/* Bedding lines */}
                {[64, 102, 146, 188, 232].map((yy) => (
                  <g key={yy} stroke="#475569" strokeWidth="1" opacity="0.55">
                    <line x1="0" y1={yy} x2="84" y2={yy} />
                    <line x1="196" y1={yy} x2="280" y2={yy} />
                  </g>
                ))}
                {/* Reservoir pay zone band */}
                <rect x="0" y="188" width="84" height="58" fill="#78350f" opacity="0.45" />
                <rect x="196" y="188" width="84" height="58" fill="#78350f" opacity="0.45" />
                <text x="8" y="213" fill="#fde68a" fontSize="9" fontWeight="700">Pay Zone</text>
                <text x="8" y="226" fill="#fcd34d" fontSize="8.5" fontFamily="monospace">P_pore</text>
                <text x="206" y="213" fill="#fde68a" fontSize="9" fontWeight="700">Formation</text>
                <text x="206" y="226" fill="#fda4af" fontSize="8.5" fontFamily="monospace">P_frac</text>

                {/* Surface ground line */}
                <rect x="0" y="28" width="280" height="6" fill="#64748b" />
                <text x="140" y="19" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
                  Surface / Rotary Table (0 m TVD)
                </text>

                {/* Open wellbore annulus filled with mud */}
                <rect x="84" y="34" width="112" height="222" fill="url(#wcMudGrad)" />
                {/* Upper casing walls */}
                <rect x="82" y="34" width="5" height="122" fill="#cbd5e1" />
                <rect x="193" y="34" width="5" height="122" fill="#cbd5e1" />
                {/* Shoe triangles */}
                <polygon points="82,156 87,156 82,165" fill="#f8fafc" />
                <polygon points="193,156 198,156 198,165" fill="#f8fafc" />

                {/* Drill string */}
                <rect x="131" y="22" width="18" height="224" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
                {/* Bit */}
                <rect x="125" y="246" width="30" height="10" rx="2" fill="#eab308" />

                {/* Fracture cracks when BHP >= P_frac */}
                {balanceStatus.mode === 'fracture' && (
                  <g stroke="#fb7185" strokeWidth="2.2" fill="none">
                    <path d="M84,205 L56,198 L40,208 L22,201" />
                    <path d="M196,210 L226,200 L244,212 L264,205" />
                  </g>
                )}

                {/* Influx bubbles when underbalanced */}
                {balanceStatus.mode === 'underbalanced' && (
                  <g fill="#fbbf24" opacity="0.9">
                    <circle cx="96" cy="216" r="4" />
                    <circle cx="106" cy="196" r="3.5" />
                    <circle cx="184" cy="210" r="4" />
                    <circle cx="174" cy="184" r="3.2" />
                    {!reducedMotion && (
                      <circle cx="102" cy="170" r="3">
                        <animate attributeName="cy" values="232;120" dur="2.6s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )}

                {/* Pressure balance arrows inside reservoir interval */}
                {/* Outward hydrostatic arrows (blue/rose) */}
                <line
                  x1="126"
                  y1="216"
                  x2={126 - mudArrow}
                  y2="216"
                  stroke={balanceStatus.mode === 'fracture' ? '#fb7185' : '#38bdf8'}
                  strokeWidth="2.6"
                  markerEnd={balanceStatus.mode === 'fracture' ? 'url(#arrRose)' : 'url(#arrBlue)'}
                />
                <line
                  x1="154"
                  y1="216"
                  x2={154 + mudArrow}
                  y2="216"
                  stroke={balanceStatus.mode === 'fracture' ? '#fb7185' : '#38bdf8'}
                  strokeWidth="2.6"
                  markerEnd={balanceStatus.mode === 'fracture' ? 'url(#arrRose)' : 'url(#arrBlue)'}
                />
                {/* Inward pore pressure arrows (amber) */}
                <line
                  x1="50"
                  y1="234"
                  x2={50 + formArrow}
                  y2="234"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                  markerEnd="url(#arrAmber)"
                />
                <line
                  x1="230"
                  y1="234"
                  x2={230 - formArrow}
                  y2="234"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                  markerEnd="url(#arrAmber)"
                />

                {/* Bottom summary bar */}
                <text x="140" y="276" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">
                  MW {mwGcm3.toFixed(2)} g/cm³ · P_h {pHydro.toFixed(1)} MPa · P_p {pPore.toFixed(1)} MPa
                </text>
              </svg>
            </div>

            {/* Live Pressure vs Depth chart */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-white">
                  Pressure vs. TVD Window Chart
                </span>
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono-tech">
                  <span className="text-amber-300">── Pore</span>
                  <span className="text-cyan-300">── Hydro</span>
                  <span className="text-emerald-300">┄┄ BHP</span>
                  <span className="text-rose-300">── Frac</span>
                </div>
              </div>

              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto block" role="img" aria-label="Pressure versus TVD chart showing safe mud weight window">
                {/* Grid */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const gx = padL + t * plotW;
                  const gy = padT + t * plotH;
                  return (
                    <g key={t}>
                      <line x1={gx} y1={padT} x2={gx} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                      <line x1={padL} y1={gy} x2={padL + plotW} y2={gy} stroke="#1e293b" strokeWidth="1" />
                      <text x={gx} y={chartH - 18} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                        {(t * maxP).toFixed(0)}
                      </text>
                      <text x={padL - 6} y={gy + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
                        {(t * maxD).toFixed(0)}
                      </text>
                    </g>
                  );
                })}

                {/* Safe operating envelope */}
                <polygon points={safeWindowPoly} fill="#10b981" opacity="0.14" />

                {/* Lines */}
                <polyline points={poreLine} fill="none" stroke="#fbbf24" strokeWidth="2.2" />
                <polyline points={fracLine} fill="none" stroke="#fb7185" strokeWidth="2.2" />
                <polyline points={hydroLine} fill="none" stroke="#22d3ee" strokeWidth="2.6" />
                <polyline points={bhpLine} fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="5 3" />

                {/* End markers at selected TVD */}
                <circle cx={px(pPore)} cy={py(tvdM)} r="4" fill="#fbbf24" />
                <circle cx={px(pHydro)} cy={py(tvdM)} r="4.5" fill="#22d3ee" />
                <circle cx={px(pBhpDyn)} cy={py(tvdM)} r="3.5" fill="#34d399" />
                <circle cx={px(pFrac)} cy={py(tvdM)} r="4" fill="#fb7185" />

                {/* Axes labels */}
                <text x={padL + plotW / 2} y={chartH - 4} textAnchor="middle" fill="#94a3b8" fontSize="10">
                  Pressure (MPa)
                </text>
                <text
                  x={12}
                  y={padT + plotH / 2}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  transform={`rotate(-90 12 ${padT + plotH / 2})`}
                >
                  TVD (m)
                </text>
              </svg>
            </div>
          </div>

          {/* Interactive Controls & Live Readouts */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>BUCS-151H Section 13.5 Reference Presets</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WC_KICK_TOLERANCE_ROWS.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => applyPreset(row.id)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-slate-700 bg-slate-800 hover:border-cyan-400/50 text-slate-200 cursor-pointer whitespace-nowrap"
                  >
                    {row.sectionLabel.replace(' Hole Section', '')} · MW {row.mudWeightGcm3.toFixed(2)}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 font-mono-tech">{presetLabel}</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">TVD</span>
                  <span className="font-mono-tech text-white">{tvdM.toFixed(0)} m</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={4000}
                  step={10}
                  value={tvdM}
                  onChange={(e) => setTvdM(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Mud Wt.</span>
                  <span className="font-mono-tech text-cyan-300">{mwGcm3.toFixed(2)} g/cm³</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={2.6}
                  step={0.01}
                  value={mwGcm3}
                  onChange={(e) => setMwGcm3(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Pore EMW</span>
                  <span className="font-mono-tech text-amber-300">{poreEmw.toFixed(2)} g/cm³</span>
                </div>
                <input
                  type="range"
                  min={0.95}
                  max={2.45}
                  step={0.01}
                  value={poreEmw}
                  onChange={(e) => setPoreEmw(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Frac EMW</span>
                  <span className="font-mono-tech text-rose-300">{fracEmw.toFixed(2)} g/cm³</span>
                </div>
                <input
                  type="range"
                  min={1.15}
                  max={2.75}
                  step={0.01}
                  value={fracEmw}
                  onChange={(e) => setFracEmw(Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Ann. Fric.</span>
                  <span className="font-mono-tech text-emerald-300">{afpMpa.toFixed(1)} MPa</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.1}
                  value={afpMpa}
                  onChange={(e) => setAfpMpa(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </label>
            </div>

            {/* Balance readout banner */}
            <div className={`rounded-lg border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 ${balanceStatus.bg}`}>
              <div className="flex items-start gap-2.5 min-w-0">
                {balanceStatus.mode === 'overbalanced' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Activity className={`w-4 h-4 shrink-0 mt-0.5 ${balanceStatus.tone}`} />
                )}
                <div className="text-xs">
                  <div className={`font-bold ${balanceStatus.tone}`}>{balanceStatus.label}</div>
                  <div className="text-slate-300 mt-0.5">{balanceStatus.note}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-[11px] font-mono-tech shrink-0">
                <div>
                  <div className="text-slate-400">Overbalance</div>
                  <div className={overbalance >= 0 ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                    {overbalance >= 0 ? '+' : ''}
                    {overbalance.toFixed(2)} MPa
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Frac Margin</div>
                  <div className={fracMargin > 0 ? 'text-cyan-300 font-bold' : 'text-rose-300 font-bold'}>
                    {fracMargin >= 0 ? '+' : ''}
                    {fracMargin.toFixed(2)} MPa
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
