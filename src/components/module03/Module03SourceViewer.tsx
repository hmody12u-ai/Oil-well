import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Search,
} from 'lucide-react';
import {
  MODULE03_SOURCE_META,
  MODULE03_TRACEABILITY_RECORDS,
  ORIGINAL_BUCS151H_PDF_URL,
  PRINTED_PAGES_INFO,
  TABLE_3_1_POINTS,
  TABLE_3_2_ROWS,
  TABLE_3_3_ROWS,
} from '../../data/bucs151hModule03Data';
import { FIGURE_3_1_SAMPLES } from '../../data/figure31Digitized';
import { DataTagText } from '../module02/DataTagBadge';

export function Module03SourceViewer() {
  const [selectedPageIdx, setSelectedPageIdx] = useState<number>(3);
  const [query, setQuery] = useState('');

  const page = PRINTED_PAGES_INFO[selectedPageIdx] ?? PRINTED_PAGES_INFO[0];

  const norm = query.trim().toLowerCase();
  const filteredRecords = norm
    ? MODULE03_TRACEABILITY_RECORDS.filter(
        (r) =>
          r.name.toLowerCase().includes(norm) ||
          r.formation.toLowerCase().includes(norm) ||
          r.value.toLowerCase().includes(norm) ||
          r.tableOrFigure.toLowerCase().includes(norm) ||
          r.printedPage.toLowerCase().includes(norm) ||
          r.pdfPage.toLowerCase().includes(norm)
      )
    : MODULE03_TRACEABILITY_RECORDS;

  const pageRecordCount = MODULE03_TRACEABILITY_RECORDS.filter(
    (r) => r.pdfPage === page.pdfPageLabel
  ).length;

  return (
    <div className="space-y-4">
      {/* Header & Structured Source Verification Matrix (No static PDF screenshots embedded) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white">
                Verified Source Data Index — Printed Pages 11–14 (PDF Pages 18–21)
              </h2>
              <p className="text-xs font-mono-tech text-emerald-300 break-all mt-0.5">
                {MODULE03_SOURCE_META.fileName}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {MODULE03_SOURCE_META.sectionRange} · All tables &amp; Figure 3-1 rebuilt as live interactive 2D visuals (no static page dumps)
              </p>
            </div>
          </div>

          <a
            href={ORIGINAL_BUCS151H_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-1.5 transition shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Original PDF (186 pp.)</span>
          </a>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10.5px] text-slate-400">Table 3-1 Points</div>
            <div className="text-base font-extrabold font-mono-tech text-amber-300 mt-0.5">
              {TABLE_3_1_POINTS.length} + Lateral
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10.5px] text-slate-400">Table 3-2 Formations</div>
            <div className="text-base font-extrabold font-mono-tech text-emerald-300 mt-0.5">
              {TABLE_3_2_ROWS.length} rows
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10.5px] text-slate-400">Table 3-3 Pressure</div>
            <div className="text-base font-extrabold font-mono-tech text-rose-300 mt-0.5">
              {TABLE_3_3_ROWS.length} rows
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="text-[10.5px] text-slate-400">Live Figure 3-1 Data</div>
            <div className="text-base font-extrabold font-mono-tech text-sky-300 mt-0.5">
              {FIGURE_3_1_SAMPLES.length} depth bins
            </div>
          </div>
        </div>

        {/* Interactive Page Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {PRINTED_PAGES_INFO.map((pg, idx) => (
            <button
              key={pg.printedPage}
              type="button"
              onClick={() => setSelectedPageIdx(idx)}
              className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                idx === selectedPageIdx
                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold font-mono-tech text-emerald-300">
                  {pg.printedPage}
                </span>
                <span className="text-[10px] font-mono-tech text-amber-300">
                  {pg.pdfPageLabel}
                </span>
              </div>
              <div className="text-[10.5px] text-slate-300 mt-0.5 line-clamp-2">
                {pg.title}
              </div>
            </button>
          ))}
        </div>

        {/* Selected Page Structured Audit Card */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{page.printedPage}</span>
                <span className="text-xs font-mono-tech font-bold text-amber-300">
                  ({page.pdfPageLabel})
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-[10px] font-bold text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{pageRecordCount} indexed items</span>
                </span>
              </div>
              <div className="text-emerald-300 font-semibold mt-0.5">{page.title}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQuery(page.pdfPageLabel)}
                className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-[11px] font-semibold cursor-pointer transition"
              >
                Filter Matrix to {page.pdfPageLabel}
              </button>
              <a
                href={page.sourcePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Open PDF p. {page.pdfPageNumber}</span>
              </a>
            </div>
          </div>

          <ul className="space-y-1.5 text-slate-300 list-disc pl-4 leading-relaxed">
            {page.contents.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {page.sourceNote && (
            <div className="bg-amber-950/40 border border-amber-500/35 rounded-lg p-2.5 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{page.sourceNote}</span>
            </div>
          )}
        </div>
      </section>

      {/* Searchable Traceability Matrix */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">
            Module 03 Traceability Matrix ({filteredRecords.length} / {MODULE03_TRACEABILITY_RECORDS.length})
          </h3>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter formation, table, PDF p...."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-950 z-10">
              <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Ref</th>
                <th className="py-2.5 px-3 font-semibold">Parameter</th>
                <th className="py-2.5 px-3 font-semibold">Value</th>
                <th className="py-2.5 px-3 font-semibold">Unit</th>
                <th className="py-2.5 px-3 font-semibold">Class</th>
                <th className="py-2.5 px-3 font-semibold">Printed / PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-2 px-3 font-mono-tech text-slate-300 whitespace-nowrap">
                    {rec.tableOrFigure}
                  </td>
                  <td className="py-2 px-3">
                    <div className="font-semibold text-slate-100">{rec.name}</div>
                    <div className="text-[11px] text-slate-400">{rec.explanation}</div>
                    {rec.verificationFlag && (
                      <div className="text-[10px] text-amber-400 mt-0.5">{rec.verificationFlag}</div>
                    )}
                  </td>
                  <td className="py-2 px-3 font-mono-tech font-bold text-amber-300 whitespace-nowrap">
                    {rec.value}
                  </td>
                  <td className="py-2 px-3 font-mono-tech text-slate-300 whitespace-nowrap">
                    {rec.unit}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <DataTagText category={rec.classification} compact />
                  </td>
                  <td className="py-2 px-3 font-mono-tech text-[10px] text-slate-400 whitespace-nowrap">
                    <div>{rec.printedPage}</div>
                    <div className="text-emerald-400">{rec.pdfPage}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
