import { ArrowDown, Compass, Droplets, RotateCw } from 'lucide-react';
import {
  M8_HOLE_SIZES,
  M8_HOLE_SIZE_LIST,
} from '../../data/bucs151hModule08Data';
import type {
  M8AnimState,
  M8BitType,
  M8ConceptFocus,
  M8HoleSizeId,
} from '../../types/module08';
import { M8AnimControlsBar } from './M8AnimControlsBar';
import { M8TagBadge } from './M8TagBadge';
import { OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface M8InteractiveDrilling2DProps {
  holeSizeId: M8HoleSizeId;
  onSelectHoleSize: (sz: M8HoleSizeId) => void;
  bitType: M8BitType;
  onSelectBitType: (bt: M8BitType) => void;
  focus: M8ConceptFocus;
  onSelectFocus: (f: M8ConceptFocus) => void;
  anim: M8AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

const FOCUS_META: Record<
  M8ConceptFocus,
  { title: string; badge: string; text: string; bullets: string[] }
> = {
  all: {
    title: 'Integrated Conceptual Drilling Loop',
    badge: 'text-cyan-300',
    text: 'All three foundational concepts work together inside the borehole: axial load engages the bit at bottomhole (WOB), rotation drives the cutting structure (RPM), and drilling fluid sweeps cuttings upward through the annulus (Flow Rate).',
    bullets: [
      'Not to scale — visual borehole width changes only to distinguish hole-size categories.',
      'No numeric WOB, RPM, flow rate, or pressure readings are calculated or simulated.',
      'Use the focus selector above to highlight any individual engineering concept.',
    ],
  },
  wob: {
    title: 'WOB Highlight — Conceptual Axial Load',
    badge: 'text-amber-300',
    text: 'Amber downward arrows illustrate the axial force transmitted down the heavy collar section to keep the bit in contact with bottomhole rock or cement accessories.',
    bullets: [
      'Actual WOB is a complex wellsite measurement derived at surface/downhole — not a visual arrow count.',
      'Source table lists WOB under unit category kN; numeric ranges are intentionally omitted here.',
      'Different remarks ("Drill Cement & Accessories" vs. "Drill Ahead") involve distinct contact conditions.',
    ],
  },
  rpm: {
    title: 'RPM Highlight — Conceptual Rotary Motion',
    badge: 'text-fuchsia-300',
    text: 'The rotating helical stripes along the drill string and the top directional arrow illustrate rotary motion transferring angular movement to the bit face.',
    bullets: [
      'PDC bit: fixed blades rotate as one rigid body to shear rock continuously.',
      'Tri-cone bit: bit body rotates while three cones roll independently to crush rock.',
      'Source table lists RPM under unit category rpm; numeric ranges are intentionally omitted here.',
    ],
  },
  flow: {
    title: 'Flow Rate Highlight — Conceptual Circulation',
    badge: 'text-sky-300',
    text: 'Cyan fluid pulses move downward inside the hollow drill string, exit conceptually across the bit face/nozzles, and lift rock cuttings upward through the outer annular space.',
    bullets: [
      'Downflow (inside pipe) and return flow (annulus) are shown with distinct directional arrows.',
      'Hole-size selection visually illustrates how annular clearance differs across sections.',
      'Source table lists Flow Rate under unit category L/min; numeric ranges are intentionally omitted here.',
    ],
  },
};

export function M8InteractiveDrilling2D({
  holeSizeId,
  onSelectHoleSize,
  bitType,
  onSelectBitType,
  focus,
  onSelectFocus,
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M8InteractiveDrilling2DProps) {
  const hole = M8_HOLE_SIZES[holeSizeId];
  const focusInfo = FOCUS_META[focus];

  // Visual geometry scaling strictly for conceptual clarity (NOT to physical scale)
  const centerX = 210;
  const boreHalfW = Math.round(62 + hole.boreScale * 44); // 86 to 106
  const boreLeft = centerX - boreHalfW;
  const boreRight = centerX + boreHalfW;
  const boreWidth = boreHalfW * 2;
  const pipeHalfW = Math.round(18 + hole.boreScale * 8);
  const collarHalfW = Math.round(24 + hole.boreScale * 10);

  // Smooth continuous phase values driven strictly by anim.timeSec
  const t = reducedMotion ? 0 : anim.timeSec;
  const downFlowOffset = -(t * 58);
  const upFlowOffset = t * 44;
  const rotPhase = (t * 1.45) % 1;
  const wobPulse = reducedMotion ? 0.85 : 0.48 + Math.sin(t * 4.2) * 0.42;
  const wobArrowShift = reducedMotion ? 0 : Math.sin(t * 4.2) * 6;
  const rockContactGlow = reducedMotion ? 0.55 : 0.35 + Math.sin(t * 5.2) * 0.25;
  const cutterShearShift = reducedMotion ? 0 : Math.sin(t * 7.5) * 3.5;

  // Opacity emphasis based on selected concept focus
  const wobOpacity = focus === 'all' || focus === 'wob' ? 1 : 0.16;
  const rpmOpacity = focus === 'all' || focus === 'rpm' ? 1 : 0.16;
  const flowOpacity = focus === 'all' || focus === 'flow' ? 1 : 0.16;

  // Strata layers (earthy sedimentary palette matching polished wellbore look)
  const strataColors = [
    '#6e5239',
    '#4a3c31',
    '#8a6b48',
    '#3d352e',
    '#795b3c',
    '#594a3d',
    '#6b6154',
    '#4b3d2f',
    '#91714b',
    '#3a322a',
    '#65513d',
    '#42362d',
    '#7d6245',
    '#312a24',
  ];

  // Cuttings particles rising cleanly along left & right annular paths
  const cuttings = Array.from({ length: 18 }).map((_, idx) => {
    const cycle = (t * 0.22 + idx * 0.19) % 1;
    const isLeft = idx % 2 === 0;
    const annWidth = boreHalfW - collarHalfW - 8;
    const laneOffset = ((idx * 17) % Math.max(8, annWidth)) + 4;
    const x = isLeft
      ? boreLeft + laneOffset + Math.sin(t * 2.2 + idx) * 2.5
      : boreRight - laneOffset + Math.cos(t * 2.2 + idx) * 2.5;
    const y = 392 - cycle * 336;
    const r = 2 + (idx % 3) * 0.9;
    return { idx, x, y, r, opacity: Math.min(1, (1 - cycle * 0.55) * flowOpacity) };
  });

  // Helical stripe bands creating convincing 3D cylinder rotation illusion
  const makeHelixStripes = (topY: number, bottomY: number, halfW: number, count: number) =>
    Array.from({ length: count }).map((_, i) => {
      const localPhase = (rotPhase + i / count) % 1;
      const sx = centerX - halfW + localPhase * (halfW * 2);
      const visibility = Math.sin(localPhase * Math.PI); // brightest in front center
      return (
        <line
          key={`hx-${topY}-${i}`}
          x1={sx}
          y1={topY}
          x2={Math.max(centerX - halfW, Math.min(centerX + halfW, sx + 12))}
          y2={bottomY}
          stroke={focus === 'rpm' ? '#f0abfc' : '#e2e8f0'}
          strokeWidth={focus === 'rpm' ? 2.4 : 1.5}
          opacity={Math.max(0.08, visibility * (focus === 'rpm' ? 0.9 : 0.42)) * rpmOpacity}
        />
      );
    });

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Top Toolbar */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Interactive 2D Drilling Parameters Simulator
              </h3>
              <M8TagBadge category="CONCEPTUAL VISUALIZATION" compact />
              <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              Visual conceptual illustration for BUCS-151H · Not live data · No numeric operating setpoints · Not to physical scale
            </p>
          </div>
          <span className={`text-[11px] font-mono-tech font-bold px-2.5 py-1 rounded-lg border ${hole.accentBorderClass} ${hole.accentBgClass} ${hole.accentTextClass}`}>
            {hole.display} · {bitType} Bit
          </span>
        </div>

        <M8AnimControlsBar
          label="2D Simulator"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      {/* Main Two-Zone Sandbox Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left/Top Stage: Interactive 2D SVG Canvas */}
        <div className="lg:col-span-7 bg-[#090d16] p-3 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col items-center">
          <svg
            viewBox="0 0 420 470"
            className="w-full max-w-[540px] h-auto rounded-xl border border-slate-800/90"
            role="img"
            aria-label={`Interactive 2D conceptual drilling animation showing ${hole.display} hole with ${bitType} bit`}
          >
            <OilfieldSvgDefs prefix="m8" />
            <defs>
              <linearGradient id="m8WellFluid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#171412" />
                <stop offset="22%" stopColor="#0f2537" />
                <stop offset="50%" stopColor="#0c192c" />
                <stop offset="78%" stopColor="#0f2537" />
                <stop offset="100%" stopColor="#171412" />
              </linearGradient>

              <linearGradient id="m8PipeMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="22%" stopColor="#64748b" />
                <stop offset="44%" stopColor="#f1f5f9" />
                <stop offset="68%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="m8CollarMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="22%" stopColor="#475569" />
                <stop offset="42%" stopColor="#e2e8f0" />
                <stop offset="64%" stopColor="#94a3b8" />
                <stop offset="88%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="m8GoldPdc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="28%" stopColor="#d97706" />
                <stop offset="50%" stopColor="#fde68a" />
                <stop offset="76%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>

              <linearGradient id="m8BlueTri" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#082f49" />
                <stop offset="28%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#7dd3fc" />
                <stop offset="76%" stopColor="#0369a1" />
                <stop offset="100%" stopColor="#082f49" />
              </linearGradient>

              <radialGradient id="m8ContactGlow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <clipPath id="m8PipeClip">
                <rect x={centerX - pipeHalfW} y="44" width={pipeHalfW * 2} height="176" />
              </clipPath>
              <clipPath id="m8CollarClip">
                <rect x={centerX - collarHalfW} y="220" width={collarHalfW * 2} height="122" />
              </clipPath>
            </defs>

            {/* Layered Geological Strata Background with Lithology Patterns */}
            {strataColors.map((col, i) => {
              const sy = i * 32;
              const wave = (i % 2 === 0 ? 1 : -1) * 2.5;
              const pats = ['sand', 'shale', 'limestone', 'anhydrite', 'grainstone'];
              const pat = pats[i % pats.length];
              return (
                <g key={i}>
                  <path
                    d={`M0 ${sy} L420 ${sy + wave} L420 ${sy + 33} L0 ${sy + 33} Z`}
                    fill={col}
                  />
                  <path
                    d={`M0 ${sy} L420 ${sy + wave} L420 ${sy + 33} L0 ${sy + 33} Z`}
                    fill={`url(#m8-${pat})`}
                    opacity="0.72"
                  />
                  <line
                    x1="0"
                    y1={sy}
                    x2="420"
                    y2={sy + wave}
                    stroke="#0f172a"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                </g>
              );
            })}

            {/* Surface Rig Floor Cap & Steel BOP Collar */}
            <rect x="0" y="0" width="420" height="32" fill="url(#m8-sky)" />
            <rect x="0" y="28" width="420" height="5" fill="url(#m8-pad)" />
            <rect x={boreLeft - 14} y="0" width={boreWidth + 28} height="30" fill="url(#m8-steel-v)" stroke="#64748b" strokeWidth="1.2" />
            <rect x={centerX - 42} y="22" width="84" height="10" rx="2" fill="url(#m8-amber-metal)" stroke="#78350f" strokeWidth="0.9" />
            <rect x={centerX - 30} y="30" width="60" height="6" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
            <text x={centerX} y="15" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              Surface Reference · {hole.display} Wellbore
            </text>

            {/* Open Wellbore Cavity */}
            <rect x={boreLeft} y="32" width={boreWidth} height="378" fill="url(#m8WellFluid)" />
            {/* Rough inner rock walls */}
            <rect x={boreLeft - 6} y="32" width="7" height="378" fill="#a68662" opacity="0.82" />
            <rect x={boreRight - 1} y="32" width="7" height="378" fill="#a68662" opacity="0.82" />
            <polyline
              points={Array.from({ length: 28 })
                .map((_, i) => `${boreLeft + (i % 3 === 0 ? 2 : -1)},${32 + i * 14}`)
                .join(' ')}
              fill="none"
              stroke="#ead2b4"
              strokeWidth="1.2"
              opacity="0.45"
            />
            <polyline
              points={Array.from({ length: 28 })
                .map((_, i) => `${boreRight + (i % 3 === 0 ? -2 : 1)},${32 + i * 14}`)
                .join(' ')}
              fill="none"
              stroke="#ead2b4"
              strokeWidth="1.2"
              opacity="0.45"
            />

            {/* Bottomhole Formation Contact */}
            <path
              d={`M0 404 L${boreLeft} 404 L${boreLeft + 18} 413 L${centerX} 416 L${boreRight - 18} 413 L${boreRight} 404 L420 404 L420 470 L0 470 Z`}
              fill="#2c2219"
              stroke="#8c6d4d"
              strokeWidth="1.4"
            />
            <ellipse
              cx={centerX}
              cy="404"
              rx={Math.max(40, boreHalfW * 0.62)}
              ry="18"
              fill="url(#m8ContactGlow)"
              opacity={rockContactGlow}
            />
            <text x={centerX} y="438" textAnchor="middle" fill="#fde68a" fontSize="10" fontFamily="monospace" fontWeight="bold">
              Conceptual Rock / Formation Interface
            </text>
            <text x={centerX} y="454" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              Schematic Only · No Depth or Load Measurements Displayed
            </text>

            {/* Annular Upward Return Flow Streamlines */}
            <g opacity={flowOpacity}>
              {[boreLeft + 13, boreRight - 13].map((lx, idx) => (
                <g key={idx}>
                  <line
                    x1={lx}
                    y1="398"
                    x2={lx}
                    y2="46"
                    stroke={focus === 'flow' ? '#38bdf8' : '#22d3ee'}
                    strokeWidth={focus === 'flow' ? 3 : 2}
                    strokeDasharray="10 12"
                    strokeDashoffset={upFlowOffset}
                    opacity="0.82"
                  />
                  <polygon points={`${lx},42 ${lx - 4.5},52 ${lx + 4.5},52`} fill="#38bdf8" />
                </g>
              ))}
              {/* Return flow side labels */}
              <rect x={boreLeft - 68} y="156" width="60" height="32" rx="6" fill="#082f49" stroke="#38bdf8" strokeWidth="1" />
              <text x={boreLeft - 38} y="170" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="bold">
                ↑ RETURN
              </text>
              <text x={boreLeft - 38} y="181" textAnchor="middle" fill="#e0f2fe" fontSize="7.5" fontFamily="monospace">
                Annulus
              </text>
            </g>

            {/* Animated Cuttings Particles Rising in Annulus */}
            {cuttings.map((c) => (
              <circle
                key={c.idx}
                cx={c.x}
                cy={c.y}
                r={c.r}
                fill="#d6b48c"
                stroke="#78350f"
                strokeWidth="0.6"
                opacity={c.opacity}
              />
            ))}

            {/* Drill Pipe Body */}
            <rect
              x={centerX - pipeHalfW}
              y="32"
              width={pipeHalfW * 2}
              height="188"
              fill="url(#m8PipeMetal)"
              stroke="#475569"
              strokeWidth="1"
            />
            {/* Rotating helical stripes on Drill Pipe */}
            <g clipPath="url(#m8PipeClip)">{makeHelixStripes(44, 220, pipeHalfW, 5)}</g>
            {/* Tool joints */}
            {[84, 150, 214].map((jy) => (
              <rect
                key={jy}
                x={centerX - pipeHalfW - 3}
                y={jy}
                width={(pipeHalfW + 3) * 2}
                height="9"
                rx="1.5"
                fill="url(#m8CollarMetal)"
                stroke="#334155"
                strokeWidth="0.8"
              />
            ))}

            {/* Drill Collar Body (Heavier Section above Bit) */}
            <rect
              x={centerX - collarHalfW}
              y="220"
              width={collarHalfW * 2}
              height="122"
              fill="url(#m8CollarMetal)"
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            {/* Rotating helical stripes on Drill Collar */}
            <g clipPath="url(#m8CollarClip)">{makeHelixStripes(220, 342, collarHalfW, 6)}</g>

            {/* Internal Downflow Fluid Channel */}
            <g opacity={flowOpacity}>
              <rect x={centerX - 6} y="32" width="12" height="318" fill="#082f49" fillOpacity="0.82" />
              <line
                x1={centerX}
                y1="38"
                x2={centerX}
                y2="348"
                stroke="#38bdf8"
                strokeWidth={focus === 'flow' ? 4 : 3}
                strokeDasharray="10 10"
                strokeDashoffset={downFlowOffset}
              />
              <polygon points={`${centerX},354 ${centerX - 5},343 ${centerX + 5},343`} fill="#7dd3fc" />

              {/* Conceptual Nozzle Jetting Outward Under Bit */}
              <line
                x1={centerX - 10}
                y1="364"
                x2={boreLeft + 16}
                y2="399"
                stroke="#38bdf8"
                strokeWidth={focus === 'flow' ? 3 : 2.2}
                strokeDasharray="6 6"
                strokeDashoffset={downFlowOffset}
              />
              <line
                x1={centerX + 10}
                y1="364"
                x2={boreRight - 16}
                y2="399"
                stroke="#38bdf8"
                strokeWidth={focus === 'flow' ? 3 : 2.2}
                strokeDasharray="6 6"
                strokeDashoffset={downFlowOffset}
              />

              {/* Downflow label */}
              <rect x={boreRight + 8} y="122" width="66" height="32" rx="6" fill="#082f49" stroke="#38bdf8" strokeWidth="1" />
              <text x={boreRight + 41} y="136" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="bold">
                ↓ FLUID IN
              </text>
              <text x={boreRight + 41} y="147" textAnchor="middle" fill="#e0f2fe" fontSize="7.5" fontFamily="monospace">
                Inside String
              </text>
            </g>

            {/* Selectable Bit Rendering (PDC vs Tri-cone) */}
            {bitType === 'PDC' ? (
              <g>
                {/* Shank */}
                <rect x={centerX - 18} y="342" width="36" height="14" rx="2" fill="url(#m8CollarMetal)" stroke="#94a3b8" strokeWidth="1" />
                {/* Gold Fixed-Blade PDC Body */}
                <path
                  d={`M${centerX - 38} 356 L${centerX + 38} 356 L${centerX + 44} 382 L${centerX + 30} 404 L${centerX - 30} 404 L${centerX - 44} 382 Z`}
                  fill="url(#m8GoldPdc)"
                  stroke={focus === 'rpm' ? '#f0abfc' : '#fde68a'}
                  strokeWidth={focus === 'rpm' ? 2.2 : 1.4}
                />
                {/* Moving blade ribs illustrating rotation */}
                {[-26, -8, 10, 28].map((bx, bi) => {
                  const slide = reducedMotion ? 0 : Math.sin(t * 5 + bi * 1.4) * 5;
                  return (
                    <line
                      key={bi}
                      x1={centerX + bx + slide * 0.4}
                      y1="357"
                      x2={centerX + bx * 0.88 + slide}
                      y2="402"
                      stroke={bi % 2 === 0 ? '#78350f' : '#fef08a'}
                      strokeWidth="2.2"
                      opacity="0.72"
                    />
                  );
                })}
                {/* Fixed PDC cutters shearing rock */}
                {[-32, -20, -8, 8, 20, 32].map((cx, ci) => (
                  <circle
                    key={ci}
                    cx={centerX + cx + cutterShearShift * (ci % 2 === 0 ? 1 : -1) * 0.6}
                    cy={ci === 0 || ci === 5 ? 393 : 402}
                    r="4.5"
                    fill="#18181b"
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                ))}
              </g>
            ) : (
              <g>
                {/* Shank */}
                <rect x={centerX - 18} y="342" width="36" height="12" rx="2" fill="url(#m8CollarMetal)" stroke="#94a3b8" strokeWidth="1" />
                {/* Blue Tri-cone Legs */}
                <path
                  d={`M${centerX - 36} 354 L${centerX + 36} 354 L${centerX + 42} 374 L${centerX - 42} 374 Z`}
                  fill="url(#m8BlueTri)"
                  stroke={focus === 'rpm' ? '#f0abfc' : '#93c5fd'}
                  strokeWidth={focus === 'rpm' ? 2.2 : 1.3}
                />
                {/* Three rotating toothed cones */}
                {[
                  { cx: centerX - 24, cy: 390, r: 15, dir: 1 },
                  { cx: centerX + 24, cy: 390, r: 15, dir: -1 },
                  { cx: centerX, cy: 393, r: 14, dir: 1 },
                ].map((cone, ci) => {
                  const deg = ((t * 140 * cone.dir) % 360 + 360) % 360;
                  return (
                    <g key={ci} transform={`translate(${cone.cx} ${cone.cy}) rotate(${deg})`}>
                      <circle r={cone.r} fill="url(#m8BlueTri)" stroke="#fde68a" strokeWidth="1.2" />
                      {[0, 60, 120, 180, 240, 300].map((a) => {
                        const rad = (a * Math.PI) / 180;
                        return (
                          <circle
                            key={a}
                            cx={Math.cos(rad) * (cone.r - 4)}
                            cy={Math.sin(rad) * (cone.r - 4)}
                            r="2.4"
                            fill="#f8fafc"
                            stroke="#0f172a"
                            strokeWidth="0.6"
                          />
                        );
                      })}
                      <circle r="3.5" fill="#0f172a" stroke="#7dd3fc" strokeWidth="0.9" />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Conceptual WOB Axial Load Arrows (No numeric values) */}
            <g opacity={wobOpacity}>
              {[centerX - collarHalfW - 14, centerX + collarHalfW + 14].map((ax, idx) => (
                <g key={idx} transform={`translate(0 ${wobArrowShift})`} opacity={0.7 + wobPulse * 0.3}>
                  <line x1={ax} y1="242" x2={ax} y2="322" stroke="#f59e0b" strokeWidth={focus === 'wob' ? 4 : 3} />
                  <polygon points={`${ax},334 ${ax - 7},318 ${ax + 7},318`} fill="#fbbf24" />
                </g>
              ))}
              <rect x={boreRight + 8} y="268" width="66" height="34" rx="6" fill="#451a03" stroke="#f59e0b" strokeWidth="1.1" />
              <text x={boreRight + 41} y="282" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace" fontWeight="bold">
                ↓ WOB
              </text>
              <text x={boreRight + 41} y="294" textAnchor="middle" fill="#fef3c7" fontSize="7.2" fontFamily="monospace">
                Axial Load
              </text>
            </g>

            {/* Conceptual RPM Rotation Arc around Drill String */}
            <g opacity={rpmOpacity}>
              <path
                d={`M${centerX - 42} 76 A 42 12 0 1 0 ${centerX + 42} 76`}
                fill="none"
                stroke={focus === 'rpm' ? '#e879f9' : '#c084fc'}
                strokeWidth={focus === 'rpm' ? 3 : 2.2}
                strokeDasharray="6 4"
                strokeDashoffset={-(t * 28)}
              />
              <polygon
                points={`${centerX + 42},76 ${centerX + 34},69 ${centerX + 36},82`}
                fill="#e879f9"
              />
              <rect x={boreLeft - 68} y="62" width="60" height="32" rx="6" fill="#3b0764" stroke="#e879f9" strokeWidth="1" />
              <text x={boreLeft - 38} y="76" textAnchor="middle" fill="#f5d0fe" fontSize="8" fontFamily="monospace" fontWeight="bold">
                ↻ RPM
              </text>
              <text x={boreLeft - 38} y="87" textAnchor="middle" fill="#fae8ff" fontSize="7.2" fontFamily="monospace">
                Rotation
              </text>
            </g>

            {/* Concept legend pill top-right inside SVG */}
            <rect x="8" y="38" width="90" height="18" rx="4" fill="#0f172a" fillOpacity="0.88" stroke="#334155" strokeWidth="0.9" />
            <text x="53" y="50" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">
              {bitType === 'PDC' ? 'PDC Shear' : 'Tri-cone Crush'}
            </text>
          </svg>
        </div>

        {/* Right Side: Interactive Selectors & Contextual Explanation */}
        <div className="lg:col-span-5 p-4 flex flex-col gap-3.5 bg-slate-900">
          {/* Concept Highlight Focus */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300">
              Highlight Engineering Concept
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all' as const, label: 'All Concepts', icon: Compass, activeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60' },
                { id: 'wob' as const, label: 'WOB (Axial Load)', icon: ArrowDown, activeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/60' },
                { id: 'rpm' as const, label: 'RPM (Rotation)', icon: RotateCw, activeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/60' },
                { id: 'flow' as const, label: 'Flow Rate', icon: Droplets, activeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/60' },
              ].map((item) => {
                const Icon = item.icon;
                const active = focus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectFocus(item.id)}
                    className={`px-2.5 py-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                      active
                        ? item.activeClass
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selectable Bit Type */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300">
              Select Bit Illustration
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['PDC', 'Tri-cone'] as M8BitType[]).map((bt) => {
                const active = bitType === bt;
                return (
                  <button
                    key={bt}
                    type="button"
                    onClick={() => onSelectBitType(bt)}
                    className={`px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? bt === 'PDC'
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{bt} Bit</div>
                    <div className="text-[10px] opacity-80">
                      {bt === 'PDC' ? 'Fixed blade shearing' : '3 rolling cones crushing'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selectable Hole-Size Category */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300">
              Select Hole-Size Category (Visual Width Only)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {M8_HOLE_SIZE_LIST.map((h) => {
                const active = holeSizeId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onSelectHoleSize(h.id)}
                    className={`px-2.5 py-1.5 rounded-lg border font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? `${h.accentBgClass} ${h.accentBorderClass} ${h.accentTextClass}`
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {h.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[10.5px] text-slate-400 leading-snug">
              {hole.display} ({hole.depthInterval}) · {hole.bitTypesInTable.join(' & ')} listed in Table 8-1 ({hole.rowCount} rows)
            </p>
          </div>

          {/* Focused Concept Explanation Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 mt-auto">
            <div className={`text-xs font-extrabold ${focusInfo.badge}`}>
              {focusInfo.title}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{focusInfo.text}</p>
            <ul className="space-y-1 text-[11px] text-slate-400 list-disc list-inside leading-snug">
              {focusInfo.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
