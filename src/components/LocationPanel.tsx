import { WELLHEAD_COORDS, WELL_LOCATION_FIELDS, WELL_TARGETS } from '../data/bucs151hData';

export function LocationPanel() {
  const wh = WELLHEAD_COORDS;
  const t1 = WELL_TARGETS[0];
  const t2 = WELL_TARGETS[1];

  const minX = 732250;
  const maxX = 733450;
  const minY = 3547180;
  const maxY = 3547520;

  const plotLeft = 72;
  const plotRight = 610;
  const plotTop = 50;
  const plotBottom = 266;

  const plotX = (easting: number) => plotLeft + ((easting - minX) / (maxX - minX)) * (plotRight - plotLeft);
  const plotY = (northing: number) => plotBottom - ((northing - minY) / (maxY - minY)) * (plotBottom - plotTop);

  const pWh = { x: plotX(wh.x), y: plotY(wh.y) };
  const pT1 = { x: plotX(t1.plannedX), y: plotY(t1.plannedY) };
  const pT2 = { x: plotX(t2.plannedX), y: plotY(t2.plannedY) };

  const dxTotal = t2.plannedX - wh.x;
  const dyTotal = t2.plannedY - wh.y;
  const planarDistT1T2 = Math.hypot(t2.plannedX - t1.plannedX, t2.plannedY - t1.plannedY);
  const scalePxPer200m = ((200 / (maxX - minX)) * (plotRight - plotLeft));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-white text-sm">
            Wellhead &amp; Target Coordinate Grid ({wh.crs})
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tech text-emerald-400">SOURCE INFORMATION</span>
        </div>
        <span className="text-xs text-slate-400">
          Precision planar CAD grid — zero unverified map conversion
        </span>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <svg
            viewBox="0 0 650 326"
            className="w-full h-full min-h-[280px] rounded-xl border border-slate-800"
            role="img"
            aria-label="Precision 2D planar WGS-84 UTM survey plot showing Wellhead, Target 1, and Target 2"
          >
            <defs>
              <linearGradient id="blueprintBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#081426" />
                <stop offset="100%" stopColor="#0f213b" />
              </linearGradient>
              <pattern id="minorGrid" width="22" height="22" patternUnits="userSpaceOnUse">
                <path d="M 22 0 L 0 0 0 22" fill="none" stroke="rgba(56, 189, 248, 0.08)" strokeWidth="0.7" />
              </pattern>
            </defs>

            <rect x="0" y="0" width="650" height="326" fill="url(#blueprintBg)" />
            <rect x={plotLeft} y={plotTop} width={plotRight - plotLeft} height={plotBottom - plotTop} fill="url(#minorGrid)" />

            {/* Major Planar Grid Lines */}
            {[732300, 732600, 732900, 733200].map((gx) => (
              <g key={gx}>
                <line x1={plotX(gx)} y1={plotTop} x2={plotX(gx)} y2={plotBottom} stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1" />
                <text x={plotX(gx)} y={plotBottom + 16} fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                  {gx} E
                </text>
              </g>
            ))}
            {[3547200, 3547300, 3547400, 3547500].map((gy) => (
              <g key={gy}>
                <line x1={plotLeft} y1={plotY(gy)} x2={plotRight} y2={plotY(gy)} stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1" />
                <text x={plotLeft - 8} y={plotY(gy) + 3.5} fill="#94a3b8" fontSize="9.5" textAnchor="end" fontFamily="JetBrains Mono, monospace">
                  {gy}
                </text>
              </g>
            ))}

            <rect x={plotLeft} y={plotTop} width={plotRight - plotLeft} height={plotBottom - plotTop} fill="none" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.4" />

            {/* Header Label */}
            <text x={plotLeft} y={32} fill="#f8fafc" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              WGS-84 UTM PLAN VIEW · EASTING (m) vs. NORTHING (m)
            </text>

            {/* Right-Angle ΔX / ΔY Survey Projection Legs (WH -> T2) */}
            <line x1={pWh.x} y1={pWh.y} x2={pT2.x} y2={pWh.y} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="1.4" strokeDasharray="4 4" />
            <line x1={pT2.x} y1={pWh.y} x2={pT2.x} y2={pT2.y} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="1.4" strokeDasharray="4 4" />
            <text x={(pWh.x + pT2.x) / 2} y={pWh.y + 14} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              ΔX = +{dxTotal} m
            </text>
            <text x={pT2.x + 8} y={(pWh.y + pT2.y) / 2} fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              +{dyTotal}
            </text>

            {/* Compass Rose (Grid North) */}
            <g transform="translate(572, 84)">
              <circle cx="0" cy="0" r="21" fill="#0f172a" fillOpacity="0.88" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1.2" />
              <polygon points="0,-16 -5,0 0,-3 5,0" fill="#38bdf8" />
              <polygon points="0,16 -4,2 0,4 4,2" fill="#475569" />
              <text x="0" y="-24" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                N
              </text>
            </g>

            {/* Planned Azimuth Path */}
            <line x1={pWh.x} y1={pWh.y} x2={pT1.x} y2={pT1.y} stroke="#38bdf8" strokeWidth="3.2" strokeDasharray="8 5">
              <animate attributeName="stroke-dashoffset" from="26" to="0" dur="2.5s" repeatCount="indefinite" />
            </line>
            <line x1={pT1.x} y1={pT1.y} x2={pT2.x} y2={pT2.y} stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />

            {/* Soft halos around points */}
            <circle cx={pWh.x} cy={pWh.y} r="14" fill="#38bdf8" fillOpacity="0.2" />
            <circle cx={pT1.x} cy={pT1.y} r="14" fill="#f59e0b" fillOpacity="0.22" />
            <circle cx={pT2.x} cy={pT2.y} r="14" fill="#f97316" fillOpacity="0.22" />

            {/* Precision Crosshair Markers */}
            <circle cx={pWh.x} cy={pWh.y} r="6.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <circle cx={pT1.x} cy={pT1.y} r="6.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
            <circle cx={pT2.x} cy={pT2.y} r="6.5" fill="#f97316" stroke="#0f172a" strokeWidth="2" />

            {/* Callout Badges */}
            <rect x={pWh.x + 12} y={pWh.y + 10} width="136" height="24" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#38bdf8" strokeWidth="1" />
            <text x={pWh.x + 20} y={pWh.y + 25.5} fill="#bae6fd" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              WH {wh.x}, {wh.y}
            </text>

            <rect x={pT1.x - 102} y={pT1.y - 38} width="138" height="24" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#f59e0b" strokeWidth="1" />
            <text x={pT1.x - 94} y={pT1.y - 22.5} fill="#fde047" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              T1 {t1.plannedX}, {t1.plannedY}
            </text>

            <rect x={pT2.x - 118} y={pT2.y - 38} width="138" height="24" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#f97316" strokeWidth="1" />
            <text x={pT2.x - 110} y={pT2.y - 22.5} fill="#fdba74" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              T2 {t2.plannedX}, {t2.plannedY}
            </text>

            {/* Metric Scale Bar */}
            <g transform={`translate(${plotLeft}, 306)`}>
              <rect x="0" y="0" width={scalePxPer200m} height="5" fill="#f8fafc" />
              <rect x={scalePxPer200m} y="0" width={scalePxPer200m} height="5" fill="#38bdf8" />
              <text x="0" y="-4" fill="#cbd5e1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">0</text>
              <text x={scalePxPer200m} y="-4" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">200 m</text>
              <text x={scalePxPer200m * 2} y="-4" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">400 m</text>
            </g>

            {/* Planar Delta Summary */}
            <text x={plotRight} y={310} textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              Planar Δ(T1→T2): {planarDistT1T2.toFixed(2)} m
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5">
          {WELL_LOCATION_FIELDS.map((field) => (
            <div key={field.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">{field.name}</span>
                <span className="text-[10px] font-mono-tech text-emerald-400">{field.status}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg font-bold font-mono-tech text-white break-all">
                  {field.value}
                </span>
                {field.unit !== '—' && (
                  <span className="text-xs font-mono-tech text-slate-400">{field.unit}</span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{field.explanation}</p>
              <div className="mt-1.5 text-[10.5px] font-mono-tech text-slate-500">
                PDF Page: {field.pdfPageRef}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
