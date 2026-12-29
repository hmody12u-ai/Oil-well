import type { M8AnimState } from '../../types/module08';
import { M8AnimControlsBar } from './M8AnimControlsBar';
import { M8TagBadge } from './M8TagBadge';
import { RotateCw } from 'lucide-react';

interface M8RpmSchematic2DProps {
  anim: M8AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M8RpmSchematic2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M8RpmSchematic2DProps) {
  const t = reducedMotion ? 0 : anim.timeSec;
  const rotPhase = (t * 1.4) % 1;
  const pdcSpin = (t * 68) % 360;
  const triSpin = (t * 48) % 360;
  const coneSpin = (t * 150) % 360;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <RotateCw className="w-4 h-4 text-fuchsia-300" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                8.5 Rotary Speed (RPM) — Educational Explanation
              </h2>
              <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Visual explanation of drill-string rotation and bit rotary motion comparing PDC and Tri-cone bit kinematics. No RPM numeric setpoints or controllers are provided.
            </p>
          </div>
        </div>
        <M8AnimControlsBar
          label="RPM Motion"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Rotary Drill String Schematic */}
        <div className="lg:col-span-5 bg-[#090d16] border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 280 340"
            className="w-full max-w-[300px] h-auto"
            role="img"
            aria-label="Conceptual animated 2D rotary drill string schematic"
          >
            <defs>
              <linearGradient id="rpmMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="30%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#f8fafc" />
                <stop offset="78%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <clipPath id="rpmStringClip">
                <rect x="116" y="34" width="48" height="252" />
              </clipPath>
            </defs>

            {/* Surface rotary drive arc */}
            <path d="M74 52 A 66 18 0 1 0 206 52" fill="none" stroke="#e879f9" strokeWidth="3" strokeDasharray="8 5" strokeDashoffset={-(t * 32)} />
            <polygon points="206,52 196,43 200,59" fill="#e879f9" />
            <text x="140" y="20" textAnchor="middle" fill="#f5d0fe" fontSize="10" fontFamily="monospace" fontWeight="bold">
              Surface Rotary Motion
            </text>

            {/* Rotating drill string */}
            <rect x="116" y="34" width="48" height="252" fill="url(#rpmMetal)" stroke="#64748b" strokeWidth="1.2" />
            <g clipPath="url(#rpmStringClip)">
              {Array.from({ length: 6 }).map((_, i) => {
                const ph = (rotPhase + i / 6) % 1;
                const sx = 116 + ph * 48;
                return (
                  <line
                    key={i}
                    x1={sx}
                    y1="34"
                    x2={Math.min(164, sx + 14)}
                    y2="286"
                    stroke="#e879f9"
                    strokeWidth="2.4"
                    opacity={0.25 + Math.sin(ph * Math.PI) * 0.72}
                  />
                );
              })}
            </g>

            {/* Lower directional arc */}
            <path d="M84 268 A 56 15 0 1 0 196 268" fill="none" stroke="#c084fc" strokeWidth="2.4" strokeDasharray="7 5" strokeDashoffset={-(t * 32)} />
            <polygon points="196,268 187,260 190,275" fill="#c084fc" />
            <text x="140" y="318" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">
              Torque Transmitted to Bit
            </text>
            <text x="140" y="332" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              (Conceptual Speed Only — No rpm Value)
            </text>
          </svg>
        </div>

        {/* Side-by-side Bit Rotary Kinematics */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-amber-500/35 rounded-2xl p-4 flex flex-col items-center gap-2">
              <div className="text-xs font-extrabold text-amber-300">PDC Bit Rotation</div>
              <svg viewBox="0 0 160 160" className="w-36 h-36" role="img" aria-label="PDC rotation face view">
                <circle cx="80" cy="80" r="64" fill="none" stroke="#334155" strokeDasharray="4 4" />
                <g transform={`translate(80 80) rotate(${pdcSpin})`}>
                  <circle r="48" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.4" />
                  {[0, 72, 144, 216, 288].map((a) => (
                    <path key={a} transform={`rotate(${a})`} d="M-4 -8 L10 -44 L18 -40 L6 -6 Z" fill="#d97706" stroke="#fde68a" strokeWidth="0.9" />
                  ))}
                  <circle r="9" fill="#0f172a" stroke="#fde68a" />
                </g>
              </svg>
              <p className="text-[11px] text-slate-300 text-center leading-relaxed">
                All fixed cutter blades rotate together as a single rigid crown, shearing rock continuously in one circular path.
              </p>
            </div>

            <div className="bg-slate-900 border border-sky-500/35 rounded-2xl p-4 flex flex-col items-center gap-2">
              <div className="text-xs font-extrabold text-sky-300">Tri-cone Bit Rotation</div>
              <svg viewBox="0 0 160 160" className="w-36 h-36" role="img" aria-label="Tri-cone rotation face view">
                <circle cx="80" cy="80" r="64" fill="none" stroke="#334155" strokeDasharray="4 4" />
                <g transform={`translate(80 80) rotate(${triSpin})`}>
                  {[0, 120, 240].map((a, i) => (
                    <g key={a} transform={`rotate(${a}) translate(0 -24)`}>
                      <g transform={`rotate(${i % 2 === 0 ? coneSpin : -coneSpin})`}>
                        <circle r="19" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.2" />
                        {[0, 90, 180, 270].map((td) => {
                          const rad = (td * Math.PI) / 180;
                          return <circle key={td} cx={Math.cos(rad) * 12} cy={Math.sin(rad) * 12} r="2.5" fill="#fff" />;
                        })}
                      </g>
                    </g>
                  ))}
                </g>
              </svg>
              <p className="text-[11px] text-slate-300 text-center leading-relaxed">
                Two coupled motions occur: the bit body revolves around the hole axis while each cone rolls independently on its own axis.
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs text-slate-300 leading-relaxed mt-auto">
            <div className="font-bold text-white">Key Educational Distinctions</div>
            <ul className="space-y-1.5 list-disc list-inside text-slate-300">
              <li><strong className="text-white">Surface vs. Downhole Rotation:</strong> In directional runs, a mud motor can add downhole rotation separate from surface drill-string rotation (covered in Module 07).</li>
              <li><strong className="text-white">No Numeric Setpoints:</strong> The BUCS-151H source table groups RPM under unit category <span className="font-mono-tech text-slate-100">rpm</span>, but numeric ranges are intentionally omitted here.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
