import { M9_CASING_RECORDS, MODULE09_META } from '../../data/bucs151hModule09Data';
import type { M9CasingId } from '../../types/module09';
import { M9TagBadge } from './M9TagBadge';

interface M9CasingRunningPanelProps {
  selectedId: M9CasingId;
  onSelect: (id: M9CasingId) => void;
}

export function M9CasingRunningPanel({ selectedId, onSelect }: M9CasingRunningPanelProps) {
  const maxWeight = Math.max(
    ...M9_CASING_RECORDS.flatMap((c) => [c.trippingOutWeightKn, c.runningInWeightKn]),
    1
  );

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Table 9-3 — Friction &amp; Torque for Running Casings
              </h2>
              <M9TagBadge category="PLANNED CALCULATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Planned tripping-out weight, running-in weight, and torque across all four casing/liner strings. Click any card to update the animated 2D casing visualizer.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {M9_CASING_RECORDS.map((c) => {
            const active = c.id === selectedId;
            const delta = (c.trippingOutWeightKn - c.runningInWeightKn).toFixed(1);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelect(c.id)}
                className={`text-left rounded-2xl border p-3.5 space-y-2 transition cursor-pointer ${
                  active
                    ? `${c.accentBgClass} ${c.accentBorderClass}`
                    : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-extrabold font-mono-tech ${active ? c.accentTextClass : 'text-white'}`}>
                    {c.casingOdInch}
                  </span>
                  <span className="text-[10px] font-mono-tech text-slate-400">
                    {c.unitWeightPpf} PPF
                  </span>
                </div>
                <div className="text-[10.5px] font-mono-tech text-slate-400">
                  Depth: {c.runningDepthM} m
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
                    <div className="text-[9.5px] text-slate-400">Trip Out</div>
                    <div className="font-mono-tech font-bold text-rose-300 tabular-nums">
                      {c.trippingOutWeightKn.toFixed(1)} kN
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
                    <div className="text-[9.5px] text-slate-400">Run In</div>
                    <div className="font-mono-tech font-bold text-emerald-300 tabular-nums">
                      {c.runningInWeightKn.toFixed(1)} kN
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10.5px] pt-1 border-t border-slate-800/80">
                  <span className="text-slate-400">Δ Weight: {delta} kN</span>
                  <span className="font-mono-tech text-amber-300">
                    {c.torqueNm !== null ? `${c.torqueNm.toFixed(1)} N·m` : 'Torque —'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Side-by-side Weight Comparison Bars */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white">Tripping Out vs. Running In Weight (kN)</span>
            <div className="flex items-center gap-3 text-[10.5px]">
              <span className="text-rose-300 font-semibold">■ Tripping Out</span>
              <span className="text-emerald-300 font-semibold">■ Running In</span>
            </div>
          </div>
          <div className="space-y-3">
            {M9_CASING_RECORDS.map((c) => {
              const active = c.id === selectedId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelect(c.id)}
                  className="w-full text-left cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={active ? 'text-white font-bold' : 'text-slate-300'}>
                      {c.casingOdInch} <span className="text-slate-500">({c.runningDepthM} m)</span>
                    </span>
                    <span className="font-mono-tech tabular-nums text-slate-300">
                      {c.trippingOutWeightKn.toFixed(1)} / {c.runningInWeightKn.toFixed(1)} kN
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-400 transition-all"
                        style={{
                          width: `${(c.trippingOutWeightKn / maxWeight) * 100}%`,
                          opacity: active ? 1 : 0.48,
                        }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all"
                        style={{
                          width: `${(c.runningInWeightKn / maxWeight) * 100}%`,
                          opacity: active ? 1 : 0.48,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete Exact Table 9-3 Matrix */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-300">
                <th className="py-2.5 px-3 font-semibold">Casing OD (inch)</th>
                {M9_CASING_RECORDS.map((c) => (
                  <th
                    key={c.id}
                    onClick={() => onSelect(c.id)}
                    className={`py-2.5 px-3 font-mono-tech font-bold cursor-pointer whitespace-nowrap ${
                      c.id === selectedId ? `${c.accentBgClass} ${c.accentTextClass}` : ''
                    }`}
                  >
                    {c.casingOdInch}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {[
                { label: 'Unit weight (PPF)', render: (c: typeof M9_CASING_RECORDS[number]) => c.unitWeightPpf },
                { label: 'Running in depth (m)', render: (c: typeof M9_CASING_RECORDS[number]) => c.runningDepthM },
                { label: 'Tripping out weight (kN)', render: (c: typeof M9_CASING_RECORDS[number]) => c.trippingOutWeightKn.toFixed(1) },
                { label: 'Running in weight (kN)', render: (c: typeof M9_CASING_RECORDS[number]) => c.runningInWeightKn.toFixed(1) },
                { label: 'Torque (N·m)', render: (c: typeof M9_CASING_RECORDS[number]) => c.rawTorqueDisplay },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-semibold text-slate-200 whitespace-nowrap">{row.label}</td>
                  {M9_CASING_RECORDS.map((c) => (
                    <td
                      key={c.id}
                      onClick={() => onSelect(c.id)}
                      className={`py-2 px-3 font-mono-tech tabular-nums cursor-pointer whitespace-nowrap ${
                        c.id === selectedId ? `${c.accentBgClass} text-white font-bold` : 'text-slate-300'
                      }`}
                    >
                      {row.render(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 text-[11px] text-amber-200">
          <strong>Source Note:</strong> &ldquo;{MODULE09_META.table93Note}&rdquo;
        </div>
      </section>
    </div>
  );
}
