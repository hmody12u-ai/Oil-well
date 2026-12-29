import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gauge,
  GraduationCap,
  Layers,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import {
  MODULE17_META,
  WC_BARRIER_ELEMENTS,
  WC_EQUIPMENT_SPECS,
  WC_KICK_SCENARIOS,
  WC_KICK_TOLERANCE_ROWS,
  WC_PRINCIPLES,
  WC_SOURCE_REQUIREMENTS,
  WC_TRAINING_SCENARIOS,
} from '../../data/bucs151hModule17Data';
import { runModule17DataValidation } from '../../data/bucs151hModule17Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  WcBarrierDemoStatus,
  WcBarrierNoteRecord,
  WcProvenance,
  WcTabId,
} from '../../types/module17';
import { BopCrossSection2D } from './BopCrossSection2D';
import { KickDetectionLab } from './KickDetectionLab';
import {
  WellBarrierManager,
  WellControlTrainingScenarios,
} from './WellBarrierAndScenarios';
import { WellControlCalcLab } from './WellControlCalcLab';
import { WellControlEquipment2D } from './WellControlEquipment2D';
import { WellControlPrinciples2D } from './WellControlPrinciples2D';

const WC_STORAGE_KEY = 'bucs151h_module17_wc_state_v1';

const TABS: Array<{ id: WcTabId; label: string }> = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'bop', label: 'BOP Cross-Section' },
  { id: 'equipment', label: 'Equipment (13)' },
  { id: 'principles', label: 'Principles' },
  { id: 'kick', label: 'Kick Detection' },
  { id: 'calc', label: 'Calc Lab' },
  { id: 'barriers', label: 'Well Barriers' },
  { id: 'training', label: 'Training & Docs' },
];

const PROV_COLORS: Record<WcProvenance, string> = {
  'SOURCE DOCUMENT DATA': 'bg-cyan-500/15 text-cyan-200 border-cyan-500/35',
  'VERIFIED TECHNICAL DATA': 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35',
  'USER-ENTERED DATA': 'bg-sky-500/15 text-sky-200 border-sky-500/35',
  'DEMONSTRATION DATA': 'bg-amber-500/15 text-amber-200 border-amber-500/35',
  'PENDING VERIFICATION': 'bg-slate-600/25 text-slate-300 border-slate-500/40',
};

interface PersistedWcState {
  barrierNotes: Record<string, WcBarrierNoteRecord>;
  trainingAnswers: Record<string, number>;
}

