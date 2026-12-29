import { useState } from 'react';
import { Compass, Info, Table2 } from 'lucide-react';
import { TABLE_3_1_META, TABLE_3_1_POINTS } from '../../data/bucs151hModule03Data';
import type { Module03AnimState } from '../../types/module03';
import { DataTagText } from '../module02/DataTagBadge';

interface HorizontalTrajectoryViewProps {
  anim: Module03AnimState;
  reducedMotion: boolean;
}

// Evaluate illustrative cubic trajectory curve purely for visual marker motion (NOT survey stations)
function sampleTrajectory(u: number): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, u));
  if (t <= 0.34) {
    // Vertical section down from Wellhead (130, 86) to illustrative KOP depth (130, 224)
    const k = t / 0.34;
    return { x: 130, y: 86 + k * (224 - 86) };
  }
  if (t <= 0.72) {
    // Smooth illustrative quadratic build curving to T1 (456, 314)
    const k = (t - 0.34) / (0.72 - 0.34);
    const p0 = { x: 130, y: 224 };
    const p1 = { x: 145, y: 314 };
    const p2 = { x: 456, y: 314 };
    const omt = 1 - k;
    return {
      x: omt * omt * p0.x + 2 * omt * k * p1.x + k * k * p2.x,
      y: omt * omt * p0.y + 2 * omt * k * p1.y + k * k * p2.y,
    };
  }
  // Horizontal lateral from T1 (456, 314) to T2 (704, 326) — slight +6.0 m TVD dip visually shown
  const k = (t - 0.72) / (1 - 0.72);
  return {
    x: 456 + k * (704 - 456),
    y: 314 + k * (326 - 314),
  };
}

