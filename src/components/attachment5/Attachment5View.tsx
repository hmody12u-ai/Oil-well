import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
  Wrench,
} from 'lucide-react';
import {
  ATT5_12_MODULES,
  ATT5_ABNORMAL_SCENARIOS,
  ATT5_CHECKLIST_ITEMS,
  ATT5_DEFAULT_INPUTS,
  ATT5_DEFAULT_TOOLS,
  ATT5_DEFAULT_UNIT_STATUS,
  ATT5_RUN_INTERVALS,
  ATT5_SOURCE_CONSTRAINTS,
  ATTACHMENT5_META,
  type Att5AbnormalScenario,
} from '../../data/bucs151hAttachment5Data';
import { BUCS151H_SURFACE_DATUM } from '../../data/bucs151hWellModelData';
import {
  evaluateWirelineConstraints,
  exportWirelineAscii,
  generateDemoDataset,
  resolveBucs151hContext,
  runAttachment5Validation,
} from '../../engine/wirelineEngine';
import type {
  Att5CalibrationRecord,
  Att5EventLogEntry,
  Att5LogPoint,
  Att5PersistedSession,
  Att5PhaseId,
  Att5SimInputs,
  Att5TabId,
  Att5ToolInventoryItem,
  Att5UnitSubsystemStatus,
} from '../../types/attachment5';
import type { ReviewRecord } from '../../types/module01';
import {
  OperationalStageGateBar,
  PetrophysicalInterpretationPanel,
  WellContinuityStrip,
  readInheritedBucs151hSnapshots,
} from './WirelineContinuityAndInterp';
import {
  LoggingUnitCutaway2D,
  SheaveAndCableDetail2D,
  ToolStringAssembly2D,
} from './WirelineDetailedSchematics';
import {
  WirelineLogsPanel,
  WirelineRigDownAndReportPanel,
} from './WirelineLogsAndReportPanels';
import {
  WirelineCalibrationPanel,
  WirelinePrepPanel,
} from './WirelinePrepAndCalPanels';
import { WirelineRigAndWell2D } from './WirelineRigAndWell2D';

const STORAGE_KEY = 'bucs151h_attachment5_wireline_v1';

function buildDefaultSession(): Att5PersistedSession {
  return {
    version: 1,
    savedAtIso: new Date().toISOString(),
    inputs: { ...ATT5_DEFAULT_INPUTS },
    unitStatus: { ...ATT5_DEFAULT_UNIT_STATUS },
    tools: ATT5_DEFAULT_TOOLS.map((t) => ({ ...t })),
    calibrations: [],
    logDataset: [],
    checkedIds: [],
    events: [
      {
        id: 'evt-init',
        timestampIso: new Date().toISOString(),
        depthMdM: 0,
        phase: 'standby',
        severity: 'INFO',
        message: 'Attachment V workspace initialized on actual BUCS-151H well model (TD 4563.87 m MD).',
        origin: 'SOURCE',
      },
    ],
  };
}

function loadSession(): Att5PersistedSession {
  const def = buildDefaultSession();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<Att5PersistedSession>;
    return {
      version: 1,
      savedAtIso: typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : def.savedAtIso,
      inputs: parsed.inputs ? { ...ATT5_DEFAULT_INPUTS, ...parsed.inputs } : def.inputs,
      unitStatus: parsed.unitStatus ? { ...ATT5_DEFAULT_UNIT_STATUS, ...parsed.unitStatus } : def.unitStatus,
      tools: Array.isArray(parsed.tools) && parsed.tools.length > 0 ? parsed.tools : def.tools,
      calibrations: Array.isArray(parsed.calibrations) ? parsed.calibrations : [],
      logDataset: Array.isArray(parsed.logDataset) ? parsed.logDataset : [],
      checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : def.events,
    };
  } catch {
    return def;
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

interface Attachment5ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment4: () => void;
  onGoToAttachment6?: (fishingCategory?: string) => void;
  onGoToAttachment7?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const TABS: {
  id: Att5TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'simulator', label: 'Well & Rig-Up Sim', icon: Activity },
  { id: 'assembly', label: 'Rig-Up, Sheaves & Tools', icon: Layers },
  { id: 'prep', label: 'Job Prep & Inventory', icon: Wrench },
  { id: 'calibration', label: 'Tool Calibration', icon: Database },
  { id: 'logs', label: 'Logs & Curves', icon: FileSpreadsheet },
  { id: 'interpretation', label: 'Interp. & Continuity', icon: BarChart3 },
  { id: 'rigdown', label: 'Rig-Up / Rig-Down', icon: ClipboardCheck },
  { id: 'report', label: 'Data & Report', icon: FileText },
];

