import { useState } from 'react';
import { RotateCw, ZoomIn } from 'lucide-react';
import {
  MODULE06_META,
  PDC_COMPONENT_GUIDES,
} from '../../data/bucs151hModule06Data';
import type { Module06AnimState } from '../../types/module06';
import { BitTagBadge } from './BitTagBadge';

interface PdcBitAnimated2DProps {
  anim: Module06AnimState;
  reducedMotion: boolean;
  compact?: boolean;
}

const CONCEPTUAL_WING_ANGLES = [0, 72, 144, 216, 288];

export function PdcBitAnimated2D({
  anim,
  reducedMotion,
  compact = false,
}: PdcBitAnimated2DProps) {
  const [selectedPart, setSelectedPart] = useState<string>('pdc-cutters');
  const [manualAngle, setManualAngle] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);

  const autoDeg = reducedMotion ? 0 : (anim.timeSec * 48) % 360;
  const totalDeg = (autoDeg + manualAngle) % 360;
  const flowPhase = reducedMotion ? 0 : anim.timeSec * 1.4;

  const activeGuide =
    PDC_COMPONENT_GUIDES.find((g) => g.id === selectedPart) ?? PDC_COMPONENT_GUIDES[0];

  const isSelected = (id: string) => selectedPart === id;

  return (
    <section className="bg-slate-900 border border-cyan-500/35 rounded-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-cyan-300">
              PDC Drill Bit — Shearing Mechanism
            </h3>
            <BitTagBadge category="CONCEPTUAL VISUALIZATION" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            {MODULE06_META.conceptualLabel} · Fixed cutter wings (not an exact model CAD drawing)
          </p>
        </div>
        {!compact && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
            <label className="flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono-tech">Rotate</span>
              <input
                type="range"
                min={0}
                max={360}
                value={manualAngle}
                onChange={(e) => setManualAngle(Number(e.target.value))}
                className="w-20 accent-cyan-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <ZoomIn className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono-tech">{Math.round(zoom * 100)}%</span>
              <input
                type="range"
                min={0.8}
                max={1.35}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-16 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>
        )}
      </div>

      {/* Dual 2D SVG Canvas */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3 p-4 bg-[#070d19]`}>
        {/* Face View */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
          <div className="w-full flex items-center justify-between px-2 pt-1 text-[10px] font-mono-tech text-slate-400">
            <span>Bottom-Up Face View</span>
            <span className="text-cyan-300">{Math.round(totalDeg)}°</span>
          </div>
          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[290px] h-auto"
            role="img"
            aria-label="Conceptual 2D PDC drill bit bottom-up face view"
          >
            <defs>
              <radialGradient id="pdcBodyGrad" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="70%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
              <linearGradient id="pdcWingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
            </defs>

            {/* Outer conceptual borehole ring */}
            <circle cx="130" cy="110" r="88" fill="none" stroke="#334155" strokeDasharray="5 4" strokeWidth="1.5" />
            <circle cx="130" cy="110" r="78" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />

            <g transform={`translate(130 110) scale(${zoom}) rotate(${totalDeg}) translate(-130 -110)`}>
              {/* Bit Body */}
              <circle
                cx="130"
                cy="110"
                r="62"
                fill="url(#pdcBodyGrad)"
                stroke={isSelected('pdc-body') ? '#f59e0b' : '#475569'}
                strokeWidth={isSelected('pdc-body') ? 3 : 1.5}
                className="cursor-pointer"
                onClick={() => setSelectedPart('pdc-body')}
              />

              {/* Conceptual Fixed Cutter Wings (illustrative schematic layout only) */}
              {CONCEPTUAL_WING_ANGLES.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 130 110)`}>
                  <path
                    d="M 122 100 Q 126 62 140 34 L 154 38 Q 142 66 138 102 Z"
                    fill="url(#pdcWingGrad)"
                    stroke={isSelected('pdc-wings') ? '#e0f2fe' : '#0c4a6e'}
                    strokeWidth={isSelected('pdc-wings') ? 2.2 : 1}
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('pdc-wings')}
                  />
                  {/* Conceptual shearing edge elements (not exact cutter count) */}
                  {[44, 57, 70, 83].map((cy, idx) => (
                    <circle
                      key={cy}
                      cx={139 - idx * 3.5}
                      cy={cy}
                      r="4"
                      fill="#e879f9"
                      stroke={isSelected('pdc-cutters') ? '#ffffff' : '#581c87'}
                      strokeWidth={isSelected('pdc-cutters') ? 1.8 : 0.9}
                      className="cursor-pointer"
                      onClick={() => setSelectedPart('pdc-cutters')}
                    />
                  ))}
                  {/* Conceptual Nozzle */}
                  <circle
                    cx="112"
                    cy="74"
                    r="5.5"
                    fill="#083344"
                    stroke={isSelected('pdc-nozzles') ? '#22d3ee' : '#06b6d4'}
                    strokeWidth={isSelected('pdc-nozzles') ? 2.5 : 1.3}
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('pdc-nozzles')}
                  />
                  {/* Fluid sweep arrow */}
                  <circle
                    cx={112 - ((flowPhase * 16 + idxOffset(deg)) % 22) * 0.65}
                    cy={74 - ((flowPhase * 16 + idxOffset(deg)) % 22) * 0.95}
                    r="2.2"
                    fill="#22d3ee"
                    opacity={Math.max(0.15, 1 - (((flowPhase * 16 + idxOffset(deg)) % 22) / 22))}
                    pointerEvents="none"
                  />
                </g>
              ))}

              {/* Center hub */}
              <circle
                cx="130"
                cy="110"
                r="14"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="1.5"
                className="cursor-pointer"
                onClick={() => setSelectedPart('pdc-body')}
              />
              <text x="130" y="113" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
                PDC
              </text>
            </g>

            {/* Rotation direction indicator */}
            <path d="M 196 36 A 76 76 0 0 1 214 68" fill="none" stroke="#22d3ee" strokeWidth="1.8" />
            <polygon points="214,68 208,61 217,59" fill="#22d3ee" />
            <text x="206" y="28" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">
              Rotation
            </text>
          </svg>
        </div>

        {/* Side Profile: Shearing on Conceptual Rock */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
          <div className="w-full flex items-center justify-between px-2 pt-1 text-[10px] font-mono-tech text-slate-400">
            <span>Side Profile — Shearing Action</span>
            <span className="text-fuchsia-300">Conceptual Rock</span>
          </div>
          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[290px] h-auto"
            role="img"
            aria-label="Conceptual 2D PDC bit side profile shearing rock"
          >
            {/* Borehole walls */}
            <rect x="0" y="0" width="46" height="220" fill="#1e293b" />
            <rect x="214" y="0" width="46" height="220" fill="#1e293b" />

            {/* Conceptual Rock Formation bottom */}
            <rect
              x="46"
              y="168"
              width="168"
              height="52"
              fill="#3f3328"
              stroke={isSelected('pdc-rock') ? '#f59e0b' : '#78350f'}
              strokeWidth={isSelected('pdc-rock') ? 2.5 : 1}
              className="cursor-pointer"
              onClick={() => setSelectedPart('pdc-rock')}
            />
            <line x1="46" y1="184" x2="214" y2="184" stroke="#574738" strokeDasharray="6 4" />
            <line x1="46" y1="201" x2="214" y2="201" stroke="#574738" strokeDasharray="4 6" />
            <text x="130" y="198" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace">
              Conceptual Rock Face
            </text>

            {/* Bit Shank & Body */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('pdc-body')}>
              <rect x="108" y="14" width="44" height="58" rx="3" fill="#475569" stroke={isSelected('pdc-body') ? '#f59e0b' : '#94a3b8'} strokeWidth={isSelected('pdc-body') ? 2.5 : 1} />
              <path d="M 102 72 L 158 72 L 180 120 L 176 156 L 84 156 L 80 120 Z" fill="#1e293b" stroke={isSelected('pdc-body') ? '#f59e0b' : '#64748b'} strokeWidth={isSelected('pdc-body') ? 2.5 : 1.5} />
            </g>

            {/* Internal mud channel downward */}
            <line
              x1="130"
              y1="14"
              x2="130"
              y2="132"
              stroke="#22d3ee"
              strokeWidth="4"
              strokeDasharray="10 8"
              strokeDashoffset={-flowPhase * 32}
            />

            {/* Conceptual Fixed Wings */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('pdc-wings')}>
              <path d="M 80 116 L 106 116 L 106 164 L 84 164 Z" fill="#0284c7" stroke={isSelected('pdc-wings') ? '#e0f2fe' : '#0369a1'} strokeWidth="1.2" />
              <path d="M 154 116 L 180 116 L 176 164 L 154 164 Z" fill="#0284c7" stroke={isSelected('pdc-wings') ? '#e0f2fe' : '#0369a1'} strokeWidth="1.2" />
              <rect x="116" y="138" width="28" height="28" rx="4" fill="#0ea5e9" stroke="#0c4a6e" />
            </g>

            {/* Shearing cutter interface dots oscillating slightly to show scraping */}
            {[88, 100, 122, 138, 160, 172].map((cx, i) => {
              const osc = reducedMotion ? 0 : Math.sin(anim.timeSec * 6 + i * 1.1) * 3;
              return (
                <circle
                  key={cx}
                  cx={cx + osc}
                  cy="165"
                  r="4.2"
                  fill="#e879f9"
                  stroke={isSelected('pdc-cutters') ? '#fff' : '#581c87'}
                  strokeWidth="1.2"
                  className="cursor-pointer"
                  onClick={() => setSelectedPart('pdc-cutters')}
                />
              );
            })}

            {/* Fluid jet sweep arrows */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('pdc-nozzles')}>
              <line x1="112" y1="128" x2="72" y2="162" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="6 5" strokeDashoffset={-flowPhase * 28} />
              <line x1="148" y1="128" x2="188" y2="162" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="6 5" strokeDashoffset={-flowPhase * 28} />
            </g>

            {/* Rising conceptual annular cuttings */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const t = (flowPhase * 0.45 + i * 0.17) % 1;
              const side = i % 2 === 0 ? 60 + (i % 3) * 5 : 194 + (i % 3) * 4;
              const y = 160 - t * 145;
              return (
                <circle
                  key={i}
                  cx={side}
                  cy={y}
                  r={3 + (i % 2)}
                  fill="#d97706"
                  opacity={1 - t * 0.6}
                />
              );
            })}

            {/* Downward / upward flow labels */}
            <text x="130" y="10" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">
              Fluid In ↓
            </text>
            <text x="64" y="24" textAnchor="middle" fill="#fcd34d" fontSize="8" fontFamily="monospace">
              ↑ Cuttings
            </text>
            <text x="196" y="24" textAnchor="middle" fill="#fcd34d" fontSize="8" fontFamily="monospace">
              ↑ Cuttings
            </text>
          </svg>
        </div>
      </div>

      {/* Clickable Component Inspector */}
      <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {PDC_COMPONENT_GUIDES.map((part) => (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedPart(part.id)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                selectedPart === part.id
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {part.name.replace(' (Conceptual)', '')}
            </button>
          ))}
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
          <div className="font-bold text-cyan-200">{activeGuide.name}</div>
          <p className="text-slate-200 leading-relaxed">{activeGuide.role}</p>
          <p className="text-[11px] text-slate-400 leading-relaxed">{activeGuide.detail}</p>
        </div>
      </div>
    </section>
  );
}

function idxOffset(deg: number): number {
  return (deg / 72) * 4.4;
}
