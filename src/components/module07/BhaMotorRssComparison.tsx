import { ArrowLeftRight } from 'lucide-react';
import {
  BHA_CONFIGURATIONS,
  MODULE07_META,
  MOTOR_CONFIG_IDS,
  RSS_CONFIG_IDS,
} from '../../data/bucs151hModule07Data';
import type { BhaAnimState } from '../../types/module07';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaMotorRssComparisonProps {
  anim: BhaAnimState;
  reducedMotion: boolean;
  onSelectConfig: (id: string) => void;
}

export function BhaMotorRssComparison({
  anim,
  reducedMotion,
  onSelectConfig,
}: BhaMotorRssComparisonProps) {
  const motorConfigs = BHA_CONFIGURATIONS.filter((c) => MOTOR_CONFIG_IDS.includes(c.id));
  const rssConfigs = BHA_CONFIGURATIONS.filter((c) => RSS_CONFIG_IDS.includes(c.id));

  const flowOffset = reducedMotion ? 0 : -anim.timeSec * 34;
  const padPulse = reducedMotion ? true : Math.sin(anim.timeSec * 3.4) > 0;
  const rotDeg = reducedMotion ? 0 : (anim.timeSec * 80) % 360;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-emerald-300" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            7.4 Motor and RSS Configurations — Conceptual Comparison
          </h2>
          <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          General conceptual comparison between positive displacement mud-motor assemblies and rotary steerable system (RSS) assemblies listed in BUCS-151H. No performance ranking, steering accuracy, dogleg severity, build rate, RPM, or torque claim is made. RSS entries are explicitly marked &ldquo;If applicable&rdquo; in the source program.
        </p>
      </section>

      {/* Dual Animated Conceptual 2D Diagrams */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Mud Motor Concept */}
        <article className="bg-slate-900 border border-orange-500/40 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-orange-300">
                Positive Displacement Mud Motor
              </h3>
              <p className="text-[11px] text-slate-400">
                Hydraulic mud flow turns the bit · Bent housing concept
              </p>
            </div>
            <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
          </div>
          <div className="p-4 bg-[#070d19] flex justify-center">
            <svg
              viewBox="0 0 320 220"
              className="w-full max-w-[340px] h-auto"
              role="img"
              aria-label="Conceptual 2D positive displacement mud motor diagram"
            >
              {/* Curved conceptual borehole */}
              <path d="M110 10 L110 105 Q110 148 166 196" fill="none" stroke="#1e293b" strokeWidth="68" strokeLinecap="round" />
              <path d="M110 10 L110 105 Q110 148 166 196" fill="none" stroke="#0c1526" strokeWidth="60" strokeLinecap="round" />

              {/* Motor body with schematic bend */}
              <rect x="94" y="20" width="32" height="72" rx="4" fill="#9a3412" stroke="#fb923c" strokeWidth="1.8" />
              <path
                d="M110 20 L110 92"
                stroke="#38bdf8"
                strokeWidth="3.5"
                strokeDasharray="8 6"
                strokeDashoffset={flowOffset}
              />
              {/* Rotor helical wave */}
              <path
                d="M100 32 Q120 42 100 52 Q120 62 100 72 Q120 82 100 90"
                fill="none"
                stroke="#fed7aa"
                strokeWidth="2"
                strokeDasharray="8 5"
                strokeDashoffset={flowOffset * 0.8}
              />
              {/* Bent housing angle pivot */}
              <g transform="translate(110 92) rotate(-26)">
                <rect x="-15" y="0" width="30" height="58" rx="4" fill="#c2410c" stroke="#fdba74" strokeWidth="1.8" />
                <polygon points="-22,58 22,58 17,82 -17,82" fill="#0284c7" stroke="#67e8f9" strokeWidth="1.5" />
                <circle cx="0" cy="70" r="4" fill="#e879f9" />
              </g>
              <circle cx="110" cy="92" r="5" fill="#fb923c" stroke="#fff" strokeWidth="1.3" />
              <text x="190" y="54" fill="#fdba74" fontSize="10" fontFamily="monospace">
                Mud flow powers
              </text>
              <text x="190" y="68" fill="#fdba74" fontSize="10" fontFamily="monospace">
                internal rotor ↓
              </text>
              <text x="176" y="106" fill="#fde68a" fontSize="10" fontFamily="monospace">
                Fixed bend housing
              </text>
              <text x="176" y="120" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                (e.g. 1.15–1.5° / 1–1.25°)
              </text>
              <text x="16" y="210" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {MODULE07_META.schematicDisclaimer}
              </text>
            </svg>
          </div>
          <div className="p-4 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-200">
              Source-Listed Motor Configurations ({motorConfigs.length}):
            </div>
            <div className="space-y-1.5">
              {motorConfigs.map((cfg) => (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => onSelectConfig(cfg.id)}
                  className="w-full text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-orange-200">
                      {cfg.code} ({cfg.holeSizeDisplay}) — {cfg.title}
                    </div>
                    <div className="text-[10.5px] text-slate-400 truncate">
                      {cfg.mainToolsSummary}
                    </div>
                  </div>
                  <span className="font-mono-tech text-[10px] text-emerald-300 shrink-0">
                    {cfg.sourceNote}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>

        {/* RSS Concept */}
        <article className="bg-slate-900 border border-emerald-500/40 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-emerald-300">
                Rotary Steerable System (RSS)
              </h3>
              <p className="text-[11px] text-slate-400">
                Continuous string rotation · Conceptual pad steering
              </p>
            </div>
            <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
          </div>
          <div className="p-4 bg-[#070d19] flex justify-center">
            <svg
              viewBox="0 0 320 220"
              className="w-full max-w-[340px] h-auto"
              role="img"
              aria-label="Conceptual 2D rotary steerable system diagram"
            >
              {/* Borehole */}
              <rect x="74" y="10" width="72" height="200" rx="8" fill="#0c1526" stroke="#1e293b" strokeWidth="4" />

              {/* Rotating continuous drill string */}
              <rect x="94" y="16" width="32" height="142" rx="3" fill="#064e3b" stroke="#10b981" strokeWidth="1.8" />
              <line
                x1="110"
                y1="16"
                x2="110"
                y2="158"
                stroke="#6ee7b7"
                strokeWidth="3"
                strokeDasharray="6 8"
                strokeDashoffset={flowOffset}
              />

              {/* Animated steering pads pushing against wellbore wall */}
              <rect
                x={padPulse ? 75 : 83}
                y="98"
                width="17"
                height="30"
                rx="2"
                fill="#34d399"
                opacity={padPulse ? 1 : 0.45}
              />
              <rect
                x={padPulse ? 127 : 134}
                y="98"
                width="17"
                height="30"
                rx="2"
                fill="#34d399"
                opacity={padPulse ? 0.45 : 1}
              />

              {/* Rotating arrow ring around string */}
              <g transform={`translate(110 48) rotate(${rotDeg})`}>
                <path d="M-24 0 A24 10 0 0 1 24 0" fill="none" stroke="#6ee7b7" strokeWidth="1.8" />
                <polygon points="24,0 18,-5 27,-4" fill="#6ee7b7" />
              </g>

              {/* Bit at bottom */}
              <polygon points="88,158 132,158 126,184 94,184" fill="#0284c7" stroke="#67e8f9" strokeWidth="1.5" />
              <circle cx="110" cy="171" r="4" fill="#e879f9" />

              <text x="164" y="54" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                Continuous string
              </text>
              <text x="164" y="68" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
                rotation concept
              </text>
              <text x="164" y="114" fill="#a7f3d0" fontSize="10" fontFamily="monospace">
                Steering pads adjust
              </text>
              <text x="164" y="128" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                conceptual direction
              </text>
              <text x="16" y="210" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {MODULE07_META.schematicDisclaimer}
              </text>
            </svg>
          </div>
          <div className="p-4 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-200">
              Source-Listed RSS Configurations ({rssConfigs.length}):
            </div>
            <div className="space-y-1.5">
              {rssConfigs.map((cfg) => (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => onSelectConfig(cfg.id)}
                  className="w-full text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-emerald-200">
                      {cfg.code} ({cfg.holeSizeDisplay}) — {cfg.title}
                    </div>
                    <div className="text-[10.5px] text-slate-400 truncate">
                      {cfg.mainToolsSummary}
                    </div>
                  </div>
                  <span className="font-mono-tech text-[10px] text-amber-300 shrink-0">
                    {cfg.sourceNote}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
