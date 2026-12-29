import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  Layers,
  RadioTower,
  RefreshCcw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  BHA_CONFIGURATIONS,
  BHA_FILTER_OPTIONS,
  BHA_HOLE_SIZES,
  BHA_HOLE_SIZE_LIST,
  MODULE07_META,
  WIPER_TRIP_CONFIG_IDS,
  getBhaConfigById,
} from '../../data/bucs151hModule07Data';
import { runModule07DataValidation } from '../../data/bucs151hModule07Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  BhaAnimState,
  BhaFilterCategory,
  BhaHoleSizeId,
  BhaSequenceItem,
  Module07NavId,
} from '../../types/module07';
import { BhaEncyclopediaPanel } from './BhaEncyclopediaPanel';
import { BhaInteractiveSchematic2D } from './BhaInteractiveSchematic2D';
import { BhaMotorRssComparison } from './BhaMotorRssComparison';
import { BhaMwdLwdPanel } from './BhaMwdLwdPanel';
import { BhaPclLoggingPanel } from './BhaPclLoggingPanel';
import { BhaSourceNotesPanel } from './BhaSourceNotesPanel';
import { BhaTagBadge } from './BhaTagBadge';
import { BhaVisualPosterCard } from './BhaVisualPosterCard';

interface Module07ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule06: () => void;
  onGoToModule08?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module07NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '7.1 BHA Overview', icon: Layers },
  { id: 'encyclopedia', label: '7.2 Components Library', icon: BookOpen },
  { id: 'by-hole-size', label: '7.3 Configs by Hole Size', icon: Wrench },
  { id: 'motor-rss', label: '7.4 Motor & RSS', icon: ArrowLeftRight },
  { id: 'mwd-lwd', label: '7.5 MWD & LWD', icon: RadioTower },
  { id: 'pcl', label: '7.6 PCL Logging', icon: ScanSearch },
  { id: 'wiper-trips', label: '7.7 Wiper Trips', icon: RefreshCcw },
  { id: 'schematic', label: '7.8 2D BHA Schematic', icon: Sparkles },
  { id: 'source-notes', label: '7.9 Source Notes', icon: FileText },
];

