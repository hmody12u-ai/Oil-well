import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_FORMATIONS,
  BUCS151H_HOLE_SECTIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
  interpolateStationByMd,
} from '../../data/bucs151hWellModelData';
import { ATT6_FISHING_TOOLS, ATT6_TOTAL_H2S_UNITS } from '../../data/bucs151hAttachment6Data';
import { ATT7_COMPLEX_ITEMS } from '../../data/bucs151hAttachment7Data';
import { readAllLifecycleSnapshots } from '../attachment7/StuckWirelineIntegration';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type { ReviewRecord } from '../../types/module01';
import type {
  Att8CheckStatus,
  Att8HandoverGate,
  Att8PersistedHandover,
  Att8ReportVersion,
  Att8TabId,
} from '../../types/attachment8';
import {
  buildEngineeringIntegrityAudit,
  readAllPriorModuleStatuses,
  readAtt7WorkflowSummary,
} from './Attachment8DataBridge';
import { LiveWellMaster2D } from './LiveWellMaster2D';

const HANDOVER_STORAGE_KEY = 'bucs151h_attachment8_handover_v1';

const DEFAULT_HANDOVER: Att8PersistedHandover = {
  manualCheckedIds: [],
  handoverNotes: '',
  leadReviewerName: '',
  recommendations: '',
  reportVersions: [],
};

function loadHandoverState(): Att8PersistedHandover {
  try {
    const raw = window.localStorage.getItem(HANDOVER_STORAGE_KEY);
    if (!raw) return DEFAULT_HANDOVER;
    const p = JSON.parse(raw) as Partial<Att8PersistedHandover>;
    return {
      manualCheckedIds: Array.isArray(p.manualCheckedIds) ? p.manualCheckedIds : [],
      handoverNotes: typeof p.handoverNotes === 'string' ? p.handoverNotes : '',
      leadReviewerName: typeof p.leadReviewerName === 'string' ? p.leadReviewerName : '',
      recommendations: typeof p.recommendations === 'string' ? p.recommendations : '',
      reportVersions: Array.isArray(p.reportVersions) ? p.reportVersions : [],
    };
  } catch {
    return DEFAULT_HANDOVER;
  }
}

function triggerDownload(filename: string, content: string, mime: string) {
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

function escapeCsv(val: string | number | boolean | null | undefined): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statusBadgeClasses(status: Att8CheckStatus): string {
  switch (status) {
    case 'VERIFIED':
      return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300';
    case 'WARNING':
      return 'bg-amber-500/15 border-amber-500/40 text-amber-300';
    case 'FLAGGED':
      return 'bg-rose-500/20 border-rose-500/50 text-rose-200';
    default:
      return 'bg-slate-800 border-slate-600 text-slate-300';
  }
}

function StatusIcon({ status }: { status: Att8CheckStatus }) {
  if (status === 'VERIFIED') return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
  if (status === 'WARNING') return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
  if (status === 'FLAGGED') return <XCircle className="w-4 h-4 text-rose-400 shrink-0" />;
  return <Clock className="w-4 h-4 text-slate-400 shrink-0" />;
}

interface InspectorSelection {
  kind: 'formation' | 'casing' | 'hole' | 'target' | 'datum';
  id: string;
}

export interface Attachment8ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment7: () => void;
  onSwitchModule: (moduleId: string) => void;
}

const TABS: { id: Att8TabId; label: string; short: string }[] = [
  { id: 'wellview', label: 'Live Well 2D (Drilling)', short: 'Live Well' },
  { id: 'status', label: 'Final Well Status', short: 'Status' },
  { id: 'audit', label: 'Integrity Audit (10)', short: 'Audit' },
  { id: 'dossier', label: '14-Section Dossier', short: 'Dossier' },
  { id: 'handover', label: 'Handover System', short: 'Handover' },
  { id: 'export', label: 'Export & Versions', short: 'Export' },
];

