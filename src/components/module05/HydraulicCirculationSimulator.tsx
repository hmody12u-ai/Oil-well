import { useState } from 'react';
import { Droplets, MousePointerClick, Waves } from 'lucide-react';
import {
  HYDRAULIC_PART_GUIDES,
  HYDRAULIC_PART_ORDER,
  HYDRAULIC_SECTIONS,
} from '../../data/bucs151hModule05Data';
import type {
  HydraulicPartId,
  HydraulicSectionId,
  Module05AnimState,
  PressureLossCategoryId,
} from '../../types/module05';
import { HydraulicTagBadge } from './HydraulicTagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

interface HydraulicCirculationSimulatorProps {
  sectionId: HydraulicSectionId;
  anim: Module05AnimState;
  reducedMotion: boolean;
  onChangeSection?: (id: HydraulicSectionId) => void;
  highlightedLossPath?: PressureLossCategoryId | null;
}

// Helper: sample conceptual BUCS-151H trajectory (surface -> vertical -> build -> horizontal -> TD)
function sampleTrajectory(u: number): { x: number; y: number; nx: number; ny: number } {
  const c = Math.max(0, Math.min(1, u));
  if (c <= 0.30) {
    // Vertical
    const s = c / 0.30;
    return { x: 165, y: 112 + s * 116, nx: 1, ny: 0 };
  }
  if (c <= 0.56) {
    // Quadratic build curve from (165,228) control (165,336) to (298,336)
    const s = (c - 0.30) / 0.26;
    const inv = 1 - s;
    const x = inv * inv * 165 + 2 * inv * s * 165 + s * s * 298;
    const y = inv * inv * 228 + 2 * inv * s * 336 + s * s * 336;
    const dx = 2 * inv * (165 - 165) + 2 * s * (298 - 165);
    const dy = 2 * inv * (336 - 228) + 2 * s * (336 - 336);
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, nx: -dy / len, ny: dx / len };
  }
  // Horizontal interval toward bit at TD
  const s = (c - 0.56) / 0.44;
  return { x: 298 + s * 498, y: 336, nx: 0, ny: -1 };
}

