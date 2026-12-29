import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FlaskConical,
  GitFork,
  GitMerge,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Table2,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  M11_CASING_PROGRAMS,
  M11_EQUIPMENT_ITEMS,
  M11_QUALITY_CASES,
  M11_REFERENCE_PLATES,
  MODULE11_META,
} from '../../data/bucs151hModule11Data';
import { runModule11DataValidation } from '../../data/bucs151hModule11Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  CasingProgramId,
  M11AnimState,
  M11ReferencePlate,
  Module11NavId,
} from '../../types/module11';
import { CementSlurryComparison2D } from './CementSlurryComparison2D';
import { CementingEquipmentLibrary } from './CementingEquipmentLibrary';
import { CementingQualityExplorer } from './CementingQualityExplorer';
import { CementingWellbore2D } from './CementingWellbore2D';
import { FloatEquipmentDiagram } from './FloatEquipmentDiagram';
import { LinerCementingDiagram } from './LinerCementingDiagram';
import { M11TagBadge } from './M11TagBadge';
import { StageCollarDiagram } from './StageCollarDiagram';

interface Module11ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule10: () => void;
  onGoToModule12?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module11NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '11.1 Program Overview', icon: Layers },
  { id: 'casing-overview', label: '11.2 Casing Cementing', icon: Table2 },
  { id: 'slurry-concepts', label: '11.3 Slurry Concepts', icon: FlaskConical },
  { id: 'lead-tail', label: '11.4 Lead & Tail Slurry', icon: FlaskConical },
  { id: 'equipment', label: '11.5 Equipment Library', icon: Wrench },
  { id: 'float-equipment', label: '11.6 Float Shoe & Collar', icon: ShieldCheck },
  { id: 'stage-collar', label: '11.7 Stage Collar System', icon: GitFork },
  { id: 'liner-cementing', label: '11.8 Liner Cementing', icon: GitMerge },
  { id: 'annular-placement', label: '11.9 Annular Placement', icon: Layers },
  { id: 'animation-studio', label: '11.10 2D Animation Studio', icon: Sparkles },
  { id: 'quality-concepts', label: '11.11 Quality Concepts', icon: ShieldAlert },
  { id: 'source-notes', label: '11.12 Source & Limitations', icon: FileText },
];

type StudioTab = 'wellbore' | 'float' | 'stage-collar' | 'liner';

