import { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Sparkles, Table2 } from 'lucide-react';
import { TABLE_3_2_META, TABLE_3_2_ROWS } from '../../data/bucs151hModule03Data';
import type { LithologyKey32, Module03AnimState } from '../../types/module03';
import { DataTagText } from '../module02/DataTagBadge';

interface StratigraphicColumn32Props {
  anim: Module03AnimState;
  reducedMotion: boolean;
}

const PATTERN_URL: Record<LithologyKey32, string> = {
  clay_sand: 'url(#p32ClaySand)',
  anhydrite_shale: 'url(#p32AnhyShale)',
  anhydrite_shale_salt: 'url(#p32AnhyShaleSalt)',
  anhydrite_thick: 'url(#p32AnhyThick)',
  salt_massive: 'url(#p32Salt)',
  anhydrite_dolomite: 'url(#p32AnhyDolo)',
  dolomite_mix: 'url(#p32DoloMix)',
  dolomite_sand_ls: 'url(#p32DoloSandLs)',
  shale_ls: 'url(#p32ShaleLs)',
  arg_ls_marl_chert: 'url(#p32ArgLsMarlChert)',
  limestone: 'url(#p32Ls)',
  arg_ls: 'url(#p32ArgLs)',
  chalky_arg_ls: 'url(#p32ChalkyLs)',
  arg_ls_marl_shale: 'url(#p32ArgLsMarlShale)',
  shale_ls_marl: 'url(#p32ShaleLsMarl)',
  compact_ls: 'url(#p32CompactLs)',
  ls_packstone: 'url(#p32LsPack)',
  grainstone: 'url(#p32Grainstone)',
};

