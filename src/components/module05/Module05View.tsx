import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FastForward,
  FileBarChart2,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Table2,
  Waves,
  XCircle,
} from 'lucide-react';
import {
  ALL_ORIGINAL_HYDRAULIC_CHARTS,
  HYDRAULIC_SECTION_LIST,
  HYDRAULIC_SECTIONS,
  MODULE05_META,
} from '../../data/bucs151hModule05Data';
import { runModule05DataValidation } from '../../data/bucs151hModule05Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  HydraulicSectionId,
  Module05AnimState,
  Module05NavId,
} from '../../types/module05';
import { HoleCleaningSummaryPanel } from './HoleCleaningSummaryPanel';
import { HydraulicCirculationSimulator } from './HydraulicCirculationSimulator';
import { HydraulicInteractiveCharts } from './HydraulicInteractiveCharts';
import { HydraulicTagBadge } from './HydraulicTagBadge';
import { OriginalHydraulicChartPanel } from './OriginalHydraulicChartPanel';
import { PressureLossExplorer } from './PressureLossExplorer';
import { VerifiedHydraulicTables } from './VerifiedHydraulicTables';

interface Module05ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule04: () => void;
  onGoToModule06?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module05NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview Dashboard', icon: Layers },
  { id: 'hyd-8-5', label: '8½-Inch Hole', icon: Gauge },
  { id: 'hyd-6-0', label: '6-Inch Hole', icon: Gauge },
  { id: 'circulation', label: '2D Circulation Sim', icon: Droplets },
  { id: 'pressure-loss', label: 'Pressure Loss', icon: Activity },
  { id: 'annular-velocity', label: 'Annular Velocity', icon: Waves },
  { id: 'verified-params', label: 'Verified Parameters', icon: Table2 },
  { id: 'original-charts', label: 'Original Charts (4)', icon: FileBarChart2 },
  { id: 'hole-cleaning', label: 'Hole Cleaning & Review', icon: BookOpen },
];

