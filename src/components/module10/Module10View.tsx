import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FileText,
  Filter,
  FlaskConical,
  Gauge,
  GitCompareArrows,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  M10_CELL_STATUS_LABELS,
  M10_EQUIPMENT_ITEMS,
  M10_FLUID_SYSTEMS,
  M10_HOLE_SIZE_GROUPS,
  M10_INTERVALS,
  M10_PROPERTIES,
  MODULE10_META,
} from '../../data/bucs151hModule10Data';
import { runModule10DataValidation } from '../../data/bucs151hModule10Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  M10AnimState,
  M10HoleSizeGroup,
  M10IntervalId,
  M10PropertyId,
  M10SimMode,
  Module10NavId,
} from '../../types/module10';
import { M10FluidCirculation2D } from './M10FluidCirculation2D';
import { M10FluidSystemCompare2D } from './M10FluidSystemCompare2D';
import { M10MudWeightConcept2D } from './M10MudWeightConcept2D';
import { M10Rheology2D } from './M10Rheology2D';
import { M10SolidsControl2D } from './M10SolidsControl2D';
import { M10TagBadge } from './M10TagBadge';
import { M10WellboreStability2D } from './M10WellboreStability2D';

interface Module10ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule09: () => void;
  onGoToModule11?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module10NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '10.1 Fluid Overview', icon: Layers },
  { id: 'systems', label: '10.2 Fluid Systems', icon: FlaskConical },
  { id: 'properties', label: '10.3 Properties Explorer', icon: Table2 },
  { id: 'mud-weight', label: '10.4 Mud Weight Concept', icon: Gauge },
  { id: 'rheology', label: '10.5 Rheology & Viscosity', icon: Activity },
  { id: 'filtration', label: '10.6 Filtration & Fluid Loss', icon: Droplets },
  { id: 'stability', label: '10.7 Wellbore Stability', icon: ShieldAlert },
  { id: 'solids-control', label: '10.8 Solids Control', icon: Filter },
  { id: 'simulation', label: '10.9 2D Fluid Simulation', icon: Sparkles },
  { id: 'hole-comparison', label: '10.10 Hole Section Compare', icon: GitCompareArrows },
  { id: 'source-notes', label: '10.11 Source Notes & Limits', icon: FileText },
];