export function StratigraphicColumn32({
  anim,
  reducedMotion,
}: StratigraphicColumn32Props) {
  const [selectedId, setSelectedId] = useState<string>('f32-mishrif-mb21');
  const [showNormalizedNames, setShowNormalizedNames] = useState<boolean>(false);
  const [expandedTable, setExpandedTable] = useState<boolean>(true);

  const phase = reducedMotion ? 0 : anim.timeSec;
  const rowH = 38;
  const headerH = 44;
  const totalSvgH = headerH + TABLE_3_2_ROWS.length * rowH + 58;
  // Smooth animated depth cursor sweeping up and down the schematic column
  const scanIdx = ((phase * 0.45) % TABLE_3_2_ROWS.length);
  const cursorY = headerH + scanIdx * rowH + rowH / 2;

  const selected = TABLE_3_2_ROWS.find((r) => r.id === selectedId) ?? TABLE_3_2_ROWS[19];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">
              Section 3.2 — {TABLE_3_2_META.tableNumber}: {TABLE_3_2_META.caption}
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {TABLE_3_2_META.printedPage} / {TABLE_3_2_META.pdfPage} · 20 formations / pay zones + TD · TVD-RTKB &amp; MD-RTKB preserved separately
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showNormalizedNames}
              onChange={(e) => setShowNormalizedNames(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Show normalized labels</span>
          </label>
          <DataTagText category="PLANNED" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Scrollable Multi-Column Stratigraphic Drafting Sheet */}
          <div className="xl:col-span-8 bg-[#fcfbf7] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <div className="max-h-[540px] overflow-y-auto">
              <svg
                viewBox={`0 0 760 ${totalSvgH}`}
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Scrollable BUCS-151H Table 3-2 stratigraphic column with TVD-RTKB, MD-RTKB, and illustrative lithology patterns"
              >
                <defs>
                  <pattern id="p32ClaySand" width="18" height="14" patternUnits="userSpaceOnUse">
                    <rect width="18" height="14" fill="#ead098" />
                    <line x1="0" y1="5" x2="10" y2="5" stroke="#9a6b32" strokeWidth="0.9" />
                    <circle cx="14" cy="4" r="0.8" fill="#92400e" />
                    <circle cx="5" cy="11" r="0.8" fill="#92400e" />
                  </pattern>
                  <pattern id="p32AnhyShale" width="22" height="14" patternUnits="userSpaceOnUse">
                    <rect width="22" height="14" fill="#e9d5ff" />
                    <path d="M 3 3 L 7 11 M 7 3 L 3 11" stroke="#7e22ce" strokeWidth="0.8" />
                    <line x1="12" y1="7" x2="21" y2="7" stroke="#475569" strokeWidth="0.9" />
                  </pattern>
                  <pattern id="p32AnhyShaleSalt" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#ddd6fe" />
                    <path d="M 2 3 L 6 11 M 6 3 L 2 11" stroke="#7e22ce" strokeWidth="0.7" />
                    <rect x="11" y="3" width="5" height="5" fill="#fce7f3" stroke="#be185d" strokeWidth="0.6" />
                    <line x1="18" y1="10" x2="23" y2="10" stroke="#334155" strokeWidth="0.9" />
                  </pattern>
                  <pattern id="p32AnhyThick" width="20" height="14" patternUnits="userSpaceOnUse">
                    <rect width="20" height="14" fill="#c4b5fd" />
                    <path d="M 3 2 L 9 12 M 9 2 L 3 12 M 13 2 L 18 12 M 18 2 L 13 12" stroke="#5b21b6" strokeWidth="0.8" />
                  </pattern>
                  <pattern id="p32Salt" width="16" height="16" patternUnits="userSpaceOnUse">
                    <rect width="16" height="16" fill="#fbcfe8" />
                    <rect x="2" y="2" width="5" height="5" fill="none" stroke="#be185d" strokeWidth="0.8" />
                    <rect x="9" y="9" width="5" height="5" fill="none" stroke="#be185d" strokeWidth="0.8" />
                  </pattern>
                  <pattern id="p32AnhyDolo" width="22" height="14" patternUnits="userSpaceOnUse">
                    <rect width="22" height="14" fill="#e2e8f0" />
                    <path d="M 2 2 L 7 11 M 7 2 L 2 11" stroke="#7e22ce" strokeWidth="0.7" />
                    <path d="M 11 0 L 18 14 M 11 7 L 22 7" stroke="#0f766e" strokeWidth="0.6" />
                  </pattern>
                  <pattern id="p32DoloMix" width="22" height="14" patternUnits="userSpaceOnUse">
                    <rect width="22" height="14" fill="#99f6e4" />
                    <path d="M 0 7 L 22 7 M 8 0 L 4 7 M 18 7 L 14 14" stroke="#0f766e" strokeWidth="0.8" />
                  </pattern>
                  <pattern id="p32DoloSandLs" width="22" height="14" patternUnits="userSpaceOnUse">
                    <rect width="22" height="14" fill="#a7f3d0" />
                    <path d="M 0 7 L 22 7 M 9 0 L 5 7" stroke="#047857" strokeWidth="0.8" />
                    <circle cx="16" cy="4" r="0.9" fill="#92400e" />
                    <circle cx="14" cy="11" r="0.9" fill="#92400e" />
                  </pattern>
                  <pattern id="p32ShaleLs" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#cbd5e1" />
                    <line x1="0" y1="4" x2="12" y2="4" stroke="#334155" strokeWidth="0.9" />
                    <path d="M 12 7 L 24 7 M 18 7 L 18 14" stroke="#0369a1" strokeWidth="0.7" />
                  </pattern>
                  <pattern id="p32ArgLsMarlChert" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#bfdbfe" />
                    <path d="M 0 7 L 24 7 M 12 0 L 12 7" stroke="#1d4ed8" strokeWidth="0.7" />
                    <polygon points="18,9 21,12 18,13 15,12" fill="#334155" />
                  </pattern>
                  <pattern id="p32Ls" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#bae6fd" />
                    <path d="M 0 7 L 24 7 M 12 0 L 12 7 M 0 7 L 0 14 M 24 7 L 24 14" stroke="#0369a1" strokeWidth="0.8" fill="none" />
                  </pattern>
                  <pattern id="p32ArgLs" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#93c5fd" />
                    <path d="M 0 7 L 24 7 M 10 0 L 10 7" stroke="#1e40af" strokeWidth="0.8" />
                    <line x1="14" y1="11" x2="21" y2="11" stroke="#334155" strokeWidth="0.7" />
                  </pattern>
                  <pattern id="p32ChalkyLs" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#a5f3fc" />
                    <path d="M 0 7 L 24 7 M 12 0 L 12 7" stroke="#0e7490" strokeWidth="0.7" />
                    <circle cx="6" cy="11" r="0.8" fill="#0e7490" />
                    <circle cx="18" cy="4" r="0.8" fill="#0e7490" />
                  </pattern>
                  <pattern id="p32ArgLsMarlShale" width="24" height="14" patternUnits="userSpaceOnUse">
                    <rect width="24" height="14" fill="#7dd3fc" />
                    <path d="M 0 7 L 24 7 M 8 0 L 8 7" stroke="#0369a1" strokeWidth="0.7" />
                    <path d="M 14 10 Q 17 8 20 10" stroke="#334155" strokeWidth="0.7" fill="none" />
                  </pattern>
                  <pattern id="p32ShaleLsMarl" width="22" height="14" patternUnits="userSpaceOnUse">
                    <rect width="22" height="14" fill="#94a3b8" />
                    <line x1="1" y1="4" x2="11" y2="4" stroke="#1e293b" strokeWidth="1" />
                    <path d="M 12 10 Q 15 8 18 10" stroke="#0f172a" strokeWidth="0.7" fill="none" />
                  </pattern>
                  <pattern id="p32CompactLs" width="20" height="12" patternUnits="userSpaceOnUse">
                    <rect width="20" height="12" fill="#67e8f9" />
                    <path d="M 0 6 L 20 6 M 10 0 L 10 6 M 0 6 L 0 12" stroke="#0e7490" strokeWidth="0.9" fill="none" />
                  </pattern>
                  <pattern id="p32LsPack" width="20" height="14" patternUnits="userSpaceOnUse">
                    <rect width="20" height="14" fill="#6ee7b7" />
                    <path d="M 0 7 L 20 7 M 10 0 L 10 7" stroke="#047857" strokeWidth="0.8" />
                    <circle cx="5" cy="11" r="1.4" fill="#065f46" opacity="0.7" />
                    <circle cx="14" cy="11" r="1.5" fill="#065f46" opacity="0.7" />
                  </pattern>
                  <pattern id="p32Grainstone" width="14" height="14" patternUnits="userSpaceOnUse">
                    <rect width="14" height="14" fill="#fde68a" />
                    <circle cx="3.5" cy="4" r="2.1" fill="#f59e0b" fillOpacity="0.65" stroke="#92400e" strokeWidth="0.6" />
                    <circle cx="10.5" cy="9.5" r="2.1" fill="#fbbf24" fillOpacity="0.7" stroke="#92400e" strokeWidth="0.6" />
                  </pattern>
                </defs>

                {/* Sticky Header Row */}
                <g fill="#f1f5f9" stroke="#334155" strokeWidth="1">
                  <rect x="8" y="8" width="176" height="36" />
                  <rect x="184" y="8" width="94" height="36" />
                  <rect x="278" y="8" width="94" height="36" />
                  <rect x="372" y="8" width="90" height="36" />
                  <rect x="462" y="8" width="290" height="36" />
                </g>
                <g fontSize="9.5" fontWeight="800" fill="#0f172a" textAnchor="middle">
                  <text x="96" y="30">STRATA (Table 3-2)</text>
                  <text x="231" y="24">TVD-RTKB</text>
                  <text x="231" y="36" fontSize="8" fill="#475569">(m)</text>
                  <text x="325" y="24">MD-RTKB</text>
                  <text x="325" y="36" fontSize="8" fill="#475569">(m)</text>
                  <text x="417" y="24">LITHOLOGY</text>
                  <text x="417" y="36" fontSize="7.5" fill="#64748b">(Illustrative)</text>
                  <text x="607" y="30">EXPECTED LITHOLOGY SUMMARY</text>
                </g>

                {/* Formation Rows */}
                {TABLE_3_2_ROWS.map((row, idx) => {
                  const y = headerH + idx * rowH;
                  const isSel = row.id === selectedId;
                  const bg = isSel
                    ? '#fef3c7'
                    : row.isMainTarget
                      ? '#fffbeb'
                      : row.isTd
                        ? '#fef2f2'
                        : row.isPayZone
                          ? '#ecfdf5'
                          : '#ffffff';

                  const mdDiverges =
                    row.tvdRtkb !== null &&
                    row.mdRtkb !== null &&
                    Math.abs(row.mdRtkb - row.tvdRtkb) > 0.01;

                  return (
                    <g
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className="cursor-pointer"
                    >
                      <rect x="8" y={y} width="176" height={rowH} fill={bg} stroke="#cbd5e1" strokeWidth="0.9" />
                      <rect x="184" y={y} width="94" height={rowH} fill={bg} stroke="#cbd5e1" strokeWidth="0.9" />
                      <rect x="278" y={y} width="94" height={rowH} fill={bg} stroke="#cbd5e1" strokeWidth="0.9" />
                      <rect
                        x="372"
                        y={y}
                        width="90"
                        height={rowH}
                        fill={PATTERN_URL[row.pattern]}
                        stroke="#334155"
                        strokeWidth={isSel ? 2 : 0.8}
                      />
                      <rect x="462" y={y} width="290" height={rowH} fill={bg} stroke="#cbd5e1" strokeWidth="0.9" />

                      <text
                        x="16"
                        y={y + rowH / 2 + 3.5}
                        fontSize={row.isMainTarget || row.isTd ? '9.8' : '9.2'}
                        fontWeight={row.isMainTarget || row.isTd ? '800' : '700'}
                        fill={row.isMainTarget ? '#92400e' : row.isTd ? '#991b1b' : '#0f172a'}
                      >
                        {showNormalizedNames ? row.normalizedName : row.sourceName}
                      </text>

                      <text
                        x="268"
                        y={y + rowH / 2 + 3.5}
                        textAnchor="end"
                        fontSize={row.tvdRtkb === null ? '7.8' : '9.5'}
                        fontWeight="700"
                        fill={row.tvdRtkb === null ? '#b45309' : '#0f172a'}
                        className="font-mono-tech"
                      >
                        {row.tvdRtkb === null ? '— (blank)' : row.tvdRtkbDisplay}
                      </text>

                      <text
                        x="362"
                        y={y + rowH / 2 + 3.5}
                        textAnchor="end"
                        fontSize={row.mdRtkb === null ? '7.8' : '9.5'}
                        fontWeight="700"
                        fill={row.mdRtkb === null ? '#b45309' : mdDiverges ? '#0369a1' : '#0f172a'}
                        className="font-mono-tech"
                      >
                        {row.mdRtkb === null ? '— (blank)' : row.mdRtkbDisplay}
                      </text>

                      <text
                        x="472"
                        y={y + rowH / 2 + 3.5}
                        fontSize="8.2"
                        fill="#334155"
                      >
                        {row.lithology.length > 52
                          ? `${row.lithology.slice(0, 50)}…`
                          : row.lithology}
                      </text>

                      {/* Target T1 / T2 markers */}
                      {row.isMainTarget && (
                        <g transform={`translate(716, ${y + 10})`}>
                          <rect width="30" height="17" rx="3" fill="#b45309" />
                          <text x="15" y="11.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fef3c7">T1</text>
                        </g>
                      )}
                      {row.isTd && (
                        <g transform={`translate(716, ${y + 10})`}>
                          <rect width="30" height="17" rx="3" fill="#b91c1c" />
                          <text x="15" y="11.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fee2e2">T2</text>
                        </g>
                      )}

                      {isSel && (
                        <rect
                          x="8"
                          y={y}
                          width="744"
                          height={rowH}
                          fill="none"
                          stroke="#d97706"
                          strokeWidth="2.4"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Animated Depth Cursor */}
                {!reducedMotion && (
                  <g pointerEvents="none">
                    <line x1="8" y1={cursorY} x2="752" y2={cursorY} stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.7" />
                    <polygon points={`2,${cursorY - 5} 10,${cursorY} 2,${cursorY + 5}`} fill="#0284c7" />
                  </g>
                )}

                {/* Legend Strip */}
                <g transform={`translate(8, ${headerH + TABLE_3_2_ROWS.length * rowH + 8})`}>
                  <rect width="744" height="42" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
                  <text x="10" y="14" fontSize="8.2" fontWeight="800" fill="#0f172a">
                    ILLUSTRATIVE PATTERNS (Not Core Photos):
                  </text>
                  {[
                    { p: 'url(#p32Salt)', l: 'Salt' },
                    { p: 'url(#p32AnhyThick)', l: 'Anhydrite' },
                    { p: 'url(#p32ShaleLs)', l: 'Shale/Ls' },
                    { p: 'url(#p32DoloMix)', l: 'Dolomite' },
                    { p: 'url(#p32Ls)', l: 'Limestone' },
                    { p: 'url(#p32ArgLsMarlChert)', l: 'Marl/Chert' },
                    { p: 'url(#p32LsPack)', l: 'Packstone' },
                    { p: 'url(#p32Grainstone)', l: 'Grainstone' },
                  ].map((item, i) => (
                    <g key={item.l} transform={`translate(${10 + i * 91}, 21)`}>
                      <rect width="18" height="13" fill={item.p} stroke="#334155" strokeWidth="0.7" />
                      <text x="22" y="10" fontSize="8" fill="#1e293b">{item.l}</text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>

          {/* Selected Formation Detail Inspector */}
          <div className="xl:col-span-4 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono-tech text-slate-400">Selected Interval</div>
                  <div className="text-base font-extrabold text-white mt-0.5 flex items-center gap-1.5">
                    <span>{showNormalizedNames ? selected.normalizedName : selected.sourceName}</span>
                    {selected.isMainTarget && <Sparkles className="w-4 h-4 text-amber-400" />}
                  </div>
                </div>
                <DataTagText category={selected.classification} compact />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-400">TVD-RTKB (m)</div>
                  <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
                    {selected.tvdRtkb === null ? 'Not specified' : `${selected.tvdRtkbDisplay} m`}
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-400">MD-RTKB (m)</div>
                  <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">
                    {selected.mdRtkb === null ? 'Not specified' : `${selected.mdRtkbDisplay} m`}
                  </div>
                </div>
              </div>

              {selected.tvdRtkb !== null && selected.mdRtkb !== null && (
                <div className="bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-[11px] flex justify-between font-mono-tech">
                  <span className="text-slate-400">MD − TVD Divergence:</span>
                  <span className={selected.mdRtkb - selected.tvdRtkb > 0.01 ? 'text-sky-300 font-bold' : 'text-slate-300'}>
                    +{(selected.mdRtkb - selected.tvdRtkb).toFixed(2)} m
                  </span>
                </div>
              )}

              <div className="text-xs space-y-1 border-t border-slate-800 pt-2.5">
                <div className="text-slate-400 font-semibold">Verbatim Source Lithology Description</div>
                <p className="text-slate-100 leading-relaxed">{selected.lithology}</p>
                {selected.sourceTypoNote && (
                  <p className="text-[11px] text-amber-300 pt-1">{selected.sourceTypoNote}</p>
                )}
              </div>

              <div className="text-[11px] font-mono-tech text-slate-400 border-t border-slate-800 pt-2 space-y-0.5">
                <div>Era: <span className="text-slate-200 font-sans">{selected.era}</span> · Normalized: <span className="text-slate-200 font-sans">{selected.normalizedName}</span></div>
                <div>{selected.printedPage}</div>
                <div className="text-emerald-400">Verified: {selected.pdfPage}</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Datum Note:</strong> All depths preserve the exact{' '}
              <span className="font-mono-tech text-amber-300">RTKB</span> reference (not replaced with RKB or TVDSS). MD-RTKB begins diverging from TVD-RTKB at <strong className="text-slate-200">SHIRANISH</strong> (+0.12 m) through <strong className="text-slate-200">TD</strong> (+713.17 m).
            </div>
          </div>
        </div>

        {/* Full Expandable Table 3-2 Reproduction */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setExpandedTable((v) => !v)}
            className="w-full px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/60 hover:bg-slate-900 transition cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Table2 className="w-4 h-4 text-emerald-400" />
              <span>Table 3-2 — Full Anticipated Top Depth &amp; Lithology (21 Rows)</span>
            </div>
            {expandedTable ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {expandedTable && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] text-slate-400 bg-slate-900/40">
                    <th className="py-2.5 px-3 font-semibold">#</th>
                    <th className="py-2.5 px-3 font-semibold">Strata (Source Name)</th>
                    <th className="py-2.5 px-3 font-semibold text-right">TVD-RTKB (m)</th>
                    <th className="py-2.5 px-3 font-semibold text-right">MD-RTKB (m)</th>
                    <th className="py-2.5 px-3 font-semibold">Expected Lithology</th>
                    <th className="py-2.5 px-3 font-semibold">Page</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {TABLE_3_2_ROWS.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition ${
                        selectedId === row.id
                          ? 'bg-amber-500/10'
                          : row.isMainTarget
                            ? 'bg-amber-500/5 hover:bg-amber-500/10'
                            : 'hover:bg-slate-900/50'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono-tech text-slate-500">{row.order}</td>
                      <td className="py-2 px-3 font-semibold text-slate-100 whitespace-nowrap">
                        {showNormalizedNames ? row.normalizedName : row.sourceName}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-tech text-amber-300 whitespace-nowrap">
                        {row.tvdRtkbDisplay}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-tech text-sky-300 whitespace-nowrap">
                        {row.mdRtkbDisplay}
                      </td>
                      <td className="py-2 px-3 text-slate-300">{row.lithology}</td>
                      <td className="py-2 px-3 font-mono-tech text-[10.5px] text-slate-400 whitespace-nowrap">
                        <div>{row.printedPage}</div>
                        <div className="text-emerald-400">{row.pdfPage}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
