import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { M10AnimState, M10StabilityScenarioId } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';

const SCENARIOS: Record<
  M10StabilityScenarioId,
  { label: string; title: string; detail: string; accent: string }
> = {
  stable: {
    label: 'Stable Wellbore',
    title: 'In-Gauge, Supported Borehole Wall',
    detail:
      'Hydrostatic support, manageable filtration, and inhibitive chemistry concepts work together to keep sensitive shale walls relatively smooth and close to bit diameter.',
    accent: '#10b981',
  },
  hydration: {
    label: 'Shale Hydration',
    title: 'Water Uptake & Clay Swelling Concept',
    detail:
      'Reactive clay minerals can absorb water from an uninhibited filtrate, causing internal layers to swell inward toward the borehole and narrow the annular space.',
    accent: '#f59e0b',
  },
  dispersion: {
    label: 'Formation Dispersion',
    title: 'Fine Clay Release into Circulating Fluid',
    detail:
      'Hydrated clay fragments can break off and disperse into the mud as fine reactive solids, which conceptually tends to thicken the fluid and elevate MBT trends.',
    accent: '#38bdf8',
  },
  caving: {
    label: 'Caving & Instability',
    title: 'Borehole Wall Spalling & Enlargement',
    detail:
      'Weakened shale layers or insufficient wall support can allow angular rock fragments (cavings) to slough into the annulus, creating hole-cleaning challenges.',
    accent: '#f43f5e',
  },
  'mud-cake': {
    label: 'Filtration & Mud Cake',
    title: 'Thin Protective Filter Cake vs. Invasion',
    detail:
      'Across permeable zones, suspended solids deposit a thin, low-permeability mud cake conceptually limiting ongoing liquid filtrate invasion into surrounding rock.',
    accent: '#a78bfa',
  },
};

interface M10WellboreStability2DProps {
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10WellboreStability2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10WellboreStability2DProps) {
  const [scenario, setScenario] = useState<M10StabilityScenarioId>('stable');
  const active = SCENARIOS[scenario];
  const t = reducedMotion ? 0 : anim.timeSec;
  const swell = scenario === 'hydration' ? 10 + Math.sin(t * 2.5) * 4 : 0;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                10.7 Shale Inhibition &amp; Wellbore Stability (2D Concept)
              </h2>
              <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Simplified geological illustrations showing wellbore interaction concepts. No chemical treatment dosages or mixing recipes are provided.
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(SCENARIOS) as M10StabilityScenarioId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setScenario(id)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                  scenario === id
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {SCENARIOS[id].label}
              </button>
            ))}
          </div>
        </div>

        <M10AnimControlsBar
          label="Wellbore Stability"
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
            viewBox="0 0 460 270"
            className="w-full h-auto rounded-xl border border-slate-800"
            role="img"
            aria-label={`Conceptual wellbore stability schematic for ${active.label}`}
          >
            {/* Geological Shale Strata */}
            <rect x="0" y="0" width="460" height="270" fill="#463a31" />
            <rect x="0" y="88" width="460" height="90" fill="#5b4938" />
            <rect x="0" y="178" width="460" height="92" fill="#3a3129" />

            {/* Wellbore cavity shape varies by scenario */}
            {scenario === 'caving' ? (
              <path
                d="M170,12 L290,12 L290,74 L322,102 L310,136 L332,162 L292,188 L290,256 L170,256 L168,188 L130,156 L150,126 L138,96 L170,74 Z"
                fill="#0b1526"
                stroke="#f43f5e"
                strokeWidth="2.5"
              />
            ) : (
              <rect
                x={170 + swell}
                y="12"
                width={120 - swell * 2}
                height="244"
                rx="6"
                fill="#0b1526"
                stroke={active.accent}
                strokeWidth="2.5"
              />
            )}

            {/* Mud-cake wall layers */}
            {scenario === 'mud-cake' && (
              <g>
                <rect x="170" y="12" width="12" height="244" fill="#c4b5fd" opacity="0.8" />
                <rect x="278" y="12" width="12" height="244" fill="#c4b5fd" opacity="0.8" />
                {/* Conceptual minimal filtrate arrows */}
                {[70, 134, 198].map((y) => (
                  <g key={y}>
                    <line x1="168" y1={y} x2={148 - ((t * 12) % 12)} y2={y} stroke="#38bdf8" strokeWidth="1.6" opacity="0.6" />
                    <line x1="292" y1={y} x2={312 + ((t * 12) % 12)} y2={y} stroke="#38bdf8" strokeWidth="1.6" opacity="0.6" />
                  </g>
                ))}
              </g>
            )}

            {/* Hydrating water ingress arrows */}
            {scenario === 'hydration' &&
              [84, 134, 184].map((y) => (
                <g key={y}>
                  <line x1={182 + swell} y1={y} x2={156} y2={y} stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
                  <line x1={278 - swell} y1={y} x2={304} y2={y} stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
                </g>
              ))}

            {/* Drill pipe inside wellbore */}
            <rect x="214" y="12" width="32" height="244" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />

            {/* Dispersion particles drifting away from wall */}
            {scenario === 'dispersion' &&
              Array.from({ length: 14 }).map((_, i) => {
                const isL = i % 2 === 0;
                const p = (t * 0.45 + i * 0.14) % 1;
                return (
                  <circle
                    key={i}
                    cx={isL ? 174 + p * 34 : 286 - p * 34}
                    cy={34 + ((i * 19) % 200)}
                    r="2.8"
                    fill="#38bdf8"
                    opacity={1 - p * 0.5}
                  />
                );
              })}

            {/* Caving rock fragments falling/moving */}
            {scenario === 'caving' &&
              Array.from({ length: 8 }).map((_, i) => {
                const p = (t * 0.35 + i * 0.2) % 1;
                return (
                  <polygon
                    key={i}
                    points="0,-5 6,0 2,5 -5,3"
                    fill="#d6b48c"
                    stroke="#7c5c3c"
                    strokeWidth="0.7"
                    transform={`translate(${i % 2 === 0 ? 186 : 272} ${80 + p * 150}) rotate(${(t * 40 + i * 45) % 360})`}
                  />
                );
              })}

            <rect x="115" y="232" width="230" height="24" rx="5" fill="#0f172a" opacity="0.92" />
            <text x="230" y="248" textAnchor="middle" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">
              Simplified Geological Concept Only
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
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-300 leading-relaxed">
            <strong className="text-emerald-300">Conceptual Link to Fluid Systems:</strong>{' '}
            Shallow surface intervals rely on basic Hydrated Bentonite support, while deeper BUCS-151H intervals switch to the inhibitive BH-KSM drilling-fluid category to manage shale interaction and filtration.
          </div>
        </div>
      </div>
    </section>
  );
}