export function Module11View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule10,
  onGoToModule12,
  mobileNavOpen,
  onCloseMobileNav,
}: Module11ViewProps) {
  const [activeNav, setActiveNav] = useState<Module11NavId>('overview');
  const [selectedCasingId, setSelectedCasingId] = useState<CasingProgramId>('13-3-8-in');
  const [studioTab, setStudioTab] = useState<StudioTab>('wellbore');
  const [lightboxPlate, setLightboxPlate] = useState<M11ReferencePlate | null>(null);

  const [anim, setAnim] = useState<M11AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
    progress: 0.42,
  });

  // Shared smooth requestAnimationFrame loop driving continuous progress & fluid motion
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

    let accumTime = anim.timeSec;
    let accumProg = anim.progress;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isHidden) {
        accumTime += dt * anim.speed;
        accumProg = (accumProg + dt * 0.085 * anim.speed) % 1;
        if (ts - lastCommit >= 36) {
          lastCommit = ts;
          setAnim((prev) => ({
            ...prev,
            timeSec: accumTime,
            progress: accumProg,
          }));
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

  const validationResults = useMemo(() => runModule11DataValidation(), []);
  const passedCount = validationResults.filter((v) => v.passed).length;

  const activeCasing =
    M11_CASING_PROGRAMS.find((c) => c.id === selectedCasingId) ?? M11_CASING_PROGRAMS[0];

  const navigate = (id: Module11NavId) => {
    setActiveNav(id);
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const animControls = {
    anim,
    reducedMotion,
    onPlayResume: () => setAnim((p) => ({ ...p, running: true })),
    onPause: () => setAnim((p) => ({ ...p, running: false })),
    onReset: () => setAnim({ running: false, speed: 1, timeSec: 0, progress: 0 }),
    onSpeed: (speed: number) => setAnim((p) => ({ ...p, speed })),
    onSeekProgress: (progress: number) =>
      setAnim((p) => ({ ...p, running: false, progress: Math.max(0, Math.min(1, progress)) })),
  };

  const renderNoticeBanner = () => (
    <div className="bg-amber-950/30 border border-amber-500/40 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-100 leading-relaxed">
      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
      <div className="space-y-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-amber-300">Cementing Reference Notice</span>
          <M11TagBadge category="SOURCE REFERENCE" compact />
        </div>
        <p>{MODULE11_META.educationalNotice}</p>
      </div>
    </div>
  );

  const renderTable11_1 = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-white">
              Table 11-1 — General Information of Cementing Program (BUCS-151H)
            </h3>
            <M11TagBadge category="SOURCE" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            All four casing categories preserved strictly separately for educational reference — not a field execution or pumping schedule.
          </p>
        </div>
        <span className="text-[10px] font-mono-tech text-slate-400">
          Click any casing column to inspect
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-300">
              <th className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-950">Parameter</th>
              {M11_CASING_PROGRAMS.map((cp) => (
                <th
                  key={cp.id}
                  onClick={() => setSelectedCasingId(cp.id)}
                  className={`py-2.5 px-3 font-mono-tech font-bold border-l border-slate-800 cursor-pointer transition whitespace-nowrap ${
                    selectedCasingId === cp.id ? 'bg-slate-800/80' : 'hover:bg-slate-900'
                  }`}
                >
                  <div className={cp.accentTextClass}>{cp.casingSizeLabel}</div>
                  <div className="text-[9.5px] font-sans font-normal text-slate-400 mt-0.5">
                    {cp.specialFeatureTag}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-slate-200">
            <tr>
              <td className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-900 text-slate-300 whitespace-nowrap">
                Top of cement
              </td>
              {M11_CASING_PROGRAMS.map((cp) => (
                <td key={cp.id} className="py-2.5 px-3 border-l border-slate-800 leading-relaxed">
                  {cp.topOfCement}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-900 text-slate-300 whitespace-nowrap">
                Cement class
              </td>
              {M11_CASING_PROGRAMS.map((cp) => (
                <td key={cp.id} className="py-2.5 px-3 border-l border-slate-800 font-mono-tech font-semibold text-emerald-300">
                  {cp.cementClass}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-900 text-slate-300 whitespace-nowrap">
                Slurry density
              </td>
              {M11_CASING_PROGRAMS.map((cp) => (
                <td key={cp.id} className="py-2.5 px-3 border-l border-slate-800 font-mono-tech text-[10.5px] leading-relaxed">
                  <div>{cp.slurryDensityRaw}</div>
                  {cp.verificationNote && (
                    <div className="text-[9.5px] font-sans text-rose-300 mt-1">
                      Verify: identical printed Lead/Tail values
                    </div>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-900 text-slate-300 whitespace-nowrap">
                Excess
              </td>
              {M11_CASING_PROGRAMS.map((cp) => (
                <td key={cp.id} className="py-2.5 px-3 border-l border-slate-800 font-mono-tech text-[10.5px] leading-relaxed">
                  {cp.excessRaw}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold sticky left-0 bg-slate-900 text-slate-300 whitespace-nowrap">
                Cementing method
              </td>
              {M11_CASING_PROGRAMS.map((cp) => (
                <td key={cp.id} className="py-2.5 px-3 border-l border-slate-800 font-semibold leading-relaxed">
                  {cp.cementingMethod}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderValidationPanel = () => (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-white">
            Automated Module 11 Validation ({passedCount}/{validationResults.length} Passed)
          </h3>
        </div>
        <span className="text-[10.5px] font-mono-tech text-emerald-400">VERIFIED AT RUNTIME</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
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
            Module 11 Sections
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

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1 text-[10.5px]">
          <div className="text-[11px] font-semibold text-slate-300">Scope &amp; Checks</div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Well</span>
            <span className="font-mono-tech text-emerald-300">BUCS-151H</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Cement Class</span>
            <span className="font-mono-tech text-cyan-300">API &quot;G&quot;</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Attachment III</span>
            <span className="font-mono-tech text-amber-300">Separate</span>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-slate-400">
            <span>Validation</span>
            <span className="font-mono-tech font-bold text-emerald-400 tabular-nums">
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
        {/* KPI Summary Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Well / Pad</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5 tabular-nums">
              BUCS-151H · bs217h
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Casing Categories</div>
            <div className="text-sm font-bold font-mono-tech text-cyan-300 mt-0.5 tabular-nums">
              {M11_CASING_PROGRAMS.length} Separate
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Cement Class</div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">
              API &quot;G&quot;
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Equipment Library</div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5 tabular-nums">
              {M11_EQUIPMENT_ITEMS.length} Cutaways
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Quality Concepts</div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5 tabular-nums">
              {M11_QUALITY_CASES.length} Outcomes
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Validation</div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5 tabular-nums">
              {passedCount}/{validationResults.length} PASS
            </div>
          </div>
        </section>

        {renderNoticeBanner()}

        {/* 11.1 OVERVIEW */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      11.1 {MODULE11_META.title} Overview — {MODULE11_META.wellName}
                    </h2>
                    <M11TagBadge category="SOURCE" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE11_META.subtitle}</p>
                </div>
                <span className="text-[11px] font-mono-tech text-cyan-300">
                  Rig {MODULE11_META.rig}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                Interactive 2D cementing engineering module reproducing Section 11 (Table 11-1) across all four BUCS-151H casing strings: 20&quot; inner cementing, 13-3/8&quot; single-stage cementing, 9-5/8&quot; two-stage cementing with DV collar (~1900 m), and 7&quot; liner cementing hung near ~2676 m.
              </p>
            </section>

            {/* Quick Section Jump Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { nav: 'equipment' as const, title: '11.5 Equipment Encyclopedia', sub: '10 cutaway illustrations', border: 'border-amber-500/40', text: 'text-amber-300' },
                { nav: 'float-equipment' as const, title: '11.6 Float Shoe & Collar', sub: 'One-way valve cutaway', border: 'border-cyan-500/40', text: 'text-cyan-300' },
                { nav: 'stage-collar' as const, title: '11.7 Stage Collar System', sub: '9-5/8" two-stage animation', border: 'border-emerald-500/40', text: 'text-emerald-300' },
                { nav: 'liner-cementing' as const, title: '11.8 Liner Cementing', sub: '7" liner & hanger (~2676 m)', border: 'border-sky-500/40', text: 'text-sky-300' },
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

            <CementingWellbore2D
              selectedCasingId={selectedCasingId}
              onSelectCasing={setSelectedCasingId}
              {...animControls}
            />

            {renderTable11_1()}
            {renderValidationPanel()}
          </div>
        )}

        {/* 11.2 CASING CEMENTING OVERVIEW */}
        {activeNav === 'casing-overview' && (
          <div className="space-y-4">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {M11_CASING_PROGRAMS.map((cp) => {
                const isSel = cp.id === selectedCasingId;
                return (
                  <article
                    key={cp.id}
                    onClick={() => setSelectedCasingId(cp.id)}
                    className={`rounded-2xl border p-4 space-y-2.5 cursor-pointer transition ${
                      isSel ? `${cp.accentBgClass} ${cp.accentBorderClass}` : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className={`text-base font-extrabold ${cp.accentTextClass}`}>
                          {cp.casingSizeLabel}
                        </h3>
                        <div className="text-xs font-semibold text-white">{cp.cementingMethod}</div>
                      </div>
                      <span className="text-[10.5px] font-mono-tech text-emerald-300">
                        {cp.cementClass}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{cp.educationalSummary}</p>
                    <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-4">
                      {cp.keyDistinctions.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    {cp.verificationNote && (
                      <div className="pt-2 border-t border-rose-500/30 text-[11px] text-rose-200">
                        <strong>Verification Flag:</strong> {cp.verificationNote}
                      </div>
                    )}
                  </article>
                );
              })}
            </section>

            {renderTable11_1()}

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300">
              <strong className="text-white">Active Highlight:</strong> {activeCasing.casingSizeLabel} —{' '}
              <span className="font-mono-tech text-cyan-300">{activeCasing.slurryDensityRaw}</span> ·{' '}
              <span>{activeCasing.excessRaw}</span>
            </div>
          </div>
        )}

        {/* 11.3 CEMENT SLURRY CONCEPTS */}
        {activeNav === 'slurry-concepts' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <FlaskConical className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  11.3 Cement Slurry Concepts — API Class &quot;G&quot;
                </h2>
                <M11TagBadge category="EDUCATIONAL CONCEPT" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                Every casing string in BUCS-151H Table 11-1 references <strong>API Class &quot;G&quot;</strong> oilwell cement. Slurry serves to displace drilling fluid from the annulus, bond mechanically against the casing and formation wall, and form a continuous zonal-isolation sheath once hydrated.
              </p>
            </section>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  title: 'Top-of-Cement Concept',
                  body: 'Defines the planned upper boundary of the annular cement column — Surface for 20", 13-3/8", and 9-5/8" Stage 2; DV Stage Collar for 9-5/8" Stage 1; Liner Hanger for the 7" Liner.',
                },
                {
                  title: 'Cementing Excess Terminology',
                  body: 'Table 11-1 applies excess terminology (percentage over theoretical annular/open-hole volume or volume allowance) to account for washouts and borehole irregularity without guessing field quantities.',
                },
                {
                  title: 'Wash, Spacer & Displacement',
                  body: 'Conceptual separating fluids travel ahead of and behind cement slurries to minimize contamination with drilling fluid during downward delivery and upward annular return.',
                },
              ].map((card) => (
                <article key={card.title} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <h3 className="text-sm font-extrabold text-white">{card.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.body}</p>
                </article>
              ))}
            </div>
            <CementSlurryComparison2D {...animControls} />
          </div>
        )}

        {/* 11.4 LEAD & TAIL SLURRY */}
        {activeNav === 'lead-tail' && <CementSlurryComparison2D {...animControls} />}

        {/* 11.5 EQUIPMENT ENCYCLOPEDIA */}
        {activeNav === 'equipment' && <CementingEquipmentLibrary />}

        {/* 11.6 FLOAT SHOE & COLLAR */}
        {activeNav === 'float-equipment' && <FloatEquipmentDiagram {...animControls} />}

        {/* 11.7 STAGE COLLAR SYSTEM */}
        {activeNav === 'stage-collar' && <StageCollarDiagram {...animControls} />}

        {/* 11.8 LINER CEMENTING SYSTEM */}
        {activeNav === 'liner-cementing' && <LinerCementingDiagram {...animControls} />}

        {/* 11.9 ANNULAR CEMENT PLACEMENT */}
        {activeNav === 'annular-placement' && (
          <CementingWellbore2D
            title="11.9 Annular Cement Placement Visualization"
            selectedCasingId={selectedCasingId}
            onSelectCasing={setSelectedCasingId}
            {...animControls}
          />
        )}

        {/* 11.10 CEMENTING 2D ANIMATION STUDIO */}
        {activeNav === 'animation-studio' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-300" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  11.10 Cementing 2D Animation Studio
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'wellbore' as const, label: 'Full Wellbore Loop' },
                  { id: 'float' as const, label: 'Float Collar & Shoe' },
                  { id: 'stage-collar' as const, label: '9-5/8" Two-Stage DV' },
                  { id: 'liner' as const, label: '7" Liner Hanger' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStudioTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition whitespace-nowrap ${
                      studioTab === tab.id
                        ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </section>

            {studioTab === 'wellbore' && (
              <CementingWellbore2D
                selectedCasingId={selectedCasingId}
                onSelectCasing={setSelectedCasingId}
                {...animControls}
              />
            )}
            {studioTab === 'float' && <FloatEquipmentDiagram {...animControls} />}
            {studioTab === 'stage-collar' && <StageCollarDiagram {...animControls} />}
            {studioTab === 'liner' && <LinerCementingDiagram {...animControls} />}
          </div>
        )}

        {/* 11.11 CEMENTING QUALITY CONCEPTS */}
        {activeNav === 'quality-concepts' && <CementingQualityExplorer />}

        {/* 11.12 SOURCE NOTES, LIMITATIONS & REFERENCE VIEWER */}
        {activeNav === 'source-notes' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-300" />
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  11.12 Source Information, Engineering Limitations &amp; Reference Plates
                </h2>
                <M11TagBadge category="SOURCE" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Source Document:{' '}
                <span className="font-mono-tech text-slate-100">
                  {MODULE11_META.sourceDocumentName}
                </span>{' '}
                · {MODULE11_META.sourceSectionLabel}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MODULE11_META.manualVerificationItems.map((item) => (
                <article
                  key={item.item}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-white">{item.item}</h3>
                    <M11TagBadge category={item.status} compact />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                </article>
              ))}
            </div>

            {/* Dedicated Reference Plates Viewer */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    Attached Technical Reference Plates (Separate from BUCS-151H PDF)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Click any reference diagram to enlarge. All animated primary visualizations above are original interactive SVG engineering schematics.
                  </p>
                </div>
                <span className="text-[10.5px] font-mono-tech text-amber-300">
                  4 Reference Plates
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {M11_REFERENCE_PLATES.map((plate) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setLightboxPlate(plate)}
                    className="bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-2.5 text-left space-y-2 transition cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
                      <img
                        src={plate.src}
                        alt={plate.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="text-[9.5px] font-mono-tech text-cyan-300">{plate.category}</div>
                      <div className="text-xs font-bold text-white mt-0.5 leading-snug">{plate.title}</div>
                      <div className="text-[10px] text-slate-400 mt-1 line-clamp-2">{plate.attribution}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {renderValidationPanel()}

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Module 11 Local Educational Review</div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm after reviewing Table 11-1, all 4 casing strings, equipment cutaways, and animated 2D schematics.'}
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
                  <span>MODULE 11 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule10}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 10</span>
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
              <span>MODULE 11 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToModule12}
            disabled={!onGoToModule12}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <span>Next: Module 12</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>

      {/* Lightbox Modal for Enlarged Reference Plate */}
      {lightboxPlate && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxPlate(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono-tech text-cyan-300">{lightboxPlate.category}</div>
                <h4 className="text-base font-extrabold text-white">{lightboxPlate.title}</h4>
              </div>
              <button
                type="button"
                aria-label="Close reference diagram"
                onClick={() => setLightboxPlate(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-xl bg-white/95 p-2 flex items-center justify-center">
              <img
                src={lightboxPlate.src}
                alt={lightboxPlate.title}
                referrerPolicy="no-referrer"
                className="max-h-[66vh] w-auto object-contain"
              />
            </div>
            <div className="text-xs text-slate-300 space-y-1">
              <p>{lightboxPlate.description}</p>
              <p className="text-[11px] text-amber-300">{lightboxPlate.attribution}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
