import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Download,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  ATT7_COMPLEX_ITEMS,
  ATT7_DECISION_STAGES,
  ATT7_DEFAULT_CALCS,
  ATT7_DEFAULT_STAGE_FORM,
  ATT7_DIAGNOSTIC_SCENARIOS,
  ATT7_RECOVERY_OPTIONS,
  ATT7_TECHNICAL_REFERENCES,
  ATTACHMENT7_META,
  runAttachment7Validation,
} from '../../data/bucs151hAttachment7Data';
import type {
  Att7DecisionLogEntry,
  Att7DecisionParty,
  Att7PersistedWorkflow,
  Att7StageFormState,
  Att7TabId,
} from '../../types/attachment7';
import type { ReviewRecord } from '../../types/module01';
import {
  EngineeringCalcsPanel,
  FishingCompatibilityPanel,
  LifecycleContinuityBanner,
  StuckWirelineRigAndWell2D,
  readAllLifecycleSnapshots,
} from './StuckWirelineIntegration';

const DECISIONS_STORAGE_KEY = 'bucs151h_attachment7_decisions_v1';
const WORKFLOW_STORAGE_KEY = 'bucs151h_attachment7_workflow_v1';

function loadDecisionLogs(): Att7DecisionLogEntry[] {
  try {
    const raw = window.localStorage.getItem(DECISIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadWorkflow(): Att7PersistedWorkflow {
  try {
    const raw = window.localStorage.getItem(WORKFLOW_STORAGE_KEY);
    if (!raw) {
      return {
        stageForm: { ...ATT7_DEFAULT_STAGE_FORM },
        approvedStages: [],
        approvalsHistory: [],
        calcs: { ...ATT7_DEFAULT_CALCS },
      };
    }
    const p = JSON.parse(raw) as Partial<Att7PersistedWorkflow>;
    return {
      stageForm: { ...ATT7_DEFAULT_STAGE_FORM, ...(p.stageForm ?? {}) },
      approvedStages: Array.isArray(p.approvedStages) ? p.approvedStages : [],
      approvalsHistory: Array.isArray(p.approvalsHistory) ? p.approvalsHistory : [],
      calcs: { ...ATT7_DEFAULT_CALCS, ...(p.calcs ?? {}) },
    };
  } catch {
    return {
      stageForm: { ...ATT7_DEFAULT_STAGE_FORM },
      approvedStages: [],
      approvalsHistory: [],
      calcs: { ...ATT7_DEFAULT_CALCS },
    };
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

const PARTY_BADGE: Record<Att7DecisionParty, string> = {
  Contractor: 'bg-sky-500/20 border-sky-400/50 text-sky-200',
  'Company/Contractor': 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  Company: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
};

const TABS: { id: Att7TabId; label: string }[] = [
  { id: 'workspace', label: '2D Stuck-WL Sim' },
  { id: 'diagnostics', label: 'Diagnostics (9)' },
  { id: 'decision', label: 'Decision Engine (6)' },
  { id: 'fishing', label: 'Att. VI Fishing' },
  { id: 'calcs', label: 'Engineering Calcs' },
  { id: 'matrix', label: '14-Row Source Matrix' },
  { id: 'report', label: 'Report & Audit' },
];

interface Attachment7ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment5?: () => void;
  onGoToAttachment6: (fishingCategory?: string) => void;
}

export const Attachment7View: React.FC<Attachment7ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment5,
  onGoToAttachment6,
}) => {
  const [activeTab, setActiveTab] = useState<Att7TabId>('workspace');
  const [workflow, setWorkflow] = useState<Att7PersistedWorkflow>(() => loadWorkflow());
  const [decisionLogs, setDecisionLogs] = useState<Att7DecisionLogEntry[]>(() => loadDecisionLogs());
  const [selectedDiagId, setSelectedDiagId] = useState<string>(ATT7_DIAGNOSTIC_SCENARIOS[0].id);
  const [selectedComplexId, setSelectedComplexId] = useState<string>(ATT7_COMPLEX_ITEMS[1].id);
  const [partyFilter, setPartyFilter] = useState<'ALL' | Att7DecisionParty>('ALL');
  const [lastFeedback, setLastFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);

  const snap = useMemo(() => readAllLifecycleSnapshots(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DECISIONS_STORAGE_KEY, JSON.stringify(decisionLogs));
    } catch { /* safe */ }
  }, [decisionLogs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(workflow));
    } catch { /* safe */ }
  }, [workflow]);

  const activeDiag = ATT7_DIAGNOSTIC_SCENARIOS.find((d) => d.id === selectedDiagId) ?? ATT7_DIAGNOSTIC_SCENARIOS[0];
  const selectedComplex = ATT7_COMPLEX_ITEMS.find((c) => c.id === selectedComplexId) ?? ATT7_COMPLEX_ITEMS[0];
  const filteredMatrix = useMemo(
    () => ATT7_COMPLEX_ITEMS.filter((c) => partyFilter === 'ALL' || c.decisionParty === partyFilter),
    [partyFilter]
  );

  const checks = useMemo(() => runAttachment7Validation(), []);
  const passedChecks = checks.filter((c) => c.passed).length;

  const updateStageForm = (patch: Partial<Att7StageFormState>) => {
    setStageError(null);
    setWorkflow((prev) => ({ ...prev, stageForm: { ...prev.stageForm, ...patch } }));
  };

  const isFieldFilled = (key: keyof Att7StageFormState) => {
    const v = workflow.stageForm[key];
    if (typeof v === 'boolean') return v;
    return String(v ?? '').trim().length > 0;
  };

  const approveStage = (stageNum: number) => {
    const def = ATT7_DECISION_STAGES.find((s) => s.num === stageNum);
    if (!def) return;
    if (stageNum > 1 && !workflow.approvedStages.includes(stageNum - 1)) {
      setStageError(`Hold Point: Stage ${stageNum - 1} must be approved before approving Stage ${stageNum}.`);
      return;
    }
    const missing = def.requiredFields.filter((f) => !isFieldFilled(f.key));
    if (missing.length > 0) {
      setStageError(`Cannot approve Stage ${stageNum} — missing: ${missing.map((m) => m.label).join(', ')}.`);
      return;
    }
    setStageError(null);
    setWorkflow((prev) => ({
      ...prev,
      approvedStages: Array.from(new Set([...prev.approvedStages, stageNum])).sort((a, b) => a - b),
      approvalsHistory: [
        {
          id: `ap-${Date.now()}`,
          stageNum,
          stageTitle: def.title,
          timestampIso: new Date().toISOString(),
          actorNote: `Stage ${stageNum} verified against required inputs.`,
          status: 'APPROVED' as const,
        },
        ...prev.approvalsHistory,
      ].slice(0, 30),
    }));
  };

  const reassessFromStage = (stageNum: number) => {
    const def = ATT7_DECISION_STAGES.find((s) => s.num === stageNum);
    setStageError(null);
    setWorkflow((prev) => ({
      ...prev,
      approvedStages: prev.approvedStages.filter((n) => n < stageNum),
      approvalsHistory: [
        {
          id: `re-${Date.now()}`,
          stageNum,
          stageTitle: def?.title ?? `Stage ${stageNum}`,
          timestampIso: new Date().toISOString(),
          actorNote: `Reopened from Stage ${stageNum} for engineering reassessment.`,
          status: 'REASSESSED' as const,
        },
        ...prev.approvalsHistory,
      ].slice(0, 30),
    }));
  };

  const submitAuthorityDecision = (chosen: Att7DecisionParty) => {
    const ok = chosen === selectedComplex.decisionParty;
    const entry: Att7DecisionLogEntry = {
      id: `d-${Date.now()}`,
      timestampIso: new Date().toISOString(),
      complexId: selectedComplex.id,
      situation: selectedComplex.situation,
      selectedParty: chosen,
      expectedParty: selectedComplex.decisionParty,
      isCorrect: ok,
      note: ok ? 'Matched source decision authority.' : `Source specifies ${selectedComplex.sourcePartyLabel}.`,
    };
    setDecisionLogs((prev) => [entry, ...prev].slice(0, 30));
    setLastFeedback({
      correct: ok,
      message: ok
        ? `Correct! ${selectedComplex.sourcePageRef} assigns decision authority to "${selectedComplex.sourcePartyLabel}".`
        : `Review needed: ${selectedComplex.sourcePageRef} assigns "${selectedComplex.sourcePartyLabel}", not "${chosen}".`,
    });
  };

  const exportReport = (format: 'md' | 'html' | 'json') => {
    const f = workflow.stageForm;
    const c = workflow.calcs;
    const mdLines = [
      `# ${ATTACHMENT7_META.title}`,
      `- **Well:** ${ATTACHMENT7_META.wellName} (${ATTACHMENT7_META.field}, Rig ${ATTACHMENT7_META.rig})`,
      `- **Source:** ${ATTACHMENT7_META.sourceDocument}`,
      ``,
      `> ${ATTACHMENT7_META.safetyDisclaimer}`,
      ``,
      `## Inherited Lifecycle Snapshot`,
      `- **Att. II Drilling Fluids:** ${snap.mudProfile} (MW: ${snap.mudMw})`,
      `- **Att. III Cementing:** ${snap.cementJob} (${snap.cementDens})`,
      `- **Att. IV Mud Logging:** Scenario=${snap.mudLogScenario}, Gas=${snap.mudLogGas}`,
      `- **Att. V Wireline:** Depth=${snap.wlDepthMdM} m MD, Tension=${snap.wlTensionKn}/${snap.wlTensionLimitKn} kN, Tools Ready=${snap.wlToolsReady}/${snap.wlToolsTotal}, Source Loaded=${snap.wlSourceLoaded ? 'YES' : 'NO'}`,
      `- **Att. VI Equipment:** Fishing Ready=${snap.fishReadyCount}/43, H2S Ready=${snap.h2sReadyUnits}`,
      ``,
      `## Incident & Decision Workflow (Stages Approved: ${workflow.approvedStages.length}/6)`,
      `- **Event Summary:** ${f.eventSummary || '(Pending)'}`,
      `- **Event Depth (MD):** ${f.eventDepthMdM} m`,
      `- **Radioactive Source Downhole:** ${f.sourcePresent ? 'YES' : 'NO'}`,
      `- **Suspected Diagnosis:** ${activeDiag.title} (Confidence: ${activeDiag.diagnosticConfidence})`,
      `- **Recovery Option:** ${ATT7_RECOVERY_OPTIONS.find((r) => r.id === f.selectedRecoveryOptionId)?.title ?? '—'}`,
      `- **Reviewer:** ${f.reviewerName || '(Pending)'} | Status: **${f.finalStatus}**`,
      `- **Verification Notes:** ${f.verificationNotes || '—'}`,
      ``,
      `## Key Engineering Calculations`,
      `- Depth Difference (Cable − Ref): ${(c.cableDepthM - c.referenceDepthM).toFixed(2)} m`,
      `- Annular Clearance: ${((c.boreholeIdIn - c.toolOdIn) / 2).toFixed(3)} in`,
      `- Overpull vs Nominal: +${(c.observedTensionKn - c.nominalTensionKn).toFixed(1)} kN`,
      ``,
      `## Technical References`,
      ...ATT7_TECHNICAL_REFERENCES.map((r) => `- **${r.org}:** ${r.doc} — ${r.scope}`),
    ];

    if (format === 'md') {
      downloadFile('BUCS-151H_Attachment_VII_Stuck_Wireline_Report.md', mdLines.join('\n'), 'text/markdown');
      return;
    }
    if (format === 'json') {
      downloadFile('BUCS-151H_Attachment_VII_Data.json', JSON.stringify({ meta: ATTACHMENT7_META, snapshot: snap, workflow, decisionLogs, checks }, null, 2), 'application/json');
      return;
    }
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${ATTACHMENT7_META.title}</title>
<style>body{font-family:system-ui,sans-serif;background:#fff;color:#0f172a;padding:24px;line-height:1.5}
h1,h2{color:#0369a1;border-bottom:1px solid #cbd5e1;padding-bottom:4px}pre{white-space:pre-wrap;background:#f8fafc;padding:12px;border:1px solid #cbd5e1;border-radius:8px}</style>
</head><body><h1>${ATTACHMENT7_META.title}</h1><p><em>${ATTACHMENT7_META.safetyDisclaimer}</em></p><pre>${mdLines.join('\n')}</pre></body></html>`;
    downloadFile('BUCS-151H_Attachment_VII_Print_Report.html', html, 'text/html');
  };

  return (
    <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 space-y-4">
      {/* Safety Disclaimer */}
      <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl px-4 py-3 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0 text-[11.5px] text-amber-100 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>{ATTACHMENT7_META.title}:</strong> {ATTACHMENT7_META.safetyDisclaimer}
          </div>
        </div>
        <button
          type="button"
          onClick={() => exportReport('md')}
          className="px-3 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 hover:bg-cyan-600/30 text-[11px] font-semibold text-cyan-200 flex items-center gap-1.5 cursor-pointer shrink-0 print:hidden"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export .md</span>
        </button>
      </div>

      {/* Continuous Well Lifecycle Strip */}
      <LifecycleContinuityBanner
        snap={snap}
        onGoToAttachment5={onGoToAttachment5}
        onGoToAttachment6={onGoToAttachment6}
      />

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-2 print:hidden">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 2D STUCK-WIRELINE WORKSPACE */}
      {activeTab === 'workspace' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {ATT7_DIAGNOSTIC_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedDiagId(sc.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                  sc.id === selectedDiagId
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>
          <StuckWirelineRigAndWell2D scenario={activeDiag} calcs={workflow.calcs} reducedMotion={reducedMotion} />
        </div>
      )}

      {/* TAB 2: 9 STRUCTURED DIAGNOSTICS */}
      {activeTab === 'diagnostics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-1.5">
            {ATT7_DIAGNOSTIC_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedDiagId(sc.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition cursor-pointer ${
                  sc.id === selectedDiagId
                    ? 'bg-cyan-500/15 border-cyan-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="font-bold">{sc.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 font-mono-tech">
                  Confidence: {sc.diagnosticConfidence} · {sc.zoneMdM} m MD
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono-tech text-cyan-400">{activeDiag.sourceRef}</div>
                <h3 className="text-base font-bold text-white">{activeDiag.title}</h3>
              </div>
              <span className="px-2.5 py-1 rounded-full border border-amber-500/50 bg-amber-500/15 text-amber-200 font-bold text-[10.5px]">
                Suspected · Confidence: {activeDiag.diagnosticConfidence}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">1. Observed Symptoms</div>
                <p className="text-slate-200 mt-1 leading-relaxed">{activeDiag.observedSymptoms}</p>
              </div>
              <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">2. Available Measurements</div>
                <p className="text-slate-200 mt-1 leading-relaxed">{activeDiag.availableMeasurements}</p>
              </div>
              <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">3. Possible Causes (Unconfirmed)</div>
                <ul className="list-disc list-inside text-amber-200 mt-1 space-y-1">
                  {activeDiag.possibleCauses.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">4. Supporting Evidence</div>
                <p className="text-slate-200 mt-1 leading-relaxed">{activeDiag.supportingEvidence}</p>
              </div>
              <div className="bg-rose-950/25 border border-rose-500/40 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-rose-300 uppercase">6. Safety Considerations</div>
                <p className="text-rose-100 mt-1 leading-relaxed">{activeDiag.safetyConsiderations}</p>
              </div>
              <div className="bg-emerald-950/25 border border-emerald-500/40 rounded-lg p-3">
                <div className="text-[10px] font-mono-tech text-emerald-300 uppercase">7–8. Review &amp; Verification Criteria</div>
                <p className="text-emerald-100 mt-1 leading-relaxed">{activeDiag.recommendedReview} <strong>Verify:</strong> {activeDiag.verificationCriteria}</p>
              </div>
            </div>

            {activeDiag.relatedAtt6Category && (
              <button
                type="button"
                onClick={() => onGoToAttachment6(activeDiag.relatedAtt6Category)}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/45 text-amber-200 font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Check Compatible Att. VI Tools ({activeDiag.relatedAtt6Category})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: 6-STAGE SEQUENTIAL DECISION ENGINE */}
      {activeTab === 'decision' && (
        <div className="space-y-4">
          {stageError && (
            <div className="bg-rose-950/40 border border-rose-500/55 rounded-xl px-4 py-2.5 text-xs text-rose-100 font-semibold">
              {stageError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {ATT7_DECISION_STAGES.map((st) => {
              const approved = workflow.approvedStages.includes(st.num);
              const unlocked = st.num === 1 || workflow.approvedStages.includes(st.num - 1);
              return (
                <div key={st.num} className={`bg-slate-900 border rounded-xl p-4 space-y-2.5 text-xs ${approved ? 'border-emerald-500/50' : unlocked ? 'border-slate-700' : 'border-slate-800 opacity-70'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                        <span>Stage {st.num} — {st.title}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400">{st.subtitle}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-mono-tech text-[10px] font-bold ${approved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                      {approved ? 'APPROVED' : unlocked ? 'OPEN' : 'HOLD'}
                    </span>
                  </div>

                  {/* Stage-Specific Form Controls */}
                  {st.num === 1 && (
                    <div className="space-y-2">
                      <input type="text" placeholder="Event summary (e.g. high tension at 3520 m)" value={workflow.stageForm.eventSummary} onChange={(e) => updateStageForm({ eventSummary: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                      <div className="flex gap-2 items-center">
                        <input type="text" placeholder="MD (m)" value={workflow.stageForm.eventDepthMdM} onChange={(e) => updateStageForm({ eventDepthMdM: e.target.value })} className="w-32 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
                        <label className="flex items-center gap-1.5 text-[11px] text-amber-200 cursor-pointer">
                          <input type="checkbox" checked={workflow.stageForm.sourcePresent} onChange={(e) => updateStageForm({ sourcePresent: e.target.checked })} className="accent-amber-400" />
                          Radioactive Source Downhole
                        </label>
                      </div>
                    </div>
                  )}

                  {st.num === 2 && (
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={workflow.stageForm.cableTensionVerified} onChange={(e) => updateStageForm({ cableTensionVerified: e.target.checked })} className="accent-cyan-400" /> Tension Verified</label>
                      <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={workflow.stageForm.depthTieInVerified} onChange={(e) => updateStageForm({ depthTieInVerified: e.target.checked })} className="accent-cyan-400" /> Depth Tie-In Verified</label>
                      <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={workflow.stageForm.mudRecordsChecked} onChange={(e) => updateStageForm({ mudRecordsChecked: e.target.checked })} className="accent-cyan-400" /> Mud Records Checked</label>
                    </div>
                  )}

                  {st.num === 3 && (
                    <div className="space-y-2">
                      <input type="text" placeholder="Wellbore & barrier condition notes..." value={workflow.stageForm.wellConditionNotes} onChange={(e) => updateStageForm({ wellConditionNotes: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                      <input type="text" placeholder="Surface equipment / rigging condition notes..." value={workflow.stageForm.equipmentConditionNotes} onChange={(e) => updateStageForm({ equipmentConditionNotes: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                    </div>
                  )}

                  {st.num === 4 && (
                    <div className="space-y-2">
                      <select value={workflow.stageForm.selectedDiagnosisId} onChange={(e) => updateStageForm({ selectedDiagnosisId: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
                        {ATT7_DIAGNOSTIC_SCENARIOS.map((d) => <option key={d.id} value={d.id}>{d.title} ({d.diagnosticConfidence})</option>)}
                      </select>
                      <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                        <input type="checkbox" checked={workflow.stageForm.diagnosisConfirmedByEngineer} onChange={(e) => updateStageForm({ diagnosisConfirmedByEngineer: e.target.checked })} className="accent-emerald-400" />
                        Engineer reviewed suspected vs confirmed evidence
                      </label>
                    </div>
                  )}

                  {st.num === 5 && (
                    <div className="space-y-2">
                      <select value={workflow.stageForm.selectedRecoveryOptionId} onChange={(e) => updateStageForm({ selectedRecoveryOptionId: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
                        {ATT7_RECOVERY_OPTIONS.map((r) => <option key={r.id} value={r.id}>{r.title} [{r.authority}]</option>)}
                      </select>
                      <input type="text" placeholder="Document engineering rationale & constraints..." value={workflow.stageForm.recoveryRationale} onChange={(e) => updateStageForm({ recoveryRationale: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                    </div>
                  )}

                  {st.num === 6 && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input type="text" placeholder="Qualified Reviewer Name" value={workflow.stageForm.reviewerName} onChange={(e) => updateStageForm({ reviewerName: e.target.value })} className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                        <select value={workflow.stageForm.finalStatus} onChange={(e) => updateStageForm({ finalStatus: e.target.value as Att7StageFormState['finalStatus'] })} className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white">
                          <option value="OPEN">OPEN</option>
                          <option value="HOLD">HOLD</option>
                          <option value="ESCALATED_COMPANY">ESCALATED</option>
                          <option value="RESOLVED_SIM">RESOLVED (SIM)</option>
                        </select>
                      </div>
                      <input type="text" placeholder="Verification & handover notes..." value={workflow.stageForm.verificationNotes} onChange={(e) => updateStageForm({ verificationNotes: e.target.value })} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-amber-200/80">Hold Point: {st.holdPointLabel}</span>
                    <div className="flex gap-1.5 shrink-0">
                      {approved && (
                        <button type="button" onClick={() => reassessFromStage(st.num)} className="px-2.5 py-1 rounded bg-slate-800 border border-slate-600 text-slate-200 text-[10.5px] cursor-pointer flex items-center gap-1">
                          <RotateCcw className="w-3 h-3" />
                          Reassess
                        </button>
                      )}
                      <button type="button" onClick={() => approveStage(st.num)} className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10.5px] cursor-pointer">
                        {approved ? 'Re-Verify' : 'Approve'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ATT. VI FISHING TOOLS COMPATIBILITY */}
      {activeTab === 'fishing' && (
        <FishingCompatibilityPanel
          calcs={workflow.calcs}
          onUpdate={(patch) => setWorkflow((prev) => ({ ...prev, calcs: { ...prev.calcs, ...patch } }))}
          onGoToAttachment6={onGoToAttachment6}
        />
      )}

      {/* TAB 5: ENGINEERING CALCULATIONS */}
      {activeTab === 'calcs' && (
        <EngineeringCalcsPanel
          calcs={workflow.calcs}
          onUpdate={(patch) => setWorkflow((prev) => ({ ...prev, calcs: { ...prev.calcs, ...patch } }))}
        />
      )}

      {/* TAB 6: 14-ROW VERBATIM SOURCE MATRIX + AUTHORITY DRILL */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white">Practice Drill — #{selectedComplex.num}: {selectedComplex.situation}</div>
              <span className={`px-2 py-0.5 rounded-full border font-bold text-[10.5px] ${PARTY_BADGE[selectedComplex.decisionParty]}`}>
                Authority: {selectedComplex.sourcePartyLabel}
              </span>
            </div>
            <p className="text-slate-300">{selectedComplex.procedure}</p>
            <div className="flex flex-wrap gap-2">
              {(['Contractor', 'Company/Contractor', 'Company'] as Att7DecisionParty[]).map((p) => (
                <button key={p} type="button" onClick={() => submitAuthorityDecision(p)} className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer ${PARTY_BADGE[p]}`}>{p}</button>
              ))}
            </div>
            {lastFeedback && (
              <div className={`px-3 py-2 rounded-lg border ${lastFeedback.correct ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200' : 'bg-rose-950/35 border-rose-500/45 text-rose-200'}`}>
                {lastFeedback.message}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white">All 14 Verbatim Attachment VII Rules (pp. 178–179)</h4>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {(['ALL', 'Contractor', 'Company/Contractor', 'Company'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => setPartyFilter(f)} className={`px-2.5 py-1 rounded border font-semibold cursor-pointer ${partyFilter === f ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>{f}</button>
                ))}
              </div>
            </div>
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-950 text-slate-400 font-mono-tech text-[10.5px]">
                <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Situation</th><th className="px-3 py-2">Authority</th><th className="px-3 py-2">Zone</th><th className="px-3 py-2">Ref</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredMatrix.map((item) => (
                  <tr key={item.id} onClick={() => { setSelectedComplexId(item.id); setLastFeedback(null); }} className={`cursor-pointer ${item.id === selectedComplexId ? 'bg-cyan-500/15' : 'hover:bg-slate-800/50'}`}>
                    <td className="px-3 py-2 font-mono-tech text-slate-400">{item.num}</td>
                    <td className="px-3 py-2 font-semibold text-white">{item.situation}</td>
                    <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${PARTY_BADGE[item.decisionParty]}`}>{item.sourcePartyLabel}</span></td>
                    <td className="px-3 py-2 font-mono-tech text-cyan-200">{item.zoneMdM} m</td>
                    <td className="px-3 py-2 font-mono-tech text-slate-500">{item.sourcePageRef}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: REPORT, AUDIT & TECHNICAL REFERENCES */}
      {activeTab === 'report' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" />Export Integrated Engineering Report</h4>
              <span className="text-xs font-mono-tech text-emerald-300 font-bold">{passedChecks}/{checks.length} Checks PASS · {workflow.approvedStages.length}/6 Stages</span>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button type="button" onClick={() => exportReport('md')} className="px-3 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 text-xs font-semibold text-cyan-200 cursor-pointer flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />Markdown (.md)</button>
              <button type="button" onClick={() => exportReport('html')} className="px-3 py-1.5 rounded-lg bg-sky-600/20 border border-sky-500/45 text-xs font-semibold text-sky-200 cursor-pointer flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />Print-Ready HTML</button>
              <button type="button" onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/45 text-xs font-semibold text-emerald-200 cursor-pointer flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" />Print / Save PDF</button>
              <button type="button" onClick={() => exportReport('json')} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-xs font-semibold text-slate-200 cursor-pointer flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />JSON Data</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10.5px]">
              {checks.map((c) => (
                <div key={c.id} className={`p-2 rounded-lg border ${c.passed ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-100' : 'bg-rose-950/30 border-rose-500/45 text-rose-100'}`}>
                  <strong>{c.label}:</strong> {c.detail}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-[11px]">
            <div className="text-xs font-bold text-white flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-cyan-400" />Authentic Technical References (SLB, Halliburton, Baker Hughes, Weatherford, NOV)</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {ATT7_TECHNICAL_REFERENCES.map((r) => (
                <div key={r.org} className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5">
                  <div className="font-bold text-cyan-300">{r.org}</div>
                  <div className="text-white font-medium">{r.doc}</div>
                  <div className="text-slate-400 mt-0.5">{r.scope}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button type="button" onClick={() => onGoToAttachment6()} className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/15 hover:bg-cyan-600/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
          <span>Back: Att. VI (Equipment)</span>
        </button>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onMarkReviewed} className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${review.reviewed ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>{review.reviewed ? 'ATT. VII REVIEWED' : 'MARK ATT. VII REVIEWED'}</span>
          </button>
          {review.reviewed && (
            <button type="button" onClick={onClearReview} className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer">Clear</button>
          )}
        </div>
        <span className="text-[11px] font-mono-tech text-emerald-400">
          BUCS-151H LIFECYCLE INTEGRATED · pp. 1–179
        </span>
      </footer>
    </main>
  );
};
