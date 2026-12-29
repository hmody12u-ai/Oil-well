import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  ListChecks,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  M15_DISCREPANCIES,
  M15_MILESTONES,
  M15_OPERATIONS,
  M15_PHASES,
  M15_SCENARIO_PRESETS,
  MODULE15_META,
} from '../../data/bucs151hModule15Data';
import { runModule15DataValidation } from '../../data/bucs151hModule15Validation';
import { interpolateStationByMd } from '../../data/bucs151hWellModelData';
import type { ReviewRecord } from '../../types/module01';
import type {
  M15ComputedOperation,
  M15DurationBasis,
  M15OperationCategory,
  M15OperationStatus,
  M15PhaseId,
} from '../../types/module15';
import { DepthVsTimeChart } from './DepthVsTimeChart';
import { DrillingGanttChart } from './DrillingGanttChart';
import { Part15RigWellScene2D } from './Part15RigWellScene2D';

interface Module15ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule14: () => void;
  onGoToModule16?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const ALL_STATUSES: M15OperationStatus[] = ['Planned', 'In Progress', 'Completed', 'Delayed'];

const ALL_CATEGORIES: M15OperationCategory[] = [
  'Milestone',
  'Drilling',
  'Tripping / Conditioning',
  'Casing / Liner',
  'Wellhead / BOP',
  'Logging / Evaluation',
  'Handover',
];