export const Attachment5View: React.FC<Attachment5ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment4,
  onGoToAttachment6,
  onGoToAttachment7,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const [session, setSession] = useState<Att5PersistedSession>(() => loadSession());
  const [activeTab, setActiveTab] = useState<Att5TabId>('simulator');
  const [phase, setPhase] = useState<Att5PhaseId>('standby');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [strictMode, setStrictMode] = useState<boolean>(false);
  const [depthShiftM, setDepthShiftM] = useState<number>(0);
  const sessionFileRef = useRef<HTMLInputElement | null>(null);

  const run = useMemo(
    () => ATT5_RUN_INTERVALS.find((r) => r.id === session.inputs.runIntervalId) ?? ATT5_RUN_INTERVALS[0],
    [session.inputs.runIntervalId]
  );

  const ctx = useMemo(
    () => resolveBucs151hContext(session.inputs.depthMdM, session.inputs.runIntervalId),
    [session.inputs.depthMdM, session.inputs.runIntervalId]
  );

  const alerts = useMemo(
    () => evaluateWirelineConstraints(session.inputs, ctx, phase),
    [session.inputs, ctx, phase]
  );

  const validationChecks = useMemo(() => runAttachment5Validation(), []);
  const passedChecks = validationChecks.filter((c) => c.passed).length;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Safe fallback
    }
  }, [session]);

  const appendEvent = (
    severity: Att5EventLogEntry['severity'],
    message: string,
    origin: Att5EventLogEntry['origin'] = 'CALCULATED',
    depthOverride?: number,
    phaseOverride?: Att5PhaseId
  ) => {
    const entry: Att5EventLogEntry = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestampIso: new Date().toISOString(),
      depthMdM: Number((depthOverride ?? session.inputs.depthMdM).toFixed(1)),
      phase: phaseOverride ?? phase,
      severity,
      message,
      origin,
    };
    setSession((prev) => ({ ...prev, events: [entry, ...prev.events].slice(0, 40) }));
  };

  // Real-time RequestAnimationFrame wireline motion loop
  useEffect(() => {
    if (!isRunning || phase === 'standby') return;
    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtSec = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!document.hidden) {
        setSession((prev) => {
          const activeRun = ATT5_RUN_INTERVALS.find((r) => r.id === prev.inputs.runIntervalId) ?? ATT5_RUN_INTERVALS[0];
          const deltaM = (prev.inputs.speedMMin / 60) * dtSec * prev.inputs.simSpeedMult * 4;
          let nextDepth = prev.inputs.depthMdM;
          let stopSim = false;
          let nextTension = prev.inputs.tensionKn;

          if (phase === 'rih') {
            nextDepth = Math.min(activeRun.endMdM, prev.inputs.depthMdM + deltaM);
            nextTension = Number((4.8 + (nextDepth / 4563.87) * 8.2 + Math.sin(ts / 900) * 0.15).toFixed(2));
            if (nextDepth >= activeRun.endMdM) stopSim = true;
          } else if (phase === 'repeat-log') {
            const targetTop = Math.max(activeRun.startMdM, prev.inputs.repeatStartMdM);
            nextDepth = Math.max(targetTop, prev.inputs.depthMdM - deltaM);
            nextTension = Number((6.2 + (nextDepth / 4563.87) * 10.5 + (prev.inputs.armOpen ? 1.4 : 0)).toFixed(2));
            if (nextDepth <= targetTop) stopSim = true;
          } else if (phase === 'main-log') {
            nextDepth = Math.max(activeRun.startMdM, prev.inputs.depthMdM - deltaM);
            nextTension = Number((6.0 + (nextDepth / 4563.87) * 10.4 + (prev.inputs.armOpen ? 1.5 : 0)).toFixed(2));
            if (nextDepth <= activeRun.startMdM) stopSim = true;
          } else if (phase === 'pooh') {
            nextDepth = Math.max(0, prev.inputs.depthMdM - deltaM);
            nextTension = Number((5.2 + (nextDepth / 4563.87) * 9.8).toFixed(2));
            if (nextDepth <= 0) stopSim = true;
          }

          if (stopSim) {
            setIsRunning(false);
          }

          return {
            ...prev,
            inputs: {
              ...prev.inputs,
              depthMdM: Number(nextDepth.toFixed(2)),
              tensionKn: prev.inputs.instrumentResponseOk ? nextTension : Number((nextTension + 4.5).toFixed(2)),
            },
          };
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, phase]);

  const updateInputs = (patch: Partial<Att5SimInputs>) => {
    setSession((prev) => ({ ...prev, inputs: { ...prev.inputs, ...patch } }));
  };

  const selectPhase = (nextPhase: Att5PhaseId) => {
    setPhase(nextPhase);
    if (nextPhase === 'repeat-log') {
      const rStart = Math.max(run.startMdM, run.endMdM - ATT5_SOURCE_CONSTRAINTS.repeatSectionLengthM);
      updateInputs({
        depthMdM: run.endMdM,
        repeatStartMdM: Number(rStart.toFixed(2)),
        speedMMin: 2.5,
        armOpen: true,
      });
      appendEvent('INFO', `Switched to Repeat Log (50 m upward from ${run.endMdM} m at 2.5 m/min ref).`, 'SOURCE', run.endMdM, nextPhase);
    } else if (nextPhase === 'main-log') {
      updateInputs({ depthMdM: run.endMdM, speedMMin: 2.5, armOpen: true });
      appendEvent('INFO', `Switched to Main Log pass (pull-up from ${run.endMdM} m MD).`, 'SOURCE', run.endMdM, nextPhase);
    } else if (nextPhase === 'pooh') {
      const safeSpd = session.inputs.depthMdM <= 100 ? 8 : 35;
      updateInputs({ speedMMin: safeSpd, armOpen: false });
      appendEvent('INFO', 'Switched to POOH (slow < 10 m/min within 100 m of wellhead).', 'SOURCE', session.inputs.depthMdM, nextPhase);
    } else if (nextPhase === 'rih') {
      updateInputs({ speedMMin: 35, armOpen: false });
      appendEvent('INFO', `Switched to RIH toward ${run.endMdM} m MD.`, 'SOURCE', session.inputs.depthMdM, nextPhase);
    } else {
      setIsRunning(false);
    }
  };

  const handleSelectRun = (runId: string) => {
    const nextRun = ATT5_RUN_INTERVALS.find((r) => r.id === runId) ?? ATT5_RUN_INTERVALS[0];
    setIsRunning(false);
    setPhase('standby');
    updateInputs({
      runIntervalId: runId,
      depthMdM: nextRun.startMdM,
      repeatStartMdM: Number(Math.max(nextRun.startMdM, nextRun.endMdM - 50).toFixed(2)),
    });
    appendEvent('INFO', `Selected BUCS-151H run interval: ${nextRun.label}.`, 'SOURCE', nextRun.startMdM, 'standby');
  };

  const handleInjectScenario = (scenarioId: Att5AbnormalScenario['id']) => {
    setIsRunning(false);
    if (scenarioId === 'normal') {
      setPhase('rih');
      updateInputs({ speedMMin: 35, tensionKn: 7.4, instrumentResponseOk: true });
      appendEvent('INFO', 'Restored Normal Baseline operating state.', 'USER');
    } else if (scenarioId === 'high-tension') {
      setPhase('main-log');
      updateInputs({
        tensionKn: Number((session.inputs.totalTensionLimitKn * 1.04).toFixed(1)),
        speedMMin: 2.5,
        armOpen: true,
        instrumentResponseOk: true,
      });
      appendEvent('ALERT', 'Injected High Tension / Bridged Tool scenario (exceeds limit).', 'USER');
    } else if (scenarioId === 'speed-exceed') {
      setPhase('rih');
      updateInputs({
        speedMMin: ctx.isCased ? 92 : 64,
        instrumentResponseOk: true,
      });
      appendEvent('ALERT', 'Injected Hoist Speed Exceedance scenario (above CNLC QHSE limit).', 'USER');
    } else if (scenarioId === 'tool-abnormal') {
      setPhase('main-log');
      updateInputs({ instrumentResponseOk: false, speedMMin: 2.0 });
      appendEvent('ALERT', 'Injected Abnormal Tool Response (pp. 169 & 172).', 'USER');
    } else if (scenarioId === 'dt-deviation') {
      setPhase('rih');
      updateInputs({ depthMdM: 1850, speedMMin: 30, instrumentResponseOk: true });
      appendEvent('WARN', 'Positioned in 13-3/8" casing (1850 m) to inspect Sonic DT ~57 μs/ft ref.', 'USER', 1850, 'rih');
    } else if (scenarioId === 'shoe-approach') {
      setPhase('rih');
      updateInputs({ depthMdM: 2820, speedMMin: 40, instrumentResponseOk: true });
      appendEvent('WARN', 'Positioned near 9-5/8" casing shoe (2826.3 m MD) transition zone.', 'USER', 2820, 'rih');
    } else if (scenarioId === 'wh-approach') {
      setPhase('pooh');
      updateInputs({ depthMdM: 82, speedMMin: 18, armOpen: false, instrumentResponseOk: true });
      appendEvent('ALERT', 'Injected Wellhead <100 m POOH speed exceedance (>=10 m/min).', 'USER', 82, 'pooh');
    }
  };

  const handleDownloadReferenceGuide = () => {
    const snap = readInheritedBucs151hSnapshots();
    const lines: string[] = [
      `# ${ATTACHMENT5_META.title} — Integrated Operation & Reference Report`,
      ``,
      `- **Well:** ${ATTACHMENT5_META.wellName} (${ATTACHMENT5_META.field}, Pad ${ATTACHMENT5_META.pad})`,
      `- **Rig:** ${ATTACHMENT5_META.rig}`,
      `- **Primary Source:** ${ATTACHMENT5_META.sourceDocument}`,
      `- **Active Depth Shift (ΔMD):** ${depthShiftM} m`,
      ``,
      `## Inherited BUCS-151H Lifecycle Context`,
      `- **Att. II Drilling Fluids:** ${snap.mudProfileLabel} (MW: ${snap.mudWeightSg}, PV: ${snap.mudPv}, YP: ${snap.mudYp})`,
      `- **Att. III Cementing:** ${snap.cementJobLabel} (Slurry: ${snap.cementDensitySg})`,
      `- **Att. IV Mud Logging:** Scenario=${snap.mudLogScenario}, Total Gas=${snap.mudLogTotalGas}, Checks=${snap.mudLogCheckedCount}`,
      ``,
      `> **SAFETY DISCLAIMER:** ${ATTACHMENT5_META.safetyDisclaimer}`,
      `> **DATA PROVENANCE:** ${ATTACHMENT5_META.dataNotice}`,
      ``,
      `## Source-Specific Operating Limits (pp. 170–173)`,
      `- Max RIH/POOH speed (CNLC QHSE): **${ATT5_SOURCE_CONSTRAINTS.maxCasingSpeedMMin} m/min** (cased hole) | **${ATT5_SOURCE_CONSTRAINTS.maxOpenHoleSpeedMMin} m/min** (open hole) [p. 172]`,
      `- Described initial pull-up logging speed: **${ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMinMMin}–${ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMaxMMin} m/min** (source-specific reference, not universal) [p. 172]`,
      `- Normal repeat section length: **${ATT5_SOURCE_CONSTRAINTS.repeatSectionLengthM} m** from bottom upward [p. 172]`,
      `- Casing Sonic DT reference observation: **~${ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt} μs/ft** [p. 172]`,
      `- Wellhead approach limit (POOH): **< ${ATT5_SOURCE_CONSTRAINTS.wellheadApproachMaxSpeedMMin} m/min** within **${ATT5_SOURCE_CONSTRAINTS.wellheadApproachDistM} m** of wellhead [p. 173]`,
      `- Radioactive source loading clearance: **≥ ${ATT5_SOURCE_CONSTRAINTS.radioactiveClearanceFt} ft** for irrelevant personnel [p. 170]`,
      `- Typical rig-up crew: **${ATT5_SOURCE_CONSTRAINTS.rigUpOperatorsCount} operators** (2 wellhead, 2 catwalk) [p. 170]`,
      ``,
      `## 12 Appendix V Modules`,
      ...ATT5_12_MODULES.map((m) => `${m.num}. **${m.title}** (${m.pages}) — ${m.summary}`),
      ``,
      `## Source Checklist & Procedures Summary`,
      ...ATT5_CHECKLIST_ITEMS.map((c) => `- [${c.section.toUpperCase()} · ${c.stepRef}, ${c.sourcePageRef}] ${c.text}`),
      ``,
      `## Abnormal Conditions & Corrective Engineering Principles`,
      ...ATT5_ABNORMAL_SCENARIOS.map(
        (s) => `- **${s.label}** (${s.sourceRef})\n  - Cause: ${s.cause}\n  - Indicator: ${s.indicator}\n  - Corrective Principle: ${s.correctivePrinciple}`
      ),
      ``,
      `## Recognized Industry Technical References`,
      `- SLB (Schlumberger): Log Interpretation Principles/Applications`,
      `- Baker Hughes: Introduction to Wireline Log Analysis`,
      `- Halliburton: Openhole Wireline Logging Handbook`,
      `- Weatherford: Wireline Services Reference`,
    ];
    downloadFile('BUCS-151H_Appendix_V_Integrated_Report.md', lines.join('\n'), 'text/markdown');
    appendEvent('INFO', 'Downloaded Integrated Appendix V Operation & Reference Report (.md).', 'SOURCE');
  };

  const handleExport = (format: 'ascii' | 'json' | 'md' | 'html') => {
    const base = `BUCS-151H_AttachmentV_Wireline_${session.inputs.runIntervalId}`;
    if (format === 'ascii') {
      downloadFile(`${base}.las`, exportWirelineAscii(session.logDataset, run.label), 'text/plain');
      return;
    }
    if (format === 'json') {
      downloadFile(`${base}.json`, JSON.stringify({ meta: ATTACHMENT5_META, run, session, validationChecks }, null, 2), 'application/json');
      return;
    }
    if (format === 'md') {
      const md = [
        `# ${ATTACHMENT5_META.title}`,
        ``,
        `- **Well:** ${ATTACHMENT5_META.wellName} (${ATTACHMENT5_META.field})`,
        `- **Rig:** ${ATTACHMENT5_META.rig}`,
        `- **Run Interval:** ${run.label} (${run.startMdM}–${run.endMdM} m MD)`,
        `- **Source:** ${ATTACHMENT5_META.sourceDocument}`,
        ``,
        `> ${ATTACHMENT5_META.safetyDisclaimer}`,
        `> ${ATTACHMENT5_META.dataNotice}`,
        ``,
        `## Verification Summary`,
        `- Current Depth: ${ctx.mdM} m MD / ${ctx.tvdM} m TVD (${ctx.formationName})`,
        `- Tools Marked Ready: ${session.tools.filter((t) => t.markedReady).length} / ${session.tools.length}`,
        `- User Calibration Records: ${session.calibrations.length}`,
        `- Curve Rows Loaded: ${session.logDataset.length} (${session.logDataset.some((d) => d.origin === 'DEMO') ? 'Contains DEMO' : 'USER/Empty'})`,
        `- Self-Check: ${session.inputs.dataSelfCheckDone ? 'YES' : 'NO'} | Interpreter Confirmed: ${session.inputs.interpreterConfirmed ? 'YES' : 'NO'} ${session.inputs.interpreterName}`,
      ].join('\n');
      downloadFile(`${base}.md`, md, 'text/markdown');
      return;
    }
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${ATTACHMENT5_META.title}</title>
<style>body{font-family:system-ui,sans-serif;background:#0b1120;color:#e2e8f0;padding:24px;line-height:1.5}
h1,h2{color:#38bdf8}.card{background:#0f172a;border:1px solid #334155;border-radius:10px;padding:16px;margin-bottom:14px}</style>
</head><body><h1>${ATTACHMENT5_META.title}</h1>
<div class="card"><strong>${ATTACHMENT5_META.wellName}</strong> · ${ATTACHMENT5_META.field} · ${ATTACHMENT5_META.rig}<br>Run: ${run.label} (${run.startMdM}–${run.endMdM} m MD)<br>${ATTACHMENT5_META.sourceDocument}</div>
<div class="card"><strong>Safety &amp; Provenance:</strong> ${ATTACHMENT5_META.safetyDisclaimer}<br><br>${ATTACHMENT5_META.dataNotice}</div>
<div class="card"><h2>Status</h2>Depth: ${ctx.mdM} m MD / ${ctx.tvdM} m TVD · Tools Ready: ${session.tools.filter((t) => t.markedReady).length}/${session.tools.length} · Calibrations: ${session.calibrations.length} · Curves: ${session.logDataset.length}</div></body></html>`;
    downloadFile(`${base}.html`, html, 'text/html');
  };

  const handleLoadSessionFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? '')) as Partial<Att5PersistedSession>;
        if (parsed.inputs && Array.isArray(parsed.tools)) {
          setSession({ ...buildDefaultSession(), ...parsed, savedAtIso: new Date().toISOString() });
          appendEvent('INFO', `Loaded saved session from ${file.name}.`, 'USER');
        }
      } catch {
        appendEvent('WARN', 'Failed to parse session JSON file.', 'USER');
      }
    };
    reader.readAsText(file);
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
            Attachment V Modules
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

          <div className="pt-4 mt-4 border-t border-slate-800 space-y-1">
            <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
              12 Modules Index (pp. 168–174)
            </div>
            <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
              {ATT5_12_MODULES.map((m) => (
                <button
                  key={m.num}
                  type="button"
                  onClick={() => {
                    setActiveTab(m.tab);
                    onCloseMobileNav();
                  }}
                  className={`w-full px-2 py-1.5 rounded text-left text-[10px] flex items-center justify-between gap-1.5 transition cursor-pointer ${
                    activeTab === m.tab
                      ? 'bg-cyan-500/10 text-cyan-200'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono-tech text-cyan-400 mr-1">{m.num}.</span>
                    {m.title}
                  </span>
                  <span className="font-mono-tech text-[9px] text-slate-500 shrink-0">{m.pages.replace('pp. ', '').replace('p. ', '')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 px-1 text-[10.5px] text-slate-400">
          <div className="font-semibold text-slate-300">Source Reference</div>
          <p className="font-mono-tech break-words leading-relaxed">
            {ATTACHMENT5_META.sourceDocument}
          </p>
          <div className="flex items-center justify-between pt-1">
            <span>Validation:</span>
            <span className={`font-mono-tech font-bold ${passedChecks === validationChecks.length ? 'text-emerald-400' : 'text-amber-300'}`}>
              {passedChecks}/{validationChecks.length} PASS
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Well Model:</span>
            <span className="font-mono-tech text-cyan-300">BUCS-151H</span>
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

      {/* Primary Content */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Source & Safety Disclaimer */}
        <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl px-4 py-3 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1 min-w-0 text-[11.5px] text-amber-100 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>{ATTACHMENT5_META.title}:</strong> {ATTACHMENT5_META.dataNotice}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => downloadFile('BUCS-151H_Att5_Session.json', JSON.stringify(session, null, 2), 'application/json')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={() => sessionFileRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Load</span>
            </button>
            <input ref={sessionFileRef} type="file" accept=".json" className="hidden" onChange={(e) => handleLoadSessionFile(e.target.files?.[0])} />
            <button
              type="button"
              onClick={() => handleExport('ascii')}
              className="px-2.5 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 hover:bg-cyan-600/30 text-[11px] font-semibold text-cyan-200 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ASCII</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadReferenceGuide}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/45 hover:bg-emerald-600/30 text-[11px] font-semibold text-emerald-200 flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guide .md</span>
            </button>
          </div>
        </div>

        {/* Persistent Interactive Engineering Controls Bar (Module 12) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (phase === 'standby') setPhase('rih');
                  setIsRunning((v) => !v);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'Pause' : 'Start / Resume'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setPhase('standby');
                  updateInputs({ depthMdM: run.startMdM, speedMMin: 25, tensionKn: 6.2, instrumentResponseOk: true });
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <select
                value={session.inputs.runIntervalId}
                onChange={(e) => handleSelectRun(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-semibold max-w-[260px]"
              >
                {ATT5_RUN_INTERVALS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['rih', 'RIH'],
                  ['repeat-log', 'Repeat 50m'],
                  ['main-log', 'Main Log'],
                  ['pooh', 'POOH'],
                ] as const
              ).map(([pid, lbl]) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => selectPhase(pid)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                    phase === pid
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-2.5 text-xs items-end">
            <label className="space-y-1 col-span-2">
              <span className="text-[10px] text-slate-400 font-mono-tech">
                Manual Depth MD: {session.inputs.depthMdM.toFixed(1)} m / {BUCS151H_SURFACE_DATUM.plannedTdMdM} m
              </span>
              <input
                type="range"
                min={0}
                max={BUCS151H_SURFACE_DATUM.plannedTdMdM}
                step={1}
                value={session.inputs.depthMdM}
                onChange={(e) => updateInputs({ depthMdM: Number(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Speed (m/min)</span>
              <input type="number" min={0} max={120} step={0.5} value={session.inputs.speedMMin} onChange={(e) => updateInputs({ speedMMin: Math.max(0, Number(e.target.value) || 0) })} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Tension / Lim (kN)</span>
              <div className="flex gap-1">
                <input type="number" min={0} step={0.5} value={session.inputs.tensionKn} onChange={(e) => updateInputs({ tensionKn: Math.max(0, Number(e.target.value) || 0) })} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
                <input type="number" min={1} step={1} value={session.inputs.totalTensionLimitKn} onChange={(e) => updateInputs({ totalTensionLimitKn: Math.max(1, Number(e.target.value) || 1) })} className="w-1/2 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-slate-300 font-mono-tech" />
              </div>
            </label>
            <label className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 cursor-pointer text-[11px]">
              <input type="checkbox" checked={session.inputs.instrumentResponseOk} onChange={(e) => {
                const ok = e.target.checked;
                updateInputs({ instrumentResponseOk: ok });
                appendEvent(ok ? 'INFO' : 'ALERT', ok ? 'Tool response cleared to normal.' : 'Abnormal instrument response simulated!', 'USER');
              }} className="accent-emerald-400" />
              <span>Tool Resp. OK</span>
            </label>
            <label className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 cursor-pointer text-[11px]">
              <input type="checkbox" checked={session.inputs.sourceLoaded} onChange={(e) => updateInputs({ sourceLoaded: e.target.checked })} className="accent-amber-400" />
              <span>Source (65 ft)</span>
            </label>
          </div>
        </div>

        {/* Integrated BUCS-151H Well Lifecycle Continuity & Sequential Stage Gate */}
        <WellContinuityStrip
          onGoToAttachment6={onGoToAttachment6}
          onGoToAttachment7={onGoToAttachment7}
        />
        <OperationalStageGateBar
          unitStatus={session.unitStatus}
          tools={session.tools}
          calibrations={session.calibrations}
          logDataset={session.logDataset}
          inputs={session.inputs}
          checkedIds={session.checkedIds}
          activeTab={activeTab}
          strictMode={strictMode}
          onToggleStrict={() => setStrictMode((v) => !v)}
          onSelectTab={setActiveTab}
        />

        {/* Mobile Tab Strip */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                activeTab === tab.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Tab Workspace */}
        {activeTab === 'simulator' && (
          <WirelineRigAndWell2D
            inputs={session.inputs}
            ctx={ctx}
            phase={phase}
            isRunning={isRunning}
            reducedMotion={reducedMotion}
            alerts={alerts}
            logDataset={session.logDataset}
            onInjectScenario={handleInjectScenario}
          />
        )}

        {activeTab === 'assembly' && (
          <div className="space-y-4">
            <LoggingUnitCutaway2D
              unitStatus={session.unitStatus}
              onToggleKey={(key) => {
                if (typeof session.unitStatus[key] === 'boolean') {
                  const nextVal = !session.unitStatus[key];
                  setSession((prev) => ({
                    ...prev,
                    unitStatus: { ...prev.unitStatus, [key]: nextVal },
                  }));
                  appendEvent('INFO', `Unit cutaway toggled ${key} → ${nextVal ? 'ON' : 'OFF'}.`, 'USER');
                }
              }}
              isRunning={isRunning}
              phase={phase}
              reducedMotion={reducedMotion}
              tensionKn={session.inputs.tensionKn}
              speedMMin={session.inputs.speedMMin}
            />
            <SheaveAndCableDetail2D
              tensionKn={session.inputs.tensionKn}
              speedMMin={session.inputs.speedMMin}
              isRunning={isRunning}
              phase={phase}
              reducedMotion={reducedMotion}
              continuityOk={session.unitStatus.cableContinuityOk}
              insulationMohm={session.unitStatus.cableheadInsulationMohm}
            />
            <ToolStringAssembly2D
              armOpen={session.inputs.armOpen}
              onToggleArm={() => updateInputs({ armOpen: !session.inputs.armOpen })}
              sourceLoaded={session.inputs.sourceLoaded}
              onToggleSource={() => updateInputs({ sourceLoaded: !session.inputs.sourceLoaded })}
              reducedMotion={reducedMotion}
            />
          </div>
        )}

        {activeTab === 'prep' && (
          <WirelinePrepPanel
            unitStatus={session.unitStatus}
            onUpdateUnitStatus={(patch: Partial<Att5UnitSubsystemStatus>) =>
              setSession((prev) => ({ ...prev, unitStatus: { ...prev.unitStatus, ...patch } }))
            }
            tools={session.tools}
            onUpdateTool={(id: string, patch: Partial<Att5ToolInventoryItem>) =>
              setSession((prev) => ({
                ...prev,
                tools: prev.tools.map((t) => (t.id === id ? { ...t, ...patch } : t)),
              }))
            }
            checkedIds={session.checkedIds}
            onToggleCheck={(id) =>
              setSession((prev) => ({
                ...prev,
                checkedIds: prev.checkedIds.includes(id)
                  ? prev.checkedIds.filter((x) => x !== id)
                  : [...prev.checkedIds, id],
              }))
            }
          />
        )}

        {activeTab === 'calibration' && (
          <WirelineCalibrationPanel
            tools={session.tools}
            calibrations={session.calibrations}
            onAddCalibration={(rec: Att5CalibrationRecord) => {
              setSession((prev) => ({ ...prev, calibrations: [rec, ...prev.calibrations] }));
              appendEvent('INFO', `Saved user calibration record for ${rec.toolName}.`, 'USER');
            }}
            onToggleBackup={(id) =>
              setSession((prev) => ({
                ...prev,
                calibrations: prev.calibrations.map((c) => (c.id === id ? { ...c, backedUp: !c.backedUp } : c)),
              }))
            }
            onDeleteCalibration={(id) =>
              setSession((prev) => ({
                ...prev,
                calibrations: prev.calibrations.filter((c) => c.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'logs' && (
          <WirelineLogsPanel
            dataset={session.logDataset}
            runIntervalId={session.inputs.runIntervalId}
            onSetDataset={(pts: Att5LogPoint[]) => setSession((prev) => ({ ...prev, logDataset: pts }))}
            onLoadDemo={() => {
              const demo = generateDemoDataset(session.inputs.runIntervalId);
              setSession((prev) => ({ ...prev, logDataset: demo }));
              appendEvent('WARN', `Loaded ${demo.length} synthetic DEMO curve points (NOT actual BUCS-151H field data).`, 'DEMO');
            }}
            onExportAscii={() => handleExport('ascii')}
          />
        )}

        {activeTab === 'interpretation' && (
          <PetrophysicalInterpretationPanel
            dataset={session.logDataset}
            depthShiftM={depthShiftM}
            onChangeDepthShift={setDepthShiftM}
            holeDiameterIn={ctx.holeDiameterIn}
            onGoToLogs={() => setActiveTab('logs')}
          />
        )}

        {activeTab === 'rigdown' && (
          <WirelineRigDownAndReportPanel
            mode="rigdown"
            checkedIds={session.checkedIds}
            onToggleCheck={(id) =>
              setSession((prev) => ({
                ...prev,
                checkedIds: prev.checkedIds.includes(id)
                  ? prev.checkedIds.filter((x) => x !== id)
                  : [...prev.checkedIds, id],
              }))
            }
            inputs={session.inputs}
            onUpdateInputs={updateInputs}
            tools={session.tools}
            calibrations={session.calibrations}
            logDataset={session.logDataset}
            onExport={handleExport}
          />
        )}

        {activeTab === 'report' && (
          <WirelineRigDownAndReportPanel
            mode="report"
            checkedIds={session.checkedIds}
            onToggleCheck={(id) =>
              setSession((prev) => ({
                ...prev,
                checkedIds: prev.checkedIds.includes(id)
                  ? prev.checkedIds.filter((x) => x !== id)
                  : [...prev.checkedIds, id],
              }))
            }
            inputs={session.inputs}
            onUpdateInputs={updateInputs}
            tools={session.tools}
            calibrations={session.calibrations}
            logDataset={session.logDataset}
            onExport={handleExport}
          />
        )}

        {/* Event & Abnormality Log + Automated Validation Matrix */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="text-xs font-bold text-white">Event &amp; Abnormality Log</div>
            <div className="max-h-36 overflow-y-auto space-y-1 pr-1 text-[10.5px] font-mono-tech">
              {session.events.slice(0, 12).map((ev) => (
                <div key={ev.id} className="px-2 py-1 rounded bg-slate-950/70 border border-slate-800 flex gap-2">
                  <span className={ev.severity === 'ALERT' ? 'text-rose-400' : ev.severity === 'WARN' ? 'text-amber-300' : 'text-cyan-400'}>
                    [{ev.severity}]
                  </span>
                  <span className="text-slate-400 shrink-0">{ev.depthMdM}m</span>
                  <span className="text-slate-200 truncate">{ev.message}</span>
                </div>
              ))}
            </div>
          </div>

          <section className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold text-white">Attachment V Source &amp; Model Validation Matrix</h4>
              </div>
              <span className="text-[11px] font-mono-tech text-emerald-300 font-bold">
                {passedChecks} / {validationChecks.length} PASSED
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {validationChecks.map((chk) => (
                <div
                  key={chk.id}
                  className={`p-2 rounded-lg border text-[10.5px] ${
                    chk.passed
                      ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100'
                      : 'bg-rose-950/35 border-rose-500/45 text-rose-100'
                  }`}
                >
                  <div className="font-semibold">{chk.label}</div>
                  <div className="text-[9.5px] text-slate-300 mt-0.5">{chk.detail}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer Navigation & Review */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToAttachment4}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/15 hover:bg-cyan-600/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Att. IV (Mud Logging)</span>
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
              <span>{review.reviewed ? 'ATT. V REVIEWED' : 'MARK ATT. V REVIEWED'}</span>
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
            BUCS-151H · Attachment V (pp. 168–174)
          </span>
        </footer>
      </main>
    </div>
  );
};
