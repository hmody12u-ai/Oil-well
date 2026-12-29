import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  Download,
  Flame,
  Microscope,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  ATT4_DEFAULT_INPUTS,
  ATT4_DIAGNOSTIC_RULES,
  ATT4_OPS_CHECKLIST,
  ATT4_SCENARIO_ORDER,
  ATTACHMENT4_META,
} from '../../data/bucs151hAttachment4Data';
import {
  applyScenarioPreset,
  evaluateMudLoggingSnapshot,
  runAttachment4Validation,
} from '../../engine/mudLoggingEngine';
import type {
  Att4ManualInputs,
  Att4ScenarioId,
  Att4TabId,
} from '../../types/attachment4';
import type { ReviewRecord } from '../../types/module01';
import {
  DaqHistoryPoint,
  EngineeringAndFluidMonitor,
  OperationalModulesPanel,
} from './DaqTracksAndPressurePanel';
import {
  CuttingsSampleLab,
  GasLoggingPanel,
} from './GasChromatographAndCuttings';
import { MudLoggingUnit2D } from './MudLoggingUnit2D';

const STORAGE_KEY = 'bucs151h_attachment4_mudlog_v1';

interface PersistedAtt4State {
  scenario: Att4ScenarioId;
  inputs: Att4ManualInputs;
  checkedIds: string[];
}

