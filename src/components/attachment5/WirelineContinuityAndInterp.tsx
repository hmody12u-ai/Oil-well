import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Database,
  Layers,
  Link2,
} from 'lucide-react';
import { ATT2_PROFILES } from '../../data/bucs151hAttachment2Data';
import { ATT3_JOBS } from '../../data/bucs151hAttachment3Data';
import { BUCS151H_SURFACE_DATUM, findFormationByMd } from '../../data/bucs151hWellModelData';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type {
  Att5CalibrationRecord,
  Att5LogPoint,
  Att5SimInputs,
  Att5TabId,
  Att5ToolInventoryItem,
  Att5UnitSubsystemStatus,
} from '../../types/attachment5';

export interface InheritedStageSnapshot {
  mudProfileLabel: string;
  mudWeightSg: string;
  mudPv: string;
  mudYp: string;
  cementJobLabel: string;
  cementDensitySg: string;
  mudLogScenario: string;
  mudLogCheckedCount: number;
  mudLogTotalGas: string;
  hasAtt2Saved: boolean;
  hasAtt3Saved: boolean;
  hasAtt4Saved: boolean;
}

export function readInheritedBucs151hSnapshots(): InheritedStageSnapshot {
  let mudProfileLabel = ATT2_PROFILES['850-2826-4203']?.title ?? '8-1/2" Section';
  let mudWeightSg = '—';
  let mudPv = '—';
  let mudYp = '—';
  let hasAtt2Saved = false;

  try {
    const raw2 = window.localStorage.getItem('bucs151h_attachment2_fluid_v1');
    if (raw2) {
      const p2 = JSON.parse(raw2);
      const pid = p2?.activeProfileId as keyof typeof ATT2_PROFILES | undefined;
      if (pid && ATT2_PROFILES[pid]) {
        hasAtt2Saved = true;
        mudProfileLabel = ATT2_PROFILES[pid].title;
        const vals = p2?.inputsByProfile?.[pid] ?? {};
        mudWeightSg = vals.mw ? `${vals.mw} g/cm³` : '—';
        mudPv = vals.pv ? `${vals.pv} cP` : '—';
        mudYp = vals.yp ? `${vals.yp} Pa` : '—';
      }
    }
  } catch {
    // Safe fallback
  }

  let cementJobLabel = ATT3_JOBS['9-5-8-s1']?.title ?? '9-5/8" Casing';
  let cementDensitySg = '—';
  let hasAtt3Saved = false;
  try {
    const raw3 = window.localStorage.getItem('bucs151h_attachment3_cement_v1');
    if (raw3) {
      const p3 = JSON.parse(raw3);
      const jid = p3?.activeJobId as keyof typeof ATT3_JOBS | undefined;
      if (jid && ATT3_JOBS[jid]) {
        hasAtt3Saved = true;
        cementJobLabel = ATT3_JOBS[jid].title;
        const dens = p3?.paramsByJob?.[jid]?.leadDensityGcm3 ?? p3?.paramsByJob?.[jid]?.tailDensityGcm3;
        cementDensitySg = dens ? `${dens} g/cm³` : ATT3_JOBS[jid].sourceLeadDensNote;
      }
    }
  } catch {
    // Safe fallback
  }

  let mudLogScenario = 'normal';
  let mudLogCheckedCount = 0;
  let mudLogTotalGas = '—';
  let hasAtt4Saved = false;
  try {
    const raw4 = window.localStorage.getItem('bucs151h_attachment4_mudlog_v1');
    if (raw4) {
      const p4 = JSON.parse(raw4);
      hasAtt4Saved = true;
      if (typeof p4?.scenario === 'string') mudLogScenario = p4.scenario;
      if (Array.isArray(p4?.checkedIds)) mudLogCheckedCount = p4.checkedIds.length;
      if (p4?.inputs?.totalGasPct !== undefined && p4?.inputs?.totalGasPct !== '') {
        mudLogTotalGas = `${p4.inputs.totalGasPct}%`;
      }
    }
  } catch {
    // Safe fallback
  }

  return {
    mudProfileLabel,
    mudWeightSg,
    mudPv,
    mudYp,
    cementJobLabel,
    cementDensitySg,
    mudLogScenario,
    mudLogCheckedCount,
    mudLogTotalGas,
    hasAtt2Saved,
    hasAtt3Saved,
    hasAtt4Saved,
  };
}

interface StageGateItem {
  num: number;
  label: string;
  tab: Att5TabId;
  done: boolean;
  requirement: string;
}

