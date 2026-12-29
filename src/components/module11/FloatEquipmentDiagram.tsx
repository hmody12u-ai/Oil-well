import { useState } from 'react';
import { ArrowDown, ShieldCheck } from 'lucide-react';
import { MODULE11_META } from '../../data/bucs151hModule11Data';
import type { M11AnimState } from '../../types/module11';
import { CementingAnimationControls } from './CementingAnimationControls';
import { M11TagBadge } from './M11TagBadge';

type ValveMode = 'forward-flow' | 'backflow-prevented';

interface FloatEquipmentDiagramProps {
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function FloatEquipmentDiagram({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: FloatEquipmentDiagramProps) {
  const [mode, setMode] = useState<ValveMode>('forward-flow');
  const t = reducedMotion ? 0 : anim.timeSec;
  const isOpen = mode === 'forward-flow';

  // Animated spring & ball stroke offset (open pushes ball down, shut seats ball firmly upward)
  const pulse = reducedMotion ? 0 : Math.sin(t * 5) * 2.5;
  const ballOffsetY = isOpen ? 18 + pulse * 0.5 : 0;
  const dashFlow = -(t * 74);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                11.6 Float Collar &amp; Float Shoe — One-Way Check Valve Cutaway
              </h2>
              <M11TagBadge category="ANIMATED SCHEMATIC" compact />
            </div>
            <p className="text-xs text-slate-400">
              Toggle between Forward Cement Flow and Backflow Prevention to observe the internal spring-ball valve concept. No pressure-test procedures or assembly specs are shown.
            </p>
          </div>
          <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setMode('forward-flow')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
                isOpen
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/45'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Forward Flow (Open)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('backflow-prevented')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
                !isOpen
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/45'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Backflow Sealed</span>
            </button>
          </div>
        </div>

        <CementingAnimationControls
          label="Valve Demo"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-4 bg-[#060c18] border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 780 430"
            className="w-full h-auto rounded-xl border border-slate-800 bg-[#08101f]"
            role="img"
            aria-label="Detailed animated cutaway of Float Collar and Float Shoe spring-loaded check valves"
          >
            <defs>
              <linearGradient id="m11FcBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="45%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>
              <linearGradient id="m11FcBrass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="50%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
              <linearGradient id="m11FcSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="50%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>

            {/* === LEFT UNIT: FLOAT COLLAR === */}
            <g transform="translate(215 36)">
              {/* Outer body */}
              <rect x="-76" y="34" width="152" height="278" rx="6" fill="url(#m11FcBody)" stroke="#93c5fd" strokeWidth="1.2" />
              {/* Top & bottom API casing threads */}
              <rect x="-68" y="0" width="136" height="44" rx="2" fill="url(#m11FcSteel)" />
              <rect x="-68" y="280" width="136" height="34" rx="2" fill="url(#m11FcSteel)" />
              {[10, 18, 26, 34, 288, 296, 304].map((y) => (
                <line key={y} x1="-68" y1={y} x2="68" y2={y} stroke="#475569" strokeWidth="1" opacity="0.65" />
              ))}
              {/* Hollow cutaway interior */}
              <rect x="-48" y="42" width="96" height="240" fill="#0b1220" />
              {/* Anti-blocking plate */}
              <rect x="-48" y="236" width="96" height="14" fill="#94a3b8" />
              {[-30, -10, 10, 30].map((hx) => (
                <rect key={hx} x={hx - 4} y="236" width="8" height="14" fill="#0b1220" />
              ))}
              {/* Brass Spoiler housing */}
              <path d="M -48 188 L -28 188 L -20 236 L -48 236 Z" fill="url(#m11FcBrass)" />
              <path d="M 48 188 L 28 188 L 20 236 L 48 236 Z" fill="url(#m11FcBrass)" />
              {/* Cross Basket & Ball Bar */}
              <rect x="-48" y="54" width="96" height="16" fill="#cbd5e1" />
              <rect x="-6" y="54" width="12" height={68 + ballOffsetY} fill="url(#m11FcSteel)" />
              {/* Coil spring */}
              <polyline
                points={`0,70 -16,${82 + ballOffsetY * 0.25} 16,${94 + ballOffsetY * 0.4} -16,${108 + ballOffsetY * 0.6} 16,${122 + ballOffsetY * 0.78} 0,${136 + ballOffsetY}`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Sealed ball valve */}
              <circle cx="0" cy={166 + ballOffsetY} r="22" fill="url(#m11FcSteel)" stroke="#1e293b" strokeWidth="1.5" />

              {/* Animated fluid flow overlay */}
              {isOpen ? (
                <g>
                  <line x1="-26" y1="6" x2="-26" y2="338" stroke="#22d3ee" strokeWidth="4" strokeDasharray="12 10" strokeDashoffset={dashFlow} />
                  <line x1="26" y1="6" x2="26" y2="338" stroke="#22d3ee" strokeWidth="4" strokeDasharray="12 10" strokeDashoffset={dashFlow} />
                </g>
              ) : (
                <g>
                  <line x1="0" y1="338" x2="0" y2="210" stroke="#fbbf24" strokeWidth="4.5" strokeDasharray="8 8" strokeDashoffset={dashFlow} />
                  <polygon points="0,198 -10,214 10,214" fill="#fbbf24" />
                  <line x1="-30" y1="166" x2="30" y2="166" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="4 3" />
                </g>
              )}

              <text x="0" y="362" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="bold">
                Float Collar
              </text>
            </g>

            {/* === RIGHT UNIT: FLOAT SHOE === */}
            <g transform="translate(565 36)">
              {/* Outer body with tapered guide nose */}
              <path
                d="M -72 60 L -72 288 L -54 316 L 54 316 L 72 288 L 72 60 L 42 10 L -42 10 Z"
                fill="url(#m11FcBody)"
                stroke="#93c5fd"
                strokeWidth="1.2"
              />
              {/* Bottom threads */}
              <rect x="-56" y="254" width="112" height="44" fill="url(#m11FcSteel)" opacity="0.4" />
              {/* Internal bore cutaway */}
              <rect x="-46" y="42" width="92" height="244" fill="#0b1220" />
              {/* Tapered top flow nose channel */}
              <polygon points="-24,10 24,10 14,44 -14,44" fill="#0b1220" />
              {/* Spoiler seat */}
              <path d="M -46 184 L -26 184 L -18 256 L -46 256 Z" fill="url(#m11FcBrass)" />
              <path d="M 46 184 L 26 184 L 18 256 L 46 256 Z" fill="url(#m11FcBrass)" />
              {/* Basket & spring */}
              <rect x="-46" y="56" width="92" height="14" fill="#cbd5e1" />
              <rect x="-5" y="56" width="10" height={66 + ballOffsetY} fill="url(#m11FcSteel)" />
              <polyline
                points={`0,70 -16,${82 + ballOffsetY * 0.25} 16,${94 + ballOffsetY * 0.4} -16,${108 + ballOffsetY * 0.6} 16,${122 + ballOffsetY * 0.78} 0,${136 + ballOffsetY}`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Sealed ball */}
              <circle cx="0" cy={166 + ballOffsetY} r="22" fill="url(#m11FcSteel)" stroke="#1e293b" strokeWidth="1.5" />

              {isOpen ? (
                <g>
                  <line x1="0" y1="-8" x2="0" y2="112" stroke="#22d3ee" strokeWidth="4.5" strokeDasharray="10 10" strokeDashoffset={dashFlow} />
                  <line x1="-22" y1="196" x2="-22" y2="338" stroke="#22d3ee" strokeWidth="4" strokeDasharray="10 10" strokeDashoffset={dashFlow} />
                  <line x1="22" y1="196" x2="22" y2="338" stroke="#22d3ee" strokeWidth="4" strokeDasharray="10 10" strokeDashoffset={dashFlow} />
                </g>
              ) : (
                <g>
                  <line x1="0" y1="340" x2="0" y2="210" stroke="#fbbf24" strokeWidth="4.5" strokeDasharray="8 8" strokeDashoffset={dashFlow} />
                  <polygon points="0,198 -10,214 10,214" fill="#fbbf24" />
                  <line x1="-28" y1="166" x2="28" y2="166" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="4 3" />
                </g>
              )}

              <text x="0" y="362" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="bold">
                Float Shoe
              </text>
            </g>

            {/* Shared Engineering Callouts */}
            <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="10.5" fill="#e2e8f0" fontWeight="600">
              <text x="22" y="96">Basket / Ball Bar</text>
              <line x1="118" y1="92" x2="170" y2="96" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="22" y="150">Coil Spring</text>
              <line x1="88" y1="146" x2="198" y2="146" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="22" y="206">Sealed Ball</text>
              <line x1="88" y1="202" x2="192" y2="202" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="22" y="246">Brass Spoiler</text>
              <line x1="98" y1="242" x2="176" y2="242" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="22" y="280">Anti-Blocking</text>
              <text x="22" y="292">Plate</text>
              <line x1="98" y1="278" x2="172" y2="278" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="658" y="64">Guide Nose</text>
              <line x1="652" y1="60" x2="604" y2="66" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="658" y="318">Casing Threads</text>
              <line x1="652" y1="314" x2="618" y2="306" stroke="#94a3b8" strokeWidth="1.2" />

              <text x="390" y="416" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {MODULE11_META.schematicDisclaimer}
              </text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 p-4 bg-slate-900 flex flex-col justify-between gap-3 text-xs">
          <div className="space-y-3">
            <div className={`rounded-xl border p-3.5 space-y-1.5 ${isOpen ? 'bg-cyan-950/30 border-cyan-500/40' : 'bg-amber-950/30 border-amber-500/45'}`}>
              <div className={`text-[10.5px] font-mono-tech font-bold ${isOpen ? 'text-cyan-300' : 'text-amber-300'}`}>
                {isOpen ? 'CONCEPTUAL FORWARD FLOW' : 'CONCEPTUAL BACKFLOW SEAL'}
              </div>
              <p className="text-slate-200 leading-relaxed">
                {isOpen
                  ? 'Downward slurry flow overcomes spring preload, unseating the sealed ball from the spoiler seat so fluid passes freely through the collar and shoe into the annulus.'
                  : 'When surface pumping stops, higher-density annular cement creates reverse pressure that assists the coil spring in holding the ball shut against its seat, resisting U-tubing.'}
              </p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div className="font-bold text-white">Key Distinction</div>
              <p className="text-slate-300 leading-relaxed">
                The <strong>Float Shoe</strong> sits at the bottommost joint with a rounded guide nose; the <strong>Float Collar</strong> sits slightly above it, providing dual check-valve redundancy and a landing seat for the wiper plugs.
              </p>
            </div>
          </div>
          <p className="text-[10.5px] text-slate-400 border-t border-slate-800 pt-2.5 leading-relaxed">
            Illustrative valve geometry only — not an assembly drawing, thread spec, or pressure-test guideline.
          </p>
        </div>
      </div>
    </section>
  );
}
