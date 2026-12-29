import { useState } from 'react';
import { ArrowRightLeft, Info, Table2 } from 'lucide-react';
import {
  MODULE05_META,
  VERIFIED_HYDRAULIC_PARAMS,
} from '../../data/bucs151hModule05Data';
import { HydraulicTagBadge } from './HydraulicTagBadge';

export function VerifiedHydraulicTables() {
  const [showConversions, setShowConversions] = useState(true);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              VERIFIED HYDRAULIC PARAMETERS — BUCS-151H
            </h3>
            <HydraulicTagBadge category="SOURCE DATA" compact />
          </div>
          <p className="text-xs text-slate-400">
            Separate verified engineering reference dataset from the BUCS-151H hydraulic calculation table (distinct from the Landmark analysis charts). Original units are preserved verbatim.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowConversions((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition shrink-0 ${
            showConversions
              ? 'bg-sky-500/15 border-sky-400/60 text-sky-200'
              : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
          <span>{showConversions ? 'Hide Unit Conversions' : 'Show Unit Conversions'}</span>
        </button>
      </div>

      {/* Key Cross-Reference Insight Connecting Table to Landmark Charts */}
      <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3 flex items-start gap-2.5 text-xs">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-slate-300 leading-relaxed">
          <div className="font-bold text-amber-300">
            Important Cross-Reference (Table Flow Rate vs. Landmark Chart Minimum Cleaning Rate)
          </div>
          <p>
            8½&quot; hole table uses <strong className="font-mono-tech text-white">1500 L/min (1.500 m³/min)</strong> while the Landmark chart marks <strong className="font-mono-tech text-sky-300">1.6663 m³/min</strong> as Minimum Flow Rate for Hole Cleaning. The 6&quot; hole table uses <strong className="font-mono-tech text-white">800 L/min (0.800 m³/min)</strong> while the Landmark chart marks <strong className="font-mono-tech text-emerald-300">1.0349 m³/min</strong>.
          </p>
        </div>
      </div>

      {/* Split Desktop Tables: Table A (8-1/2") and Table B (6") */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Table A — 8-1/2-inch hole intervals */}
        <div className="xl:col-span-7 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-sky-300">
              Table A — 8½-Inch Hole Intervals (2826.5–3350 m &amp; 3350–4203.59 m)
            </h4>
            <HydraulicTagBadge category="SOURCE DATA" compact />
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <th className="text-left px-3 py-2.5 font-semibold">Parameter</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-sky-200">2826.5–3350 m</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-sky-300">3350–4203.59 m</th>
                </tr>
              </thead>
              <tbody>
                {VERIFIED_HYDRAULIC_PARAMS.map((row) => (
                  <tr
                    key={row.key}
                    className="border-b border-slate-800/70 last:border-b-0 bg-slate-900 hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2 text-slate-200 font-medium">
                      <div>{row.parameter}</div>
                      {showConversions && row.conversionNote && (
                        <div className="text-[10px] font-mono-tech text-sky-400/90 mt-0.5">
                          DERIVED: {row.conversionNote.formula}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tech font-semibold text-white whitespace-nowrap">
                      <div>{row.val85Upper}</div>
                      {showConversions && row.conversionNote && (
                        <div className="text-[10px] text-sky-300 mt-0.5">
                          ≈ {row.conversionNote.val85UpperConv} {row.conversionNote.convUnit}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tech font-semibold text-white whitespace-nowrap">
                      <div>{row.val85Lower}</div>
                      {showConversions && row.conversionNote && (
                        <div className="text-[10px] text-sky-300 mt-0.5">
                          ≈ {row.conversionNote.val85LowerConv} {row.conversionNote.convUnit}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table B — 6-inch hole interval */}
        <div className="xl:col-span-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-emerald-300">
              Table B — 6-Inch Hole Interval (4203.59–4563.87 m)
            </h4>
            <HydraulicTagBadge category="SOURCE DATA" compact />
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <th className="text-left px-3 py-2.5 font-semibold">Parameter</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-emerald-300">Source Value</th>
                </tr>
              </thead>
              <tbody>
                {VERIFIED_HYDRAULIC_PARAMS.map((row) => (
                  <tr
                    key={row.key}
                    className="border-b border-slate-800/70 last:border-b-0 bg-slate-900 hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2 text-slate-200 font-medium">
                      <div>{row.parameter}</div>
                      {showConversions && row.conversionNote && (
                        <div className="text-[10px] font-mono-tech text-sky-400/90 mt-0.5">
                          DERIVED: {row.conversionNote.convUnit}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tech font-semibold text-white whitespace-nowrap">
                      <div>{row.val60}</div>
                      {showConversions && row.conversionNote && (
                        <div className="text-[10px] text-sky-300 mt-0.5">
                          ≈ {row.conversionNote.val60Conv} {row.conversionNote.convUnit}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 italic">
        Source table note: &ldquo;{MODULE05_META.tableNote}&rdquo;
        {showConversions && ' · Unit conversions are mathematically derived (DERIVED DATA) and never replace original source values.'}
      </p>
    </section>
  );
}
