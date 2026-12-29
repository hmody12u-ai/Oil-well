import { Beaker, Droplet, Table2 } from 'lucide-react';
import { FLUID_PROSE_RANGES, TABLE_2_1_ROWS } from '../../data/bucs151hModule02Data';
import type { GeoAnimState } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface FluidPropertiesDashboardProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

export function FluidPropertiesDashboard({ anim, reducedMotion }: FluidPropertiesDashboardProps) {
  const phase = reducedMotion ? 0 : anim.timeSec;
  const bubbleShift = (phase * 16) % 36;
  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.2);

  // Key Table 2-1 values for visual pressure comparison bar
  const pi = 6350;
  const pcur = 5240;
  const pb = 2660;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Beaker className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              Visual 7 — Fluid Property Dashboard &amp; Complete Table 2-1 (Section 2.3)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Buzurgan (Mishrif) · Source: PVT report of Well BU-1 · Formation water salinity from BU-3 &amp; BU-4 DST
          </p>
        </div>
        <DataTagText category="SOURCE INFORMATION" />
      </div>

      <div className="p-4 space-y-4">
        {/* Top Crude Oil Summary Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">Classification</div>
            <div className="text-xs font-bold text-amber-300 mt-1">{FLUID_PROSE_RANGES.oilClassification}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">API Gravity Range</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">{FLUID_PROSE_RANGES.apiRange}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">Viscosity Range</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">{FLUID_PROSE_RANGES.viscosityRange}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">Original GOR</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">{FLUID_PROSE_RANGES.originalGor}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">Initial Condition</div>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">{FLUID_PROSE_RANGES.initialCondition}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">Bubble Point (Prose)</div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">{FLUID_PROSE_RANGES.bubblePointProse}</div>
          </div>
        </div>

        {/* Animated Fluid Visuals Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Pressure Regime Bar (Initial vs Current vs Bubble Point) */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-white">
                Reservoir Pressure vs. Bubble Point (BU-1 PVT, psig)
              </div>
              <DataTagText category="SOURCE INFORMATION" compact />
            </div>

            <svg viewBox="0 0 560 155" className="w-full h-auto block select-none">
              {/* Scale axis */}
              {[0, 2000, 4000, 6000, 7000].map((val) => {
                const x = 148 + (val / 7000) * 380;
                return (
                  <g key={val}>
                    <line x1={x} y1="16" x2={x} y2="122" stroke="#1e293b" strokeWidth="1" />
                    <text x={x} y="140" textAnchor="middle" fontSize="9" fill="#94a3b8" className="font-mono-tech">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Initial Pressure bar */}
              <text x="140" y="38" textAnchor="end" fontSize="10" fontWeight="700" fill="#e2e8f0">
                Initial Pressure
              </text>
              <rect x="148" y="24" width={(pi / 7000) * 380} height="22" rx="4" fill="#10b981" />
              <text x={148 + (pi / 7000) * 380 - 6} y="38.5" textAnchor="end" fontSize="10" fontWeight="800" fill="#022c22" className="font-mono-tech">
                6350 psig
              </text>

              {/* Current Pressure bar */}
              <text x="140" y="72" textAnchor="end" fontSize="10" fontWeight="700" fill="#e2e8f0">
                Most Current P
              </text>
              <rect x="148" y="58" width={(pcur / 7000) * 380} height="22" rx="4" fill="#f59e0b" />
              <text x={148 + (pcur / 7000) * 380 - 6} y="72.5" textAnchor="end" fontSize="10" fontWeight="800" fill="#451a03" className="font-mono-tech">
                5240 psig
              </text>

              {/* Bubble Point bar */}
              <text x="140" y="106" textAnchor="end" fontSize="10" fontWeight="700" fill="#e2e8f0">
                Bubble Point (Pb)
              </text>
              <rect x="148" y="92" width={(pb / 7000) * 380} height="22" rx="4" fill="#0ea5e9" fillOpacity={0.85 + pulse * 0.15} />
              <text x={148 + (pb / 7000) * 380 - 6} y="106.5" textAnchor="end" fontSize="10" fontWeight="800" fill="#082f49" className="font-mono-tech">
                2660 psig
              </text>

              {/* Vertical Pb threshold line */}
              <line
                x1={148 + (pb / 7000) * 380}
                y1="16"
                x2={148 + (pb / 7000) * 380}
                y2="122"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            </svg>
            <p className="text-[11px] text-slate-400">
              Current reported pressure (5240 psig) remains 2580 psig above the bubble-point pressure (2660 psig), consistent with undersaturated oil behavior above Pb.
            </p>
          </div>

          {/* Animated Formation Water Salinity Tank (200,000–250,000 ppm) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Droplet className="w-4 h-4 text-cyan-400" />
                <span>Formation-Water Salinity (DST BU-3 &amp; BU-4)</span>
              </div>
              <DataTagText category="SOURCE INFORMATION" compact />
            </div>

            <div className="flex items-center gap-4">
              <svg viewBox="0 0 110 130" className="w-24 h-28 shrink-0">
                <defs>
                  <linearGradient id="brineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#0369a1" />
                  </linearGradient>
                  <clipPath id="beakerClip">
                    <rect x="18" y="20" width="74" height="94" rx="10" />
                  </clipPath>
                </defs>
                {/* Brine contents */}
                <g clipPath="url(#beakerClip)">
                  <rect x="18" y="42" width="74" height="72" fill="url(#brineGrad)" />
                  <path
                    d={`M 16 42 Q 36 ${38 + Math.sin(phase * 2.5) * 3} 55 42 T 94 42 L 94 116 L 16 116 Z`}
                    fill="#67e8f9"
                    fillOpacity="0.45"
                  />
                  {/* Rising salt/ion shimmer specks (illustrative only — no ion chemistry invented) */}
                  {[28, 44, 62, 78].map((bx, i) => (
                    <circle
                      key={bx}
                      cx={bx}
                      cy={108 - ((bubbleShift + i * 11) % 62)}
                      r={2.2}
                      fill="#ecfeff"
                      fillOpacity="0.7"
                    />
                  ))}
                </g>
                {/* Glass rim */}
                <rect x="18" y="20" width="74" height="94" rx="10" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
                <line x1="24" y1="54" x2="34" y2="54" stroke="#e2e8f0" strokeWidth="1" />
                <line x1="24" y1="74" x2="34" y2="74" stroke="#e2e8f0" strokeWidth="1" />
                <line x1="24" y1="94" x2="34" y2="94" stroke="#e2e8f0" strokeWidth="1" />
              </svg>

              <div className="space-y-2 min-w-0">
                <div className="text-[11px] text-slate-400">Predicted Salinity Range</div>
                <div className="text-lg font-extrabold font-mono-tech text-cyan-300 leading-tight">
                  {FLUID_PROSE_RANGES.waterSalinityRange}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {FLUID_PROSE_RANGES.waterSourceNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Complete Table 2-1 (All 7 rows preserved verbatim) */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/60">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Table2 className="w-4 h-4 text-emerald-400" />
              <span>Table 2-1 — Reservoir Pressure and Fluid Properties for Buzurgan Oilfield</span>
            </div>
            <span className="text-[11px] font-mono-tech text-slate-400">
              Buzurgan (Mishrif) · PVT report of Well BU-1
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400 bg-slate-900/40">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Parameter</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Value</th>
                  <th className="py-2.5 px-3 font-semibold">Unit</th>
                  <th className="py-2.5 px-3 font-semibold">Engineering Explanation</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {TABLE_2_1_ROWS.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-2.5 px-3 font-mono-tech text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-100">{row.parameter}</td>
                    <td className="py-2.5 px-3 text-right font-mono-tech font-bold text-amber-300">
                      {row.valueDisplay}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tech text-slate-300">{row.unit}</td>
                    <td className="py-2.5 px-3 text-slate-400 max-w-md">{row.explanation}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <DataTagText category="SOURCE INFORMATION" compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