export const OperationalStageGateBar: React.FC<{
  unitStatus: Att5UnitSubsystemStatus;
  tools: Att5ToolInventoryItem[];
  calibrations: Att5CalibrationRecord[];
  logDataset: Att5LogPoint[];
  inputs: Att5SimInputs;
  checkedIds: string[];
  activeTab: Att5TabId;
  strictMode: boolean;
  onToggleStrict: () => void;
  onSelectTab: (tab: Att5TabId) => void;
}> = ({
  unitStatus,
  tools,
  calibrations,
  logDataset,
  inputs,
  checkedIds,
  activeTab,
  strictMode,
  onToggleStrict,
  onSelectTab,
}) => {
  const prepDone =
    unitStatus.dcBatteryOn &&
    unitStatus.surfacePanelOn &&
    unitStatus.acquisitionOsOn &&
    tools.some((t) => t.markedReady);
  const calDone = calibrations.length > 0;
  const rigUpDone = checkedIds.some((id) => id.startsWith('ru-')) || inputs.sourceLoaded;
  const logDone = logDataset.length > 0;
  const qcDone = inputs.dataSelfCheckDone;
  const reportDone = inputs.dataSelfCheckDone && inputs.interpreterConfirmed;

  const stages: StageGateItem[] = [
    { num: 1, label: 'Prep & Unit', tab: 'prep', done: prepDone, requirement: 'Power DC + panels + OS & mark ≥1 tool ready' },
    { num: 2, label: 'Calibrations', tab: 'calibration', done: calDone, requirement: 'Add ≥1 valid calibration record' },
    { num: 3, label: 'Rig-Up & Tools', tab: 'assembly', done: rigUpDone, requirement: 'Complete a rig-up item or verify tool string' },
    { num: 4, label: 'Deploy & Log', tab: 'simulator', done: logDone, requirement: 'Acquire / import or load log curves' },
    { num: 5, label: 'Interp. & QC', tab: 'interpretation', done: qcDone, requirement: 'Complete data self-check' },
    { num: 6, label: 'Final Report', tab: 'report', done: reportDone, requirement: 'Interpreter sign-off' },
  ];

  const firstIncompleteIdx = stages.findIndex((s) => !s.done);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-bold text-white flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Sequential Operation Gate (BUCS-151H Appendix V Continuity)</span>
        </div>
        <label className="flex items-center gap-1.5 text-[10.5px] text-slate-300 cursor-pointer">
          <input type="checkbox" checked={strictMode} onChange={onToggleStrict} className="accent-cyan-400" />
          <span>Enforce Stage Order</span>
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-1.5">
        {stages.map((st, idx) => {
          const locked = strictMode && firstIncompleteIdx !== -1 && idx > firstIncompleteIdx;
          const active = activeTab === st.tab;
          return (
            <button
              key={st.num}
              type="button"
              disabled={locked}
              title={st.requirement}
              onClick={() => onSelectTab(st.tab)}
              className={`px-2.5 py-2 rounded-lg border text-left text-[10.5px] transition flex items-start gap-1.5 ${
                locked
                  ? 'opacity-45 bg-slate-950 border-slate-800 cursor-not-allowed text-slate-500'
                  : active
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 cursor-pointer'
                    : st.done
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 cursor-pointer hover:bg-emerald-950/50'
                      : 'bg-slate-950 border-slate-800 text-slate-300 cursor-pointer hover:bg-slate-800'
              }`}
            >
              {st.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="font-semibold truncate">
                  {st.num}. {st.label}
                </div>
                <div className="text-[9.2px] opacity-75 truncate">{st.done ? 'Complete' : locked ? 'Locked' : 'Pending'}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const WellContinuityStrip: React.FC<{
  onGoToAttachment6?: (cat?: string) => void;
  onGoToAttachment7?: () => void;
}> = ({ onGoToAttachment6, onGoToAttachment7 }) => {
  const { params, decisions } = useWellLifecycle();
  const snap = useMemo(() => readInheritedBucs151hSnapshots(), []);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-white flex items-center gap-1.5">
          <Database className="w-4 h-4 text-cyan-400" />
          <span>Integrated BUCS-151H Well Lifecycle Continuity (Live Inherited State)</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
          {onGoToAttachment6 && (
            <button
              type="button"
              onClick={() => onGoToAttachment6('Overshot / Slip Socket')}
              className="px-2 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 cursor-pointer flex items-center gap-1"
            >
              <span>Att. VI Fishing Tools</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
          {onGoToAttachment7 && (
            <button
              type="button"
              onClick={onGoToAttachment7}
              className="px-2 py-1 rounded bg-rose-500/15 border border-rose-500/40 text-rose-200 hover:bg-rose-500/25 cursor-pointer flex items-center gap-1"
            >
              <span>Att. VII Stuck-Wireline</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 text-[11px]">
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[10px] font-mono-tech text-cyan-400">CENTRAL WELL DB (BUCS-151H)</div>
          <div className="text-white font-semibold mt-0.5">
            TD {BUCS151H_SURFACE_DATUM.plannedTdMdM} m MD · {BUCS151H_SURFACE_DATUM.plannedTdTvdM} m TVD
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            RTKB {BUCS151H_SURFACE_DATUM.rtkbElevationM} m · GL {BUCS151H_SURFACE_DATUM.glElevationM} m · {decisions.length} decisions · Res. P {params.currentPressurePsig} psig
          </div>
        </div>

        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[10px] font-mono-tech text-emerald-400">
            ATT. II · DRILLING FLUIDS {snap.hasAtt2Saved ? '(SAVED)' : '(PROGRAM)'}
          </div>
          <div className="text-white font-semibold mt-0.5 truncate">{snap.mudProfileLabel}</div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-mono-tech">
            MW: {snap.mudWeightSg} · PV: {snap.mudPv} · YP: {snap.mudYp}
          </div>
        </div>

        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[10px] font-mono-tech text-sky-400">
            ATT. III · CEMENTING {snap.hasAtt3Saved ? '(SAVED)' : '(PROGRAM)'}
          </div>
          <div className="text-white font-semibold mt-0.5 truncate">{snap.cementJobLabel}</div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-mono-tech">
            Slurry: {snap.cementDensitySg} · Check CBL/VDL &amp; CBMT
          </div>
        </div>

        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[10px] font-mono-tech text-amber-400">
            ATT. IV · MUD LOGGING {snap.hasAtt4Saved ? '(SAVED)' : '(STANDBY)'}
          </div>
          <div className="text-white font-semibold mt-0.5">Scenario: {snap.mudLogScenario}</div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-mono-tech">
            Total Gas: {snap.mudLogTotalGas} · Checks: {snap.mudLogCheckedCount}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PetrophysicalInterpretationPanel: React.FC<{
  dataset: Att5LogPoint[];
  depthShiftM: number;
  onChangeDepthShift: (val: number) => void;
  holeDiameterIn: number;
  onGoToLogs: () => void;
}> = ({ dataset, depthShiftM, onChangeDepthShift, holeDiameterIn, onGoToLogs }) => {
  // Editable standard industry petrophysical parameters (SLB / Baker Hughes textbook defaults)
  const [rhoMatrix, setRhoMatrix] = useState(2.71); // Limestone g/cm3
  const [rhoFluid, setRhoFluid] = useState(1.0); // Fresh mud filtrate g/cm3
  const [dtMatrix, setDtMatrix] = useState(47.5); // Limestone us/ft
  const [dtFluid, setDtFluid] = useState(189); // Water us/ft
  const [grClean, setGrClean] = useState(18);
  const [grShale, setGrShale] = useState(115);
  const [rwOhmM, setRwOhmM] = useState(0.04); // Saline formation water reference input
  const [rtInputOhmM, setRtInputOhmM] = useState(12); // User-entered Rt for Archie Sw test
  const [archieA, setArchieA] = useState(1.0);
  const [archieM, setArchieM] = useState(2.0);
  const [archieN, setArchieN] = useState(2.0);

  const snap = useMemo(() => readInheritedBucs151hSnapshots(), []);

  const formationSummary = useMemo(() => {
    const mainPts = dataset.filter((d) => d.pass === 'main');
    const byFm = new Map<string, Att5LogPoint[]>();
    for (const pt of mainPts) {
      const shiftedMd = pt.mdM + depthShiftM;
      const fm = findFormationByMd(shiftedMd);
      const list = byFm.get(fm.name) ?? [];
      list.push(pt);
      byFm.set(fm.name, list);
    }

    return Array.from(byFm.entries()).map(([name, pts]) => {
      const avg = (arr: (number | null)[]) => {
        const valid = arr.filter((v): v is number => v !== null && Number.isFinite(v));
        return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
      };
      const gr = avg(pts.map((p) => p.grApi));
      const den = avg(pts.map((p) => p.densityGcm3));
      const nphi = avg(pts.map((p) => p.neutronPu));
      const dt = avg(pts.map((p) => p.sonicDtUsFt));
      const cal = avg(pts.map((p) => p.caliperIn));

      const vsh = gr !== null ? Math.max(0, Math.min(1, (gr - grClean) / Math.max(1, grShale - grClean))) : null;
      const phiD = den !== null ? Math.max(0, Math.min(0.45, (rhoMatrix - den) / Math.max(0.1, rhoMatrix - rhoFluid))) : null;
      const phiS = dt !== null ? Math.max(0, Math.min(0.45, (dt - dtMatrix) / Math.max(10, dtFluid - dtMatrix))) : null;
      const phiNd =
        phiD !== null && nphi !== null
          ? Math.sqrt((phiD * phiD + nphi * nphi) / 2)
          : phiD ?? nphi ?? phiS;

      const sw =
        phiNd !== null && phiNd > 0.01 && rtInputOhmM > 0
          ? Math.min(1, Math.pow((archieA * rwOhmM) / (Math.pow(phiNd, archieM) * rtInputOhmM), 1 / Math.max(0.5, archieN)))
          : null;

      const washout = cal !== null && cal > holeDiameterIn + 0.5;
      const hasDemo = pts.some((p) => p.origin === 'DEMO');

      let lithNote = 'Insufficient data';
      if (vsh !== null) {
        lithNote = vsh < 0.25 ? 'Clean Carbonate / Reservoir' : vsh < 0.55 ? 'Argillaceous / Mixed' : 'Shaly / Seal';
      }

      return {
        name,
        count: pts.length,
        hasDemo,
        gr,
        den,
        nphi,
        dt,
        cal,
        vsh,
        phiD,
        phiS,
        phiNd,
        sw,
        washout,
        lithNote,
      };
    });
  }, [dataset, depthShiftM, grClean, grShale, rhoMatrix, rhoFluid, dtMatrix, dtFluid, rwOhmM, rtInputOhmM, archieA, archieM, archieN, holeDiameterIn]);

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-400" />
              <span>Petrophysical Evaluation, Depth Correlation &amp; Mud-Log Comparison</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Standard SLB / Baker Hughes / Halliburton / Weatherford educational equations using active log points and editable matrix/Archie parameters.
            </p>
          </div>
          {dataset.length === 0 && (
            <button
              type="button"
              onClick={onGoToLogs}
              className="px-3 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 text-xs font-semibold text-cyan-200 cursor-pointer"
            >
              Load / Import Log Curves
            </button>
          )}
        </div>

        {/* Editable Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-2.5 text-[11px]">
          <label className="space-y-1">
            <span className="text-slate-400">Depth Shift ΔMD (m)</span>
            <input type="number" step={0.5} value={depthShiftM} onChange={(e) => onChangeDepthShift(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">ρ_ma (g/cm³)</span>
            <select value={rhoMatrix} onChange={(e) => setRhoMatrix(Number(e.target.value))} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech">
              <option value={2.71}>2.71 (Limestone)</option>
              <option value={2.87}>2.87 (Dolomite)</option>
              <option value={2.65}>2.65 (Sandstone)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">ρ_fl (g/cm³)</span>
            <input type="number" step={0.01} min={0.7} max={1.3} value={rhoFluid} onChange={(e) => setRhoFluid(Number(e.target.value) || 1.0)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Δt_ma / Δt_fl (μs/ft)</span>
            <div className="flex gap-1">
              <input type="number" step={0.5} value={dtMatrix} onChange={(e) => setDtMatrix(Number(e.target.value) || 47.5)} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              <input type="number" step={1} value={dtFluid} onChange={(e) => setDtFluid(Number(e.target.value) || 189)} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
            </div>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">GR Clean / Shale (API)</span>
            <div className="flex gap-1">
              <input type="number" value={grClean} onChange={(e) => setGrClean(Number(e.target.value) || 0)} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              <input type="number" value={grShale} onChange={(e) => setGrShale(Number(e.target.value) || 100)} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
            </div>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Archie Rw / Rt (Ω·m)</span>
            <div className="flex gap-1">
              <input type="number" step={0.01} min={0.005} value={rwOhmM} onChange={(e) => setRwOhmM(Math.max(0.005, Number(e.target.value) || 0.04))} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
              <input type="number" step={0.5} min={0.1} value={rtInputOhmM} onChange={(e) => setRtInputOhmM(Math.max(0.1, Number(e.target.value) || 12))} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[10.5px] text-slate-400 font-mono-tech pt-1">
          <span>Archie Constants:</span>
          <label className="flex items-center gap-1">a=<input type="number" step={0.1} value={archieA} onChange={(e) => setArchieA(Number(e.target.value) || 1)} className="w-12 px-1 py-0.5 bg-slate-950 border border-slate-700 rounded text-white" /></label>
          <label className="flex items-center gap-1">m=<input type="number" step={0.1} value={archieM} onChange={(e) => setArchieM(Number(e.target.value) || 2)} className="w-12 px-1 py-0.5 bg-slate-950 border border-slate-700 rounded text-white" /></label>
          <label className="flex items-center gap-1">n=<input type="number" step={0.1} value={archieN} onChange={(e) => setArchieN(Number(e.target.value) || 2)} className="w-12 px-1 py-0.5 bg-slate-950 border border-slate-700 rounded text-white" /></label>
          <span className="text-amber-300">Note: Rt &amp; SP are user-entered inputs (not fabricated BUCS-151H field logs).</span>
        </div>
      </div>

      {/* Formation-by-Formation Correlation Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-amber-400" />
            Formation Interpretation &amp; Att. IV Mud-Log Correlation ({formationSummary.length} intervals)
          </span>
          <span className="text-[10.5px] font-mono-tech text-slate-400">
            Att. IV Scenario: {snap.mudLogScenario} · Total Gas: {snap.mudLogTotalGas}
          </span>
        </div>

        {formationSummary.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No main-pass curve rows loaded yet. Open <strong className="text-cyan-300">Logs &amp; Curves</strong> to enter measurements, import CSV, or load clearly-labeled DEMO curves.
          </div>
        ) : (
          <table className="w-full text-xs text-left min-w-[760px]">
            <thead className="bg-slate-950 text-slate-400 font-mono-tech text-[10.5px]">
              <tr>
                <th className="px-3 py-2">Formation</th>
                <th className="px-3 py-2">Pts</th>
                <th className="px-3 py-2">Vsh (%)</th>
                <th className="px-3 py-2">φ_D (%)</th>
                <th className="px-3 py-2">φ_S (%)</th>
                <th className="px-3 py-2">φ_ND (%)</th>
                <th className="px-3 py-2">Sw Est. (%)</th>
                <th className="px-3 py-2">CAL / QC</th>
                <th className="px-3 py-2">Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {formationSummary.map((row) => (
                <tr key={row.name} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-semibold text-white">
                    {row.name}
                    {row.hasDemo && <span className="ml-1.5 text-[9px] font-mono-tech text-amber-300">[DEMO]</span>}
                  </td>
                  <td className="px-3 py-2 font-mono-tech text-slate-400">{row.count}</td>
                  <td className="px-3 py-2 font-mono-tech text-emerald-300">{row.vsh !== null ? (row.vsh * 100).toFixed(1) : '—'}</td>
                  <td className="px-3 py-2 font-mono-tech text-amber-300">{row.phiD !== null ? (row.phiD * 100).toFixed(1) : '—'}</td>
                  <td className="px-3 py-2 font-mono-tech text-violet-300">{row.phiS !== null ? (row.phiS * 100).toFixed(1) : '—'}</td>
                  <td className="px-3 py-2 font-mono-tech text-cyan-300 font-bold">{row.phiNd !== null ? (row.phiNd * 100).toFixed(1) : '—'}</td>
                  <td className="px-3 py-2 font-mono-tech text-sky-200">{row.sw !== null ? (row.sw * 100).toFixed(1) : '—'}</td>
                  <td className="px-3 py-2 font-mono-tech">
                    {row.washout ? (
                      <span className="text-rose-300 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Washout</span>
                    ) : (
                      <span className="text-emerald-400">In-Gauge</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-slate-200">{row.lithNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Recognized Technical References */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-[11px]">
        <div className="text-xs font-bold text-white flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span>Technical Sources &amp; Industry References (Provenance Separation)</span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-300 list-disc list-inside">
          <li><strong>Primary Well Source:</strong> (BHDC-36) BUCS-151H Well Drilling Program — Attachment V (printed pp. 168–174) &amp; Table 12-2 (p. 33).</li>
          <li><strong>SLB (Schlumberger):</strong> <em>Log Interpretation Principles/Applications</em> — GR shale volume, density/sonic porosity, and Archie saturation equations.</li>
          <li><strong>Baker Hughes:</strong> <em>Introduction to Wireline Log Analysis</em> — Repeat-section QC, depth correlation (CCL/GR tie-in), and wellbore washout effects.</li>
          <li><strong>Halliburton &amp; Weatherford:</strong> Openhole Wireline Logging &amp; Conveyance handbooks — operational tension monitoring and caliper pad integrity principles.</li>
        </ul>
      </div>
    </div>
  );
};
