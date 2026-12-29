import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cylinder,
  Droplets,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  M9_CASING_RECORDS,
  M9_DRILL_SIZES,
  M9_DRILLING_TORQUE_ROWS,
  M9_HYDRAULIC_RECORDS,
  MODULE09_META,
} from '../../data/bucs151hModule09Data';
import { runModule09DataValidation } from '../../data/bucs151hModule09Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  M9AnimState,
  M9CasingId,
  M9DrillSizeId,
  M9HydraulicColId,
  M9OperationName,
  M9SimMode,
  Module09NavId,
} from '../../types/module09';
import { M9AnimatedLoop2D } from './M9AnimatedLoop2D';
import { M9CasingRunningPanel } from './M9CasingRunningPanel';
import { M9DrillingTorquePanel } from './M9DrillingTorquePanel';
import { M9HydraulicExplorer } from './M9HydraulicExplorer';
import { M9TagBadge } from './M9TagBadge';

interface Module09ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule08: () => void;
  onGoToModule10?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module09NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '9.1 Overview', icon: Layers },
  { id: 'hydraulics', label: '9.2 Hydraulic Calculation', icon: Droplets },
  { id: 'drilling-torque', label: '9.3 Drilling Friction & Torque', icon: Activity },
  { id: 'casing-running', label: '9.4 Running Casings', icon: Cylinder },
  { id: 'simulator', label: '9.5 Interactive 2D Simulator', icon: Sparkles },
  { id: 'source-notes', label: '9.6 Source Notes & Validation', icon: FileText },
];

const SOURCE_NOTES_CARDS = [
  {
    title: 'Table 9-1 — Downhole Hydraulic Adjustments',
    badge: 'SOURCE NOTE' as const,
    detail: MODULE09_META.table91Note,
    context: 'Applies to all five planned hydraulic intervals (16", 12-1/4", 8-1/2" Upper, 8-1/2" Lower, and 6").',
  },
  {
    title: 'Table 9-2 — 6" Hole Agitator Recommendation',
    badge: 'SOURCE NOTE' as const,
    detail: MODULE09_META.table92Note,
    context: 'Highlighted conceptually in the 2D simulator whenever the 6" drilling section is selected.',
  },
  {
    title: 'Table 9-2 & 9-3 — Top Drive System (TDS) Weight Exclusion',
    badge: 'SOURCE NOTE' as const,
    detail: MODULE09_META.table93Note,
    context: 'Hookload values listed in both drilling and casing-running tables exclude the traveling/top-drive assembly weight.',
  },
  {
    title: 'Dash Entries & Missing Values',
    badge: 'SOURCE DATA' as const,
    detail: 'Cells printed as dashes in the source program (such as Slide Drilling torque for 16", 12-1/4", and 6", and non-rotary casing runs in Table 9-3) are displayed as "—" rather than substituted with zero or interpolated values.',
    context: 'Distinguishes explicit source 0.0 entries (e.g., POOH, RIH, and 8-1/2" Slide Drilling) from omitted dash entries.',
  },
  {
    title: 'Split 8-1/2" Hydraulic Interval',
    badge: 'PLANNED CALCULATION' as const,
    detail: 'Table 9-1 separates the 8-1/2" hole into Upper (2826.5~3350 m, MW 1.25 g/cm³) and Lower (3350~4203.59 m, MW 1.35 g/cm³) columns. Both columns are preserved separately so ECD and SPP differences remain visible.',
    context: 'Do not average Upper and Lower columns together when reviewing bottomhole ECD.',
  },
  {
    title: 'Conceptual Animation Scope',
    badge: 'CONCEPTUAL VISUALIZATION' as const,
    detail: 'Circulation speed, pipe oscillation, and helical rotation indicators are proportional conceptual cues driven by the selected planned record. They do not represent live rig sensor data or operational commands.',
    context: 'Intended exclusively for petroleum-engineering study of the BUCS-151H Well Drilling Program.',
  },
];

