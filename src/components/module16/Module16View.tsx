import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  GraduationCap,
  Leaf,
  RotateCcw,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import {
  INITIAL_ALARM_HISTORY,
  INITIAL_ENV_RECORDS,
  INITIAL_PERMITS,
  INITIAL_PPE_ITEMS,
  INITIAL_RISKS,
  INITIAL_TRAINING_RECORDS,
  MODULE16_META,
  SITE_ZONES,
  WIND_ANGLES_DEG,
  classifyRiskScore,
  createInitialInspections,
} from '../../data/bucs151hModule16Data';
import { runModule16DataValidation } from '../../data/bucs151hModule16Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  EmergencyScenario,
  EnvironmentalDomain,
  EquipmentInspectionStatus,
  H2sAlarmEvent,
  HsePermitRecord,
  HseRiskRecord,
  HseTabId,
  HseWorkflowEvent,
  HseWorkspaceState,
  PermitStatus,
  TrainingAndInspectionRecord,
  WindDirection,
} from '../../types/module16';
import {
  EmergencyPreparednessView,
  EnvironmentalView,
  H2sMonitoringView,
  PermitToWorkView,
  PpeComplianceView,
  RiskRegisterAlarpView,
  TrainingInspectionsView,
} from './HseSubViews';
import { RigSitePlan2D } from './RigSitePlan2D';
import { RiskMatrixPanel } from './RiskMatrixPanel';

interface Module16ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule15: () => void;
  onGoToModule17?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const HSE_STORAGE_KEY = 'bucs151h_module16_hse_state_v2';

const TABS: Array<{ id: HseTabId; label: string }> = [
  { id: 'dashboard', label: 'HSE Dashboard' },
  { id: 'ptw', label: 'Permit to Work' },
  { id: 'site-plan', label: '2D Site Plan' },
  { id: 'risk', label: 'Risk & ALARP' },
  { id: 'h2s', label: 'H₂S Monitoring' },
  { id: 'ppe', label: 'PPE Compliance' },
  { id: 'environment', label: 'Environmental' },
  { id: 'emergency', label: 'Emergency' },
  { id: 'training', label: 'Training & Logs' },
];

function nowTimeStr(): string {
  return new Date().toISOString().slice(11, 19);
}

