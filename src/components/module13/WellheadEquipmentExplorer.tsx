import { useState } from 'react';
import { RotateCw, ZoomIn } from 'lucide-react';
import { M13_EQUIPMENT } from '../../data/bucs151hModule13Data';
import type { M13EquipmentId, M13EquipmentItem } from '../../types/module13';
import { M13TagBadge } from './M13TagBadge';

function EquipmentSvg({ kind, accent, rotated = false }: { kind: M13EquipmentItem['artworkKind']; accent: string; rotated?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 140"
      className="w-full h-36 bg-slate-950 rounded-lg border border-slate-800 block"
      role="img"
      aria-label={`Conceptual illustration of ${kind}`}
    >
      <defs>
        <linearGradient id={`eq-${kind}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="42%" stopColor={accent} />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
        <linearGradient id="eqSteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      <g transform={`translate(110,70) rotate(${rotated ? 90 : 0}) translate(-110,-70)`}>
        {kind === 'annular' && (
          <g>
            {/* Top & bottom API flanges with bolt studs */}
            <rect x="64" y="18" width="92" height="11" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="64" y="111" width="92" height="11" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            {[72, 86, 100, 120, 134, 148].map((bx) => (
              <g key={bx}>
                <circle cx={bx} cy="23.5" r="2" fill="#0f172a" />
                <circle cx={bx} cy="116.5" r="2" fill="#0f172a" />
              </g>
            ))}
            {/* Spherical domed Annular BOP body */}
            <path d="M74 29 L146 29 Q164 62 152 100 L146 111 L74 111 L68 100 Q56 62 74 29 Z" fill={`url(#eq-${kind})`} stroke="#0f172a" strokeWidth="1.5" />
            <rect x="64" y="64" width="92" height="10" fill="#1e293b" fillOpacity="0.45" />
            {/* Internal cutaway packing hint */}
            <ellipse cx="110" cy="54" rx="24" ry="8" fill="#0f172a" fillOpacity="0.55" stroke="#fecaca" strokeWidth="0.9" strokeDasharray="3 2" />
            <text x="110" y="92" fill="#fff" fontSize="8.5" fontWeight="700" textAnchor="middle">ANNULAR ELEMENT</text>
          </g>
        )}

        {(kind === 'double-ram' || kind === 'pipe-ram' || kind === 'blind-ram' || kind === 'shear-ram') && (
          <g>
            <rect x="74" y={kind === 'double-ram' ? 12 : 28} width="72" height="10" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="74" y={kind === 'double-ram' ? 118 : 102} width="72" height="10" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            {/* Single or Double hydraulic actuator wings */}
            {(kind === 'double-ram' ? [38, 86] : [62]).map((ry, idx) => (
              <g key={ry}>
                {/* Hydraulic bonnets & cylinders */}
                <rect x="18" y={ry - 6} width="30" height="22" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="0.9" />
                <rect x="48" y={ry - 10} width="26" height="30" rx="2" fill={`url(#eq-${kind})`} stroke="#0f172a" />
                <rect x="146" y={ry - 10} width="26" height="30" rx="2" fill={`url(#eq-${kind})`} stroke="#0f172a" />
                <rect x="172" y={ry - 6} width="30" height="22" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="0.9" />
                {/* Piston tailrods */}
                <rect x="8" y={ry + 1} width="10" height="8" fill="#cbd5e1" />
                <rect x="202" y={ry + 1} width="10" height="8" fill="#cbd5e1" />
                {/* Center Ram Body */}
                <rect x="74" y={ry - 14} width="72" height="38" rx="3" fill={`url(#eq-${kind})`} stroke="#0f172a" strokeWidth="1.2" />
                <rect x="88" y={ry - 3} width="44" height="16" rx="2" fill="#0f172a" fillOpacity="0.6" stroke="#fecaca" strokeWidth="0.8" />
                <text x="110" y={ry + 8} fill="#fef2f2" fontSize="7.5" fontWeight="700" textAnchor="middle">
                  {kind === 'double-ram'
                    ? idx === 0
                      ? 'UPPER RAM'
                      : 'LOWER RAM'
                    : kind === 'shear-ram'
                      ? 'SHEAR BLADES'
                      : kind === 'blind-ram'
                        ? 'BLIND BLOCKS'
                        : 'PIPE RAM'}
                </text>
              </g>
            ))}
          </g>
        )}

        {kind === 'spool' && (
          <g>
            <rect x="76" y="18" width="68" height="12" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="76" y="110" width="68" height="12" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="86" y="30" width="48" height="80" fill={`url(#eq-${kind})`} stroke="#0f172a" strokeWidth="1.4" />
            {/* Side outlet flanges */}
            <rect x="34" y="58" width="52" height="24" fill={`url(#eq-${kind})`} stroke="#0f172a" />
            <rect x="24" y="48" width="10" height="44" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="134" y="58" width="52" height="24" fill={`url(#eq-${kind})`} stroke="#0f172a" />
            <rect x="186" y="48" width="10" height="44" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <text x="110" y="73" fill="#fff" fontSize="8" fontWeight="700" textAnchor="middle">SIDE OUTLETS</text>
          </g>
        )}

        {(kind === 'adapter-flange' || kind === 'variable-flange') && (
          <g>
            <rect x="46" y="34" width="128" height="20" rx="3" fill="url(#eqSteel)" stroke="#0f172a" strokeWidth="1.4" />
            <rect
              x={kind === 'variable-flange' ? 62 : 46}
              y="84"
              width={kind === 'variable-flange' ? 96 : 128}
              height="20"
              rx="3"
              fill="url(#eqSteel)"
              stroke="#0f172a"
              strokeWidth="1.4"
            />
            <polygon
              points={
                kind === 'variable-flange'
                  ? '66,54 154,54 140,84 80,84'
                  : '66,54 154,54 154,84 66,84'
              }
              fill={accent}
              stroke="#0f172a"
              strokeWidth="1.4"
            />
            <text x="110" y="73" fill="#0f172a" fontSize="8.5" fontWeight="800" textAnchor="middle">
              {kind === 'variable-flange' ? '13-5/8" × 11"' : '10M × 5M'}
            </text>
            {[58, 76, 94, 126, 144, 162].map((bx) => (
              <circle key={bx} cx={bx} cy="44" r="2.2" fill="#0f172a" />
            ))}
          </g>
        )}

        {(kind === 'casing-head' || kind === 'tubing-spool') && (
          <g>
            {/* Cellar context for casing head */}
            {kind === 'casing-head' && (
              <>
                <rect x="18" y="96" width="184" height="32" fill="#1e293b" stroke="#475569" strokeDasharray="3 2" />
                <rect x="92" y="92" width="36" height="44" fill="#64748b" stroke="#0f172a" />
              </>
            )}
            <rect x="66" y="20" width="88" height="12" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <rect x="66" y="92" width="88" height="12" rx="2" fill="url(#eqSteel)" stroke="#0f172a" />
            <polygon points="78,32 142,32 134,92 86,92" fill={`url(#eq-${kind})`} stroke="#0f172a" strokeWidth="1.4" />
            {/* Internal Bore & Hanger Cutaway */}
            <rect x="98" y="20" width="24" height="84" fill="#0f172a" fillOpacity="0.82" />
            <polygon points="94,48 126,48 122,64 98,64" fill="#fbbf24" stroke="#0f172a" strokeWidth="0.9" />
            {/* Side valve outlets */}
            <rect x="44" y="54" width="38" height="16" fill="#64748b" stroke="#0f172a" />
            <rect x="138" y="54" width="38" height="16" fill="#64748b" stroke="#0f172a" />
            <text x="110" y="122" fill="#cbd5e1" fontSize="8" fontWeight="700" textAnchor="middle">
              {kind === 'tubing-spool' ? 'TUBING HANGER SEAT' : 'CASING HANGER & CELLAR'}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

export function WellheadEquipmentExplorer() {
  const [selectedId, setSelectedId] = useState<M13EquipmentId>('annular-21');
  const [category, setCategory] = useState<'All' | 'BOP Stack' | 'Casing Head' | 'Tubing Spool'>('All');
  const [zoomed, setZoomed] = useState(false);
  const [rotated, setRotated] = useState(false);

  const visible =
    category === 'All' ? M13_EQUIPMENT : M13_EQUIPMENT.filter((e) => e.category === category);
  const selected = M13_EQUIPMENT.find((e) => e.id === selectedId) ?? M13_EQUIPMENT[0];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>BUCS-151H Wellhead &amp; BOP Equipment Explorer</span>
            <M13TagBadge category="SOURCE" compact />
            <M13TagBadge category="ILLUSTRATIVE" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Educational conceptual geometry (not manufacturing drawings). Select any item to inspect its role and position in the wellhead assembly.
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {(['All', 'BOP Stack', 'Casing Head', 'Tubing Spool'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition ${
                category === cat
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Component Zoom Inspector */}
      <div className="bg-slate-950 border border-slate-700/80 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        <div className="space-y-2">
          <div className={`transition-transform origin-center ${zoomed ? 'scale-110' : 'scale-100'}`}>
            <EquipmentSvg kind={selected.artworkKind} accent={selected.accentColor} rotated={rotated} />
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((v) => !v)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10.5px] text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <ZoomIn className="w-3 h-3" />
              <span>{zoomed ? 'Standard View' : 'Zoom View'}</span>
            </button>
            <button
              type="button"
              onClick={() => setRotated((v) => !v)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10.5px] text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
              <span>Rotate 90°</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono-tech text-cyan-300">
                {selected.category} · {selected.sizeLabel}
              </div>
              <h4 className="text-base font-extrabold text-white">{selected.name}</h4>
            </div>
            <span className="font-mono-tech text-xs font-bold text-amber-300 bg-amber-950/35 border border-amber-500/40 px-2.5 py-1 rounded-lg">
              {selected.pressureDesignation}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Source-Listed Description</div>
              <p className="text-slate-200 mt-0.5 leading-relaxed">{selected.sourceDescription}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Assembly Position</div>
              <p className="text-slate-200 mt-0.5 leading-relaxed">{selected.assemblyPosition}</p>
            </div>
          </div>

          <p className="text-slate-300 leading-relaxed">{selected.explanation}</p>
          {selected.notes && (
            <p className="text-[11px] text-rose-300">{selected.notes}</p>
          )}
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {visible.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setRotated(false);
              }}
              className={`text-left bg-slate-950 border rounded-xl p-3 space-y-2 transition cursor-pointer ${
                active ? 'border-cyan-400/70 bg-slate-900/80' : 'border-slate-800 hover:border-slate-600'
              }`}
            >
              <EquipmentSvg kind={item.artworkKind} accent={item.accentColor} />
              <div>
                <div className="text-[10px] font-mono-tech text-slate-400">{item.category}</div>
                <div className="text-xs font-bold text-white leading-snug">{item.name}</div>
                <div className="text-[10.5px] text-amber-300 font-mono-tech mt-0.5">{item.pressureDesignation}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
