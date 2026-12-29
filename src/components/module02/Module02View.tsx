import { useEffect, useState } from 'react';
import {
  Beaker,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FastForward,
  FileCheck2,
  Gauge,
  Layers,
  Lock,
  Map as MapIcon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  MODULE02_SOURCE_META,
  WELL_SHARED_CONTEXT,
} from '../../data/bucs151hModule02Data';
import type { ReviewRecord } from '../../types/module01';
import type { GeoAnimState, Module02NavSectionId } from '../../types/module02';
import { FluidPropertiesDashboard } from './FluidPropertiesDashboard';
import { MissanAndDomeMaps } from './MissanAndDomeMaps';
import { Module02ReviewPanel } from './Module02ReviewPanel';
import { Module02SourceViewer } from './Module02SourceViewer';
import { NearbyInjectorMap } from './NearbyInjectorMap';
import { PressureTempVisualizer } from './PressureTempVisualizer';
import { ReservoirCrossSection } from './ReservoirCrossSection';
import { RiskAwarenessDashboard } from './RiskAwarenessDashboard';
import { StratigraphicColumn } from './StratigraphicColumn';

interface Module02ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule01: () => void;
  onGoToModule03?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module02NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'All Module 02 Visuals', icon: Layers },
  { id: 'maps', label: 'Regional & Dome Maps', icon: MapIcon },
  { id: 'stratigraphy', label: 'Stratigraphic Column', icon: Layers },
  { id: 'reservoir', label: 'Reservoir & OWC', icon: Droplets },
  { id: 'pressure-temp', label: 'Pressure & Temperature', icon: Gauge },
  { id: 'fluids', label: 'Fluid Props & Table 2-1', icon: Beaker },
  { id: 'risks', label: 'Risks & Gas Awareness', icon: ShieldAlert },
  { id: 'injector', label: 'Nearby Injector BU-34', icon: Radio },
  { id: 'source-review', label: 'Source & Review Gate', icon: FileCheck2 },
];

const SPEEDS = [0.5, 1, 2, 4];

