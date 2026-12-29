import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FastForward,
  Filter,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  BIT_PLAN_RECORDS,
  BIT_SECTIONS,
  BIT_SECTION_LIST,
  MODULE06_META,
  getBitTotals,
} from '../../data/bucs151hModule06Data';
import { runModule06DataValidation } from '../../data/bucs151hModule06Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  BitSizeId,
  BitType,
  Module06AnimState,
  Module06NavId,
} from '../../types/module06';
import { BitEducationPanel } from './BitEducationPanel';
import { BitInventoryExplorer } from './BitInventoryExplorer';
import { BitTagBadge } from './BitTagBadge';
import { BitWellboreSectionView } from './BitWellboreSectionView';
import { OriginalBitPhotoPanel } from './OriginalBitPhotoPanel';
import { PdcBitAnimated2D } from './PdcBitAnimated2D';
import { PdcCutawayReferenceCard } from './PdcCutawayReferenceCard';
import { PdcVsTriconeComparison } from './PdcVsTriconeComparison';
import { TriconeBitAnimated2D } from './TriconeBitAnimated2D';

interface Module06ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule05: () => void;
  onGoToModule07?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module06NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview Dashboard', icon: Layers },
  { id: 'sec-26', label: '26" Hole Section', icon: Wrench },
  { id: 'sec-16', label: '16" Hole Section', icon: Wrench },
  { id: 'sec-12-25', label: '12¼" Hole Section', icon: Wrench },
  { id: 'sec-8-5', label: '8½" Hole Section', icon: Wrench },
  { id: 'sec-6', label: '6" Hole Section', icon: Wrench },
  { id: 'comparison', label: 'PDC vs. Tricone', icon: ArrowLeftRight },
  { id: 'wellbore', label: 'Wellbore & Sizes', icon: Compass },
  { id: 'inventory', label: 'Bit Inventory', icon: Filter },
  { id: 'animations', label: '2D Bit Animations', icon: Sparkles },
  { id: 'education', label: 'Education & Review', icon: BookOpen },
];

