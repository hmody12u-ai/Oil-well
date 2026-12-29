import React, { useState } from 'react';
import { BookOpen, ClipboardList, Plus, Trash2 } from 'lucide-react';
import { TABLE_2_1_ROWS } from '../../data/bucs151hModule02Data';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type { OperationalDecisionRecord } from '../../types/module18';

export const FormationAndDecisionsTab: React.FC = () => {
  const { params, results, decisions, updateParam, addDecision, removeDecision } =
    useWellLifecycle();

  const [issue, setIssue] = useState('');
  const [decisionText, setDecisionText] = useState('');
  const [category, setCategory] =
    useState<OperationalDecisionRecord['category']>('Completion');
  const [stageCode, setStageCode] = useState('Part 18 · Eval');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim() || !decisionText.trim()) return;
    addDecision({
      id: `dec-user-${Date.now()}`,
      stageCode: stageCode.trim() || 'User Entry',
      dateLabel: new Date().toISOString().slice(0, 10),
      category,
      issue: issue.trim(),
      decision: decisionText.trim(),
      sourceRef: 'User-Entered Engineering Log',
      provenance: 'USER-ENTERED DATA',
    });
    setIssue('');
    setDecisionText('');
  };

  return (
    <div className="space-y-4">
      {/* Formation Evaluation & Petrophysics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <section className="xl:col-span-7 rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Formation Evaluation &amp; Reservoir Inputs (Mishrif MB21)</span>
            </h3>
            <span className="px-2 py-0.5 rounded border text-[9.5px] font-mono-tech bg-amber-500/15 text-amber-200 border-amber-500/35">
              USER-ENTERED / ILLUSTRATIVE
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Because actual BUCS-151H wireline/LWD petrophysical curves are not yet recorded in the pre-spud drilling program, adjust these parameters to test how interpreted pay quality changes OOIP, Joshi Productivity Index, and production forecast.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Horizontal Permeability (k_h)</span>
                <span className="font-mono-tech text-cyan-300">{params.permeabilityMd} mD</span>
              </div>
              <input
                type="range"
                min={2}
                max={250}
                step={1}
                value={params.permeabilityMd}
                onChange={(e) => updateParam('permeabilityMd', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Anisotropy Ratio (k_v / k_h)</span>
                <span className="font-mono-tech text-cyan-300">{params.kvKhRatio.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.0}
                step={0.05}
                value={params.kvKhRatio}
                onChange={(e) => updateParam('kvKhRatio', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Net Pay Thickness (h)</span>
                <span className="font-mono-tech text-amber-300">{params.netPayThicknessM} m</span>
              </div>
              <input
                type="range"
                min={4}
                max={55}
                step={1}
                value={params.netPayThicknessM}
                onChange={(e) => updateParam('netPayThicknessM', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Effective Porosity (φ)</span>
                <span className="font-mono-tech text-emerald-300">{(params.porosityFrac * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.32}
                step={0.005}
                value={params.porosityFrac}
                onChange={(e) => updateParam('porosityFrac', Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Water Saturation (S_w)</span>
                <span className="font-mono-tech text-sky-300">{(params.waterSaturationFrac * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.7}
                step={0.01}
                value={params.waterSaturationFrac}
                onChange={(e) => updateParam('waterSaturationFrac', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Formation Skin Factor (S)</span>
                <span className="font-mono-tech text-white">{params.skinFactor.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-3}
                max={12}
                step={0.5}
                value={params.skinFactor}
                onChange={(e) => updateParam('skinFactor', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] font-mono-tech">
            <div className="rounded-lg bg-slate-950 p-2.5">
              <div className="text-slate-400 font-sans text-[10px]">Local OOIP (Model)</div>
              <div className="text-amber-300 font-bold text-sm mt-0.5">{results.estimatedOoipMMstb} MMstb</div>
            </div>
            <div className="rounded-lg bg-slate-950 p-2.5">
              <div className="text-slate-400 font-sans text-[10px]">Joshi PI (J_H)</div>
              <div className="text-cyan-300 font-bold text-sm mt-0.5">{results.operatingPoint.productivityIndexStbdPsi}</div>
            </div>
            <div className="rounded-lg bg-slate-950 p-2.5">
              <div className="text-slate-400 font-sans text-[10px]">Est. Temp (MB21)</div>
              <div className="text-emerald-300 font-bold text-sm mt-0.5">{results.reservoirTempC} °C</div>
            </div>
            <div className="rounded-lg bg-slate-950 p-2.5">
              <div className="text-slate-400 font-sans text-[10px]">OWC Standoff</div>
              <div className="text-sky-300 font-bold text-sm mt-0.5">{results.owcStandoffM} m</div>
            </div>
          </div>
        </section>

        {/* Verified BU-1 PVT Reference Table */}
        <section className="xl:col-span-5 rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Verified BU-1 PVT Source Data</h3>
            <span className="px-2 py-0.5 rounded border text-[9.5px] font-mono-tech bg-cyan-500/15 text-cyan-200 border-cyan-500/35">
              SOURCE TABLE 2-1
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-left font-mono-tech text-[10px]">
                  <th className="py-1.5 pr-2">Parameter</th>
                  <th className="py-1.5 px-2">Value</th>
                  <th className="py-1.5">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {TABLE_2_1_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td className="py-1.5 pr-2 text-slate-200">{row.parameter}</td>
                    <td className="py-1.5 px-2 font-mono-tech font-bold text-cyan-300 tabular-nums">
                      {row.valueDisplay}
                    </td>
                    <td className="py-1.5 font-mono-tech text-slate-400">{row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Operational Problems & Engineering Decisions Log */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-400" />
            <span>Operational Problems &amp; Engineering Decisions Log</span>
          </h3>
          <span className="font-mono-tech text-[11px] text-slate-400">
            {decisions.length} records (included in Final Report)
          </span>
        </div>

        {/* Add decision form */}
        <form onSubmit={handleAdd} className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as OperationalDecisionRecord['category'])}
            className="md:col-span-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200"
          >
            <option>Geology / Loss</option>
            <option>Well Control</option>
            <option>Schedule Audit</option>
            <option>HSE / H₂S</option>
            <option>Completion</option>
            <option>Production</option>
          </select>
          <input
            type="text"
            placeholder="Stage (e.g., 12-1/4 Hole)"
            value={stageCode}
            onChange={(e) => setStageCode(e.target.value)}
            className="md:col-span-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200"
          />
          <input
            type="text"
            placeholder="Observed / anticipated issue..."
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            className="md:col-span-3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200"
          />
          <input
            type="text"
            placeholder="Engineering decision / mitigation..."
            value={decisionText}
            onChange={(e) => setDecisionText(e.target.value)}
            className="md:col-span-3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200"
          />
          <button
            type="submit"
            className="md:col-span-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-semibold px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>
        </form>

        {/* Records list */}
        <div className="divide-y divide-slate-800/70">
          {decisions.map((d) => (
            <div key={d.id} className="py-3 flex items-start justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-tech">
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    {d.category}
                  </span>
                  <span className="text-slate-400">{d.stageCode}</span>
                  <span className="text-amber-300">{d.provenance}</span>
                </div>
                <div className="font-semibold text-white">{d.issue}</div>
                <div className="text-slate-300 leading-relaxed">{d.decision}</div>
                <div className="text-[10px] text-slate-500 font-mono-tech">Source: {d.sourceRef}</div>
              </div>
              {d.provenance === 'USER-ENTERED DATA' && (
                <button
                  type="button"
                  onClick={() => removeDecision(d.id)}
                  className="p-1.5 rounded-lg border border-slate-700 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 cursor-pointer shrink-0"
                  aria-label="Remove entry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
