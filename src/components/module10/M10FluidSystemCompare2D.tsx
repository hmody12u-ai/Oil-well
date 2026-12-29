import { AlertTriangle, FlaskConical } from 'lucide-react';
import { M10_FLUID_SYSTEMS } from '../../data/bucs151hModule10Data';
import type { M10AnimState } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';

interface M10FluidSystemCompare2DProps {
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10FluidSystemCompare2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10FluidSystemCompare2DProps) {
  const t = reducedMotion ? 0 : anim.timeSec;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                10.2 Drilling Fluid Systems — Conceptual Comparison
              </h2>
              <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Visual conceptual comparison between the two fluid-system categories named in BUCS-151H Table 10-1.
            </p>
          </div>
        </div>

        <M10AnimControlsBar
          label="Fluid System Schematic"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />

        <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2 text-[11px] text-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Important Limitation:</strong> These illustrations are simplified educational concepts only. They do not depict proprietary chemical compositions, additive formulas, mixing ratios, or exact molecular structures of the BH-KSM system.
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {M10_FLUID_SYSTEMS.map((sys) => {
          const isBent = sys.id === 'hydrated-bentonite';
          return (
            <article
              key={sys.id}
              className={`bg-slate-900 border ${sys.accentBorderClass} rounded-2xl overflow-hidden flex flex-col`}
            >
              <div className={`px-4 py-3 border-b border-slate-800 ${sys.accentBgClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className={`text-sm font-extrabold ${sys.accentTextClass}`}>{sys.name}</h3>
                  <M10TagBadge category="CONCEPTUAL VISUALIZATION" compact />
                </div>
                <p className="text-[11px] font-mono-tech text-slate-200 mt-0.5">
                  Source Intervals: {sys.usedInLabel}
                </p>
              </div>

              {/* Animated Conceptual Beaker/Column SVG */}
              <div className="bg-[#070d18] p-3 border-b border-slate-800">
                <svg
                  viewBox="0 0 380 155"
                  className="w-full h-auto rounded-lg border border-slate-800"
                  role="img"
                  aria-label={`Conceptual illustration of ${sys.name}`}
                >
                  <rect x="0" y="0" width="380" height="155" fill="#09101f" />
                  {/* Rock Wall Strip */}
                  <rect x="0" y="0" width="34" height="155" fill="#5c4734" />
                  <rect x="346" y="0" width="34" height="155" fill="#5c4734" />
                  {/* Fluid Body */}
                  <rect x="34" y="0" width="312" height="155" fill={isBent ? '#064e3b' : '#0c4a6e'} opacity="0.45" />

                  {/* Conceptual Thin Filter Cake on Wall */}
                  <rect x="34" y="0" width={isBent ? 7 : 4} height="155" fill="#a88b6b" opacity="0.78" />
                  <rect x={isBent ? 339 : 342} y="0" width={isBent ? 7 : 4} height="155" fill="#a88b6b" opacity="0.78" />

                  {/* Flow lines representing upward sweep */}
                  {[110, 190, 270].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="145"
                      x2={x}
                      y2="10"
                      stroke={sys.accentHex}
                      strokeWidth="1.6"
                      strokeDasharray="6 8"
                      strokeDashoffset={t * 36}
                      opacity="0.45"
                    />
                  ))}

                  {/* Conceptual Suspended Cuttings */}
                  {Array.from({ length: 6 }).map((_, i) => {
                    const y = 140 - (((t * 22 + i * 24) % 130));
                    const x = 78 + ((i * 44) % 220);
                    return (
                      <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={isBent ? 4.5 : 3.2}
                        fill="#d6b48c"
                        stroke="#7c5c3c"
                        strokeWidth="0.7"
                      />
                    );
                  })}

                  {/* Clay Platelets (Bentonite) OR Conceptual Ion / Inhibitor Markers (BH-KSM) */}
                  {isBent
                    ? Array.from({ length: 10 }).map((_, i) => {
                        const px = 68 + ((i * 27) % 240);
                        const py = 26 + ((i * 31) % 104) + Math.sin(t * 2.2 + i) * 3;
                        return (
                          <rect
                            key={i}
                            x={px}
                            y={py}
                            width="16"
                            height="3"
                            rx="1.5"
                            fill="#6ee7b7"
                            opacity="0.82"
                            transform={`rotate(${(i % 2 === 0 ? 1 : -1) * 18} ${px + 8} ${py + 1.5})`}
                          />
                        );
                      })
                    : Array.from({ length: 12 }).map((_, i) => {
                        const px = 64 + ((i * 25) % 248);
                        const py = 22 + ((i * 29) % 110) + Math.cos(t * 2.5 + i) * 3;
                        return (
                          <g key={i}>
                            <circle cx={px} cy={py} r="4" fill="#38bdf8" opacity="0.85" />
                            <text x={px} y={py + 2.5} textAnchor="middle" fill="#082f49" fontSize="5.5" fontWeight="bold">
                              {i % 2 === 0 ? '+' : '−'}
                            </text>
                          </g>
                        );
                      })}

                  {/* Bottom disclaimer inside graphic */}
                  <rect x="48" y="128" width="284" height="20" rx="4" fill="#0f172a" opacity="0.9" />
                  <text x="190" y="141" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
                    {isBent
                      ? 'Conceptual Clay Suspension (Not Exact Formula)'
                      : 'Conceptual Inhibitive Concept (Not Molecular Structure)'}
                  </text>
                </svg>
              </div>

              {/* Educational Breakdown */}
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div>
                  <div className="text-[10.5px] font-bold text-slate-400">Base-Fluid Concept</div>
                  <p className="text-slate-200 leading-relaxed mt-0.5">{sys.baseConcept}</p>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold text-slate-400">
                    {isBent ? 'Clay-Based Suspension Concept' : 'Salinity & Inhibition Concept'}
                  </div>
                  <p className="text-slate-200 leading-relaxed mt-0.5">{sys.suspensionOrSalinityConcept}</p>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold text-slate-400">Rheology Illustration</div>
                  <p className="text-slate-200 leading-relaxed mt-0.5">{sys.rheologyConcept}</p>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold text-slate-400">Filtration-Control Concept</div>
                  <p className="text-slate-200 leading-relaxed mt-0.5">{sys.filtrationConcept}</p>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold text-slate-400">Wellbore-Stability Concept</div>
                  <p className="text-slate-200 leading-relaxed mt-0.5">{sys.stabilityConcept}</p>
                </div>
                <div className="pt-2 border-t border-slate-800 text-[10.5px] text-amber-200/90 italic">
                  {sys.keyDisclaimer}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
