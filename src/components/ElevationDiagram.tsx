import { ELEVATION_FIELDS, ELEVATION_GLOSSARY, ELEVATION_VALUES } from '../data/bucs151hData';

export function ElevationDiagram() {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white text-sm">
              Elevation Reference Diagram (GL, RKB-GL, RTKB)
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech text-emerald-400">SOURCE INFORMATION</span>
          </div>
          <span className="text-xs text-slate-400">
            Architectural 2D vertical datum schematic
          </span>
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <svg
              viewBox="0 0 680 340"
              className="w-full h-auto rounded-xl bg-slate-950 border border-slate-800"
              role="img"
              aria-label="2D architectural elevation diagram showing GL at 22 meters, RKB-GL at 10.7 meters, and RTKB at 32.7 meters"
            >
              <defs>
                <linearGradient id="skyElevPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f2947" />
                  <stop offset="65%" stopColor="#25608c" />
                  <stop offset="100%" stopColor="#c49a6c" />
                </linearGradient>
                <linearGradient id="earthElevPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8c6a47" />
                  <stop offset="48%" stopColor="#4f4236" />
                  <stop offset="100%" stopColor="#1e2430" />
                </linearGradient>
                <linearGradient id="steelElev" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1d4ed8" />
                  <stop offset="50%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#1e3a8a" />
                </linearGradient>
                <linearGradient id="seaWave" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.9" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="680" height="224" fill="url(#skyElevPro)" />
              <rect x="0" y="224" width="680" height="72" fill="url(#earthElevPro)" />
              <rect x="0" y="296" width="680" height="44" fill="url(#seaWave)" />

              {/* Horizon dunes */}
              <path d="M0,224 Q160,198 340,214 T680,206 L680,224 Z" fill="#6b533e" opacity="0.6" />
              {/* Ground surface cap */}
              <rect x="0" y="222" width="680" height="4" fill="#e5c9a3" />

              {/* Subtle concrete rig pad */}
              <rect x="190" y="222" width="214" height="10" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
              <rect x="190" y="222" width="12" height="10" fill="#facc15" />
              <rect x="392" y="222" width="12" height="10" fill="#facc15" />

              {/* Substructure Box & X-Bracing */}
              <rect x="228" y="138" width="138" height="84" fill="#1e293b" fillOpacity="0.65" stroke="#94a3b8" strokeWidth="2.4" />
              <line x1="228" y1="138" x2="297" y2="222" stroke="#64748b" strokeWidth="2" />
              <line x1="297" y1="138" x2="228" y2="222" stroke="#64748b" strokeWidth="2" />
              <line x1="297" y1="138" x2="366" y2="222" stroke="#64748b" strokeWidth="2" />
              <line x1="366" y1="138" x2="297" y2="222" stroke="#64748b" strokeWidth="2" />

              {/* Yellow rig floor handrails */}
              <line x1="216" y1="120" x2="378" y2="120" stroke="#facc15" strokeWidth="2" />
              <line x1="216" y1="120" x2="216" y2="138" stroke="#facc15" strokeWidth="2" />
              <line x1="378" y1="120" x2="378" y2="138" stroke="#facc15" strokeWidth="2" />
              <rect x="216" y="132" width="162" height="8" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />

              {/* Steel Derrick Lattice */}
              <line x1="262" y1="132" x2="284" y2="24" stroke="url(#steelElev)" strokeWidth="4.5" />
              <line x1="332" y1="132" x2="310" y2="24" stroke="url(#steelElev)" strokeWidth="4.5" />
              <line x1="268" y1="100" x2="326" y2="100" stroke="#e2e8f0" strokeWidth="1.8" />
              <line x1="274" y1="70" x2="320" y2="70" stroke="#e2e8f0" strokeWidth="1.8" />
              <line x1="279" y1="44" x2="315" y2="44" stroke="#e2e8f0" strokeWidth="1.8" />
              <line x1="268" y1="100" x2="320" y2="70" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1="326" y1="100" x2="274" y2="70" stroke="#38bdf8" strokeWidth="1.5" />
              <rect x="278" y="18" width="38" height="9" rx="2" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />

              {/* BOP Stack beneath rig floor + cemented wellbore pipe */}
              <rect x="284" y="186" width="26" height="28" rx="2" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1.5" />
              <rect x="276" y="194" width="42" height="10" rx="1" fill="#3f6212" stroke="#a3e635" strokeWidth="1.2" />
              <rect x="288" y="214" width="18" height="84" fill="#64748b" />
              <rect x="292" y="132" width="10" height="166" fill="#38bdf8" />

              {/* Rotary Table / Kelly Bushing Marker */}
              <rect x="274" y="125" width="46" height="10" rx="2" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.4" />

              {/* RTKB Animated Datum Line */}
              <line x1="26" y1="130" x2="656" y2="130" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="7 5">
                <animate attributeName="stroke-dashoffset" from="24" to="0" dur="3s" repeatCount="indefinite" />
              </line>
              <rect x="26" y="96" width="194" height="26" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#fbbf24" strokeWidth="1.2" />
              <text x="36" y="113" fill="#fde047" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                RTKB = {ELEVATION_VALUES.rtkb.toFixed(1)} m (0 m MD)
              </text>

              {/* GL Datum Line */}
              <line x1="26" y1="224" x2="656" y2="224" stroke="#f8fafc" strokeWidth="2" />
              <rect x="26" y="232" width="152" height="24" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1.2" />
              <text x="36" y="248" fill="#f8fafc" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                GL = {ELEVATION_VALUES.gl.toFixed(1)} m
              </text>

              {/* Animated MSL Wave Baseline */}
              <path d="M0,296 Q85,290 170,296 T340,296 T510,296 T680,296" fill="none" stroke="#7dd3fc" strokeWidth="2" />
              <text x="34" y="320" fill="#e0f2fe" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Mean Sea Level Reference (0.0 m MSL — Illustrative Baseline)
              </text>

              {/* Dimension Arrow: RKB-GL (10.7 m) */}
              <line x1="426" y1="134" x2="426" y2="220" stroke="#22d3ee" strokeWidth="2.5" />
              <polygon points="426,130 420,141 432,141" fill="#22d3ee" />
              <polygon points="426,224 420,213 432,213" fill="#22d3ee" />
              <rect x="440" y="154" width="166" height="44" rx="7" fill="#0f172a" fillOpacity="0.92" stroke="#22d3ee" strokeWidth="1.4" />
              <text x="452" y="173" fill="#67e8f9" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                RKB-GL = {ELEVATION_VALUES.rkbGl.toFixed(1)} m
              </text>
              <text x="452" y="190" fill="#cbd5e1" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                Rig floor height above GL
              </text>

              {/* Dimension Arrow: GL above MSL (22 m) */}
              <line x1="600" y1="228" x2="600" y2="292" stroke="#f8fafc" strokeWidth="2.2" />
              <polygon points="600,224 594,235 606,235" fill="#f8fafc" />
              <polygon points="600,296 594,285 606,285" fill="#f8fafc" />
              <rect x="520" y="246" width="70" height="24" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#cbd5e1" />
              <text x="555" y="262" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                {ELEVATION_VALUES.gl} m
              </text>

              {/* Datum Arithmetic Verification Card */}
              <rect x="434" y="28" width="220" height="62" rx="9" fill="#0f172a" fillOpacity="0.92" stroke="#34d399" strokeWidth="1.4" />
              <text x="448" y="48" fill="#6ee7b7" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                ELEVATION ARITHMETIC CHECK
              </text>
              <text x="448" y="71" fill="#f8fafc" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                22.0 + 10.7 = 32.7 m
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3">
            {ELEVATION_FIELDS.map((field) => (
              <div key={field.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">{field.name}</span>
                  <span className="text-[10px] font-mono-tech text-emerald-400 whitespace-nowrap">
                    {field.status}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-mono-tech text-white">{field.value}</span>
                  <span className="text-xs font-mono-tech text-slate-400">{field.unit}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{field.explanation}</p>
                <div className="mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono-tech">
                  PDF Page: {field.pdfPageRef}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Educational Glossary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white">
            Educational Glossary — Drilling Elevation References
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Definitions explaining how GL, RKB, and RTKB establish the zero-depth reference for BUCS-151H.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {ELEVATION_GLOSSARY.map((entry) => (
            <div key={entry.acronym} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold font-mono-tech text-amber-400">
                  {entry.acronym}
                </span>
                <span className="text-xs font-mono-tech text-slate-300">{entry.valueText}</span>
              </div>
              <div className="text-xs font-semibold text-white mt-1">{entry.fullName}</div>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{entry.definition}</p>
              <p className="text-xs text-slate-300 mt-2 pt-2 border-t border-slate-800/80 leading-relaxed">
                {entry.engineeringRole}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