export function Module10View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule09,
  onGoToModule11,
  mobileNavOpen,
  onCloseMobileNav,
}: Module10ViewProps) {
  const [activeNav, setActiveNav] = useState<Module10NavId>('overview');
  const [intervalId, setIntervalId] = useState<M10IntervalId>('8.5-2826.5-4203.59');
  const [selectedPropertyId, setSelectedPropertyId] = useState<M10PropertyId>('mud-weight');
  const [simMode, setSimMode] = useState<M10SimMode>('circulation');
  const [holeGroup, setHoleGroup] = useState<M10HoleSizeGroup>('16');
  const [selectedCompareIntervalId, setSelectedCompareIntervalId] =
    useState<M10IntervalId>('16-121-1250');
  const [lockedM11Notice, setLockedM11Notice] = useState(false);

  const [anim, setAnim] = useState<M10AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  // Shared smooth requestAnimationFrame loop powering all Module 10 animations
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

  const validationResults = useMemo(() => runModule10DataValidation(), []);
  const passedCount = validationResults.filter((c) => c.passed).length;

  const selectedProperty =
    M10_PROPERTIES.find((p) => p.id === selectedPropertyId) ?? M10_PROPERTIES[0];

  const groupIntervals = useMemo(
    () => M10_INTERVALS.filter((iv) => iv.holeSizeGroup === holeGroup),
    [holeGroup]
  );

  const activeCompareInterval =
    groupIntervals.find((iv) => iv.id === selectedCompareIntervalId) ?? groupIntervals[0];

  const activeCompareSystem =
    M10_FLUID_SYSTEMS.find((s) => s.id === activeCompareInterval.fluidSystemId) ??
    M10_FLUID_SYSTEMS[0];

  const navigate = (id: Module10NavId) => {
    setActiveNav(id);
    setLockedM11Notice(false);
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

  const renderMandatoryNotice = () => (
    <div className="bg-amber-950/35 border border-amber-500/45 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-100 leading-relaxed">
      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-amber-300">Educational Fluid-Property Notice</span>
          <M10TagBadge category="OMITTED FOR SAFETY" compact />
        </div>
        <p>{MODULE10_META.mandatoryNotice}</p>
      </div>
    </div>
  );

  const renderTableStructure = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-white">
              Table 10-1 Structure — Drilling Fluid Properties (Educational Reference)
            </h3>
            <M10TagBadge category="SOURCE STRUCTURE" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            All 6 drilling intervals (including both separate 16&quot; intervals) and all 15 property rows. Operational numerical ranges and limits are intentionally omitted.
          </p>
        </div>
        <span className="text-[10.5px] font-mono-tech text-slate-400">
          Click any row to open its property card
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-300">
              <th className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-950">
                Property (Source Label)
              </th>
              {M10_INTERVALS.map((iv) => (
                <th
                  key={iv.id}
                  className="py-2 px-2.5 font-mono-tech font-bold whitespace-nowrap border-l border-slate-800"
                >
                  <div className={iv.accentTextClass}>{iv.holeSizeDisplay}</div>
                  <div className="text-[9.5px] text-slate-400 font-normal">{iv.depthRangeM}</div>
                </th>
              ))}
            </tr>
            <tr className="bg-slate-950/80 border-b border-slate-800 text-[9.5px] text-slate-300">
              <td className="py-1.5 px-3 font-semibold sticky left-0 bg-slate-950/90 text-slate-400">
                Fluid System
              </td>
              {M10_INTERVALS.map((iv) => (
                <td
                  key={iv.id}
                  className="py-1.5 px-2.5 border-l border-slate-800 whitespace-nowrap font-semibold text-slate-200"
                >
                  {iv.fluidSystemId === 'hydrated-bentonite' ? 'Hydrated Bentonite' : 'BH-KSM'}
                </td>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {M10_PROPERTIES.map((prop) => {
              const isSel = prop.id === selectedPropertyId;
              return (
                <tr
                  key={prop.id}
                  onClick={() => setSelectedPropertyId(prop.id)}
                  className={`cursor-pointer transition ${
                    isSel ? 'bg-cyan-500/10' : 'hover:bg-slate-800/45'
                  }`}
                >
                  <td
                    className={`py-2 px-3 font-semibold whitespace-nowrap sticky left-0 ${
                      isSel ? 'bg-slate-900 text-cyan-200' : 'bg-slate-900/95 text-slate-200'
                    }`}
                  >
                    <div>{prop.name}</div>
                    <div className="text-[9.5px] font-mono-tech text-slate-400 font-normal">
                      {prop.sourceLabel}
                    </div>
                  </td>
                  {M10_INTERVALS.map((iv) => {
                    const st = prop.cellStatuses[iv.id];
                    const meta = M10_CELL_STATUS_LABELS[st];
                    return (
                      <td key={iv.id} className="py-2 px-2 border-l border-slate-800 whitespace-nowrap">
                        <span
                          title={meta.tooltip}
                          className={`inline-block px-1.5 py-0.5 rounded border font-mono-tech text-[9.5px] font-semibold ${meta.className}`}
                        >
                          {meta.short}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 text-[11px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Official Source Note:</strong> &ldquo;{MODULE10_META.officialSourceNote}&rdquo;
        </span>
      </div>
    </section>
  );

  const renderValidationPanel = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-white">
            Automated Module 10 Validation ({passedCount}/{validationResults.length} Passed)
          </h3>
        </div>
        <span className="text-[10.5px] font-mono-tech text-emerald-400">VERIFIED AT RUNTIME</span>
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
            Module 10 Sections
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
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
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
              <span className="text-[10.5px] text-slate-400">Table Categories</span>
              <M10TagBadge category="SOURCE STRUCTURE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Numeric Limits</span>
              <M10TagBadge category="OMITTED FOR SAFETY" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Kf &amp; ALAP</span>
              <M10TagBadge category="REQUIRES VERIFICATION" compact />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400 flex items-center justify-between">
            <span>Validation Checks</span>
            <span
              className={`font-mono-tech font-bold ${
                passedCount === validationResults.length ? 'text-emerald-400' : 'text-rose-400'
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
        {/* KPI Strip (Strictly structural counts — ZERO operating limits or lab numbers) */}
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
              <span>Source Intervals</span>
              <span className="font-mono-tech text-cyan-400">T10-1</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {M10_INTERVALS.length} Distinct
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Fluid Systems</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              {M10_FLUID_SYSTEMS.length} Categories
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Property Cards</span>
              <span className="font-mono-tech text-sky-400">EDU</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">
              {M10_PROPERTIES.length} Properties
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Solids Control</span>
              <span className="font-mono-tech text-amber-400">UNITS</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              {M10_EQUIPMENT_ITEMS.length} Equipment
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

        {renderMandatoryNotice()}

        {/* ===================== 10.1 OVERVIEW ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      10.1 {MODULE10_META.title} Overview — {MODULE10_META.wellName}
                    </h2>
                    <M10TagBadge category="SOURCE STRUCTURE" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE10_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-emerald-300 font-semibold">
                  {MODULE10_META.field} · {MODULE10_META.rig}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                This module presents the educational drilling-fluid framework for BUCS-151H based strictly on Section 10 (Table 10-1). All six depth intervals remain distinct, keeping the two 16&quot; intervals separate and distinguishing the surface Hydrated Bentonite Drilling Fluid from the deeper BH-KSM Drilling Fluid category.
              </p>
            </section>

            {/* Quick Section Jump Grid */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { nav: 'systems' as const, title: '10.2 Fluid Systems', sub: 'Bentonite vs. BH-KSM', border: 'border-emerald-500/40', text: 'text-emerald-300' },
                { nav: 'properties' as const, title: '10.3 Properties Explorer', sub: '15 cards + Table 10-1', border: 'border-cyan-500/40', text: 'text-cyan-300' },
                { nav: 'rheology' as const, title: '10.5 Rheology & Viscosity', sub: 'Qualitative animated demos', border: 'border-sky-500/40', text: 'text-sky-300' },
                { nav: 'solids-control' as const, title: '10.8 Solids Control', sub: '6 surface-fluid units', border: 'border-amber-500/40', text: 'text-amber-300' },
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

            <M10FluidCirculation2D
              intervalId={intervalId}
              onSelectInterval={setIntervalId}
              {...animControls}
            />

            {renderValidationPanel()}
          </div>
        )}

        {/* ===================== 10.2 FLUID SYSTEMS ===================== */}
        {activeNav === 'systems' && <M10FluidSystemCompare2D {...animControls} />}

        {/* ===================== 10.3 PROPERTIES EXPLORER ===================== */}
        {activeNav === 'properties' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Table2 className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      10.3 Fluid Properties Explorer (All 15 Table 10-1 Categories)
                    </h2>
                    <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
                  </div>
                  <p className="text-xs text-slate-400">
                    Click any property card to inspect its educational meaning and source status across all six intervals. No invented lab values or field limits are displayed.
                  </p>
                </div>
              </div>

              {/* Active Property Detail Spotlight */}
              <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">{selectedProperty.name}</h3>
                    <span className="font-mono-tech text-[10.5px] text-cyan-300">
                      ({selectedProperty.sourceLabel})
                    </span>
                    <M10TagBadge
                      category={
                        selectedProperty.requiresVerificationNote
                          ? 'REQUIRES VERIFICATION'
                          : 'EDUCATIONAL CONCEPT'
                      }
                      compact
                    />
                  </div>
                  <span className="text-[10.5px] font-mono-tech text-slate-400">
                    Category: {selectedProperty.category}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-[10.5px] font-bold text-slate-400">General Meaning</div>
                    <p className="text-slate-200 leading-relaxed mt-0.5">{selectedProperty.generalMeaning}</p>
                  </div>
                  <div>
                    <div className="text-[10.5px] font-bold text-slate-400">Key Relationship</div>
                    <p className="text-slate-200 leading-relaxed mt-0.5">{selectedProperty.keyRelationship}</p>
                  </div>
                  <div>
                    <div className="text-[10.5px] font-bold text-slate-400">Educational Focus</div>
                    <p className="text-slate-200 leading-relaxed mt-0.5">{selectedProperty.educationalFocus}</p>
                  </div>
                </div>
                {selectedProperty.requiresVerificationNote && (
                  <div className="pt-2 border-t border-slate-800 text-[11px] text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Source Verification Required:</strong>{' '}
                      {selectedProperty.requiresVerificationNote}
                    </span>
                  </div>
                )}
              </div>

              {/* 15 Interactive Property Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
                {M10_PROPERTIES.map((prop) => {
                  const isSel = prop.id === selectedPropertyId;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => setSelectedPropertyId(prop.id)}
                      className={`text-left rounded-xl border p-3 transition cursor-pointer flex flex-col justify-between gap-2 ${
                        isSel
                          ? 'bg-cyan-500/15 border-cyan-400/60'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] font-mono-tech text-slate-400">{prop.category}</div>
                        <div className={`text-xs font-bold mt-0.5 ${isSel ? 'text-cyan-200' : 'text-white'}`}>
                          {prop.name}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono-tech text-slate-400">
                        <span>{prop.sourceLabel}</span>
                        {prop.requiresVerificationNote && (
                          <span className="text-rose-300 font-bold">Verify</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {renderTableStructure()}
          </div>
        )}

        {/* ===================== 10.4 MUD WEIGHT CONCEPT ===================== */}
        {activeNav === 'mud-weight' && <M10MudWeightConcept2D {...animControls} />}

        {/* ===================== 10.5 RHEOLOGY & VISCOSITY ===================== */}
        {activeNav === 'rheology' && <M10Rheology2D {...animControls} />}

        {/* ===================== 10.6 FILTRATION & FLUID LOSS ===================== */}
        {activeNav === 'filtration' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-400" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  10.6 Filtration &amp; Fluid Loss — Educational Overview
                </h2>
                <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Table 10-1 introduces filtration monitoring progressively with depth: API Water Loss begins in the 16&quot; Lower interval, while HTHP Filtration and the unexpanded abbreviation &ldquo;Kf&rdquo; appear in the deeper 8-1/2&quot; and 6&quot; intervals.
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <article className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">API Water Loss</h3>
                  <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Conceptual ambient-condition measure of liquid filtrate escaping across a filter medium while suspended solids build a mud cake. Listed starting at 16&quot; Lower (1250–2178.7 m).
                </p>
              </article>

              <article className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">HTHP Filtration</h3>
                  <M10TagBadge category="EDUCATIONAL CONCEPT" compact />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  High-Temperature, High-Pressure filtration reflects fluid-loss control closer to elevated downhole conditions. Appears in BUCS-151H Table 10-1 for the 8-1/2&quot; and 6&quot; intervals only.
                </p>
              </article>

              <article className="bg-slate-900 border border-rose-500/40 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-rose-200">Kf (Source Abbreviation)</h3>
                  <M10TagBadge category="REQUIRES VERIFICATION" compact />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Table 10-1 prints &ldquo;Kf&rdquo; directly beneath HTHP for the 8-1/2&quot; and 6&quot; intervals without expanding or defining it in Section 10. It is preserved strictly without guessing its formula or definition.
                </p>
              </article>
            </div>

            <M10WellboreStability2D {...animControls} />
          </div>
        )}

        {/* ===================== 10.7 WELLBORE STABILITY ===================== */}
        {activeNav === 'stability' && <M10WellboreStability2D {...animControls} />}

        {/* ===================== 10.8 SOLIDS CONTROL EQUIPMENT ===================== */}
        {activeNav === 'solids-control' && <M10SolidsControl2D {...animControls} />}

        {/* ===================== 10.9 UNIFIED 2D SIMULATION ===================== */}
        {activeNav === 'simulation' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-300" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  10.9 Interactive 2D Drilling-Fluid Simulation Mode
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'circulation' as const, label: 'Fluid Circulation' },
                  { id: 'rheology' as const, label: 'Rheology' },
                  { id: 'solids-control' as const, label: 'Solids Control' },
                  { id: 'wellbore-stability' as const, label: 'Wellbore Stability' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSimMode(m.id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      simMode === m.id
                        ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </section>

            {simMode === 'circulation' && (
              <M10FluidCirculation2D
                intervalId={intervalId}
                onSelectInterval={setIntervalId}
                {...animControls}
              />
            )}
            {simMode === 'rheology' && <M10Rheology2D {...animControls} />}
            {simMode === 'solids-control' && <M10SolidsControl2D {...animControls} />}
            {simMode === 'wellbore-stability' && <M10WellboreStability2D {...animControls} />}
          </div>
        )}

        {/* ===================== 10.10 HOLE SECTION COMPARISON ===================== */}
        {activeNav === 'hole-comparison' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <GitCompareArrows className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      10.10 Hole Section Comparison (Separate 16&quot; Intervals Preserved)
                    </h2>
                    <M10TagBadge category="SOURCE STRUCTURE" compact />
                  </div>
                  <p className="text-xs text-slate-400">
                    Select any hole size. When 16&quot; is chosen, the Upper (121–1250 m) and Lower (1250–2178.7 m) intervals remain separately selectable.
                  </p>
                </div>
              </div>

              {/* Hole Size Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {M10_HOLE_SIZE_GROUPS.map((g) => {
                  const active = g.id === holeGroup;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setHoleGroup(g.id);
                        setSelectedCompareIntervalId(g.intervalIds[0]);
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-center font-mono-tech text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>

              {/* Separate Interval Toggle if 16" selected */}
              {groupIntervals.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-bold text-amber-300">
                    Distinct 16&quot; Sub-Intervals:
                  </span>
                  {groupIntervals.map((iv) => (
                    <button
                      key={iv.id}
                      type="button"
                      onClick={() => setSelectedCompareIntervalId(iv.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono-tech font-semibold cursor-pointer transition ${
                        activeCompareInterval.id === iv.id
                          ? `${iv.accentBgClass} ${iv.accentBorderClass} ${iv.accentTextClass}`
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {iv.intervalLabel}
                    </button>
                  ))}
                </div>
              )}

              {/* Selected Interval Detail Card */}
              <div
                className={`rounded-2xl border p-4 space-y-3 ${activeCompareInterval.accentBgClass} ${activeCompareInterval.accentBorderClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className={`text-base font-extrabold ${activeCompareInterval.accentTextClass}`}>
                      {activeCompareInterval.intervalLabel}
                    </h3>
                    <div className="text-xs font-bold text-white mt-0.5">
                      Fluid System: {activeCompareSystem.name}
                    </div>
                  </div>
                  <M10TagBadge category="SOURCE STRUCTURE" compact />
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {activeCompareInterval.educationalRole}
                </p>
                <p className="text-[11px] text-amber-200">
                  <strong>Interval Distinction:</strong> {activeCompareInterval.distinctNote}
                </p>

                {/* Active Property Categories Matrix for this Interval */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
                  {M10_PROPERTIES.map((prop) => {
                    const st = prop.cellStatuses[activeCompareInterval.id];
                    const meta = M10_CELL_STATUS_LABELS[st];
                    return (
                      <div
                        key={prop.id}
                        className="bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1"
                      >
                        <div className="text-[10.5px] font-bold text-slate-100 leading-snug">
                          {prop.name}
                        </div>
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border font-mono-tech text-[9px] font-semibold ${meta.className}`}
                        >
                          {meta.short}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <M10FluidCirculation2D
              intervalId={activeCompareInterval.id}
              onSelectInterval={(id) => {
                const found = M10_INTERVALS.find((i) => i.id === id);
                if (found) {
                  setHoleGroup(found.holeSizeGroup);
                  setSelectedCompareIntervalId(found.id);
                }
                setIntervalId(id);
              }}
              {...animControls}
            />
          </div>
        )}

        {/* ===================== 10.11 SOURCE NOTES & LIMITATIONS ===================== */}
        {activeNav === 'source-notes' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  10.11 Source Notes &amp; Engineering Limitations
                </h2>
                <M10TagBadge category="SOURCE STRUCTURE" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Source Document:{' '}
                <span className="font-mono-tech text-slate-100">
                  {MODULE10_META.sourceDocumentName}
                </span>{' '}
                · {MODULE10_META.sourceSectionLabel}
              </p>
              <div className="bg-emerald-950/35 border border-emerald-500/40 rounded-xl p-3.5 text-xs space-y-1">
                <div className="font-bold text-emerald-300">Official Source Note (Verbatim)</div>
                <p className="text-white font-semibold">&ldquo;{MODULE10_META.officialSourceNote}&rdquo;</p>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MODULE10_META.manualVerificationItems.map((item) => (
                <article
                  key={item.item}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-white">{item.item}</h3>
                    <M10TagBadge category={item.status} compact />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                </article>
              ))}
            </div>

            {renderValidationPanel()}

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  Module 10 Local Educational Review
                </div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed Section 10 fluid systems, all 15 property cards, equipment visuals, and animated 2D schematics.'}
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
                  <span>MODULE 10 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule09}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 09</span>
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
              <span>MODULE 10 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onGoToModule11) onGoToModule11();
              else setLockedM11Notice(true);
            }}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 11</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>

        {lockedM11Notice && (
          <div className="bg-amber-950/70 border border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>
              Module 11 is intentionally locked pending explicit review and approval of Module 10. Development has stopped after Module 10.
            </span>
            <button
              type="button"
              onClick={() => setLockedM11Notice(false)}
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
