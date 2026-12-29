import { Droplets } from 'lucide-react';
import type { M8AnimState } from '../../types/module08';
import { M8AnimControlsBar } from './M8AnimControlsBar';
import { M8TagBadge } from './M8TagBadge';

interface M8FlowRateSchematic2DProps {
  anim: M8AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M8FlowRateSchematic2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M8FlowRateSchematic2DProps) {
  const t = reducedMotion ? 0 : anim.timeSec;
  const downOffset = -(t * 56);
  const upOffset = t * 42;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-300" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                8.6 Flow Rate — Educational Circulation Explanation
              </h2>
              <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Conceptual closed-loop fluid-circulation diagram illustrating downflow, bit passage, annular return, and cuttings transport. No pump controls, pressure values, ECD, or sensor readings are displayed.
            </p>
          </div>
        </div>
        <M8AnimControlsBar
          label="Circulation Loop"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 bg-[#090d16] border border-slate-800 rounded-2xl p-4 flex items-center justify-center">
          <svg
            viewBox="0 0 460 390"
            className="w-full max-w-[490px] h-auto"
            role="img"
            aria-label="Conceptual animated 2D drilling fluid circulation schematic"
          >
            {/* Surface Conceptual Mud Tank / Return Flowline */}
            <rect x="20" y="20" width="110" height="44" rx="6" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="75" y="40" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontFamily="monospace" fontWeight="bold">
              Surface System
            </text>
            <text x="75" y="53" textAnchor="middle" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace">
              (Conceptual)
            </text>

            {/* Surface Supply Pipe -> Top of String */}
            <polyline points="130,36 270,36 270,66" fill="none" stroke="#38bdf8" strokeWidth="5" strokeDasharray="10 8" strokeDashoffset={downOffset} />
            <polygon points="270,74 264,62 276,62" fill="#38bdf8" />

            {/* Return Line from Annulus -> Surface Tank */}
            <polyline points="200,82 200,52 138,52" fill="none" stroke="#22d3ee" strokeWidth="4" strokeDasharray="9 8" strokeDashoffset={downOffset} />
            <polygon points="130,52 142,46 142,58" fill="#22d3ee" />

            {/* Wellbore Rock Walls */}
            <rect x="176" y="76" width="188" height="276" rx="8" fill="#101827" stroke="#8c6d4d" strokeWidth="3" />
            <rect x="150" y="348" width="240" height="28" rx="4" fill="#3a2d22" stroke="#8c6d4d" strokeWidth="1.4" />
            <text x="270" y="366" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">
              Bit Face &amp; Formation Bottom
            </text>

            {/* Hollow Drill Pipe */}
            <rect x="252" y="76" width="36" height="236" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
            {/* Downflow inside pipe */}
            <line x1="270" y1="84" x2="270" y2="306" stroke="#38bdf8" strokeWidth="5" strokeDasharray="11 9" strokeDashoffset={downOffset} />
            <polygon points="270,314 264,301 276,301" fill="#7dd3fc" />

            {/* Conceptual Bit */}
            <path d="M242 312 L298 312 L304 332 L292 346 L248 346 L236 332 Z" fill="#d97706" stroke="#fde68a" strokeWidth="1.3" />
            {/* Bit exit jets */}
            <line x1="256" y1="330" x2="206" y2="344" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="6 6" strokeDashoffset={downOffset} />
            <line x1="284" y1="330" x2="334" y2="344" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="6 6" strokeDashoffset={downOffset} />

            {/* Annular Return Flow (Left & Right) */}
            <line x1="200" y1="340" x2="200" y2="86" stroke="#22d3ee" strokeWidth="3.5" strokeDasharray="10 10" strokeDashoffset={upOffset} />
            <polygon points="200,80 194,92 206,92" fill="#22d3ee" />
            <line x1="340" y1="340" x2="340" y2="86" stroke="#22d3ee" strokeWidth="3.5" strokeDasharray="10 10" strokeDashoffset={upOffset} />
            <polygon points="340,80 334,92 346,92" fill="#22d3ee" />

            {/* Rising Rock Cuttings Particles */}
            {Array.from({ length: 14 }).map((_, i) => {
              const p = (t * 0.24 + i * 0.14) % 1;
              const isLeft = i % 2 === 0;
              const x = isLeft ? 204 + ((i * 11) % 28) : 308 + ((i * 11) % 28);
              const y = 336 - p * 244;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={2.5 + (i % 3) * 0.9}
                  fill="#d6b48c"
                  stroke="#78350f"
                  strokeWidth="0.6"
                  opacity={1 - p * 0.4}
                />
              );
            })}

            {/* Callout Legend Badges */}
            <text x="374" y="138" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              ↓ Downflow
            </text>
            <text x="374" y="150" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              Inside Pipe
            </text>

            <text x="374" y="218" fill="#22d3ee" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              ↑ Return Flow
            </text>
            <text x="374" y="230" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              Outer Annulus
            </text>

            <text x="374" y="294" fill="#d6b48c" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              ● Cuttings
            </text>
            <text x="374" y="306" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              Lifted Upward
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3 justify-between">
          {[
            {
              step: '1. Downflow Inside Drill String',
              color: 'text-sky-300',
              text: 'Clean drilling fluid enters the top of the drill string and travels downward through the hollow bore toward the bottomhole assembly.',
            },
            {
              step: '2. Conceptual Passage Through the Bit',
              color: 'text-amber-300',
              text: 'At the bit face, fluid exits conceptually across the cutting structure to help cool cutters and sweep freshly broken rock away.',
            },
            {
              step: '3. Upward Return Through the Annulus',
              color: 'text-cyan-300',
              text: 'Fluid turns upward into the annular space between the drill string and borehole wall, carrying animated educational cuttings particles back toward surface.',
            },
            {
              step: '4. Distinct Flow Pathways',
              color: 'text-emerald-300',
              text: 'Keeping downflow (inside string) visually separate from return flow (annulus) highlights why hole size strongly affects annular space and cleaning behavior.',
            },
          ].map((item) => (
            <div key={item.step} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <div className={`text-xs font-extrabold ${item.color}`}>{item.step}</div>
              <p className="text-[11.5px] text-slate-300 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
