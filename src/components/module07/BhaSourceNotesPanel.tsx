import { AlertTriangle, FileText, ShieldAlert } from 'lucide-react';
import {
  BHA_CONFIGURATIONS,
  BHA_SOURCE_NOTES,
  BHA_VERIFICATION_ITEMS,
  MODULE07_META,
} from '../../data/bucs151hModule07Data';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaSourceNotesPanelProps {
  onSelectConfig: (id: string) => void;
}

export function BhaSourceNotesPanel({ onSelectConfig }: BhaSourceNotesPanelProps) {
  return (
    <div className="space-y-4">
      {/* Three Exact Source Footnotes */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-400" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            7.9 Source Notes &amp; Engineering Limitations
          </h2>
          <BhaTagBadge category="SOURCE DATA" compact />
        </div>
        <div className="space-y-2">
          {BHA_SOURCE_NOTES.map((note, i) => (
            <div
              key={note}
              className="bg-slate-950 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-xs text-emerald-100 flex items-start gap-2.5"
            >
              <span className="font-mono-tech font-bold text-emerald-400 shrink-0">
                Note {i + 1}:
              </span>
              <span className="leading-relaxed">{note}</span>
            </div>
          ))}
        </div>

        <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-100 leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>Educational Boundary:</strong> These are documentary source-program notes, not live operating instructions. This module does not provide field assembly, installation, connection, torque-up, or rig-execution procedures. Missing dimensions, lengths, weights, operating limits, and performance values are intentionally omitted.
          </div>
        </div>
      </section>

      {/* Flagged Entries Requiring Manual Verification */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Source Entries Flagged for Manual Verification
            </h3>
          </div>
          <BhaTagBadge category="NEEDS VERIFICATION" compact />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Configurations</th>
                <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Raw Source Text</th>
                <th className="px-3.5 py-2.5 font-semibold">Observation</th>
                <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Handling</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {BHA_VERIFICATION_ITEMS.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40">
                  <td className="px-3.5 py-2.5 font-mono-tech text-amber-300 whitespace-nowrap">
                    {item.configs}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono-tech text-white whitespace-nowrap">
                    {item.rawText}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-300 leading-relaxed">
                    {item.issue}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-400 text-[11px] whitespace-nowrap">
                    {item.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complete Reference Table (All 19 Source Configurations) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">
            Complete BUCS-151H BHA Plan Reference Table (19 Configurations)
          </h3>
          <span className="text-[10.5px] font-mono-tech text-slate-400">
            {MODULE07_META.wellName} · {MODULE07_META.rig}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">ID</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Hole</th>
                <th className="px-3 py-2.5 font-semibold">Bottom Hole Assembly Sequence</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Source Note</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {BHA_CONFIGURATIONS.map((cfg) => (
                <tr key={cfg.id} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-mono-tech font-bold text-cyan-300 whitespace-nowrap">
                    {cfg.id}
                  </td>
                  <td className="px-3 py-2 font-mono-tech text-white whitespace-nowrap">
                    {cfg.holeSizeDisplay}
                  </td>
                  <td className="px-3 py-2 font-mono-tech text-[11px] text-slate-200 leading-relaxed min-w-[280px]">
                    {cfg.rawSourceString}
                  </td>
                  <td className="px-3 py-2 text-emerald-300 whitespace-nowrap">
                    {cfg.sourceNote}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectConfig(cfg.id)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10.5px] font-semibold text-white cursor-pointer"
                    >
                      2D View
                    </button>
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
