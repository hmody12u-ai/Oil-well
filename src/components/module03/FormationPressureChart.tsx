import { useState } from 'react';
import { AlertTriangle, Gauge, Table2 } from 'lucide-react';
import { TABLE_3_3_HEADER_NOTE, TABLE_3_3_META, TABLE_3_3_ROWS } from '../../data/bucs151hModule03Data';
import type { Module03AnimState } from '../../types/module03';
import { DataTagText } from '../module02/DataTagBadge';

interface FormationPressureChartProps {
  anim: Module03AnimState;
  reducedMotion: boolean;
}

export function FormationPressureChart({
  anim,
  reducedMotion,
}: FormationPressureChartProps) {
  const [selectedId, setSelectedId] = useState<string>('p33-lf-mb4-2');

  const phase = reducedMotion ? 0 : anim.timeSec;
  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.6);
  const selected = TABLE_3_3_ROWS.find((r) => r.id === selectedId) ?? TABLE_3_3_ROWS[2];

  // Fixed depth interval map for schematic TVD plotting (visual spacing preserves ordering + real labels)
  const plotLeft = 176;
  const plotW = 460;
  const plotTop = 36;
  const rowH = 22;
  const svgH = plotTop + TABLE_3_3_ROWS.length * rowH + 46;
  const minC = 0.7;
  const maxC = 2.4;
  const xForCoeff = (c: number) => plotLeft + ((c - minC) / (maxC - minC)) * plotW;

  const scanY = plotTop + ((phase * 0.65) % TABLE_3_3_ROWS.length) * rowH + rowH / 2;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-rose-400" />
            <h2 className="text-sm font-bold text-white">
              Section 3.3 — {TABLE_3_3_META.tableNumber}: {TABLE_3_3_META.caption}
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {TABLE_3_3_META.printedPage} / {TABLE_3_3_META.pdfPage} · 19 source entries · No operational mud-weight instructions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataTagText category="SOURCE INFORMATION" compact />
          <span className="text-slate-600">·</span>
          <DataTagText category="CONCEPTUAL" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Source Header Unit Verification Flag */}
        <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Unit / Heading Verification Flag:</strong> {TABLE_3_3_HEADER_NOTE}
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Interactive Formation-Pressure Chart */}
          <div className="xl:col-span-8 bg-[#0b1526] border border-slate-800 rounded-xl overflow-hidden">
            <svg
              viewBox={`0 0 676 ${svgH}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Interactive formation pressure awareness chart displaying Table 3-3 coefficients, transition zones, and source-listed risks"
            >
              <defs>
                <pattern id="transHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="8" height="8" fill="#581c87" fillOpacity="0.32" />
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#c084fc" strokeWidth="2.2" strokeOpacity="0.65" />
                </pattern>
              </defs>

              {/* Axis Header */}
              <text x={plotLeft + plotW / 2} y="16" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0">
                Source Expected Pressure Coefficient (Table 3-3 header: g/cm³ — verify unit)
              </text>

              {/* Vertical grid ticks */}
              {[0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4].map((tick) => {
                const x = xForCoeff(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={x}
                      y1={plotTop}
                      x2={x}
                      y2={plotTop + TABLE_3_3_ROWS.length * rowH}
                      stroke={tick === 1.0 ? '#38bdf8' : '#1e293b'}
                      strokeWidth={tick === 1.0 ? 1.4 : 1}
                      strokeDasharray={tick === 1.0 ? '4 3' : undefined}
                    />
                    <text
                      x={x}
                      y={plotTop + TABLE_3_3_ROWS.length * rowH + 14}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="600"
                      fill={tick === 1.0 ? '#38bdf8' : '#94a3b8'}
                      className="font-mono-tech"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Hydrostatic 1.0 reference note */}
              <text x={xForCoeff(1.0)} y={plotTop + TABLE_3_3_ROWS.length * rowH + 30} textAnchor="middle" fontSize="8" fill="#38bdf8">
                1.00 reference line
              </text>

              {/* Rows */}
              {TABLE_3_3_ROWS.map((row, i) => {
                const y = plotTop + i * rowH;
                const isSel = row.id === selectedId;
                const isSuper = row.coeffMax !== null && row.coeffMax >= 2.2;
                const isLow = row.coeffMax !== null && row.coeffMax <= 0.95;

                return (
                  <g
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="6"
                      y={y}
                      width="664"
                      height={rowH}
                      fill={isSel ? '#f59e0b' : i % 2 === 0 ? '#0f172a' : '#0b1526'}
                      fillOpacity={isSel ? 0.16 : 1}
                    />

                    {/* Formation Name */}
                    <text
                      x="14"
                      y={y + 14}
                      fontSize="8.3"
                      fontWeight={isSel || isSuper ? '800' : '600'}
                      fill={isSel ? '#fbbf24' : isSuper ? '#fda4af' : '#e2e8f0'}
                    >
                      {row.sourceName}
                    </text>

                    {/* Top Depth label */}
                    <text
                      x={plotLeft - 6}
                      y={y + 14}
                      textAnchor="end"
                      fontSize="7.6"
                      fill="#94a3b8"
                      className="font-mono-tech"
                    >
                      {row.topTvd === null ? 'N/S' : `${row.topTvd.toFixed(0)} m`}
                    </text>

                    {/* Bar or Transition Zone Band */}
                    {row.isTransitionZone ? (
                      <g>
                        <rect
                          x={plotLeft}
                          y={y + 3}
                          width={plotW}
                          height={rowH - 6}
                          rx="2"
                          fill="url(#transHatch)"
                          stroke="#c084fc"
                          strokeWidth="1"
                        />
                        <text
                          x={plotLeft + plotW / 2}
                          y={y + 14}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="800"
                          fill="#f3e8ff"
                        >
                          TRANSITION ZONE ({row.risk})
                        </text>
                      </g>
                    ) : (
                      row.coeffMin !== null &&
                      row.coeffMax !== null && (
                        <g>
                          <rect
                            x={plotLeft}
                            y={y + 4}
                            width={Math.max(4, xForCoeff(row.coeffMax) - plotLeft)}
                            height={rowH - 8}
                            rx="2"
                            fill={
                              isSuper
                                ? '#e11d48'
                                : isLow
                                  ? '#10b981'
                                  : row.coeffMax <= 1.05
                                    ? '#38bdf8'
                                    : '#f59e0b'
                            }
                            fillOpacity={isSuper ? 0.72 + pulse * 0.25 : 0.85}
                          />
                          {/* Range marker if min != max */}
                          {row.coeffMax > row.coeffMin && (
                            <rect
                              x={xForCoeff(row.coeffMin)}
                              y={y + 3}
                              width={Math.max(6, xForCoeff(row.coeffMax) - xForCoeff(row.coeffMin))}
                              height={rowH - 6}
                              fill="#ffe4e6"
                            />
                          )}
                          <text
                            x={Math.min(626, xForCoeff(row.coeffMax) + 6)}
                            y={y + 14}
                            fontSize="8"
                            fontWeight="700"
                            fill={isSuper ? '#fda4af' : '#f8fafc'}
                            className="font-mono-tech"
                          >
                            {row.coeffDisplay}
                          </text>
                        </g>
                      )
                    )}

                    {isSel && (
                      <rect
                        x="6"
                        y={y}
                        width="664"
                        height={rowH}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="1.6"
                      />
                    )}
                  </g>
                );
              })}

              {/* Animated Depth Scan Cursor */}
              {!reducedMotion && (
                <line
                  x1={plotLeft}
                  y1={scanY}
                  x2={plotLeft + plotW}
                  y2={scanY}
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                  opacity="0.65"
                  pointerEvents="none"
                />
              )}
            </svg>
          </div>

          {/* Right Risk & Pressure Inspector */}
          <div className="xl:col-span-4 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono-tech text-slate-400">Selected Interval</div>
                  <div className="text-base font-extrabold text-white mt-0.5">{selected.sourceName}</div>
                </div>
                <DataTagText category="SOURCE INFORMATION" compact />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-400">Top TVD-RTKB</div>
                  <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
                    {selected.topTvdDisplay}
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-400">Pressure Coeff.</div>
                  <div className={`text-sm font-bold font-mono-tech mt-0.5 ${selected.isTransitionZone ? 'text-violet-300' : selected.coeffMax && selected.coeffMax >= 2.2 ? 'text-rose-400' : 'text-sky-300'}`}>
                    {selected.coeffDisplay}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1 text-xs">
                <div className="text-slate-400 font-semibold">Source-Listed Drilling Risk</div>
                <p className="text-slate-100 font-medium leading-relaxed">{selected.risk}</p>
                {selected.sourceTypoNote && (
                  <p className="text-[11px] text-amber-300 pt-1">{selected.sourceTypoNote}</p>
                )}
              </div>

              <div className="text-[11px] font-mono-tech text-slate-400 border-t border-slate-800 pt-2 space-y-0.5">
                <div>Source Era: <span className="text-slate-200">{selected.eraSource}</span></div>
                <div>{selected.printedPage}</div>
                <div className="text-emerald-400">Verified: {selected.pdfPage}</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Educational Scope Only:</strong> Bars display exact Table 3-3 reported values with non-linear schematic row heights. No intermediate pressure interpolation or mud-weight recommendations are calculated.
            </div>
          </div>
        </div>

        {/* Full Table 3-3 Reproduction */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/60">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Table2 className="w-4 h-4 text-emerald-400" />
              <span>Table 3-3 — Estimated Formation Pressure &amp; Source-Listed Risks (19 Entries)</span>
            </div>
            <span className="text-[10.5px] font-mono-tech text-amber-300">
              Header unit: g/cm³ (flagged for verification)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400 bg-slate-900/40">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Strata</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Expected Top Depth TVD-RTKB</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Expected Pressure Coeff. <span className="text-amber-400">(g/cm³)*</span>
                  </th>
                  <th className="py-2.5 px-3 font-semibold">Expected Drilling Risk (Source)</th>
                  <th className="py-2.5 px-3 font-semibold">Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {TABLE_3_3_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className={`cursor-pointer transition ${
                      selectedId === row.id
                        ? 'bg-amber-500/10'
                        : row.coeffMax && row.coeffMax >= 2.2
                          ? 'bg-rose-950/20 hover:bg-rose-950/35'
                          : row.isTransitionZone
                            ? 'bg-violet-950/20 hover:bg-violet-950/35'
                            : 'hover:bg-slate-900/50'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono-tech text-slate-500">{row.order}</td>
                    <td className="py-2 px-3 font-semibold text-slate-100 whitespace-nowrap">{row.sourceName}</td>
                    <td className="py-2 px-3 text-right font-mono-tech text-amber-300 whitespace-nowrap">
                      {row.topTvdDisplay}
                    </td>
                    <td className={`py-2 px-3 text-right font-mono-tech font-bold whitespace-nowrap ${row.isTransitionZone ? 'text-violet-300' : row.coeffMax && row.coeffMax >= 2.2 ? 'text-rose-400' : 'text-sky-300'}`}>
                      {row.coeffDisplay}
                    </td>
                    <td className="py-2 px-3 text-slate-300">{row.risk}</td>
                    <td className="py-2 px-3 font-mono-tech text-[10.5px] text-slate-400 whitespace-nowrap">
                      <div>{row.printedPage}</div>
                      <div className="text-emerald-400">{row.pdfPage}</div>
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