function loadAtt4State(): PersistedAtt4State {
  const defaults: PersistedAtt4State = {
    scenario: 'normal',
    inputs: { ...ATT4_DEFAULT_INPUTS },
    checkedIds: [],
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedAtt4State>;
    return {
      scenario:
        parsed.scenario && parsed.scenario in ATT4_DIAGNOSTIC_RULES
          ? parsed.scenario
          : defaults.scenario,
      inputs: parsed.inputs ? { ...ATT4_DEFAULT_INPUTS, ...parsed.inputs } : defaults.inputs,
      checkedIds: Array.isArray(parsed.checkedIds)
        ? parsed.checkedIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return defaults;
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface Attachment4ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment3: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const TABS: {
  id: Att4TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'unit', label: '2D Unit & Sensors', icon: Radio },
  { id: 'engineering', label: 'Engineering & DAQ', icon: Activity },
  { id: 'gas', label: 'Gas & Chromatograph', icon: Flame },
  { id: 'cuttings', label: 'Cuttings & Lag Time', icon: Microscope },
  { id: 'pressure', label: 'Pressure & Kick', icon: TrendingUp },
  { id: 'operations', label: 'Ops & Reports', icon: ClipboardCheck },
];

export const Attachment4View: React.FC<Attachment4ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment3,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const [persisted, setPersisted] = useState<PersistedAtt4State>(() => loadAtt4State());
  const [activeTab, setActiveTab] = useState<Att4TabId>('unit');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [tickSec, setTickSec] = useState<number>(0);

  const snap = useMemo(
    () => evaluateMudLoggingSnapshot(persisted.inputs, persisted.scenario, tickSec),
    [persisted.inputs, persisted.scenario, tickSec]
  );

  const [history, setHistory] = useState<DaqHistoryPoint[]>(() => [
    { tickSec: 0, depthMdM: snap.depthMdM, snap },
  ]);

  const validationChecks = useMemo(() => runAttachment4Validation(), []);
  const passedChecks = validationChecks.filter((c) => c.passed).length;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Safe fallback
    }
  }, [persisted]);

  // Append rolling history points whenever snapshot parameters or tick advance
  useEffect(() => {
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.tickSec === tickSec && last.depthMdM === snap.depthMdM && last.snap.totalGasPct === snap.totalGasPct && last.snap.sppMpa === snap.sppMpa && last.snap.pvtDeltaM3 === snap.pvtDeltaM3) {
        return prev;
      }
      const next = [...prev, { tickSec, depthMdM: snap.depthMdM, snap }];
      return next.length > 60 ? next.slice(next.length - 60) : next;
    });
  }, [tickSec, snap]);

  // Real-time RequestAnimationFrame DAQ tick loop
  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let lastCommit = 0;

    const loop = (ts: number) => {
      if (!lastCommit) lastCommit = ts;
      if (!document.hidden && ts - lastCommit >= 900) {
        lastCommit = ts;
        setTickSec((t) => t + 1);
        setPersisted((prev) => {
          const depthStep = Number((prev.inputs.ropMhr / 120).toFixed(3));
          const ripple = Math.sin(ts / 1700);
          return {
            ...prev,
            inputs: {
              ...prev.inputs,
              depthMdM: Number((prev.inputs.depthMdM + depthStep).toFixed(2)),
              torqueKnm: Number(Math.max(1, prev.inputs.torqueKnm + ripple * 0.08).toFixed(2)),
              sppMpa: Number(Math.max(1, prev.inputs.sppMpa + Math.cos(ts / 2100) * 0.05).toFixed(2)),
            },
          };
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning]);

  const handleSelectScenario = (scenarioId: Att4ScenarioId) => {
    const preset = applyScenarioPreset(ATT4_DEFAULT_INPUTS, scenarioId);
    setPersisted((prev) => ({
      ...prev,
      scenario: scenarioId,
      inputs: {
        ...preset,
        depthMdM: prev.inputs.depthMdM,
      },
    }));
  };

  const handleUpdateInput = <K extends keyof Att4ManualInputs>(key: K, val: number) => {
    setPersisted((prev) => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        [key]: val,
      },
    }));
  };

  const handleToggleCheck = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      checkedIds: prev.checkedIds.includes(id)
        ? prev.checkedIds.filter((x) => x !== id)
        : [...prev.checkedIds, id],
    }));
  };

  const handleResetChecks = () => {
    setPersisted((prev) => ({ ...prev, checkedIds: [] }));
  };

  const handleResetSim = () => {
    setIsRunning(false);
    setTickSec(0);
    const fresh = { ...ATT4_DEFAULT_INPUTS };
    const freshSnap = evaluateMudLoggingSnapshot(fresh, 'normal', 0);
    setPersisted((prev) => ({
      ...prev,
      scenario: 'normal',
      inputs: fresh,
    }));
    setHistory([{ tickSec: 0, depthMdM: fresh.depthMdM, snap: freshSnap }]);
  };

  const exportReport = (format: 'json' | 'md' | 'html') => {
    const baseName = `BUCS-151H_AttachmentIV_MudLogging_${persisted.scenario}`;
    const completed = ATT4_OPS_CHECKLIST.filter((i) => persisted.checkedIds.includes(i.id));

    if (format === 'json') {
      downloadFile(
        `${baseName}.json`,
        JSON.stringify(
          {
            title: ATTACHMENT4_META.title,
            well: ATTACHMENT4_META.wellName,
            field: ATTACHMENT4_META.field,
            rig: ATTACHMENT4_META.rig,
            sourceDocument: ATTACHMENT4_META.sourceDocument,
            disclaimer: ATTACHMENT4_META.educationalNotice,
            h2sSourceDisclaimer: ATTACHMENT4_META.h2sSourceDisclaimer,
            scenario: persisted.scenario,
            snapshot: snap,
            checklistCompleted: `${completed.length}/${ATT4_OPS_CHECKLIST.length}`,
            completedItems: completed.map((c) => `${c.module} (${c.sourcePageRef}): ${c.requirement}`),
            validationChecks,
          },
          null,
          2
        ),
        'application/json'
      );
      return;
    }

    if (format === 'md') {
      const lines = [
        `# ${ATTACHMENT4_META.title}`,
        ``,
        `- **Well:** ${ATTACHMENT4_META.wellName} (${ATTACHMENT4_META.field})`,
        `- **Rig:** ${ATTACHMENT4_META.rig}`,
        `- **Source:** ${ATTACHMENT4_META.sourceDocument}`,
        `- **Scenario:** ${snap.scenarioDiagnosis}`,
        ``,
        `> ${ATTACHMENT4_META.educationalNotice}`,
        `> ${ATTACHMENT4_META.h2sSourceDisclaimer}`,
        ``,
        `## Live Simulated Telemetry Snapshot`,
        `- Depth MD: ${snap.depthMdM.toFixed(2)} m | ROP: ${snap.ropMhr.toFixed(1)} m/hr`,
        `- Hook Load: ${snap.hookLoadKn} kN | WOB: ${snap.wobKn} kN | Torque: ${snap.torqueKnm} kN·m | RPM: ${snap.rpm}`,
        `- SPP: ${snap.sppMpa} MPa | Casing P: ${snap.casingPressMpa} MPa | SPM: ${snap.spm} | Flow-Out: ${snap.flowOutPct}%`,
        `- PVT Δ: ${snap.pvtDeltaM3} m³ | MW In/Out: ${snap.mwInGcm3}/${snap.mwOutGcm3} g/cm³`,
        `- TG: ${snap.totalGasPct}% (5× BG Thr: ${snap.gasThresholdPct}%) | CO₂: ${snap.co2Pct}% | H₂S: ${snap.h2sPpm} ppm (${snap.h2sAlarmTier})`,
        `- d-exp: ${snap.dExponent} | dc-exp: ${snap.dcExponent} | Sigma-exp: ${snap.sigmaExponent}`,
        ``,
        `## Checklist Progress`,
        `${completed.length} / ${ATT4_OPS_CHECKLIST.length} completed`,
      ];
      downloadFile(`${baseName}.md`, lines.join('\n'), 'text/markdown');
      return;
    }

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${ATTACHMENT4_META.title}</title>
<style>body{font-family:system-ui,sans-serif;background:#0b1120;color:#e2e8f0;padding:24px;line-height:1.5}
h1,h2{color:#fbbf24}.card{background:#0f172a;border:1px solid #334155;border-radius:10px;padding:16px;margin-bottom:14px}</style>
</head><body><h1>${ATTACHMENT4_META.title}</h1>
<div class="card"><strong>${ATTACHMENT4_META.wellName}</strong> · ${ATTACHMENT4_META.field} · ${ATTACHMENT4_META.rig}<br>${ATTACHMENT4_META.sourceDocument}</div>
<div class="card"><strong>TRAINING SIMULATION NOTICE:</strong> ${ATTACHMENT4_META.educationalNotice}<br><br><strong>H2S Reference Note:</strong> ${ATTACHMENT4_META.h2sSourceDisclaimer}</div>
<div class="card"><h2>Snapshot (${snap.scenarioDiagnosis})</h2>
Depth: ${snap.depthMdM.toFixed(2)} m | ROP: ${snap.ropMhr.toFixed(1)} m/hr | SPP: ${snap.sppMpa} MPa | Flow-Out: ${snap.flowOutPct}% | PVT Δ: ${snap.pvtDeltaM3} m³<br>
TG: ${snap.totalGasPct}% (5× BG Thr ${snap.gasThresholdPct}%) | H₂S: ${snap.h2sPpm} ppm (${snap.h2sAlarmTier}) | dc-exp: ${snap.dcExponent} | Sigma-exp: ${snap.sigmaExponent}<br>
Checklist: ${completed.length} / ${ATT4_OPS_CHECKLIST.length}</div></body></html>`;
    downloadFile(`${baseName}.html`, html, 'text/html');
  };

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
      {/* Left Sidebar Navigation */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
        } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
      >
        <div className="space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Attachment IV Modules
          </div>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  onCloseMobileNav();
                }}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1 text-[10.5px] text-slate-400">
          <div className="font-semibold text-slate-300">Source Reference</div>
          <p className="font-mono-tech break-words leading-relaxed">
            {ATTACHMENT4_META.sourceDocument}
          </p>
          <div className="flex items-center justify-between pt-1">
            <span>Validation:</span>
            <span className={`font-mono-tech font-bold ${passedChecks === validationChecks.length ? 'text-emerald-400' : 'text-amber-300'}`}>
              {passedChecks}/{validationChecks.length} PASS
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Data Tags:</span>
            <span className="font-mono-tech text-amber-300">SIMULATED</span>
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Primary Workspace */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Training Disclaimer & Source Banner */}
        <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl px-4 py-3 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-amber-100 leading-relaxed">
              <strong>{ATTACHMENT4_META.title}:</strong> {ATTACHMENT4_META.educationalNotice}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => exportReport('json')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Persistent Scenario / Fault Injector & DAQ Playback Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((v) => !v)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'Pause DAQ' : 'Start DAQ'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetSim}
                className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <span className="text-[11px] font-mono-tech text-slate-400">
                Tick: <strong className="text-white">{tickSec}s</strong> · Active:{' '}
                <strong className={snap.abnormalFlag ? 'text-rose-300' : 'text-emerald-300'}>
                  {snap.scenarioDiagnosis}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`lg:hidden px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-[10.5px] font-semibold text-slate-400 shrink-0 mr-1">
              Scenario Injector:
            </span>
            {ATT4_SCENARIO_ORDER.map((sid) => {
              const active = persisted.scenario === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => handleSelectScenario(sid)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer ${
                    active
                      ? sid === 'normal'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-rose-500/20 border-rose-400 text-rose-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {ATT4_DIAGNOSTIC_RULES[sid].title.replace('Simulated ', '').replace(' (False/Operational Show)', '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Workspace */}
        {activeTab === 'unit' && (
          <MudLoggingUnit2D snap={snap} isRunning={isRunning} reducedMotion={reducedMotion} />
        )}

        {activeTab === 'engineering' && (
          <EngineeringAndFluidMonitor
            snap={snap}
            inputs={persisted.inputs}
            history={history}
            scenario={persisted.scenario}
            mode="engineering"
            onUpdateInput={handleUpdateInput}
          />
        )}

        {activeTab === 'gas' && (
          <GasLoggingPanel
            snap={snap}
            inputs={persisted.inputs}
            onUpdateInput={handleUpdateInput}
          />
        )}

        {activeTab === 'cuttings' && (
          <CuttingsSampleLab
            currentDepthM={snap.depthMdM}
            flowRateLpm={snap.flowRateLpm}
          />
        )}

        {activeTab === 'pressure' && (
          <EngineeringAndFluidMonitor
            snap={snap}
            inputs={persisted.inputs}
            history={history}
            scenario={persisted.scenario}
            mode="pressure"
            onUpdateInput={handleUpdateInput}
          />
        )}

        {activeTab === 'operations' && (
          <OperationalModulesPanel
            checkedIds={persisted.checkedIds}
            onToggleCheck={handleToggleCheck}
            onResetChecks={handleResetChecks}
            snap={snap}
            onExportReport={exportReport}
          />
        )}

        {/* Automated Validation Matrix */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-white">Attachment IV Source &amp; Engine Validation Matrix</h4>
            </div>
            <span className="text-[11px] font-mono-tech text-emerald-300 font-bold">
              {passedChecks} / {validationChecks.length} PASSED
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">
            {validationChecks.map((chk) => (
              <div
                key={chk.id}
                className={`p-2.5 rounded-lg border text-[11px] ${
                  chk.passed
                    ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100'
                    : 'bg-rose-950/35 border-rose-500/45 text-rose-100'
                }`}
              >
                <div className="font-semibold">{chk.label}</div>
                <div className="text-[10px] text-slate-300 mt-0.5">{chk.detail}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Navigation & Review Controls */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToAttachment3}
            className="px-3.5 py-2 rounded-lg border border-amber-500/50 bg-amber-600/15 hover:bg-amber-600/25 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Att. III (Cementing)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onMarkReviewed}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                review.reviewed
                  ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{review.reviewed ? 'ATT. IV REVIEWED' : 'MARK ATT. IV REVIEWED'}</span>
            </button>
            {review.reviewed && (
              <button
                type="button"
                onClick={onClearReview}
                className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Clear Review
              </button>
            )}
          </div>

          <span className="text-[11px] font-mono-tech text-slate-400">
            BUCS-151H · Attachment IV (pp. 156–167)
          </span>
        </footer>
      </main>
    </div>
  );
};
