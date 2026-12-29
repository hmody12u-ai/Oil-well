import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Layers,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { M13_EQUIPMENT, MODULE13_META } from '../../data/bucs151hModule13Data';
import { runModule13DataValidation } from '../../data/bucs151hModule13Validation';
import type { ReviewRecord } from '../../types/module01';
import type { M13SchematicConfigId, M13SectionId } from '../../types/module13';
import { ChokeKillManifold2D } from './ChokeKillManifold2D';
import { FitEducationalModel2D } from './FitEducationalModel2D';
import { KickToleranceModel2D } from './KickToleranceModel2D';
import { M13TagBadge } from './M13TagBadge';
import { PressureIntegrityPanel } from './PressureIntegrityPanel';
import { WellheadEquipmentExplorer } from './WellheadEquipmentExplorer';
import { WellheadSchematics2D } from './WellheadSchematics2D';

interface Module13ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule12: () => void;
  onGoToModule14: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: M13SectionId;
  code: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', code: '13.0', label: 'Module Overview', icon: Layers },
  { id: 'equipment', code: '13.1', label: 'Wellhead Equipment', icon: Wrench },
  { id: 'schematics', code: '13.2', label: 'Wellhead Schematics (A–F)', icon: GitBranch },
  { id: 'manifold', code: '13.2.7', label: 'Choke & Kill Manifold', icon: Activity },
  { id: 'pressure-integrity', code: '13.3', label: 'Pressure Integrity Concepts', icon: ShieldCheck },
  { id: 'fit-model', code: '13.4', label: 'FIT — Educational Model', icon: TrendingUp },
  { id: 'kick-tolerance', code: '13.5', label: 'Kick Tolerance Model', icon: ShieldAlert },
];

export function Module13View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule12,
  onGoToModule14,
  mobileNavOpen,
  onCloseMobileNav,
}: Module13ViewProps) {
  const [section, setSection] = useState<M13SectionId>('overview');
  const [schematicId, setSchematicId] = useState<M13SchematicConfigId>('fourth-spud');

  const checks = useMemo(() => runModule13DataValidation(), []);
  const passedCount = checks.filter((c) => c.passed).length;

  const selectNav = (id: M13SectionId) => {
    setSection(id);
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            Module 13 Sections
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectNav(item.id)}
                className={`w-full px-3 py-2 rounded-lg text-left text-[11.5px] font-semibold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-tech text-[10px] text-slate-400 shrink-0">{item.code}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800 space-y-1.5 px-1 text-[10.5px]">
          <div className="font-semibold text-slate-300">Source Audit</div>
          <p className="font-mono-tech text-slate-400 break-all leading-relaxed">
            {MODULE13_META.sourceDocumentName}
          </p>
          <div className="flex items-center justify-between text-slate-400 pt-1">
            <span>Validation:</span>
            <span
              className={
                passedCount === checks.length
                  ? 'text-emerald-400 font-mono-tech font-bold'
                  : 'text-rose-400 font-mono-tech font-bold'
              }
            >
              {passedCount}/{checks.length} PASS
            </span>
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* KPI Summary Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Well / Pad</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">BUCS-151H</div>
            <div className="text-[10px] text-cyan-300">Pad bs217h</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Wellhead Items</div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {M13_EQUIPMENT.length} Listed
            </div>
            <div className="text-[10px] text-slate-400">BOP, Heads &amp; Spool</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Surface Stacks</div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">6 Configs</div>
            <div className="text-[10px] text-slate-400">A through F</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Manifold Class</div>
            <div className="text-sm font-bold font-mono-tech text-rose-300 mt-0.5">70 MPa</div>
            <div className="text-[10px] text-slate-400">Choke &amp; Kill</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">RKB to Ground</div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">10.7 m</div>
            <div className="text-[10px] text-slate-400">Source Reference</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Safety Mode</div>
            <div className="text-sm font-bold font-mono-tech text-indigo-300 mt-0.5">Conceptual</div>
            <div className="text-[10px] text-slate-400">No Field Setpoints</div>
          </div>
        </section>

        {/* Active Section */}
        {section === 'overview' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  Module 13 — {MODULE13_META.title}
                </h2>
                <M13TagBadge category="SOURCE" compact />
                <M13TagBadge category="EDUCATIONAL CONCEPT" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                {MODULE13_META.safetyBoundaryNotice}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                {NAV_ITEMS.filter((i) => i.id !== 'overview').map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectNav(item.id)}
                      className="text-left bg-slate-950 border border-slate-800 hover:border-cyan-400/60 rounded-xl p-3 flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <Icon className="w-4 h-4 text-cyan-300 shrink-0" />
                      <div>
                        <div className="text-[10px] font-mono-tech text-slate-400">{item.code}</div>
                        <div className="text-xs font-bold text-white">{item.label}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <WellheadSchematics2D
              configId={schematicId}
              onSelectConfig={setSchematicId}
              reducedMotion={reducedMotion}
            />

            {/* Validation Matrix */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Automated Data Validation Matrix</h3>
                <span className="font-mono-tech text-xs font-bold text-emerald-400">
                  {passedCount}/{checks.length} PASSED
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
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
            </div>
          </div>
        )}

        {section === 'equipment' && <WellheadEquipmentExplorer />}

        {section === 'schematics' && (
          <div className="space-y-4">
            <WellheadSchematics2D
              configId={schematicId}
              onSelectConfig={setSchematicId}
              reducedMotion={reducedMotion}
            />
            <ChokeKillManifold2D reducedMotion={reducedMotion} />
          </div>
        )}

        {section === 'manifold' && <ChokeKillManifold2D reducedMotion={reducedMotion} />}

        {section === 'pressure-integrity' && <PressureIntegrityPanel reducedMotion={reducedMotion} />}

        {section === 'fit-model' && <FitEducationalModel2D reducedMotion={reducedMotion} />}

        {section === 'kick-tolerance' && <KickToleranceModel2D />}

        {/* Review & Navigation Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule12}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Module 12</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Module 13 Reviewed (Edu)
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
                <span>Mark Module 13 Reviewed</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onGoToModule14}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <span>Next: Module 14</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