export function HorizontalTrajectoryView({
  anim,
  reducedMotion,
}: HorizontalTrajectoryViewProps) {
  const [selectedId, setSelectedId] = useState<'wh' | 't1' | 't2'>('t1');

  const phase = reducedMotion ? 0.8 : (anim.timeSec * 0.14) % 1;
  const marker = sampleTrajectory(phase);
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * Math.sin(anim.timeSec * 3.0);
  const selected = TABLE_3_1_POINTS.find((p) => p.id === selectedId) ?? TABLE_3_1_POINTS[1];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              Section 3.1 — Design of Drilling Targets &amp; Planned Horizontal Trajectory (Table 3-1)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            BUCS-151H · WGS-84 U.T.M Zone 38N · Horizontal Section: 360.27 m (T1 → T2) · Conceptual trajectory schematic
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataTagText category="PLANNED" />
          <span className="text-slate-600">·</span>
          <DataTagText category="CONCEPTUAL" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* 2D CAD Horizontal Well Trajectory Schematic */}
          <div className="xl:col-span-8 bg-[#e0f2fe] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 800 410"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Conceptual 2D horizontal trajectory schematic for BUCS-151H showing Surface Wellhead, Target 1, and Target 2 in Mishrif MB21"
            >
              <defs>
                <linearGradient id="sky31" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#93c5fd" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
                <pattern id="overburden31" width="18" height="14" patternUnits="userSpaceOnUse">
                  <rect width="18" height="14" fill="#ebe0c3" />
                  <circle cx="4" cy="4" r="0.8" fill="#9a6b32" opacity="0.4" />
                  <circle cx="13" cy="9" r="0.9" fill="#9a6b32" opacity="0.4" />
                  <line x1="0" y1="13" x2="18" y2="13" stroke="#d4b483" strokeWidth="0.6" />
                </pattern>
                <pattern id="evap31" width="22" height="12" patternUnits="userSpaceOnUse">
                  <rect width="22" height="12" fill="#e9d5ff" />
                  <path d="M 3 2 L 8 10 M 8 2 L 3 10" stroke="#7e22ce" strokeWidth="0.7" opacity="0.55" />
                </pattern>
                <pattern id="mb21Grain31" width="14" height="14" patternUnits="userSpaceOnUse">
                  <rect width="14" height="14" fill="#fde68a" />
                  <circle cx="3.5" cy="4" r="1.9" fill="#f59e0b" fillOpacity="0.65" stroke="#92400e" strokeWidth="0.5" />
                  <circle cx="10.5" cy="9.5" r="2" fill="#fbbf24" fillOpacity="0.65" stroke="#92400e" strokeWidth="0.5" />
                </pattern>
                <pattern id="carb31" width="24" height="14" patternUnits="userSpaceOnUse">
                  <rect width="24" height="14" fill="#bae6fd" />
                  <path d="M 0 7 L 24 7 M 12 0 L 12 7 M 0 7 L 0 14" stroke="#0369a1" strokeWidth="0.7" fill="none" opacity="0.5" />
                </pattern>
              </defs>

              {/* Sky & Clouds */}
              <rect x="0" y="0" width="800" height="86" fill="url(#sky31)" />
              <g transform={`translate(${((anim.timeSec * 12) % 920) - 90}, 20)`} fill="#ffffff" fillOpacity="0.82">
                <ellipse cx="40" cy="12" rx="28" ry="8" />
                <ellipse cx="62" cy="8" rx="18" ry="9" />
              </g>
              <g transform={`translate(${((anim.timeSec * 8 + 430) % 920) - 90}, 34)`} fill="#ffffff" fillOpacity="0.72">
                <ellipse cx="34" cy="11" rx="22" ry="7" />
                <ellipse cx="52" cy="8" rx="14" ry="8" />
              </g>

              {/* Layered Formation Background (Schematic, not to vertical scale) */}
              <rect x="0" y="86" width="800" height="62" fill="url(#overburden31)" />
              <rect x="0" y="148" width="800" height="44" fill="url(#evap31)" />
              <rect x="0" y="192" width="800" height="66" fill="url(#carb31)" />
              <rect x="0" y="258" width="800" height="36" fill="#a7f3d0" />
              {/* Mishrif MB21 Target Band (gentle dip reflecting +6 m TVD) */}
              <polygon points="0,294 800,308 800,358 0,344" fill="url(#mb21Grain31)" stroke="#b45309" strokeWidth="1.5" />
              {/* Underlying basal unit */}
              <polygon points="0,344 800,358 800,410 0,410" fill="#cbd5e1" />

              {/* Subtle stratigraphic dividers */}
              <line x1="0" y1="86" x2="800" y2="86" stroke="#78350f" strokeWidth="2.2" />
              <line x1="0" y1="148" x2="800" y2="148" stroke="#6b21a8" strokeWidth="1" strokeDasharray="4 3" />
              <line x1="0" y1="192" x2="800" y2="192" stroke="#0369a1" strokeWidth="1" strokeDasharray="4 3" />
              <line x1="0" y1="258" x2="800" y2="258" stroke="#047857" strokeWidth="1" strokeDasharray="4 3" />

              {/* Left Formation Labels */}
              <text x="14" y="114" fontSize="9.5" fontWeight="700" fill="#78350f">UPPER FARS (Top N/S)</text>
              <text x="14" y="174" fontSize="9.5" fontWeight="700" fill="#6b21a8">LOWER FARS (mb5–mb1)</text>
              <text x="14" y="228" fontSize="9.5" fontWeight="700" fill="#0c4a6e">JERIBE – KHASIB</text>
              <text x="14" y="280" fontSize="9.5" fontWeight="700" fill="#065f46">MISHRIF MA / MB11 / MB12</text>
              <text x="14" y="324" fontSize="10" fontWeight="800" fill="#78350f">MISHRIF MB21 (Main Pay)</text>

              {/* Vertical reference plumb lines for WH, T1, T2 */}
              <line x1="130" y1="62" x2="130" y2="372" stroke="#334155" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1="456" y1="62" x2="456" y2="372" stroke="#0369a1" strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1="704" y1="62" x2="704" y2="372" stroke="#b91c1c" strokeWidth="1.4" strokeDasharray="4 3" />

              {/* Surface Rig Silhouette at Wellhead */}
              <g transform="translate(110, 26)" className="cursor-pointer" onClick={() => setSelectedId('wh')}>
                <polygon points="10,60 18,4 22,4 30,60" fill="none" stroke="#1e3a8a" strokeWidth="2.4" />
                <line x1="12" y1="45" x2="28" y2="45" stroke="#1e3a8a" strokeWidth="1.3" />
                <line x1="14" y1="30" x2="26" y2="30" stroke="#1e3a8a" strokeWidth="1.3" />
                <line x1="16" y1="16" x2="24" y2="16" stroke="#1e3a8a" strokeWidth="1.3" />
                <rect x="0" y="54" width="40" height="6" fill="#0f172a" />
                <rect x="13" y="0" width="14" height="4" fill="#dc2626" />
              </g>

              {/* Dual-layer conceptual planned wellbore path */}
              <path
                d="M 130 86 L 130 224 Q 145 314 456 314 L 704 326"
                fill="none"
                stroke="#ffffff"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M 130 86 L 130 224 Q 145 314 456 314 L 704 326"
                fill="none"
                stroke="#0f172a"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
              <path
                d="M 130 86 L 130 224 Q 145 314 456 314 L 704 326"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="1.8"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />

              {/* Animated Conceptual Marker gliding along illustrative trajectory */}
              <g transform={`translate(${marker.x}, ${marker.y})`}>
                <circle r={9 + pulse * 4} fill="#38bdf8" fillOpacity={0.28 + (1 - pulse) * 0.3} />
                <circle r="5.5" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />
              </g>

              {/* Horizontal Section Dimension Bracket (T1 -> T2 = 360.27 m) */}
              <g transform="translate(0, 354)">
                <line x1="456" y1="0" x2="704" y2="0" stroke="#78350f" strokeWidth="2" />
                <line x1="456" y1="-6" x2="456" y2="6" stroke="#78350f" strokeWidth="2" />
                <line x1="704" y1="-6" x2="704" y2="6" stroke="#78350f" strokeWidth="2" />
                <rect x="506" y="-12" width="148" height="22" rx="4" fill="#78350f" stroke="#fde68a" strokeWidth="1.2" />
                <text x="580" y="2.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fef3c7" className="font-mono-tech">
                  Horizontal: 360.27 m
                </text>
              </g>

              {/* Clickable Wellhead, T1, T2 Markers & Floating Callout Badges */}
              {/* Wellhead */}
              <g className="cursor-pointer" onClick={() => setSelectedId('wh')}>
                <circle cx="130" cy="86" r="7" fill={selectedId === 'wh' ? '#f59e0b' : '#0f172a'} stroke="#ffffff" strokeWidth="2" />
                <rect x="160" y="16" width="164" height="44" rx="5" fill={selectedId === 'wh' ? '#0f172a' : '#ffffff'} stroke="#0f172a" strokeWidth="1.4" />
                <text x="170" y="31" fontSize="10" fontWeight="800" fill={selectedId === 'wh' ? '#fbbf24' : '#0f172a'}>WELLHEAD (Z: 32.70 m)</text>
                <text x="170" y="44" fontSize="8.5" fontWeight="600" fill={selectedId === 'wh' ? '#e2e8f0' : '#334155'} className="font-mono-tech">X: 732383 | Y: 3547255</text>
                <text x="170" y="54" fontSize="7.5" fill={selectedId === 'wh' ? '#94a3b8' : '#64748b'}>WGS-84 UTM Zone 38N</text>
              </g>

              {/* Target 1 */}
              <g className="cursor-pointer" onClick={() => setSelectedId('t1')}>
                <polygon
                  points="456,304 466,314 456,324 446,314"
                  fill={selectedId === 't1' ? '#0284c7' : '#0ea5e9'}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <rect x="366" y="16" width="176" height="44" rx="5" fill={selectedId === 't1' ? '#0c4a6e' : '#ffffff'} stroke="#0369a1" strokeWidth="1.5" />
                <text x="376" y="31" fontSize="10" fontWeight="800" fill={selectedId === 't1' ? '#fde047' : '#0c4a6e'}>TARGET 1 (T1) · MB21</text>
                <text x="376" y="44" fontSize="8.5" fontWeight="600" fill={selectedId === 't1' ? '#e0f2fe' : '#334155'} className="font-mono-tech">X: 732940 | Y: 3547390</text>
                <text x="376" y="54" fontSize="8" fontWeight="700" fill={selectedId === 't1' ? '#7dd3fc' : '#0369a1'} className="font-mono-tech">Z: 3844.70 mTVD</text>
              </g>

              {/* Target 2 */}
              <g className="cursor-pointer" onClick={() => setSelectedId('t2')}>
                <polygon
                  points="704,316 714,326 704,336 694,326"
                  fill={selectedId === 't2' ? '#b91c1c' : '#ef4444'}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <rect x="614" y="16" width="174" height="44" rx="5" fill={selectedId === 't2' ? '#7f1d1d' : '#ffffff'} stroke="#b91c1c" strokeWidth="1.5" />
                <text x="624" y="31" fontSize="10" fontWeight="800" fill={selectedId === 't2' ? '#fde047' : '#991b1b'}>TARGET 2 (T2) · TD</text>
                <text x="624" y="44" fontSize="8.5" fontWeight="600" fill={selectedId === 't2' ? '#fee2e2' : '#334155'} className="font-mono-tech">X: 733296 | Y: 3547445</text>
                <text x="624" y="54" fontSize="8" fontWeight="700" fill={selectedId === 't2' ? '#fca5a5' : '#991b1b'} className="font-mono-tech">Z: 3850.70 mTVD</text>
              </g>

              {/* Disclaimer strip */}
              <rect x="14" y="382" width="560" height="20" rx="4" fill="#0f172a" fillOpacity="0.88" />
              <text x="24" y="395" fontSize="8.8" fontWeight="600" fill="#fde68a">
                CONCEPTUAL MARKER ANIMATION — Not live drilling. No survey stations, inclination, or azimuth invented.
              </text>
            </svg>
          </div>

          {/* Coordinate Inspection Panel */}
          <div className="xl:col-span-4 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Coordinate Inspection Panel</span>
                <DataTagText category={selected.classification} compact />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {TABLE_3_1_POINTS.map((pt) => {
                  const active = pt.id === selectedId;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedId(pt.id)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {pt.id === 'wh' ? 'Wellhead' : pt.id.toUpperCase()}
                    </button>
                  );
                })}
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">Point</dt>
                  <dd className="font-bold text-white">{selected.label}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">Role</dt>
                  <dd className="text-slate-200 text-right">{selected.role}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">X (Easting)</dt>
                  <dd className="font-mono-tech font-bold text-amber-300">{selected.x} m</dd>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">Y (Northing)</dt>
                  <dd className="font-mono-tech font-bold text-amber-300">{selected.y} m</dd>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">Z Value</dt>
                  <dd className="font-mono-tech font-bold text-sky-300">{selected.zDisplay}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <dt className="text-slate-400">CRS / Zone</dt>
                  <dd className="font-mono-tech text-emerald-300">WGS-84 UTM 38N</dd>
                </div>
                <div>
                  <dt className="text-slate-400 mb-0.5">Note</dt>
                  <dd className="text-slate-300 leading-relaxed">{selected.note}</dd>
                </div>
              </dl>
            </div>

            {/* Source-Document Landing-Point Note */}
            <div className="bg-sky-950/40 border border-sky-500/40 rounded-xl p-3 text-xs text-sky-200 flex items-start gap-2 leading-relaxed">
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong>Source-Document Note (Not an Operational Instruction):</strong>{' '}
                {TABLE_3_1_META.sourceNote}
              </div>
            </div>
          </div>
        </div>

        {/* Exact Reproduction of Table 3-1 */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/60">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Table2 className="w-4 h-4 text-emerald-400" />
              <span>{TABLE_3_1_META.tableNumber} — {TABLE_3_1_META.caption}</span>
            </div>
            <span className="text-[11px] font-mono-tech text-slate-400">
              {TABLE_3_1_META.printedPage} · PDF: {TABLE_3_1_META.pdfPage}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400 bg-slate-900/40">
                  <th className="py-2.5 px-3 font-semibold">Point</th>
                  <th className="py-2.5 px-3 font-semibold text-right">X (m)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Y (m)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Z</th>
                  <th className="py-2.5 px-3 font-semibold">Reference / Notes</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {TABLE_3_1_POINTS.map((pt) => (
                  <tr
                    key={pt.id}
                    onClick={() => setSelectedId(pt.id)}
                    className={`cursor-pointer transition ${
                      selectedId === pt.id ? 'bg-amber-500/10' : 'hover:bg-slate-900/50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-white">{pt.label}</td>
                    <td className="py-2.5 px-3 text-right font-mono-tech font-bold text-amber-300">{pt.x}</td>
                    <td className="py-2.5 px-3 text-right font-mono-tech font-bold text-amber-300">{pt.y}</td>
                    <td className="py-2.5 px-3 text-right font-mono-tech font-bold text-sky-300">{pt.zDisplay}</td>
                    <td className="py-2.5 px-3 text-slate-300">{pt.zRef}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <DataTagText category={pt.classification} compact />
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-900/30">
                  <td className="py-2.5 px-3 font-bold text-emerald-300">Horizontal Section</td>
                  <td colSpan={3} className="py-2.5 px-3 font-mono-tech font-bold text-emerald-300">
                    {TABLE_3_1_META.horizontalSectionDisplay}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300">
                    {TABLE_3_1_META.coordinateSystem}, {TABLE_3_1_META.utmZone}
                  </td>
                  <td className="py-2.5 px-3">
                    <DataTagText category="PLANNED" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
