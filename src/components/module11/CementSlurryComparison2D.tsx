import { FlaskConical } from 'lucide-react';
import { MODULE11_META } from '../../data/bucs151hModule11Data';
import type { M11AnimState } from '../../types/module11';
import { CementingAnimationControls } from './CementingAnimationControls';
import { M11TagBadge } from './M11TagBadge';

interface CementSlurryComparison2DProps {
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function CementSlurryComparison2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: CementSlurryComparison2DProps) {
  const t = reducedMotion ? 0 : anim.timeSec;
  const flowDash = -(t * 48);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                11.4 Lead Slurry &amp; Tail Slurry — Visual Comparison
              </h2>
              <M11TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Distinct animated slurry regions inside the annular cement column. No additive recipes, lab test sheets, or mixing concentrations are invented.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-slate-400">
            {MODULE11_META.schematicDisclaimer}
          </span>
        </div>

        <CementingAnimationControls
          label="Slurry Column"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 p-4 bg-[#060c18] border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 520 390"
            className="w-full h-auto rounded-xl border border-slate-800 bg-[#0a1222]"
            role="img"
            aria-label="Animated comparison showing Lead slurry upper annular position and Tail slurry lower shoe position"
          >
            <defs>
              <linearGradient id="m11CmpLead" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0e7490" />
                <stop offset="50%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#0e7490" />
              </linearGradient>
              <linearGradient id="m11CmpTail" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
              <linearGradient id="m11CmpSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            {/* Open Hole Walls */}
            <rect x="160" y="34" width="200" height="316" rx="14" fill="#1e293b" stroke="#78716c" strokeWidth="2.5" />

            {/* Upper Lead Slurry Annulus */}
            <rect x="166" y="42" width="188" height="196" fill="url(#m11CmpLead)" />
            {/* Lower Tail Slurry Annulus */}
            <rect x="166" y="238" width="188" height="106" rx="8" fill="url(#m11CmpTail)" />

            {/* Animated Rising Streamlines */}
            {[188, 332].map((x) => (
              <g key={x}>
                <line
                  x1={x}
                  y1="234"
                  x2={x}
                  y2="46"
                  stroke="#e0f2fe"
                  strokeWidth="2.8"
                  strokeDasharray="10 10"
                  strokeDashoffset={-flowDash}
                  opacity="0.75"
                />
                <line
                  x1={x}
                  y1="336"
                  x2={x}
                  y2="244"
                  stroke="#fef3c7"
                  strokeWidth="2.8"
                  strokeDasharray="8 9"
                  strokeDashoffset={-flowDash}
                  opacity="0.78"
                />
              </g>
            ))}

            {/* Animated Particles: Lead (finer spaced) vs Tail (denser packed) */}
            {Array.from({ length: 10 }).map((_, i) => {
              const py = 232 - ((t * 34 + i * 21) % 184);
              const px = i % 2 === 0 ? 182 + ((i * 13) % 24) : 318 + ((i * 11) % 24);
              return <circle key={`l-${i}`} cx={px} cy={py} r="2.6" fill="#ecfeff" opacity="0.82" />;
            })}
            {Array.from({ length: 16 }).map((_, i) => {
              const py = 336 - ((t * 24 + i * 11) % 92);
              const px = i % 2 === 0 ? 178 + ((i * 9) % 30) : 312 + ((i * 7) % 30);
              return <circle key={`t-${i}`} cx={px} cy={py} r="3.4" fill="#fffbeb" opacity="0.9" />;
            })}

            {/* Centered Steel Casing */}
            <rect x="218" y="28" width="84" height="304" fill="#0f172a" />
            <rect x="218" y="28" width="12" height="304" fill="url(#m11CmpSteel)" />
            <rect x="290" y="28" width="12" height="304" fill="url(#m11CmpSteel)" />

            {/* Float Shoe */}
            <path d="M 218 326 L 302 326 L 294 342 Q 260 350 226 342 Z" fill="#f59e0b" stroke="#451a03" strokeWidth="1.3" />

            {/* Interface Separator Line */}
            <line x1="152" y1="238" x2="368" y2="238" stroke="#f8fafc" strokeWidth="1.8" strokeDasharray="6 4" />

            {/* Labels */}
            <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="11.5" fontWeight="700">
              <text x="18" y="132" fill="#67e8f9">Lead Slurry</text>
              <text x="18" y="148" fill="#94a3b8" fontSize="9.5" fontWeight="500">Upper Column</text>
              <line x1="112" y1="132" x2="164" y2="132" stroke="#67e8f9" strokeWidth="1.4" />

              <text x="18" y="288" fill="#fbbf24">Tail Slurry</text>
              <text x="18" y="304" fill="#94a3b8" fontSize="9.5" fontWeight="500">Shoe-Track Zone</text>
              <line x1="112" y1="288" x2="164" y2="288" stroke="#fbbf24" strokeWidth="1.4" />

              <text x="382" y="242" fill="#e2e8f0" fontSize="10">Conceptual</text>
              <text x="382" y="255" fill="#e2e8f0" fontSize="10">Interface</text>

              <text x="260" y="376" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {MODULE11_META.schematicDisclaimer}
              </text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-6 p-4 flex flex-col gap-3 justify-center">
          <article className="bg-cyan-950/30 border border-cyan-500/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-cyan-300">Lead Slurry</h3>
              <span className="text-[10px] font-mono-tech text-cyan-200">UPPER ANNULAR ZONE</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Pumped ahead of the Tail slurry to rise into the upper, longer annular section. Conceptually engineered to cover long open-hole intervals while moderating hydrostatic column load above weaker formations.
            </p>
            <div className="text-[11px] font-mono-tech text-slate-300 pt-1 border-t border-cyan-500/20">
              Table 11-1 listings: 13-3/8&quot;, 9-5/8&quot; (1st &amp; 2nd stages), and 7&quot; Liner.
            </div>
          </article>

          <article className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-amber-300">Tail Slurry</h3>
              <span className="text-[10px] font-mono-tech text-amber-200">LOWER SHOE &amp; KEY SEAL ZONE</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Placed behind the Lead slurry so it remains concentrated around the casing shoe, float equipment, and lower isolation zone where structural support and hydraulic sealing are highest priority.
            </p>
            <div className="text-[11px] font-mono-tech text-slate-300 pt-1 border-t border-amber-500/20">
              Table 11-1 listings: distinct entries for 13-3/8&quot;, 9-5/8&quot;, and 7&quot; Liner (verify 9-5/8&quot; identical printed values).
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