function appendEvent(
  prev: HseWorkflowEvent[],
  sourceModule: string,
  summary: string,
  affectedModules: string[]
): HseWorkflowEvent[] {
  const evt: HseWorkflowEvent = {
    id: `WF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: nowTimeStr(),
    sourceModule,
    summary,
    affectedModules,
  };
  return [evt, ...prev].slice(0, 20);
}

function createDefaultState(): HseWorkspaceState {
  return {
    permits: INITIAL_PERMITS,
    risks: INITIAL_RISKS,
    ppeItems: INITIAL_PPE_ITEMS,
    envRecords: INITIAL_ENV_RECORDS,
    trainingRecords: INITIAL_TRAINING_RECORDS,
    alarmHistory: INITIAL_ALARM_HISTORY,
    inspections: createInitialInspections(),
    workflowLog: [],
    windDirection: 'NW',
  };
}

function loadHseState(): HseWorkspaceState {
  try {
    const raw = window.localStorage.getItem(HSE_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<HseWorkspaceState>;
    const defaults = createInitialInspections();
    return {
      permits: Array.isArray(parsed.permits) && parsed.permits.length ? parsed.permits : INITIAL_PERMITS,
      risks: Array.isArray(parsed.risks) && parsed.risks.length ? parsed.risks : INITIAL_RISKS,
      ppeItems: Array.isArray(parsed.ppeItems) && parsed.ppeItems.length ? parsed.ppeItems : INITIAL_PPE_ITEMS,
      envRecords: Array.isArray(parsed.envRecords) && parsed.envRecords.length ? parsed.envRecords : INITIAL_ENV_RECORDS,
      trainingRecords:
        Array.isArray(parsed.trainingRecords) && parsed.trainingRecords.length
          ? parsed.trainingRecords
          : INITIAL_TRAINING_RECORDS,
      alarmHistory:
        Array.isArray(parsed.alarmHistory) && parsed.alarmHistory.length
          ? parsed.alarmHistory
          : INITIAL_ALARM_HISTORY,
      inspections:
        parsed.inspections && typeof parsed.inspections === 'object'
          ? { ...defaults, ...parsed.inspections }
          : defaults,
      workflowLog: Array.isArray(parsed.workflowLog) ? parsed.workflowLog : [],
      windDirection: parsed.windDirection ?? 'NW',
    };
  } catch {
    return createDefaultState();
  }
}

export function Module16View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule15,
  onGoToModule17,
  mobileNavOpen,
  onCloseMobileNav,
}: Module16ViewProps) {
  const [activeTab, setActiveTab] = useState<HseTabId>('dashboard');
  const [state, setState] = useState<HseWorkspaceState>(() => loadHseState());
  const [selectedZoneId, setSelectedZoneId] = useState<string>('rig-center');
  const [selectedRiskCell, setSelectedRiskCell] = useState<{ likelihood: number; severity: number } | null>(null);
  const [h2sDrillActive, setH2sDrillActive] = useState(false);
  const [timeSec, setTimeSec] = useState(0);

  const checks = useMemo(() => runModule16DataValidation(), []);
  const passedCount = checks.filter((c) => c.passed).length;

  // Persist user-entered HSE workspace edits locally
  useEffect(() => {
    try {
      window.localStorage.setItem(HSE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Safe fallback
    }
  }, [state]);

  // Subtle animation clock for rotating exhaust fans, evacuation flow, and wind plume
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => setTimeSec((t) => t + 0.08), 80);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const ppeTotals = useMemo(() => {
    const compliant = state.ppeItems.reduce((s, i) => s + i.compliantCount, 0);
    const inspected = state.ppeItems.reduce((s, i) => s + i.inspectedCount, 0);
    const pct = inspected > 0 ? Math.round((compliant / inspected) * 100) : 0;
    return { compliant, inspected, pct };
  }, [state.ppeItems]);

  const openObservations = useMemo(() => {
    const openRisks = state.risks.filter((r) => r.status === 'Open' || r.status === 'Under Review').length;
    const openActions = state.trainingRecords.filter((t) => t.status === 'Open').length;
    const envObs = state.envRecords.filter((e) => e.status === 'Observation Open').length;
    return openRisks + openActions + envObs;
  }, [state.risks, state.trainingRecords, state.envRecords]);

  const handleJumpToZone = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    setActiveTab('site-plan');
  };

  const handleSetWind = (windDirection: WindDirection) => {
    setState((prev) => ({
      ...prev,
      windDirection,
      workflowLog: appendEvent(
        prev.workflowLog,
        'Wind & Evacuation',
        `Wind shifted to blowing from ${windDirection}. Upwind Muster Point & plume cone recalculated.`,
        ['2D Site Plan', 'H₂S Monitoring', 'Emergency']
      ),
    }));
  };

  const handleInspectZone = (
    zoneId: string,
    status: EquipmentInspectionStatus,
    note: string
  ) => {
    const zone = SITE_ZONES.find((z) => z.id === zoneId);
    const label = zone ? `${zone.tagId} (${zone.name})` : zoneId;
    const isEnvSensitive =
      zoneId === 'fuel-storage' ||
      zoneId === 'chemical-store' ||
      zoneId === 'cuttings-pit' ||
      zoneId === 'shale-shaker';

    setState((prev) => {
      const updatedInspections = {
        ...prev.inspections,
        [zoneId]: {
          zoneId,
          status,
          lastChecked: `User Check · ${nowTimeStr()}`,
          note,
          provenance: 'User-Entered' as const,
        },
      };

      if (status === 'Defect Open') {
        const action: TrainingAndInspectionRecord = {
          id: `ACT-${Date.now().toString().slice(-5)}`,
          recordType: 'Corrective Action',
          title: `Resolve defect at ${zone?.tagId ?? zoneId}: ${note.slice(0, 48)}`,
          dateLabel: 'Auto-Linked',
          ownerRole: 'Site HSE Officer / Crew',
          linkedZoneId: zoneId,
          linkedSource: 'Equipment Inspection',
          status: 'Open',
          detail: note,
          provenance: 'User-Entered',
        };
        const envRecords = isEnvSensitive
          ? prev.envRecords.map((er) =>
              er.linkedZoneId === zoneId
                ? {
                    ...er,
                    status: 'Observation Open' as const,
                    metricText: note.slice(0, 60),
                    lastInspection: `Flagged · ${nowTimeStr()}`,
                    provenance: 'User-Entered' as const,
                  }
                : er
            )
          : prev.envRecords;
        return {
          ...prev,
          inspections: updatedInspections,
          trainingRecords: [action, ...prev.trainingRecords],
          envRecords,
          workflowLog: appendEvent(
            prev.workflowLog,
            'Equipment Inspection',
            `Defect logged on ${label}. Auto-created Corrective Action${isEnvSensitive ? ' & flagged linked Environmental domain' : ''}.`,
            isEnvSensitive
              ? ['2D Site Plan', 'Corrective Actions', 'Environmental']
              : ['2D Site Plan', 'Corrective Actions']
          ),
        };
      }

      return {
        ...prev,
        inspections: updatedInspections,
        workflowLog: appendEvent(
          prev.workflowLog,
          'Equipment Inspection',
          `${label} marked ${status}.`,
          ['2D Site Plan']
        ),
      };
    });
  };

  const handleUpdatePermitStatus = (id: string, status: PermitStatus) => {
    setState((prev) => {
      const target = prev.permits.find((p) => p.id === id);
      const nextPermits = prev.permits.map((p) =>
        p.id === id ? { ...p, authorizationStatus: status } : p
      );
      let nextTraining = prev.trainingRecords;
      const affected = ['Permit to Work', '2D Site Plan'];
      if (status === 'Suspended' && target) {
        const followUp: TrainingAndInspectionRecord = {
          id: `ACT-PTW-${Date.now().toString().slice(-4)}`,
          recordType: 'Corrective Action',
          title: `Review suspended ${target.permitType} (${target.id})`,
          dateLabel: 'Auto-Linked',
          ownerRole: target.responsibleDepartment,
          linkedZoneId: target.linkedZoneId,
          linkedSource: 'Permit to Work',
          status: 'Open',
          detail: `Permit suspended — verify controls & hazard isolation at ${target.workLocation} before reactivation.`,
          provenance: 'User-Entered',
        };
        nextTraining = [followUp, ...prev.trainingRecords];
        affected.push('Corrective Actions');
      }
      return {
        ...prev,
        permits: nextPermits,
        trainingRecords: nextTraining,
        workflowLog: appendEvent(
          prev.workflowLog,
          'Permit to Work',
          `${id} (${target?.permitType ?? 'PTW'}) set to ${status}${status === 'Suspended' ? ' — follow-up action opened' : ''}.`,
          affected
        ),
      };
    });
  };

  const handleAddPermit = (permit: HsePermitRecord) => {
    setState((prev) => ({
      ...prev,
      permits: [permit, ...prev.permits],
      workflowLog: appendEvent(
        prev.workflowLog,
        'Permit to Work',
        `New draft permit ${permit.id} (${permit.permitType}) linked to ${permit.linkedZoneId ?? 'pad'}.`,
        ['Permit to Work', '2D Site Plan']
      ),
    }));
  };

  const handleAddRisk = (risk: HseRiskRecord) => {
    const score = risk.likelihood * risk.severity;
    setState((prev) => {
      let nextTraining = prev.trainingRecords;
      const affected = ['Risk & ALARP', '2D Site Plan'];
      if (score >= 12) {
        const action: TrainingAndInspectionRecord = {
          id: `ACT-RSK-${Date.now().toString().slice(-4)}`,
          recordType: 'Corrective Action',
          title: `Mitigate high risk ${risk.id}: ${risk.hazard.slice(0, 44)}`,
          dateLabel: 'Auto-Linked',
          ownerRole: risk.responsibleRole,
          linkedZoneId: risk.linkedZoneId,
          linkedSource: 'Risk Register',
          status: 'Open',
          detail: `Initial score ${score} (${classifyRiskScore(risk.likelihood, risk.severity)}) requires verified controls under ALARP.`,
          provenance: 'User-Entered',
        };
        nextTraining = [action, ...prev.trainingRecords];
        affected.push('Corrective Actions');
      }
      return {
        ...prev,
        risks: [risk, ...prev.risks],
        trainingRecords: nextTraining,
        workflowLog: appendEvent(
          prev.workflowLog,
          'Risk & ALARP',
          `Added ${risk.id} (score ${score})${score >= 12 ? ' — auto-created ALARP mitigation action' : ''}.`,
          affected
        ),
      };
    });
  };

  const handleUpdateRiskStatus = (id: string, status: HseRiskRecord['status']) => {
    setState((prev) => ({
      ...prev,
      risks: prev.risks.map((r) => (r.id === id ? { ...r, status } : r)),
      workflowLog: appendEvent(
        prev.workflowLog,
        'Risk & ALARP',
        `Risk ${id} updated to ${status}.`,
        ['Risk & ALARP', 'HSE Dashboard']
      ),
    }));
  };

  const handleToggleH2sDrill = () => {
    setH2sDrillActive((prev) => {
      const next = !prev;
      const evt: H2sAlarmEvent = {
        id: `DRILL-${Date.now()}`,
        timestamp: nowTimeStr(),
        stationId: 'EDU-DRILL',
        stationLocation: 'Simulated Rig Pad',
        triggerType: next ? 'Educational Drill Started' : 'Educational Drill Ended',
        recordedValueText: next
          ? `Wind from ${state.windDirection} — Plume preview active (SIMULATED)`
          : 'Simulation cleared — stations return to Pending Site Data',
        actionTaken: next
          ? 'Verify upwind Muster Point on 2D Site Plan (not a live field gas reading).'
          : 'Resume routine awareness monitoring.',
        provenance: 'Demonstration',
      };
      setState((s) => ({
        ...s,
        alarmHistory: [evt, ...s.alarmHistory].slice(0, 12),
        workflowLog: appendEvent(
          s.workflowLog,
          'H₂S Monitoring',
          next ? 'Started educational H₂S drill plume preview.' : 'Ended educational H₂S drill preview.',
          ['H₂S Monitoring', '2D Site Plan', 'Emergency']
        ),
      }));
      return next;
    });
  };

  const handleActivateScenario = (scenario: EmergencyScenario) => {
    setSelectedZoneId(scenario.linkedZoneId);
    setH2sDrillActive(true);
    setActiveTab('site-plan');
    setState((prev) => ({
      ...prev,
      workflowLog: appendEvent(
        prev.workflowLog,
        'Emergency Prep',
        `Activated drill scene "${scenario.title}" focused on ${scenario.linkedZoneId}.`,
        ['Emergency', '2D Site Plan', 'H₂S Monitoring']
      ),
    }));
  };

  const handleRecordPpeCheck = (id: string, compliant: boolean) => {
    setState((prev) => {
      const item = prev.ppeItems.find((x) => x.id === id);
      const nextItems = prev.ppeItems.map((it) =>
        it.id === id
          ? {
              ...it,
              inspectedCount: it.inspectedCount + 1,
              compliantCount: it.compliantCount + (compliant ? 1 : 0),
              lastInspected: 'User Check Logged',
              provenance: 'User-Entered' as const,
            }
          : it
      );
      let nextTraining = prev.trainingRecords;
      const affected = ['PPE Compliance', 'HSE Dashboard'];
      if (!compliant && item) {
        const action: TrainingAndInspectionRecord = {
          id: `ACT-PPE-${Date.now().toString().slice(-4)}`,
          recordType: 'Corrective Action',
          title: `Replace / correct PPE gap: ${item.name}`,
          dateLabel: 'Auto-Linked',
          ownerRole: 'Deck Foreman / Crew',
          linkedZoneId: 'rig-center',
          linkedSource: 'PPE Compliance',
          status: 'Open',
          detail: `Non-compliant PPE check logged during ${item.name} inspection.`,
          provenance: 'User-Entered',
        };
        nextTraining = [action, ...prev.trainingRecords];
        affected.push('Corrective Actions', '2D Site Plan');
      }
      return {
        ...prev,
        ppeItems: nextItems,
        trainingRecords: nextTraining,
        workflowLog: appendEvent(
          prev.workflowLog,
          'PPE Compliance',
          compliant
            ? `Logged compliant check for ${item?.name ?? id}.`
            : `Logged gap for ${item?.name ?? id} — auto-opened Corrective Action.`,
          affected
        ),
      };
    });
  };

  const handleLogEnvObservation = (domain: EnvironmentalDomain, note: string) => {
    setState((prev) => {
      const match = prev.envRecords.find((r) => r.domain === domain);
      const linkedZone = match?.linkedZoneId;
      const action: TrainingAndInspectionRecord = {
        id: `ACT-ENV-${Date.now().toString().slice(-4)}`,
        recordType: 'Corrective Action',
        title: `Environmental action (${domain}): ${note.slice(0, 42)}`,
        dateLabel: 'Auto-Linked',
        ownerRole: 'Fluids & Environmental Lead',
        linkedZoneId: linkedZone,
        linkedSource: 'Environmental Monitoring',
        status: 'Open',
        detail: note,
        provenance: 'User-Entered',
      };
      const nextInspections = linkedZone
        ? {
            ...prev.inspections,
            [linkedZone]: {
              zoneId: linkedZone,
              status: 'Defect Open' as const,
              lastChecked: `Env Flag · ${nowTimeStr()}`,
              note: `${domain}: ${note}`,
              provenance: 'User-Entered' as const,
            },
          }
        : prev.inspections;

      return {
        ...prev,
        envRecords: prev.envRecords.map((rec) =>
          rec.domain === domain
            ? {
                ...rec,
                status: 'Observation Open',
                metricText: note.slice(0, 60),
                lastInspection: 'User Logged Today',
                provenance: 'User-Entered',
              }
            : rec
        ),
        inspections: nextInspections,
        trainingRecords: [action, ...prev.trainingRecords],
        workflowLog: appendEvent(
          prev.workflowLog,
          'Environmental',
          `Observation logged for ${domain}. Auto-opened action${linkedZone ? ` & flagged ${linkedZone} on map` : ''}.`,
          linkedZone
            ? ['Environmental', 'Corrective Actions', '2D Site Plan']
            : ['Environmental', 'Corrective Actions']
        ),
      };
    });
  };

  const handleToggleTraining = (id: string) => {
    setState((prev) => {
      const target = prev.trainingRecords.find((r) => r.id === id);
      const becomingDone = target?.status !== 'Completed (Demo)';
      const nextTraining = prev.trainingRecords.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: (becomingDone ? 'Completed (Demo)' : 'Open') as TrainingAndInspectionRecord['status'],
            }
          : rec
      );

      let nextInspections = prev.inspections;
      const affected = ['Training & Logs'];
      if (becomingDone && target?.recordType === 'Corrective Action' && target.linkedZoneId) {
        const stillOpenForZone = nextTraining.some(
          (t) => t.recordType === 'Corrective Action' && t.linkedZoneId === target.linkedZoneId && t.status === 'Open'
        );
        if (!stillOpenForZone && prev.inspections[target.linkedZoneId]?.status === 'Defect Open') {
          nextInspections = {
            ...prev.inspections,
            [target.linkedZoneId]: {
              ...prev.inspections[target.linkedZoneId],
              status: 'Checked (Demo)',
              lastChecked: `Resolved · ${nowTimeStr()}`,
              note: `Defect closed via Corrective Action ${target.id}.`,
            },
          };
          affected.push('2D Site Plan');
        }
      }

      return {
        ...prev,
        trainingRecords: nextTraining,
        inspections: nextInspections,
        workflowLog: appendEvent(
          prev.workflowLog,
          'Training & Actions',
          `${target?.id ?? id} marked ${becomingDone ? 'Completed (Demo)' : 'Open'}${affected.includes('2D Site Plan') ? ' — linked site defect cleared' : ''}.`,
          affected
        ),
      };
    });
  };

  const handleAddTraining = (rec: TrainingAndInspectionRecord) => {
    setState((prev) => ({
      ...prev,
      trainingRecords: [rec, ...prev.trainingRecords],
      workflowLog: appendEvent(
        prev.workflowLog,
        'Training & Actions',
        `Added ${rec.recordType}: ${rec.title}.`,
        ['Training & Logs']
      ),
    }));
  };

  const handleResetDemo = () => {
    setH2sDrillActive(false);
    setSelectedRiskCell(null);
    setState(createDefaultState());
    try {
      window.localStorage.removeItem(HSE_STORAGE_KEY);
    } catch {
      // Safe fallback
    }
  };

  const handleExportSummary = () => {
    const rows = [
      ['Section', 'ID', 'Item', 'Status', 'Provenance'],
      ...state.permits.map((p) => ['Permit', p.id, p.permitType, p.authorizationStatus, p.provenance]),
      ...state.risks.map((r) => [
        'Risk',
        r.id,
        r.hazard,
        `${r.status} (${classifyRiskScore(r.likelihood, r.severity)})`,
        r.provenance,
      ]),
      ...state.envRecords.map((e) => ['Environment', e.id, e.domain, e.status, e.provenance]),
      ...state.trainingRecords.map((t) => ['Training', t.id, t.title, t.status, t.provenance]),
    ];
    const csv = rows
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BUCS-151H_Part16_HSE_Summary.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const r = 36;
  const circ = 2 * Math.PI * r;
  const filteredDashboardRisks = selectedRiskCell
    ? state.risks.filter(
        (rk) =>
          rk.likelihood === selectedRiskCell.likelihood &&
          rk.severity === selectedRiskCell.severity
      )
    : state.risks.slice(0, 4);

  return (
    <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
      {/* Mobile Sub-Section Drawer */}
      {mobileNavOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 pt-20 w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-1.5 overflow-y-auto lg:hidden">
          <div className="text-xs font-bold text-emerald-300 pb-2">Part 16 — HSE Sections</div>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                onCloseMobileNav();
              }}
              className={`w-full px-3 py-2 rounded-lg text-left text-xs font-medium cursor-pointer ${
                activeTab === t.id
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </aside>
      )}
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close HSE menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      <main className="flex-1 min-w-0 p-3 sm:p-4 space-y-3.5">
        {/* Core Objective Banner: Zero Injury · Zero Accident · Zero Pollution */}
        <section className="bg-emerald-950/35 border border-emerald-500/35 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Zero Injury · Zero Accident · Zero Pollution
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                BUCS-151H · Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36) · QHSE Safety Management Simulator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportSummary}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </section>

        {/* Sub-Workspace Navigation Tabs */}
        <nav
          aria-label="Part 16 HSE sections"
          className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Educational Honesty Notice */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3.5 py-2 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <span>{MODULE16_META.educationalDisclaimer}</span>
          <span className="font-mono-tech text-[10px] text-amber-300 whitespace-nowrap">
            Open Observations: {openObservations}
          </span>
        </div>

        {/* =====================================================================
            TAB 1: HSE OVERVIEW DASHBOARD (Matches attached visual structure!)
            ===================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-3.5">
            {/* Three-Column Command Grid */}
            <section className="grid grid-cols-1 xl:grid-cols-[276px_minmax(0,1fr)_292px] gap-3.5 items-start">
              {/* LEFT COLUMN: Permit to Work Status, PPE Donut, Inspection Log */}
              <div className="space-y-3.5">
                {/* Permit to Work Summary */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">Permit to Work Status</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('ptw')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Manage →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800/70 text-[11px]">
                    {state.permits.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveTab('ptw')}
                        className="w-full py-2 flex items-center justify-between gap-2 text-left hover:text-cyan-200 transition cursor-pointer"
                      >
                        <span className="text-slate-200 truncate">{p.permitType}</span>
                        <span
                          className={`font-mono-tech text-[10px] shrink-0 ${
                            p.authorizationStatus === 'Simulated Active'
                              ? 'text-emerald-400'
                              : p.authorizationStatus === 'Pending Review'
                                ? 'text-amber-300'
                                : p.authorizationStatus === 'Suspended'
                                  ? 'text-rose-400'
                                  : 'text-slate-400'
                          }`}
                        >
                          {p.authorizationStatus}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="text-[9.5px] text-slate-500">
                    Demonstration templates · Not field approvals
                  </div>
                </div>

                {/* PPE Compliance Ring */}
                <button
                  type="button"
                  onClick={() => setActiveTab('ppe')}
                  className="w-full text-left bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 space-y-2.5 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">PPE Compliance</h3>
                    <span className="text-[10px] font-mono-tech text-slate-400">Demo Sample</span>
                  </div>
                  <div className="flex items-center gap-3.5">
                    <svg width="88" height="88" viewBox="0 0 88 88" className="shrink-0">
                      <circle cx="44" cy="44" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
                      <circle
                        cx="44"
                        cy="44"
                        r={r}
                        fill="none"
                        stroke={ppeTotals.pct >= 90 ? '#22c55e' : '#f59e0b'}
                        strokeWidth="8"
                        strokeDasharray={circ}
                        strokeDashoffset={circ * (1 - ppeTotals.pct / 100)}
                        strokeLinecap="round"
                        transform="rotate(-90 44 44)"
                      />
                      <text x="44" y="49" textAnchor="middle" fill="#fff" fontSize="17" fontFamily="monospace" fontWeight="700">
                        {ppeTotals.pct}%
                      </text>
                    </svg>
                    <ul className="space-y-1 text-[10.5px] text-slate-300 min-w-0">
                      {state.ppeItems.slice(0, 5).map((item) => (
                        <li key={item.id} className="truncate">
                          {item.name.split(' (')[0]}
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>

                {/* HSE Inspection Log */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">HSE Inspection Log</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('training')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800/70 text-[10.5px]">
                    {state.trainingRecords.slice(0, 4).map((tr) => (
                      <div key={tr.id} className="py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-slate-200 truncate">{tr.title}</div>
                          <div className="text-[9.5px] text-slate-500 font-mono-tech">{tr.recordType}</div>
                        </div>
                        <span
                          className={`font-mono-tech text-[9.5px] shrink-0 ${
                            tr.status === 'Completed (Demo)'
                              ? 'text-emerald-400'
                              : tr.status === 'Open'
                                ? 'text-amber-300'
                                : 'text-slate-400'
                          }`}
                        >
                          {tr.status === 'Completed (Demo)' ? 'Done' : tr.status === 'Pending Verification' ? 'Pending' : tr.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CENTER STAGE: Interactive Top-View 2D Drilling Rig Site Plan */}
              <RigSitePlan2D
                windDirection={state.windDirection}
                onChangeWind={handleSetWind}
                selectedZoneId={selectedZoneId}
                onSelectZone={setSelectedZoneId}
                timeSec={timeSec}
                h2sDrillActive={h2sDrillActive}
                onToggleH2sDrill={handleToggleH2sDrill}
                inspections={state.inspections}
                permits={state.permits}
                risks={state.risks}
                trainingRecords={state.trainingRecords}
                onInspectZone={handleInspectZone}
                onJumpToTab={setActiveTab}
                compact
              />

              {/* RIGHT COLUMN: H2S Monitoring Awareness + 5x5 Risk Matrix */}
              <div className="space-y-3.5">
                {/* H2S Monitoring Panel */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                      <span>H₂S Monitoring</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('h2s')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Details →
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                    <div>
                      <div className={`text-sm font-bold font-mono-tech ${h2sDrillActive ? 'text-rose-400' : 'text-amber-300'}`}>
                        {h2sDrillActive ? 'DRILL ACTIVE' : 'NO LIVE SENSOR'}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {h2sDrillActive ? 'Educational Plume Preview' : 'Pending verified field feed'}
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-11 h-11 rounded-full border border-slate-700 bg-slate-900 flex items-center justify-center relative">
                        <Wind
                          className="w-4 h-4 text-sky-300"
                          style={{ transform: `rotate(${(WIND_ANGLES_DEG[state.windDirection] + 180) % 360}deg)` }}
                        />
                      </div>
                      <span className="text-[9.5px] font-mono-tech text-slate-400 mt-0.5">
                        From {state.windDirection}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono-tech">
                    <div className="bg-slate-950 rounded-lg p-2">
                      <div className="font-sans text-slate-400 text-[9.5px]">Mishrif H₂S (Source)</div>
                      <div className="text-amber-300 font-bold mt-0.5">0.6%–2.5%</div>
                    </div>
                    <div className="bg-slate-950 rounded-lg p-2">
                      <div className="font-sans text-slate-400 text-[9.5px]">Fluid pH / H₂S Cap</div>
                      <div className="text-emerald-300 font-bold mt-0.5">≥9.5 / ≤50 mg/m³</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleH2sDrill}
                    className={`w-full py-2 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      h2sDrillActive
                        ? 'bg-rose-600/25 border-rose-500/60 text-rose-200'
                        : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {h2sDrillActive ? 'Stop Educational Drill' : 'Simulate H₂S Drill (Edu)'}
                  </button>
                </div>

                {/* Risk Matrix Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">Risk Matrix (ALARP)</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('risk')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Register →
                    </button>
                  </div>
                  <RiskMatrixPanel
                    risks={state.risks}
                    selectedCell={selectedRiskCell}
                    onSelectCell={setSelectedRiskCell}
                  />
                </div>
              </div>
            </section>

            {/* Bottom Summary Row: Risk Register Preview | Environmental Monitoring | Training & Emergency */}
            <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.7fr)] gap-3.5 items-stretch">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white">
                    HSE Risk Register {selectedRiskCell ? '(Filtered by Matrix)' : 'Snapshot'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('risk')}
                    className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                  >
                    View All ({state.risks.length}) →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono-tech text-[9.5px]">
                        <th className="py-1.5 pr-2">Hazard</th>
                        <th className="py-1.5 px-2">Score</th>
                        <th className="py-1.5 px-2">Responsible</th>
                        <th className="py-1.5 pl-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredDashboardRisks.map((rk) => {
                        const lvl = classifyRiskScore(rk.likelihood, rk.severity);
                        return (
                          <tr key={rk.id}>
                            <td className="py-2 pr-2 font-medium text-slate-200">{rk.hazard}</td>
                            <td className="py-2 px-2 font-mono-tech text-amber-300 whitespace-nowrap">
                              {rk.likelihood * rk.severity} ({lvl})
                            </td>
                            <td className="py-2 px-2 text-slate-400 whitespace-nowrap">{rk.responsibleRole}</td>
                            <td className="py-2 pl-2 font-mono-tech text-[10px] text-cyan-300 whitespace-nowrap">{rk.status}</td>
                          </tr>
                        );
                      })}
                      {filteredDashboardRisks.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-4 text-center text-slate-400">
                            No hazards recorded at this matrix cell.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Environmental Monitoring</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('environment')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Open →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800/70 text-[11px]">
                    {state.envRecords.slice(0, 5).map((ev) => (
                      <div key={ev.id} className="py-1.5 flex items-center justify-between gap-2">
                        <span className="text-slate-200 truncate">{ev.domain}</span>
                        <span className={`font-mono-tech text-[9.5px] shrink-0 ${
                          ev.status === 'Observation Open'
                            ? 'text-amber-300'
                            : ev.status === 'Pending Site Data'
                              ? 'text-slate-400'
                              : 'text-emerald-400'
                        }`}>
                          {ev.status === 'Requirement Active' ? 'Active Rule' : ev.status === 'Pending Site Data' ? 'Pending' : ev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 pt-1">
                  Zero Pollution policy · Actual environmental samples pending
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Training &amp; Emergency</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('emergency')}
                      className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Drills →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800/70 text-[11px]">
                    {state.trainingRecords.slice(0, 3).map((tr) => (
                      <div key={tr.id} className="py-2 flex items-center justify-between gap-2">
                        <span className="text-slate-200 truncate">{tr.title}</span>
                        <span className="text-[9.5px] font-mono-tech text-slate-400 shrink-0">{tr.recordType}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('emergency')}
                  className="w-full py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 text-[11px] font-bold cursor-pointer transition"
                >
                  Open Emergency Scenarios
                </button>
              </div>
            </section>

            {/* Compact Cross-Module Workflow Feed (Live Updates) */}
            {state.workflowLog.length > 0 && (
              <section className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-mono-tech text-[10px] font-bold text-cyan-300 shrink-0">
                    LATEST WORKFLOW:
                  </span>
                  <span className="text-slate-200 truncate">{state.workflowLog[0].summary}</span>
                  <span className="font-mono-tech text-[9.5px] text-slate-400 hidden sm:inline">
                    ({state.workflowLog[0].affectedModules.join(' → ')})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('training')}
                  className="text-[10.5px] text-cyan-300 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Full Log ({state.workflowLog.length}) →
                </button>
              </section>
            )}
          </div>
        )}

        {activeTab === 'ptw' && (
          <PermitToWorkView
            permits={state.permits}
            onUpdateStatus={handleUpdatePermitStatus}
            onAddPermit={handleAddPermit}
            onJumpToZone={handleJumpToZone}
          />
        )}

        {activeTab === 'site-plan' && (
          <RigSitePlan2D
            windDirection={state.windDirection}
            onChangeWind={handleSetWind}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
            timeSec={timeSec}
            h2sDrillActive={h2sDrillActive}
            onToggleH2sDrill={handleToggleH2sDrill}
            inspections={state.inspections}
            permits={state.permits}
            risks={state.risks}
            trainingRecords={state.trainingRecords}
            onInspectZone={handleInspectZone}
            onJumpToTab={setActiveTab}
          />
        )}

        {activeTab === 'risk' && (
          <RiskRegisterAlarpView
            risks={state.risks}
            onAddRisk={handleAddRisk}
            onUpdateRiskStatus={handleUpdateRiskStatus}
            onJumpToZone={handleJumpToZone}
          />
        )}

        {activeTab === 'h2s' && (
          <H2sMonitoringView
            windDirection={state.windDirection}
            onChangeWind={handleSetWind}
            alarmHistory={state.alarmHistory}
            h2sDrillActive={h2sDrillActive}
            onToggleDrill={handleToggleH2sDrill}
            onJumpToSitePlan={() => setActiveTab('site-plan')}
            onJumpToZone={handleJumpToZone}
          />
        )}

        {activeTab === 'ppe' && (
          <PpeComplianceView
            items={state.ppeItems}
            onRecordCheck={handleRecordPpeCheck}
          />
        )}

        {activeTab === 'environment' && (
          <EnvironmentalView
            records={state.envRecords}
            onLogObservation={handleLogEnvObservation}
            onJumpToZone={handleJumpToZone}
          />
        )}

        {activeTab === 'emergency' && (
          <EmergencyPreparednessView
            windDirection={state.windDirection}
            onActivateDrillScene={handleActivateScenario}
          />
        )}

        {activeTab === 'training' && (
          <TrainingInspectionsView
            records={state.trainingRecords}
            workflowLog={state.workflowLog}
            onToggleComplete={handleToggleTraining}
            onAddRecord={handleAddTraining}
            onJumpToZone={handleJumpToZone}
          />
        )}

        {/* Data Provenance Key & Automated Validation Matrix */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Part 16 Automated Data Integrity &amp; Safety Validation
            </h3>
            <span className="font-mono-tech text-xs font-bold text-emerald-400">
              {passedCount}/{checks.length} PASSED
            </span>
          </div>
          <div className="text-[10.5px] text-slate-400">
            Provenance Categories: Source Requirement · Verified Site Record · User-Entered · Demonstration · Pending Verification
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-2 text-[11px]">
            {checks.map((ck) => (
              <div
                key={ck.name}
                className={`bg-slate-950 border rounded-lg p-2.5 space-y-1 ${
                  ck.passed ? 'border-emerald-500/30' : 'border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-white text-[10.5px] leading-tight">{ck.name}</span>
                  <span className={`font-mono-tech text-[9.5px] font-bold shrink-0 ${ck.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {ck.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">{ck.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Review & Navigation Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule15}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Part 15</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Part 16 Reviewed (Edu)
                </span>
                <button
                  type="button"
                  onClick={onClearReview}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 cursor-pointer"
                >
                  Clear Review
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onMarkReviewed}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Part 16 Reviewed</span>
              </button>
            )}
          </div>

          {onGoToModule17 ? (
            <button
              type="button"
              onClick={onGoToModule17}
              className="px-3.5 py-2 rounded-lg border border-cyan-500/45 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
            >
              <span>Next: Part 17 (Well Control)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Modules 01–16 Complete</span>
            </span>
          )}
        </footer>
      </main>
    </div>
  );
}
