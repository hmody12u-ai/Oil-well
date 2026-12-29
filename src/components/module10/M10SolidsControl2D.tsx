import { useState } from 'react';
import { Filter } from 'lucide-react';
import { M10_EQUIPMENT_ITEMS } from '../../data/bucs151hModule10Data';
import type { M10AnimState, M10EquipmentId } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';

interface M10SolidsControl2DProps {
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10SolidsControl2D({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10SolidsControl2DProps) {
  const [selectedId, setSelectedId] = useState<M10EquipmentId>('shale-shaker');
  const active = M10_EQUIPMENT_ITEMS.find((e) => e.id === selectedId) ?? M10_EQUIPMENT_ITEMS[0];
  const t = reducedMotion ? 0 : anim.timeSec;

  const flowOff = -(t * 48);
  const shake = reducedMotion ? 0 : Math.sin(t * 24) * 1.4;
  const spinDeg = reducedMotion ? 0 : (t * 220) % 360;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                10.8 Solids Control Equipment — Interactive Encyclopedia
              </h2>
              <M10TagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Select any unit along the conceptual surface-fluid chain. No equipment capacities, screen sizes, or operating settings are invented.
            </p>
          </div>
        </div>

        <M10AnimControlsBar
          label="Solids Control"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      {/* Animated Conceptual Surface Train SVG */}
      <div className="bg-[#070d18] p-3 border-b border-slate-800">
        <svg
          viewBox="0 0 780 210"
          className="w-full h-auto rounded-xl border border-slate-800"
          role="img"
          aria-label="Conceptual animated surface solids-control equipment chain"
        >
          <rect x="0" y="0" width="780" height="210" fill="#09101f" />

          {/* Connecting fluid flow line */}
          <line x1="20" y1="104" x2="760" y2="104" stroke="#334155" strokeWidth="8" />
          <line x1="20" y1="104" x2="760" y2="104" stroke="#22d3ee" strokeWidth="2.8" strokeDasharray="10 8" strokeDashoffset={flowOff} />

          {/* 1. Shale Shaker */}
          <g onClick={() => setSelectedId('shale-shaker')} transform={`translate(0 ${shake})`} className="cursor-pointer">
            <rect x="28" y="62" width="98" height="72" rx="8" fill="#1e293b" stroke={selectedId === 'shale-shaker' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'shale-shaker' ? 2.6 : 1.4} />
            <line x1="38" y1="84" x2="116" y2="100" stroke="#f59e0b" strokeWidth="3" strokeDasharray="4 3" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={48 + i * 24} cy={98 + ((t * 28 + i * 9) % 24)} r="2.6" fill="#22d3ee" />
            ))}
            <text x="77" y="156" textAnchor="middle" fill={selectedId === 'shale-shaker' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">1. Shale Shaker</text>
          </g>

          {/* 2. Desander */}
          <g onClick={() => setSelectedId('desander')} className="cursor-pointer">
            <rect x="156" y="56" width="96" height="84" rx="8" fill="#1e293b" stroke={selectedId === 'desander' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'desander' ? 2.6 : 1.4} />
            {[182, 224].map((cx) => (
              <polygon key={cx} points={`${cx - 14},74 ${cx + 14},74 ${cx + 4},118 ${cx - 4},118`} fill="#0f172a" stroke="#0ea5e9" strokeWidth="1.5" />
            ))}
            <circle cx="182" cy={120 + ((t * 20) % 14)} r="2.6" fill="#d6b48c" />
            <circle cx="224" cy={120 + ((t * 20 + 7) % 14)} r="2.6" fill="#d6b48c" />
            <text x="204" y="156" textAnchor="middle" fill={selectedId === 'desander' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">2. Desander</text>
          </g>

          {/* 3. Desilter */}
          <g onClick={() => setSelectedId('desilter')} className="cursor-pointer">
            <rect x="282" y="56" width="96" height="84" rx="8" fill="#1e293b" stroke={selectedId === 'desilter' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'desilter' ? 2.6 : 1.4} />
            {[302, 330, 358].map((cx) => (
              <polygon key={cx} points={`${cx - 9},76 ${cx + 9},76 ${cx + 2.5},116 ${cx - 2.5},116`} fill="#0f172a" stroke="#38bdf8" strokeWidth="1.3" />
            ))}
            <text x="330" y="156" textAnchor="middle" fill={selectedId === 'desilter' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">3. Desilter</text>
          </g>

          {/* 4. Centrifuge */}
          <g onClick={() => setSelectedId('centrifuge')} className="cursor-pointer">
            <rect x="408" y="60" width="96" height="76" rx="8" fill="#1e293b" stroke={selectedId === 'centrifuge' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'centrifuge' ? 2.6 : 1.4} />
            <g transform={`translate(456 98) rotate(${spinDeg})`}>
              <circle cx="0" cy="0" r="22" fill="#0f172a" stroke="#a78bfa" strokeWidth="2" />
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#a78bfa" strokeWidth="2" />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="#c4b5fd" strokeWidth="2" />
            </g>
            <text x="456" y="156" textAnchor="middle" fill={selectedId === 'centrifuge' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">4. Centrifuge</text>
          </g>

          {/* 5. Mud Tanks */}
          <g onClick={() => setSelectedId('mud-tanks')} className="cursor-pointer">
            <rect x="534" y="62" width="102" height="72" rx="8" fill="#1e293b" stroke={selectedId === 'mud-tanks' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'mud-tanks' ? 2.6 : 1.4} />
            <rect x="542" y="88" width="86" height="38" rx="4" fill="#0e7490" opacity="0.7" />
            <path d={`M 548 ${96 + Math.sin(t * 4) * 2.5} Q 585 ${88 - Math.sin(t * 4) * 3} 622 ${96 + Math.sin(t * 4) * 2.5}`} fill="none" stroke="#67e8f9" strokeWidth="2" />
            <text x="585" y="156" textAnchor="middle" fill={selectedId === 'mud-tanks' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">5. Mud Tanks</text>
          </g>

          {/* 6. Mixing Hopper */}
          <g onClick={() => setSelectedId('mixing-hopper')} className="cursor-pointer">
            <rect x="664" y="62" width="90" height="72" rx="8" fill="#1e293b" stroke={selectedId === 'mixing-hopper' ? '#38bdf8' : '#64748b'} strokeWidth={selectedId === 'mixing-hopper' ? 2.6 : 1.4} />
            <polygon points="692,72 726,72 715,104 703,104" fill="#334155" stroke="#10b981" strokeWidth="1.6" />
            <circle cx="709" cy={76 + ((t * 24) % 24)} r="3" fill="#6ee7b7" />
            <text x="709" y="156" textAnchor="middle" fill={selectedId === 'mixing-hopper' ? '#38bdf8' : '#cbd5e1'} fontSize="10" fontWeight="bold">6. Hopper</text>
          </g>

          <text x="390" y="192" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Return Flow → Coarse Removal → Sand → Silt → Fine Solids → Active Tanks → Conditioning
          </text>
        </svg>
      </div>

      {/* Equipment Cards Grid + Active Detail Panel */}
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {M10_EQUIPMENT_ITEMS.map((item) => {
            const isSel = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  isSel
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-[10px] font-mono-tech text-slate-400">#{item.order}</div>
                <div className="text-xs font-bold mt-0.5">{item.name}</div>
              </button>
            );
          })}
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-mono-tech text-emerald-400 uppercase">{active.stageLabel}</div>
            <h3 className="text-sm font-extrabold text-white">{active.name}</h3>
            <p className="text-slate-300 leading-relaxed">{active.generalPurpose}</p>
          </div>
          <div className="space-y-2">
            <div>
              <span className="font-bold text-slate-200">Surface Position: </span>
              <span className="text-slate-400">{active.positionDescription}</span>
            </div>
            <div>
              <span className="font-bold text-slate-200">Educational Working Concept: </span>
              <span className="text-slate-400">{active.workingConcept}</span>
            </div>
            <div>
              <span className="font-bold text-slate-200">Relative Target: </span>
              <span className="text-cyan-300">{active.particleTarget}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