export function Module02View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule01,
  onGoToModule03,
  mobileNavOpen,
  onCloseMobileNav,
}: Module02ViewProps) {
  const [activeSection, setActiveSection] = useState<Module02NavSectionId>('overview');
  const [anim, setAnim] = useState<GeoAnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });
  const [lockedM3Notice, setLockedM3Notice] = useState(false);

  // Smooth continuous 2D animation loop (pauses cleanly when tab is hidden)
  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;
    let lastCommit = 0;
    let isHidden = document.hidden;

    const onVisibility = () => {
      isHidden = document.hidden;
      lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);

    let accumSec = anim.timeSec;
    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isHidden) {
        accumSec += dt * anim.speed;
        if (ts - lastCommit >= 55) {
          lastCommit = ts;
          setAnim((prev) => ({ ...prev, timeSec: accumSec }));
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // Intentionally reset loop only on running / speed / reducedMotion toggles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim.running, anim.speed, reducedMotion]);

  const handleSelect = (id: Module02NavSectionId) => {
    setActiveSection(id);
    onCloseMobileNav();
    setLockedM3Notice(false);
  };

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
      {/* Left Navigation Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
        } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
      >
        <div className="space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Module 02 Sections
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Shared Well Context & Data Separation Legend */}
        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1">
          <div className="text-[11px] font-semibold text-slate-300">Source Reference</div>
          <p className="text-[10.5px] font-mono-tech text-slate-400 break-all leading-relaxed">
            {MODULE02_SOURCE_META.fileName}
          </p>
          <div className="text-[10px] font-mono-tech text-amber-400">
            {MODULE02_SOURCE_META.sectionRange}
          </div>
          <div className="text-[10.5px] text-slate-400 space-y-1 pt-1">
            <div className="flex items-center justify-between">
              <span>Verbatim PDF:</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Well Targets:</span>
              <span className="font-mono-tech text-amber-400">PLANNED</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Interactive Demo:</span>
              <span className="font-mono-tech text-sky-400">SIMULATED</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Schematic Visuals:</span>
              <span className="font-mono-tech text-violet-300">CONCEPTUAL</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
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
        {/* Shared Well Identity + Module 02 KPI Strip */}
        <section
          aria-label="BUCS-151H geology and reservoir key parameters"
          className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>Well / Pad</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5 truncate">
              {WELL_SHARED_CONTEXT.wellName} · {WELL_SHARED_CONTEXT.pad}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>Anticline Area</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-white mt-0.5">
              ≈ 353.4 <span className="text-[11px] text-slate-400">km²</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>Main Pay Zone</span>
              <span className="font-mono-tech text-amber-400">PLANNED</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-amber-300 mt-0.5">
              Mishrif MB21
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>South Dome OWC</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-sky-300 mt-0.5">
              -3885 <span className="text-[10px] text-slate-400">m TVDSS</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>P. Coeff (I → C)</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-white mt-0.5">
              1.15 → ≈0.93
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
              <span>Injector BU-34</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-cyan-300 mt-0.5">
              1603 <span className="text-[11px] text-slate-400">m</span>
            </div>
          </div>
        </section>

        {/* Global Module 02 Animation Playback Control Bar */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {anim.running ? (
              <button
                type="button"
                onClick={() => setAnim((p) => ({ ...p, running: false }))}
                className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAnim((p) => ({ ...p, running: true }))}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{anim.timeSec > 0 ? 'Resume' : 'Start'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAnim({ running: false, speed: 1, timeSec: 0 })}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
              <FastForward className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAnim((p) => ({ ...p, speed: spd }))}
                  className={`px-2 py-1 rounded-md text-xs font-mono-tech font-semibold transition cursor-pointer ${
                    anim.speed === spd
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/60'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono-tech">
            <span className={reducedMotion ? 'text-slate-400' : anim.running ? 'text-emerald-400' : 'text-amber-400'}>
              {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'ANIMATION ACTIVE' : 'PAUSED'}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">t = {anim.timeSec.toFixed(1)} s</span>
          </div>
        </section>

        {/* Section Content */}
        {activeSection === 'overview' && (
          <div className="space-y-4">
            <MissanAndDomeMaps anim={anim} reducedMotion={reducedMotion} />
            <StratigraphicColumn anim={anim} reducedMotion={reducedMotion} />
            <ReservoirCrossSection anim={anim} reducedMotion={reducedMotion} />
            <PressureTempVisualizer anim={anim} reducedMotion={reducedMotion} />
            <FluidPropertiesDashboard anim={anim} reducedMotion={reducedMotion} />
            <RiskAwarenessDashboard anim={anim} reducedMotion={reducedMotion} />
            <NearbyInjectorMap anim={anim} reducedMotion={reducedMotion} />
            <Module02SourceViewer />
            <Module02ReviewPanel
              review={review}
              onMarkReviewed={onMarkReviewed}
              onClearReview={onClearReview}
            />
          </div>
        )}

        {activeSection === 'maps' && (
          <MissanAndDomeMaps anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'stratigraphy' && (
          <StratigraphicColumn anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'reservoir' && (
          <ReservoirCrossSection anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'pressure-temp' && (
          <PressureTempVisualizer anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'fluids' && (
          <FluidPropertiesDashboard anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'risks' && (
          <RiskAwarenessDashboard anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'injector' && (
          <NearbyInjectorMap anim={anim} reducedMotion={reducedMotion} />
        )}
        {activeSection === 'source-review' && (
          <div className="space-y-4">
            <Module02SourceViewer />
            <Module02ReviewPanel
              review={review}
              onMarkReviewed={onMarkReviewed}
              onClearReview={onClearReview}
            />
          </div>
        )}

        {/* Footer Module Navigation */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule01}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 01</span>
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
              <span>MODULE 02 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={() => (onGoToModule03 ? onGoToModule03() : setLockedM3Notice(true))}
            className="px-3.5 py-2 rounded-lg border border-sky-500/50 bg-sky-600/20 hover:bg-sky-600/30 text-sky-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 03</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>

        {lockedM3Notice && (
          <div className="bg-amber-950/70 border border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>
              Module 03 is intentionally locked until Module 02 is reviewed and explicitly approved. No Module 03 code has been generated.
            </span>
            <button
              type="button"
              onClick={() => setLockedM3Notice(false)}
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