export function Module09View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule08,
  onGoToModule10,
  mobileNavOpen,
  onCloseMobileNav,
}: Module09ViewProps) {
  const [activeNav, setActiveNav] = useState<Module09NavId>('overview');
  const [hydraulicId, setHydraulicId] = useState<M9HydraulicColId>('8-1/2-lower');
  const [drillSizeId, setDrillSizeId] = useState<M9DrillSizeId>('8-1/2');
  const [drillOp, setDrillOp] = useState<M9OperationName>('Rotary Drilling');
  const [casingId, setCasingId] = useState<M9CasingId>('7-rotary');
  const [simMode, setSimMode] = useState<M9SimMode>('hydraulic');

  const [anim, setAnim] = useState<M9AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;
    let lastCommit = 0;
    let isHidden = document.hidden;
    const onVis = () => {
      isHidden = document.hidden;
      lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVis);

    let accum = anim.timeSec;
    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isHidden) {
        accum += dt * anim.speed;
        if (ts - lastCommit >= 34) {
          lastCommit = ts;
          setAnim((prev) => ({ ...prev, timeSec: accum }));
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim.running, anim.speed, reducedMotion]);

  const validationResults = useMemo(() => runModule09DataValidation(), []);
  const passedCount = validationResults.filter((c) => c.passed).length;

  const peakSpp = useMemo(
    () => Math.max(...M9_HYDRAULIC_RECORDS.map((r) => r.sppPsi)),
    []
  );
  const peakTorque = useMemo(
    () =>
      Math.max(
        ...M9_DRILLING_TORQUE_ROWS.flatMap((row) =>
          M9_DRILL_SIZES.map((s) => row.values[s.id].torqueNm ?? 0)
        )
      ),
    []
  );

  const navigate = (id: Module09NavId) => {
    setActiveNav(id);
    if (id === 'hydraulics') setSimMode('hydraulic');
    if (id === 'drilling-torque') setSimMode('drilling');
    if (id === 'casing-running') setSimMode('casing');
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const animControls = {
    anim,
    reducedMotion,
    onPlayResume: () => setAnim((p) => ({ ...p, running: true })),
    onPause: () => setAnim((p) => ({ ...p, running: false })),
    onReset: () => setAnim({ running: false, speed: 1, timeSec: 0 }),
    onSpeed: (speed: number) => setAnim((p) => ({ ...p, speed })),
  };

  const renderNotice = () => (
    <div className="bg-sky-950/35 border border-sky-500/40 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-sky-100 leading-relaxed">
      <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-sky-200">Planned Calculation Reference</span>
          <M9TagBadge category="PLANNED CALCULATION" compact />
        </div>
        <p>{MODULE09_META.educationalNotice}</p>
      </div>
    </div>
  );

  const renderValidationPanel = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-white">
            Automated Module 09 Validation ({passedCount}/{validationResults.length} Passed)
          </h3>
        </div>
        <span className="text-[10.5px] font-mono-tech text-emerald-400">
          VERIFIED AT RUNTIME
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
        {validationResults.map((chk) => (
          <div
            key={chk.name}
            className={`rounded-xl border px-3 py-2 flex items-start gap-2 text-[11px] ${
              chk.passed
                ? 'bg-slate-950 border-emerald-500/25'
                : 'bg-rose-950/30 border-rose-500/50'
            }`}
          >
            {chk.passed ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div className="font-semibold text-slate-100 leading-snug">{chk.name}</div>
              <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{chk.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
      {/* Left Sticky Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
        } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
      >
        <div className="space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Module 09 Sections
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1">
          <div className="text-[11px] font-semibold text-slate-300">Data Classification</div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Tables 9-1 to 9-3</span>
              <M9TagBadge category="PLANNED CALCULATION" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Official Footnotes</span>
              <M9TagBadge category="SOURCE NOTE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Schematic</span>
              <M9TagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400 flex items-center justify-between">
            <span>Validation Checks</span>
            <span
              className={`font-mono-tech font-bold ${
                passedCount === validationResults.length
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}
            >
              {passedCount}/{validationResults.length} PASS
            </span>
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
        {/* KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Hydraulic Intervals</span>
              <span className="font-mono-tech text-cyan-400">T9-1</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {M9_HYDRAULIC_RECORDS.length} Columns
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Drilling Ops</span>
              <span className="font-mono-tech text-sky-400">T9-2</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {M9_DRILLING_TORQUE_ROWS.length} × {M9_DRILL_SIZES.length} Matrix
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Casing Runs</span>
              <span className="font-mono-tech text-emerald-400">T9-3</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {M9_CASING_RECORDS.length} Strings
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Peak SPP</span>
              <span className="font-mono-tech text-cyan-400">16"</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-cyan-300 mt-0.5 tabular-nums">
              {peakSpp.toFixed(1)} psi
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Peak Torque</span>
              <span className="font-mono-tech text-amber-400">8-1/2"</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5 tabular-nums">
              {peakTorque.toFixed(1)} N·m
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Validation</span>
              <span className="font-mono-tech text-emerald-400">CHECK</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {passedCount}/{validationResults.length} PASS
            </div>
          </div>
        </section>

        {renderNotice()}

        {/* ===================== 9.1 OVERVIEW ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      9.1 {MODULE09_META.title} — {MODULE09_META.wellName}
                    </h2>
                    <M9TagBadge category="SOURCE DATA" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE09_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-cyan-300 font-semibold">
                  {MODULE09_META.field} · {MODULE09_META.rig}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                This module reproduces the complete planned engineering calculations from Section 9 of the BUCS-151H drilling program: circulating hydraulics across five depth intervals (Table 9-1), hookload and surface torque while drilling (Table 9-2), and casing/liner running weights and rotary hanger torque (Table 9-3).
              </p>
            </section>

            {/* Quick Section Jump Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  nav: 'hydraulics' as const,
                  title: '9.2 Hydraulic Calculation',
                  sub: 'Table 9-1 · 5 intervals · SPP, HHP, ECD',
                  border: 'border-cyan-500/40',
                  text: 'text-cyan-300',
                },
                {
                  nav: 'drilling-torque' as const,
                  title: '9.3 Drilling Friction & Torque',
                  sub: 'Table 9-2 · 6 operations × 4 depths',
                  border: 'border-amber-500/40',
                  text: 'text-amber-300',
                },
                {
                  nav: 'casing-running' as const,
                  title: '9.4 Running Casings',
                  sub: 'Table 9-3 · 4 casing & liner runs',
                  border: 'border-emerald-500/40',
                  text: 'text-emerald-300',
                },
                {
                  nav: 'simulator' as const,
                  title: '9.5 2D Engineering Visualizer',
                  sub: 'Interactive flow, torque & casing view',
                  border: 'border-sky-500/40',
                  text: 'text-sky-300',
                },
              ].map((card) => (
                <button
                  key={card.nav}
                  type="button"
                  onClick={() => navigate(card.nav)}
                  className={`text-left bg-slate-900 hover:bg-slate-800 border ${card.border} rounded-xl p-3.5 transition cursor-pointer`}
                >
                  <div className={`text-xs font-bold ${card.text}`}>{card.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
                </button>
              ))}
            </section>

            <M9AnimatedLoop2D
              mode={simMode}
              onSelectMode={setSimMode}
              hydraulicId={hydraulicId}
              drillSizeId={drillSizeId}
              drillOp={drillOp}
              casingId={casingId}
              {...animControls}
            />

            {renderValidationPanel()}
          </div>
        )}

        {/* ===================== 9.2 HYDRAULIC CALCULATION ===================== */}
        {activeNav === 'hydraulics' && (
          <div className="space-y-4">
            <M9HydraulicExplorer
              selectedId={hydraulicId}
              onSelect={(id) => {
                setHydraulicId(id);
                setSimMode('hydraulic');
              }}
            />
            <M9AnimatedLoop2D
              mode={simMode}
              onSelectMode={setSimMode}
              hydraulicId={hydraulicId}
              drillSizeId={drillSizeId}
              drillOp={drillOp}
              casingId={casingId}
              {...animControls}
            />
          </div>
        )}

        {/* ===================== 9.3 DRILLING FRICTION & TORQUE ===================== */}
        {activeNav === 'drilling-torque' && (
          <div className="space-y-4">
            <M9DrillingTorquePanel
              selectedSize={drillSizeId}
              onSelectSize={(s) => {
                setDrillSizeId(s);
                setSimMode('drilling');
              }}
              selectedOp={drillOp}
              onSelectOp={(op) => {
                setDrillOp(op);
                setSimMode('drilling');
              }}
            />
            <M9AnimatedLoop2D
              mode={simMode}
              onSelectMode={setSimMode}
              hydraulicId={hydraulicId}
              drillSizeId={drillSizeId}
              drillOp={drillOp}
              casingId={casingId}
              {...animControls}
            />
          </div>
        )}

        {/* ===================== 9.4 RUNNING CASINGS ===================== */}
        {activeNav === 'casing-running' && (
          <div className="space-y-4">
            <M9CasingRunningPanel
              selectedId={casingId}
              onSelect={(id) => {
                setCasingId(id);
                setSimMode('casing');
              }}
            />
            <M9AnimatedLoop2D
              mode={simMode}
              onSelectMode={setSimMode}
              hydraulicId={hydraulicId}
              drillSizeId={drillSizeId}
              drillOp={drillOp}
              casingId={casingId}
              {...animControls}
            />
          </div>
        )}

        {/* ===================== 9.5 STANDALONE 2D SIMULATOR ===================== */}
        {activeNav === 'simulator' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                    9.5 Interactive 2D Engineering Simulator
                  </h2>
                </div>
                <M9TagBadge category="CONCEPTUAL VISUALIZATION" compact />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[10.5px] font-semibold text-cyan-300 block">
                    Table 9-1 Interval
                  </span>
                  <select
                    value={hydraulicId}
                    onChange={(e) => {
                      setHydraulicId(e.target.value as M9HydraulicColId);
                      setSimMode('hydraulic');
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-mono-tech cursor-pointer"
                  >
                    {M9_HYDRAULIC_RECORDS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.shortLabel}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10.5px] font-semibold text-amber-300 block">
                      Table 9-2 Size
                    </span>
                    <select
                      value={drillSizeId}
                      onChange={(e) => {
                        setDrillSizeId(e.target.value as M9DrillSizeId);
                        setSimMode('drilling');
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-mono-tech cursor-pointer"
                    >
                      {M9_DRILL_SIZES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10.5px] font-semibold text-amber-300 block">
                      Operation
                    </span>
                    <select
                      value={drillOp}
                      onChange={(e) => {
                        setDrillOp(e.target.value as M9OperationName);
                        setSimMode('drilling');
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 cursor-pointer"
                    >
                      {M9_DRILLING_TORQUE_ROWS.map((row) => (
                        <option key={row.operation} value={row.operation}>
                          {row.operation}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="space-y-1">
                  <span className="text-[10.5px] font-semibold text-emerald-300 block">
                    Table 9-3 Casing Run
                  </span>
                  <select
                    value={casingId}
                    onChange={(e) => {
                      setCasingId(e.target.value as M9CasingId);
                      setSimMode('casing');
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-mono-tech cursor-pointer"
                  >
                    {M9_CASING_RECORDS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortLabel} ({c.runningDepthM} m)
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <M9AnimatedLoop2D
              mode={simMode}
              onSelectMode={setSimMode}
              hydraulicId={hydraulicId}
              drillSizeId={drillSizeId}
              drillOp={drillOp}
              casingId={casingId}
              {...animControls}
            />
          </div>
        )}

        {/* ===================== 9.6 SOURCE NOTES & VALIDATION ===================== */}
        {activeNav === 'source-notes' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  9.6 Source Notes &amp; Validation Summary
                </h2>
                <M9TagBadge category="SOURCE DATA" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Source Document:{' '}
                <span className="font-mono-tech text-slate-100">
                  {MODULE09_META.sourceDocumentName}
                </span>{' '}
                · {MODULE09_META.sourceSectionLabel}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SOURCE_NOTES_CARDS.map((card) => (
                <article
                  key={card.title}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-white">{card.title}</h3>
                    <M9TagBadge category={card.badge} compact />
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">&ldquo;{card.detail}&rdquo;</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{card.context}</p>
                </article>
              ))}
            </div>

            {renderValidationPanel()}

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  Module 09 Local Educational Review
                </div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed Tables 9-1, 9-2, and 9-3, their official footnotes, and the interactive 2D simulator.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {review.reviewed && (
                  <button
                    type="button"
                    onClick={onClearReview}
                    className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Clear Review
                  </button>
                )}
                <button
                  type="button"
                  onClick={onMarkReviewed}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    review.reviewed
                      ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>MODULE 09 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule08}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 08</span>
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
              <span>MODULE 09 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToModule10}
            disabled={!onGoToModule10}
            className="px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-50 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 10</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