const STATUS_BADGE: Record<M15OperationStatus, string> = {
  Planned: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
  'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  Delayed: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

function computeSchedule(
  basis: M15DurationBasis,
  statusOverrides: Record<number, M15OperationStatus>,
  delayOverrides: Record<number, number>,
  currentDay: number
): { ops: M15ComputedOperation[]; totalPlannedDays: number; totalSimDays: number } {
  let calcHoursRunning = 0;
  let simRunningDay = 0;
  let prevPlannedEnd = 0;
  let prevDepth = 0;

  const ops: M15ComputedOperation[] = M15_OPERATIONS.map((op) => {
    const calcDurationDays = op.hours / 24;
    calcHoursRunning += op.hours;
    const calcComDays = calcHoursRunning / 24;

    const plannedStartDay = op.no === 1 ? 0 : prevPlannedEnd;
    const plannedEndDay = basis === 'source-com-days' ? op.comDaysSource : calcComDays;
    const plannedDurationDays = Math.max(0, plannedEndDay - plannedStartDay);
    prevPlannedEnd = plannedEndDay;

    const simDelayHours = delayOverrides[op.no] ?? 0;
    const simDurationDays = Math.max(0, plannedDurationDays + simDelayHours / 24);
    const simStartDay = simRunningDay;
    const simEndDay = simStartDay + simDurationDays;
    simRunningDay = simEndDay;

    // Auto-derive status from playhead when no manual override exists
    const autoStatus: M15OperationStatus =
      simDelayHours > 0
        ? 'Delayed'
        : op.no === 1
          ? currentDay >= 0
            ? 'Completed'
            : 'Planned'
          : currentDay >= simEndDay
            ? 'Completed'
            : currentDay > simStartDay
              ? 'In Progress'
              : 'Planned';

    const status = statusOverrides[op.no] ?? autoStatus;
    const tvdEstimateM = interpolateStationByMd(op.depthMdM).tvd;
    const isDrillingAdvance = op.depthMdM > prevDepth;
    prevDepth = op.depthMdM;

    return {
      ...op,
      plannedStartDay,
      plannedEndDay,
      plannedDurationDays,
      calcDurationDays,
      calcComDays,
      simDelayHours,
      simDurationDays,
      simStartDay,
      simEndDay,
      status,
      tvdEstimateM,
      isDrillingAdvance,
    };
  });

  const last = ops[ops.length - 1];
  return {
    ops,
    totalPlannedDays: last ? last.plannedEndDay : 86,
    totalSimDays: last ? last.simEndDay : 86,
  };
}

export function Module15View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule14,
  onGoToModule16,
  mobileNavOpen,
  onCloseMobileNav,
}: Module15ViewProps) {
  const [basis, setBasis] = useState<M15DurationBasis>('source-com-days');
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentDay, setCurrentDay] = useState(0);
  const [timeSec, setTimeSec] = useState(0);
  const [zoom, setZoom] = useState(1.15);
  const [showMilestones, setShowMilestones] = useState(true);
  const [showDetailedOps, setShowDetailedOps] = useState(true);
  const [selectedOpNo, setSelectedOpNo] = useState<number>(2);
  const [activePresetId, setActivePresetId] = useState<string>('base');

  // Filters
  const [phaseFilter, setPhaseFilter] = useState<M15PhaseId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<M15OperationCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<M15OperationStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [lowerTab, setLowerTab] = useState<'table' | 'phases' | 'audit'>('table');

  // Interactive user simulation state (status overrides + delay/NPT hours)
  const [statusOverrides, setStatusOverrides] = useState<Record<number, M15OperationStatus>>({});
  const [delayOverrides, setDelayOverrides] = useState<Record<number, number>>({});

  const checks = useMemo(() => runModule15DataValidation(), []);
  const passedCount = checks.filter((c) => c.passed).length;

  const { ops, totalPlannedDays, totalSimDays } = useMemo(
    () => computeSchedule(basis, statusOverrides, delayOverrides, currentDay),
    [basis, statusOverrides, delayOverrides, currentDay]
  );

  // Day-by-day simulation loop
  useEffect(() => {
    if (!running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setTimeSec((t) => t + dt);
      setCurrentDay((d) => {
        const next = d + dt * speed * 1.8; // ~1.8 simulated days per second at 1x
        if (next >= totalSimDays) {
          setRunning(false);
          return totalSimDays;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, reducedMotion, speed, totalSimDays]);

  // Keep gentle visual rig animation alive while paused
  useEffect(() => {
    if (reducedMotion || running) return;
    const id = window.setInterval(() => setTimeSec((t) => t + 0.08), 80);
    return () => window.clearInterval(id);
  }, [reducedMotion, running]);

  // Filtered operations for Gantt & Table
  const visibleOps = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ops.filter((op) => {
      if (phaseFilter !== 'all' && op.phaseId !== phaseFilter) return false;
      if (categoryFilter !== 'all' && op.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && op.status !== statusFilter) return false;
      if (
        q &&
        !op.operation.toLowerCase().includes(q) &&
        !String(op.no).includes(q) &&
        !op.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ops, phaseFilter, categoryFilter, statusFilter, searchTerm]);

  // Active simulated operation & depth at currentDay
  const activeSimState = useMemo(() => {
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      if (currentDay <= op.simEndDay) {
        const prevDepth = i === 0 ? 0 : ops[i - 1].depthMdM;
        const frac =
          op.simDurationDays <= 0
            ? 1
            : Math.max(0, Math.min(1, (currentDay - op.simStartDay) / op.simDurationDays));
        const md = prevDepth + (op.depthMdM - prevDepth) * frac;
        return { op, md, tvd: interpolateStationByMd(md).tvd };
      }
    }
    const last = ops[ops.length - 1];
    return { op: last, md: last.depthMdM, tvd: MODULE15_META.plannedTdTvdM };
  }, [ops, currentDay]);

  const selectedOp = ops.find((o) => o.no === selectedOpNo) ?? activeSimState.op;
  const totalDelayHours = ops.reduce((s, o) => s + o.simDelayHours, 0);
  const completedCount = ops.filter((o) => o.status === 'Completed').length;
  const delayedCount = ops.filter((o) => o.status === 'Delayed' || o.simDelayHours > 0).length;
  const progressPct = Math.min(100, (currentDay / Math.max(0.1, totalSimDays)) * 100);
  const hasFilters = phaseFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all' || Boolean(searchTerm);

  // Critical interactive link: selecting ANY op from Gantt, table, milestone, chart, or rig buttons
  // immediately moves the simulation playhead to that operation's exact stage/day so the 2D rig updates!
  const handleSelectOp = (opNo: number) => {
    const target = ops.find((o) => o.no === opNo);
    if (!target) return;
    setRunning(false);
    setSelectedOpNo(target.no);
    if (target.no === 1) {
      setCurrentDay(0);
    } else {
      const jumpDay = Math.min(
        totalSimDays,
        target.simStartDay + Math.min(0.25, target.simDurationDays * 0.5)
      );
      setCurrentDay(Number(jumpDay.toFixed(2)));
    }
  };

  const handleJumpPrevOp = () => {
    const currentIdx = ops.findIndex((o) => o.no === activeSimState.op.no);
    if (currentIdx > 0) handleSelectOp(ops[currentIdx - 1].no);
  };

  const handleJumpNextOp = () => {
    const currentIdx = ops.findIndex((o) => o.no === activeSimState.op.no);
    if (currentIdx >= 0 && currentIdx < ops.length - 1) handleSelectOp(ops[currentIdx + 1].no);
  };

  const handleSeekDay = (day: number) => {
    setRunning(false);
    const clamped = Math.max(0, Math.min(totalSimDays, day));
    setCurrentDay(clamped);
    const hit = ops.find((o) => clamped <= o.simEndDay) ?? ops[ops.length - 1];
    if (hit) setSelectedOpNo(hit.no);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = M15_SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    setDelayOverrides({ ...preset.delays });
    setStatusOverrides({});
  };

  const handleReset = () => {
    setRunning(false);
    setCurrentDay(0);
    setSelectedOpNo(1);
    setDelayOverrides({});
    setStatusOverrides({});
    setActivePresetId('base');
    setPhaseFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSearchTerm('');
  };

  const handleSetOpStatus = (opNo: number, status: M15OperationStatus) => {
    setStatusOverrides((prev) => ({ ...prev, [opNo]: status }));
  };

  const handleSetOpDelay = (opNo: number, hours: number) => {
    const clamped = Math.max(-24, Math.min(168, hours));
    setDelayOverrides((prev) => {
      const next = { ...prev };
      if (clamped === 0) delete next[opNo];
      else next[opNo] = clamped;
      return next;
    });
    if (clamped > 0) {
      setStatusOverrides((prev) => ({ ...prev, [opNo]: 'Delayed' }));
    } else if (statusOverrides[opNo] === 'Delayed') {
      setStatusOverrides((prev) => {
        const next = { ...prev };
        delete next[opNo];
        return next;
      });
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'No',
      'Phase',
      'Category',
      'Operation',
      'Source Hours',
      'Source Days',
      'Source Com. Days',
      'Calculated Com. Days',
      'Simulated Delay (h)',
      'Simulated Start Day',
      'Simulated End Day',
      'Depth MD (m)',
      'Est TVD (m)',
      'Status',
      'Notes',
    ];
    const csvRows = [headers.join(',')];
    for (const op of ops) {
      const ph = M15_PHASES.find((p) => p.id === op.phaseId)?.title ?? '';
      const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
      csvRows.push(
        [
          op.no,
          esc(ph),
          esc(op.category),
          esc(op.operation),
          op.hours,
          op.daysSource.toFixed(2),
          op.comDaysSource.toFixed(2),
          op.calcComDays.toFixed(2),
          op.simDelayHours,
          op.simStartDay.toFixed(2),
          op.simEndDay.toFixed(2),
          op.depthMdM.toFixed(2),
          op.tvdEstimateM.toFixed(2),
          esc(op.status),
          esc(op.sourceLabelNote ?? op.notes ?? ''),
        ].join(',')
      );
    }
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BUCS-151H_Part15_Drilling_Schedule_${basis}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
      {/* Mobile Phase Quick-Filter Drawer */}
      {mobileNavOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 pt-20 w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-3 overflow-y-auto lg:hidden">
          <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
            <span>Schedule Phases</span>
            <button type="button" onClick={onCloseMobileNav} className="p-1 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setPhaseFilter('all');
              onCloseMobileNav();
            }}
            className="w-full px-3 py-2 rounded-lg text-left text-xs font-semibold bg-slate-800 text-white"
          >
            All Phases (33 Ops)
          </button>
          {M15_PHASES.map((ph) => (
            <button
              key={ph.id}
              type="button"
              onClick={() => {
                setPhaseFilter(ph.id);
                onCloseMobileNav();
              }}
              className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold border ${
                phaseFilter === ph.id
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              {ph.order}. {ph.shortTitle}
            </button>
          ))}
        </aside>
      )}
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close filter drawer"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* FULL-WIDTH 3-TIER INTERCONNECTED WORKSTATION */}
      <main className="flex-1 min-w-0 p-3 sm:p-4 space-y-3.5">
        {/* =====================================================================
            TIER 1 (TOP): Project Summary, Days/Hours, Target Depth & Progress
            ===================================================================== */}
        <section className="space-y-2.5">
          <header className="bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-cyan-300 shrink-0" />
                  <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                    Part 15 — BUCS-151H Drilling Time Plan &amp; Interactive Scheduler
                  </h2>
                  <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/35">
                    Tier 1 · Project Summary
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36) · Planned TD 4,563.87 m MD / 3,850.70 m TVD · 33 Table 15-1 Operations
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print Report</span>
                </button>
              </div>
            </div>

            {/* Playback, Duration Basis, Scenario & Zoom Bar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                disabled={reducedMotion}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? 'Pause' : currentDay > 0 && currentDay < totalSimDays ? 'Resume' : 'Play Plan'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSeekDay(currentDay - 1)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10.5px] font-mono-tech flex items-center cursor-pointer"
                title="Step back 1 day"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>1d</span>
              </button>
              <button
                type="button"
                onClick={() => handleSeekDay(currentDay + 1)}
                className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10.5px] font-mono-tech flex items-center cursor-pointer"
                title="Advance 1 day"
              >
                <span>1d</span>
                <ChevronRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              {/* Speed */}
              <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[10px] font-mono-tech">
                {[0.5, 1, 2, 4].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeed(sp)}
                    className={`px-2 py-1.5 cursor-pointer transition ${
                      speed === sp ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>

              {/* Source vs Calculated Duration Basis */}
              <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[10px] font-mono-tech">
                <button
                  type="button"
                  onClick={() => setBasis('source-com-days')}
                  className={`px-2 py-1.5 cursor-pointer transition ${
                    basis === 'source-com-days' ? 'bg-amber-500/25 text-amber-200 font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                  title="Uses exact printed Table 15-1 Com. Days (86.00 d)"
                >
                  Source 86d
                </button>
                <button
                  type="button"
                  onClick={() => setBasis('calculated-hours')}
                  className={`px-2 py-1.5 cursor-pointer transition ${
                    basis === 'calculated-hours' ? 'bg-violet-500/25 text-violet-200 font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                  title="Uses cumulative sum of all 33 rows of source Hours ÷ 24 (2,088 h = 87.00 d)"
                >
                  Calc. 87d
                </button>
              </div>

              {/* Scenario Presets */}
              <select
                value={activePresetId}
                onChange={(e) => handleApplyPreset(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 cursor-pointer"
                aria-label="Select delay simulation scenario"
              >
                {M15_SCENARIO_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    Scenario: {p.label}
                  </option>
                ))}
              </select>

              {/* Gantt Zoom */}
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 ml-auto">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Zoom out Gantt timeline"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono-tech text-slate-300 w-9 text-center">
                  {zoom.toFixed(1)}×
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.25).toFixed(2))))}
                  className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Zoom in Gantt timeline"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <label className="flex items-center gap-1.5 text-[10.5px] text-slate-300 cursor-pointer px-2 py-1 rounded-lg bg-slate-950 border border-slate-800">
                <input
                  type="checkbox"
                  checked={showMilestones}
                  onChange={(e) => setShowMilestones(e.target.checked)}
                  className="accent-amber-400"
                />
                <span>Milestones</span>
              </label>

              <label className="flex items-center gap-1.5 text-[10.5px] text-slate-300 cursor-pointer px-2 py-1 rounded-lg bg-slate-950 border border-slate-800">
                <input
                  type="checkbox"
                  checked={showDetailedOps}
                  onChange={(e) => setShowDetailedOps(e.target.checked)}
                  className="accent-cyan-400"
                />
                <span>All 33 Ops</span>
              </label>
            </div>

            {/* Live Timeline Scrubber */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-[10.5px] font-mono-tech text-cyan-300 shrink-0 font-bold">
                DAY {currentDay.toFixed(2)}
              </span>
              <input
                type="range"
                min={0}
                max={totalSimDays}
                step={0.1}
                value={Math.min(currentDay, totalSimDays)}
                onChange={(e) => handleSeekDay(Number(e.target.value))}
                className="flex-1 accent-cyan-400"
                aria-label="Scrub drilling schedule day"
              />
              <span className="text-[10.5px] font-mono-tech text-slate-300 shrink-0">
                {progressPct.toFixed(0)}% · {totalSimDays.toFixed(2)} d
              </span>
            </div>
          </header>

          {/* Top 6-Card Summary KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Total Planned Days</div>
              <div className="text-lg font-extrabold font-mono-tech text-amber-300 mt-0.5">
                {totalPlannedDays.toFixed(2)} d
              </div>
              <div className="text-[9.5px] font-mono-tech text-slate-500">
                {basis === 'source-com-days' ? 'Printed Table 15-1' : 'Calculated h ÷ 24'}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Total Source Hours</div>
              <div className="text-lg font-extrabold font-mono-tech text-violet-300 mt-0.5">
                {MODULE15_META.calculatedTotalHours.toLocaleString()} h
              </div>
              <div className="text-[9.5px] font-mono-tech text-slate-500">
                {totalDelayHours === 0
                  ? '33 Sequential Ops'
                  : `${totalDelayHours > 0 ? '+' : ''}${totalDelayHours} h Sim. Delta`}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Target Depth (TD)</div>
              <div className="text-base font-extrabold font-mono-tech text-white mt-0.5">
                4,563.87 m
              </div>
              <div className="text-[9.5px] font-mono-tech text-slate-400">
                TVD 3,850.70 m
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Current Depth (Sim)</div>
              <div className="text-base font-extrabold font-mono-tech text-cyan-300 mt-0.5">
                {activeSimState.md.toFixed(1)} m MD
              </div>
              <div className="text-[9.5px] font-mono-tech text-slate-400">
                Est. TVD {activeSimState.tvd.toFixed(1)} m
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Schedule Progress</div>
              <div className="text-lg font-extrabold font-mono-tech text-emerald-400 mt-0.5">
                {progressPct.toFixed(1)}%
              </div>
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400">Ops Status Summary</div>
              <div className="text-sm font-bold font-mono-tech text-white mt-1">
                {completedCount}/{ops.length} Done
                <span className={`ml-2 text-xs ${delayedCount > 0 ? 'text-rose-400' : 'text-slate-500'}`}>
                  · {delayedCount} Delayed
                </span>
              </div>
              <div className="text-[9.5px] font-mono-tech text-emerald-400 mt-0.5">
                Data Audit: {passedCount}/{checks.length} PASS
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] text-slate-300">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{MODULE15_META.educationalDisclaimer}</span>
          </div>
        </section>

        {/* =====================================================================
            TIER 2 (MIDDLE): FULL-WIDTH Interactive Gantt Chart + Inline Filters
            ===================================================================== */}
        <section className="space-y-2">
          {/* Compact Inline Filter Strip for Gantt & Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center gap-2 text-[11px]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search operation..."
                className="bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-2.5 py-1 text-[11px] text-white w-44"
              />
            </div>

            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value as M15PhaseId | 'all')}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200 cursor-pointer"
              aria-label="Filter by hole phase"
            >
              <option value="all">All 6 Phases</option>
              {M15_PHASES.map((ph) => (
                <option key={ph.id} value={ph.id}>
                  {ph.order}. {ph.shortTitle}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as M15OperationCategory | 'all')}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200 cursor-pointer"
              aria-label="Filter by operation category"
            >
              <option value="all">All Categories</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1 ml-auto">
              {ALL_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter((prev) => (prev === st ? 'all' : st))}
                  className={`px-2 py-1 rounded-md border text-[10px] font-semibold transition cursor-pointer ${
                    statusFilter === st
                      ? STATUS_BADGE[st]
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setPhaseFilter('all');
                    setCategoryFilter('all');
                    setStatusFilter('all');
                    setSearchTerm('');
                  }}
                  className="px-2 py-1 rounded-md bg-slate-800 text-[10px] text-cyan-300 flex items-center gap-1 cursor-pointer ml-1"
                >
                  <Filter className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <DrillingGanttChart
            operations={ops}
            visibleOps={visibleOps}
            totalPlannedDays={totalPlannedDays}
            totalSimDays={totalSimDays}
            currentDay={currentDay}
            zoom={zoom}
            basis={basis}
            showMilestones={showMilestones}
            showDetailedOps={showDetailedOps}
            selectedOpNo={selectedOpNo}
            activeOpNo={activeSimState.op.no}
            onSelectOp={handleSelectOp}
            onSeekDay={handleSeekDay}
          />
        </section>

        {/* =====================================================================
            TIER 3 (BOTTOM): Large Animated 2D Rig 70DB & Complete Wellbore Scene
            ===================================================================== */}
        <Part15RigWellScene2D
          activeOp={activeSimState.op}
          currentDay={currentDay}
          currentDepthMd={activeSimState.md}
          plannedTdMd={MODULE15_META.plannedTdMdM}
          totalSimDays={totalSimDays}
          timeSec={timeSec}
          running={running}
          onJumpPrevOp={handleJumpPrevOp}
          onJumpNextOp={handleJumpNextOp}
        />

        {/* Supporting Engineering Analytics: Depth-vs-Time + Operation Inspector */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-3 items-stretch">
          <DepthVsTimeChart
            operations={ops}
            totalPlannedDays={totalPlannedDays}
            totalSimDays={totalSimDays}
            currentDay={currentDay}
            basis={basis}
            onSelectOp={handleSelectOp}
          />

          <div className="bg-slate-900 border border-cyan-500/45 rounded-xl overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-cyan-950/35 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-cyan-200 flex items-center gap-1.5 truncate">
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Operation #{selectedOp.no} Technical Controls</span>
              </div>
              <span className={`text-[9.5px] font-mono-tech px-2 py-0.5 rounded border shrink-0 ${STATUS_BADGE[selectedOp.status]}`}>
                {selectedOp.status}
              </span>
            </div>

            <div className="p-3.5 space-y-2.5 text-xs flex-1">
              <div>
                <div className="font-bold text-white leading-snug">{selectedOp.operation}</div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  {M15_PHASES.find((p) => p.id === selectedOp.phaseId)?.title} · {selectedOp.category}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono-tech">
                <span className="text-slate-400 font-sans">Source Hours:</span>
                <span className="text-right text-white">{selectedOp.hours} h</span>
                <span className="text-slate-400 font-sans">Source Days:</span>
                <span className="text-right text-amber-300">{selectedOp.daysSource.toFixed(2)} d</span>
                <span className="text-slate-400 font-sans">Source Com. Days:</span>
                <span className="text-right text-amber-200">{selectedOp.comDaysSource.toFixed(2)} d</span>
                <span className="text-slate-400 font-sans">Calc. Com. Days:</span>
                <span className="text-right text-violet-300">{selectedOp.calcComDays.toFixed(2)} d</span>
                <span className="text-slate-400 font-sans">Depth (MD / Est. TVD):</span>
                <span className="text-right text-cyan-300">
                  {selectedOp.depthMdM} / {selectedOp.tvdEstimateM.toFixed(1)} m
                </span>
                <span className="text-slate-400 font-sans">Simulated Window:</span>
                <span className="text-right text-emerald-300">
                  D{selectedOp.simStartDay.toFixed(2)} → D{selectedOp.simEndDay.toFixed(2)}
                </span>
              </div>

              {(selectedOp.sourceLabelNote || selectedOp.notes) && (
                <div className="bg-amber-950/30 border border-amber-500/35 rounded-lg p-2 text-[10.5px] text-amber-200 leading-relaxed">
                  {selectedOp.sourceLabelNote ?? selectedOp.notes}
                </div>
              )}

              {/* Change Operation Status */}
              <div className="space-y-1">
                <div className="text-[10.5px] font-semibold text-slate-300">Override Status (Simulated)</div>
                <div className="grid grid-cols-4 gap-1 text-[10px]">
                  {ALL_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleSetOpStatus(selectedOp.no, st)}
                      className={`px-1.5 py-1 rounded border font-semibold transition cursor-pointer ${
                        selectedOp.status === st
                          ? STATUS_BADGE[st]
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Delay / Deviation Simulator */}
              <div className="space-y-1.5 pt-1 border-t border-slate-800">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-semibold text-slate-300">Simulated Delay / Deviation</span>
                  <span className={`font-mono-tech font-bold ${selectedOp.simDelayHours > 0 ? 'text-rose-400' : selectedOp.simDelayHours < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {selectedOp.simDelayHours > 0 ? '+' : ''}{selectedOp.simDelayHours} h ({(selectedOp.simDelayHours / 24).toFixed(2)} d)
                  </span>
                </div>
                <input
                  type="range"
                  min={-24}
                  max={120}
                  step={2}
                  value={selectedOp.simDelayHours}
                  onChange={(e) => handleSetOpDelay(selectedOp.no, Number(e.target.value))}
                  className="w-full accent-rose-400"
                  aria-label="Adjust simulated operation delay hours"
                />
                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-tech">
                  {[-12, 0, 12, 24, 48].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleSetOpDelay(selectedOp.no, h)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                    >
                      {h === 0 ? '0 h (Reset)' : `${h > 0 ? '+' : ''}${h} h`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOWER TABBED WORKBENCH: Complete Table 15-1 / Phase Rollup / Audit */}
        <section className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden">
          <div className="px-3 pt-2.5 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {([
                ['table', `Complete Table 15-1 (${visibleOps.length}/${ops.length})`],
                ['phases', 'Phase Summary & Critical Milestones'],
                ['audit', `Source Audit & Discrepancies (${M15_DISCREPANCIES.length})`],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLowerTab(id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition cursor-pointer ${
                    lowerTab === id
                      ? 'bg-slate-900 text-cyan-300 border-cyan-400'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono-tech text-slate-500 pb-2 hidden sm:inline">
              Click any row to move the rig &amp; wellbore simulation to that stage
            </span>
          </div>

          <div className="p-3 sm:p-4">
            {lowerTab === 'table' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10px]">
                      <th className="py-2 pr-2">No</th>
                      <th className="py-2 px-2">Drilling Schedule Operation (Table 15-1)</th>
                      <th className="py-2 px-2">Hours</th>
                      <th className="py-2 px-2">Days</th>
                      <th className="py-2 px-2">Com. Days (Src)</th>
                      <th className="py-2 px-2">Com. Days (Calc)</th>
                      <th className="py-2 px-2">Delay</th>
                      <th className="py-2 px-2">Sim. End</th>
                      <th className="py-2 px-2">Depth (m)</th>
                      <th className="py-2 pl-2">Status (Sim)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {visibleOps.map((op) => {
                      const isSel = selectedOpNo === op.no;
                      return (
                        <tr
                          key={op.no}
                          onClick={() => handleSelectOp(op.no)}
                          className={`cursor-pointer transition ${
                            isSel ? 'bg-cyan-500/15' : 'hover:bg-slate-950/70'
                          }`}
                        >
                          <td className="py-2 pr-2 font-mono-tech text-slate-400">{op.no}</td>
                          <td className="py-2 px-2 min-w-[240px]">
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              <span>{op.operation}</span>
                              {op.sourceLabelNote && (
                                <span
                                  className="text-[9px] font-mono-tech text-amber-300 border border-amber-500/40 px-1 rounded"
                                  title={op.sourceLabelNote}
                                >
                                  NOTE
                                </span>
                              )}
                            </div>
                            <div className="text-[9.5px] text-slate-400">{op.category}</div>
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-slate-200">{op.hours}</td>
                          <td className="py-2 px-2 font-mono-tech text-slate-200">{op.daysSource.toFixed(2)}</td>
                          <td className="py-2 px-2 font-mono-tech text-amber-300">{op.comDaysSource.toFixed(2)}</td>
                          <td className="py-2 px-2 font-mono-tech text-violet-300">{op.calcComDays.toFixed(2)}</td>
                          <td
                            className={`py-2 px-2 font-mono-tech ${
                              op.simDelayHours > 0 ? 'text-rose-400 font-bold' : op.simDelayHours < 0 ? 'text-emerald-400' : 'text-slate-500'
                            }`}
                          >
                            {op.simDelayHours === 0 ? '—' : `${op.simDelayHours > 0 ? '+' : ''}${op.simDelayHours}h`}
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-cyan-300">D{op.simEndDay.toFixed(2)}</td>
                          <td className="py-2 px-2 font-mono-tech text-white">{op.depthMdM}</td>
                          <td className="py-2 pl-2" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={op.status}
                              onChange={(e) => handleSetOpStatus(op.no, e.target.value as M15OperationStatus)}
                              className={`text-[10px] font-mono-tech font-semibold px-1.5 py-0.5 rounded border cursor-pointer bg-slate-950 ${STATUS_BADGE[op.status]}`}
                              aria-label={`Change status for operation ${op.no}`}
                            >
                              {ALL_STATUSES.map((st) => (
                                <option key={st} value={st} className="bg-slate-950 text-white">
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {lowerTab === 'phases' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {M15_PHASES.map((ph) => {
                    const phOps = ops.filter((o) => o.phaseId === ph.id);
                    const hrs = phOps.reduce((s, o) => s + o.hours, 0);
                    const delayHrs = phOps.reduce((s, o) => s + o.simDelayHours, 0);
                    const pct = (hrs / MODULE15_META.calculatedTotalHours) * 100;
                    const firstOpNo = phOps[0]?.no ?? 1;
                    return (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => handleSelectOp(firstOpNo)}
                        className="text-left bg-slate-950 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-3 space-y-2 text-xs transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white" style={{ color: ph.accentColor }}>
                            {ph.order}. {ph.title}
                          </span>
                          <span className="font-mono-tech text-[10px] text-slate-400">{ph.opRangeLabel}</span>
                        </div>
                        <div className="flex justify-between font-mono-tech text-[11px] text-slate-300">
                          <span>{hrs} h ({(hrs / 24).toFixed(2)} d)</span>
                          <span>{pct.toFixed(1)}% of total</span>
                        </div>
                        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full" style={{ width: `${pct}%`, backgroundColor: ph.accentColor }} />
                        </div>
                        <div className="text-[10.5px] text-slate-400 flex justify-between">
                          <span>Target: {ph.targetDepthMdM} m MD</span>
                          {delayHrs !== 0 && (
                            <span className={delayHrs > 0 ? 'text-rose-400 font-mono-tech' : 'text-emerald-400 font-mono-tech'}>
                              Delay: {delayHrs > 0 ? '+' : ''}{delayHrs} h
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-amber-300" />
                    <span>Critical Schedule Milestones</span>
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10px]">
                          <th className="py-2 pr-3">Milestone</th>
                          <th className="py-2 px-2">Op #</th>
                          <th className="py-2 px-2">Depth (MD)</th>
                          <th className="py-2 px-2">Source Com. Day</th>
                          <th className="py-2 px-2">Calc. Day (h/24)</th>
                          <th className="py-2 pl-2">Simulated Day</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {M15_MILESTONES.map((ms) => {
                          const opRef = ops.find((o) => o.no === ms.opNo);
                          return (
                            <tr
                              key={ms.id}
                              onClick={() => handleSelectOp(ms.opNo)}
                              className="hover:bg-slate-950/70 cursor-pointer"
                            >
                              <td className="py-2 pr-3 font-bold" style={{ color: ms.color }}>{ms.label}</td>
                              <td className="py-2 px-2 font-mono-tech text-slate-400">#{ms.opNo}</td>
                              <td className="py-2 px-2 font-mono-tech text-white">{ms.depthMdM} m</td>
                              <td className="py-2 px-2 font-mono-tech text-amber-300">D{ms.sourceComDay.toFixed(2)}</td>
                              <td className="py-2 px-2 font-mono-tech text-violet-300">D{ms.calcComDay.toFixed(2)}</td>
                              <td className="py-2 pl-2 font-mono-tech text-cyan-300">
                                D{(opRef?.simEndDay ?? ms.sourceComDay).toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {lowerTab === 'audit' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {M15_DISCREPANCIES.map((d) => (
                  <div
                    key={d.id}
                    className={`rounded-xl p-3 space-y-1 border ${
                      d.severity === 'Audit Flag'
                        ? 'bg-rose-950/25 border-rose-500/45'
                        : 'bg-amber-950/25 border-amber-500/40'
                    }`}
                  >
                    <div
                      className={`font-bold flex items-center gap-1.5 ${
                        d.severity === 'Audit Flag' ? 'text-rose-300' : 'text-amber-300'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{d.title}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{d.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Automated Validation Matrix */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Part 15 Automated Data Validation Matrix</h3>
            <span className="font-mono-tech text-xs font-bold text-emerald-400">
              {passedCount}/{checks.length} PASSED
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {checks.map((ck) => (
              <div
                key={ck.name}
                className={`bg-slate-950 border rounded-lg px-3 py-2 flex items-start justify-between gap-2 ${
                  ck.passed ? 'border-emerald-500/30' : 'border-rose-500/50'
                }`}
              >
                <div>
                  <div className="font-bold text-white">{ck.name}</div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5">{ck.detail}</div>
                </div>
                <span
                  className={`font-mono-tech text-[10px] font-bold shrink-0 ${
                    ck.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {ck.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Review & Navigation Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule14}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Part 14</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Part 15 Reviewed (Edu)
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
                <span>Mark Part 15 Reviewed</span>
              </button>
            )}
          </div>

          {onGoToModule16 ? (
            <button
              type="button"
              onClick={onGoToModule16}
              className="px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <span>Next: Part 16 (HSE)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="px-3 py-2 rounded-lg border border-emerald-500/35 bg-emerald-950/35 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Modules 01–15 Complete</span>
            </span>
          )}
        </footer>
      </main>
    </div>
  );
}