export function Module07View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule06,
  onGoToModule08,
  mobileNavOpen,
  onCloseMobileNav,
}: Module07ViewProps) {
  const [activeNav, setActiveNav] = useState<Module07NavId>('overview');
  const [selectedHoleSize, setSelectedHoleSize] = useState<BhaHoleSizeId>('8-1/2');
  const [activeFilter, setActiveFilter] = useState<BhaFilterCategory>('All');
  const [selectedConfigId, setSelectedConfigId] = useState<string>('8.5-D');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [lockedM8Notice, setLockedM8Notice] = useState(false);

  const [anim, setAnim] = useState<BhaAnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  // Main continuous requestAnimationFrame loop driving the 2D BHA visualizations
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
        if (ts - lastCommit >= 55) {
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

  const activeConfig = useMemo(
    () => getBhaConfigById(selectedConfigId),
    [selectedConfigId]
  );

  // Configurations belonging ONLY to the selected hole size (plus optional note filter)
  const holeConfigs = useMemo(
    () =>
      BHA_CONFIGURATIONS.filter((c) => {
        if (c.holeSizeId !== selectedHoleSize) return false;
        if (activeFilter !== 'All' && !c.filterCategories.includes(activeFilter)) {
          return false;
        }
        return true;
      }),
    [selectedHoleSize, activeFilter]
  );

  const wiperTripConfigs = useMemo(
    () => BHA_CONFIGURATIONS.filter((c) => WIPER_TRIP_CONFIG_IDS.includes(c.id)),
    []
  );

  const validationResults = useMemo(() => runModule07DataValidation(), []);
  const passedCount = validationResults.filter((c) => c.passed).length;

  const navigate = (id: Module07NavId) => {
    setActiveNav(id);
    setLockedM8Notice(false);
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectHoleSize = (sz: BhaHoleSizeId) => {
    setSelectedHoleSize(sz);
    setActiveFilter('All');
    const first = BHA_CONFIGURATIONS.find((c) => c.holeSizeId === sz);
    if (first) {
      setSelectedConfigId(first.id);
      setSelectedItemId(first.sequence[0]?.id ?? null);
    }
  };

  const selectConfig = (id: string, openSchematic = false) => {
    const cfg = getBhaConfigById(id);
    setSelectedHoleSize(cfg.holeSizeId);
    setSelectedConfigId(cfg.id);
    setSelectedItemId(cfg.sequence[0]?.id ?? null);
    if (openSchematic) {
      setActiveNav('schematic');
      onCloseMobileNav();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectItem = (item: BhaSequenceItem) => {
    setSelectedItemId(item.id);
  };

  const handleJumpFromEncyclopedia = (itemId: string) => {
    setSelectedItemId(itemId);
    setActiveNav('schematic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderConfigurationSelector = () => {
    const hole = BHA_HOLE_SIZES[selectedHoleSize];
    return (
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3.5">
        {/* Hole-Size Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Wrench className="w-4 h-4 text-cyan-300" />
            <span>Select Hole Size &amp; Source Configuration</span>
          </div>
          <span className="text-[11px] font-mono-tech text-slate-400">
            {hole.display} Interval: {hole.depthInterval} · {hole.casingContext}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {BHA_HOLE_SIZE_LIST.map((h) => {
            const count = BHA_CONFIGURATIONS.filter((c) => c.holeSizeId === h.id).length;
            const active = selectedHoleSize === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => selectHoleSize(h.id)}
                className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? `${h.accentBgClass} ${h.accentBorderClass} ${h.accentTextClass}`
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-sm font-extrabold font-mono-tech">{h.display}</div>
                <div className="text-[10.5px] opacity-80">
                  {count} {count === 1 ? 'config' : 'configs'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Operation / Note Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {BHA_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setActiveFilter(opt)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                activeFilter === opt
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Separate Selectable Configuration Cards (NEVER merged) */}
        {holeConfigs.length === 0 ? (
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-6 text-center text-xs text-slate-400">
            No {hole.display} BHA configurations match the &ldquo;{activeFilter}&rdquo; filter. Select &ldquo;All&rdquo; to view all {hole.display} configurations.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {holeConfigs.map((cfg) => {
              const isSel = cfg.id === selectedConfigId;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => selectConfig(cfg.id)}
                  className={`text-left rounded-xl border p-3 space-y-1.5 transition cursor-pointer flex flex-col justify-between ${
                    isSel
                      ? `${hole.accentBgClass} ${hole.accentBorderClass}`
                      : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-mono-tech text-xs font-extrabold ${isSel ? hole.accentTextClass : 'text-white'}`}>
                        {cfg.code}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9.5px] font-mono-tech text-slate-300">
                        {cfg.bitType}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">
                      {cfg.title}
                    </div>
                    <div className="text-[10.5px] text-slate-400 line-clamp-2">
                      {cfg.mainToolsSummary}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[10px]">
                    <span className="text-emerald-300 font-semibold truncate">
                      {cfg.sourceNote}
                    </span>
                    <span className="font-mono-tech text-slate-400 shrink-0">
                      {cfg.sequence.length} items
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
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
            Module 07 Sections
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
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/50'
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
              <span className="text-[10.5px] text-slate-400">19 BHA Strings</span>
              <BhaTagBadge category="SOURCE DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Encyclopedia</span>
              <BhaTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Assembly</span>
              <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">F/J, U.G.Stab.</span>
              <BhaTagBadge category="NEEDS VERIFICATION" compact />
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
        {/* KPI Strip (No fake metrics — strictly structural counts from source table) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Well / Pad</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              BUCS-151H · bs217h
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Hole Sections</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              5 Sizes
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>BHA Configs</span>
              <span className="font-mono-tech text-cyan-400">TABLE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-cyan-300 mt-0.5">
              19 Separate
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Motor / RSS</span>
              <span className="font-mono-tech text-orange-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-orange-300 mt-0.5">
              5 Motor · 2 RSS
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Wiper / PCL</span>
              <span className="font-mono-tech text-teal-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-teal-300 mt-0.5">
              4 Wiper · 2 PCL
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Validation</span>
              <span className="font-mono-tech text-emerald-400">LIVE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {passedCount}/{validationResults.length} PASS
            </div>
          </div>
        </section>

        {/* ===================== 7.1 BHA OVERVIEW ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      7.1 {MODULE07_META.title} — {MODULE07_META.wellName}
                    </h2>
                    <BhaTagBadge category="SOURCE DATA" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE07_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-indigo-300 font-semibold">
                  {MODULE07_META.field} · {MODULE07_META.rig}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {MODULE07_META.educationalDisclaimer}
              </p>
            </section>

            {/* Quick Section Tiles */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { nav: 'schematic' as const, title: '7.8 2D BHA Schematic', sub: 'Animated bottom-to-top assembly', color: 'border-cyan-500/40 text-cyan-300' },
                { nav: 'encyclopedia' as const, title: '7.2 Components Library', sub: '21 source-listed tool entries', color: 'border-sky-500/40 text-sky-300' },
                { nav: 'motor-rss' as const, title: '7.4 Motor & RSS', sub: 'Conceptual steering comparison', color: 'border-emerald-500/40 text-emerald-300' },
                { nav: 'mwd-lwd' as const, title: '7.5 MWD & LWD', sub: 'Sensor placement concepts', color: 'border-purple-500/40 text-purple-300' },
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

            {/* Collapsible Conceptual BHA Overview Poster */}
            <BhaVisualPosterCard />

            {/* Selector + Live Interactive 2D Schematic right on Overview */}
            {renderConfigurationSelector()}

            <BhaInteractiveSchematic2D
              config={activeConfig}
              anim={anim}
              reducedMotion={reducedMotion}
              selectedItemId={selectedItemId}
              onSelectItem={handleSelectItem}
              onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
              onPause={() => setAnim((p) => ({ ...p, running: false }))}
              onReset={() => {
                setAnim({ running: false, speed: 1, timeSec: 0 });
                setSelectedItemId(activeConfig.sequence[0]?.id ?? null);
              }}
              onSpeed={(spd) => setAnim((p) => ({ ...p, speed: spd }))}
            />

            {/* Runtime Validation Suite */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white">
                    Automated BHA Plan Validation ({passedCount}/{validationResults.length} Passed)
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
                      <div className="font-semibold text-slate-100 leading-snug">
                        {chk.name}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
                        {chk.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ===================== 7.2 ENCYCLOPEDIA ===================== */}
        {activeNav === 'encyclopedia' && (
          <BhaEncyclopediaPanel
            activeConfig={activeConfig}
            onJumpToComponent={handleJumpFromEncyclopedia}
          />
        )}

        {/* ===================== 7.3 BY HOLE SIZE ===================== */}
        {activeNav === 'by-hole-size' && (
          <div className="space-y-4">
            {renderConfigurationSelector()}
            <BhaInteractiveSchematic2D
              config={activeConfig}
              anim={anim}
              reducedMotion={reducedMotion}
              selectedItemId={selectedItemId}
              onSelectItem={handleSelectItem}
              onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
              onPause={() => setAnim((p) => ({ ...p, running: false }))}
              onReset={() => {
                setAnim({ running: false, speed: 1, timeSec: 0 });
                setSelectedItemId(activeConfig.sequence[0]?.id ?? null);
              }}
              onSpeed={(spd) => setAnim((p) => ({ ...p, speed: spd }))}
            />
          </div>
        )}

        {/* ===================== 7.4 MOTOR & RSS ===================== */}
        {activeNav === 'motor-rss' && (
          <BhaMotorRssComparison
            anim={anim}
            reducedMotion={reducedMotion}
            onSelectConfig={(id) => selectConfig(id, true)}
          />
        )}

        {/* ===================== 7.5 MWD & LWD ===================== */}
        {activeNav === 'mwd-lwd' && (
          <BhaMwdLwdPanel
            anim={anim}
            reducedMotion={reducedMotion}
            onSelectConfig={(id) => selectConfig(id, true)}
          />
        )}

        {/* ===================== 7.6 PCL LOGGING ===================== */}
        {activeNav === 'pcl' && (
          <BhaPclLoggingPanel onSelectConfig={(id) => selectConfig(id, true)} />
        )}

        {/* ===================== 7.7 WIPER TRIPS ===================== */}
        {activeNav === 'wiper-trips' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <RefreshCcw className="w-4 h-4 text-amber-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  7.7 Wiper Trip Configurations (4 Tri-cone Assemblies)
                </h2>
                <BhaTagBadge category="SOURCE DATA" compact />
              </div>
              <p className="text-xs text-slate-400">
                All four BUCS-151H wiper-trip assemblies use Tri-cone bits paired with stabilizers to condition the borehole between runs. Click any card to open its full animated 2D schematic.
              </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {wiperTripConfigs.map((cfg) => {
                const hole = BHA_HOLE_SIZES[cfg.holeSizeId];
                return (
                  <article
                    key={cfg.id}
                    className={`bg-slate-900 border ${hole.accentBorderClass} rounded-2xl p-4 space-y-3 flex flex-col justify-between`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-sm font-extrabold ${hole.accentTextClass}`}>
                          {cfg.code} — {cfg.holeSizeDisplay} Hole
                        </h3>
                        <span className="font-mono-tech text-[10px] text-amber-300 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40">
                          {cfg.sourceNote}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono-tech text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-2.5 leading-relaxed">
                        {cfg.rawSourceString}
                      </p>
                      <div className="text-[11px] text-slate-400">
                        Main Tools: <span className="text-slate-200">{cfg.mainToolsSummary}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectConfig(cfg.id, true)}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white cursor-pointer transition"
                    >
                      Open {cfg.id} Animated 2D Schematic
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================== 7.8 FULL 2D SCHEMATIC ===================== */}
        {activeNav === 'schematic' && (
          <div className="space-y-4">
            {renderConfigurationSelector()}
            <BhaInteractiveSchematic2D
              config={activeConfig}
              anim={anim}
              reducedMotion={reducedMotion}
              selectedItemId={selectedItemId}
              onSelectItem={handleSelectItem}
              onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
              onPause={() => setAnim((p) => ({ ...p, running: false }))}
              onReset={() => {
                setAnim({ running: false, speed: 1, timeSec: 0 });
                setSelectedItemId(activeConfig.sequence[0]?.id ?? null);
              }}
              onSpeed={(spd) => setAnim((p) => ({ ...p, speed: spd }))}
            />
          </div>
        )}

        {/* ===================== 7.9 SOURCE NOTES & LIMITATIONS ===================== */}
        {activeNav === 'source-notes' && (
          <div className="space-y-4">
            <BhaSourceNotesPanel onSelectConfig={(id) => selectConfig(id, true)} />
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  Module 07 Local Educational Review
                </div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed all 19 BUCS-151H BHA configurations, tool encyclopedia entries, and interactive 2D schematics.'}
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
                  <span>MODULE 07 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule06}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 06</span>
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
              <span>MODULE 07 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={() => (onGoToModule08 ? onGoToModule08() : setLockedM8Notice(true))}
            className="px-3.5 py-2 rounded-lg border border-sky-500/50 bg-sky-600/20 hover:bg-sky-600/30 text-sky-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 08</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>

        {lockedM8Notice && (
          <div className="bg-amber-950/70 border border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>
              Module 08 is intentionally locked pending explicit review and approval of Module 07. Development has stopped after Module 07.
            </span>
            <button
              type="button"
              onClick={() => setLockedM8Notice(false)}
              className="text-amber-300 hover:text-white font-semibold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