export const Attachment8View: React.FC<Attachment8ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment7,
  onSwitchModule,
}) => {
  const { params, decisions } = useWellLifecycle();
  const [activeTab, setActiveTab] = useState<Att8TabId>('wellview');
  const [auditFilter, setAuditFilter] = useState<Att8CheckStatus | 'ALL'>('ALL');
  const [selection, setSelection] = useState<InspectorSelection>({ kind: 'target', id: 't2' });
  const [showCement, setShowCement] = useState(true);
  const [showFormations, setShowFormations] = useState(true);
  const [showTargets, setShowTargets] = useState(true);
  const [handover, setHandover] = useState<Att8PersistedHandover>(() => loadHandoverState());
  const [lastExportMsg, setLastExportMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(HANDOVER_STORAGE_KEY, JSON.stringify(handover));
    } catch {
      /* ignore storage errors */
    }
  }, [handover]);

  const snapshot = useMemo(() => readAllLifecycleSnapshots(), [refreshTick]);
  const priorModules = useMemo(() => readAllPriorModuleStatuses(), [refreshTick]);
  const wf7 = useMemo(() => readAtt7WorkflowSummary(), [refreshTick]);
  const auditChecks = useMemo(() => buildEngineeringIntegrityAudit(), [refreshTick]);

  const reviewedCount = priorModules.filter((m) => m.reviewed).length;
  const totalPrior = priorModules.length;
  const ch17Reviewed = priorModules.filter((m) => m.group === 'Chapters 1–17' && m.reviewed).length;
  const mod18Reviewed = priorModules.some((m) => m.id === 'module18' && m.reviewed);
  const appReviewed = priorModules.filter((m) => m.group === 'Appendices II–VII' && m.reviewed).length;

  const auditCounts = useMemo(() => {
    const counts = { VERIFIED: 0, WARNING: 0, PENDING: 0, FLAGGED: 0 };
    for (const c of auditChecks) counts[c.status] += 1;
    return counts;
  }, [auditChecks]);

  const filteredAudit = useMemo(
    () => (auditFilter === 'ALL' ? auditChecks : auditChecks.filter((c) => c.status === auditFilter)),
    [auditChecks, auditFilter]
  );

  const formationsNoTd = useMemo(() => BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker), []);

  const hasOpenStuckEvent = wf7.eventSummary.trim().length > 0 && wf7.finalStatus !== 'RESOLVED_SIM';
  const depthAuditPassed = auditChecks.find((c) => c.id === 'aud-depth')?.status === 'VERIFIED';
  const casingAuditPassed = auditChecks.find((c) => c.id === 'aud-casing')?.status === 'VERIFIED';
  const wirelineAuditPassed = auditChecks.find((c) => c.id === 'aud-wireline')?.status === 'VERIFIED';

  const handoverGates: Att8HandoverGate[] = useMemo(() => {
    const m = (id: string) => handover.manualCheckedIds.includes(id);
    return [
      {
        id: 'gate-datum',
        label: 'Depth Datum, Surface Coordinates & Trajectory Verified (RTKB/GL/TD)',
        required: true,
        autoDone: depthAuditPassed,
        manualDone: m('gate-datum'),
        note: `TD ${BUCS151H_SURFACE_DATUM.plannedTdMdM} m MD / ${BUCS151H_SURFACE_DATUM.plannedTdTvdM} m TVD`,
      },
      {
        id: 'gate-casing',
        label: 'Casing, Liner & Hole Section Geometry Reconciled',
        required: true,
        autoDone: casingAuditPassed,
        manualDone: m('gate-casing'),
        note: `${BUCS151H_HOLE_SECTIONS.length} hole sections & ${BUCS151H_CASING_SECTIONS.length} casing/liner strings`,
      },
      {
        id: 'gate-fluids-cmt',
        label: 'Drilling Fluids (Att. II) & Cementing (Att. III) Records Saved & Reviewed',
        required: true,
        autoDone: snapshot.att2Saved && snapshot.att3Saved,
        manualDone: m('gate-fluids-cmt'),
        note: `Att. II: ${snapshot.att2Saved ? 'Saved' : 'Pending'} · Att. III: ${snapshot.att3Saved ? 'Saved' : 'Pending'}`,
      },
      {
        id: 'gate-mudlog',
        label: 'Mud Logging & Formation Tops (Att. IV) Validated',
        required: true,
        autoDone: snapshot.att4Saved,
        manualDone: m('gate-mudlog'),
        note: `${formationsNoTd.length} predicted tops · Att. IV: ${snapshot.att4Saved ? 'Saved' : 'Pending'}`,
      },
      {
        id: 'gate-wireline',
        label: 'Wireline Calibrations & Log Acquisition (Att. V) Verified',
        required: true,
        autoDone: wirelineAuditPassed,
        manualDone: m('gate-wireline'),
        note: `Calibrations: ${snapshot.wlCalCount} · Curve rows: ${snapshot.wlCurvesCount}`,
      },
      {
        id: 'gate-equipment',
        label: 'Rig Equipment, Fishing Tools & H2S Safety Readiness (Att. VI)',
        required: true,
        autoDone: snapshot.fishReadyCount > 0 || snapshot.h2sReadyUnits > 0,
        manualDone: m('gate-equipment'),
        note: `Fishing ready: ${snapshot.fishReadyCount}/${ATT6_FISHING_TOOLS.length} · H2S units: ${snapshot.h2sReadyUnits}/${ATT6_TOTAL_H2S_UNITS}`,
      },
      {
        id: 'gate-complexes',
        label: 'No Unresolved Stuck-Wireline / Nuclear Source Incidents (Att. VII)',
        required: true,
        autoDone: !hasOpenStuckEvent && wf7.approvedStages.length === 6,
        manualDone: m('gate-complexes'),
        note: hasOpenStuckEvent
          ? `FLAGGED: Unresolved event "${wf7.eventSummary}"`
          : `Stages approved: ${wf7.approvedStages.length}/6`,
      },
      {
        id: 'gate-signoff',
        label: 'Lead Engineer Sign-Off & Handover Notes Completed',
        required: true,
        autoDone: handover.leadReviewerName.trim().length >= 3 && handover.handoverNotes.trim().length >= 10,
        manualDone: m('gate-signoff'),
        note: handover.leadReviewerName.trim()
          ? `Reviewer: ${handover.leadReviewerName.trim()}`
          : 'Enter lead reviewer name & notes',
      },
    ];
  }, [
    casingAuditPassed,
    depthAuditPassed,
    formationsNoTd.length,
    handover.handoverNotes,
    handover.leadReviewerName,
    handover.manualCheckedIds,
    hasOpenStuckEvent,
    snapshot,
    wf7.approvedStages.length,
    wf7.eventSummary,
    wirelineAuditPassed,
  ]);

  const gateComplete = (g: Att8HandoverGate) => g.autoDone && g.manualDone;
  const requiredCompleted = handoverGates.filter((g) => g.required && gateComplete(g)).length;
  const requiredTotal = handoverGates.filter((g) => g.required).length;
  const autoCompletedCount = handoverGates.filter((g) => g.autoDone).length;
  const isFlaggedBlocker = auditCounts.FLAGGED > 0 || hasOpenStuckEvent;
  const isReadyForHandover = requiredCompleted === requiredTotal && !isFlaggedBlocker;

  const toggleGate = (id: string) => {
    setHandover((prev) => {
      const exists = prev.manualCheckedIds.includes(id);
      return {
        ...prev,
        manualCheckedIds: exists
          ? prev.manualCheckedIds.filter((x) => x !== id)
          : [...prev.manualCheckedIds, id],
      };
    });
  };

  const dossierSections = useMemo(
    () => [
      {
        num: '01',
        title: 'Well Summary & Identification',
        tag: 'SOURCE_PROGRAM',
        body: [
          `Well Name: ${BUCS151H_SURFACE_DATUM.wellName} (${BUCS151H_SURFACE_DATUM.profile})`,
          `Field / Pad / Rig: ${BUCS151H_SURFACE_DATUM.field} · Pad ${BUCS151H_SURFACE_DATUM.pad} · Rig ${BUCS151H_SURFACE_DATUM.rig}`,
          `Coordinates (${BUCS151H_SURFACE_DATUM.crs}): E ${BUCS151H_SURFACE_DATUM.wellheadX} m, N ${BUCS151H_SURFACE_DATUM.wellheadY} m`,
          `Source Document: BUCS-151H Well Drilling Program (pp. 1–179, Attachments I–VII)`,
        ],
      },
      {
        num: '02',
        title: 'Drilling Objectives & Program Coverage',
        tag: 'INTEGRATED',
        body: [
          `Planned Horizontal Producer targeting Mishrif MB21 grainstone reservoir (${BUCS151H_SURFACE_DATUM.horizontalLengthSourceM} m horizontal section T1–T2).`,
          `Program Review Progress: ${reviewedCount}/${totalPrior} prior modules marked reviewed (Ch. 1–17: ${ch17Reviewed}/17 · Mod. 18: ${mod18Reviewed ? 'Yes' : 'No'} · Att. II–VII: ${appReviewed}/6).`,
        ],
      },
      {
        num: '03',
        title: 'Well Architecture & Hole Sections',
        tag: 'SOURCE_PROGRAM',
        body: BUCS151H_HOLE_SECTIONS.map(
          (h) => `${h.label} (${h.holeDiameterIn} / ${h.holeDiameterMm} mm): ${h.plannedStartMdM}–${h.plannedEndMdM} m MD · ${h.casingOrLiner}`
        ),
      },
      {
        num: '04',
        title: 'Casing & Liner Summary',
        tag: 'SOURCE_PROGRAM',
        body: BUCS151H_CASING_SECTIONS.map(
          (c) => `${c.sectionLabel}: ${c.odIn} ${c.weightPpf} ppf ${c.grade} ${c.connection}, ${c.topMdM}–${c.bottomMdM} m MD (ID ${c.idMm} mm)`
        ),
      },
      {
        num: '05',
        title: 'Cementing Summary (Att. III)',
        tag: snapshot.att3Saved ? 'USER_RECORD' : 'PENDING',
        body: [
          `Active Record: ${snapshot.att3Saved ? `${snapshot.cementJob} (${snapshot.cementDens})` : 'No user cementing snapshot saved yet.'}`,
          `Design References: 20" inner-string to GL · 13-3/8" single-stage to GL · 9-5/8" two-stage w/ DV collar @ ${BUCS151H_SURFACE_DATUM.dvCollarMdM} m MD · 7" liner ${BUCS151H_SURFACE_DATUM.linerHangerMdM}–${BUCS151H_SURFACE_DATUM.linerShoeMdM} m MD.`,
          `CBL/VDL & CBMT verification required per Table 12-2 prior to handover acceptance.`,
        ],
      },
      {
        num: '06',
        title: 'Drilling Fluids Summary (Att. II)',
        tag: snapshot.att2Saved ? 'USER_RECORD' : 'PROGRAM_DEFAULT',
        body: [
          `Saved Att. II Profile: ${snapshot.att2Saved ? `${snapshot.mudProfile} · MW ${snapshot.mudMw}` : 'No user mud test saved; program baseline active.'}`,
          `Shared Lifecycle Model Active MW: ${params.activeMudWeightGcm3.toFixed(2)} g/cm³ · Initial Pr: ${params.initialPressurePsig} psig · Current Pr: ${params.currentPressurePsig} psig.`,
        ],
      },
      {
        num: '07',
        title: 'Mud Logging Summary (Att. IV)',
        tag: snapshot.att4Saved ? 'USER_RECORD' : 'PENDING',
        body: [
          `Status: ${snapshot.att4Saved ? `Saved (Scenario: ${snapshot.mudLogScenario}, Total Gas: ${snapshot.mudLogGas})` : 'No user mud logging dataset saved yet.'}`,
          `Note: Predicted formation tops remain distinct from actual mud-logged tops until field cuttings are entered.`,
        ],
      },
      {
        num: '08',
        title: 'Geology & Formation Tops',
        tag: 'PREDICTED_TOPS',
        body: formationsNoTd
          .slice(0, 10)
          .map((f) => `${f.name}: ${f.topMdRtkb} m MD / ${f.topTvdRtkb} m TVD (${f.status})`)
          .concat([
            `... (${formationsNoTd.length} total tops mapped; primary pay Mishrif MB21: 4203.59–4563.87 m MD / 3844.7–3850.7 m TVD).`,
          ]),
      },
      {
        num: '09',
        title: 'Wireline Logging Summary (Att. V)',
        tag: wirelineAuditPassed ? 'USER_RECORD' : 'PENDING',
        body: [
          `Tools Ready: ${snapshot.wlToolsReady}/${snapshot.wlToolsTotal} · Calibration Entries: ${snapshot.wlCalCount} · Curve Rows: ${snapshot.wlCurvesCount}.`,
          `Current Tool Depth: ${snapshot.wlDepthMdM} m MD · Tension: ${snapshot.wlTensionKn} / ${snapshot.wlTensionLimitKn} kN · Source Loaded: ${snapshot.wlSourceLoaded ? 'YES' : 'NO'}.`,
        ],
      },
      {
        num: '10',
        title: 'Directional & Trajectory Summary',
        tag: 'SOURCE_PROGRAM',
        body: [
          `Datum: RTKB ${BUCS151H_SURFACE_DATUM.rtkbElevationM} m · GL ${BUCS151H_SURFACE_DATUM.glElevationM} m · RKB-GL ${BUCS151H_SURFACE_DATUM.rkbToGlM} m.`,
          `KOP: ${BUCS151H_SURFACE_DATUM.kopMdM} m MD · Max Inc: ${BUCS151H_SURFACE_DATUM.maxIncDeg}° · Horizontal Azimuth: ${BUCS151H_SURFACE_DATUM.horizontalAzimuthDeg}° · Total Disp: ${BUCS151H_SURFACE_DATUM.totalDisplacementM} m.`,
          ...BUCS151H_TARGETS.map((t) => `${t.code} (${t.label}): ${t.mdM} m MD / ${t.tvdM} m TVD, Inc ${t.incDeg}°, Azi ${t.aziDeg}°`),
        ],
      },
      {
        num: '11',
        title: 'Equipment & Safety Readiness (Att. VI)',
        tag: snapshot.att6Saved ? 'USER_RECORD' : 'PENDING',
        body: [
          `Fishing Tool Catalog: ${ATT6_FISHING_TOOLS.length} verbatim items (Marked Ready: ${snapshot.fishReadyCount}).`,
          `H2S / Protective Equipment: ${ATT6_TOTAL_H2S_UNITS} total units across 13 line items (Marked Ready: ${snapshot.h2sReadyUnits}).`,
        ],
      },
      {
        num: '12',
        title: 'Abnormal Events & Stuck-Wireline Log (Att. VII)',
        tag: hasOpenStuckEvent ? 'FLAGGED' : 'TRACKED',
        body: [
          `Source Complex Situation Matrix: ${ATT7_COMPLEX_ITEMS.length} verbatim items (pp. 178–179).`,
          `Workflow Decision Stages Approved: ${wf7.approvedStages.length}/6 · Logged Drills: ${wf7.decisionLogCount}.`,
          hasOpenStuckEvent
            ? `OPEN EXCEPTION: ${wf7.eventSummary} (Status: ${wf7.finalStatus}, Source downhole: ${wf7.sourcePresent ? 'YES' : 'NO'}).`
            : `No unresolved stuck-wireline exception currently open.`,
          `Lifecycle Decision Log Entries (Mod. 18): ${decisions.length}.`,
        ],
      },
      {
        num: '13',
        title: 'Outstanding Issues & Data Gaps',
        tag: auditCounts.FLAGGED > 0 ? 'FLAGGED' : auditCounts.PENDING > 0 ? 'PENDING' : 'CLEAR',
        body: auditChecks
          .filter((c) => c.status !== 'VERIFIED')
          .map((c) => `[${c.status}] ${c.title}: ${c.detail}`)
          .concat(
            auditChecks.every((c) => c.status === 'VERIFIED')
              ? ['All 10 automated engineering integrity checks are VERIFIED.']
              : []
          ),
      },
      {
        num: '14',
        title: 'Final Engineering Review & Handover Determination',
        tag: isReadyForHandover ? 'READY' : 'NOT_READY',
        body: [
          `Handover Status: ${isReadyForHandover ? 'READY FOR ENGINEERING HANDOVER' : 'NOT READY FOR HANDOVER (Incomplete verification gates or flagged exceptions)'}.`,
          `Required Gates Completed (Auto + Manual Sign-Off): ${requiredCompleted}/${requiredTotal}.`,
          `Lead Reviewer: ${handover.leadReviewerName.trim() || 'Not assigned yet'}.`,
          `Notes: ${handover.handoverNotes.trim() || 'None recorded.'}`,
          `Recommendations: ${handover.recommendations.trim() || 'None recorded.'}`,
        ],
      },
    ],
    [
      appReviewed,
      auditChecks,
      auditCounts.FLAGGED,
      auditCounts.PENDING,
      ch17Reviewed,
      decisions.length,
      formationsNoTd,
      handover.handoverNotes,
      handover.leadReviewerName,
      handover.recommendations,
      hasOpenStuckEvent,
      isReadyForHandover,
      mod18Reviewed,
      params.activeMudWeightGcm3,
      params.currentPressurePsig,
      params.initialPressurePsig,
      requiredCompleted,
      requiredTotal,
      reviewedCount,
      snapshot,
      totalPrior,
      wf7.approvedStages.length,
      wf7.decisionLogCount,
      wf7.eventSummary,
      wf7.finalStatus,
      wf7.sourcePresent,
      wirelineAuditPassed,
    ]
  );

  const buildConsolidatedJson = () => ({
    generatedAtIso: new Date().toISOString(),
    appendix: 'BUCS-151H Appendix VIII — Final Well Operations, Integration & Engineering Handover',
    provenanceNotice: 'Source program values are strictly separated from user-entered records, calculated parameters, and pending fields. Zero fictional field measurements fabricated.',
    surfaceDatum: BUCS151H_SURFACE_DATUM,
    targets: BUCS151H_TARGETS,
    holeSections: BUCS151H_HOLE_SECTIONS,
    casingSections: BUCS151H_CASING_SECTIONS,
    formations: formationsNoTd,
    trajectoryStationCount: BUCS151H_TRAJECTORY_STATIONS.length,
    sharedLifecycleParams: params,
    moduleReviewStatus: priorModules,
    lifecycleSnapshots: snapshot,
    att7Workflow: wf7,
    integrityAudit: auditChecks,
    handoverStatus: {
      isReadyForHandover,
      requiredCompleted,
      requiredTotal,
      isFlaggedBlocker,
      gates: handoverGates,
      leadReviewerName: handover.leadReviewerName,
      handoverNotes: handover.handoverNotes,
      recommendations: handover.recommendations,
    },
    dossierSections,
  });

  const buildMarkdownReport = () => {
    const lines: string[] = [
      `# BUCS-151H — Appendix VIII: Final Engineering Handover Dossier`,
      ``,
      `- **Generated:** ${new Date().toISOString()}`,
      `- **Well / Field:** ${BUCS151H_SURFACE_DATUM.wellName} — ${BUCS151H_SURFACE_DATUM.field}`,
      `- **Rig / Pad:** ${BUCS151H_SURFACE_DATUM.rig} / Pad ${BUCS151H_SURFACE_DATUM.pad}`,
      `- **Handover Status:** ${isReadyForHandover ? 'READY FOR ENGINEERING HANDOVER' : 'NOT READY FOR HANDOVER'}`,
      `- **Required Gates:** ${requiredCompleted}/${requiredTotal} · **Audit Verified:** ${auditCounts.VERIFIED}/10 · **Flagged:** ${auditCounts.FLAGGED}`,
      ``,
      `## Engineering Integrity Audit (10 Points)`,
      `| # | Check | Category | Status | Detail | Source |`,
      `|---|-------|----------|--------|--------|--------|`,
      ...auditChecks.map((c, idx) => `| ${idx + 1} | ${c.title} | ${c.category} | **${c.status}** | ${c.detail} | ${c.sourceRef} |`),
      ``,
    ];
    for (const s of dossierSections) {
      lines.push(`## ${s.num}. ${s.title} [${s.tag}]`);
      for (const b of s.body) lines.push(`- ${b}`);
      lines.push(``);
    }
    return lines.join('\n');
  };

  const buildCsvExport = () => {
    const rows: string[] = [
      ['Section', 'Item', 'Category/Tag', 'Status', 'Detail', 'Source/Note'].map(escapeCsv).join(','),
    ];
    for (const c of auditChecks) {
      rows.push(['Audit', c.title, c.category, c.status, c.detail, c.sourceRef].map(escapeCsv).join(','));
    }
    for (const m of priorModules) {
      rows.push(['Module Review', m.label, m.group, m.reviewed ? 'REVIEWED' : 'PENDING', m.reviewedAtIso ?? '—', m.id].map(escapeCsv).join(','));
    }
    for (const c of BUCS151H_CASING_SECTIONS) {
      rows.push([
        'Casing',
        c.sectionLabel,
        `${c.odIn} ${c.grade}`,
        c.status,
        `${c.topMdM}-${c.bottomMdM} m MD, ID ${c.idMm} mm`,
        c.cementMethod,
      ].map(escapeCsv).join(','));
    }
    for (const f of formationsNoTd) {
      rows.push([
        'Formation Top',
        f.name,
        f.group,
        f.status,
        `${f.topMdRtkb} m MD / ${f.topTvdRtkb} m TVD`,
        f.lithology,
      ].map(escapeCsv).join(','));
    }
    for (const g of handoverGates) {
      rows.push([
        'Handover Gate',
        g.label,
        g.required ? 'REQUIRED' : 'OPTIONAL',
        gateComplete(g) ? 'COMPLETE' : g.autoDone ? 'AUTO_ONLY' : 'INCOMPLETE',
        g.note,
        `Manual=${g.manualDone}`,
      ].map(escapeCsv).join(','));
    }
    // Prepend UTF-8 BOM for clean Excel opening
    return `\uFEFF${rows.join('\r\n')}`;
  };

  const buildHtmlReport = () => {
    const secHtml = dossierSections
      .map(
        (s) => `
      <section style="margin:18px 0;padding:14px;border:1px solid #cbd5e1;border-radius:8px;page-break-inside:avoid;">
        <h2 style="margin:0 0 8px 0;font-size:15px;color:#0f172a;">${escapeHtml(s.num)}. ${escapeHtml(s.title)} <span style="font-size:11px;color:#475569;font-weight:normal;">[${escapeHtml(s.tag)}]</span></h2>
        <ul style="margin:0;padding-left:18px;font-size:12px;color:#1e293b;line-height:1.5;">
          ${s.body.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </section>`
      )
      .join('');
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>BUCS-151H Appendix VIII — Final Engineering Handover</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0f172a; max-width: 960px; margin: 24px auto; padding: 0 20px; }
  header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
  .badge { display:inline-block; padding:4px 10px; border-radius:4px; font-size:12px; font-weight:700; background:${isReadyForHandover ? '#dcfce7' : '#fef3c7'}; color:${isReadyForHandover ? '#166534' : '#92400e'}; }
  table { width:100%; border-collapse:collapse; font-size:11px; margin-top:8px; }
  th, td { border:1px solid #cbd5e1; padding:6px 8px; text-align:left; vertical-align:top; }
  th { background:#f1f5f9; }
</style>
</head>
<body>
<header>
  <h1 style="margin:0 0 6px 0;font-size:20px;">BUCS-151H — Appendix VIII: Final Engineering Handover Dossier</h1>
  <div style="font-size:12px;color:#475569;">${escapeHtml(BUCS151H_SURFACE_DATUM.field)} · Pad ${escapeHtml(BUCS151H_SURFACE_DATUM.pad)} · Rig ${escapeHtml(BUCS151H_SURFACE_DATUM.rig)} · Generated ${escapeHtml(new Date().toISOString())}</div>
  <div style="margin-top:8px;"><span class="badge">${isReadyForHandover ? 'READY FOR ENGINEERING HANDOVER' : 'NOT READY FOR HANDOVER'}</span></div>
</header>
<h2 style="font-size:15px;">10-Point Engineering Integrity Audit</h2>
<table>
  <thead><tr><th>#</th><th>Check</th><th>Status</th><th>Detail</th><th>Source</th></tr></thead>
  <tbody>
    ${auditChecks.map((c, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(c.title)}</td><td><strong>${escapeHtml(c.status)}</strong></td><td>${escapeHtml(c.detail)}</td><td>${escapeHtml(c.sourceRef)}</td></tr>`).join('')}
  </tbody>
</table>
${secHtml}
</body>
</html>`;
  };

  const recordVersionAndExport = (format: Att8ReportVersion['format'], summary: string, action: () => void) => {
    const nextMinor = handover.reportVersions.length;
    const versionLabel = `v1.${nextMinor}`;
    const entry: Att8ReportVersion = {
      id: `rep-${Date.now()}`,
      versionLabel,
      generatedAtIso: new Date().toISOString(),
      format,
      summary,
    };
    setHandover((prev) => ({
      ...prev,
      reportVersions: [entry, ...prev.reportVersions].slice(0, 30),
    }));
    action();
    setLastExportMsg(`Exported ${format} snapshot as ${versionLabel} (${summary}).`);
  };

  // --- SVG Well Cross-Section Coordinate Mapping ---
  const svgW = 860;
  const svgH = 540;
  const padL = 132;
  const padR = 54;
  const padT = 56;
  const padB = 46;
  const maxTvd = 4020;
  const maxVsect = 1040;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const mapX = (vsect: number) => padL + 42 + (Math.max(0, vsect) / maxVsect) * (plotW - 58);
  const mapY = (tvd: number) => padT + (Math.max(0, tvd) / maxTvd) * plotH;

  const trajectoryPath = useMemo(() => {
    return BUCS151H_TRAJECTORY_STATIONS.map(
      (st, i) => `${i === 0 ? 'M' : 'L'} ${mapX(st.vsect).toFixed(1)} ${mapY(st.tvd).toFixed(1)}`
    ).join(' ');
  }, []);

  const buildIntervalPath = (startMd: number, endMd: number, samples = 24) => {
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const md = startMd + ((endMd - startMd) * i) / samples;
      const st = interpolateStationByMd(md);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(st.vsect).toFixed(1)} ${mapY(st.tvd).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const inspectedDetails = useMemo(() => {
    if (selection.kind === 'formation') {
      const f = formationsNoTd.find((x) => x.id === selection.id) ?? formationsNoTd[0];
      return {
        title: f.name,
        badge: f.isMainTarget ? 'PRIMARY PAY (PREDICTED)' : 'PREDICTED TOP',
        rows: [
          ['Group / Era', `${f.group} · ${f.era}`],
          ['Top MD / TVD', `${f.topMdRtkb ?? '—'} m / ${f.topTvdRtkb ?? '—'} m`],
          ['Base MD / TVD', `${f.baseMdRtkb ?? '—'} m / ${f.baseTvdRtkb ?? '—'} m`],
          ['Lithology', f.lithology],
          ['Status', f.status],
        ],
        note: f.notes ?? 'Predicted top from BUCS-151H Table 3-2; confirm against mud logs and wireline picks.',
      };
    }
    if (selection.kind === 'casing') {
      const c = BUCS151H_CASING_SECTIONS.find((x) => x.id === selection.id) ?? BUCS151H_CASING_SECTIONS[0];
      return {
        title: c.sectionLabel,
        badge: 'SOURCE_PROGRAM',
        rows: [
          ['OD / Hole Size', `${c.odIn} (${c.odMm} mm) in ${c.holeSizeIn}`],
          ['Interval (MD)', `${c.topMdM} – ${c.bottomMdM} m (${c.lengthM} m)`],
          ['Weight / Grade / Conn', `${c.weightPpf} ppf · ${c.grade} · ${c.connection}`],
          ['Steel ID / Drift', `${c.idMm} mm / ${c.driftMm ? `${c.driftMm} mm` : c.driftIn}`],
          ['Cementing', c.cementMethod],
          ['TOC', c.tocLabel],
        ],
        note: c.notes ?? 'Verified from BUCS-151H Section 5 Figure 5-1 & Table 5-3.',
      };
    }
    if (selection.kind === 'hole') {
      const h = BUCS151H_HOLE_SECTIONS.find((x) => x.id === selection.id) ?? BUCS151H_HOLE_SECTIONS[0];
      return {
        title: h.label,
        badge: 'SOURCE_PROGRAM',
        rows: [
          ['Diameter', `${h.holeDiameterIn} (${h.holeDiameterMm} mm)`],
          ['Planned Interval', `${h.plannedStartMdM} – ${h.plannedEndMdM} m MD`],
          ['Shoe MD', h.shoeDepthMdM ? `${h.shoeDepthMdM} m MD` : 'Open-hole (none)'],
          ['Cemented', h.cementedIntervalText],
          ['Open-Hole', h.openHoleIntervalText],
          ['Clearance', h.radialClearanceText],
        ],
        note: h.notes ?? 'Geometry linked to BUCS-151H Section 5 architecture.',
      };
    }
    if (selection.kind === 'datum') {
      return {
        title: `Wellhead & Surface Datum (${BUCS151H_SURFACE_DATUM.wellName})`,
        badge: 'SOURCE_PROGRAM',
        rows: [
          ['CRS', BUCS151H_SURFACE_DATUM.crs],
          ['Easting / Northing', `${BUCS151H_SURFACE_DATUM.wellheadX} E / ${BUCS151H_SURFACE_DATUM.wellheadY} N`],
          ['RTKB / GL', `${BUCS151H_SURFACE_DATUM.rtkbElevationM} m / ${BUCS151H_SURFACE_DATUM.glElevationM} m`],
          ['RKB–GL Offset', `${BUCS151H_SURFACE_DATUM.rkbToGlM} m`],
          ['Pad / Rig', `${BUCS151H_SURFACE_DATUM.pad} / ${BUCS151H_SURFACE_DATUM.rig}`],
        ],
        note: 'All chapter & appendix depths are referenced to this shared RTKB datum.',
      };
    }
    const t = BUCS151H_TARGETS.find((x) => x.id === selection.id) ?? BUCS151H_TARGETS[1];
    return {
      title: `${t.code} — ${t.label}`,
      badge: 'PLANNED TARGET',
      rows: [
        ['Formation', t.formation],
        ['MD / TVD', `${t.mdM} m / ${t.tvdM} m`],
        ['Inclination / Azimuth', `${t.incDeg}° / ${t.aziDeg}°`],
        ['UTM (E / N)', `${t.xM} m / ${t.yM} m`],
        ['Vertical Section', `${t.vsectM} m`],
      ],
      note: 'Final horizontal target coordinates from BUCS-151H Table 4-3.',
    };
  }, [formationsNoTd, selection]);

  return (
    <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-5 space-y-4">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-slate-700/80 rounded-2xl p-4 lg:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech uppercase tracking-wider">
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/45 text-emerald-300 font-bold">
                Appendix VIII · Final Handover
              </span>
              <span className="text-slate-400">
                {BUCS151H_SURFACE_DATUM.wellName} · {BUCS151H_SURFACE_DATUM.field}
              </span>
            </div>
            <h2 className="text-lg lg:text-xl font-bold text-white">
              Final Well Operations, Lifecycle Integration & Engineering Handover
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl">
              Consolidates Chapters 1–17, Module 18 Lifecycle, and Appendices II–VII into one auditable handover workspace.
              Source program data, user-entered field inputs, calculated outputs, and pending verification gaps remain strictly separated.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 print:hidden">
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                isReadyForHandover
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : isFlaggedBlocker
                  ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                  : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
              }`}
            >
              {isReadyForHandover ? (
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-300" />
              )}
              <span>
                {isReadyForHandover
                  ? 'READY FOR HANDOVER'
                  : isFlaggedBlocker
                  ? 'BLOCKED — FLAGGED EXCEPTION'
                  : 'NOT READY FOR HANDOVER'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Refresh Live Database
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 mt-4">
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Planned TD</div>
            <div className="text-sm font-bold text-white font-mono-tech mt-0.5">
              {BUCS151H_SURFACE_DATUM.plannedTdMdM} m
            </div>
            <div className="text-[10px] text-slate-400">TVD {BUCS151H_SURFACE_DATUM.plannedTdTvdM} m</div>
          </div>
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Datum RTKB / GL</div>
            <div className="text-sm font-bold text-white font-mono-tech mt-0.5">
              {BUCS151H_SURFACE_DATUM.rtkbElevationM} / {BUCS151H_SURFACE_DATUM.glElevationM} m
            </div>
            <div className="text-[10px] text-slate-400">UTM 38N</div>
          </div>
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Modules Reviewed</div>
            <div className="text-sm font-bold text-cyan-300 font-mono-tech mt-0.5">
              {reviewedCount} / {totalPrior}
            </div>
            <div className="text-[10px] text-slate-400">Ch.{ch17Reviewed}/17 · App.{appReviewed}/6</div>
          </div>
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Integrity Audit</div>
            <div className="text-sm font-bold text-emerald-300 font-mono-tech mt-0.5">
              {auditCounts.VERIFIED} / 10
            </div>
            <div className="text-[10px] text-slate-400">
              {auditCounts.PENDING} pend · {auditCounts.WARNING} warn · {auditCounts.FLAGGED} flag
            </div>
          </div>
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Handover Gates</div>
            <div className="text-sm font-bold text-amber-300 font-mono-tech mt-0.5">
              {requiredCompleted} / {requiredTotal}
            </div>
            <div className="text-[10px] text-slate-400">Auto ready: {autoCompletedCount}/{requiredTotal}</div>
          </div>
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Saved Versions</div>
            <div className="text-sm font-bold text-white font-mono-tech mt-0.5">
              {handover.reportVersions.length}
            </div>
            <div className="text-[10px] text-slate-400">
              {handover.reportVersions[0]?.versionLabel ?? 'No exports yet'}
            </div>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <div className="flex flex-wrap gap-1.5 mt-4 border-t border-slate-800 pt-3 print:hidden">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.short}</span>
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: FINAL WELL STATUS */}
      {activeTab === 'status' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Core Identity */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Well Identity & Coordinates</div>
              <dl className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                <dt className="text-slate-400">Well Name</dt>
                <dd className="text-white font-mono-tech font-semibold">{BUCS151H_SURFACE_DATUM.wellName}</dd>
                <dt className="text-slate-400">Oilfield</dt>
                <dd className="text-white">{BUCS151H_SURFACE_DATUM.field}</dd>
                <dt className="text-slate-400">Pad / Rig</dt>
                <dd className="text-white font-mono-tech">{BUCS151H_SURFACE_DATUM.pad} / {BUCS151H_SURFACE_DATUM.rig}</dd>
                <dt className="text-slate-400">CRS</dt>
                <dd className="text-slate-200">{BUCS151H_SURFACE_DATUM.crs}</dd>
                <dt className="text-slate-400">Surface E / N</dt>
                <dd className="text-cyan-300 font-mono-tech">{BUCS151H_SURFACE_DATUM.wellheadX} / {BUCS151H_SURFACE_DATUM.wellheadY}</dd>
                <dt className="text-slate-400">RTKB / GL</dt>
                <dd className="text-white font-mono-tech">{BUCS151H_SURFACE_DATUM.rtkbElevationM} m / {BUCS151H_SURFACE_DATUM.glElevationM} m</dd>
                <dt className="text-slate-400">Planned TD (MD/TVD)</dt>
                <dd className="text-amber-300 font-mono-tech">{BUCS151H_SURFACE_DATUM.plannedTdMdM} / {BUCS151H_SURFACE_DATUM.plannedTdTvdM} m</dd>
                <dt className="text-slate-400">KOP / Max Inc</dt>
                <dd className="text-white font-mono-tech">{BUCS151H_SURFACE_DATUM.kopMdM} m / {BUCS151H_SURFACE_DATUM.maxIncDeg}°</dd>
              </dl>
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                Provenance: <span className="text-emerald-300 font-semibold">SOURCE_PROGRAM</span> (BUCS-151H Sections 1, 4 & 5)
              </div>
            </div>

            {/* Operational Snapshots */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 lg:col-span-2">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Live Cross-Appendix Operational Snapshot
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. II · Fluids</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${snapshot.att2Saved ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                      {snapshot.att2Saved ? 'SAVED' : 'DEFAULT'}
                    </span>
                  </div>
                  <div className="text-slate-300">{snapshot.mudProfile}</div>
                  <div className="text-slate-400 font-mono-tech text-[11px]">MW: {snapshot.mudMw}</div>
                </div>
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. III · Cement</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${snapshot.att3Saved ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                      {snapshot.att3Saved ? 'SAVED' : 'PENDING'}
                    </span>
                  </div>
                  <div className="text-slate-300">{snapshot.cementJob}</div>
                  <div className="text-slate-400 font-mono-tech text-[11px]">Dens: {snapshot.cementDens}</div>
                </div>
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. IV · Mud Log</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${snapshot.att4Saved ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                      {snapshot.att4Saved ? 'SAVED' : 'PENDING'}
                    </span>
                  </div>
                  <div className="text-slate-300">Scenario: {snapshot.mudLogScenario}</div>
                  <div className="text-slate-400 font-mono-tech text-[11px]">Total Gas: {snapshot.mudLogGas}</div>
                </div>
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. V · Wireline</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${wirelineAuditPassed ? statusBadgeClasses('VERIFIED') : snapshot.att5Saved ? statusBadgeClasses('WARNING') : statusBadgeClasses('PENDING')}`}>
                      {wirelineAuditPassed ? 'VERIFIED' : snapshot.att5Saved ? 'PARTIAL' : 'PENDING'}
                    </span>
                  </div>
                  <div className="text-slate-300">Tools {snapshot.wlToolsReady}/{snapshot.wlToolsTotal} · Cal {snapshot.wlCalCount}</div>
                  <div className="text-slate-400 font-mono-tech text-[11px]">Curves: {snapshot.wlCurvesCount} · MD {snapshot.wlDepthMdM} m</div>
                </div>
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. VI · Equipment</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${snapshot.fishReadyCount > 0 || snapshot.h2sReadyUnits > 0 ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                      {snapshot.fishReadyCount > 0 || snapshot.h2sReadyUnits > 0 ? 'VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                  <div className="text-slate-300">Fish: {snapshot.fishReadyCount}/{ATT6_FISHING_TOOLS.length} ready</div>
                  <div className="text-slate-400 font-mono-tech text-[11px]">H2S: {snapshot.h2sReadyUnits}/{ATT6_TOTAL_H2S_UNITS} units</div>
                </div>
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Att. VII · Complexes</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${hasOpenStuckEvent ? statusBadgeClasses('FLAGGED') : wf7.approvedStages.length === 6 ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                      {hasOpenStuckEvent ? 'FLAGGED' : wf7.approvedStages.length === 6 ? 'VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                  <div className="text-slate-300">Stages: {wf7.approvedStages.length}/6 · Drills: {wf7.decisionLogCount}</div>
                  <div className="text-slate-400 text-[11px] truncate">
                    {hasOpenStuckEvent ? `OPEN: ${wf7.eventSummary}` : 'No open stuck event'}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 pt-1">
                Active Reservoir Model (Mod. 18): MW <strong className="text-slate-200">{params.activeMudWeightGcm3.toFixed(2)} g/cm³</strong> · Initial Pressure <strong className="text-slate-200">{params.initialPressurePsig} psig</strong> · Current Pressure <strong className="text-slate-200">{params.currentPressurePsig} psig</strong>.
              </div>
            </div>
          </div>

          {/* All 24 Prior Modules Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-white">
                Complete Program Integration Index ({reviewedCount}/{totalPrior} Reviewed)
              </div>
              <span className="text-[11px] text-slate-400">Click any module or appendix to open its workspace</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
              {priorModules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSwitchModule(m.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer hover:border-cyan-400/60 group ${
                    m.reviewed
                      ? 'bg-emerald-950/25 border-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-white truncate">{m.label}</span>
                    <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                  </div>
                  <div className={`text-[10px] font-mono-tech mt-1 ${m.reviewed ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {m.reviewed ? 'REVIEWED' : 'PENDING'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Hole Sections & Predicted Formation Tops Preview */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-x-auto">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
                Hole Sections & Casing/Cementing Records
              </div>
              <table className="w-full text-[11px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400">
                    <th className="py-1.5 pr-2">Section</th>
                    <th className="py-1.5 pr-2">MD Interval</th>
                    <th className="py-1.5 pr-2">Shoe MD</th>
                    <th className="py-1.5">Cementing Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {BUCS151H_HOLE_SECTIONS.map((h) => (
                    <tr key={h.id}>
                      <td className="py-2 pr-2 font-semibold text-white">{h.holeDiameterIn}</td>
                      <td className="py-2 pr-2 font-mono-tech">{h.plannedStartMdM}–{h.plannedEndMdM} m</td>
                      <td className="py-2 pr-2 font-mono-tech">{h.shoeDepthMdM ? `${h.shoeDepthMdM} m` : 'OH'}</td>
                      <td className="py-2 text-slate-300">{h.cementedIntervalText}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-x-auto max-h-[300px]">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-2.5">
                Predicted Formation Tops (Table 3-2 · Not Actual Logged Tops)
              </div>
              <table className="w-full text-[11px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400">
                    <th className="py-1.5 pr-2">Formation</th>
                    <th className="py-1.5 pr-2">Top MD</th>
                    <th className="py-1.5 pr-2">Top TVD</th>
                    <th className="py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {formationsNoTd.map((f) => (
                    <tr key={f.id} className={f.isMainTarget ? 'bg-amber-500/10' : ''}>
                      <td className="py-1.5 pr-2 font-semibold text-white">{f.name}</td>
                      <td className="py-1.5 pr-2 font-mono-tech">{f.topMdRtkb ?? '—'} m</td>
                      <td className="py-1.5 pr-2 font-mono-tech">{f.topTvdRtkb ?? '—'} m</td>
                      <td className="py-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] border ${f.isMainTarget ? 'bg-amber-500/20 border-amber-500/45 text-amber-200' : 'bg-slate-800 border-slate-700 text-slate-300'}`}>
                          {f.isMainTarget ? 'Pay (Predicted)' : f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 10-POINT ENGINEERING INTEGRITY AUDIT */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">10-Point Automated Engineering Integrity Audit</h3>
              <p className="text-xs text-slate-400">
                Read-only verification across all chapters and appendices. No source record is modified by this audit.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'VERIFIED', 'WARNING', 'PENDING', 'FLAGGED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAuditFilter(st)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    auditFilter === st
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {st} {st === 'ALL' ? `(${auditChecks.length})` : `(${auditCounts[st]})`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredAudit.map((check) => (
              <div
                key={check.id}
                className={`rounded-2xl border p-4 space-y-2 ${
                  check.status === 'FLAGGED'
                    ? 'bg-rose-950/25 border-rose-500/50'
                    : check.status === 'WARNING'
                    ? 'bg-amber-950/20 border-amber-500/40'
                    : check.status === 'VERIFIED'
                    ? 'bg-emerald-950/15 border-emerald-500/35'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <StatusIcon status={check.status} />
                    <div>
                      <div className="text-xs font-bold text-white">{check.title}</div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">{check.category}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold shrink-0 ${statusBadgeClasses(check.status)}`}>
                    {check.status}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{check.detail}</p>
                <div className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-2 flex flex-wrap justify-between gap-2">
                  <span><strong className="text-slate-300">Significance:</strong> {check.significance}</span>
                  <span className="font-mono-tech text-cyan-400">{check.sourceRef}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1 (DEFAULT): LIVE ANIMATED 2D OIL WELL */}
      {activeTab === 'wellview' && (
        <LiveWellMaster2D
          reducedMotion={reducedMotion}
          onSwitchModule={onSwitchModule}
        />
      )}

      {/* TAB 4: 14-SECTION ENGINEERING DOSSIER */}
      {activeTab === 'dossier' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                Consolidated 14-Section Final Engineering Dossier
              </h3>
              <p className="text-xs text-slate-400">
                Complete auditable summary compiled live from BUCS-151H source data and saved user records.
              </p>
            </div>
            <button
              type="button"
              onClick={() => recordVersionAndExport('PDF', 'Printed 14-section dossier PDF view', () => window.print())}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/45 text-xs font-semibold text-emerald-200 cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dossierSections.map((s) => (
              <article key={s.num} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">
                    <span className="text-emerald-400 font-mono-tech mr-1.5">{s.num}.</span>
                    {s.title}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded border text-[9.5px] font-bold shrink-0 ${
                      s.tag === 'FLAGGED' || s.tag === 'NOT_READY'
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                        : s.tag === 'PENDING'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {s.tag}
                  </span>
                </div>
                <ul className="space-y-1 text-[11.5px] text-slate-300 list-disc pl-4 leading-relaxed">
                  {s.body.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: HANDOVER SYSTEM */}
      {activeTab === 'handover' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                  8-Gate Final Engineering Handover Checklist
                </h3>
                <p className="text-xs text-slate-400">
                  Both live automated verification AND manual engineer sign-off are required for each gate. No false readiness is allowed.
                </p>
              </div>
              <span className="text-xs font-mono-tech font-bold text-amber-300">
                {requiredCompleted}/{requiredTotal} Complete
              </span>
            </div>

            <div className="space-y-2">
              {handoverGates.map((g) => {
                const done = gateComplete(g);
                return (
                  <label
                    key={g.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      done
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : g.autoDone
                        ? 'bg-slate-950/80 border-cyan-500/35'
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={g.manualDone}
                      onChange={() => toggleGate(g.id)}
                      className="mt-1 accent-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{g.label}</span>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold">
                          <span className={`px-1.5 py-0.5 rounded border ${g.autoDone ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                            AUTO: {g.autoDone ? 'PASS' : 'PENDING'}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded border ${g.manualDone ? statusBadgeClasses('VERIFIED') : statusBadgeClasses('PENDING')}`}>
                            SIGN-OFF: {g.manualDone ? 'YES' : 'NO'}
                          </span>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{g.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Handover Sign-Off & Notes
            </h4>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Lead Reviewer Name</label>
                <input
                  type="text"
                  value={handover.leadReviewerName}
                  onChange={(e) => setHandover((p) => ({ ...p, leadReviewerName: e.target.value }))}
                  placeholder="Enter engineer name..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Handover Notes & Exceptions</label>
                <textarea
                  rows={4}
                  value={handover.handoverNotes}
                  onChange={(e) => setHandover((p) => ({ ...p, handoverNotes: e.target.value }))}
                  placeholder="Summarize operational status, open exceptions, and verification gaps..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Recommendations for Completion / Production</label>
                <textarea
                  rows={3}
                  value={handover.recommendations}
                  onChange={(e) => setHandover((p) => ({ ...p, recommendations: e.target.value }))}
                  placeholder="e.g. Confirm CBL/VDL & CBMT, verify Mishrif MB21 picks, close Att. VII logs..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 text-xs space-y-1 ${
                isReadyForHandover
                  ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-100'
                  : 'bg-amber-950/25 border-amber-500/45 text-amber-100'
              }`}
            >
              <div className="font-bold">
                {isReadyForHandover
                  ? 'READY FOR ENGINEERING HANDOVER'
                  : isFlaggedBlocker
                  ? 'HANDOVER BLOCKED — FLAGGED EXCEPTION'
                  : 'NOT READY FOR HANDOVER'}
              </div>
              <p className="text-[11px] opacity-90">
                {isReadyForHandover
                  ? 'All 8 required gates are auto-verified and signed off, with zero flagged exceptions.'
                  : `Complete all remaining required gates (${requiredTotal - requiredCompleted} left) and resolve any flagged Attachment VII events before final handover sign-off.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: EXPORT & VERSIONED DOCUMENT MANAGEMENT */}
      {activeTab === 'export' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold text-white">Export Complete BUCS-151H Handover Package</h3>
            <p className="text-xs text-slate-400">
              Every export logs an immutable version entry (`v1.0`, `v1.1`, ...) inside local handover history. Excel CSV includes UTF-8 BOM encoding.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  recordVersionAndExport('PDF', 'Print / Save PDF of Final Handover Dossier', () => window.print())
                }
                className="px-3.5 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/50 text-xs font-semibold text-emerald-200 cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() =>
                  recordVersionAndExport('CSV', 'Excel-compatible UTF-8 CSV ledger', () =>
                    triggerDownload('BUCS-151H_AppendixVIII_Handover.csv', buildCsvExport(), 'text/csv;charset=utf-8')
                  )
                }
                className="px-3.5 py-2 rounded-lg bg-teal-600/20 border border-teal-500/50 text-xs font-semibold text-teal-200 cursor-pointer flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Excel CSV (.csv)
              </button>
              <button
                type="button"
                onClick={() =>
                  recordVersionAndExport('MD', '14-Section Markdown handover report', () =>
                    triggerDownload('BUCS-151H_AppendixVIII_Handover.md', buildMarkdownReport(), 'text/markdown;charset=utf-8')
                  )
                }
                className="px-3.5 py-2 rounded-lg bg-cyan-600/20 border border-cyan-500/50 text-xs font-semibold text-cyan-200 cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                Markdown (.md)
              </button>
              <button
                type="button"
                onClick={() =>
                  recordVersionAndExport('HTML', 'Standalone Print-Ready HTML dossier', () =>
                    triggerDownload('BUCS-151H_AppendixVIII_Handover.html', buildHtmlReport(), 'text/html;charset=utf-8')
                  )
                }
                className="px-3.5 py-2 rounded-lg bg-sky-600/20 border border-sky-500/50 text-xs font-semibold text-sky-200 cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Print-Ready HTML
              </button>
              <button
                type="button"
                onClick={() =>
                  recordVersionAndExport('JSON', 'Consolidated BUCS-151H lifecycle JSON archive', () =>
                    triggerDownload(
                      'BUCS-151H_AppendixVIII_Archive.json',
                      JSON.stringify(buildConsolidatedJson(), null, 2),
                      'application/json;charset=utf-8'
                    )
                  )
                }
                className="px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-600 text-xs font-semibold text-slate-200 cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Consolidated JSON
              </button>
            </div>
            {lastExportMsg && (
              <div className="text-xs text-emerald-300 bg-emerald-950/25 border border-emerald-500/35 rounded-lg px-3 py-2">
                {lastExportMsg}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Versioned Export History ({handover.reportVersions.length})
              </h4>
              {handover.reportVersions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHandover((p) => ({ ...p, reportVersions: [] }))}
                  className="text-[11px] text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  Clear Log
                </button>
              )}
            </div>
            {handover.reportVersions.length === 0 ? (
              <div className="text-xs text-slate-400 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                No handover exports recorded yet. Export a PDF, CSV, Markdown, HTML, or JSON snapshot above to start version tracking.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400">
                      <th className="py-1.5 pr-3">Version</th>
                      <th className="py-1.5 pr-3">Format</th>
                      <th className="py-1.5 pr-3">Timestamp (UTC)</th>
                      <th className="py-1.5">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {handover.reportVersions.map((v) => (
                      <tr key={v.id}>
                        <td className="py-1.5 pr-3 font-mono-tech font-bold text-emerald-300">{v.versionLabel}</td>
                        <td className="py-1.5 pr-3 font-mono-tech text-cyan-300">{v.format}</td>
                        <td className="py-1.5 pr-3 font-mono-tech text-slate-400">{v.generatedAtIso.replace('T', ' ').slice(0, 19)}</td>
                        <td className="py-1.5">{v.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={onGoToAttachment7}
          className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/15 hover:bg-cyan-600/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back: Att. VII (Complexes)</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkReviewed}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              review.reviewed
                ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{review.reviewed ? 'ATT. VIII REVIEWED' : 'MARK ATT. VIII REVIEWED'}</span>
          </button>
          {review.reviewed && (
            <button
              type="button"
              onClick={onClearReview}
              className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <span className="text-[11px] font-mono-tech text-emerald-400">
          {reviewedCount + (review.reviewed ? 1 : 0)}/{totalPrior + 1} TOTAL MODULES REVIEWED · FINAL HANDOVER
        </span>
      </footer>
    </main>
  );
};
