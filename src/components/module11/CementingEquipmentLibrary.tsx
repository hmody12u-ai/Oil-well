import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { M11_EQUIPMENT_ITEMS, MODULE11_META } from '../../data/bucs151hModule11Data';
import type { CementEquipmentId } from '../../types/module11';
import { M11TagBadge } from './M11TagBadge';

function EquipmentSvg({ id, active }: { id: CementEquipmentId; active: boolean }) {
  const strokeHi = active ? '#38bdf8' : '#64748b';
  return (
    <svg viewBox="0 0 180 120" className="w-full h-auto block" aria-hidden="true">
      <defs>
        <linearGradient id={`eqSteel-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="35%" stopColor="#cbd5e1" />
          <stop offset="65%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`eqBrass-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="50%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="176" height="116" rx="8" fill="#070d18" stroke={strokeHi} strokeWidth={active ? 1.8 : 0.8} />

      {id === 'cementing-head' && (
        <g>
          <rect x="70" y="14" width="40" height="92" rx="4" fill={`url(#eqSteel-${id})`} stroke="#94a3b8" strokeWidth="1" />
          <rect x="60" y="26" width="60" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
          <rect x="60" y="56" width="60" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
          <rect x="60" y="88" width="60" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
          {/* Side manifold valves */}
          <rect x="110" y="34" width="24" height="8" rx="2" fill="#ef4444" />
          <rect x="110" y="66" width="24" height="8" rx="2" fill="#10b981" />
          <line x1="42" y1="38" x2="70" y2="38" stroke="#38bdf8" strokeWidth="4" />
          <line x1="42" y1="70" x2="70" y2="70" stroke="#fbbf24" strokeWidth="4" />
          <circle cx="90" cy="48" r="5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1" />
          <circle cx="90" cy="78" r="5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1" />
        </g>
      )}

      {id === 'cementing-lines' && (
        <g>
          <path d="M 18 82 L 56 82 L 56 38 L 124 38 L 124 72 L 162 72" fill="none" stroke={`url(#eqSteel-${id})`} strokeWidth="10" strokeLinejoin="round" />
          <path d="M 18 82 L 56 82 L 56 38 L 124 38 L 124 72 L 162 72" fill="none" stroke="#22d3ee" strokeWidth="2.2" strokeDasharray="8 6" />
          {/* Swivel unions */}
          {[[56, 82], [56, 38], [124, 38], [124, 72]].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="7.5" fill="#b45309" stroke="#fde68a" strokeWidth="1.1" />
          ))}
          {/* Isolation valve handle */}
          <rect x="82" y="28" width="16" height="20" rx="2" fill="#dc2626" stroke="#fecaca" strokeWidth="0.9" />
          <line x1="76" y1="24" x2="104" y2="24" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {id === 'float-shoe' && (
        <g>
          <path d="M 60 16 L 120 16 L 120 82 L 106 106 Q 90 112 74 106 L 60 82 Z" fill={`url(#eqBrass-${id})`} stroke="#451a03" strokeWidth="1.2" />
          {/* Internal cut cavity */}
          <rect x="74" y="22" width="32" height="58" rx="4" fill="#0f172a" />
          {/* Threads */}
          {[22, 27, 32].map((y) => (
            <line key={y} x1="60" y1={y} x2="120" y2={y} stroke="#451a03" strokeWidth="0.9" opacity="0.55" />
          ))}
          {/* Spring & sealed ball */}
          <polyline points="90,34 83,40 97,46 83,52 97,58 90,62" fill="none" stroke="#e2e8f0" strokeWidth="1.8" />
          <circle cx="90" cy="68" r="7.5" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
          {/* Exit port */}
          <rect x="84" y="80" width="12" height="24" fill="#38bdf8" opacity="0.65" />
        </g>
      )}

      {id === 'float-collar' && (
        <g>
          <rect x="58" y="14" width="64" height="92" rx="3" fill={`url(#eqSteel-${id})`} stroke="#334155" strokeWidth="1.2" />
          <rect x="70" y="24" width="40" height="72" rx="3" fill="#0f172a" />
          {/* Basket & ball bar */}
          <line x1="72" y1="34" x2="108" y2="34" stroke="#94a3b8" strokeWidth="3" />
          <line x1="90" y1="34" x2="90" y2="44" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* Spring & sealed ball */}
          <polyline points="90,44 82,50 98,56 82,62 90,66" fill="none" stroke="#e2e8f0" strokeWidth="1.7" />
          <circle cx="90" cy="72" r="7" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          {/* Spoiler & anti-blocking plate */}
          <rect x="72" y="79" width="36" height="10" fill={`url(#eqBrass-${id})`} />
          <line x1="72" y1="90" x2="108" y2="90" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />
        </g>
      )}

      {id === 'stage-collar' && (
        <g>
          <rect x="62" y="12" width="56" height="96" rx="3" fill={`url(#eqSteel-${id})`} stroke="#334155" strokeWidth="1.2" />
          <rect x="74" y="12" width="32" height="96" fill="#0f172a" />
          {/* Radial cementing ports */}
          <rect x="60" y="48" width="16" height="12" fill="#22d3ee" />
          <rect x="104" y="48" width="16" height="12" fill="#22d3ee" />
          {/* Sliding opening & closing sleeves */}
          <rect x="74" y="28" width="32" height="14" rx="1" fill={`url(#eqBrass-${id})`} stroke="#451a03" strokeWidth="0.9" />
          <rect x="74" y="68" width="32" height="14" rx="1" fill={`url(#eqBrass-${id})`} stroke="#451a03" strokeWidth="0.9" />
          <line x1="56" y1="54" x2="36" y2="54" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="4 3" />
          <line x1="124" y1="54" x2="144" y2="54" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="4 3" />
        </g>
      )}

      {id === 'liner-hanger' && (
        <g>
          {/* Outer host casing walls */}
          <rect x="46" y="12" width="10" height="84" fill="#64748b" />
          <rect x="124" y="12" width="10" height="84" fill="#64748b" />
          {/* Inner liner top */}
          <rect x="68" y="34" width="44" height="76" fill={`url(#eqSteel-${id})`} />
          <rect x="76" y="34" width="28" height="76" fill="#0f172a" />
          {/* Expanding mechanical slips gripping host casing */}
          <polygon points="56,42 68,48 68,62 56,56" fill="#f59e0b" stroke="#451a03" strokeWidth="1" />
          <polygon points="124,42 112,48 112,62 124,56" fill="#f59e0b" stroke="#451a03" strokeWidth="1" />
          {/* Sealing packer elastomer lap */}
          <rect x="56" y="68" width="12" height="14" rx="2" fill="#10b981" />
          <rect x="112" y="68" width="12" height="14" rx="2" fill="#10b981" />
        </g>
      )}

      {id === 'centralizer' && (
        <g>
          <rect x="72" y="14" width="36" height="92" fill={`url(#eqSteel-${id})`} />
          {/* End collars */}
          <rect x="68" y="24" width="44" height="9" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <rect x="68" y="87" width="44" height="9" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          {/* Curved bow springs */}
          <path d="M 70 32 Q 36 60 70 88" fill="none" stroke="#fbbf24" strokeWidth="4" />
          <path d="M 110 32 Q 144 60 110 88" fill="none" stroke="#fbbf24" strokeWidth="4" />
          <path d="M 86 32 Q 72 60 86 88" fill="none" stroke="#d97706" strokeWidth="2.8" opacity="0.8" />
          <path d="M 94 32 Q 108 60 94 88" fill="none" stroke="#d97706" strokeWidth="2.8" opacity="0.8" />
        </g>
      )}

      {id === 'casing' && (
        <g>
          {/* Left & Right bevelled wall cutaway */}
          <rect x="52" y="14" width="16" height="92" fill={`url(#eqSteel-${id})`} stroke="#0f172a" strokeWidth="1" />
          <rect x="112" y="14" width="16" height="92" fill={`url(#eqSteel-${id})`} stroke="#0f172a" strokeWidth="1" />
          <rect x="68" y="14" width="44" height="92" fill="#1e293b" opacity="0.4" />
          {/* Threaded API coupling collar */}
          <rect x="46" y="46" width="88" height="28" rx="2" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="46" y="46" width="24" height="28" fill={`url(#eqSteel-${id})`} stroke="#334155" strokeWidth="1" />
          <rect x="110" y="46" width="24" height="28" fill={`url(#eqSteel-${id})`} stroke="#334155" strokeWidth="1" />
          {[52, 58, 64, 70].map((y) => (
            <line key={y} x1="50" y1={y} x2="66" y2={y} stroke="#475569" strokeWidth="0.9" />
          ))}
        </g>
      )}

      {id === 'cement-plug' && (
        <g>
          {/* Bottom hollow plug (left) */}
          <g transform="translate(56 26)">
            <rect x="-18" y="10" width="36" height="44" rx="4" fill="#0f766e" stroke="#99f6e4" strokeWidth="1" />
            {[-20, -20, -20].map((_, i) => (
              <path key={i} d={`M -26 ${20 + i * 12} Q 0 ${28 + i * 12} 26 ${20 + i * 12}`} fill="none" stroke="#5eead4" strokeWidth="4" strokeLinecap="round" />
            ))}
            <rect x="-5" y="12" width="10" height="40" fill="#0f172a" />
          </g>
          {/* Top solid wiper plug (right) */}
          <g transform="translate(124 26)">
            <rect x="-18" y="10" width="36" height="44" rx="4" fill="#18181b" stroke="#fbbf24" strokeWidth="1" />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M -26 ${20 + i * 12} Q 0 ${28 + i * 12} 26 ${20 + i * 12}`} fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            ))}
          </g>
          <text x="56" y="102" textAnchor="middle" fill="#99f6e4" fontSize="9" fontFamily="monospace">Bottom</text>
          <text x="124" y="102" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">Top</text>
        </g>
      )}

      {id === 'accessories' && (
        <g>
          {/* Cement basket umbrella fins */}
          <rect x="74" y="18" width="32" height="84" fill={`url(#eqSteel-${id})`} />
          <polygon points="74,72 42,38 56,34 74,56" fill={`url(#eqBrass-${id})`} stroke="#451a03" strokeWidth="1" />
          <polygon points="106,72 138,38 124,34 106,56" fill={`url(#eqBrass-${id})`} stroke="#451a03" strokeWidth="1" />
          {/* Stop collar band */}
          <rect x="68" y="80" width="44" height="10" rx="2" fill="#f59e0b" stroke="#451a03" strokeWidth="1" />
          {/* Opening bomb silhouette */}
          <polygon points="90,26 98,38 94,54 86,54 82,38" fill="#cbd5e1" stroke="#334155" strokeWidth="0.9" />
        </g>
      )}
    </svg>
  );
}

export function CementingEquipmentLibrary() {
  const [selectedId, setSelectedId] = useState<CementEquipmentId>('float-collar');
  const active = M11_EQUIPMENT_ITEMS.find((e) => e.id === selectedId) ?? M11_EQUIPMENT_ITEMS[0];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              11.5 Cementing Equipment Encyclopedia (10 Cutaway Illustrations)
            </h2>
            <M11TagBadge category="EDUCATIONAL CONCEPT" compact />
          </div>
          <p className="text-xs text-slate-400">
            Select any surface or downhole cementing component to inspect its technical cutaway and engineering role. No manufacturer part numbers or dimensions are invented.
          </p>
        </div>
        <span className="text-[10.5px] font-mono-tech text-slate-400">
          {MODULE11_META.schematicDisclaimer}
        </span>
      </div>

      {/* Active Spotlight Card */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/40 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 max-w-[340px] w-full mx-auto">
          <EquipmentSvg id={active.id} active />
        </div>
        <div className="md:col-span-7 space-y-2.5 text-xs">
          <div className="space-y-0.5">
            <div className="text-[10.5px] font-mono-tech text-amber-300">
              #{active.order} · {active.systemZone}
            </div>
            <h3 className="text-lg font-extrabold text-white">{active.name}</h3>
            <p className="text-slate-200 leading-relaxed">{active.generalPurpose}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div>
              <div className="text-[10.5px] font-bold text-slate-400">Position in System</div>
              <p className="text-slate-300 mt-0.5 leading-relaxed">{active.positionInSystem}</p>
            </div>
            <div>
              <div className="text-[10.5px] font-bold text-slate-400">BUCS-151H Context</div>
              <p className="text-cyan-300 font-semibold mt-0.5">{active.relatedCasings}</p>
            </div>
          </div>
          <p className="text-slate-300 leading-relaxed pt-2 border-t border-slate-800">
            {active.educationalExplanation}
          </p>
        </div>
      </div>

      {/* 10 Component Cards Grid */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {M11_EQUIPMENT_ITEMS.map((item) => {
          const isSel = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-xl border p-2.5 text-left transition cursor-pointer flex flex-col gap-2 ${
                isSel
                  ? 'bg-cyan-500/10 border-cyan-400/60'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-600'
              }`}
            >
              <EquipmentSvg id={item.id} active={isSel} />
              <div>
                <div className="text-[9.5px] font-mono-tech text-slate-400">
                  #{item.order} · {item.systemZone.split(' · ')[0]}
                </div>
                <div className={`text-xs font-bold mt-0.5 ${isSel ? 'text-cyan-200' : 'text-white'}`}>
                  {item.name}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