const SPEEDS = [
  { label: 'Slow', value: 0.5 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

const NAV_TO_SIZE: Partial<Record<Module06NavId, BitSizeId>> = {
  'sec-26': '26',
  'sec-16': '16',
  'sec-12-25': '12-1/4',
  'sec-8-5': '8-1/2',
  'sec-6': '6',
};

function useIndependentAnimLoop(
  anim: Module06AnimState,
  setAnim: React.Dispatch<React.SetStateAction<Module06AnimState>>,
  reducedMotion: boolean
) {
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
}

function AnimControlStrip({
  label,
  accentClass,
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: {
  label: string;
  accentClass: string;
  anim: Module06AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (spd: number) => void;
}) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`text-[11px] font-bold mr-1 ${accentClass}`}>{label}:</span>
        {anim.running ? (
          <button
            type="button"
            onClick={onPause}
            className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <Pause className="w-3 h-3" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlayResume}
            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <Play className="w-3 h-3" />
            <span>{anim.timeSec > 0 ? 'Resume' : 'Play'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
        <div className="flex items-center gap-1 pl-1.5 border-l border-slate-800">
          <FastForward className="w-3 h-3 text-slate-400" />
          {SPEEDS.map((spd) => (
            <button
              key={spd.label}
              type="button"
              onClick={() => onSpeed(spd.value)}
              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer transition ${
                anim.speed === spd.value
                  ? 'bg-slate-700 text-white border border-slate-500'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {spd.label}
            </button>
          ))}
        </div>
      </div>
      <span className="text-[10px] font-mono-tech text-slate-400">
        {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ACTIVE' : 'PAUSED'} · t={anim.timeSec.toFixed(1)}s
      </span>
    </div>
  );
}

export function Module06View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule05,
  onGoToModule07,
  mobileNavOpen,
  onCloseMobileNav,
}: Module06ViewProps) {
  const [activeNav, setActiveNav] = useState<Module06NavId>('overview');
  const [selectedSize, setSelectedSize] = useState<BitSizeId>('8-1/2');
  const [animFocus, setAnimFocus] = useState<'both' | BitType>('both');

  // Two independent animation loops (PDC and Tricone)
  const [pdcAnim, setPdcAnim] = useState<Module06AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });
  const [triAnim, setTriAnim] = useState<Module06AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  useIndependentAnimLoop(pdcAnim, setPdcAnim, reducedMotion);
  useIndependentAnimLoop(triAnim, setTriAnim, reducedMotion);

  const totals = useMemo(() => getBitTotals(), []);
  const validationResults = useMemo(() => runModule06DataValidation(), []);
  const passedCount = validationResults.filter((c) => c.passed).length;

  const navigate = (id: Module06NavId) => {
    setActiveNav(id);
    const sz = NAV_TO_SIZE[id];
    if (sz) setSelectedSize(sz);
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAnimationForType = (type: BitType) => {
    setAnimFocus(type);
    setActiveNav('animations');
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSectionPage = (sizeId: BitSizeId) => {
    const sec = BIT_SECTIONS[sizeId];
    const records = BIT_PLAN_RECORDS.filter((r) => r.sizeId === sizeId);
    const sectionQty = records.reduce((acc, r) => acc + r.plannedQuantity, 0);

    return (
      <div className="space-y-4">
        <section className={`bg-slate-900 border ${sec.accentBorderClass} rounded-2xl p-4 space-y-3`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className={`text-base sm:text-lg font-extrabold tracking-tight ${sec.accentTextClass}`}>
                  {sec.title} — Bit Plan
                </h2>
                <BitTagBadge category="SOURCE DATA" compact />
              </div>
              <p className="text-xs text-slate-300">{sec.drillingContext}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-lg border ${sec.accentBorderClass} ${sec.accentBgClass} text-xs font-mono-tech font-bold ${sec.accentTextClass}`}>
              {sec.depthIntervalDisplay}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Nominal Bit Size</div>
              <div className="font-mono-tech font-bold text-white mt-0.5">{sec.sizeDisplay}</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Casing / Liner</div>
              <div className="font-semibold text-slate-200 mt-0.5 truncate">{sec.casingSummary}</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Source Records</div>
              <div className="font-mono-tech font-bold text-white mt-0.5">
                {records.length} {records.length === 1 ? 'record' : 'records'}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              <div className="text-[10px] text-slate-400">Planned Quantity</div>
              <div className="font-mono-tech font-bold text-emerald-300 mt-0.5">
                {sectionQty} {sectionQty === 1 ? 'bit' : 'bits'}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            <strong className="text-slate-200">Formation Context:</strong> {sec.formationContext}
          </p>
        </section>

        {/* Original Bit Photograph & Source Record Cards */}
        <div className={`grid grid-cols-1 ${records.length > 1 ? 'xl:grid-cols-2' : ''} gap-4`}>
          {records.map((rec) => (
            <OriginalBitPhotoPanel
              key={rec.id}
              record={rec}
              onOpenAnimation={openAnimationForType}
            />
          ))}
        </div>

        {/* Matching conceptual 2D animation(s) */}
        <div className="space-y-3">
          {sec.hasPdc && (
            <>
              <AnimControlStrip
                label="PDC 2D Animation"
                accentClass="text-cyan-300"
                anim={pdcAnim}
                reducedMotion={reducedMotion}
                onPlayResume={() => setPdcAnim((p) => ({ ...p, running: true }))}
                onPause={() => setPdcAnim((p) => ({ ...p, running: false }))}
                onReset={() => setPdcAnim({ running: false, speed: 1, timeSec: 0 })}
                onSpeed={(spd) => setPdcAnim((p) => ({ ...p, speed: spd }))}
              />
              <PdcBitAnimated2D anim={pdcAnim} reducedMotion={reducedMotion} />
            </>
          )}
          {sec.hasTricone && (
            <>
              <AnimControlStrip
                label="Tricone 2D Animation"
                accentClass="text-amber-300"
                anim={triAnim}
                reducedMotion={reducedMotion}
                onPlayResume={() => setTriAnim((p) => ({ ...p, running: true }))}
                onPause={() => setTriAnim((p) => ({ ...p, running: false }))}
                onReset={() => setTriAnim({ running: false, speed: 1, timeSec: 0 })}
                onSpeed={(spd) => setTriAnim((p) => ({ ...p, speed: spd }))}
              />
              <TriconeBitAnimated2D anim={triAnim} reducedMotion={reducedMotion} />
            </>
          )}
        </div>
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
            Module 06 Sections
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
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/45'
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
              <span className="text-[10.5px] text-slate-400">Bit Table &amp; Photos</span>
              <BitTagBadge category="SOURCE DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">IADC Syntax</span>
              <BitTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Animations</span>
              <BitTagBadge category="CONCEPTUAL VISUALIZATION" compact />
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
        {/* Global KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Well / TD</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {MODULE06_META.totalDepthDisplay}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Bit-Size Categories</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {totals.bitSizeCategories} Sections
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Source Rows</span>
              <span className="font-mono-tech text-cyan-400">TABLE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-cyan-300 mt-0.5">
              {totals.totalRows}{' '}
              <span className="text-[10px] text-slate-400">
                ({totals.pdcRows} PDC / {totals.triconeRows} Tri)
              </span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Planned Quantity</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {totals.totalPlannedQty} bits
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Manufacturers</span>
              <span className="font-mono-tech text-amber-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              {totals.byManufacturer.length} Listed
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Data Validation</span>
              <span className="font-mono-tech text-emerald-400">LIVE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {passedCount}/{validationResults.length} PASS
            </div>
          </div>
        </section>

        {/* Independent PDC & Tricone Playback Control Bars */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-2.5 bg-slate-900 border border-slate-800 rounded-2xl p-2.5">
          <AnimControlStrip
            label="PDC Loop"
            accentClass="text-cyan-300"
            anim={pdcAnim}
            reducedMotion={reducedMotion}
            onPlayResume={() => setPdcAnim((p) => ({ ...p, running: true }))}
            onPause={() => setPdcAnim((p) => ({ ...p, running: false }))}
            onReset={() => setPdcAnim({ running: false, speed: 1, timeSec: 0 })}
            onSpeed={(spd) => setPdcAnim((p) => ({ ...p, speed: spd }))}
          />
          <AnimControlStrip
            label="Tricone Loop"
            accentClass="text-amber-300"
            anim={triAnim}
            reducedMotion={reducedMotion}
            onPlayResume={() => setTriAnim((p) => ({ ...p, running: true }))}
            onPause={() => setTriAnim((p) => ({ ...p, running: false }))}
            onReset={() => setTriAnim({ running: false, speed: 1, timeSec: 0 })}
            onSpeed={(spd) => setTriAnim((p) => ({ ...p, speed: spd }))}
          />
        </section>

        {/* ===================== OVERVIEW DASHBOARD ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      {MODULE06_META.title} — {MODULE06_META.wellName}
                    </h2>
                    <BitTagBadge category="SOURCE DATA" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE06_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-emerald-300 font-semibold">
                  {MODULE06_META.field} · {MODULE06_META.rig}
                </span>
              </div>

              {/* Interactive Bit-Size Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {BIT_SECTION_LIST.map((sec) => {
                  const secBits = BIT_PLAN_RECORDS.filter((r) => r.sizeId === sec.sizeId);
                  const qty = secBits.reduce((a, b) => a + b.plannedQuantity, 0);
                  return (
                    <button
                      key={sec.sizeId}
                      type="button"
                      onClick={() => navigate(sec.navId)}
                      className={`text-left bg-slate-950 hover:bg-slate-800/80 border ${sec.accentBorderClass} rounded-xl p-3.5 space-y-1.5 transition cursor-pointer flex flex-col justify-between`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-base font-extrabold font-mono-tech ${sec.accentTextClass}`}>
                          {sec.sizeDisplay}
                        </span>
                        <ChevronRight className={`w-4 h-4 ${sec.accentTextClass}`} />
                      </div>
                      <div className="text-[10.5px] font-mono-tech text-slate-300">
                        {sec.depthIntervalDisplay}
                      </div>
                      <div className="text-[10.5px] text-slate-400 leading-snug">
                        {secBits.map((b) => b.type).join(' + ')} ·{' '}
                        <strong className="text-emerald-300 font-mono-tech">
                          {qty} planned
                        </strong>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* PDC vs Tricone Split & Manufacturer Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="text-xs font-bold text-white">
                    Bit-Type Allocation (Planned Quantity in Drilling Program)
                  </div>
                  <div className="flex h-3 rounded-full overflow-hidden bg-slate-800">
                    <div
                      className="bg-cyan-500"
                      style={{
                        width: `${(totals.pdcPlannedQty / totals.totalPlannedQty) * 100}%`,
                      }}
                      title={`PDC: ${totals.pdcPlannedQty} planned`}
                    />
                    <div
                      className="bg-amber-500"
                      style={{
                        width: `${(totals.triconePlannedQty / totals.totalPlannedQty) * 100}%`,
                      }}
                      title={`Tricone: ${totals.triconePlannedQty} planned`}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between text-[11px] font-mono-tech">
                    <span className="text-cyan-300">
                      PDC: {totals.pdcRows} rows · {totals.pdcPlannedQty} bits
                    </span>
                    <span className="text-amber-300">
                      Tricone: {totals.triconeRows} rows · {totals.triconePlannedQty} bits
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="text-xs font-bold text-white">
                    Manufacturers Listed in Source Table
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {totals.byManufacturer.map((m) => (
                      <div
                        key={m.manufacturer}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between"
                      >
                        <span className="font-semibold text-slate-200">{m.manufacturer}</span>
                        <span className="font-mono-tech font-bold text-emerald-300">
                          {m.plannedQty}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3 text-xs text-slate-300 leading-relaxed space-y-1">
                <p>
                  <strong className="text-amber-300">Program Notice:</strong>{' '}
                  {MODULE06_META.nonFabricationNotice}
                </p>
                <p className="text-[11px] text-slate-400">
                  {MODULE06_META.discrepancyNote} {MODULE06_META.photoReuseNote}
                </p>
              </div>
            </section>

            {/* Quick Navigation Tiles */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  nav: 'comparison' as const,
                  title: 'PDC vs. Tricone',
                  sub: 'Side-by-side photos & mechanics',
                  color: 'border-cyan-500/40 text-cyan-300',
                },
                {
                  nav: 'wellbore' as const,
                  title: 'Wellbore & Sizes',
                  sub: '26" → 6" telescoping schematic',
                  color: 'border-emerald-500/40 text-emerald-300',
                },
                {
                  nav: 'inventory' as const,
                  title: 'Bit Inventory Explorer',
                  sub: 'Filter, search & compare all 9 rows',
                  color: 'border-amber-500/40 text-amber-300',
                },
                {
                  nav: 'animations' as const,
                  title: '2D Bit Animations',
                  sub: 'Interactive PDC & Tricone models',
                  color: 'border-violet-500/40 text-violet-300',
                },
              ].map((card) => (
                <button
                  key={card.nav}
                  type="button"
                  onClick={() => navigate(card.nav)}
                  className={`text-left bg-slate-900 hover:bg-slate-800 border ${card.color.split(' ')[0]} rounded-xl p-3.5 transition cursor-pointer`}
                >
                  <div className={`text-xs font-bold ${card.color.split(' ')[1]}`}>
                    {card.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
                </button>
              ))}
            </section>

            {/* Embedded Interactive Wellbore Preview */}
            <BitWellboreSectionView
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              anim={pdcAnim}
              reducedMotion={reducedMotion}
            />

            {/* Automated Validation Suite Results */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white">
                    Automated Bit Plan Validation ({passedCount}/{validationResults.length} Passed)
                  </h3>
                </div>
                <span className="text-[10.5px] font-mono-tech text-emerald-400">
                  VERIFIED AT RUNTIME
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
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

        {/* ===================== INDIVIDUAL SECTION PAGES ===================== */}
        {activeNav === 'sec-26' && renderSectionPage('26')}
        {activeNav === 'sec-16' && renderSectionPage('16')}
        {activeNav === 'sec-12-25' && renderSectionPage('12-1/4')}
        {activeNav === 'sec-8-5' && renderSectionPage('8-1/2')}
        {activeNav === 'sec-6' && renderSectionPage('6')}

        {/* ===================== COMPARISON CENTER ===================== */}
        {activeNav === 'comparison' && (
          <PdcVsTriconeComparison anim={pdcAnim} reducedMotion={reducedMotion} />
        )}

        {/* ===================== WELLBORE & SIZES ===================== */}
        {activeNav === 'wellbore' && (
          <BitWellboreSectionView
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            anim={pdcAnim}
            reducedMotion={reducedMotion}
          />
        )}

        {/* ===================== INVENTORY EXPLORER ===================== */}
        {activeNav === 'inventory' && (
          <BitInventoryExplorer onOpenAnimation={openAnimationForType} />
        )}

        {/* ===================== STANDALONE 2D ANIMATIONS ===================== */}
        {activeNav === 'animations' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 mr-1">Display:</span>
              {(['both', 'PDC', 'Tricone'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAnimFocus(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    animFocus === mode
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {mode === 'both' ? 'Both Animations' : `${mode} Only`}
                </button>
              ))}
            </div>
            {(animFocus === 'both' || animFocus === 'PDC') && (
              <>
                <PdcBitAnimated2D anim={pdcAnim} reducedMotion={reducedMotion} />
                <PdcCutawayReferenceCard />
              </>
            )}
            {(animFocus === 'both' || animFocus === 'Tricone') && (
              <TriconeBitAnimated2D anim={triAnim} reducedMotion={reducedMotion} />
            )}
          </div>
        )}

        {/* ===================== EDUCATION & REVIEW ===================== */}
        {activeNav === 'education' && (
          <div className="space-y-4">
            <BitEducationPanel />
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  Module 06 Local Educational Review
                </div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed the BUCS-151H Bit Plan records, original photographs, and conceptual 2D animations.'}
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
                  <span>MODULE 06 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule05}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 05</span>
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
              <span>MODULE 06 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToModule07}
            className="px-3.5 py-2 rounded-lg border border-indigo-500/50 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 07</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
