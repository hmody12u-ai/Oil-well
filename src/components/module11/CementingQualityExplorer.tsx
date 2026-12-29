import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { M11_QUALITY_CASES, MODULE11_META } from '../../data/bucs151hModule11Data';
import type { CementQualityCaseId } from '../../types/module11';
import { M11TagBadge } from './M11TagBadge';

function QualityCrossSection({ id }: { id: CementQualityCaseId }) {
  return (
    <svg viewBox="0 0 180 150" className="w-full h-auto rounded-lg border border-slate-800 bg-[#08101f]" aria-hidden="true">
      {/* Formation border */}
      <rect x="30" y="14" width="120" height="80" rx="8" fill="#4b4e57" stroke="#78716c" strokeWidth="1.5" />

      {id === 'good-coverage' && (
        <>
          <rect x="36" y="18" width="108" height="72" fill="#0891b2" opacity="0.88" />
          <rect x="68" y="14" width="44" height="80" fill="#0f172a" stroke="#cbd5e1" strokeWidth="4" />
        </>
      )}

      {id === 'incomplete-coverage' && (
        <>
          <rect x="36" y="18" width="108" height="34" fill="#5c4632" />
          <rect x="36" y="52" width="108" height="38" fill="#0891b2" opacity="0.88" />
          <rect x="68" y="14" width="44" height="80" fill="#0f172a" stroke="#cbd5e1" strokeWidth="4" />
        </>
      )}

      {id === 'channeling' && (
        <>
          <rect x="36" y="18" width="108" height="72" fill="#0891b2" opacity="0.88" />
          {/* Narrow bypassed mud channel */}
          <rect x="118" y="18" width="24" height="72" fill="#5c4632" />
          {/* Off-center eccentric casing */}
          <rect x="78" y="14" width="42" height="80" fill="#0f172a" stroke="#cbd5e1" strokeWidth="4" />
        </>
      )}

      {id === 'migration-paths' && (
        <>
          <rect x="36" y="18" width="108" height="72" fill="#0891b2" opacity="0.8" />
          <rect x="68" y="14" width="44" height="80" fill="#0f172a" stroke="#cbd5e1" strokeWidth="4" />
          <line x1="65" y1="88" x2="65" y2="18" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 4" />
          <polygon points="65,16 60,24 70,24" fill="#fbbf24" />
          <line x1="115" y1="88" x2="115" y2="18" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 4" />
          <polygon points="115,16 110,24 120,24" fill="#fbbf24" />
        </>
      )}

      {id === 'zonal-isolation' && (
        <>
          <rect x="8" y="16" width="164" height="22" fill="#1e3a8a" opacity="0.4" />
          <rect x="8" y="38" width="164" height="30" fill="#3f3f46" />
          <rect x="8" y="68" width="164" height="24" fill="#065f46" opacity="0.45" />
          <rect x="36" y="18" width="108" height="72" fill="#0891b2" opacity="0.92" />
          <rect x="68" y="14" width="44" height="80" fill="#0f172a" stroke="#cbd5e1" strokeWidth="4" />
          <line x1="10" y1="53" x2="170" y2="53" stroke="#10b981" strokeWidth="1.2" strokeDasharray="4 4" />
        </>
      )}

      {/* Radial Top-Down Mini Cross-Section */}
      <g transform="translate(90 122)">
        <circle cx="0" cy="0" r="22" fill={id === 'incomplete-coverage' ? '#5c4632' : '#0891b2'} stroke="#78716c" strokeWidth="1.5" />
        {id === 'channeling' && <path d="M 10 -19 A 22 22 0 0 1 10 19 L 6 10 A 10 10 0 0 0 6 -10 Z" fill="#5c4632" />}
        {id === 'migration-paths' && <circle cx="0" cy="0" r="12.5" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />}
        <circle cx={id === 'channeling' ? 4 : 0} cy="0" r="10" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function CementingQualityExplorer() {
  const [selectedId, setSelectedId] = useState<CementQualityCaseId>('good-coverage');
  const active = M11_QUALITY_CASES.find((c) => c.id === selectedId) ?? M11_QUALITY_CASES[0];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              11.11 Cementing Quality Concepts — Axial &amp; Radial Comparison
            </h2>
            <M11TagBadge category="EDUCATIONAL CONCEPT" compact />
          </div>
          <span className="text-[10.5px] font-mono-tech text-amber-300">
            Not a CBL/VDL or Actual Log
          </span>
        </div>
        <p className="text-xs text-slate-400">{MODULE11_META.qualityDisclaimer}</p>
      </div>

      {/* Side-by-Side 5 Conceptual Outcomes */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {M11_QUALITY_CASES.map((qc) => {
          const isSel = qc.id === selectedId;
          const levelColor =
            qc.isolationLevel === 'Effective'
              ? 'text-emerald-300'
              : qc.isolationLevel === 'Reduced'
                ? 'text-amber-300'
                : 'text-rose-300';
          return (
            <button
              key={qc.id}
              type="button"
              onClick={() => setSelectedId(qc.id)}
              className={`rounded-xl border p-2.5 text-left transition cursor-pointer flex flex-col gap-2 ${
                isSel
                  ? 'bg-cyan-500/10 border-cyan-400/60'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-600'
              }`}
            >
              <QualityCrossSection id={qc.id} />
              <div>
                <div className={`text-[10px] font-mono-tech font-bold ${levelColor}`}>
                  {qc.isolationLevel} Isolation
                </div>
                <div className="text-xs font-extrabold text-white mt-0.5">{qc.shortTitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Detail Explanation */}
      <div className="px-4 pb-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <div className="text-[10.5px] font-bold text-slate-400">Concept Title</div>
            <div className="text-sm font-extrabold text-white mt-0.5">{active.title}</div>
            <div className="text-[11px] text-cyan-300 mt-1">{active.visualCue}</div>
          </div>
          <div>
            <div className="text-[10.5px] font-bold text-slate-400">Conceptual Pattern</div>
            <p className="text-slate-200 leading-relaxed mt-0.5">{active.summary}</p>
          </div>
          <div>
            <div className="text-[10.5px] font-bold text-slate-400">Engineering Importance</div>
            <p className="text-slate-200 leading-relaxed mt-0.5">{active.engineeringImportance}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
