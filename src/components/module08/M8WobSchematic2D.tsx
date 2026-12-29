import { useState } from 'react';
import { AlertTriangle, ArrowDown } from 'lucide-react';
import type { M8AnimState } from '../../types/module08';
import { M8AnimControlsBar } from './M8AnimControlsBar';
import { M8TagBadge } from './M8TagBadge';

interface M8WobSchematic2DProps {
  anim: M8AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

const WOB_ZONES = [
  {
    id: 'tension',
    title: 'Upper Drill Pipe (Suspended / Tension Zone)',
    desc: 'At surface and along most of the upper drill pipe, the string is supported from the rig hoisting system. Keeping the slender pipe in tension helps prevent buckling.',
  },
  {
    id: 'collar',
    title: 'Heavy Drill Collar Section (Load Source Concept)',
    desc: 'Thicker, heavier tubulars positioned above the bit conceptually supply downward axial weight so the bit presses against rock while upper pipe remains supported.',
  },
  {
    id: 'bit-contact',
    title: 'Bit & Bottomhole Interface (Axial Load Transfer)',
    desc: 'Weight on Bit (WOB) is the conceptual downward axial force acting at the bit face where cutters engage rock or cement accessories.',
  },
  {
    id: 'measurement',
    title: 'Conceptual Arrow vs. Real Measurement',
    desc: 'Animated arrows illustrate direction ONLY. Actual wellsite WOB depends on string weight in mud, drag, inclination, and calibrated surface or downhole sensors.',
  },
];

export function M8WobSchematic2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M8WobSchematic2DProps) {
  const [zoneId, setZoneId] = useState<string>('bit-contact');
  const activeZone = WOB_ZONES.find((z) => z.id === zoneId) ?? WOB_ZONES[0];

  const t = reducedMotion ? 0 : anim.timeSec;
  const arrowShift = Math.sin(t * 4) * 6;
  const glow = reducedMotion ? 0.65 : 0.4 + Math.sin(t * 4) * 0.35;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <ArrowDown className="w-4 h-4 text-amber-300" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                8.4 Weight on Bit (WOB) — Educational Explanation
              </h2>
              <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <p className="text-xs text-slate-400">
              Visual explanation of conceptual axial loading from the drill string to the bit. No numeric WOB setpoints, kN ranges, or controllers are provided.
            </p>
          </div>
        </div>
        <M8AnimControlsBar
          label="WOB Diagram"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 bg-[#090d16] border border-slate-800 rounded-2xl p-4 flex items-center justify-center">
          <svg
            viewBox="0 0 360 390"
            className="w-full max-w-[380px] h-auto"
            role="img"
            aria-label="Animated 2D conceptual Weight on Bit axial loading schematic"
          >
            <defs>
              <linearGradient id="wobSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="30%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#f1f5f9" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="wobGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="45%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>

            {/* Wellbore wall frame */}
            <rect x="86" y="20" width="188" height="316" fill="#0f172a" stroke="#475569" strokeWidth="2" rx="6" />
            <rect x="52" y="332" width="256" height="44" rx="4" fill="#3a2d22" stroke="#8c6d4d" strokeWidth="1.4" />
            <text x="180" y="358" textAnchor="middle" fill="#fde68a" fontSize="10" fontFamily="monospace">
              Bottomhole Formation Contact
            </text>

            {/* Hook / Hoist support arrows (upward tension) */}
            <g className="cursor-pointer" onClick={() => setZoneId('tension')}>
              <line x1="180" y1="6" x2="180" y2="28" stroke="#38bdf8" strokeWidth="3" />
              <polygon points="180,2 174,14 186,14" fill="#38bdf8" />
              <rect x="164" y="26" width="32" height="148" fill="url(#wobSteel)" stroke={zoneId === 'tension' ? '#38bdf8' : '#64748b'} strokeWidth={zoneId === 'tension' ? 2.5 : 1} />
              <text x="278" y="64" fill="#7dd3fc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                ↑ Hoist Support
              </text>
              <text x="278" y="77" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                (Upper String)
              </text>
            </g>

            {/* Heavy Collar Section */}
            <g className="cursor-pointer" onClick={() => setZoneId('collar')}>
              <rect x="152" y="174" width="56" height="114" fill="url(#wobSteel)" stroke={zoneId === 'collar' ? '#f59e0b' : '#cbd5e1'} strokeWidth={zoneId === 'collar' ? 2.5 : 1.2} />
              <text x="180" y="232" textAnchor="middle" fill="#0f172a" fontSize="9" fontFamily="monospace" fontWeight="bold">
                COLLAR
              </text>
              <text x="278" y="218" fill="#fcd34d" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                Axial Weight
              </text>
              <text x="278" y="230" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                (Conceptual)
              </text>
            </g>

            {/* Animated Downward WOB Force Arrows */}
            {[124, 236].map((ax) => (
              <g key={ax} transform={`translate(0 ${arrowShift})`} opacity={0.65 + glow * 0.35}>
                <line x1={ax} y1="186" x2={ax} y2="274" stroke="#f59e0b" strokeWidth="4" />
                <polygon points={`${ax},288 ${ax - 8},270 ${ax + 8},270`} fill="#fbbf24" />
              </g>
            ))}

            {/* Drill Bit pressing bottomhole */}
            <g className="cursor-pointer" onClick={() => setZoneId('bit-contact')}>
              <path d="M148 288 L212 288 L218 312 L202 332 L158 332 L142 312 Z" fill="url(#wobGold)" stroke={zoneId === 'bit-contact' ? '#ffffff' : '#fde68a'} strokeWidth={zoneId === 'bit-contact' ? 2.4 : 1.2} />
              {/* Reaction force arrows pushing upward from rock */}
              <ellipse cx="180" cy="332" rx="34" ry="8" fill="#f59e0b" opacity={glow * 0.65} />
              <text x="180" y="314" textAnchor="middle" fill="#0f172a" fontSize="9" fontFamily="monospace" fontWeight="bold">
                BIT
              </text>
            </g>

            {/* Reaction label */}
            <text x="16" y="320" fill="#fde68a" fontSize="8.5" fontFamily="monospace">
              Contact Face
            </text>
            <text x="16" y="234" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="bold">
              ↓ WOB
            </text>
            <text x="16" y="246" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
              (No value)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-3 justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {WOB_ZONES.map((z) => {
              const active = z.id === zoneId;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoneId(z.id)}
                  className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                    active
                      ? 'bg-amber-500/15 border-amber-400/60 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs font-bold leading-snug">{z.title}</div>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{z.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="bg-slate-900 border border-amber-500/35 rounded-xl p-3.5 space-y-2">
            <div className="text-xs font-extrabold text-amber-300">{activeZone.title}</div>
            <p className="text-xs text-slate-300 leading-relaxed">{activeZone.desc}</p>
            <div className="pt-2 border-t border-slate-800 flex items-start gap-2 text-[11px] text-amber-200">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Conceptual illustration only. Real WOB is never controlled from this module and no operating setpoint or kN range is displayed.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
