import { useState } from 'react';
import { Activity } from 'lucide-react';
import { MODULE10_META } from '../../data/bucs151hModule10Data';
import type { M10AnimState, M10RheologyConceptId } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';

const RHEOLOGY_CONCEPTS: Record<
  M10RheologyConceptId,
  { title: string; subtitle: string; explanation: string; cue: string }
> = {
  viscosity: {
    title: 'Viscosity',
    subtitle: 'Overall Resistance to Flow',
    explanation:
      'Describes how strongly internal fluid layers resist sliding past one another. Higher viscosity moves more slowly under the same push and can help suspend particles, while lower viscosity flows more freely.',
    cue: 'Compare faster thin stream vs. slower thicker stream conceptually.',
  },
  pv: {
    title: 'Plastic Viscosity (PV)',
    subtitle: 'Solids & Liquid-Phase Friction',
    explanation:
      'Represents mechanical resistance caused by solid particles colliding and rubbing together inside the base liquid. Keeping unwanted drilled solids low helps manage circulating resistance.',
    cue: 'More suspended solid dots create greater conceptual flow drag between layers.',
  },
  yp: {
    title: 'Yield Point (YP)',
    subtitle: 'Attractive Forces While Flowing',
    explanation:
      'Describes the attractive force between particles that gives drilling fluid its lifting character while moving. Adequate carrying capacity helps sweep rock cuttings upward cleanly.',
    cue: 'Connecting elastic links represent inter-particle attraction supporting moving cuttings.',
  },
  gel: {
    title: 'Gel Strength',
    subtitle: 'Static Suspension Structure',
    explanation:
      'When pumps stop, a shear-thinning fluid builds a delicate internal structure that slows particle settling. When circulation resumes, the structure breaks down again.',
    cue: 'Watch particles remain gently suspended inside the static lattice when flow is paused.',
  },
  suspension: {
    title: 'Cuttings Suspension',
    subtitle: 'Balancing Lift vs. Settling',
    explanation:
      'During active circulation, upward fluid velocity plus yield point carry cuttings toward surface. During static connections, gel strength helps prevent rapid downward settling.',
    cue: 'Compare active upward sweep with calm static suspension side by side.',
  },
};

