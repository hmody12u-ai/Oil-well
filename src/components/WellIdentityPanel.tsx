import { WELL_IDENTITY_FIELDS } from '../data/bucs151hData';

export function WellIdentityPanel() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-white">Well Identity — BUCS-151H</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            All 10 source identification fields extracted from the planned drilling program brief.
          </p>
        </div>
        <span className="font-mono-tech text-[11px] font-bold text-emerald-400">
          SOURCE INFORMATION
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {WELL_IDENTITY_FIELDS.map((field) => (
          <div
            key={field.id}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-400">{field.name}</span>
                <span className="text-[9.5px] font-mono-tech text-emerald-400 shrink-0">
                  {field.status}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg font-bold text-white font-mono-tech">{field.value}</span>
                <span className="text-[11px] font-mono-tech text-slate-500">({field.unit})</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{field.explanation}</p>
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10.5px] font-mono-tech text-slate-500">
              PDF Page: {field.pdfPageRef}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
