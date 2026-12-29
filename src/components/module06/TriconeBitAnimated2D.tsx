import { useState } from 'react';
import { RotateCw, ZoomIn } from 'lucide-react';
import {
  MODULE06_META,
  TRICONE_COMPONENT_GUIDES,
} from '../../data/bucs151hModule06Data';
import type { Module06AnimState } from '../../types/module06';
import { BitTagBadge } from './BitTagBadge';

interface TriconeBitAnimated2DProps {
  anim: Module06AnimState;
  reducedMotion: boolean;
  compact?: boolean;
}

const CONE_POS_ANGLES = [90, 210, 330];

export function TriconeBitAnimated2D({
  anim,
  reducedMotion,
  compact = false,
}: TriconeBitAnimated2DProps) {
  const [selectedPart, setSelectedPart] = useState<string>('tri-cones');
  const [manualAngle, setManualAngle] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);

  const orbitDeg = reducedMotion ? 0 : (anim.timeSec * 36 + manualAngle) % 360;
  const coneSpinDeg = reducedMotion ? 0 : (anim.timeSec * 120 + manualAngle * 2) % 360;
  const flowPhase = reducedMotion ? 0 : anim.timeSec * 1.4;

  const activeGuide =
    TRICONE_COMPONENT_GUIDES.find((g) => g.id === selectedPart) ?? TRICONE_COMPONENT_GUIDES[0];

  const isSelected = (id: string) => selectedPart === id;

  return (
    <section className="bg-slate-900 border border-amber-500/35 rounded-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-amber-300">
              Tricone Drill Bit — Rolling &amp; Crushing Mechanism
            </h3>
            <BitTagBadge category="CONCEPTUAL VISUALIZATION" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            {MODULE06_META.conceptualLabel} · Independent three-cone rolling layout (not exact model CAD)
          </p>
        </div>
        {!compact && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
            <label className="flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono-tech">Rotate</span>
              <input
                type="range"
                min={0}
                max={360}
                value={manualAngle}
                onChange={(e) => setManualAngle(Number(e.target.value))}
                className="w-20 accent-amber-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono-tech">{Math.round(zoom * 100)}%</span>
              <input
                type="range"
                min={0.8}
                max={1.35}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-16 accent-amber-400 cursor-pointer"
              />
            </label>
          </div>
        )}
      </div>

      {/* Dual 2D SVG Canvas */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3 p-4 bg-[#070d19]`}>
        {/* Face View showing 3 independently rotating cones */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
          <div className="w-full flex items-center justify-between px-2 pt-1 text-[10px] font-mono-tech text-slate-400">
            <span>Bottom-Up Three-Cone View</span>
            <span className="text-amber-300">Orbit {Math.round(orbitDeg)}°</span>
          </div>
          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[290px] h-auto"
            role="img"
            aria-label="Conceptual 2D Tricone drill bit three-cone rolling view"
          >
            <defs>
              <radialGradient id="coneGrad" cx="45%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="65%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </radialGradient>
            </defs>

            {/* Outer conceptual borehole ring */}
            <circle cx="130" cy="110" r="88" fill="none" stroke="#334155" strokeDasharray="5 4" strokeWidth="1.5" />
            <circle cx="130" cy="110" r="78" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />

            <g transform={`translate(130 110) scale(${zoom}) rotate(${orbitDeg}) translate(-130 -110)`}>
              {/* Three-leg structural backing */}
              <circle
                cx="130"
                cy="110"
                r="60"
                fill="#1e293b"
                stroke={isSelected('tri-body') ? '#38bdf8' : '#475569'}
                strokeWidth={isSelected('tri-body') ? 3 : 1.5}
                className="cursor-pointer"
                onClick={() => setSelectedPart('tri-body')}
              />

              {/* Three independently rotating cones */}
              {CONE_POS_ANGLES.map((angle, i) => {
                const rad = (angle * Math.PI) / 180;
                const cx = 130 + Math.cos(rad) * 38;
                const cy = 110 + Math.sin(rad) * 38;
                const spinDir = i % 2 === 0 ? -1 : -1;
                return (
                  <g key={angle}>
                    {/* Cone body */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r="33"
                      fill="url(#coneGrad)"
                      stroke={isSelected('tri-cones') ? '#e0f2fe' : '#1d4ed8'}
                      strokeWidth={isSelected('tri-cones') ? 2.5 : 1.2}
                      className="cursor-pointer"
                      onClick={() => setSelectedPart('tri-cones')}
                    />
                    {/* Rotating schematic teeth rings */}
                    <g transform={`rotate(${coneSpinDeg * spinDir + i * 35} ${cx} ${cy})`}>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((tDeg) => {
                        const tr = (tDeg * Math.PI) / 180;
                        return (
                          <rect
                            key={tDeg}
                            x={cx + Math.cos(tr) * 20 - 3}
                            y={cy + Math.sin(tr) * 20 - 3}
                            width="6"
                            height="6"
                            rx="1"
                            fill="#f59e0b"
                            stroke={isSelected('tri-teeth') ? '#fff' : '#78350f'}
                            strokeWidth="0.8"
                            className="cursor-pointer"
                            onClick={() => setSelectedPart('tri-teeth')}
                          />
                        );
                      })}
                      {/* Inner bearing hub */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="10"
                        fill="#0f172a"
                        stroke={isSelected('tri-bearings') ? '#a78bfa' : '#64748b'}
                        strokeWidth={isSelected('tri-bearings') ? 2.5 : 1.2}
                        className="cursor-pointer"
                        onClick={() => setSelectedPart('tri-bearings')}
                      />
                    </g>
                    {/* Cone spin indicator arc */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r="14"
                      fill="none"
                      stroke="#bae6fd"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      pointerEvents="none"
                    />
                  </g>
                );
              })}

              {/* Fluid circulation pulses */}
              {[30, 150, 270].map((a) => {
                const rad = (a * Math.PI) / 180;
                const dist = 16 + ((flowPhase * 28) % 54);
                return (
                  <circle
                    key={a}
                    cx={130 + Math.cos(rad) * dist}
                    cy={110 + Math.sin(rad) * dist}
                    r="3.2"
                    fill="#10b981"
                    opacity={Math.max(0.2, 1 - dist / 74)}
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('tri-flow')}
                  />
                );
              })}
            </g>

            {/* Bit orbit label */}
            <path d="M 196 36 A 76 76 0 0 1 214 68" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
            <polygon points="214,68 208,61 217,59" fill="#f59e0b" />
            <text x="206" y="28" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontFamily="monospace">
              Bit Orbit
            </text>
          </svg>
        </div>

        {/* Side Profile: Rolling Crushing & Chipping Action */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
          <div className="w-full flex items-center justify-between px-2 pt-1 text-[10px] font-mono-tech text-slate-400">
            <span>Side Profile — Crushing Action</span>
            <span className="text-amber-300">Conceptual Rock</span>
          </div>
          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[290px] h-auto"
            role="img"
            aria-label="Conceptual 2D Tricone bit side profile crushing rock"
          >
            {/* Borehole walls */}
            <rect x="0" y="0" width="46" height="220" fill="#1e293b" />
            <rect x="214" y="0" width="46" height="220" fill="#1e293b" />

            {/* Conceptual Rock Formation bottom */}
            <rect x="46" y="168" width="168" height="52" fill="#3f3328" stroke="#78350f" strokeWidth="1" />
            <line x1="46" y1="184" x2="214" y2="184" stroke="#574738" strokeDasharray="6 4" />
            <text x="130" y="198" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="monospace">
              Crushing / Chipping Zone
            </text>

            {/* Bit Pin & Leg Body */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('tri-body')}>
              <rect
                x="108"
                y="14"
                width="44"
                height="50"
                rx="3"
                fill="#475569"
                stroke={isSelected('tri-body') ? '#38bdf8' : '#94a3b8'}
                strokeWidth={isSelected('tri-body') ? 2.5 : 1}
              />
              <path
                d="M 102 64 L 158 64 L 182 110 L 176 146 L 146 122 L 114 122 L 84 146 L 78 110 Z"
                fill="#1e3a8a"
                stroke={isSelected('tri-body') ? '#38bdf8' : '#60a5fa'}
                strokeWidth={isSelected('tri-body') ? 2.5 : 1.4}
              />
            </g>

            {/* Internal fluid channel downward */}
            <line
              x1="130"
              y1="14"
              x2="130"
              y2="136"
              stroke="#10b981"
              strokeWidth="4"
              strokeDasharray="10 8"
              strokeDashoffset={-flowPhase * 30}
            />

            {/* Two visible side rolling cones */}
            {[
              { cx: 100, cy: 146, dir: -1 },
              { cx: 160, cy: 146, dir: 1 },
            ].map((c, idx) => {
              const toothBob = reducedMotion ? 0 : Math.sin(anim.timeSec * 8 + idx * Math.PI) * 2.5;
              return (
                <g key={c.cx}>
                  <path
                    d={
                      idx === 0
                        ? 'M 80 132 L 122 146 L 114 166 L 78 158 Z'
                        : 'M 180 132 L 138 146 L 146 166 L 182 158 Z'
                    }
                    fill="#0284c7"
                    stroke={isSelected('tri-cones') ? '#e0f2fe' : '#1d4ed8'}
                    strokeWidth={isSelected('tri-cones') ? 2.4 : 1.2}
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('tri-cones')}
                  />
                  {/* Conceptual teeth/inserts */}
                  {[0, 1, 2].map((ti) => (
                    <polygon
                      key={ti}
                      points={`${c.cx - 12 + ti * 12},${162 + toothBob * (ti % 2 === 0 ? 1 : -1)} ${c.cx - 8 + ti * 12},${170 + toothBob * (ti % 2 === 0 ? 1 : -1)} ${c.cx - 16 + ti * 12},${170 + toothBob * (ti % 2 === 0 ? 1 : -1)}`}
                      fill="#f59e0b"
                      stroke={isSelected('tri-teeth') ? '#fff' : '#78350f'}
                      strokeWidth="0.9"
                      className="cursor-pointer"
                      onClick={() => setSelectedPart('tri-teeth')}
                    />
                  ))}
                  {/* Sealed bearing conceptual dot */}
                  <circle
                    cx={c.cx + (idx === 0 ? -4 : 4)}
                    cy="149"
                    r="5.5"
                    fill="#0f172a"
                    stroke={isSelected('tri-bearings') ? '#a78bfa' : '#cbd5e1'}
                    strokeWidth={isSelected('tri-bearings') ? 2.5 : 1.1}
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('tri-bearings')}
                  />
                </g>
              );
            })}

            {/* Fluid circulation arrows */}
            <g className="cursor-pointer" onClick={() => setSelectedPart('tri-flow')}>
              <line x1="126" y1="124" x2="72" y2="162" stroke="#10b981" strokeWidth="2.3" strokeDasharray="6 5" strokeDashoffset={-flowPhase * 28} />
              <line x1="134" y1="124" x2="188" y2="162" stroke="#10b981" strokeWidth="2.3" strokeDasharray="6 5" strokeDashoffset={-flowPhase * 28} />
            </g>

            {/* Rising crushed rock particles */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const t = (flowPhase * 0.42 + i * 0.16) % 1;
              const side = i % 2 === 0 ? 58 + (i % 3) * 5 : 196 + (i % 3) * 4;
              const y = 160 - t * 145;
              return (
                <rect
                  key={i}
                  x={side}
                  y={y}
                  width={5 + (i % 2)}
                  height={4 + (i % 2)}
                  rx="1"
                  fill="#fbbf24"
                  opacity={1 - t * 0.6}
                />
              );
            })}

            <text x="130" y="10" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">
              Fluid In ↓
            </text>
            <text x="64" y="24" textAnchor="middle" fill="#fcd34d" fontSize="8" fontFamily="monospace">
              ↑ Chips
            </text>
            <text x="196" y="24" textAnchor="middle" fill="#fcd34d" fontSize="8" fontFamily="monospace">
              ↑ Chips
            </text>
          </svg>
        </div>
      </div>

      {/* Clickable Component Inspector */}
      <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {TRICONE_COMPONENT_GUIDES.map((part) => (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedPart(part.id)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                selectedPart === part.id
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {part.name.replace(' (Conceptual)', '')}
            </button>
          ))}
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
          <div className="font-bold text-amber-200">{activeGuide.name}</div>
          <p className="text-slate-200 leading-relaxed">{activeGuide.role}</p>
          <p className="text-[11px] text-slate-400 leading-relaxed">{activeGuide.detail}</p>
        </div>
      </div>
    </section>
  );
}