const SPEEDS = [
  { label: 'Slow', value: 0.5 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

export function Module05View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule04,
  onGoToModule06,
  mobileNavOpen,
  onCloseMobileNav,
}: Module05ViewProps) {
  const [activeNav, setActiveNav] = useState<Module05NavId>('overview');
  const [activeSection, setActiveSection] = useState<HydraulicSectionId>('hyd-8-5');

  // Independent animation loop 1: 2D Circulation Simulator
  const [circAnim, setCircAnim] = useState<Module05AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  // Independent animation loop 2: Conceptual Chart Progressive Animations
  const [chartAnim, setChartAnim] = useState<Module05AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  const validationResults = useMemo(() => runModule05DataValidation(), []);
  const passedCount = validationResults.filter((r) => r.passed).length;

  useEffect(() => {
    if (!circAnim.running || reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;
    let lastCommit = 0;
    let isHidden = document.hidden;
    const onVis = () => {
      isHidden = document.hidden;
      lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVis);

    let accum = circAnim.timeSec;
    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isHidden) {
        accum += dt * circAnim.speed;
        if (ts - lastCommit >= 55) {
          lastCommit = ts;
          setCircAnim((prev) => ({ ...prev, timeSec: accum }));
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
  }, [circAnim.running, circAnim.speed, reducedMotion]);

  useEffect(() => {
    if (!chartAnim.running || reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;
    let lastCommit = 0;
    let isHidden = document.hidden;
    const onVis = () => {
      isHidden = document.hidden;
      lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVis);

    let accum = chartAnim.timeSec;
    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isHidden) {
        accum += dt * chartAnim.speed;
        if (ts - lastCommit >= 60) {
          lastCommit = ts;
          setChartAnim((prev) => ({ ...prev, timeSec: accum }));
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
  }, [chartAnim.running, chartAnim.speed, reducedMotion]);

  const navigate = (id: Module05NavId) => {
    setActiveNav(id);
    if (id === 'hyd-8-5' || id === 'hyd-6-0') {
      setActiveSection(id);
    }
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSectionDashboard = (secId: HydraulicSectionId) => {
    const sec = HYDRAULIC_SECTIONS[secId];
    const isSix = secId === 'hyd-6-0';
    return (
      <div className="space-y-4">
        <section className={`bg-slate-900 border ${sec.accentBorderClass} rounded-2xl p-4 space-y-3`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Gauge className={`w-4 h-4 ${sec.accentTextClass}`} />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  {sec.title}
                </h2>
                <HydraulicTagBadge category="SOURCE DATA" compact />
              </div>
              <p className="text-xs text-slate-400">{sec.subtitle}</p>
            </div>
            <div className={`px-3 py-1.5 rounded-lg border ${sec.accentBorderClass} ${sec.accentBgClass} text-xs font-mono-tech font-bold ${sec.accentTextClass}`}>
              Min Clean Q: {sec.minCleaningFlowRateM3Min.toFixed(4)} m³/min
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Table Flow Rate</div>
              <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
                {isSix ? '800 L/min' : '1500 L/min'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Mud Weight</div>
              <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
                {isSix ? '1.20 g/cm³' : '1.25 / 1.35'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Standpipe (SPP)</div>
              <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">
                {isSix ? '3277.6 psi' : '1267.6 / 2639.3'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Bit HHP</div>
              <div className="text-sm font-bold font-mono-tech text-fuchsia-300 mt-0.5">
                {isSix ? '6.24 HHP' : '36.17 / 39.06'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">ECD on Bottom</div>
              <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
                {isSix ? '1.32 g/cm³' : '1.33 / 1.51'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Min Ann. Vel.</div>
              <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
                {isSix ? '0.58 m/s' : '1.09 m/s'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300">
              {sec.sectionSummaryEn}
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sky-100" dir="rtl">
              {sec.sectionSummaryAr}
            </div>
          </div>
        </section>

        {/* Animated 2D Circulation for this section */}
        <HydraulicCirculationSimulator
          sectionId={secId}
          anim={circAnim}
          reducedMotion={reducedMotion}
          onChangeSection={(next) => {
            setActiveSection(next);
            setActiveNav(next);
          }}
        />

        {/* Interactive Conceptual Animated Charts */}
        <HydraulicInteractiveCharts
          sectionId={secId}
          mode="both"
          chartAnim={chartAnim}
          reducedMotion={reducedMotion}
          onToggleChartAnim={() => setChartAnim((p) => ({ ...p, running: !p.running }))}
          onResetChartAnim={() => setChartAnim({ running: true, speed: 1, timeSec: 0 })}
          onChangeChartSpeed={(spd) => setChartAnim((p) => ({ ...p, speed: spd }))}
        />

        {/* Separate Original Source Reference Charts */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <OriginalHydraulicChartPanel
            title={`Original BUCS-151H Hydraulic Analysis Charts — ${sec.title}`}
            charts={[sec.pressureLossChart, sec.annularVelocityChart]}
          />
        </section>
      </div>
    );
  };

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
            Module 05 Sections
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/45'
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
              <span className="text-[10.5px] text-slate-400">Charts &amp; Table 9-1</span>
              <HydraulicTagBadge category="SOURCE DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Unit Conversions</span>
              <HydraulicTagBadge category="DERIVED DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Animations</span>
              <HydraulicTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400 flex items-center justify-between">
            <span>Validation Checks</span>
            <span className={`font-mono-tech font-bold ${passedCount === validationResults.length ? 'text-emerald-400' : 'text-rose-400'}`}>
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

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Global KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Well / TD</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {MODULE05_META.totalDepthDisplay}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>8½&quot; Clean Q</span>
              <span className="font-mono-tech text-sky-400">CHART</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">
              1.6663 <span className="text-[10px] text-slate-400">m³/min</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>6&quot; Clean Q</span>
              <span className="font-mono-tech text-emerald-400">CHART</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              1.0349 <span className="text-[10px] text-slate-400">m³/min</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>SPP Range</span>
              <span className="font-mono-tech text-emerald-400">TABLE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              1267.6–3277.6
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>ECD Range</span>
              <span className="font-mono-tech text-emerald-400">TABLE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              1.32–1.51 <span className="text-[10px] text-slate-400">g/cm³</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Original Charts</span>
              <span className="font-mono-tech text-cyan-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {ALL_ORIGINAL_HYDRAULIC_CHARTS.length} Verified
            </div>
          </div>
        </section>

        {/* Circulation Animation Playback Controls Bar */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-cyan-300 mr-1">Circulation:</span>
            {circAnim.running ? (
              <button
                type="button"
                onClick={() => setCircAnim((p) => ({ ...p, running: false }))}
                className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCircAnim((p) => ({ ...p, running: true }))}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{circAnim.timeSec > 0 ? 'Resume' : 'Play'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCircAnim({ running: false, speed: 1, timeSec: 0 })}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
              <FastForward className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {SPEEDS.map((spd) => (
                <button
                  key={spd.label}
                  type="button"
                  onClick={() => setCircAnim((p) => ({ ...p, speed: spd.value }))}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    circAnim.speed === spd.value
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/60'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono-tech">
            <span className={reducedMotion ? 'text-slate-400' : circAnim.running ? 'text-cyan-400' : 'text-amber-400'}>
              {reducedMotion ? 'REDUCED MOTION' : circAnim.running ? 'FLUID LOOP ACTIVE' : 'PAUSED'}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">t = {circAnim.timeSec.toFixed(1)} s</span>
          </div>
        </section>

        {/* ===================== OVERVIEW DASHBOARD ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            {/* Hero Identity + Two Large Section-Selection Panels */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      {MODULE05_META.title} — {MODULE05_META.wellName}
                    </h2>
                    <HydraulicTagBadge category="SOURCE DATA" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE05_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-cyan-300 font-semibold">
                  {MODULE05_META.field} · {MODULE05_META.rig}
                </span>
              </div>

              {/* TWO LARGE SECTION-SELECTION PANELS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => navigate('hyd-8-5')}
                  className="text-left bg-gradient-to-br from-sky-950/60 to-slate-950 hover:from-sky-900/50 border border-sky-500/45 hover:border-sky-300 rounded-2xl p-5 space-y-2.5 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-sky-300 tracking-wide">
                      1. 8½-INCH HOLE HYDRAULICS
                    </span>
                    <ChevronRight className="w-5 h-5 text-sky-300" />
                  </div>
                  <p className="text-xs text-slate-300">
                    Interval 2,826.5–4,203.59 m · Table Flow Rate: 1,500 L/min (1.500 m³/min) · Chart Min Cleaning Q: <strong className="text-sky-200 font-mono-tech">1.6663 m³/min</strong>
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono-tech pt-1">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">SPP: 1267.63 / 2639.25 psi</span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">ECD: 1.33 / 1.51</span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-fuchsia-300">5×16 Nozzles</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('hyd-6-0')}
                  className="text-left bg-gradient-to-br from-emerald-950/60 to-slate-950 hover:from-emerald-900/50 border border-emerald-500/45 hover:border-emerald-300 rounded-2xl p-5 space-y-2.5 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-emerald-300 tracking-wide">
                      2. 6-INCH HOLE HYDRAULICS
                    </span>
                    <ChevronRight className="w-5 h-5 text-emerald-300" />
                  </div>
                  <p className="text-xs text-slate-300">
                    Interval 4,203.59–4,563.87 m · Table Flow Rate: 800 L/min (0.800 m³/min) · Chart Min Cleaning Q: <strong className="text-emerald-200 font-mono-tech">1.0349 m³/min</strong>
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono-tech pt-1">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">SPP: 3277.6 psi</span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">ECD: 1.32</span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-fuchsia-300">6×14 Nozzles</span>
                  </div>
                </button>
              </div>

              {/* Compact Summary Notice */}
              <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3 text-xs text-slate-300 leading-relaxed">
                <strong className="text-amber-300">Source Hydraulic Summary: </strong>
                {MODULE05_META.summarySourceText}
              </div>
              <p className="text-[11px] text-slate-500 italic">{MODULE05_META.nonLiveNotice}</p>
            </section>

            {/* Quick Navigation Cards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { nav: 'circulation' as const, title: '2D Circulation Sim', sub: 'Animated fluid, jets & cuttings', color: 'border-cyan-500/40 text-cyan-300' },
                { nav: 'pressure-loss' as const, title: 'Pressure-Loss Analysis', sub: '5 loss paths linked to flow loop', color: 'border-blue-500/40 text-blue-300' },
                { nav: 'annular-velocity' as const, title: 'Annular Velocity', sub: 'Critical vs. pump-rate profiles', color: 'border-emerald-500/40 text-emerald-300' },
                { nav: 'verified-params' as const, title: 'Verified Parameters', sub: 'Calculation tables + conversions', color: 'border-amber-500/40 text-amber-300' },
              ].map((card) => (
                <button
                  key={card.nav}
                  type="button"
                  onClick={() => navigate(card.nav)}
                  className={`text-left bg-slate-900 hover:bg-slate-800 border ${card.color.split(' ')[0]} rounded-xl p-3.5 transition cursor-pointer`}
                >
                  <div className={`text-xs font-bold ${card.color.split(' ')[1]}`}>{card.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
                </button>
              ))}
            </section>

            {/* Live 2D Hydraulic Circulation Preview */}
            <HydraulicCirculationSimulator
              sectionId={activeSection}
              anim={circAnim}
              reducedMotion={reducedMotion}
              onChangeSection={setActiveSection}
            />

            {/* Automated Data Validation Panel */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white">
                    Automated Hydraulic Source Validation ({passedCount}/{validationResults.length} Passed)
                  </h3>
                </div>
                <span className="text-[10.5px] font-mono-tech text-emerald-400">VERIFIED AT RUNTIME</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                {validationResults.map((chk) => (
                  <div
                    key={chk.name}
                    className={`rounded-xl border px-3 py-2 flex items-start gap-2 text-[11px] ${
                      chk.passed ? 'bg-slate-950 border-emerald-500/25' : 'bg-rose-950/30 border-rose-500/50'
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
          </div>
        )}

        {/* ===================== SECTION A: 8.5-INCH ===================== */}
        {activeNav === 'hyd-8-5' && renderSectionDashboard('hyd-8-5')}

        {/* ===================== SECTION B: 6-INCH ===================== */}
        {activeNav === 'hyd-6-0' && renderSectionDashboard('hyd-6-0')}

        {/* ===================== FULL 2D CIRCULATION ===================== */}
        {activeNav === 'circulation' && (
          <HydraulicCirculationSimulator
            sectionId={activeSection}
            anim={circAnim}
            reducedMotion={reducedMotion}
            onChangeSection={setActiveSection}
          />
        )}

        {/* ===================== PRESSURE LOSS EXPLORER ===================== */}
        {activeNav === 'pressure-loss' && (
          <div className="space-y-4">
            <PressureLossExplorer
              sectionId={activeSection}
              anim={circAnim}
              reducedMotion={reducedMotion}
              onChangeSection={setActiveSection}
            />
            <HydraulicInteractiveCharts
              sectionId={activeSection}
              mode="pressure"
              chartAnim={chartAnim}
              reducedMotion={reducedMotion}
              onToggleChartAnim={() => setChartAnim((p) => ({ ...p, running: !p.running }))}
              onResetChartAnim={() => setChartAnim({ running: true, speed: 1, timeSec: 0 })}
              onChangeChartSpeed={(spd) => setChartAnim((p) => ({ ...p, speed: spd }))}
            />
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <OriginalHydraulicChartPanel
                title="Original Pressure-Loss Source Charts"
                charts={[
                  HYDRAULIC_SECTIONS['hyd-8-5'].pressureLossChart,
                  HYDRAULIC_SECTIONS['hyd-6-0'].pressureLossChart,
                ]}
              />
            </section>
          </div>
        )}

        {/* ===================== ANNULAR VELOCITY ===================== */}
        {activeNav === 'annular-velocity' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-3">
              <span className="text-xs font-semibold text-slate-400 mr-1">Active Section:</span>
              {(['hyd-8-5', 'hyd-6-0'] as HydraulicSectionId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    activeSection === id
                      ? `${HYDRAULIC_SECTIONS[id].accentBgClass} ${HYDRAULIC_SECTIONS[id].accentTextClass} ${HYDRAULIC_SECTIONS[id].accentBorderClass}`
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {HYDRAULIC_SECTIONS[id].shortLabel}
                </button>
              ))}
            </div>
            <HydraulicInteractiveCharts
              sectionId={activeSection}
              mode="velocity"
              chartAnim={chartAnim}
              reducedMotion={reducedMotion}
              onToggleChartAnim={() => setChartAnim((p) => ({ ...p, running: !p.running }))}
              onResetChartAnim={() => setChartAnim({ running: true, speed: 1, timeSec: 0 })}
              onChangeChartSpeed={(spd) => setChartAnim((p) => ({ ...p, speed: spd }))}
            />
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <OriginalHydraulicChartPanel
                title="Original Annular-Velocity Source Charts (8½-inch & 6-inch)"
                charts={[
                  HYDRAULIC_SECTIONS['hyd-8-5'].annularVelocityChart,
                  HYDRAULIC_SECTIONS['hyd-6-0'].annularVelocityChart,
                ]}
              />
            </section>
            <HydraulicCirculationSimulator
              sectionId={activeSection}
              anim={circAnim}
              reducedMotion={reducedMotion}
              onChangeSection={setActiveSection}
            />
          </div>
        )}

        {/* ===================== VERIFIED PARAMETERS ===================== */}
        {activeNav === 'verified-params' && <VerifiedHydraulicTables />}

        {/* ===================== ALL 4 ORIGINAL CHARTS ===================== */}
        {activeNav === 'original-charts' && (
          <div className="space-y-4">
            {HYDRAULIC_SECTION_LIST.map((sec) => (
              <section key={sec.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <OriginalHydraulicChartPanel
                  title={`Original BUCS-151H Hydraulic Analysis — ${sec.title}`}
                  charts={[sec.pressureLossChart, sec.annularVelocityChart]}
                />
              </section>
            ))}
          </div>
        )}

        {/* ===================== HOLE CLEANING & REVIEW ===================== */}
        {activeNav === 'hole-cleaning' && (
          <div className="space-y-4">
            <HoleCleaningSummaryPanel />
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Module 05 Local Educational Review</div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed the BUCS-151H Hydraulic Analysis charts, verified parameters, and circulation simulator.'}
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
                  <span>MODULE 05 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule04}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 04</span>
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
              <span>MODULE 05 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToModule06}
            className="px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 06</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
