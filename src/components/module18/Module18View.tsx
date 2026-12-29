import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, Flame, Layers } from 'lucide-react';
import type { ReviewRecord } from '../../types/module01';
import type { Module18TabId } from '../../types/module18';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import { CompletionAndSchematic2D } from './CompletionAndSchematic2D';
import { FinalReportTab } from './FinalReportTab';
import { FormationAndDecisionsTab } from './FormationAndDecisionsTab';
import { LifecycleHubTab } from './LifecycleHubTab';
import { ProductionSimulatorTab } from './ProductionSimulatorTab';

const TABS: Array<{ id: Module18TabId; label: string }> = [
  { id: 'lifecycle', label: 'Lifecycle Hub (A–M)' },
  { id: 'completion', label: '2D Completion' },
  { id: 'production', label: 'Production Sim' },
  { id: 'evaluation', label: 'Eval & Decisions' },
  { id: 'report', label: 'Final Report' },
];

interface Module18ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule17: () => void;
  onJumpToModule: (moduleId: string) => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

export const Module18View: React.FC<Module18ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule17,
  onJumpToModule,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const [activeTab, setActiveTab] = useState<Module18TabId>('lifecycle');
  const [timeSec, setTimeSec] = useState<number>(0);
  const { params, results } = useWellLifecycle();

  // Gentle animation clock for multiphase flow inside 2D completion schematic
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
      if (!hidden) setTimeSec((prev) => (prev + dt) % 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reducedMotion]);

  return (
    <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
      {/* Mobile Sub-Navigation Drawer */}
      {mobileNavOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 pt-20 w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-1.5 overflow-y-auto lg:hidden">
          <div className="text-xs font-bold text-amber-300 pb-2">
            Part 18 — Completion &amp; First Oil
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
                  ? 'bg-amber-500/20 text-amber-200'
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
          aria-label="Close Part 18 menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      <main className="flex-1 min-w-0 p-3 sm:p-4 space-y-3.5">
        {/* Header Banner */}
        <section className="rounded-xl border border-amber-500/35 bg-slate-900/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                BUCS-151H Complete Lifecycle — Completion, First Oil &amp; Final Report
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Shared DB Live · TD {params.tdMdM.toFixed(2)} m MD / {params.tdTvdM.toFixed(2)} m TVD ·
                OWC Standoff {results.owcStandoffM.toFixed(1)} m ·
                Sim Oil {results.operatingPoint.qOilStbd.toLocaleString()} STB/d (Model)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono-tech shrink-0">
            <span className="px-2 py-0.5 rounded border border-cyan-500/35 bg-cyan-500/15 text-cyan-200 flex items-center gap-1">
              <Layers className="w-3 h-3" />
              <span>STAGES A–M LINKED</span>
            </span>
          </div>
        </section>

        {/* Tabs */}
        <nav
          aria-label="Part 18 lifecycle sections"
          className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 border ${
                activeTab === t.id
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                  : 'text-slate-400 hover:text-white border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {activeTab === 'lifecycle' && (
          <LifecycleHubTab
            onJumpToModule={onJumpToModule}
            onJumpToTab={setActiveTab}
          />
        )}

        {activeTab === 'completion' && (
          <CompletionAndSchematic2D timeSec={timeSec} />
        )}

        {activeTab === 'production' && (
          <ProductionSimulatorTab
            timeSec={timeSec}
            reducedMotion={reducedMotion}
          />
        )}

        {activeTab === 'evaluation' && <FormationAndDecisionsTab />}

        {activeTab === 'report' && <FinalReportTab />}

        {/* Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule17}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Part 17 (Well Control)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Part 18 Reviewed (Edu)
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
                <span>Mark Part 18 Reviewed</span>
              </button>
            )}
          </div>

          <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Full Lifecycle A–M Ready</span>
          </span>
        </footer>
      </main>
    </div>
  );
};
