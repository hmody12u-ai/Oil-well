import { M9_HYDRAULIC_RECORDS, MODULE09_META } from '../../data/bucs151hModule09Data';
import type { M9HydraulicColId } from '../../types/module09';
import { M9TagBadge } from './M9TagBadge';

interface M9HydraulicExplorerProps {
  selectedId: M9HydraulicColId;
  onSelect: (id: M9HydraulicColId) => void;
}

function BarMetric({
  label,
  unit,
  rows,
  selectedId,
  onSelect,
  getVal,
  format = (v: number) => String(v),
}: {
  label: string;
  unit: string;
  rows: typeof M9_HYDRAULIC_RECORDS;
  selectedId: M9HydraulicColId;
  onSelect: (id: M9HydraulicColId) => void;
  getVal: (r: (typeof M9_HYDRAULIC_RECORDS)[number]) => number;
  format?: (v: number) => string;
}) {
  const maxVal = Math.max(...rows.map(getVal), 1);
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-white">{label}</span>
        <span className="font-mono-tech text-[10.5px] text-slate-400">{unit}</span>
      </div>
      <div className="space-y-1.5">
        {rows.map((r) => {
          const val = getVal(r);
          const pct = Math.max(4, (val / maxVal) * 100);
          const active = r.id === selectedId;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelect(r.id)}
              className="w-full text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-[10.5px] mb-0.5">
                <span className={active ? 'text-white font-bold' : 'text-slate-400 group-hover:text-slate-200'}>
                  {r.holeSizeLabel}
                </span>
                <span className={`font-mono-tech tabular-nums ${active ? r.accentTextClass + ' font-bold' : 'text-slate-300'}`}>
                  {format(val)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: r.accentHex,
                    opacity: active ? 1 : 0.45,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function M9HydraulicExplorer({ selectedId, onSelect }: M9HydraulicExplorerProps) {
  const active =
    M9_HYDRAULIC_RECORDS.find((r) => r.id === selectedId) ?? M9_HYDRAULIC_RECORDS[0];

  const rowsDef: Array<{
    label: string;
    render: (r: (typeof M9_HYDRAULIC_RECORDS)[number]) => string;
  }> = [
    { label: 'Interval, m', render: (r) => r.intervalM },
    { label: 'MW, g/cm³', render: (r) => r.mwGcm3.toFixed(2) },
    { label: 'Flow rate, L/min', render: (r) => String(r.flowRateLmin) },
    { label: 'RPM', render: (r) => r.rpmDisplay },
    { label: 'Nozzle, 1/32"', render: (r) => r.nozzleDisplay },
    { label: 'SPP, psi', render: (r) => String(r.sppPsi) },
    { label: 'Nozzle pressure loss, psi', render: (r) => String(r.nozzleLossPsi) },
    { label: 'Bit hydraulic power, HHP', render: (r) => String(r.bitHydraulicPowerHhp) },
    { label: 'Jetting velocity, m/s', render: (r) => r.jettingVelocityMs.toFixed(2) },
    { label: 'Jet impact force, lb', render: (r) => r.jetImpactForceLb.toFixed(1) },
    { label: 'ECD on bottom, g/cm³', render: (r) => r.ecdOnBottomGcm3.toFixed(2) },
    { label: 'Min. annulus velocity, m/s', render: (r) => r.minAnnulusVelocityMs.toFixed(2) },
  ];

  return (
    <div className="space-y-4">
      {/* Interval Selector Strip */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Table 9-1 — Hydraulic Calculation
              </h2>
              <M9TagBadge category="PLANNED CALCULATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Click any hole interval to compare planned hydraulics across BUCS-151H and drive the conceptual 2D nozzle visualization.
            </p>
          </div>
          <span className={`font-mono-tech text-xs font-bold px-2.5 py-1 rounded-lg border ${active.accentBorderClass} ${active.accentBgClass} ${active.accentTextClass}`}>
            Active: {active.shortLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {M9_HYDRAULIC_RECORDS.map((r) => {
            const isSel = r.id === selectedId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect(r.id)}
                className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                  isSel
                    ? `${r.accentBgClass} ${r.accentBorderClass}`
                    : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className={`text-xs font-extrabold font-mono-tech ${isSel ? r.accentTextClass : 'text-white'}`}>
                  {r.holeSizeLabel}
                </div>
                <div className="text-[10px] font-mono-tech text-slate-400 mt-0.5">
                  {r.intervalM} m
                </div>
                <div className="text-[10.5px] font-mono-tech text-slate-200 mt-1">
                  SPP {r.sppPsi} psi
                </div>
              </button>
            );
          })}
        </div>

        {/* Comparison Bar Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pt-1">
          <BarMetric
            label="Standpipe Pressure (SPP)"
            unit="psi"
            rows={M9_HYDRAULIC_RECORDS}
            selectedId={selectedId}
            onSelect={onSelect}
            getVal={(r) => r.sppPsi}
          />
          <BarMetric
            label="Bit Hydraulic Power"
            unit="HHP"
            rows={M9_HYDRAULIC_RECORDS}
            selectedId={selectedId}
            onSelect={onSelect}
            getVal={(r) => r.bitHydraulicPowerHhp}
          />
          <BarMetric
            label="ECD on Bottom"
            unit="g/cm³"
            rows={M9_HYDRAULIC_RECORDS}
            selectedId={selectedId}
            onSelect={onSelect}
            getVal={(r) => r.ecdOnBottomGcm3}
            format={(v) => v.toFixed(2)}
          />
          <BarMetric
            label="Min. Annulus Velocity"
            unit="m/s"
            rows={M9_HYDRAULIC_RECORDS}
            selectedId={selectedId}
            onSelect={onSelect}
            getVal={(r) => r.minAnnulusVelocityMs}
            format={(v) => v.toFixed(2)}
          />
        </div>
      </section>

      {/* Complete Exact Table 9-1 Matrix */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-300">
                <th className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-950">Parameter</th>
                {M9_HYDRAULIC_RECORDS.map((r) => (
                  <th
                    key={r.id}
                    onClick={() => onSelect(r.id)}
                    className={`py-2.5 px-3 font-mono-tech font-bold cursor-pointer whitespace-nowrap transition ${
                      r.id === selectedId
                        ? `${r.accentBgClass} ${r.accentTextClass}`
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {r.holeSizeLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {rowsDef.map((row) => (
                <tr key={row.label} className="hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-semibold text-slate-200 whitespace-nowrap sticky left-0 bg-slate-900/95">
                    {row.label}
                  </td>
                  {M9_HYDRAULIC_RECORDS.map((r) => (
                    <td
                      key={r.id}
                      onClick={() => onSelect(r.id)}
                      className={`py-2 px-3 font-mono-tech tabular-nums cursor-pointer whitespace-nowrap ${
                        r.id === selectedId
                          ? `${r.accentBgClass} text-white font-bold`
                          : 'text-slate-300'
                      }`}
                    >
                      {row.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 text-[11px] text-amber-200">
          <strong>Source Note:</strong> &ldquo;{MODULE09_META.table91Note}&rdquo;
        </div>
      </section>
    </div>
  );
}
