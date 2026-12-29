import { useState } from 'react';
import { Gauge } from 'lucide-react';
import type { M10AnimState } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';

type PressureBalanceCase = 'underbalanced' | 'balanced' | 'overbalanced';

const CASES: Record<
  PressureBalanceCase,
  { label: string; title: string; detail: string; accent: string; arrowScale: number }
> = {
  underbalanced: {
    label: 'Too Low (Conceptual)',
    title: 'Insufficient Hydrostatic Support',
    detail:
      'When hydrostatic pressure falls below formation pore pressure conceptually, formation fluids can tend to enter the wellbore and rock walls lose mechanical support.',
    accent: '#f43f5e',
    arrowScale: 0.55,
  },
  balanced: {
    label: 'Target Balance (Conceptual)',
    title: 'Controlled Pressure Window',
    detail:
      'Hydrostatic pressure counterbalances pore pressure safely while staying below formation breakdown resistance — representing the conceptual drilling pressure window.',
    accent: '#10b981',
    arrowScale: 1.0,
  },
  overbalanced: {
    label: 'Too High (Conceptual)',
    title: 'Excessive Hydrostatic Pressure',
    detail:
      'If fluid density is higher than needed conceptually, extra differential pressure can drive filtrate into permeable zones or increase risk of fracturing weak rock.',
    accent: '#f59e0b',
    arrowScale: 1.4,
  },
};

interface M10MudWeightConcept2DProps {
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10MudWeightConcept2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10MudWeightConcept2DProps) {
  const [balanceCase, setBalanceCase] = useState<PressureBalanceCase>('balanced');
  const active = CASES[balanceCase];
  const t = reducedMotion ? 0 : anim.timeSec;
  const pulse = Math.sin(t * 3.2) * 3;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Gauge className="w-4 h-4 text-amber-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                10.4 Mud Weight &amp; Hydrostatic Pressure Concept
              </h2>
              <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Qualitative explanation of how fluid density generates hydrostatic pressure with depth. No field mud-weight numbers or limits are shown.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CASES) as PressureBalanceCase[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setBalanceCase(k)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                  balanceCase === k
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {CASES[k].label}
              </button>
            ))}
          </div>
        </div>
        <M10AnimControlsBar
          label="Pressure Schematic"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-[#070d18] p-3 border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 460 280"
            className="w-full h-auto rounded-xl border border-slate-800"
            role="img"
            aria-label="Conceptual hydrostatic pressure versus formation pressure balance"
          >
            {/* Strata */}
            <rect x="0" y="0" width="460" height="280" fill="#3c3026" />
            <rect x="0" y="90" width="460" height="90" fill="#534232" />
            <rect x="0" y="180" width="460" height="100" fill="#2e2620" />

            {/* Wellbore Column */}
            <rect x="170" y="12" width="120" height="254" rx="6" fill="#0b1526" stroke="#b89b74" strokeWidth="3" />
            <rect x="174" y="20" width="112" height="242" fill="#0e7490" opacity="0.55" />

            {/* Depth Marker Arrows (Hydrostatic increases with depth) */}
            {[70, 145, 220].map((y, idx) => {
              const hydroLen = (18 + idx * 14) * active.arrowScale + pulse * 0.5;
              const poreLen = 22 + idx * 13;
              return (
                <g key={y}>
                  {/* Hydrostatic outward arrows */}
                  <line x1={230} y1={y} x2={230 - hydroLen} y2={y} stroke={active.accent} strokeWidth="3" />
                  <polygon points={`${230 - hydroLen - 6},${y} ${230 - hydroLen},${y - 4} ${230 - hydroLen},${y + 4}`} fill={active.accent} />
                  <line x1={230} y1={y} x2={230 + hydroLen} y2={y} stroke={active.accent} strokeWidth="3" />
                  <polygon points={`${230 + hydroLen + 6},${y} ${230 + hydroLen},${y - 4} ${230 + hydroLen},${y + 4}`} fill={active.accent} />

                  {/* Formation pore-pressure inward arrows */}
                  <line x1={164 - poreLen} y1={y} x2={164} y2={y} stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 3" />
                  <polygon points={`168,${y} 162,${y - 4} 162,${y + 4}`} fill="#94a3b8" />
                  <line x1={296 + poreLen} y1={y} x2={296} y2={y} stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 3" />
                  <polygon points={`292,${y} 298,${y - 4} 298,${y + 4}`} fill="#94a3b8" />

                  <text x="16" y={y + 4} fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">
                    {idx === 0 ? 'Shallow TVD' : idx === 1 ? 'Mid TVD' : 'Deeper TVD'}
                  </text>
                </g>
              );
            })}

            {/* Center label */}
            <rect x="128" y="236" width="204" height="24" rx="5" fill="#0f172a" opacity="0.92" />
            <text x="230" y="252" textAnchor="middle" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">
              Conceptual Balance — No Field Limits
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 p-4 bg-slate-900 flex flex-col justify-center gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
            <div className="text-[10.5px] font-mono-tech font-bold" style={{ color: active.accent }}>
              {active.label.toUpperCase()}
            </div>
            <h3 className="text-sm font-extrabold text-white">{active.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{active.detail}</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-300">
            <div className="font-bold text-white">Core Hydrostatic Relationship</div>
            <p className="leading-relaxed">
              Hydrostatic pressure depends on fluid density (Mud Weight) and true vertical depth (TVD), not on the width or shape of the hole.
            </p>
            <p className="text-[11px] text-amber-200/90 pt-1">
              Note: Table 10-1 states that mud-weight upper limits in 12-1/4&quot; and 8-1/2&quot; adjust to actual downhole drilling conditions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
