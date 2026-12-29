import { TOTAL_DEPTH_FIELDS, TOTAL_DEPTH_VALUES, WELL_TARGETS } from '../data/bucs151hData';

export function TargetsDashboard() {
  const tvdDelta = WELL_TARGETS[1].plannedTvd - WELL_TARGETS[0].plannedTvd;
  const mdDelta = WELL_TARGETS[1].plannedMd - WELL_TARGETS[0].plannedMd;

  return (
    <div className="space-y-4">
      {/* Well Data Dashboard KPI Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <h3 className="text-sm font-bold text-white">Planned Total Depth &amp; Duration Dashboard</h3>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech text-amber-400">PLANNED</span>
          </div>
          <span className="text-xs text-slate-400">Rig: 70DB (BHDC-36) · Mishrif Reservoir</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          {TOTAL_DEPTH_FIELDS.map((field) => (
            <div key={field.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-400 leading-tight">{field.name}</span>
                <span className="text-[9.5px] font-mono-tech text-amber-400 shrink-0">PLANNED</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono-tech text-white">{field.value}</span>
                <span className="text-xs font-mono-tech text-slate-400">{field.unit}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">{field.explanation}</p>
              <div className="mt-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono-tech text-slate-500">
                PDF Page: {field.pdfPageRef}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Separate Planned Well Target Records */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {WELL_TARGETS.map((target) => (
          <div key={target.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">{target.label}</h4>
                <p className="text-xs text-slate-400">{target.formation} · Horizontal Reservoir Target</p>
              </div>
              <span className="font-mono-tech text-[11px] font-bold text-amber-400">PLANNED</span>
            </div>

            <div className="p-4 space-y-2.5">
              {target.fields.map((f) => (
                <div
                  key={f.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-200">{f.name}</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{f.explanation}</p>
                    <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
                      PDF Page: {f.pdfPageRef}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-bold font-mono-tech text-white">{f.value}</div>
                    <div className="text-[10px] font-mono-tech text-slate-400">{f.unit}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Target Comparison Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-semibold text-white">Target-to-Target Delta Check:</span>{' '}
          <span className="font-mono-tech">
            ΔTVD = +{tvdDelta.toFixed(1)} m · ΔMD = {mdDelta.toFixed(2)} m
          </span>
        </div>
        <span className="text-slate-400">
          Source Horizontal Length: <strong className="font-mono-tech text-amber-300">{TOTAL_DEPTH_VALUES.plannedHorizontalLength} m</strong> (0.01 m rounding variance noted)
        </span>
      </div>
    </div>
  );
}
