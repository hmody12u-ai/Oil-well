import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FileText,
  Filter,
  GitCompareArrows,
  Layers,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  M8_HOLE_SIZE_LIST,
  M8_SOURCE_LIMITATIONS,
  M8_TABLE_STRUCTURE_ROWS,
  MODULE08_META,
} from '../../data/bucs151hModule08Data';
import { runModule08DataValidation } from '../../data/bucs151hModule08Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  M8AnimState,
  M8BitType,
  M8ConceptFocus,
  M8HoleSizeId,
  M8RemarkType,
  Module08NavId,
} from '../../types/module08';
import { M8BitComparison2D } from './M8BitComparison2D';
import { M8FlowRateSchematic2D } from './M8FlowRateSchematic2D';
import { M8InteractiveDrilling2D } from './M8InteractiveDrilling2D';
import { M8ParameterRelationships } from './M8ParameterRelationships';
import { M8RpmSchematic2D } from './M8RpmSchematic2D';
import { M8TagBadge } from './M8TagBadge';
import { M8WobSchematic2D } from './M8WobSchematic2D';

interface Module08ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule07: () => void;
  onGoToModule09?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module08NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '8.1 Parameters Overview', icon: Layers },
  { id: 'hole-sizes', label: '8.2 Hole Size Classification', icon: Wrench },
  { id: 'bit-comparison', label: '8.3 Bit Type Comparison', icon: ArrowLeftRight },
  { id: 'wob', label: '8.4 Weight on Bit (WOB)', icon: ArrowDown },
  { id: 'rpm', label: '8.5 Rotary Speed (RPM)', icon: RotateCw },
  { id: 'flow-rate', label: '8.6 Flow Rate', icon: Droplets },
  { id: 'relationships', label: '8.7 Parameter Relationships', icon: GitCompareArrows },
  { id: 'simulation', label: '8.8 2D Drilling Simulation', icon: Sparkles },
  { id: 'source-notes', label: '8.9 Source Notes & Limits', icon: FileText },
];

