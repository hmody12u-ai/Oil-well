import { useMemo, useState } from 'react';
import { CheckCircle2, Info, ShieldCheck, Wrench } from 'lucide-react';
import { WC_EQUIPMENT_SPECS } from '../../data/bucs151hModule17Data';
import type { WcEquipmentArtwork, WcEquipmentSpec } from '../../types/module17';

const CATEGORIES: Array<WcEquipmentSpec['category'] | 'All'> = [
  'All',
  'Surface Containment',
  'Manifolds & Lines',
  'Circulating System',
  'Tubulars & Wellhead',
];

function EquipmentCutawaySvg({ artwork, timeSec }: { artwork: WcEquipmentArtwork; timeSec: number }) {
  const dash = -(timeSec * 36);
  const rot = (timeSec * 150) % 360;

  return (
    <svg viewBox="0 0 420 230" className="w-full h-auto block rounded-lg bg-[#0b111c] border border-slate-800">
      <defs>
        <linearGradient id="eq-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="eq-red" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {/* Subtle blueprint grid */}
      {[40, 80, 120, 160, 200].map((y) => (
        <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#1e293b" strokeWidth="0.6" />
      ))}
      {[60, 120, 180, 240, 300, 360].map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2="230" stroke="#1e293b" strokeWidth="0.6" />
      ))}

      {artwork === 'bop-stack' && (
        <g>
          <rect x="195" y="12" width="30" height="206" fill="#1e3a5f" stroke="#7dd3fc" strokeWidth="1" />
          <path d="M 155 40 L 265 40 L 278 64 L 265 86 L 155 86 L 142 64 Z" fill="url(#eq-red)" stroke="#fca5a5" strokeWidth="1.4" />
          <rect x="148" y="94" width="124" height="44" rx="3" fill="url(#eq-red)" stroke="#fca5a5" strokeWidth="1.4" />
          <rect x="112" y="102" width="36" height="12" fill="url(#eq-steel)" />
          <rect x="272" y="102" width="36" height="12" fill="url(#eq-steel)" />
          <rect x="112" y="120" width="36" height="12" fill="url(#eq-steel)" />
          <rect x="272" y="120" width="36" height="12" fill="url(#eq-steel)" />
          <rect x="166" y="146" width="88" height="24" rx="2" fill="url(#eq-steel)" stroke="#fbbf24" strokeWidth="1.3" />
          <rect x="148" y="178" width="124" height="26" rx="3" fill="url(#eq-red)" stroke="#fca5a5" strokeWidth="1.4" />
          <text x="210" y="67" fontSize="9" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">ANNULAR</text>
          <text x="210" y="120" fontSize="9" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">DOUBLE RAM</text>
          <text x="210" y="161" fontSize="8" fill="#fef3c7" fontFamily="monospace" textAnchor="middle">SPOOL</text>
          <text x="210" y="195" fontSize="8.5" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">SINGLE RAM</text>
        </g>
      )}

      {artwork === 'annular' && (
        <g>
          <path d="M 110 42 L 310 42 L 340 112 L 310 184 L 110 184 L 80 112 Z" fill="url(#eq-red)" stroke="#fca5a5" strokeWidth="1.8" />
          <rect x="172" y="20" width="76" height="190" fill="#0f172a" />
          <rect x="196" y="12" width="28" height="206" fill="#64748b" stroke="#e2e8f0" strokeWidth="1" />
          {/* Elastomeric packing donut */}
          <rect x="128" y="80" width="56" height="62" rx="14" fill="#111827" stroke="#fbbf24" strokeWidth="1.8" />
          <rect x="236" y="80" width="56" height="62" rx="14" fill="#111827" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="210" y="204" fontSize="9" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            ELASTOMER PACKING ELEMENT
          </text>
        </g>
      )}

      {artwork === 'ram' && (
        <g>
          <rect x="126" y="54" width="168" height="118" rx="6" fill="url(#eq-red)" stroke="#fca5a5" strokeWidth="1.8" />
          <rect x="40" y="76" width="86" height="72" rx="5" fill="url(#eq-steel)" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="294" y="76" width="86" height="72" rx="5" fill="url(#eq-steel)" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="182" y="28" width="56" height="172" fill="#0f172a" />
          <rect x="148" y="88" width="44" height="46" rx="4" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="228" y="88" width="44" height="46" rx="4" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="198" y="18" width="24" height="192" fill="#64748b" stroke="#e2e8f0" />
          <text x="210" y="218" fontSize="9" fill="#fecaca" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            OPPOSING HYDRAULIC RAM BLOCKS
          </text>
        </g>
      )}

      {(artwork === 'choke-manifold' || artwork === 'kill-line' || artwork === 'choke-line') && (
        <g>
          <path d="M 42 114 L 378 114" stroke={artwork === 'kill-line' ? '#0284c7' : '#f97316'} strokeWidth="12" fill="none" />
          <path d="M 42 114 L 378 114" stroke={artwork === 'kill-line' ? '#bae6fd' : '#fed7aa'} strokeWidth="2.4" strokeDasharray="8 6" strokeDashoffset={dash} fill="none" />
          {artwork === 'choke-manifold' && (
            <>
              <path d="M 110 114 L 110 56 L 310 56 L 310 114" stroke="#f97316" strokeWidth="8" fill="none" />
              <path d="M 110 114 L 110 172 L 310 172 L 310 114" stroke="#f97316" strokeWidth="8" fill="none" />
              <circle cx="210" cy="56" r="16" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="210" y="59" fontSize="7.5" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">J1</text>
              <circle cx="210" cy="172" r="16" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="210" y="175" fontSize="7.5" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">J4</text>
            </>
          )}
          <rect x="130" y="96" width="38" height="36" rx="4" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.4" />
          <text x="149" y="117" fontSize="8" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            {artwork === 'kill-line' ? 'CHK' : 'HCR'}
          </text>
          <rect x="252" y="96" width="38" height="36" rx="4" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.4" />
          <text x="271" y="117" fontSize="8" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            {artwork === 'kill-line' ? 'Y1' : 'GV'}
          </text>
          <text x="210" y="214" fontSize="9" fill="#cbd5e1" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            {artwork === 'kill-line' ? 'KILL INJECTION PATH (70 MPa MANIFOLD)' : 'CHOKE / RETURN CONTROL LINE'}
          </text>
        </g>
      )}

      {(artwork === 'standpipe' || artwork === 'mud-pumps') && (
        <g>
          {artwork === 'standpipe' ? (
            <>
              <rect x="86" y="34" width="18" height="168" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1.5" />
              <path d="M 95 34 Q 210 18 270 84 L 270 184" stroke="#38bdf8" strokeWidth="8" fill="none" strokeDasharray="8 6" strokeDashoffset={dash} />
              <circle cx="95" cy="116" r="18" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="95" y="119" fontSize="8" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">SPP</text>
              <rect x="254" y="148" width="32" height="54" rx="3" fill="#475569" stroke="#e2e8f0" />
              <text x="210" y="218" fontSize="9" fill="#bae6fd" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                STANDPIPE → ROTARY HOSE → TDS
              </text>
            </>
          ) : (
            <>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x={84 + i * 94} y="66" width="66" height="92" rx="8" fill="url(#eq-steel)" stroke="#38bdf8" strokeWidth="1.5" />
                  <circle cx={117 + i * 94} cy="112" r="18" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.5" />
                  <line x1={117 + i * 94} y1="112" x2={117 + i * 94 + Math.cos(((rot + i * 120) * Math.PI) / 180) * 14} y2={112 + Math.sin(((rot + i * 120) * Math.PI) / 180) * 14} stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                </g>
              ))}
              <line x1="60" y1="184" x2="360" y2="184" stroke="#0284c7" strokeWidth="10" />
              <line x1="60" y1="184" x2="360" y2="184" stroke="#bae6fd" strokeWidth="2.4" strokeDasharray="8 6" strokeDashoffset={dash} />
              <text x="210" y="214" fontSize="9" fill="#bae6fd" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                TRIPLEX MUD PUMP &amp; DISCHARGE HEADER
              </text>
            </>
          )}
        </g>
      )}

      {artwork === 'mud-tanks' && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={54 + i * 108} y="68" width="94" height="106" rx="4" fill="#0f2540" stroke="#60a5fa" strokeWidth="1.5" />
              <rect x={58 + i * 108} y="98" width="86" height="72" rx="2" fill="#0284c7" fillOpacity="0.65" />
              <g transform={`translate(${101 + i * 108}, 126) rotate(${rot * 0.6})`}>
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#bae6fd" strokeWidth="3" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#bae6fd" strokeWidth="2" />
              </g>
              <text x={101 + i * 108} y="86" fontSize="8" fill="#e0f2fe" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                {i === 2 ? 'TRIP TANK' : `PIT #${i + 1}`}
              </text>
            </g>
          ))}
          <text x="210" y="206" fontSize="9" fill="#bae6fd" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            ACTIVE PITS · TRIP TANK · LEVEL SENSORS
          </text>
        </g>
      )}

      {(artwork === 'drill-string' || artwork === 'drill-pipe') && (
        <g>
          <rect x="174" y="16" width="72" height="196" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          <rect x="192" y="12" width="36" height="202" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.3" />
          <rect x="199" y="12" width="22" height="202" fill="#0c4a6e" />
          <rect x="184" y="76" width="52" height="26" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1.3" />
          <line x1="210" y1="16" x2="210" y2="206" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="7 6" strokeDashoffset={dash} />
          {artwork === 'drill-string' && (
            <>
              <rect x="188" y="146" width="44" height="22" rx="3" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.4" />
              <text x="210" y="160" fontSize="7.2" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">FLOAT</text>
            </>
          )}
          <text x="210" y="220" fontSize="9" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            {artwork === 'drill-string' ? 'DRILL STRING + BHA FLOAT VALVE' : 'DRILL PIPE & TOOL JOINT PROFILE'}
          </text>
        </g>
      )}

      {(artwork === 'casing' || artwork === 'wellhead') && (
        <g>
          {artwork === 'casing' ? (
            <>
              <rect x="116" y="18" width="24" height="190" fill="#475569" stroke="#94a3b8" />
              <rect x="280" y="18" width="24" height="190" fill="#475569" stroke="#94a3b8" />
              <rect x="140" y="18" width="12" height="190" fill="#cbd5e1" />
              <rect x="268" y="18" width="12" height="190" fill="#cbd5e1" />
              <rect x="164" y="18" width="10" height="190" fill="#38bdf8" />
              <rect x="246" y="18" width="10" height="190" fill="#38bdf8" />
              <rect x="184" y="18" width="8" height="190" fill="#fbbf24" />
              <rect x="228" y="18" width="8" height="190" fill="#fbbf24" />
              <text x="210" y="220" fontSize="8.8" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                20" · 13-3/8" · 9-5/8" · 7" LINER
              </text>
            </>
          ) : (
            <>
              <rect x="128" y="42" width="164" height="44" rx="4" fill="#0e7490" stroke="#67e8f9" strokeWidth="1.6" />
              <rect x="112" y="96" width="196" height="58" rx="4" fill="#0f3d56" stroke="#22d3ee" strokeWidth="1.6" />
              <rect x="148" y="154" width="124" height="46" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
              <text x="210" y="68" fontSize="8.5" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">11" TUBING SPOOL (35 MPa)</text>
              <text x="210" y="128" fontSize="8.5" fill="#cffafe" fontFamily="monospace" textAnchor="middle" fontWeight="700">13-5/8" CASING HEAD (35 MPa)</text>
              <text x="210" y="181" fontSize="8" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle">20" / 13-3/8" CASINGS</text>
            </>
          )}
        </g>
      )}
    </svg>
  );
}

