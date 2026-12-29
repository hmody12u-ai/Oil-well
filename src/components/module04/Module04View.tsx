import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FastForward,
  FileBarChart2,
  Gauge,
  GitCompareArrows,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  ALL_ORIGINAL_FRICTION_CHARTS,
  FRICTION_SECTION_LIST,
  FRICTION_SECTIONS,
  MODULE04_META,
} from '../../data/bucs151hModule04Data';
import { runModule04DataValidation } from '../../data/bucs151hModule04Validation';
import {
  computeWhatIfFriction,
  getBaselineInputsForSection,
} from '../../engine/frictionWhatIfEngine';
import type { ReviewRecord } from '../../types/module01';
import type {
  FrictionSectionId,
  ManualWhatIfInputs,
  Module04AnimState,
  Module04NavId,
  OperationKey,
} from '../../types/module04';
import { FrictionComparisonCenter } from './FrictionComparisonCenter';
import { FrictionEducationPanel } from './FrictionEducationPanel';
import { FrictionSectionDashboard } from './FrictionSectionDashboard';
import { FrictionTagBadge } from './FrictionTagBadge';
import { FrictionWhatIfLab } from './FrictionWhatIfLab';
import { OriginalLandmarkChartPanel } from './OriginalLandmarkChartPanel';
import { WellboreMechanicalSchematic } from './WellboreMechanicalSchematic';

interface Module04ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule03: () => void;
  onGoToModule05?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: Module04NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview Dashboard', icon: Layers },
  { id: 'whatif-lab', label: 'Manual What-If Lab', icon: SlidersHorizontal },
  { id: 'schematic', label: '2D Interactive Schematic', icon: Activity },
  { id: 'sec-8-5', label: '8½-Inch Hole', icon: Gauge },
  { id: 'sec-7-0', label: '7-Inch Casing', icon: Gauge },
  { id: 'sec-6-0', label: '6-Inch Hole', icon: Gauge },
  { id: 'comparison', label: 'Comparison Center', icon: GitCompareArrows },
  { id: 'original-charts', label: 'Original Charts', icon: FileBarChart2 },
  { id: 'education', label: 'Education & Review', icon: BookOpen },
];

const SPEEDS = [0.5, 1, 2, 4];