export function HydraulicCirculationSimulator({
  sectionId,
  anim,
  reducedMotion,
  onChangeSection,
  highlightedLossPath = null,
}: HydraulicCirculationSimulatorProps) {
  const [selectedPartId, setSelectedPartId] = useState<HydraulicPartId>('annulus_return');
  const sec = HYDRAULIC_SECTIONS[sectionId];
  const part = HYDRAULIC_PART_GUIDES[selectedPartId];
  const isSixInch = sectionId === 'hyd-6-0';

  const t = reducedMotion ? 0 : anim.timeSec;
  const speedScale = isSixInch ? 0.72 : 1.0;

  // Dash offsets for downward internal mud & upward annular return flow
  const downDash = reducedMotion ? 0 : -((t * 72 * speedScale) % 36);
  const upDash = reducedMotion ? 0 : ((t * 50 * speedScale) % 36);
  const spinDeg = reducedMotion ? 0 : (t * (isSixInch ? 115 : 85)) % 360;

  // Path highlighting based on Pressure-Loss Explorer selection
  const hlString = highlightedLossPath === 'string_loss' || highlightedLossPath === 'system_loss';
  const hlAnnulus = highlightedLossPath === 'annulus_loss' || highlightedLossPath === 'system_loss';
  const hlBit = highlightedLossPath === 'bit_loss' || highlightedLossPath === 'system_loss';
  const hlPump = highlightedLossPath === 'max_pump' || highlightedLossPath === 'system_loss';

  const stringPath = 'M 165 112 L 165 228 Q 165 336 298 336 L 796 336';
  const bitEndX = isSixInch ? 796 : 566;
  const activeFluidPath = isSixInch
    ? 'M 165 112 L 165 228 Q 165 336 298 336 L 796 336'
    : 'M 165 112 L 165 228 Q 165 336 298 336 L 566 336';

  const maxU = isSixInch ? 1.0 : 0.74;

  // Animated cuttings traveling UP the annulus (from bit -> horizontal -> curve -> vertical -> surface)
  const cuttingSeeds = [0.0, 0.08, 0.17, 0.26, 0.35, 0.44, 0.53, 0.62, 0.71, 0.80, 0.89];
  const cuttings = cuttingSeeds.map((seed, idx) => {
    const prog = (seed + t * 0.095 * speedScale) % 1;
    const u = maxU * (1 - prog); // moves toward 0 (surface)
    const pt = sampleTrajectory(u);
    const side = idx % 2 === 0 ? 1 : -1;
    const laneOffset = (isSixInch ? 12 : 16) * side;
    const jitter = Math.sin(t * 2.5 + idx * 1.9) * 2.2;
    return {
      x: pt.x + pt.nx * (laneOffset + jitter),
      y: pt.y + pt.ny * (laneOffset + jitter),
      r: idx % 3 === 0 ? 3.2 : idx % 3 === 1 ? 2.4 : 1.9,
      key: idx,
    };
  });

  // Animated downward fluid pulses inside drill pipe
  const mudPulses = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((seed, idx) => {
    const prog = (seed + t * 0.15 * speedScale) % 1;
    const pt = sampleTrajectory(maxU * prog);
    return { x: pt.x, y: pt.y, key: idx };
  });

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/95">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Droplets className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Interactive 2D Hydraulic Circulation Simulator — BUCS-151H ({sec.shortLabel})
            </h3>
            <HydraulicTagBadge category="CONCEPTUAL VISUALIZATION" compact />
          </div>
          <p className="text-[11px] text-amber-200/90 flex items-center gap-1.5" dir="rtl">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>اضغط على أي جزء داخل دائرة التدوير (المضخة، أنبوب الوقوف، خيط الحفر، النوزلات، الفراغ الحلقي، سرير الفتات، الهزازات) لشرح الفيزياء خطوة بخطوة.</span>
          </p>
        </div>

        {onChangeSection && (
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['hyd-8-5', 'hyd-6-0'] as HydraulicSectionId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeSection(id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  sectionId === id
                    ? id === 'hyd-8-5'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {id === 'hyd-8-5' ? '8½" Hole' : '6" Hole'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main 2D SVG Circulation Scene */}
      <div className="bg-[#060c18] p-2 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 940 448"
          className="w-full h-auto select-none rounded-xl border border-slate-800/80"
          role="img"
          aria-label="Conceptual animated 2D drilling fluid circulation simulator for BUCS-151H showing downward flow inside drill string, bit nozzles, annular return flow, cuttings bed, and cross-section inset"
        >
          <OilfieldSvgDefs prefix="m5" />
          <defs>
            <filter id="m5Glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Atmospheric Sky, Desert Ridges & Engineered Gravel Pad */}
          <OilfieldBackdrop width={940} groundY={112} height={448} prefix="m5" />

          {/* Textured Geological Rock Strata */}
          {[
            { y: 112, h: 52, fill: '#5d462e', pat: 'sand', name: 'Shallow Sand' },
            { y: 164, h: 56, fill: '#3c434d', pat: 'shale', name: 'Upper Shale' },
            { y: 220, h: 48, fill: '#4f4a43', pat: 'limestone', name: 'Carbonate' },
            { y: 268, h: 34, fill: '#433b52', pat: 'anhydrite', name: 'Caprock Seal' },
            { y: 302, h: 68, fill: 'url(#m5-pay-zone)', pat: 'grainstone', name: 'Mishrif Reservoir' },
            { y: 370, h: 78, fill: '#2a2625', pat: 'shale', name: 'Lower Formation' },
          ].map((band) => (
            <g key={band.name}>
              <rect x="0" y={band.y} width="940" height={band.h} fill={band.fill} />
              <rect x="0" y={band.y} width="940" height={band.h} fill={`url(#m5-${band.pat})`} />
              <line x1="0" y1={band.y} x2="940" y2={band.y} stroke="#0f172a" strokeWidth="1.2" opacity="0.65" />
            </g>
          ))}
          <line x1="275" y1="302" x2="926" y2="302" stroke="#fbbf24" strokeWidth="1" strokeDasharray="6 4" opacity="0.72" />
          <line x1="275" y1="370" x2="926" y2="370" stroke="#fbbf24" strokeWidth="1" strokeDasharray="6 4" opacity="0.72" />
          <text x="920" y="317" textAnchor="end" fill="#fef08a" fontSize="9" fontFamily="monospace" fontWeight="700" opacity="0.92">
            BUCS-151H HORIZONTAL RESERVOIR INTERVAL
          </text>

          {/* === K-BRACED STEEL DERRICK === */}
          <LatticeDerrick
            cx={165}
            baseY={112}
            topY={26}
            baseHalfW={26}
            topHalfW={10}
            bays={4}
            deckY={98}
            prefix="m5"
          />
          <rect x="152" y="100" width="26" height="6" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
          <rect x="150" y="106" width="30" height="6" rx="1" fill="#991b1b" stroke="#fecaca" strokeWidth="0.6" />

          {/* === CLICKABLE 1: INDUSTRIAL TRIPLEX MUD PUMP SKID === */}
          <g
            transform="translate(18, 52)"
            className="cursor-pointer"
            onClick={() => setSelectedPartId('mud_pump')}
          >
            <ellipse cx="48" cy="59" rx="50" ry="3.5" fill="#020617" fillOpacity="0.65" />
            {/* Steel skid base */}
            <rect x="0" y="48" width="96" height="9" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
            {/* Pump housing & manifold */}
            <rect
              x="4"
              y="10"
              width="88"
              height="38"
              rx="5"
              fill="url(#m5-steel-v)"
              stroke={selectedPartId === 'mud_pump' || hlPump ? '#ef4444' : '#38bdf8'}
              strokeWidth={selectedPartId === 'mud_pump' || hlPump ? 2.4 : 1.5}
              filter={hlPump ? 'url(#m5Glow)' : undefined}
            />
            {/* Three triplex fluid-end cylinders */}
            {[14, 28, 42].map((cxPos) => (
              <rect key={cxPos} x={cxPos} y="16" width="10" height="16" rx="2" fill="url(#m5-amber-metal)" stroke="#451a03" strokeWidth="0.7" />
            ))}
            {/* Rotating flywheel + pressure gauge */}
            <circle cx="72" cy="28" r="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <line
              x1={72 - Math.cos(t * 6) * 9}
              y1={28 - Math.sin(t * 6) * 9}
              x2={72 + Math.cos(t * 6) * 9}
              y2={28 + Math.sin(t * 6) * 9}
              stroke="#fbbf24"
              strokeWidth="2"
            />
            <text x="48" y="43" textAnchor="middle" fill="#e0f2fe" fontSize="7.4" fontFamily="monospace" fontWeight="bold">
              {isSixInch ? '800 L/min' : '1500 L/min'}
            </text>
            <text x="48" y="4" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="bold">
              TRIPLEX PUMP
            </text>
          </g>

          {/* === CLICKABLE 2: STANDPIPE LINE (Pump -> Rig) === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('standpipe')}
          >
            <path
              d="M 110 78 L 128 78 L 128 40 L 165 40 L 165 112"
              fill="none"
              stroke={selectedPartId === 'standpipe' || hlPump ? '#60a5fa' : '#475569'}
              strokeWidth={selectedPartId === 'standpipe' || hlPump ? 7.5 : 6}
              strokeLinejoin="round"
            />
            <path
              d="M 110 78 L 128 78 L 128 40 L 165 40 L 165 112"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M 110 78 L 128 78 L 128 40 L 165 40 L 165 112"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.6"
              strokeDasharray="8 8"
              strokeDashoffset={downDash}
            />
            <rect x="64" y="18" width="132" height="17" rx="3" fill="#0f172a" fillOpacity="0.86" stroke="#38bdf8" strokeWidth="0.8" />
            <text x="130" y="30" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="monospace" fontWeight="bold">
              SPP: {isSixInch ? '3277.6 psi' : '1267.6–2639.3 psi'}
            </text>
          </g>

          {/* === CLICKABLE 3: SURFACE RETURN LINE & DUAL-DECK SHALE SHAKER === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('surface_return')}
          >
            <path
              d="M 183 112 L 183 92 L 222 92"
              fill="none"
              stroke="#475569"
              strokeWidth="6.5"
            />
            <path
              d="M 183 112 L 183 92 L 222 92"
              fill="none"
              stroke={selectedPartId === 'surface_return' ? '#22d3ee' : '#22c55e'}
              strokeWidth="3"
            />
            <path
              d="M 183 112 L 183 92 L 222 92"
              fill="none"
              stroke="#dcfce7"
              strokeWidth="1.4"
              strokeDasharray="7 7"
              strokeDashoffset={upDash}
            />
            <g transform={`translate(216, ${58 + Math.sin(t * 24) * 1.1})`}>
              <rect
                x="0"
                y="6"
                width="108"
                height="44"
                rx="5"
                fill="url(#m5-steel-v)"
                stroke={selectedPartId === 'surface_return' ? '#22d3ee' : '#10b981'}
                strokeWidth={selectedPartId === 'surface_return' ? 2.2 : 1.4}
              />
              {/* Tilted vibrating screen decks */}
              <line x1="10" y1="22" x2="98" y2="30" stroke="#fbbf24" strokeWidth="3" strokeDasharray="5 2.5" />
              <line x1="10" y1="30" x2="98" y2="38" stroke="#94a3b8" strokeWidth="1.6" />
              {/* Filtered return fluid pool */}
              <rect x="8" y="39" width="84" height="8" rx="1" fill="url(#m5-teal-mud)" opacity="0.88" />
              {/* Discharged cuttings dots */}
              <circle cx="104" cy="36" r="2.6" fill="#d97706" />
              <circle cx="109" cy="40" r="2.1" fill="#f59e0b" />
              <text x="54" y="16" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace" fontWeight="bold">
                SHALE SHAKER
              </text>
            </g>
          </g>

          {/* === WELLBORE OUTER WALL / FULL TRAJECTORY CONTEXT === */}
          <path
            d={stringPath}
            fill="none"
            stroke="#1e293b"
            strokeWidth="44"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* 7-inch Casing sleeve marker up to ~4,201 m (conceptual position x=556) */}
          <path
            d="M 165 112 L 165 228 Q 165 336 298 336 L 558 336"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="40"
            strokeOpacity="0.16"
          />
          <polygon points="556,315 556,325 565,320" fill="#f59e0b" opacity="0.9" />
          <polygon points="556,357 556,347 565,352" fill="#f59e0b" opacity="0.9" />

          {/* === CLICKABLE 4: ANNULUS RETURN FLOW SPACE === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('annulus_return')}
          >
            <path
              d={activeFluidPath}
              fill="none"
              stroke={hlAnnulus || selectedPartId === 'annulus_return' ? '#22c55e' : '#0f766e'}
              strokeWidth={isSixInch ? '34' : '40'}
              strokeLinecap="butt"
              opacity={hlAnnulus || selectedPartId === 'annulus_return' ? 0.42 : 0.25}
              filter={hlAnnulus ? 'url(#m5Glow)' : undefined}
            />
            <path
              d={activeFluidPath}
              fill="none"
              stroke="#4ade80"
              strokeWidth={isSixInch ? '28' : '34'}
              strokeDasharray="10 18"
              strokeDashoffset={upDash}
              opacity="0.18"
            />
          </g>

          {/* === CLICKABLE 5: HORIZONTAL CUTTINGS BED (conceptual educational effect) === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('cuttings_bed')}
          >
            <path
              d={`M 290 351 L ${bitEndX} 351`}
              fill="none"
              stroke="#d97706"
              strokeWidth={selectedPartId === 'cuttings_bed' ? '10' : '7'}
              strokeLinecap="round"
              opacity={isSixInch ? 0.78 : 0.52}
            />
            <path
              d={`M 290 351 L ${bitEndX} 351`}
              fill="none"
              stroke="#fde68a"
              strokeWidth="2.5"
              strokeDasharray="4 10"
              strokeDashoffset={upDash * 0.4}
              opacity="0.65"
            />
            <text x="418" y="384" textAnchor="middle" fill="#fbbf24" fontSize="8.8" fontFamily="monospace" fontWeight="bold">
              {selectedPartId === 'cuttings_bed' ? '▶ ' : ''}CUTTINGS BED TENDENCY (Low Side)
            </text>
          </g>

          {/* === CLICKABLE 6: DRILL STRING INTERNAL FLOW === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('drill_string_flow')}
          >
            <path
              d={activeFluidPath}
              fill="none"
              stroke="#0b1120"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d={activeFluidPath}
              fill="none"
              stroke={hlString || selectedPartId === 'drill_string_flow' ? '#e2e8f0' : '#94a3b8'}
              strokeWidth={hlString ? '11' : '9'}
              strokeLinecap="round"
              filter={hlString ? 'url(#m5Glow)' : undefined}
            />
            <path
              d={activeFluidPath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4.2"
              strokeDasharray="11 11"
              strokeDashoffset={downDash}
              opacity="0.95"
            />
          </g>

          {/* Downward clean mud beads inside drill pipe */}
          {mudPulses.map((p) => (
            <circle key={p.key} cx={p.x} cy={p.y} r="2.6" fill="#e0f2fe" pointerEvents="none" />
          ))}

          {/* Moving cuttings particles returning UP the annulus */}
          {cuttings.map((c) => (
            <circle
              key={c.key}
              cx={c.x}
              cy={c.y}
              r={c.r}
              fill="#f59e0b"
              stroke="#451a03"
              strokeWidth="0.6"
              pointerEvents="none"
            />
          ))}

          {/* === CLICKABLE 7: HORIZONTAL INTERVAL LABEL === */}
          <g
            className="cursor-pointer"
            onClick={() => setSelectedPartId('horizontal_interval')}
          >
            <rect
              x="606"
              y="266"
              width="216"
              height="32"
              rx="6"
              fill="#0f172a"
              stroke={selectedPartId === 'horizontal_interval' ? '#34d399' : '#059669'}
              strokeWidth={selectedPartId === 'horizontal_interval' ? 2 : 1}
            />
            <text x="714" y="280" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontFamily="monospace" fontWeight="bold">
              6&quot; HORIZONTAL: 4,203.6–4,563.9 m
            </text>
            <text x="714" y="292" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">
              Min Cleaning Q = 1.0349 m³/min
            </text>
          </g>

          {/* === CLICKABLE 8: BIT NOZZLES & JETTING === */}
          <g
            transform={`translate(${bitEndX}, 336)`}
            className="cursor-pointer"
            onClick={() => setSelectedPartId('bit_nozzles')}
          >
            {/* Animated nozzle jets */}
            <g opacity={reducedMotion ? 0.75 : 0.45 + 0.5 * Math.abs(Math.sin(t * 7))}>
              <line x1="12" y1="-5" x2="28" y2="-13" stroke={hlBit ? '#f0abfc' : '#38bdf8'} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="12" y1="5" x2="28" y2="13" stroke={hlBit ? '#f0abfc' : '#38bdf8'} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="12" y1="0" x2="32" y2="0" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
            </g>
            <polygon
              points="0,-10 14,-6 14,6 0,10"
              fill={hlBit || selectedPartId === 'bit_nozzles' ? '#e879f9' : '#38bdf8'}
              stroke="#ffffff"
              strokeWidth="1.2"
              filter={hlBit ? 'url(#m5Glow)' : undefined}
            />
            <text x="8" y="-17" textAnchor="middle" fill="#f0abfc" fontSize="8.6" fontFamily="monospace" fontWeight="bold">
              {isSixInch ? 'BIT 6×14' : 'BIT 5×16'}
            </text>
            <text x="8" y="26" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
              {isSixInch ? '22.91 m/s' : '39.47 m/s'}
            </text>
          </g>

          {/* === INSET: 2D ANNULUS CROSS-SECTION (Conceptual Pipe Rotation + Cuttings Bed) === */}
          <g transform="translate(362, 18)">
            <rect x="0" y="0" width="234" height="222" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            <text x="117" y="20" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace" fontWeight="bold">
              ANNULUS CROSS-SECTION
            </text>
            <text x="117" y="33" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              Horizontal Bed &amp; Pipe Rotation
            </text>

            {/* Well wall circle */}
            <circle cx="117" cy="120" r="70" fill="#071020" stroke={sec.accentHex} strokeWidth="3" />
            {/* Cuttings bed crescent on low side */}
            <path
              d="M 55 152 A 70 70 0 0 0 179 152 Q 117 166 55 152 Z"
              fill="#b45309"
              opacity="0.78"
            />
            {/* Multi-size suspended cuttings inside annulus */}
            {[
              { x: 76, y: 142, r: 3.2 },
              { x: 96, y: 164, r: 2.8 },
              { x: 138, y: 162, r: 3.1 },
              { x: 158, y: 144, r: 2.6 },
              { x: 164, y: 112, r: 2.1 },
              { x: 146, y: 80, r: 1.9 },
              { x: 78, y: 100, r: 2.2 },
              { x: 116, y: 175, r: 3.4 },
            ].map((dot, idx) => {
              const ang = (spinDeg * 0.6 + idx * 14) * (Math.PI / 180);
              const dx = Math.cos(ang) * 2.5;
              const dy = Math.sin(ang) * 2.0;
              return (
                <circle
                  key={idx}
                  cx={dot.x + dx}
                  cy={dot.y + dy}
                  r={dot.r}
                  fill="#fbbf24"
                  opacity="0.88"
                />
              );
            })}
            {/* Eccentric rotating drill pipe */}
            <g transform="translate(117, 130)">
              <circle cx="0" cy="0" r="34" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2.2" />
              <g transform={`rotate(${spinDeg})`}>
                <path
                  d="M -18 -4 A 18 18 0 1 1 14 -12"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <polygon points="16,-16 18,-7 9,-11" fill="#38bdf8" />
              </g>
              <text x="0" y="3" textAnchor="middle" fill="#cbd5e1" fontSize="7.2" fontFamily="monospace" fontWeight="bold">
                {isSixInch ? '30–60 rpm' : '35–40 rpm'}
              </text>
            </g>
            <text x="117" y="209" textAnchor="middle" fill="#fbbf24" fontSize="8.2" fontFamily="monospace">
              Low-side gravity settling (conceptual)
            </text>
          </g>

          {/* === RIGHT INFO PANEL: KEY SOURCE METRICS === */}
          <g transform="translate(626, 28)">
            <rect x="0" y="0" width="286" height="148" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
            <text x="14" y="22" fill={sec.accentHex} fontSize="10" fontFamily="monospace" fontWeight="bold">
              {sec.shortLabel.toUpperCase()} — SOURCE TABLE VALUES
            </text>
            <text x="14" y="44" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">
              Flow Rate: {isSixInch ? '800 L/min (0.800 m³/min)' : '1500 L/min (1.500 m³/min)'}
            </text>
            <text x="14" y="62" fill="#fbbf24" fontSize="9.2" fontFamily="monospace">
              Chart Min Clean: {sec.minCleaningFlowRateM3Min.toFixed(4)} m³/min
            </text>
            <text x="14" y="80" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">
              Mud Weight: {isSixInch ? '1.20 g/cm³' : '1.25 / 1.35 g/cm³'}
            </text>
            <text x="14" y="98" fill="#6ee7b7" fontSize="9.2" fontFamily="monospace">
              ECD Bottom: {isSixInch ? '1.32 g/cm³' : '1.33 / 1.51 g/cm³'}
            </text>
            <text x="14" y="116" fill="#e879f9" fontSize="9.2" fontFamily="monospace">
              Bit HHP: {isSixInch ? '6.24 HHP' : '36.17 / 39.06 HHP'}
            </text>
            <text x="14" y="134" fill="#94a3b8" fontSize="8.2" fontFamily="monospace">
              Min Ann. Vel.: {isSixInch ? '0.58 m/s (34.8 m/min)' : '1.09 m/s (65.4 m/min)'}
            </text>
          </g>

          {/* Bottom Legend Strip */}
          <g transform="translate(24, 404)">
            <rect x="0" y="0" width="892" height="30" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
            <line x1="16" y1="15" x2="36" y2="15" stroke="#38bdf8" strokeWidth="3.5" />
            <text x="44" y="18.5" fill="#cbd5e1" fontSize="9" fontFamily="monospace">Downward Fluid (String)</text>
            <line x1="196" y1="15" x2="216" y2="15" stroke="#22c55e" strokeWidth="3.5" />
            <text x="224" y="18.5" fill="#cbd5e1" fontSize="9" fontFamily="monospace">Upward Return (Annulus)</text>
            <circle cx="384" cy="15" r="4" fill="#f59e0b" />
            <text x="394" y="18.5" fill="#cbd5e1" fontSize="9" fontFamily="monospace">Cuttings (Conceptual)</text>
            <text x="878" y="18.5" textAnchor="end" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">
              Not to geometric scale · Educational visualization only
            </text>
          </g>
        </svg>
      </div>

      {/* Interactive Part Picker & Detailed Arabic + English Explanation Panel */}
      <div className="border-t border-slate-800 bg-slate-950 p-4 space-y-3" dir="rtl">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 ml-1">اضغط للشرح المفصل:</span>
          {HYDRAULIC_PART_ORDER.map((id) => {
            const g = HYDRAULIC_PART_GUIDES[id];
            const active = selectedPartId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedPartId(id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-white border-cyan-400/75'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {g.titleAr.split('(')[0].trim()}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-xl border bg-slate-900/80 p-4 space-y-3"
          style={{ borderColor: `${part.accentHex}66` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Waves className="w-4 h-4" style={{ color: part.accentHex }} />
              <h4 className="text-sm font-extrabold text-white">{part.titleAr}</h4>
            </div>
            <span className="text-[11px] font-mono-tech text-slate-400" dir="ltr">
              {part.titleEn}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
              <div className="font-bold text-sky-300">الوظيفة الواقعية</div>
              <p className="text-slate-300">{part.roleAr}</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
              <div className="font-bold text-emerald-300">ماذا يحدث فيزيائياً هنا؟</div>
              <p className="text-slate-300">{part.physicsAr}</p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
            <div className="text-xs font-bold text-white">خطوة بخطوة:</div>
            <ul className="space-y-1 list-disc list-inside text-xs text-slate-300">
              {part.stepsAr.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-200">
            <strong>مرجع BUCS-151H: </strong>
            {part.bucsValueAr}
          </div>
        </div>
      </div>
    </section>
  );
}