export function WellControlEquipment2D({ timeSec }: { timeSec: number }) {
  const [category, setCategory] = useState<WcEquipmentSpec['category'] | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(WC_EQUIPMENT_SPECS[0].id);

  const visible = useMemo(
    () => (category === 'All' ? WC_EQUIPMENT_SPECS : WC_EQUIPMENT_SPECS.filter((e) => e.category === category)),
    [category]
  );

  const active = WC_EQUIPMENT_SPECS.find((e) => e.id === selectedId) ?? visible[0] ?? WC_EQUIPMENT_SPECS[0];

  return (
    <div className="space-y-4">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition border ${
              category === cat
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
        <span className="ml-auto text-[11px] font-mono-tech text-slate-400">
          {visible.length} of {WC_EQUIPMENT_SPECS.length} units
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
        {/* Selectable Unit Directory */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 max-h-[640px] overflow-y-auto">
          {visible.map((eq) => {
            const isSel = active.id === eq.id;
            return (
              <button
                key={eq.id}
                type="button"
                onClick={() => setSelectedId(eq.id)}
                className={`w-full p-3 text-left transition cursor-pointer ${
                  isSel ? 'bg-cyan-500/12' : 'hover:bg-slate-950/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
                  <span className={isSel ? 'text-cyan-300 font-bold' : 'text-slate-400'}>{eq.tagId}</span>
                  <span className="text-slate-500">{eq.category}</span>
                </div>
                <div className="text-xs font-bold text-white mt-0.5">{eq.name}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{eq.pressureRating}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Equipment Cutaway & Technical Profile */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono-tech text-cyan-300">
                {active.tagId} · {active.category} · {active.provenance}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">{active.name}</h3>
            </div>
            <div className="text-right font-mono-tech text-[10.5px]">
              <div className="text-slate-400 font-sans text-[10px]">Pressure Rating Basis</div>
              <div className={active.pressureProvenance === 'PENDING VERIFICATION' ? 'text-amber-300 font-bold' : 'text-emerald-300 font-bold'}>
                {active.pressureProvenance}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-4 items-start">
            <EquipmentCutawaySvg artwork={active.artwork} timeSec={timeSec} />

            <div className="space-y-3 text-xs">
              <div>
                <div className="font-semibold text-white flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Function &amp; Purpose</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11.5px]">{active.functionSummary}</p>
              </div>
              <div>
                <div className="text-slate-400 text-[10.5px]">Documented Rating / Status</div>
                <div className="font-mono-tech text-[11px] text-amber-200 mt-0.5">{active.pressureRating}</div>
              </div>
              <div>
                <div className="font-semibold text-white mb-1 text-[11px]">Main Components</div>
                <ul className="space-y-1 text-[11px] text-slate-300">
                  {active.mainComponents.map((mc) => (
                    <li key={mc}>· {mc}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                <span>Inspection &amp; Maintenance Awareness</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
                {active.inspectionAwareness.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                <span>Educational Engineering Note</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{active.educationalNote}</p>
              <div className="text-[10px] font-mono-tech text-slate-400 pt-1">
                Source Reference: {active.sourceRef}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
