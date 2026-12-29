import { useState } from 'react';
import { AlertTriangle, FileText, Image as ImageIcon, Search } from 'lucide-react';
import {
  ALL_MODULE02_RECORDS,
  FIGURE_REFERENCES,
  MODULE02_SOURCE_META,
} from '../../data/bucs151hModule02Data';
import { DataTagText } from './DataTagBadge';

export function Module02SourceViewer() {
  const [query, setQuery] = useState('');
  const [showRefs, setShowRefs] = useState(false);

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? ALL_MODULE02_RECORDS.filter(
        (r) =>
          r.name.toLowerCase().includes(normalized) ||
          r.section.toLowerCase().includes(normalized) ||
          r.value.toLowerCase().includes(normalized) ||
          r.explanation.toLowerCase().includes(normalized)
      )
    : ALL_MODULE02_RECORDS;

  return (
    <div className="space-y-4">
      {/* Integrated Source Document Header */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-sm font-bold text-white">
              Integrated Source Document Viewer &amp; Traceability Matrix
            </h2>
            <p className="text-xs font-mono-tech text-amber-300 break-all">
              {MODULE02_SOURCE_META.fileName}
            </p>
            <p className="text-xs text-slate-400">
              {MODULE02_SOURCE_META.sectionRange} · {MODULE02_SOURCE_META.printedPagesRange}
            </p>
          </div>
        </div>

        <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200 flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{MODULE02_SOURCE_META.honestyBanner}</span>
        </div>
      </section>

      {/* Figure References & Discrepancy Flags */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">
          Referenced Figures &amp; Numbering Discrepancy Log
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FIGURE_REFERENCES.map((fig) => (
            <div
              key={fig.id}
              className={`bg-slate-950 border rounded-xl p-3.5 space-y-2 ${
                fig.discrepancyNote ? 'border-amber-500/50' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold font-mono-tech text-amber-300">
                  {fig.figureNumber}
                </span>
                <span className="text-[10px] font-mono-tech text-slate-400">{fig.section}</span>
              </div>
              <div className="text-xs font-semibold text-white">{fig.title}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{fig.statusNote}</p>
              {fig.discrepancyNote && (
                <div className="bg-amber-950/60 border border-amber-500/40 rounded-lg p-2 text-[10.5px] text-amber-200 leading-snug">
                  <strong>Flag:</strong> {fig.discrepancyNote}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Optional Visual Layout Style References (Explicitly NOT BUCS-151H Data) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-bold text-white">
              Attached Visual Style References (Layout Inspiration Only — NOT BUCS-151H)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowRefs((v) => !v)}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            {showRefs ? 'Hide Style Images' : 'Show Style Images'}
          </button>
        </div>

        {showRefs && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {MODULE02_SOURCE_META.styleReferences.map((ref) => (
              <div key={ref.id} className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                  <img
                    src={ref.path}
                    alt={ref.title}
                    className="w-full h-full object-contain bg-white"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="text-xs font-bold text-violet-300">{ref.title}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{ref.disclaimer}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Full Searchable Traceability Matrix */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">
            Module 02 Traceability Matrix ({filtered.length} / {ALL_MODULE02_RECORDS.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter section, name, value..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] text-slate-400 bg-slate-950/60">
                <th className="py-2.5 px-3 font-semibold">Section</th>
                <th className="py-2.5 px-3 font-semibold">Parameter</th>
                <th className="py-2.5 px-3 font-semibold text-right">Value</th>
                <th className="py-2.5 px-3 font-semibold">Unit</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">PDF Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-3 font-mono-tech text-slate-300 whitespace-nowrap">
                    {rec.section}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-100">{rec.name}</div>
                    <div className="text-[11px] text-slate-400">{rec.explanation}</div>
                    {rec.verificationFlag && (
                      <div className="text-[10.5px] text-amber-400 mt-0.5">{rec.verificationFlag}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-tech font-bold text-amber-300 whitespace-nowrap">
                    {rec.value}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tech text-slate-300 whitespace-nowrap">
                    {rec.unit}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <DataTagText category={rec.status} compact />
                  </td>
                  <td className="py-2.5 px-3 font-mono-tech text-[10.5px] text-amber-400 whitespace-nowrap">
                    {rec.pdfPage}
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