function loadWcState(): PersistedWcState {
  try {
    const raw = window.localStorage.getItem(WC_STORAGE_KEY);
    if (!raw) return { barrierNotes: {}, trainingAnswers: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedWcState>;
    return {
      barrierNotes: parsed.barrierNotes && typeof parsed.barrierNotes === 'object' ? parsed.barrierNotes : {},
      trainingAnswers:
        parsed.trainingAnswers && typeof parsed.trainingAnswers === 'object'
          ? parsed.trainingAnswers
          : {},
    };
  } catch {
    return { barrierNotes: {}, trainingAnswers: {} };
  }
}

interface Module17ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule16: () => void;
  onGoToModule13?: () => void;
  onGoToModule14?: () => void;
  onGoToModule18?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

export const Module17View: React.FC<Module17ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule16,
  onGoToModule13,
  onGoToModule14,
  onGoToModule18,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const [activeTab, setActiveTab] = useState<WcTabId>('dashboard');
  const [persisted, setPersisted] = useState<PersistedWcState>(() => loadWcState());
  const [timeSec, setTimeSec] = useState<number>(0);

  // Subtle continuous animation driver for BOP & equipment flow paths
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let last = performance.now();
    let hidden = document.hidden;

    const onVis = () => {
      hidden = document.hidden;
      last = performance.now();
    };
    document.addEventListener('visibilitychange', onVis);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!hidden) {
        setTimeSec((prev) => (prev + dt) % 1000);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reducedMotion]);

  // Save barrier notes & training answers locally
  useEffect(() => {
    try {
      window.localStorage.setItem(WC_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Safe fallback
    }
  }, [persisted]);

  const validationChecks = useMemo(() => runModule17DataValidation(), []);
  const passedChecks = validationChecks.filter((c) => c.passed).length;

  const primaryBarriers = WC_BARRIER_ELEMENTS.filter((b) => b.group === 'Primary Barrier');
  const secondaryBarriers = WC_BARRIER_ELEMENTS.filter((b) => b.group === 'Secondary Barrier');

  const countStatus = (list: typeof WC_BARRIER_ELEMENTS, status: WcBarrierDemoStatus) =>
    list.filter((el) => (persisted.barrierNotes[el.id]?.status ?? el.defaultStatus) === status)
      .length;

  const pendingTotal = countStatus(WC_BARRIER_ELEMENTS, 'Pending Verification');
  const trainingAnswered = Object.keys(persisted.trainingAnswers).length;
  const trainingCorrect = WC_TRAINING_SCENARIOS.filter(
    (s) => persisted.trainingAnswers[s.id] === s.correctIndex
  ).length;

  const handleUpdateBarrierNote = (
    elementId: string,
    status: WcBarrierDemoStatus,
    note: string
  ) => {
    setPersisted((prev) => ({
      ...prev,
      barrierNotes: {
        ...prev.barrierNotes,
        [elementId]: {
          elementId,
          status,
          note,
          updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          provenance: 'USER-ENTERED DATA',
        },
      },
    }));
  };

  const handleSelectTrainingAnswer = (scenarioId: string, optionIndex: number) => {
    setPersisted((prev) => ({
      ...prev,
      trainingAnswers: {
        ...prev.trainingAnswers,
        [scenarioId]: optionIndex,
      },
    }));
  };

  const handleResetLocal = () => {
    setPersisted({ barrierNotes: {}, trainingAnswers: {} });
    try {
      window.localStorage.removeItem(WC_STORAGE_KEY);
    } catch {
      // Safe fallback
    }
  };

  return (
    <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
      {/* Mobile Sub-Navigation Drawer */}
      {mobileNavOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 pt-20 w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-1.5 overflow-y-auto lg:hidden">
          <div className="text-xs font-bold text-cyan-300 pb-2">
            Part 17 — Well Control
          </div>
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
                  ? 'bg-cyan-500/20 text-cyan-200'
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
          aria-label="Close Well Control menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      <main className="flex-1 min-w-0 p-3 sm:p-4 space-y-3.5">
        {/* Identity & Educational Disclaimer Header */}
        <section className="rounded-xl border border-cyan-500/35 bg-slate-900/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Well Control Engineering &amp; Interactive 2D Simulator
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {MODULE17_META.well} · Pad {MODULE17_META.pad} · {MODULE17_META.field} · Rig{' '}
                {MODULE17_META.rig} · Planned TD {MODULE17_META.plannedTdMdM.toFixed(2)} m MD /{' '}
                {MODULE17_META.plannedTdTvdM.toFixed(2)} m TVD
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 rounded border text-[10px] font-mono-tech bg-amber-500/15 text-amber-200 border-amber-500/35">
              EDUCATIONAL SIMULATOR ONLY
            </span>
            <button
              type="button"
              onClick={handleResetLocal}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Local Notes</span>
            </button>
          </div>
        </section>

        {/* Sub-Workspace Navigation Tabs */}
        <nav
          aria-label="Part 17 Well Control sections"
          className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 border ${
                activeTab === t.id
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/45'
                  : 'text-slate-400 hover:text-white border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Provenance Legend & Honesty Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-300">{MODULE17_META.disclaimer}</span>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {(Object.keys(PROV_COLORS) as WcProvenance[]).map((prov) => (
              <span
                key={prov}
                className={`px-1.5 py-0.5 rounded border text-[9px] font-mono-tech ${PROV_COLORS[prov]}`}
              >
                {prov}
              </span>
            ))}
          </div>
        </div>

        {/* =====================================================================
            TAB 1: OVERVIEW DASHBOARD
            ===================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            {/* Top 4 summary KPIs */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('barriers')}
                className="text-left rounded-xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900 p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Well Barrier Status</span>
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-amber-300 mt-1 tabular-nums">
                  {pendingTotal}/{WC_BARRIER_ELEMENTS.length} Pending
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  No fake barrier certificates generated
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('equipment')}
                className="text-left rounded-xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900 p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Well Control Equipment</span>
                  <Wrench className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-white mt-1 tabular-nums">
                  {WC_EQUIPMENT_SPECS.length} Units
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  21-1/4" 14 MPa · 13-5/8" 35/70 MPa
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('kick')}
                className="text-left rounded-xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900 p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Kick Detection Awareness</span>
                  <TrendingUp className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-white mt-1 tabular-nums">
                  {WC_KICK_SCENARIOS.length} Demos
                </div>
                <div className="text-[10.5px] text-amber-300 mt-0.5">
                  Demonstration data (not live feed)
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('training')}
                className="text-left rounded-xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900 p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Training Scenarios</span>
                  <GraduationCap className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-emerald-300 mt-1 tabular-nums">
                  {trainingCorrect}/{WC_TRAINING_SCENARIOS.length}
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  {trainingAnswered} answered · local progress
                </div>
              </button>
            </section>

            {/* Primary & Secondary Barrier Quick Overview + Compact BOP Cutaway */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      <span>Primary &amp; Secondary Well Barriers</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('barriers')}
                      className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Inspect →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                    <div className="rounded-lg border border-emerald-500/25 bg-slate-950/75 p-3 space-y-1.5">
                      <div className="font-bold text-emerald-300">
                        Primary Barrier ({primaryBarriers.length})
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {primaryBarriers.map((el) => (
                          <li key={el.id} className="truncate">
                            · {el.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg border border-rose-500/25 bg-slate-950/75 p-3 space-y-1.5">
                      <div className="font-bold text-rose-300">
                        Secondary Barrier ({secondaryBarriers.length})
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {secondaryBarriers.slice(0, 4).map((el) => (
                          <li key={el.id} className="truncate">
                            · {el.name}
                          </li>
                        ))}
                        {secondaryBarriers.length > 4 && (
                          <li className="text-slate-400">
                            + {secondaryBarriers.length - 4} more elements
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Pressure Monitoring & Principles Quick Links */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Gauge className="w-4 h-4 text-cyan-400" />
                      <span>Pressure Monitoring &amp; Calculations</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('calc')}
                      className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                    >
                      Open Lab →
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Explore {WC_PRINCIPLES.length} interactive well-control principles and 5
                    metric calculators using BUCS-151H TVD datum (always TVD, never MD).
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('principles')}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:border-cyan-400/50 text-[11px] font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-cyan-300" />
                      <span>11 Principles</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('calc')}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:border-cyan-400/50 text-[11px] font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5 text-cyan-300" />
                      <span>5 Calculators</span>
                    </button>
                    {onGoToModule13 && (
                      <button
                        type="button"
                        onClick={onGoToModule13}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:border-cyan-400/50 text-[11px] font-semibold text-slate-300 cursor-pointer"
                      >
                        Part 13 · Wellhead
                      </button>
                    )}
                    {onGoToModule14 && (
                      <button
                        type="button"
                        onClick={onGoToModule14}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:border-cyan-400/50 text-[11px] font-semibold text-slate-300 cursor-pointer"
                      >
                        Part 14 · Casing
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="xl:col-span-7">
                <BopCrossSection2D timeSec={timeSec} compact />
              </div>
            </section>

            {/* Section 13.5 Kick Tolerance Table */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>BUCS-151H Section 13.5 — Kick Tolerance Summary (Source Document)</span>
                </h3>
                <span className="px-2 py-0.5 rounded border text-[10px] font-mono-tech bg-cyan-500/15 text-cyan-200 border-cyan-500/35">
                  SOURCE DOCUMENT DATA
                </span>
              </div>

              <div className="rounded-lg border border-amber-500/35 bg-amber-950/25 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{MODULE17_META.missingSubsectionNote}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono-tech text-[10px]">
                      <th className="py-2 pr-3">Ref</th>
                      <th className="py-2 px-2">Hole Section</th>
                      <th className="py-2 px-2">MW (g/cm³)</th>
                      <th className="py-2 px-2">Fluid</th>
                      <th className="py-2 px-2">Strength / FIT</th>
                      <th className="py-2 px-2">Kill Flowrate</th>
                      <th className="py-2 px-2">Max Influx</th>
                      <th className="py-2 pl-2">Source Conclusion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {WC_KICK_TOLERANCE_ROWS.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-3 font-mono-tech text-cyan-300 whitespace-nowrap">
                          {r.subsectionRef}
                        </td>
                        <td className="py-2.5 px-2 font-semibold text-white whitespace-nowrap">
                          {r.sectionLabel}
                        </td>
                        <td className="py-2.5 px-2 font-mono-tech tabular-nums text-slate-200">
                          {r.mudWeightGcm3.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-slate-300 whitespace-nowrap">
                          {r.formationFluid}
                        </td>
                        <td className="py-2.5 px-2 font-mono-tech text-amber-200 whitespace-nowrap">
                          {r.formationStrengthGcm3.toFixed(2)} g/cm³
                        </td>
                        <td className="py-2.5 px-2 font-mono-tech tabular-nums text-slate-200 whitespace-nowrap">
                          {r.killingFlowrateM3Min.toFixed(1)} m³/min
                        </td>
                        <td className="py-2.5 px-2 font-mono-tech font-bold text-emerald-300 whitespace-nowrap">
                          {r.maxAllowableInfluxText}
                        </td>
                        <td className="py-2.5 pl-2 text-[11px] text-slate-400 min-w-[220px]">
                          {r.conclusion}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: INTERACTIVE 2D BOP CROSS-SECTION */}
        {activeTab === 'bop' && <BopCrossSection2D timeSec={timeSec} />}

        {/* TAB 3: 13 SELECTABLE WELL CONTROL EQUIPMENT MODELS */}
        {activeTab === 'equipment' && <WellControlEquipment2D timeSec={timeSec} />}

        {/* TAB 4: 11 PRINCIPLES & PRESSURE-BALANCE VISUAL */}
        {activeTab === 'principles' && <WellControlPrinciples2D reducedMotion={reducedMotion} />}

        {/* TAB 5: KICK DETECTION AWARENESS */}
        {activeTab === 'kick' && (
          <KickDetectionLab
            reducedMotion={reducedMotion}
            onInspectBop={() => setActiveTab('bop')}
          />
        )}

        {/* TAB 6: 5-MODE CALCULATION LAB */}
        {activeTab === 'calc' && <WellControlCalcLab />}

        {/* TAB 7: WELL BARRIER MANAGEMENT */}
        {activeTab === 'barriers' && (
          <WellBarrierManager
            notes={persisted.barrierNotes}
            onUpdateNote={handleUpdateBarrierNote}
          />
        )}

        {/* TAB 8: 7 TRAINING SCENARIOS & SOURCE DOCUMENTATION */}
        {activeTab === 'training' && (
          <div className="space-y-4">
            <WellControlTrainingScenarios
              answers={persisted.trainingAnswers}
              onSelectAnswer={handleSelectTrainingAnswer}
            />

            <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>BUCS-151H Section 17 — Source Requirements Reference</span>
                </h3>
                <span className="text-[10px] font-mono-tech text-slate-400">
                  {MODULE17_META.sourceDocumentName}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
                {WC_SOURCE_REQUIREMENTS.map((grp) => (
                  <div
                    key={grp.id}
                    className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10.5px] font-bold text-cyan-300">
                        Section {grp.code}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[9px] font-mono-tech ${
                          PROV_COLORS[grp.provenance]
                        }`}
                      >
                        SOURCE
                      </span>
                    </div>
                    <h4 className="font-bold text-white">{grp.title}</h4>
                    <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
                      {grp.items.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Automated Data Integrity Matrix */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Part 17 Automated Data Integrity &amp; Source Fidelity Checks
            </h3>
            <span className="font-mono-tech text-xs font-bold text-emerald-400">
              {passedChecks}/{validationChecks.length} PASSED
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-2 text-[11px]">
            {validationChecks.map((ck) => (
              <div
                key={ck.name}
                className={`bg-slate-950 border rounded-lg p-2.5 space-y-1 ${
                  ck.passed ? 'border-emerald-500/30' : 'border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-white text-[10.5px] leading-tight">
                    {ck.name}
                  </span>
                  <span
                    className={`font-mono-tech text-[9.5px] font-bold shrink-0 ${
                      ck.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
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
            onClick={onGoToModule16}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Part 16 (HSE)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Part 17 Reviewed (Edu)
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
                <span>Mark Part 17 Reviewed</span>
              </button>
            )}
          </div>

          {onGoToModule18 ? (
            <button
              type="button"
              onClick={onGoToModule18}
              className="px-3.5 py-2 rounded-lg border border-amber-500/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
            >
              <span>Next: Part 18 (First Oil)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Modules 01–17 Complete</span>
            </span>
          )}
        </footer>
      </main>
    </div>
  );
};