interface M10Rheology2DProps {
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10Rheology2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10Rheology2DProps) {
  const [concept, setConcept] = useState<M10RheologyConceptId>('viscosity');
  const active = RHEOLOGY_CONCEPTS[concept];
  const t = reducedMotion ? 0 : anim.timeSec;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                10.5 Rheology &amp; Viscosity — Qualitative Demonstration
              </h2>
              <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-amber-200/90 font-semibold">
              {MODULE10_META.rheologyLabel}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(RHEOLOGY_CONCEPTS) as M10RheologyConceptId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setConcept(id)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                  concept === id
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {RHEOLOGY_CONCEPTS[id].title.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        <M10AnimControlsBar
          label="Rheology Demo"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 bg-[#070d18] p-3 border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 600 250"
            className="w-full h-auto rounded-xl border border-slate-800"
            role="img"
            aria-label={`Qualitative rheology diagram for ${active.title}`}
          >
            <rect x="0" y="0" width="600" height="250" fill="#09101f" />

            {/* Top watermark label */}
            <rect x="14" y="12" width="320" height="22" rx="4" fill="#1e293b" opacity="0.92" />
            <text x="24" y="27" fill="#fcd34d" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              {MODULE10_META.rheologyLabel}
            </text>

            {concept === 'viscosity' && (
              <g>
                {/* Two parallel flow channels */}
                <text x="36" y="68" fill="#38bdf8" fontSize="11" fontWeight="bold">
                  Lower Flow Resistance (Moves Faster)
                </text>
                <rect x="36" y="78" width="528" height="44" rx="8" fill="#0c4a6e" opacity="0.4" stroke="#38bdf8" strokeWidth="1.2" />
                {Array.from({ length: 10 }).map((_, i) => (
                  <circle
                    key={`fast-${i}`}
                    cx={54 + ((t * 140 + i * 52) % 496)}
                    cy={100 + Math.sin(t * 3 + i) * 5}
                    r="4"
                    fill="#38bdf8"
                  />
                ))}

                <text x="36" y="156" fill="#34d399" fontSize="11" fontWeight="bold">
                  Higher Flow Resistance (Moves Slower)
                </text>
                <rect x="36" y="166" width="528" height="44" rx="8" fill="#064e3b" opacity="0.4" stroke="#34d399" strokeWidth="1.2" />
                {Array.from({ length: 10 }).map((_, i) => (
                  <circle
                    key={`slow-${i}`}
                    cx={54 + ((t * 48 + i * 52) % 496)}
                    cy={188 + Math.cos(t * 2 + i) * 4}
                    r="5.5"
                    fill="#6ee7b7"
                  />
                ))}
              </g>
            )}

            {concept === 'pv' && (
              <g>
                <text x="36" y="68" fill="#38bdf8" fontSize="11" fontWeight="bold">
                  Fewer Solids (Less Particle Friction)
                </text>
                <rect x="36" y="78" width="528" height="48" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={60 + ((t * 95 + i * 125) % 480)} cy={102 + Math.sin(i + t * 2) * 8} r="6" fill="#94a3b8" />
                ))}

                <text x="36" y="158" fill="#f59e0b" fontSize="11" fontWeight="bold">
                  More Fine Solids (Higher Mechanical Resistance)
                </text>
                <rect x="36" y="168" width="528" height="48" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
                {Array.from({ length: 20 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={56 + ((t * 40 + i * 27) % 492)}
                    cy={182 + ((i * 13) % 24)}
                    r="4.5"
                    fill="#d6b48c"
                  />
                ))}
              </g>
            )}

            {concept === 'yp' && (
              <g>
                <text x="36" y="68" fill="#22d3ee" fontSize="11" fontWeight="bold">
                  Inter-Particle Attraction Carrying Moving Cuttings
                </text>
                <rect x="36" y="80" width="528" height="128" rx="10" fill="#0c4a6e" opacity="0.32" stroke="#22d3ee" strokeWidth="1.2" />
                {Array.from({ length: 8 }).map((_, i) => {
                  const x = 60 + ((t * 58 + i * 68) % 480);
                  const y = 114 + (i % 2) * 58 + Math.sin(t * 2 + i) * 6;
                  const nx = 60 + ((t * 58 + ((i + 1) % 8) * 68) % 480);
                  const ny = 114 + ((i + 1) % 2) * 58;
                  return (
                    <g key={i}>
                      {Math.abs(nx - x) < 120 && (
                        <line x1={x} y1={y} x2={nx} y2={ny} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.65" />
                      )}
                      <circle cx={x} cy={y} r="7" fill="#d6b48c" stroke="#f59e0b" strokeWidth="1.5" />
                    </g>
                  );
                })}
              </g>
            )}

            {concept === 'gel' && (
              <g>
                <text x="36" y="68" fill="#a78bfa" fontSize="11" fontWeight="bold">
                  Static Internal Structure (Pumps Off — Particles Held Suspended)
                </text>
                <rect x="36" y="80" width="528" height="132" rx="10" fill="#1e1b4b" opacity="0.45" stroke="#8b5cf6" strokeWidth="1.2" />
                {/* Lattice mesh */}
                {[120, 210, 300, 390, 480].map((lx) => (
                  <line key={lx} x1={lx} y1="84" x2={lx} y2="208" stroke="#a78bfa" strokeWidth="1" opacity="0.35" strokeDasharray="5 5" />
                ))}
                {[112, 146, 180].map((ly) => (
                  <line key={ly} x1="42" y1={ly} x2="558" y2={ly} stroke="#a78bfa" strokeWidth="1" opacity="0.35" strokeDasharray="5 5" />
                ))}
                {Array.from({ length: 10 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={90 + i * 44}
                    cy={122 + (i % 3) * 26 + Math.sin(t * 1.4 + i) * 2}
                    r="6"
                    fill="#d6b48c"
                    stroke="#c4b5fd"
                    strokeWidth="1.4"
                  />
                ))}
              </g>
            )}

            {concept === 'suspension' && (
              <g>
                <rect x="44" y="58" width="230" height="170" rx="8" fill="#0c4a6e" opacity="0.35" stroke="#22d3ee" strokeWidth="1.5" />
                <text x="159" y="76" textAnchor="middle" fill="#22d3ee" fontSize="10.5" fontWeight="bold">
                  Circulating (Upward Sweep)
                </text>
                {Array.from({ length: 8 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={86 + (i % 3) * 68}
                    cy={214 - (((t * 44 + i * 24) % 128))}
                    r="5.5"
                    fill="#d6b48c"
                  />
                ))}

                <rect x="326" y="58" width="230" height="170" rx="8" fill="#1e1b4b" opacity="0.38" stroke="#a78bfa" strokeWidth="1.5" />
                <text x="441" y="76" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontWeight="bold">
                  Static (Gel Suspension)
                </text>
                {Array.from({ length: 8 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={366 + (i % 3) * 68}
                    cy={110 + Math.floor(i / 3) * 42 + Math.sin(t * 1.2 + i) * 2}
                    r="5.5"
                    fill="#d6b48c"
                    stroke="#a78bfa"
                    strokeWidth="1"
                  />
                ))}
              </g>
            )}

            <text x="300" y="240" textAnchor="middle" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
              Qualitative conceptual behavior only — no synthetic shear-rate curves or lab values.
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 p-4 bg-slate-900 flex flex-col justify-center gap-3">
          <div className="bg-slate-950 border border-sky-500/35 rounded-xl p-3.5 space-y-1.5">
            <div className="text-[10px] font-mono-tech text-sky-400 uppercase">{active.subtitle}</div>
            <h3 className="text-sm font-extrabold text-white">{active.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{active.explanation}</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">What to observe:</strong> {active.cue}
          </div>
        </div>
      </div>
    </section>
  );
}
