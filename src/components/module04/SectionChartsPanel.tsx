import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { FrictionSectionData, OperationKey } from '../../types/module04';
import { FrictionTagBadge } from './FrictionTagBadge';

interface SectionChartsPanelProps {
  section: FrictionSectionData;
  selectedOpKey: OperationKey | null;
  onSelectOp: (key: OperationKey) => void;
}

export function SectionChartsPanel({
  section,
  selectedOpKey,
  onSelectOp,
}: SectionChartsPanelProps) {
  const [showWoh, setShowWoh] = useState(true);
  const [showTorque, setShowTorque] = useState(true);

  const ops = section.operations;
  const maxWoh = 1750; // Shared scale across 8.5", 7", 6" for honest visual comparison
  const maxTorque = 13500; // Shared scale across all sections

  const ffCasing = section.conditions.find((c) => c.key === 'ff_casing')?.numericValue ?? 0;
  const ffOpen = section.conditions.find((c) => c.key === 'ff_open')?.numericValue ?? 0;

  return (
    <div className="space-y-4">
      {/* Interactive Legend / Toggle Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs font-bold text-white">
          <BarChart3 className="w-4 h-4 text-sky-400" />
          <span>Interactive Source Loading Charts ({section.shortLabel})</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWoh((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
              showWoh
                ? 'bg-slate-800 text-white border-slate-600'
                : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
          >
            WOH (kN)
          </button>
          <button
            type="button"
            onClick={() => setShowTorque((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
              showTorque
                ? 'bg-slate-800 text-white border-slate-600'
                : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
          >
            Torque (N.m)
          </button>
          <FrictionTagBadge category="SOURCE DATA" compact />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* WOH Comparison Bar Chart */}
        {showWoh && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white">Weight on Hook — WOH (kN)</h4>
              <span className="text-[10.5px] font-mono-tech text-slate-400">Scale: 0 – {maxWoh} kN</span>
            </div>
            <div className="space-y-2.5">
              {ops.map((op) => {
                const pct = Math.min(100, (op.wohKn / maxWoh) * 100);
                const isSel = selectedOpKey === op.key;
                return (
                  <button
                    key={op.key}
                    type="button"
                    onClick={() => onSelectOp(op.key)}
                    className={`w-full text-left rounded-lg p-2 border transition cursor-pointer ${
                      isSel
                        ? 'bg-slate-900 border-amber-400/70'
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-200">{op.item}</span>
                      <span className="font-mono-tech font-bold text-white">
                        {op.wohKn.toFixed(1)} kN
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isSel ? '#fbbf24' : section.accentHex,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Torque Comparison Bar Chart (explicitly displays 0.0 values) */}
        {showTorque && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white">Surface Torque (N.m)</h4>
              <span className="text-[10.5px] font-mono-tech text-slate-400">Scale: 0 – {maxTorque.toLocaleString()} N.m</span>
            </div>
            <div className="space-y-2.5">
              {ops.map((op) => {
                const isZero = op.torqueNm === 0;
                const pct = isZero ? 0 : Math.min(100, (op.torqueNm / maxTorque) * 100);
                const isSel = selectedOpKey === op.key;
                return (
                  <button
                    key={op.key}
                    type="button"
                    onClick={() => onSelectOp(op.key)}
                    className={`w-full text-left rounded-lg p-2 border transition cursor-pointer ${
                      isSel
                        ? 'bg-slate-900 border-amber-400/70'
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <span className="font-semibold text-slate-200 truncate">
                        {op.item}
                        {op.torqueNote && (
                          <span className="text-[10px] font-normal text-amber-300 ml-1">
                            ({op.torqueNote})
                          </span>
                        )}
                      </span>
                      <span className={`font-mono-tech font-bold whitespace-nowrap ${isZero ? 'text-slate-400' : 'text-amber-300'}`}>
                        {op.torqueNm.toFixed(1)} N.m
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-800/90 overflow-hidden relative flex items-center">
                      {isZero ? (
                        <span className="h-2 w-1.5 rounded-full bg-slate-500 ml-0.5" title="0.0 N.m (zero preserved from source)" />
                      ) : (
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isSel ? '#f43f5e' : '#f59e0b',
                          }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Friction Factor Comparison Strip */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-white">Friction Factor Comparison (Casing Hole vs. Open Hole)</h4>
          <span className="text-[10.5px] text-slate-400">Source dimensionless coefficients</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-semibold">Casing-Hole Friction Factor</span>
              <span className="font-mono-tech font-extrabold text-sky-300">{ffCasing.toFixed(2)}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-500"
                style={{ width: `${(ffCasing / 0.4) * 100}%` }}
              />
            </div>
            <p className="text-[10.5px] text-slate-400">Steel-on-steel cased interval contact model</p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-semibold">Open-Hole Friction Factor</span>
              <span className="font-mono-tech font-extrabold text-amber-300">{ffOpen.toFixed(2)}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-500"
                style={{ width: `${(ffOpen / 0.4) * 100}%` }}
              />
            </div>
            <p className="text-[10.5px] text-slate-400">Exposed formation wall contact model (+20% vs. casing)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
