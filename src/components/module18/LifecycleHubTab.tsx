import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Layers,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';

interface StageDef {
  code: string;
  title: string;
  moduleLabel: string;
  targetModule?: string;
  tabJump?: 'completion' | 'production' | 'evaluation' | 'report';
  status: string;
  keyMetric: string;
}

interface LifecycleHubTabProps {
  onJumpToModule: (moduleId: string) => void;
  onJumpToTab: (tab: 'completion' | 'production' | 'evaluation' | 'report') => void;
}

export const LifecycleHubTab: React.FC<LifecycleHubTabProps> = ({
  onJumpToModule,
  onJumpToTab,
}) => {
  const { params, results, updateParam, resetSharedDb } = useWellLifecycle();

  const stages: StageDef[] = [
    { code: 'A', title: 'Pre-Spud & Well Planning', moduleLabel: 'Mod 01 · Part 15', targetModule: 'module01', status: 'Source Bound', keyMetric: '86 d source / 87 d calc (2,088 h)' },
    { code: 'B', title: 'Geological & Well Design', moduleLabel: 'Mod 02–03', targetModule: 'module02', status: 'Source Bound', keyMetric: '21 predicted tops · MB21 target' },
    { code: 'C', title: 'Drilling Rig & Operations', moduleLabel: 'Mod 08 · Part 14', targetModule: 'module14', status: 'Source Bound', keyMetric: 'Rig 70DB (BHDC-36) · TD 4,563.87 m' },
    { code: 'D', title: 'Directional & Horizontal', moduleLabel: 'Mod 04 · Part 14', targetModule: 'module04', status: 'Source Bound', keyMetric: `KOP 3,350 m · Lat. ${params.lateralLengthM.toFixed(1)} m` },
    { code: 'E', title: 'BHA & Drill String Ops', moduleLabel: 'Mod 06–07', targetModule: 'module07', status: 'Source Bound', keyMetric: 'Bit plans & directional BHAs' },
    { code: 'F', title: 'Drilling Fluid & Hydraulics', moduleLabel: 'Mod 05 · 09 · 10', targetModule: 'module10', status: 'Coupled Live', keyMetric: `MW ${params.activeMudWeightGcm3.toFixed(2)} g/cm³ → ${results.mudHydrostaticPsig} psig` },
    { code: 'G', title: 'Casing & Cementing Ops', moduleLabel: 'Mod 11 · Part 14', targetModule: 'module11', status: 'Coupled Live', keyMetric: `7" Cem. ${results.annularCementCheckM3} m³ (+${params.cementExcessPct}%)` },
    { code: 'H', title: 'Logging & Formation Eval.', moduleLabel: 'Mod 12 · Eval Tab', tabJump: 'evaluation', status: 'Editable Eval', keyMetric: `φ ${(params.porosityFrac * 100).toFixed(0)}% · k ${params.permeabilityMd} mD (Illus.)` },
    { code: 'I', title: 'Downhole & Troubleshooting', moduleLabel: 'Mod 14–15 · Log', tabJump: 'evaluation', status: 'Decision Log', keyMetric: 'MB1 / MB3 / MB4 & Row 2 audit' },
    { code: 'J', title: 'Well Control & HSE', moduleLabel: 'Part 16 · Part 17', targetModule: 'module17', status: 'Source Bound', keyMetric: 'BOP 14 / 35 / 70 MPa · H₂S 0.6–2.5%' },
    { code: 'K', title: 'Completion & Prep', moduleLabel: 'Part 18 · Comp.', tabJump: 'completion', status: 'Interactive 2D', keyMetric: `${params.completionType} · ${params.tubingOdIn}" OD` },
    { code: 'L', title: 'First-Oil Production Sim', moduleLabel: 'Part 18 · Prod.', tabJump: 'production', status: 'Model Live', keyMetric: `${results.operatingPoint.qOilStbd.toLocaleString()} STB/d (Model)` },
    { code: 'M', title: 'Final Engineering Report', moduleLabel: 'Part 18 · Report', tabJump: 'report', status: 'Export Ready', keyMetric: '12-section JSON / HTML / MD' },
  ];

  return (
    <div className="space-y-4">
      {/* Shared DB Overview Banner */}
      <div className="rounded-xl border border-cyan-500/35 bg-slate-900/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Database className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              BUCS-151H Shared Well Lifecycle Database (Stages A–M)
            </h3>
            <p className="text-[11px] text-slate-300 mt-0.5">
              One reactive source of truth connecting geometry, mud weight, cementing, formation evaluation, completion hardware, production nodal analysis, and the final engineering report.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetSharedDb}
          className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs text-slate-300 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Source Defaults</span>
        </button>
      </div>

      {/* Interactive A–M Lifecycle Pipeline Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {stages.map((st) => (
          <button
            key={st.code}
            type="button"
            onClick={() => {
              if (st.tabJump) onJumpToTab(st.tabJump);
              else if (st.targetModule) onJumpToModule(st.targetModule);
            }}
            className="text-left rounded-xl border border-slate-800 hover:border-cyan-400/55 bg-slate-900/85 p-3.5 transition cursor-pointer flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/35 font-bold">
                  STAGE {st.code}
                </span>
                <span className="text-slate-400">{st.status}</span>
              </div>
              <div className="text-xs font-bold text-white mt-2">{st.title}</div>
              <div className="text-[11px] font-mono-tech text-amber-200 mt-1">{st.keyMetric}</div>
            </div>
            <div className="flex items-center justify-between text-[10.5px] text-cyan-300 pt-1 border-t border-slate-800/70">
              <span>{st.moduleLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        ))}
      </section>

      {/* Coupled Engineering Controls — Immediate Propagation Demo */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/85 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Live Coupled Engineering Inputs (Changes Cascade Across Modules)</span>
          </h3>
          <span className="text-[10.5px] font-mono-tech text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Synchronized with Completion, Production &amp; Final Report</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 text-xs">
          {/* 1. Formation & TD Coupling */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
            <div className="font-bold text-cyan-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>1. Formation &amp; Trajectory Depth</span>
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">TD TVD (m RTKB)</span>
                <span className="font-mono-tech text-white">{params.tdTvdM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={3810}
                max={3910}
                step={0.5}
                value={params.tdTvdM}
                onChange={(e) => updateParam('tdTvdM', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Horizontal Lateral Length</span>
                <span className="font-mono-tech text-white">{params.lateralLengthM.toFixed(0)} m</span>
              </div>
              <input
                type="range"
                min={150}
                max={850}
                step={10}
                value={params.lateralLengthM}
                onChange={(e) => updateParam('lateralLengthM', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <div className="text-[10.5px] font-mono-tech text-slate-400 pt-1">
              → Subsea TD: <span className="text-cyan-200">{results.tdTvdssM} m TVDSS</span> · OWC Standoff:{' '}
              <span className={results.owcStandoffM < 15 ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                {results.owcStandoffM.toFixed(1)} m
              </span>
            </div>
          </div>

          {/* 2. Hole, Casing & Cementing Coupling */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
            <div className="font-bold text-emerald-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>2. Hole Diameter &amp; Cement Excess</span>
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Final Hole Diameter</span>
                <span className="font-mono-tech text-white">{params.finalHoleDiameterIn.toFixed(2)}"</span>
              </div>
              <input
                type="range"
                min={5.5}
                max={6.5}
                step={0.125}
                value={params.finalHoleDiameterIn}
                onChange={(e) => updateParam('finalHoleDiameterIn', Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">7" Liner Cement Excess</span>
                <span className="font-mono-tech text-white">{params.cementExcessPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={params.cementExcessPct}
                onChange={(e) => updateParam('cementExcessPct', Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <div className="text-[10.5px] font-mono-tech text-slate-400 pt-1">
              → Open-Hole Vol: <span className="text-cyan-200">{results.openHoleVolM3} m³</span> · Cement Est:{' '}
              <span className="text-emerald-300">{results.annularCementCheckM3} m³</span>
            </div>
          </div>

          {/* 3. Drilling Fluid & Pressure Integrity Coupling */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>3. Mud Weight &amp; Pressure Balance</span>
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Active Mud Weight (6" Hole)</span>
                <span className="font-mono-tech text-white">{params.activeMudWeightGcm3.toFixed(2)} g/cm³</span>
              </div>
              <input
                type="range"
                min={0.9}
                max={1.55}
                step={0.01}
                value={params.activeMudWeightGcm3}
                onChange={(e) => updateParam('activeMudWeightGcm3', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Current Reservoir Pressure</span>
                <span className="font-mono-tech text-white">{params.currentPressurePsig} psig</span>
              </div>
              <input
                type="range"
                min={3200}
                max={6400}
                step={20}
                value={params.currentPressurePsig}
                onChange={(e) => updateParam('currentPressurePsig', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <div className="text-[10.5px] font-mono-tech text-slate-400 pt-1">
              → P_h: <span className="text-cyan-200">{results.mudHydrostaticPsig} psig</span> · ΔP:{' '}
              <span className={results.overbalancePsig < 0 ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                {results.overbalancePsig >= 0 ? '+' : ''}
                {results.overbalancePsig} psig
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
