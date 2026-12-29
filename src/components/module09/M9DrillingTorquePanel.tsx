import { Fragment } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  M9_DRILL_SIZES,
  M9_DRILLING_TORQUE_ROWS,
  MODULE09_META,
} from '../../data/bucs151hModule09Data';
import type { M9DrillSizeId, M9OperationName } from '../../types/module09';
import { M9TagBadge } from './M9TagBadge';

interface M9DrillingTorquePanelProps {
  selectedSize: M9DrillSizeId;
  onSelectSize: (id: M9DrillSizeId) => void;
  selectedOp: M9OperationName;
  onSelectOp: (op: M9OperationName) => void;
}

export function M9DrillingTorquePanel({
  selectedSize,
  onSelectSize,
  selectedOp,
  onSelectOp,
}: M9DrillingTorquePanelProps) {
  const sizeMeta =
    M9_DRILL_SIZES.find((s) => s.id === selectedSize) ?? M9_DRILL_SIZES[0];

  const maxWoh = Math.max(
    ...M9_DRILLING_TORQUE_ROWS.map((r) => r.values[selectedSize].wohKn),
    1
  );
  const maxTorque = Math.max(
    ...M9_DRILLING_TORQUE_ROWS.map((r) => r.values[selectedSize].torqueNm ?? 0),
    1
  );

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Table 9-2 — Friction &amp; Torque While Drilling
              </h2>
              <M9TagBadge category="PLANNED CALCULATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Planned WOH (kN) and Torque (N·m) across all six drilling operations and four casing-section depths. Select any hole size or operation.
            </p>
          </div>
          <span className={`font-mono-tech text-xs font-bold px-2.5 py-1 rounded-lg border ${sizeMeta.accentBorderClass} ${sizeMeta.accentBgClass} ${sizeMeta.accentTextClass}`}>
            {sizeMeta.label} @ {sizeMeta.depthM} m
          </span>
        </div>

        {/* Hole-Size Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {M9_DRILL_SIZES.map((s) => {
            const active = s.id === selectedSize;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSize(s.id)}
                className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? `${s.accentBgClass} ${s.accentBorderClass}`
                    : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className={`text-sm font-extrabold font-mono-tech ${active ? s.accentTextClass : 'text-white'}`}>
                  {s.label} Hole
                </div>
                <div className="text-[10.5px] font-mono-tech text-slate-400">
                  Depth {s.depthM} m
                </div>
              </button>
            );
          })}
        </div>

        {/* WOH & Torque Bar Charts for Selected Size */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Weight on Hook (WOH) — {sizeMeta.label}</span>
              <span className="font-mono-tech text-[10.5px] text-slate-400">kN</span>
            </div>
            <div className="space-y-2">
              {M9_DRILLING_TORQUE_ROWS.map((row) => {
                const v = row.values[selectedSize].wohKn;
                const active = row.operation === selectedOp;
                return (
                  <button
                    key={row.operation}
                    type="button"
                    onClick={() => onSelectOp(row.operation)}
                    className="w-full text-left cursor-pointer group"
                  >
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className={active ? 'text-white font-bold' : 'text-slate-400 group-hover:text-slate-200'}>
                        {row.operation}
                      </span>
                      <span className={`font-mono-tech tabular-nums ${active ? 'text-cyan-300 font-bold' : 'text-slate-300'}`}>
                        {v.toFixed(1)} kN
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${Math.max(4, (v / maxWoh) * 100)}%`,
                          backgroundColor: active ? '#22d3ee' : '#475569',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Surface Torque — {sizeMeta.label}</span>
              <span className="font-mono-tech text-[10.5px] text-slate-400">N·m</span>
            </div>
            <div className="space-y-2">
              {M9_DRILLING_TORQUE_ROWS.map((row) => {
                const cell = row.values[selectedSize];
                const v = cell.torqueNm ?? 0;
                const active = row.operation === selectedOp;
                return (
                  <button
                    key={row.operation}
                    type="button"
                    onClick={() => onSelectOp(row.operation)}
                    className="w-full text-left cursor-pointer group"
                  >
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className={active ? 'text-white font-bold' : 'text-slate-400 group-hover:text-slate-200'}>
                        {row.operation}
                      </span>
                      <span className={`font-mono-tech tabular-nums ${active ? 'text-amber-300 font-bold' : 'text-slate-300'}`}>
                        {cell.torqueNm === null ? '— (Not listed)' : `${cell.torqueNm.toFixed(1)} N·m`}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: cell.torqueNm === null || v === 0 ? '0%' : `${Math.max(4, (v / maxTorque) * 100)}%`,
                          backgroundColor: active ? '#f59e0b' : '#64748b',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Exact Table 9-2 Matrix */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11.5px]">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-300">
                <th rowSpan={2} className="py-2 px-3 font-semibold border-r border-slate-800">
                  Operation Item
                </th>
                {M9_DRILL_SIZES.map((s) => (
                  <th
                    key={s.id}
                    colSpan={2}
                    onClick={() => onSelectSize(s.id)}
                    className={`py-1.5 px-2 text-center font-mono-tech font-bold border-r border-slate-800 cursor-pointer ${
                      s.id === selectedSize ? `${s.accentBgClass} ${s.accentTextClass}` : ''
                    }`}
                  >
                    {s.label} ({s.depthM} m)
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-950/90 border-b border-slate-800 text-[10px] font-mono-tech text-slate-400">
                {M9_DRILL_SIZES.map((s) => (
                  <Fragment key={`${s.id}-hdr`}>
                    <th className="py-1.5 px-2 text-right">WOH kN</th>
                    <th className="py-1.5 px-2 text-right border-r border-slate-800">Torque N·m</th>
                  </Fragment>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {M9_DRILLING_TORQUE_ROWS.map((row) => {
                const isOp = row.operation === selectedOp;
                return (
                  <tr
                    key={row.operation}
                    onClick={() => onSelectOp(row.operation)}
                    className={`cursor-pointer transition ${
                      isOp ? 'bg-slate-800/70' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className={`py-2 px-3 font-semibold border-r border-slate-800 whitespace-nowrap ${isOp ? 'text-white' : 'text-slate-200'}`}>
                      {row.operation}
                    </td>
                    {M9_DRILL_SIZES.map((s) => {
                      const c = row.values[s.id];
                      const hi = s.id === selectedSize && isOp;
                      return (
                        <Fragment key={`${row.operation}-${s.id}`}>
                          <td
                            className={`py-2 px-2 text-right font-mono-tech tabular-nums ${hi ? 'text-cyan-300 font-bold bg-cyan-500/10' : 'text-slate-300'}`}
                          >
                            {c.wohKn.toFixed(1)}
                          </td>
                          <td
                            className={`py-2 px-2 text-right font-mono-tech tabular-nums border-r border-slate-800 ${hi ? 'text-amber-300 font-bold bg-amber-500/10' : 'text-slate-300'}`}
                          >
                            {c.rawTorqueDisplay}
                          </td>
                        </Fragment>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-slate-950/70 border-t border-slate-800 space-y-1 text-[11px] text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Source Note (6" Agitator):</strong> &ldquo;{MODULE09_META.table92Note}&rdquo;
            </span>
          </div>
          <div className="text-slate-400 pl-5">
            {MODULE09_META.table93Note}
          </div>
        </div>
      </section>
    </div>
  );
}