export function Module04View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule03,
  onGoToModule05,
  mobileNavOpen,
  onCloseMobileNav,
}: Module04ViewProps) {
  const [activeNav, setActiveNav] = useState<Module04NavId>('overview');
  const [schematicSection, setSchematicSection] = useState<FrictionSectionId | 'all'>('all');
  const [schematicOp, setSchematicOp] = useState<OperationKey>('pooh');
  const [lockedM5Notice, setLockedM5Notice] = useState(false);

  // Shared live manual What-If inputs (reacts across Lab + 2D Schematic!)
  const [manualInputs, setManualInputs] = useState<ManualWhatIfInputs>(() =>
    getBaselineInputsForSection('sec-8-5')
  );
  const liveWhatIfSummary = useMemo(
    () => computeWhatIfFriction(manualInputs),
    [manualInputs]
  );

  const handleSelectManualSection = (secId: FrictionSectionId) => {
    setManualInputs(getBaselineInputsForSection(secId));
    setSchematicSection(secId);
    if (!FRICTION_SECTIONS[secId].operations.some((o) => o.key === schematicOp)) {
      setSchematicOp('pooh');
    }
  };

  const [anim, setAnim] = useState<Module04AnimState>({
    running: true,
    speed: 1,
    timeSec: 0,
  });

  const validationResults = useMemo(() => runModule04DataValidation(), []);
  const passedCount = validationResults.filter((r) => r.passed).length;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim.running, anim.speed, reducedMotion]);

  const navigate = (id: Module04NavId) => {
    setActiveNav(id);
    onCloseMobileNav();
    setLockedM5Notice(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
      {/* Left Sidebar Navigation */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
        } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
      >
        <div className="space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Module 04 Sections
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
                    ? 'bg-orange-500/15 text-orange-300 border border-orange-500/45'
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
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Document Values</span>
              <FrictionTagBadge category="SOURCE DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">POOH − RIH Spread</span>
              <FrictionTagBadge category="DERIVED DATA" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">Manual What-If</span>
              <FrictionTagBadge category="SIMULATED ESTIMATE" compact />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-400">2D Motion SVG</span>
              <FrictionTagBadge category="CONCEPTUAL VISUALIZATION" compact />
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

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Global KPI Strip */}
        <section
          aria-label="BUCS-151H Friction Analysis summary specifications"
          className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Total Depth</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-white mt-0.5">
              {MODULE04_META.totalDepthDisplay}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Closure Dist.</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-sky-300 mt-0.5">
              {MODULE04_META.closureDistanceDisplay}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Peak WOH (7&quot;)</span>
              <span className="font-mono-tech text-amber-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-amber-300 mt-0.5">
              1,606.9 <span className="text-[11px] text-slate-400">kN</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Peak Torque (8½&quot;)</span>
              <span className="font-mono-tech text-sky-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-orange-300 mt-0.5">
              12,049.5 <span className="text-[11px] text-slate-400">N.m</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Friction Factors</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-emerald-300 mt-0.5">
              0.25 / 0.30
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Rig Lifting Cap.</span>
              <span className="font-mono-tech text-emerald-400">SOURCE</span>
            </div>
            <div className="text-base font-bold font-mono-tech text-white mt-0.5">
              450 <span className="text-[11px] text-slate-400">T</span>
            </div>
          </div>
        </section>

        {/* Animation Playback Controls Bar */}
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
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/60'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono-tech">
            <span className={reducedMotion ? 'text-slate-400' : anim.running ? 'text-orange-400' : 'text-amber-400'}>
              {reducedMotion ? 'REDUCED MOTION' : anim.running ? 'SCHEMATIC ACTIVE' : 'PAUSED'}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">t = {anim.timeSec.toFixed(1)} s</span>
          </div>
        </section>

        {/* ===================== OVERVIEW DASHBOARD ===================== */}
        {activeNav === 'overview' && (
          <div className="space-y-4">
            {/* Engineering Summary Banner */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white tracking-tight">
                      {MODULE04_META.title} — {MODULE04_META.wellName}
                    </h2>
                    <FrictionTagBadge category="SOURCE DATA" compact />
                  </div>
                  <p className="text-xs text-slate-400">{MODULE04_META.subtitle}</p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono-tech text-orange-300 font-semibold">
                  Modeled in {MODULE04_META.software}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Field / Dome</div>
                  <div className="font-semibold text-white mt-0.5 truncate">{MODULE04_META.field}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Rig</div>
                  <div className="font-semibold text-white mt-0.5 truncate">{MODULE04_META.rig}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Well Type</div>
                  <div className="font-semibold text-white mt-0.5 truncate">{MODULE04_META.wellType}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Total Depth</div>
                  <div className="font-mono-tech font-bold text-white mt-0.5">{MODULE04_META.totalDepthDisplay}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Closure Distance</div>
                  <div className="font-mono-tech font-bold text-sky-300 mt-0.5">{MODULE04_META.closureDistanceDisplay}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-slate-400">Analysis Tool</div>
                  <div className="font-semibold text-orange-300 mt-0.5 truncate">{MODULE04_META.software}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="font-bold text-slate-200">Engineering Basis</div>
                  <p className="text-slate-400">{MODULE04_META.frictionBasis}</p>
                </div>
                <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3 space-y-1">
                  <div className="font-bold text-emerald-300">Qualitative Engineering Assessment</div>
                  <p className="text-slate-300">{MODULE04_META.qualitativeConclusion}</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 italic">{MODULE04_META.nonLiveNotice}</p>

              {/* Quick Interactive Arabic Feature Launchers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1" dir="rtl">
                <button
                  type="button"
                  onClick={() => navigate('schematic')}
                  className="text-right rounded-xl border border-violet-500/40 bg-violet-950/25 hover:bg-violet-950/45 p-3.5 transition cursor-pointer flex items-start gap-3"
                >
                  <Activity className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-white">
                      اضغط على أي جزء داخل رسم الـ 2D للشرح الكامل
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      افتح المخطط التفاعلي واضغط على البرج، التوب درايف، المنحنى (Capstan)، البطانة 7&quot;، الحذاء 4,201 m، أو البت ليشرح لك النظام خطوة بخطوة شنو جاي يصير فيزيائياً!
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('whatif-lab')}
                  className="text-right rounded-xl border border-fuchsia-500/40 bg-fuchsia-950/25 hover:bg-fuchsia-950/45 p-3.5 transition cursor-pointer flex items-start gap-3"
                >
                  <SlidersHorizontal className="w-5 h-5 text-fuchsia-300 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-white">
                      أضف وغيّر المعطيات يدوياً وشاهد الفرق فوراً
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      افتح مختبر «ماذا لو؟» لتعديل معامل الاحتكاك، الطفو، WOB، عزم البت، RPM، والسرعة — وشاهد الحسابات خطوة بخطوة والفرق عن بيانات BUCS-151H الأصلية!
                    </p>
                  </div>
                </button>
              </div>
            </section>

            {/* 7 Required Overview Cards */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {/* Card 1: 8.5" */}
              <button
                type="button"
                onClick={() => navigate('sec-8-5')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-sky-500/35 hover:border-sky-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">8½-Inch Hole</span>
                  <FrictionTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-white">MD 4,203.59 m</div>
                <div className="text-[11px] text-slate-400 space-y-0.5 font-mono-tech">
                  <div>Peak POOH: 1,536.3 kN</div>
                  <div>Peak Rotating: 12,049.5 N.m</div>
                </div>
              </button>

              {/* Card 2: 7" Casing */}
              <button
                type="button"
                onClick={() => navigate('sec-7-0')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-amber-500/35 hover:border-amber-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300">7-Inch Casing</span>
                  <FrictionTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-white">Seat 4,201 m</div>
                <div className="text-[11px] text-slate-400 space-y-0.5 font-mono-tech">
                  <div>POOH: 1,606.9 kN · 6,141.3 N.m</div>
                  <div>RIH: 1,446.2 kN · 5,890.0 N.m</div>
                </div>
              </button>

              {/* Card 3: 6" Hole */}
              <button
                type="button"
                onClick={() => navigate('sec-6-0')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-emerald-500/35 hover:border-emerald-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">6-Inch Hole</span>
                  <FrictionTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="text-xl font-extrabold font-mono-tech text-white">MD 4,563.87 m</div>
                <div className="text-[11px] text-slate-400 space-y-0.5 font-mono-tech">
                  <div>Peak POOH: 1,405.5 kN</div>
                  <div>Peak Rotating: 7,556.8 N.m</div>
                </div>
              </button>

              {/* Card 4: WOH Comparison */}
              <button
                type="button"
                onClick={() => navigate('comparison')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-slate-700 hover:border-sky-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
                    WOH Comparison
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div className="space-y-1 pt-0.5 text-[11px] font-mono-tech">
                  <div className="flex justify-between"><span className="text-sky-300">8½&quot; POOH</span><span className="text-white">1,536.3 kN</span></div>
                  <div className="flex justify-between"><span className="text-amber-300">7&quot; POOH</span><span className="text-white">1,606.9 kN</span></div>
                  <div className="flex justify-between"><span className="text-emerald-300">6&quot; POOH</span><span className="text-white">1,405.5 kN</span></div>
                </div>
              </button>

              {/* Card 5: Torque Comparison */}
              <button
                type="button"
                onClick={() => navigate('comparison')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-slate-700 hover:border-amber-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                    Torque Comparison
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div className="space-y-1 pt-0.5 text-[11px] font-mono-tech">
                  <div className="flex justify-between"><span className="text-sky-300">8½&quot; Rot.</span><span className="text-amber-300">12,049.5 N.m</span></div>
                  <div className="flex justify-between"><span className="text-amber-300">7&quot; Hanger</span><span className="text-amber-300">6,141.3 N.m</span></div>
                  <div className="flex justify-between"><span className="text-emerald-300">6&quot; Rot.</span><span className="text-amber-300">7,556.8 N.m</span></div>
                </div>
              </button>

              {/* Card 6: Friction Factors */}
              <button
                type="button"
                onClick={() => navigate('comparison')}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-400 rounded-2xl p-4 space-y-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Friction Factor Model</span>
                  <FrictionTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="space-y-2 pt-1">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech">
                      <span className="text-slate-300">Casing Hole</span>
                      <span className="text-sky-300 font-bold">0.25</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 mt-1 overflow-hidden">
                      <div className="h-full bg-sky-400 rounded-full" style={{ width: '62.5%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech">
                      <span className="text-slate-300">Open Hole</span>
                      <span className="text-amber-300 font-bold">0.30</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 mt-1 overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: '75%' }} />
                    </div>
                  </div>
                </div>
              </button>

              {/* Card 7: Source Engineering Charts */}
              <button
                type="button"
                onClick={() => navigate('original-charts')}
                className="text-left md:col-span-2 bg-slate-900 hover:bg-slate-800/80 border border-slate-700 hover:border-orange-400 rounded-2xl p-4 space-y-2 transition cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FileBarChart2 className="w-4 h-4 text-orange-400" />
                    Source Engineering Charts — Torque &amp; Tension
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs text-slate-400">
                  {ALL_ORIGINAL_FRICTION_CHARTS.length} original BUCS-151H Landmark Torque &amp; Tension diagrams extracted cleanly (8½-inch &amp; 6-inch sections). Separate 7-inch casing diagram is honestly marked unavailable in source.
                </p>
              </button>
            </section>

            {/* Interactive 2D Wellbore Schematic Preview */}
            <WellboreMechanicalSchematic
              anim={anim}
              reducedMotion={reducedMotion}
              activeSectionId={schematicSection}
              selectedOpKey={schematicOp}
              onSelectSection={(id) => {
                setSchematicSection(id);
                if (!FRICTION_SECTIONS[id].operations.some((o) => o.key === schematicOp)) {
                  setSchematicOp('pooh');
                }
              }}
              onSelectOp={setSchematicOp}
              liveInputs={manualInputs}
              liveSummary={liveWhatIfSummary}
            />

            {/* Automated Data Validation Status Panel */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white">
                    Automated Source-Integrity Validation ({passedCount}/{validationResults.length} Passed)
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
                      <div className="font-semibold text-slate-100 leading-snug">{chk.name}</div>
                      <div className="text-[10.5px] text-slate-400 leading-snug mt-0.5">{chk.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ===================== SECTION DASHBOARDS ===================== */}
        {(activeNav === 'sec-8-5' || activeNav === 'sec-7-0' || activeNav === 'sec-6-0') && (
          <FrictionSectionDashboard
            section={FRICTION_SECTIONS[activeNav]}
            anim={anim}
            reducedMotion={reducedMotion}
            onSelectSection={(id) => navigate(id)}
          />
        )}

        {/* ===================== MANUAL WHAT-IF LAB ===================== */}
        {activeNav === 'whatif-lab' && (
          <FrictionWhatIfLab
            inputs={manualInputs}
            summary={liveWhatIfSummary}
            anim={anim}
            reducedMotion={reducedMotion}
            onChangeInputs={setManualInputs}
            onSelectSection={handleSelectManualSection}
            onResetToBaseline={() => setManualInputs(getBaselineInputsForSection(manualInputs.sectionId))}
          />
        )}

        {/* ===================== COMPARISON CENTER ===================== */}
        {activeNav === 'comparison' && <FrictionComparisonCenter />}

        {/* ===================== ALL ORIGINAL CHARTS ===================== */}
        {activeNav === 'original-charts' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-white">
                  Original BUCS-151H Torque and Tension Analysis Charts
                </h2>
                <FrictionTagBadge category="SOURCE DATA" compact />
              </div>
              <p className="text-xs text-slate-400">
                High-resolution cropped Landmark engineering diagrams from the BUCS-151H drilling program. Click any chart to open the full-width zoom view.
              </p>
            </section>

            {FRICTION_SECTION_LIST.map((sec) => (
              <section
                key={sec.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4"
              >
                <OriginalLandmarkChartPanel
                  sectionTitle={sec.title}
                  charts={sec.originalCharts}
                  missingNote={sec.missingChartNote}
                />
              </section>
            ))}
          </div>
        )}

        {/* ===================== FULL 2D SCHEMATIC ===================== */}
        {activeNav === 'schematic' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 mr-1">Focus Interval:</span>
              {(['all', 'sec-8-5', 'sec-7-0', 'sec-6-0'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSchematicSection(id);
                    if (id !== 'all' && !FRICTION_SECTIONS[id].operations.some((o) => o.key === schematicOp)) {
                      setSchematicOp('pooh');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    schematicSection === id
                      ? 'bg-orange-500/20 text-orange-200 border-orange-400/70'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {id === 'all' ? 'All Sections' : FRICTION_SECTIONS[id].shortLabel}
                </button>
              ))}
            </div>
            <WellboreMechanicalSchematic
              anim={anim}
              reducedMotion={reducedMotion}
              activeSectionId={schematicSection}
              selectedOpKey={schematicOp}
              onSelectSection={setSchematicSection}
              onSelectOp={setSchematicOp}
              liveInputs={manualInputs}
              liveSummary={liveWhatIfSummary}
            />
          </div>
        )}

        {/* ===================== EDUCATION & REVIEW GATE ===================== */}
        {activeNav === 'education' && (
          <div className="space-y-4">
            <FrictionEducationPanel />

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Module 04 Local Educational Review</div>
                <p className="text-xs text-slate-400">
                  {review.reviewed && review.reviewedAtIso
                    ? `Marked reviewed locally on ${new Date(review.reviewedAtIso).toLocaleString()}.`
                    : 'Confirm once you have reviewed the BUCS-151H Friction Analysis data, charts, and comparisons.'}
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
                  <span>MODULE 04 REVIEWED</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footer Navigation & Stop Gate */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule03}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous: Module 03</span>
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
              <span>MODULE 04 REVIEWED</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              Educational review only — not field approval.
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onGoToModule05) {
                onGoToModule05();
              } else {
                setLockedM5Notice(true);
              }
            }}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <span>Next: Module 05</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>

        {lockedM5Notice && (
          <div className="bg-amber-950/70 border border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>
              Module 05 is intentionally locked until Module 04 is reviewed and explicitly approved. Development has stopped after Module 04.
            </span>
            <button
              type="button"
              onClick={() => setLockedM5Notice(false)}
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
