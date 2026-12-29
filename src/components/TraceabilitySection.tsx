import { useState } from 'react';
import { ALL_TRACEABLE_FIELDS } from '../data/bucs151hData';
import type { TraceableField } from '../types/module01';

const CATEGORIES: Array<'All' | TraceableField['category']> = [
  'All',
  'Identity',
  'Location',
  'Elevation',
  'Target 1',
  'Target 2',
  'Total Depth',
];

export function TraceabilitySection() {
  const [filter, setFilter] = useState<'All' | TraceableField['category']>('All');

  const rows =
    filter === 'All'
      ? ALL_TRACEABLE_FIELDS
      : ALL_TRACEABLE_FIELDS.filter((f) => f.category === filter);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white">Complete Data Traceability Matrix</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Every parameter displays value, unit, PDF page reference, data status, and engineering explanation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                filter === cat
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400">
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Parameter Name</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Value</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Unit</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">PDF Page Ref.</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Status</th>
              <th className="py-2.5 px-3 font-semibold">Engineering Explanation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-200 whitespace-nowrap">
                  {row.name}
                </td>
                <td className="py-2.5 px-3 font-mono-tech font-bold text-white whitespace-nowrap">
                  {row.value}
                </td>
                <td className="py-2.5 px-3 font-mono-tech text-slate-400 whitespace-nowrap">
                  {row.unit}
                </td>
                <td className="py-2.5 px-3 font-mono-tech text-slate-500 whitespace-nowrap">
                  {row.pdfPageRef}
                </td>
                <td className="py-2.5 px-3 font-mono-tech whitespace-nowrap">
                  <span
                    className={
                      row.status === 'PLANNED' ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'
                    }
                  >
                    {row.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-slate-300 leading-relaxed min-w-[220px]">
                  {row.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
