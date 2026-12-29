import { useState } from 'react';
import { M12_LOGGING_TOOLS } from '../../data/bucs151hModule12Data';
import type { M12LoggingTool, M12ToolId } from '../../types/module12';
import { M12TagBadge } from './M12TagBadge';

interface LoggingToolEncyclopediaProps {
  selectedToolId: M12ToolId;
  onSelectTool: (id: M12ToolId) => void;
}

function ToolSvgArtwork({ tool }: { tool: M12LoggingTool }) {
  const c = tool.accentColor;
  const id = tool.id;
  return (
    <svg viewBox="0 0 180 112" className="w-full h-28 bg-slate-950 rounded-lg border border-slate-800 block">
      <defs>
        <linearGradient id={`tg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="48%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {/* Subtle blueprint grid */}
      <line x1="0" y1="56" x2="180" y2="56" stroke="#334155" strokeWidth="0.6" strokeDasharray="3 3" />

      {/* Main mandrel silhouette per tool family */}
      <rect x="26" y="42" width="128" height="28" rx="5" fill={`url(#tg-${id})`} stroke="#0f172a" strokeWidth="1.2" />
      <rect x="12" y="48" width="14" height="16" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.8" />
      <polygon points="154,42 168,56 154,70" fill="#475569" stroke="#cbd5e1" strokeWidth="0.9" />

      {/* Distinctive mechanical geometry per tool */}
      {(id === 'gr' || id === 'spectral-gr') && (
        <>
          <rect x="52" y="47" width="76" height="18" rx="3" fill="#0f172a" stroke={c} strokeWidth="1.4" />
          <rect x="60" y="51" width={id === 'spectral-gr' ? '18' : '60'} height="10" rx="1" fill={c} fillOpacity="0.85" />
          {id === 'spectral-gr' && (
            <>
              <rect x="82" y="51" width="18" height="10" rx="1" fill="#38bdf8" fillOpacity="0.85" />
              <rect x="104" y="51" width="18" height="10" rx="1" fill="#f59e0b" fillOpacity="0.85" />
            </>
          )}
          <path d="M90 36 L90 22 M76 38 L70 26 M104 38 L110 26" stroke={c} strokeWidth="1.4" strokeDasharray="2 2" />
        </>
      )}

      {id === 'sp' && (
        <>
          <line x1="12" y1="56" x2="168" y2="56" stroke="#1e293b" strokeWidth="2" />
          <circle cx="62" cy="56" r="7" fill={c} stroke="#0f172a" strokeWidth="1.2" />
          <circle cx="118" cy="56" r="7" fill={c} stroke="#0f172a" strokeWidth="1.2" />
          <path d="M62 42 Q90 20 118 42" fill="none" stroke={c} strokeWidth="1.4" strokeDasharray="3 2" />
        </>
      )}

      {id === 'cal' && (
        <>
          <path d="M64 42 L92 18 L120 42" fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" />
          <path d="M64 70 L92 94 L120 70" fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="92" cy="18" r="3.5" fill="#e2e8f0" />
          <circle cx="92" cy="94" r="3.5" fill="#e2e8f0" />
        </>
      )}

      {(id === 'dll' || id === 'msfl') && (
        <>
          {[46, 68, 90, 112, 134].map((x) => (
            <rect key={x} x={x - 3} y="41" width="6" height="30" rx="1" fill={c} stroke="#0f172a" strokeWidth="0.7" />
          ))}
          {id === 'msfl' && (
            <rect x="64" y="26" width="52" height="12" rx="4" fill="#1e293b" stroke={c} strokeWidth="1.6" />
          )}
          <path d="M90 74 Q90 96 122 96 M90 74 Q90 96 58 96" fill="none" stroke={c} strokeWidth="1.3" strokeDasharray="3 2" />
        </>
      )}

      {(id === 'cross-dipole-sonic' || id === 'dt') && (
        <>
          <rect x="44" y="46" width="16" height="20" rx="2" fill={c} />
          <rect x="76" y="46" width="58" height="20" rx="2" fill="#0f172a" stroke={c} strokeWidth="1" />
          {[84, 96, 108, 120].map((x) => (
            <rect key={x} x={x} y="49" width="6" height="14" rx="1" fill={c} fillOpacity="0.85" />
          ))}
          <path d="M52 38 Q78 22 104 38 M52 74 Q78 90 104 74" fill="none" stroke={c} strokeWidth="1.3" strokeDasharray="3 2" />
        </>
      )}

      {(id === 'den' || id === 'cnc') && (
        <>
          <rect x="52" y="28" width="74" height="14" rx="5" fill="#1e293b" stroke={c} strokeWidth="1.8" />
          <path d="M56 70 Q90 90 124 70" fill="none" stroke="#cbd5e1" strokeWidth="2.2" />
          <circle cx="68" cy="35" r="4" fill={c} />
          <circle cx="106" cy="35" r="4" fill="#fde047" />
        </>
      )}

      {(id === 'cbl' || id === 'vdl') && (
        <>
          <path d="M38 42 Q54 22 70 42 M110 42 Q126 22 142 42" fill="none" stroke="#cbd5e1" strokeWidth="1.8" />
          <path d="M38 70 Q54 90 70 70 M110 70 Q126 90 142 70" fill="none" stroke="#cbd5e1" strokeWidth="1.8" />
          <rect x="46" y="47" width="14" height="18" rx="2" fill="#f43f5e" />
          <rect x="88" y="47" width="12" height="18" rx="2" fill={c} />
          <rect x="122" y="47" width="12" height="18" rx="2" fill="#38bdf8" />
          <path d="M53 45 Q90 22 128 45" fill="none" stroke={c} strokeWidth="1.3" strokeDasharray="2 2" />
        </>
      )}

      {id === 'ccl' && (
        <>
          {[56, 72, 88, 104, 120].map((x) => (
            <rect key={x} x={x} y="45" width="7" height="22" rx="1" fill="#0f172a" stroke={c} strokeWidth="1.4" />
          ))}
          <path d="M50 34 Q90 18 130 34" fill="none" stroke={c} strokeWidth="1.3" strokeDasharray="4 2" />
        </>
      )}

      {id === 'pcl' && (
        <>
          <rect x="18" y="46" width="24" height="20" fill="#78350f" stroke="#f59e0b" strokeWidth="1.3" />
          <rect x="46" y="44" width="92" height="24" rx="4" fill="#1e293b" stroke={c} strokeWidth="1.8" />
          <circle cx="92" cy="56" r="6" fill={c} />
          <text x="90" y="90" fill="#fda4af" fontSize="8" textAnchor="middle" fontFamily="ui-monospace">
            PIPE-CONVEYED CONCEPT
          </text>
        </>
      )}

      {(id === 'mwd' || id === 'lwd') && (
        <>
          <rect x="20" y="39" width="140" height="34" rx="3" fill={id === 'mwd' ? '#7c2d12' : '#422006'} stroke={c} strokeWidth="1.8" />
          <rect x="48" y="47" width="34" height="18" rx="2" fill={c} />
          <rect x="92" y="47" width="42" height="18" rx="2" fill={id === 'lwd' ? '#10b981' : '#fbbf24'} />
          <path d="M36 28 Q90 14 144 28" fill="none" stroke={c} strokeWidth="1.4" strokeDasharray="3 3" />
        </>
      )}
    </svg>
  );
}

const GROUPS = [
  'All',
  'Nuclear & Lithology',
  'Electrical & Borehole',
  'Acoustic & Cement',
  'Drilling & Conveyance',
] as const;

export function LoggingToolEncyclopedia({
  selectedToolId,
  onSelectTool,
}: LoggingToolEncyclopediaProps) {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  const visible =
    group === 'All' ? M12_LOGGING_TOOLS : M12_LOGGING_TOOLS.filter((t) => t.group === group);
  const selected = M12_LOGGING_TOOLS.find((t) => t.id === selectedToolId) ?? M12_LOGGING_TOOLS[0];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Wireline &amp; LWD Tool Encyclopedia (16 Tools)</span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Individual technical 2D conceptual illustrations for every logging tool listed in Table 12-2. No tool models, dimensions, manufacturer specs, or calibration values are invented.
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                group === g
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Tool Spotlight */}
      <div className="bg-slate-950 border border-slate-700/80 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        <div>
          <ToolSvgArtwork tool={selected} />
        </div>
        <div className="lg:col-span-2 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono-tech text-[11px] font-bold" style={{ color: selected.accentColor }}>
                {selected.abbreviation}
              </span>
              <h4 className="text-base font-bold text-white">{selected.name}</h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] font-mono-tech text-slate-300 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded">
                {selected.context}
              </span>
              {!selected.expansionVerified && (
                <M12TagBadge category="REQUIRES VERIFICATION" compact />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Measurement Concept</div>
              <p className="text-slate-200 mt-0.5 leading-relaxed">{selected.measurementConcept}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-400">Typical Information Provided</div>
              <p className="text-slate-200 mt-0.5 leading-relaxed">{selected.typicalInformation}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-400">
            <span>
              <strong className="text-slate-300">Table 12-2 Usage:</strong> {selected.sourceUsage}
            </span>
            <span>
              <strong className="text-slate-300">String Position:</strong> {selected.stringPosition}
            </span>
          </div>
          {selected.expansionNote && (
            <p className="text-[10.5px] text-rose-300 leading-relaxed">{selected.expansionNote}</p>
          )}
        </div>
      </div>

      {/* All Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {visible.map((tool) => {
          const active = tool.id === selectedToolId;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelectTool(tool.id)}
              className={`text-left bg-slate-950 border rounded-xl p-3 space-y-2 transition cursor-pointer ${
                active ? 'border-cyan-400/70 bg-slate-900/90' : 'border-slate-800 hover:border-slate-600'
              }`}
            >
              <ToolSvgArtwork tool={tool} />
              <div className="space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono-tech text-[10px] font-bold" style={{ color: tool.accentColor }}>
                    {tool.abbreviation}
                  </span>
                  <span className="text-[9.5px] text-slate-400 truncate">{tool.context}</span>
                </div>
                <div className="text-xs font-bold text-white leading-snug">{tool.name}</div>
                <div className="text-[10px] text-slate-400 line-clamp-2">{tool.typicalInformation}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
