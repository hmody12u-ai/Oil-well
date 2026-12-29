import { useState } from 'react';
import { BarChart3, GitCompareArrows, Table2 } from 'lucide-react';
import {
  FRICTION_SECTION_LIST,
  getDerivedDragSpread,
} from '../../data/bucs151hModule04Data';
import type { OperationKey } from '../../types/module04';
import { FrictionTagBadge } from './FrictionTagBadge';

const OP_SELECTOR: Array<{ key: OperationKey; label: string }> = [
  { key: 'pooh', label: 'POOH' },
  { key: 'rih', label: 'RIH' },
  { key: 'rotating', label: 'Rotating' },
  { key: 'back_reaming', label: 'Back reaming' },
  { key: 'rotating_off_bottom', label: 'Rotating off bottom' },
  { key: 'sliding', label: 'Sliding' },
];

export function FrictionComparisonCenter() {
  const [selectedOp, setSelectedOp] = useState<OperationKey>('pooh');

  const maxWoh = 1750;
  const maxTorque = 13500;
  const selectedLabel = OP_SELECTOR.find((o) => o.key === selectedOp)?.label ?? selectedOp;

  const getCondDisplay = (sectionIdx: number, key: string) =>
    FRICTION_SECTION_LIST[sectionIdx].conditions.find((c) => c.key === key)?.valueDisplay ??
    'Not provided in source';

  const getCondMissing = (sectionIdx: number, key: string) =>
    Boolean(FRICTION_SECTION_LIST[sectionIdx].conditions.find((c) => c.key === key)?.isMissing);

  const dragSpreads = FRICTION_SECTION_LIST.map((s) => getDerivedDragSpread(s));

  const paramRows: Array<{ label: string; key: string; isDepth?: boolean }> = [
    { label: 'Analyzed Depth / Casing Seat', key: 'depth', isDepth: true },
    { label: 'Casing-hole friction factor', key: 'ff_casing' },
    { label: 'Open-hole friction factor', key: 'ff_open' },
    { label: 'Working-string speed', key: 'string_speed' },
    { label: 'Rotary-table RPM', key: 'rpm' },
    { label: 'Bit torque', key: 'bit_torque' },
    { label: 'WOB while sliding', key: 'wob_sliding' },
    { label: 'WOB while rotating', key: 'wob_rotating' },
    { label: 'Weight of hook & top drive', key: 'hook_weight' },
    { label: 'Rig lifting capacity', key: 'rig_capacity' },
  ];

  return (
    <div className="space-y-4">
      {/* Header & Operation Selector */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <GitCompareArrows className="w-4 h-4 text-sky-400" />
              <h2 className="text-base font-extrabold text-white">
                Section Comparison Center — 8½&quot; Hole vs. 7&quot; Casing vs. 6&quot; Hole
              </h2>
              <FrictionTagBadge category="SOURCE DATA" compact />
            </div>
            <p className="text-xs text-slate-400">
              Strict operation-by-operation comparison on shared engineering scales. Unlike operations are never merged; unavailable 7-inch casing operations display explicitly as &ldquo;Not provided in source&rdquo;.
            </p>
          </div>
        </div>

        {/* Operation Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">
            Compare Operation:
          </span>
          {OP_SELECTOR.map((op) => {
            const active = selectedOp === op.key;
            return (
              <button
                key={op.key}
                type="button"
                onClick={() => setSelectedOp(op.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 border-sky-400/70'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {op.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Operation-Strict Side-by-Side Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* WOH Comparison */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <h3 className="text-xs font-bold text-white">
                WOH Comparison — {selectedLabel} (kN)
              </h3>
            </div>
            <span className="text-[10.5px] font-mono-tech text-slate-400">
              Shared scale: 0–{maxWoh} kN
            </span>
          </div>

          <div className="space-y-3">
            {FRICTION_SECTION_LIST.map((sec) => {
              const row = sec.operations.find((o) => o.key === selectedOp);
              const pct = row ? Math.min(100, (row.wohKn / maxWoh) * 100) : 0;
              return (
                <div
                  key={sec.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-bold ${sec.accentTextClass}`}>
                      {sec.title}
                    </span>
                    {row ? (
                      <span className="font-mono-tech font-extrabold text-white">
                        {row.wohKn.toFixed(1)} kN
                      </span>
                    ) : (
                      <span className="text-[11px] italic text-amber-300">
                        Not provided in source
                      </span>
                    )}
                  </div>
                  <div className="h-3.5 rounded-full bg-slate-800/90 overflow-hidden">
                    {row && (
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${pct}%`, backgroundColor: sec.accentHex }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Torque Comparison */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-white">
                Torque Comparison — {selectedLabel} (N.m)
              </h3>
            </div>
            <span className="text-[10.5px] font-mono-tech text-slate-400">
              Shared scale: 0–{maxTorque.toLocaleString()} N.m
            </span>
          </div>

          <div className="space-y-3">
            {FRICTION_SECTION_LIST.map((sec) => {
              const row = sec.operations.find((o) => o.key === selectedOp);
              const isZero = row ? row.torqueNm === 0 : false;
              const pct = row && !isZero ? Math.min(100, (row.torqueNm / maxTorque) * 100) : 0;
              return (
                <div
                  key={sec.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-bold ${sec.accentTextClass}`}>
                      {sec.title}
                      {row?.torqueNote && (
                        <span className="ml-1.5 text-[10px] font-normal text-amber-300">
                          ({row.torqueNote})
                        </span>
                      )}
                    </span>
                    {row ? (
                      <span
                        className={`font-mono-tech font-extrabold ${
                          isZero ? 'text-slate-400' : 'text-amber-300'
                        }`}
                      >
                        {row.torqueNm.toFixed(1)} N.m
                      </span>
                    ) : (
                      <span className="text-[11px] italic text-amber-300">
                        Not provided in source
                      </span>
                    )}
                  </div>
                  <div className="h-3.5 rounded-full bg-slate-800/90 overflow-hidden flex items-center">
                    {row && isZero && (
                      <span
                        className="h-2.5 w-1.5 rounded-full bg-slate-500 ml-0.5"
                        title="0.0 N.m preserved explicitly from source"
                      />
                    )}
                    {row && !isZero && (
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${pct}%`, backgroundColor: sec.accentHex }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Derived Drag Spread Side-by-Side */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-white">
            Derived Axial Drag Spread — WOH(POOH) − WOH(RIH)
          </h3>
          <FrictionTagBadge category="DERIVED DATA" compact />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FRICTION_SECTION_LIST.map((sec, idx) => {
            const spread = dragSpreads[idx];
            if (!spread) return null;
            return (
              <div
                key={sec.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${sec.accentTextClass}`}>
                    {sec.shortLabel}
                  </span>
                  <span className="text-base font-extrabold font-mono-tech text-sky-300">
                    {spread.deltaKn.toFixed(1)} kN
                  </span>
                </div>
                <div className="text-[11px] font-mono-tech text-slate-400">
                  {spread.poohKn.toFixed(1)} − {spread.rihKn.toFixed(1)} kN
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (spread.deltaKn / 280) * 100)}%`,
                      backgroundColor: sec.accentHex,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete Side-by-Side Parameter Comparison Table */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white">
              Complete Side-by-Side Calculating Conditions Comparison
            </h3>
          </div>
          <FrictionTagBadge category="SOURCE DATA" compact />
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800">
                <th className="text-left px-3 py-2.5 text-slate-400 font-semibold">Parameter</th>
                {FRICTION_SECTION_LIST.map((sec) => (
                  <th
                    key={sec.id}
                    className={`text-right px-3 py-2.5 font-bold ${sec.accentTextClass}`}
                  >
                    {sec.shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paramRows.map((row) => (
                <tr
                  key={row.key}
                  className="border-b border-slate-800/70 last:border-b-0 bg-slate-900 hover:bg-slate-800/40"
                >
                  <td className="px-3 py-2.5 text-slate-200 font-medium">{row.label}</td>
                  {FRICTION_SECTION_LIST.map((sec, idx) => {
                    if (row.isDepth) {
                      return (
                        <td
                          key={sec.id}
                          className="px-3 py-2.5 text-right font-mono-tech font-bold text-white"
                        >
                          {sec.depthLabel} {sec.depthValueM.toLocaleString()} m
                        </td>
                      );
                    }
                    const missing = getCondMissing(idx, row.key);
                    const val = getCondDisplay(idx, row.key);
                    return (
                      <td
                        key={sec.id}
                        className={`px-3 py-2.5 text-right ${
                          missing
                            ? 'italic text-amber-300 text-[11px]'
                            : 'font-mono-tech font-semibold text-white'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