export function Module08View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule07,
  onGoToModule09,
  mobileNavOpen,
  onCloseMobileNav,
}: Module08ViewProps) {
  const [activeNav, setActiveNav] = useState<Module08NavId>('overview');
  const [holeSizeId, setHoleSizeId] = useState<M8HoleSizeId>('8-1/2');
  const [bitType, setBitType] = useState<M8BitType>('PDC');
  const [focus, setFocus] = useState<M8ConceptFocus>('all');
  const [tableSizeFilter, setTableSizeFilter] = useState<'All' | M8HoleSizeId>('All');
  const [tableBitFilter, setTableBitFilter] = useState<'All' | M8BitType>('All');
  const [tableRemarkFilter, setTableRemarkFilter] = useState<'All' | M8RemarkType>('All');

  const [anim, setAnim] = useState<M8AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  // Smooth continuous requestAnimationFrame loop driving ALL Module 08 2D animations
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

  const filteredTableRows = useMemo(
    () =>
      M8_TABLE_STRUCTURE_ROWS.filter((row) => {
        if (tableSizeFilter !== 'All' && row.holeSizeId !== tableSizeFilter) return false;
        if (tableBitFilter !== 'All' && row.bitType !== tableBitFilter) return false;
        if (tableRemarkFilter !== 'All' && row.remark !== tableRemarkFilter) return false;
        return true;
      }),
    [tableSizeFilter, tableBitFilter, tableRemarkFilter]
  );

  const validationResults = useMemo(() => runModule08DataValidation(), []);
  const passedCount = validationResults.filter((c) => c.passed).length;

  const navigate = (id: Module08NavId) => {
    setActiveNav(id);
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
          <span className="font-bold text-amber-300">Educational Parameter Notice</span>
          <M8TagBadge category="OMITTED FOR SAFETY" compact />
        </div>
        <p>{MODULE08_META.mandatoryOmissionNotice}</p>
      </div>
    </div>
  );

  const renderTableStructure = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-white">
                Table 8-1 Structure — Drilling Parameters for Each Spud (Educational Reference)
              </h3>
              <M8TagBadge category="SOURCE STRUCTURE" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              All 14 source rows preserved by hole size, bit type, and remarks. Exact operating values are intentionally omitted.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-slate-400">
            Showing {filteredTableRows.length} of {M8_TABLE_STRUCTURE_ROWS.length} rows
          </span>
        </div>

        {/* Table Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80 text-[10.5px]">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            aria-label="Filter table by hole size"
            value={tableSizeFilter}
            onChange={(e) => setTableSizeFilter(e.target.value as 'All' | M8HoleSizeId)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-semibold cursor-pointer"
          >
            <option value="All">All Hole Sizes</option>
            {M8_HOLE_SIZE_LIST.map((h) => (
              <option key={h.id} value={h.id}>
                {h.display}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter table by bit type"
            value={tableBitFilter}
            onChange={(e) => setTableBitFilter(e.target.value as 'All' | M8BitType)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-semibold cursor-pointer"
          >
            <option value="All">All Bit Types</option>
            <option value="PDC">PDC</option>
            <option value="Tri-cone">Tri-cone</option>
          </select>
          <select
            aria-label="Filter table by remarks"
            value={tableRemarkFilter}
            onChange={(e) => setTableRemarkFilter(e.target.value as 'All' | M8RemarkType)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-semibold cursor-pointer"
          >
            <option value="All">All Remarks</option>
            <option value="Drill Cement & Accessories">Drill Cement &amp; Accessories</option>
            <option value="Drill Ahead">Drill Ahead</option>
          </select>
          {(tableSizeFilter !== 'All' || tableBitFilter !== 'All' || tableRemarkFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setTableSizeFilter('All');
                setTableBitFilter('All');
                setTableRemarkFilter('All');
              }}
              className="text-cyan-300 hover:text-cyan-200 font-semibold cursor-pointer ml-1"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px]">
              <th className="py-2.5 px-3 font-mono-tech font-semibold">#</th>
              <th className="py-2.5 px-3 font-semibold">Hole Size</th>
              <th className="py-2.5 px-3 font-semibold">Bit Type</th>
              <th className="py-2.5 px-3 font-semibold">WOB (kN)</th>
              <th className="py-2.5 px-3 font-semibold">RPM (rpm)</th>
              <th className="py-2.5 px-3 font-semibold">Flow Rate (L/min)</th>
              <th className="py-2.5 px-3 font-semibold">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredTableRows.map((row) => (
              <tr
                key={row.id}
                onClick={() => {
                  setHoleSizeId(row.holeSizeId);
                  setBitType(row.bitType);
                }}
                className="hover:bg-slate-800/50 transition cursor-pointer"
                title="Click to load this hole size and bit type into the conceptual 2D simulator"
              >
                <td className="py-2.5 px-3 font-mono-tech text-slate-500 tabular-nums">
                  {row.rowNumber}
                </td>
                <td className="py-2.5 px-3 font-mono-tech font-bold text-white whitespace-nowrap">
                  {row.holeSizeDisplay}
                </td>
                <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  <span className={row.bitType === 'PDC' ? 'text-amber-300' : 'text-sky-300'}>
                    {row.bitType}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-slate-400 italic whitespace-nowrap">
                  {row.omittedLabel}
                </td>
                <td className="py-2.5 px-3 text-slate-400 italic whitespace-nowrap">
                  {row.omittedLabel}
                </td>
                <td className="py-2.5 px-3 text-slate-400 italic whitespace-nowrap">
                  {row.omittedLabel}
                </td>
                <td className="py-2.5 px-3 text-slate-200">
                  <div>{row.remark}</div>
                  {row.sourceNoteDetail && (
                    <div className="text-[10px] text-amber-300/90 mt-0.5">{row.sourceNoteDetail}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="text-emerald-300">Source Note:</strong>{' '}
          &ldquo;{MODULE08_META.sourceNoteDisplay}&rdquo;
        </span>
        <span className="text-slate-400">
          Planned-program reference only — not live operational data.
        </span>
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
            Module 08 Sections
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
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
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
              <M8TagBadge category="SOURCE STRUCTURE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Operating Ranges</span>
              <M8TagBadge category="OMITTED FOR SAFETY" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Explanations</span>
              <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Animations</span>
              <M8TagBadge category="CONCEPTUAL VISUALIZATION" compact />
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
        {/* KPI Strip (Strictly structural counts — ZERO numeric drilling parameter values) */}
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
              <span>Hole Sizes</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              5 Categories
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Table 8-1 Rows</span>
              <span className="font-mono-tech text-cyan-400">STRUCTURE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-cyan-300 mt-0.5">
              14 Entries
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Bit Categories</span>
              <span className="font-mono-tech text-amber-400">SOURCE</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              PDC &amp; Tri-cone
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Parameter Ranges</span>
              <span className="font-mono-tech text-amber-400">SAFETY</span>
            </div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              Omitted (Edu)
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

        {/* ===================== 8.1 OVERVIEW ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      8.1 {MODULE08_META.title} — {MODULE08_META.wellName}
                    </h2>
                    <M8TagBadge category="SOURCE STRUCTURE" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE08_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-sky-300 font-semibold">
                  {MODULE08_META.field} · {MODULE08_META.rig}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {MODULE08_META.plannedReferenceNotice}
              </p>
            </section>

            {/* Quick Section Tiles */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { nav: 'wob' as const, title: '8.4 WOB Concept', sub: 'Axial loading schematic', color: 'border-amber-500/40 text-amber-300' },
                { nav: 'rpm' as const, title: '8.5 RPM Concept', sub: 'Rotary motion & bit spin', color: 'border-fuchsia-500/40 text-fuchsia-300' },
                { nav: 'flow-rate' as const, title: '8.6 Flow Rate', sub: 'Fluid loop & cuttings lift', color: 'border-sky-500/40 text-sky-300' },
                { nav: 'relationships' as const, title: '8.7 Relationships', sub: 'Qualitative WOB–RPM–Flow', color: 'border-cyan-500/40 text-cyan-300' },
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

            {/* Star Interactive 2D Drilling Simulator right on Overview */}
            <M8InteractiveDrilling2D
              holeSizeId={holeSizeId}
              onSelectHoleSize={setHoleSizeId}
              bitType={bitType}
              onSelectBitType={setBitType}
              focus={focus}
              onSelectFocus={setFocus}
              {...animControls}
            />

            {/* Structural Table 8-1 Reference */}
            {renderTableStructure()}

            {/* Runtime Validation Panel */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white">
                    Automated Module 08 Validation ({passedCount}/{validationResults.length} Passed)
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
          </div>
        )}

        {/* ===================== 8.2 HOLE SIZE CLASSIFICATION ===================== */}
        {activeNav === 'hole-sizes' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Wrench className="w-4 h-4 text-cyan-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  8.2 Hole Size Classification (Table 8-1 Categories)
                </h2>
                <M8TagBadge category="SOURCE STRUCTURE" compact />
              </div>
              <p className="text-xs text-slate-400">
                BUCS-151H Table 8-1 organizes planned drilling parameters across five telescoping hole-size categories. Select any card to load that category into the interactive 2D simulator.
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {M8_HOLE_SIZE_LIST.map((h) => {
                const isSel = holeSizeId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setHoleSizeId(h.id);
                      setBitType(h.bitTypesInTable[0]);
                      setTableSizeFilter(h.id);
                    }}
                    className={`text-left rounded-2xl border p-4 space-y-2 transition cursor-pointer flex flex-col justify-between ${
                      isSel
                        ? `${h.accentBgClass} ${h.accentBorderClass}`
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-base font-extrabold font-mono-tech ${h.accentTextClass}`}>
                          {h.display}
                        </span>
                        <span className="font-mono-tech text-[10px] text-slate-300 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                          {h.rowCount} rows
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-tech text-slate-300">{h.depthInterval}</div>
                      <div className="text-[11px] text-slate-400">{h.casingSummary}</div>
                      <p className="text-xs text-slate-300 leading-relaxed pt-1">{h.educationalRole}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-800/80 text-[10.5px] font-mono-tech text-slate-300">
                      Bit Types Listed: {h.bitTypesInTable.join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>

            {renderTableStructure()}
          </div>
        )}

        {/* ===================== 8.3 BIT TYPE COMPARISON ===================== */}
        {activeNav === 'bit-comparison' && <M8BitComparison2D {...animControls} />}

        {/* ===================== 8.4 WOB ===================== */}
        {activeNav === 'wob' && <M8WobSchematic2D {...animControls} />}

        {/* ===================== 8.5 RPM ===================== */}
        {activeNav === 'rpm' && <M8RpmSchematic2D {...animControls} />}

        {/* ===================== 8.6 FLOW RATE ===================== */}
        {activeNav === 'flow-rate' && <M8FlowRateSchematic2D {...animControls} />}

        {/* ===================== 8.7 RELATIONSHIPS ===================== */}
        {activeNav === 'relationships' && <M8ParameterRelationships />}

        {/* ===================== 8.8 STANDALONE 2D SIMULATION ===================== */}
        {activeNav === 'simulation' && (
          <M8InteractiveDrilling2D
            holeSizeId={holeSizeId}
            onSelectHoleSize={setHoleSizeId}
            bitType={bitType}
            onSelectBitType={setBitType}
            focus={focus}
            onSelectFocus={setFocus}
            {...animControls}
          />
        )}

        {/* ===================== 8.9 SOURCE NOTES & LIMITATIONS ===================== */}
        {activeNav === 'source-notes' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  8.9 Source Notes &amp; Engineering Limitations
                </h2>
                <M8TagBadge category="SOURCE STRUCTURE" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Source Document: <span className="font-mono-tech text-slate-100">{MODULE08_META.sourceDocumentName}</span> · {MODULE08_META.sourceSectionLabel}
              </p>
              <div className="bg-emerald-950/35 border border-emerald-500/40 rounded-xl p-3.5 space-y-1 text-xs">
                <div className="font-bold text-emerald-300">Official Source Note</div>
                <p className="text-white font-semibold">
                  &ldquo;{MODULE08_META.sourceNoteDisplay}&rdquo;
                </p>
                <p className="text-[11px] text-slate-400">{MODULE08_META.sourceNoteRawNote}</p>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {M8_SOURCE_LIMITATIONS.map((item) => (
                <article
                  key={item.title}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1.5"
                >
                  <h3 className="text-xs font-extrabold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                </article>
              ))}
            </div>

            {renderTableStructure()}

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  Module 08 Local Educational Review
                </div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed the Table 8-1 educational structure, WOB/RPM/Flow conceptual explanations, and interactive 2D simulator.'}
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
                  <span>MODULE 08 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule07}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 07</span>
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
              <span>MODULE 08 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToModule09}
            disabled={!onGoToModule09}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/20 hover:bg-cyan-600/30 disabled:opacity-50 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 09</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
