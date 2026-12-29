import type { M8AnimState } from '../../types/module08';
import { M8AnimControlsBar } from './M8AnimControlsBar';
import { M8TagBadge } from './M8TagBadge';

interface M8BitComparison2DProps {
  anim: M8AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M8BitComparison2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M8BitComparison2DProps) {
  const t = reducedMotion ? 0 : anim.timeSec;
  const pdcAngle = (t * 68) % 360;
  const triBodyAngle = (t * 48) % 360;
  const coneSelfAngle = (t * 155) % 360;
  const chipShift = (t * 1.1) % 1;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                8.3 Bit Type Comparison — PDC vs. Tri-cone
              </h2>
              <M8TagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Side-by-side conceptual comparison of rock-interaction motion for the two bit categories listed in Table 8-1. No cutter specs, bearing types, or manufacturer data are invented.
            </p>
          </div>
        </div>
        <M8AnimControlsBar
          label="Comparison Motion"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* PDC Bit Card */}
        <article className="bg-slate-900 border border-amber-500/35 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-amber-300">
                PDC Bit — Fixed Cutting Structure
              </h3>
              <div className="text-[10.5px] text-slate-400">
                Continuous shearing interaction · 7 rows in Table 8-1
              </div>
            </div>
            <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
          </div>

          <div className="p-4 bg-[#090d16] flex flex-col items-center">
            <svg
              viewBox="0 0 320 220"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label="Conceptual animated 2D PDC bit fixed cutting structure"
            >
              <defs>
                <linearGradient id="cmpPdcBlade" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              {/* Left: Top-Down Rotating Face */}
              <g transform="translate(88 106)">
                <circle r="68" fill="none" stroke="#334155" strokeDasharray="5 4" strokeWidth="1.4" />
                <g transform={`rotate(${pdcAngle})`}>
                  <circle r="54" fill="#1e293b" stroke="#78350f" strokeWidth="1.5" />
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <g key={deg} transform={`rotate(${deg})`}>
                      <path
                        d="M -5 -10 Q 2 -32 14 -51 L 24 -46 Q 14 -28 8 -8 Z"
                        fill="url(#cmpPdcBlade)"
                        stroke="#fde68a"
                        strokeWidth="0.9"
                      />
                      {[20, 31, 42].map((r, ri) => (
                        <circle key={r} cx={6 + ri * 4} cy={-r} r="3.4" fill="#18181b" stroke="#e2e8f0" strokeWidth="0.8" />
                      ))}
                    </g>
                  ))}
                  <circle r="11" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.4" />
                </g>
                <text y="88" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">
                  Face View · 1 Body Rotation
                </text>
              </g>

              {/* Right: Shearing Rock Side View */}
              <g transform="translate(232 106)">
                <rect x="-64" y="34" width="128" height="44" rx="4" fill="#3a2d22" stroke="#8c6d4d" strokeWidth="1" />
                <path d="M-38 -36 L38 -36 L44 12 L28 32 L-28 32 L-44 12 Z" fill="url(#cmpPdcBlade)" stroke="#fde68a" strokeWidth="1.2" />
                {[-26, -10, 8, 26].map((cx, idx) => {
                  const osc = Math.sin(t * 7 + idx * 1.1) * 3;
                  return (
                    <circle key={cx} cx={cx + osc} cy="32" r="4" fill="#18181b" stroke="#e2e8f0" strokeWidth="0.9" />
                  );
                })}
                {/* Sheared rock ribbon chips */}
                {[0, 1, 2].map((ci) => (
                  <ellipse
                    key={ci}
                    cx={-22 + ci * 22 + chipShift * 14}
                    cy={28 - chipShift * 26}
                    rx="4"
                    ry="2"
                    fill="#d6b48c"
                    opacity={1 - chipShift}
                  />
                ))}
                <text y="88" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">
                  Shearing Action
                </text>
              </g>
            </svg>
          </div>

          <div className="p-4 space-y-2 text-xs text-slate-300 mt-auto">
            <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
              <li><strong className="text-white">No moving internal cones:</strong> All blades are fixed rigidly to the bit crown.</li>
              <li><strong className="text-white">Rock interaction:</strong> Continuous scraping/shearing motion across the formation face.</li>
              <li><strong className="text-white">Table 8-1 presence:</strong> Listed in 16-inch, 12-1/4-inch, 8-1/2-inch, and 6-inch categories.</li>
            </ul>
          </div>
        </article>

        {/* Tri-cone Bit Card */}
        <article className="bg-slate-900 border border-sky-500/35 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-sky-300">
                Tri-cone Bit — Three Rolling Cones
              </h3>
              <div className="text-[10.5px] text-slate-400">
                Rolling &amp; crushing interaction · 7 rows in Table 8-1
              </div>
            </div>
            <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
          </div>

          <div className="p-4 bg-[#090d16] flex flex-col items-center">
            <svg
              viewBox="0 0 320 220"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label="Conceptual animated 2D Tri-cone bit with three rolling cones"
            >
              <defs>
                <linearGradient id="cmpTriBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#082f49" />
                  <stop offset="50%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>
              </defs>

              {/* Left: Top-Down Rotating 3 Cones */}
              <g transform="translate(88 106)">
                <circle r="68" fill="none" stroke="#334155" strokeDasharray="5 4" strokeWidth="1.4" />
                <g transform={`rotate(${triBodyAngle})`}>
                  {[0, 120, 240].map((deg, idx) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0 -28)`}>
                      <g transform={`rotate(${idx % 2 === 0 ? coneSelfAngle : -coneSelfAngle})`}>
                        <circle r="21" fill="url(#cmpTriBlue)" stroke="#bae6fd" strokeWidth="1.2" />
                        {[0, 60, 120, 180, 240, 300].map((td) => {
                          const rad = (td * Math.PI) / 180;
                          return (
                            <circle
                              key={td}
                              cx={Math.cos(rad) * 14}
                              cy={Math.sin(rad) * 14}
                              r="2.6"
                              fill="#f8fafc"
                              stroke="#0f172a"
                              strokeWidth="0.6"
                            />
                          );
                        })}
                        <circle r="5" fill="#0f172a" stroke="#fde68a" strokeWidth="1" />
                      </g>
                    </g>
                  ))}
                  <circle r="7" fill="#475569" stroke="#e2e8f0" strokeWidth="1" />
                </g>
                <text y="88" textAnchor="middle" fill="#bae6fd" fontSize="9" fontFamily="monospace">
                  Face View · Body + Cone Spin
                </text>
              </g>

              {/* Right: Crushing Rock Side View */}
              <g transform="translate(232 106)">
                <rect x="-64" y="34" width="128" height="44" rx="4" fill="#3a2d22" stroke="#8c6d4d" strokeWidth="1" />
                <path d="M-38 -36 L38 -36 L44 -4 L-44 -4 Z" fill="url(#cmpTriBlue)" stroke="#bae6fd" strokeWidth="1.2" />
                {[
                  { x: -24, dir: 1 },
                  { x: 0, dir: -1 },
                  { x: 24, dir: 1 },
                ].map((c, ci) => (
                  <g key={ci} transform={`translate(${c.x} 16) rotate(${coneSelfAngle * c.dir})`}>
                    <circle r="15" fill="url(#cmpTriBlue)" stroke="#fde68a" strokeWidth="1.1" />
                    {[0, 90, 180, 270].map((td) => {
                      const rad = (td * Math.PI) / 180;
                      return (
                        <rect
                          key={td}
                          x={Math.cos(rad) * 12 - 2.2}
                          y={Math.sin(rad) * 12 - 2.2}
                          width="4.4"
                          height="4.4"
                          rx="1"
                          fill="#f8fafc"
                        />
                      );
                    })}
                  </g>
                ))}
                {/* Crushed fragments */}
                {[-18, 2, 20].map((fx, fi) => (
                  <circle
                    key={fi}
                    cx={fx}
                    cy={33 - chipShift * 18}
                    r={2.5 + (fi % 2)}
                    fill="#d6b48c"
                    opacity={1 - chipShift}
                  />
                ))}
                <text y="88" textAnchor="middle" fill="#bae6fd" fontSize="9" fontFamily="monospace">
                  Rolling &amp; Crushing
                </text>
              </g>
            </svg>
          </div>

          <div className="p-4 space-y-2 text-xs text-slate-300 mt-auto">
            <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
              <li><strong className="text-white">Compound motion:</strong> Whole bit rotates while three cones roll independently on their journals.</li>
              <li><strong className="text-white">Rock interaction:</strong> Periodic indentation, rolling, and crushing of rock or cement accessories.</li>
              <li><strong className="text-white">Table 8-1 presence:</strong> Listed in 26-inch, 16-inch, 12-1/4-inch, 8-1/2-inch, and 6-inch categories.</li>
            </ul>
          </div>
        </article>
      </div>
    </div>
  );
}
