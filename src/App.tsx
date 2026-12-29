import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Layers,
  MapPin,
  Menu,
  Ruler,
  Table2,
  X,
} from 'lucide-react';
import { ElevationDiagram } from './components/ElevationDiagram';
import { LiveTelemetryPanel } from './components/LiveTelemetryPanel';
import { LocationPanel } from './components/LocationPanel';
import { SimulationControlsBar } from './components/SimulationControlsBar';
import { SourceReviewPanel } from './components/SourceReviewPanel';
import { SurfaceRigCanvas } from './components/SurfaceRigCanvas';
import { TargetsDashboard } from './components/TargetsDashboard';
import { TraceabilitySection } from './components/TraceabilitySection';
import { WellIdentityPanel } from './components/WellIdentityPanel';
import { WellProfileCanvas } from './components/WellProfileCanvas';
import { Module02View } from './components/module02/Module02View';
import { Module03View } from './components/module03/Module03View';
import { Module04View } from './components/module04/Module04View';
import { Module05View } from './components/module05/Module05View';
import { Module06View } from './components/module06/Module06View';
import { Module07View } from './components/module07/Module07View';
import { Module08View } from './components/module08/Module08View';
import { Module09View } from './components/module09/Module09View';
import { Module10View } from './components/module10/Module10View';
import { Module11View } from './components/module11/Module11View';
import { Module12View } from './components/module12/Module12View';
import { Module13View } from './components/module13/Module13View';
import { Module14View } from './components/module14/Module14View';
import { Module15View } from './components/module15/Module15View';
import { Module16View } from './components/module16/Module16View';
import { Module17View } from './components/module17/Module17View';
import { Module18View } from './components/module18/Module18View';
import { Attachment2View } from './components/attachment2/Attachment2View';
import { Attachment3View } from './components/attachment3/Attachment3View';
import { Attachment4View } from './components/attachment4/Attachment4View';
import { Attachment5View } from './components/attachment5/Attachment5View';
import { Attachment6View } from './components/attachment6/Attachment6View';
import { Attachment7View } from './components/attachment7/Attachment7View';
import { Attachment8View } from './components/attachment8/Attachment8View';
import { ReservoirProductionView } from './components/reservoir-production/ReservoirProductionView';
import { WellLifecycleProvider } from './lib/wellLifecycleContext';
import {
  ELEVATION_VALUES,
  SOURCE_DOCUMENT,
  TOTAL_DEPTH_VALUES,
} from './data/bucs151hData';
import { TelemetrySimulationEngine } from './engine/telemetrySimulation';
import type {
  NavSectionId,
  ReviewRecord,
  ScenarioId,
  SimulationSnapshot,
} from './types/module01';

const REVIEW_STORAGE_KEY = 'bucs151h_module01_review_v1';
const REVIEW_M2_STORAGE_KEY = 'bucs151h_module02_review_v1';
const REVIEW_M3_STORAGE_KEY = 'bucs151h_module03_review_v1';
const REVIEW_M4_STORAGE_KEY = 'bucs151h_module04_review_v1';
const REVIEW_M5_STORAGE_KEY = 'bucs151h_module05_review_v1';
const REVIEW_M6_STORAGE_KEY = 'bucs151h_module06_review_v1';
const REVIEW_M7_STORAGE_KEY = 'bucs151h_module07_review_v1';
const REVIEW_M8_STORAGE_KEY = 'bucs151h_module08_review_v1';
const REVIEW_M9_STORAGE_KEY = 'bucs151h_module09_review_v1';
const REVIEW_M10_STORAGE_KEY = 'bucs151h_module10_review_v1';
const REVIEW_M11_STORAGE_KEY = 'bucs151h_module11_review_v1';
const REVIEW_M12_STORAGE_KEY = 'bucs151h_module12_review_v1';
const REVIEW_M13_STORAGE_KEY = 'bucs151h_module13_review_v1';
const REVIEW_M14_STORAGE_KEY = 'bucs151h_module14_review_v1';
const REVIEW_M15_STORAGE_KEY = 'bucs151h_module15_review_v1';
const REVIEW_M16_STORAGE_KEY = 'bucs151h_module16_review_v1';
const REVIEW_M17_STORAGE_KEY = 'bucs151h_module17_review_v1';
const REVIEW_M18_STORAGE_KEY = 'bucs151h_module18_review_v1';
const REVIEW_ATT2_STORAGE_KEY = 'bucs151h_attachment2_review_v1';
const REVIEW_ATT3_STORAGE_KEY = 'bucs151h_attachment3_review_v1';
const REVIEW_ATT4_STORAGE_KEY = 'bucs151h_attachment4_review_v1';
const REVIEW_ATT5_STORAGE_KEY = 'bucs151h_attachment5_review_v1';
const REVIEW_ATT6_STORAGE_KEY = 'bucs151h_attachment6_review_v1';
const REVIEW_ATT7_STORAGE_KEY = 'bucs151h_attachment7_review_v1';
const REVIEW_ATT8_STORAGE_KEY = 'bucs151h_attachment8_review_v1';

type ActiveModule = 'reservoir-production' | 'module01' | 'module02' | 'module03' | 'module04' | 'module05' | 'module06' | 'module07' | 'module08' | 'module09' | 'module10' | 'module11' | 'module12' | 'module13' | 'module14' | 'module15' | 'module16' | 'module17' | 'module18' | 'attachment2' | 'attachment3' | 'attachment4' | 'attachment5' | 'attachment6' | 'attachment7' | 'attachment8';

interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview & Animated Rig', icon: Layers },
  { id: 'identity', label: 'Well Identity', icon: Compass },
  { id: 'location', label: 'Location & Coordinates', icon: MapPin },
  { id: 'elevation', label: 'Elevation & Glossary', icon: Ruler },
  { id: 'targets', label: 'Targets & Total Depth', icon: Compass },
  { id: 'telemetry', label: 'Live Telemetry & Charts', icon: Activity },
  { id: 'traceability', label: 'Data Traceability', icon: Table2 },
  { id: 'source', label: 'Source & Review', icon: FileCheck2 },
];

function loadReviewRecordByKey(storageKey: string): ReviewRecord {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { reviewed: false, reviewedAtIso: null };
    const parsed = JSON.parse(raw) as ReviewRecord;
    return {
      reviewed: Boolean(parsed.reviewed),
      reviewedAtIso: typeof parsed.reviewedAtIso === 'string' ? parsed.reviewedAtIso : null,
    };
  } catch {
    return { reviewed: false, reviewedAtIso: null };
  }
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('reservoir-production');
  const [att6FishingCat, setAtt6FishingCat] = useState<string | undefined>(undefined);
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [review, setReview] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_STORAGE_KEY));
  const [reviewM2, setReviewM2] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M2_STORAGE_KEY));
  const [reviewM3, setReviewM3] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M3_STORAGE_KEY));
  const [reviewM4, setReviewM4] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M4_STORAGE_KEY));
  const [reviewM5, setReviewM5] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M5_STORAGE_KEY));
  const [reviewM6, setReviewM6] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M6_STORAGE_KEY));
  const [reviewM7, setReviewM7] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M7_STORAGE_KEY));
  const [reviewM8, setReviewM8] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M8_STORAGE_KEY));
  const [reviewM9, setReviewM9] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M9_STORAGE_KEY));
  const [reviewM10, setReviewM10] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M10_STORAGE_KEY));
  const [reviewM11, setReviewM11] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M11_STORAGE_KEY));
  const [reviewM12, setReviewM12] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M12_STORAGE_KEY));
  const [reviewM13, setReviewM13] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M13_STORAGE_KEY));
  const [reviewM14, setReviewM14] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M14_STORAGE_KEY));
  const [reviewM15, setReviewM15] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M15_STORAGE_KEY));
  const [reviewM16, setReviewM16] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M16_STORAGE_KEY));
  const [reviewM17, setReviewM17] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M17_STORAGE_KEY));
  const [reviewM18, setReviewM18] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_M18_STORAGE_KEY));
  const [reviewAtt2, setReviewAtt2] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT2_STORAGE_KEY));
  const [reviewAtt3, setReviewAtt3] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT3_STORAGE_KEY));
  const [reviewAtt4, setReviewAtt4] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT4_STORAGE_KEY));
  const [reviewAtt5, setReviewAtt5] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT5_STORAGE_KEY));
  const [reviewAtt6, setReviewAtt6] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT6_STORAGE_KEY));
  const [reviewAtt7, setReviewAtt7] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT7_STORAGE_KEY));
  const [reviewAtt8, setReviewAtt8] = useState<ReviewRecord>(() => loadReviewRecordByKey(REVIEW_ATT8_STORAGE_KEY));
  const [lockedNotice, setLockedNotice] = useState(false);

  const engineRef = useRef<TelemetrySimulationEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new TelemetrySimulationEngine();
  }

  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    engineRef.current!.getSnapshot()
  );
  const snapshotRef = useRef<SimulationSnapshot>(snapshot);
  snapshotRef.current = snapshot;

  // Respect prefers-reduced-motion accessibility preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Main RequestAnimationFrame loop driving the controlled simulation model
  useEffect(() => {
    let rafId = 0;
    let lastTs = 0;
    let lastUiCommit = 0;
    let isHidden = document.hidden;

    const onVisibility = () => {
      isHidden = document.hidden;
      lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const engine = engineRef.current!;
      if (!isHidden && engine.status === 'running') {
        engine.update(dt);
        if (ts - lastUiCommit >= 140) {
          lastUiCommit = ts;
          const next = engine.getSnapshot();
          snapshotRef.current = next;
          setSnapshot(next);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const syncNow = useCallback(() => {
    const next = engineRef.current!.getSnapshot();
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current!.start();
    syncNow();
  }, [syncNow]);

  const handlePause = useCallback(() => {
    engineRef.current!.pause();
    syncNow();
  }, [syncNow]);

  const handleResume = useCallback(() => {
    engineRef.current!.resume();
    syncNow();
  }, [syncNow]);

  const handleReset = useCallback(() => {
    engineRef.current!.reset();
    syncNow();
  }, [syncNow]);

  const handleSpeedChange = useCallback(
    (spd: number) => {
      engineRef.current!.setSpeed(spd);
      syncNow();
    },
    [syncNow]
  );

  const handleScenarioChange = useCallback(
    (id: ScenarioId) => {
      engineRef.current!.setScenario(id);
      syncNow();
    },
    [syncNow]
  );

  const persistReview = useCallback(
    (
      _moduleId: ActiveModule,
      storageKey: string,
      setter: React.Dispatch<React.SetStateAction<ReviewRecord>>,
      reviewed: boolean
    ) => {
      const next: ReviewRecord = reviewed
        ? { reviewed: true, reviewedAtIso: new Date().toISOString() }
        : { reviewed: false, reviewedAtIso: null };
      setter(next);
      try {
        if (reviewed) {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } else {
          window.localStorage.removeItem(storageKey);
        }
      } catch {
        // Safe fallback when browser storage is restricted
      }
    },
    []
  );

  const handleMarkReviewed = useCallback(
    () => persistReview('module01', REVIEW_STORAGE_KEY, setReview, true),
    [persistReview]
  );
  const handleClearReview = useCallback(
    () => persistReview('module01', REVIEW_STORAGE_KEY, setReview, false),
    [persistReview]
  );
  const handleMarkReviewedM2 = useCallback(
    () => persistReview('module02', REVIEW_M2_STORAGE_KEY, setReviewM2, true),
    [persistReview]
  );
  const handleClearReviewM2 = useCallback(
    () => persistReview('module02', REVIEW_M2_STORAGE_KEY, setReviewM2, false),
    [persistReview]
  );
  const handleMarkReviewedM3 = useCallback(
    () => persistReview('module03', REVIEW_M3_STORAGE_KEY, setReviewM3, true),
    [persistReview]
  );
  const handleClearReviewM3 = useCallback(
    () => persistReview('module03', REVIEW_M3_STORAGE_KEY, setReviewM3, false),
    [persistReview]
  );
  const handleMarkReviewedM4 = useCallback(
    () => persistReview('module04', REVIEW_M4_STORAGE_KEY, setReviewM4, true),
    [persistReview]
  );
  const handleClearReviewM4 = useCallback(
    () => persistReview('module04', REVIEW_M4_STORAGE_KEY, setReviewM4, false),
    [persistReview]
  );
  const handleMarkReviewedM5 = useCallback(
    () => persistReview('module05', REVIEW_M5_STORAGE_KEY, setReviewM5, true),
    [persistReview]
  );
  const handleClearReviewM5 = useCallback(
    () => persistReview('module05', REVIEW_M5_STORAGE_KEY, setReviewM5, false),
    [persistReview]
  );
  const handleMarkReviewedM6 = useCallback(
    () => persistReview('module06', REVIEW_M6_STORAGE_KEY, setReviewM6, true),
    [persistReview]
  );
  const handleClearReviewM6 = useCallback(
    () => persistReview('module06', REVIEW_M6_STORAGE_KEY, setReviewM6, false),
    [persistReview]
  );
  const handleMarkReviewedM7 = useCallback(
    () => persistReview('module07', REVIEW_M7_STORAGE_KEY, setReviewM7, true),
    [persistReview]
  );
  const handleClearReviewM7 = useCallback(
    () => persistReview('module07', REVIEW_M7_STORAGE_KEY, setReviewM7, false),
    [persistReview]
  );
  const handleMarkReviewedM8 = useCallback(
    () => persistReview('module08', REVIEW_M8_STORAGE_KEY, setReviewM8, true),
    [persistReview]
  );
  const handleClearReviewM8 = useCallback(
    () => persistReview('module08', REVIEW_M8_STORAGE_KEY, setReviewM8, false),
    [persistReview]
  );
  const handleMarkReviewedM9 = useCallback(
    () => persistReview('module09', REVIEW_M9_STORAGE_KEY, setReviewM9, true),
    [persistReview]
  );
  const handleClearReviewM9 = useCallback(
    () => persistReview('module09', REVIEW_M9_STORAGE_KEY, setReviewM9, false),
    [persistReview]
  );
  const handleMarkReviewedM10 = useCallback(
    () => persistReview('module10', REVIEW_M10_STORAGE_KEY, setReviewM10, true),
    [persistReview]
  );
  const handleClearReviewM10 = useCallback(
    () => persistReview('module10', REVIEW_M10_STORAGE_KEY, setReviewM10, false),
    [persistReview]
  );
  const handleMarkReviewedM11 = useCallback(
    () => persistReview('module11', REVIEW_M11_STORAGE_KEY, setReviewM11, true),
    [persistReview]
  );
  const handleClearReviewM11 = useCallback(
    () => persistReview('module11', REVIEW_M11_STORAGE_KEY, setReviewM11, false),
    [persistReview]
  );
  const handleMarkReviewedM12 = useCallback(
    () => persistReview('module12', REVIEW_M12_STORAGE_KEY, setReviewM12, true),
    [persistReview]
  );
  const handleClearReviewM12 = useCallback(
    () => persistReview('module12', REVIEW_M12_STORAGE_KEY, setReviewM12, false),
    [persistReview]
  );
  const handleMarkReviewedM13 = useCallback(
    () => persistReview('module13', REVIEW_M13_STORAGE_KEY, setReviewM13, true),
    [persistReview]
  );
  const handleClearReviewM13 = useCallback(
    () => persistReview('module13', REVIEW_M13_STORAGE_KEY, setReviewM13, false),
    [persistReview]
  );
  const handleMarkReviewedM14 = useCallback(
    () => persistReview('module14', REVIEW_M14_STORAGE_KEY, setReviewM14, true),
    [persistReview]
  );
  const handleClearReviewM14 = useCallback(
    () => persistReview('module14', REVIEW_M14_STORAGE_KEY, setReviewM14, false),
    [persistReview]
  );
  const handleMarkReviewedM15 = useCallback(
    () => persistReview('module15', REVIEW_M15_STORAGE_KEY, setReviewM15, true),
    [persistReview]
  );
  const handleClearReviewM15 = useCallback(
    () => persistReview('module15', REVIEW_M15_STORAGE_KEY, setReviewM15, false),
    [persistReview]
  );
  const handleMarkReviewedM16 = useCallback(
    () => persistReview('module16', REVIEW_M16_STORAGE_KEY, setReviewM16, true),
    [persistReview]
  );
  const handleClearReviewM16 = useCallback(
    () => persistReview('module16', REVIEW_M16_STORAGE_KEY, setReviewM16, false),
    [persistReview]
  );
  const handleMarkReviewedM17 = useCallback(
    () => persistReview('module17', REVIEW_M17_STORAGE_KEY, setReviewM17, true),
    [persistReview]
  );
  const handleClearReviewM17 = useCallback(
    () => persistReview('module17', REVIEW_M17_STORAGE_KEY, setReviewM17, false),
    [persistReview]
  );
  const handleMarkReviewedM18 = useCallback(
    () => persistReview('module18', REVIEW_M18_STORAGE_KEY, setReviewM18, true),
    [persistReview]
  );
  const handleClearReviewM18 = useCallback(
    () => persistReview('module18', REVIEW_M18_STORAGE_KEY, setReviewM18, false),
    [persistReview]
  );
  const handleMarkReviewedAtt2 = useCallback(
    () => persistReview('attachment2', REVIEW_ATT2_STORAGE_KEY, setReviewAtt2, true),
    [persistReview]
  );
  const handleClearReviewAtt2 = useCallback(
    () => persistReview('attachment2', REVIEW_ATT2_STORAGE_KEY, setReviewAtt2, false),
    [persistReview]
  );
  const handleMarkReviewedAtt3 = useCallback(
    () => persistReview('attachment3', REVIEW_ATT3_STORAGE_KEY, setReviewAtt3, true),
    [persistReview]
  );
  const handleClearReviewAtt3 = useCallback(
    () => persistReview('attachment3', REVIEW_ATT3_STORAGE_KEY, setReviewAtt3, false),
    [persistReview]
  );
  const handleMarkReviewedAtt4 = useCallback(
    () => persistReview('attachment4', REVIEW_ATT4_STORAGE_KEY, setReviewAtt4, true),
    [persistReview]
  );
  const handleClearReviewAtt4 = useCallback(
    () => persistReview('attachment4', REVIEW_ATT4_STORAGE_KEY, setReviewAtt4, false),
    [persistReview]
  );
  const handleMarkReviewedAtt5 = useCallback(
    () => persistReview('attachment5', REVIEW_ATT5_STORAGE_KEY, setReviewAtt5, true),
    [persistReview]
  );
  const handleClearReviewAtt5 = useCallback(
    () => persistReview('attachment5', REVIEW_ATT5_STORAGE_KEY, setReviewAtt5, false),
    [persistReview]
  );
  const handleMarkReviewedAtt6 = useCallback(
    () => persistReview('attachment6', REVIEW_ATT6_STORAGE_KEY, setReviewAtt6, true),
    [persistReview]
  );
  const handleClearReviewAtt6 = useCallback(
    () => persistReview('attachment6', REVIEW_ATT6_STORAGE_KEY, setReviewAtt6, false),
    [persistReview]
  );
  const handleMarkReviewedAtt7 = useCallback(
    () => persistReview('attachment7', REVIEW_ATT7_STORAGE_KEY, setReviewAtt7, true),
    [persistReview]
  );
  const handleClearReviewAtt7 = useCallback(
    () => persistReview('attachment7', REVIEW_ATT7_STORAGE_KEY, setReviewAtt7, false),
    [persistReview]
  );
  const handleMarkReviewedAtt8 = useCallback(
    () => persistReview('attachment8', REVIEW_ATT8_STORAGE_KEY, setReviewAtt8, true),
    [persistReview]
  );
  const handleClearReviewAtt8 = useCallback(
    () => persistReview('attachment8', REVIEW_ATT8_STORAGE_KEY, setReviewAtt8, false),
    [persistReview]
  );

  const switchModule = (mod: ActiveModule) => {
    setActiveModule(mod);
    setMobileNavOpen(false);
    setLockedNotice(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectSection = (id: NavSectionId) => {
    setActiveSection(id);
    setMobileNavOpen(false);
    setLockedNotice(false);
  };

  return (
    <WellLifecycleProvider>
    <div className="min-h-screen flex flex-col bg-[#0b1120] text-slate-200">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight whitespace-nowrap truncate">
                  {activeModule === 'reservoir-production'
                    ? 'BUCS-151H — Reservoir, X-mas Tree & Production Hub'
                    : activeModule === 'module01'
                      ? 'Module 01 — BUCS-151H General Information'
                      : activeModule === 'module02'
                      ? 'Module 02 — BUCS-151H Geology & Reservoir Summary'
                      : activeModule === 'module03'
                        ? 'Module 03 — BUCS-151H Well Geological Program'
                        : activeModule === 'module04'
                          ? 'Module 04 — BUCS-151H Friction Analysis'
                          : activeModule === 'module05'
                            ? 'Module 05 — BUCS-151H Hydraulic Analysis'
                            : activeModule === 'module06'
                              ? 'Module 06 — BUCS-151H Bit Plan'
                              : activeModule === 'module07'
                                ? 'Module 07 — BUCS-151H BHA Plan'
                                : activeModule === 'module08'
                                  ? 'Module 08 — BUCS-151H Drilling Parameters'
                                  : activeModule === 'module09'
                                    ? 'Module 09 — BUCS-151H Hydraulic, Friction & Torque'
                                    : activeModule === 'module10'
                                      ? 'Module 10 — BUCS-151H Drilling Fluid'
                                      : activeModule === 'module11'
                                        ? 'Module 11 — BUCS-151H Cementing Program'
                                        : activeModule === 'module12'
                                          ? 'Module 12 — BUCS-151H Data Acquirement'
                                          : activeModule === 'module13'
                                            ? 'Module 13 — BUCS-151H Wellhead & Pressure Integrity'
                                            : activeModule === 'module14'
                                              ? 'Part 14 — BUCS-151H Drilling Procedure'
                                              : activeModule === 'module15'
                                                ? 'Part 15 — BUCS-151H Drilling Time Plan'
                                                : activeModule === 'module16'
                                                  ? 'Part 16 — HSE | BUCS-151H'
                                                  : activeModule === 'module17'
                                                    ? 'Part 17 — Well Control | BUCS-151H'
                                                    : activeModule === 'module18'
                                                      ? 'Part 18 — Completion & First Oil | BUCS-151H'
                                                      : activeModule === 'attachment2'
                                                        ? 'Attachment II — Drilling Fluid Program | BUCS-151H'
                                                        : activeModule === 'attachment3'
                                                          ? 'Attachment III — Cementing Program | BUCS-151H'
                                                          : activeModule === 'attachment4'
                                                            ? 'Attachment IV — Mud Logging Program | BUCS-151H'
                                                            : activeModule === 'attachment5'
                                                              ? 'Attachment V — Wireline Logging Program | BUCS-151H'
                                                              : activeModule === 'attachment6'
                                                                ? 'Attachment VI — Equipment & Fishing Tools | BUCS-151H'
                                                                : activeModule === 'attachment7'
                                                                  ? 'Attachment VII — Downhole Complexes | BUCS-151H'
                                                                  : 'Attachment VIII — Well Handover & Summary | BUCS-151H'}
                </h1>
              </div>
              <p className="text-xs text-slate-400 truncate">
                Buzurgan Oilfield (South Dome, Iraq) · Pad bs217h · Rig 70DB (BHDC-36) · Educational Simulator Only
              </p>
            </div>
          </div>

          {activeModule !== 'reservoir-production' && (
          <div className="hidden sm:flex items-center gap-3 shrink-0 text-xs font-mono-tech">
            <span
              className={
                (activeModule === 'module01'
                  ? review.reviewed
                  : activeModule === 'module02'
                    ? reviewM2.reviewed
                    : activeModule === 'module03'
                      ? reviewM3.reviewed
                      : activeModule === 'module04'
                        ? reviewM4.reviewed
                        : activeModule === 'module05'
                          ? reviewM5.reviewed
                          : activeModule === 'module06'
                            ? reviewM6.reviewed
                            : activeModule === 'module07'
                              ? reviewM7.reviewed
                              : activeModule === 'module08'
                                ? reviewM8.reviewed
                                : activeModule === 'module09'
                                  ? reviewM9.reviewed
                                  : activeModule === 'module10'
                                    ? reviewM10.reviewed
                                    : activeModule === 'module11'
                                      ? reviewM11.reviewed
                                      : activeModule === 'module12'
                                        ? reviewM12.reviewed
                                        : activeModule === 'module13'
                                          ? reviewM13.reviewed
                                          : activeModule === 'module14'
                                            ? reviewM14.reviewed
                                            : activeModule === 'module15'
                                              ? reviewM15.reviewed
                                              : activeModule === 'module16'
                                                ? reviewM16.reviewed
                                                : activeModule === 'module17'
                                                  ? reviewM17.reviewed
                                                  : activeModule === 'module18'
                                                    ? reviewM18.reviewed
                                                    : activeModule === 'attachment2'
                                                      ? reviewAtt2.reviewed
                                                      : activeModule === 'attachment3'
                                                        ? reviewAtt3.reviewed
                                                        : activeModule === 'attachment4'
                                                          ? reviewAtt4.reviewed
                                                          : activeModule === 'attachment5'
                                                            ? reviewAtt5.reviewed
                                                            : activeModule === 'attachment6'
                                                              ? reviewAtt6.reviewed
                                                              : activeModule === 'attachment7'
                                                                ? reviewAtt7.reviewed
                                                                : reviewAtt8.reviewed)
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }
            >
              {(activeModule === 'module01'
                ? review.reviewed
                : activeModule === 'module02'
                  ? reviewM2.reviewed
                  : activeModule === 'module03'
                    ? reviewM3.reviewed
                    : activeModule === 'module04'
                      ? reviewM4.reviewed
                      : activeModule === 'module05'
                        ? reviewM5.reviewed
                        : activeModule === 'module06'
                          ? reviewM6.reviewed
                          : activeModule === 'module07'
                            ? reviewM7.reviewed
                            : activeModule === 'module08'
                              ? reviewM8.reviewed
                              : activeModule === 'module09'
                                ? reviewM9.reviewed
                                : activeModule === 'module10'
                                  ? reviewM10.reviewed
                                  : activeModule === 'module11'
                                    ? reviewM11.reviewed
                                    : activeModule === 'module12'
                                      ? reviewM12.reviewed
                                      : activeModule === 'module13'
                                        ? reviewM13.reviewed
                                        : activeModule === 'module14'
                                          ? reviewM14.reviewed
                                          : activeModule === 'module15'
                                            ? reviewM15.reviewed
                                            : activeModule === 'module16'
                                              ? reviewM16.reviewed
                                              : activeModule === 'module17'
                                                ? reviewM17.reviewed
                                                : activeModule === 'module18'
                                                  ? reviewM18.reviewed
                                                  : activeModule === 'attachment2'
                                                    ? reviewAtt2.reviewed
                                                    : activeModule === 'attachment3'
                                                      ? reviewAtt3.reviewed
                                                      : activeModule === 'attachment4'
                                                        ? reviewAtt4.reviewed
                                                        : activeModule === 'attachment5'
                                                          ? reviewAtt5.reviewed
                                                          : activeModule === 'attachment6'
                                                            ? reviewAtt6.reviewed
                                                            : activeModule === 'attachment7'
                                                              ? reviewAtt7.reviewed
                                                              : reviewAtt8.reviewed)
                ? 'REVIEWED (EDU)'
                : 'PENDING REVIEW'}
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <button
              type="button"
              onClick={
                activeModule === 'module01'
                  ? handleMarkReviewed
                  : activeModule === 'module02'
                    ? handleMarkReviewedM2
                    : activeModule === 'module03'
                      ? handleMarkReviewedM3
                      : activeModule === 'module04'
                        ? handleMarkReviewedM4
                        : activeModule === 'module05'
                          ? handleMarkReviewedM5
                          : activeModule === 'module06'
                            ? handleMarkReviewedM6
                            : activeModule === 'module07'
                              ? handleMarkReviewedM7
                              : activeModule === 'module08'
                                ? handleMarkReviewedM8
                                : activeModule === 'module09'
                                  ? handleMarkReviewedM9
                                  : activeModule === 'module10'
                                    ? handleMarkReviewedM10
                                    : activeModule === 'module11'
                                      ? handleMarkReviewedM11
                                      : activeModule === 'module12'
                                        ? handleMarkReviewedM12
                                        : activeModule === 'module13'
                                          ? handleMarkReviewedM13
                                          : activeModule === 'module14'
                                            ? handleMarkReviewedM14
                                            : activeModule === 'module15'
                                              ? handleMarkReviewedM15
                                              : activeModule === 'module16'
                                                ? handleMarkReviewedM16
                                                : activeModule === 'module17'
                                                  ? handleMarkReviewedM17
                                                  : activeModule === 'module18'
                                                    ? handleMarkReviewedM18
                                                    : activeModule === 'attachment2'
                                                      ? handleMarkReviewedAtt2
                                                      : activeModule === 'attachment3'
                                                        ? handleMarkReviewedAtt3
                                                        : activeModule === 'attachment4'
                                                          ? handleMarkReviewedAtt4
                                                          : activeModule === 'attachment5'
                                                            ? handleMarkReviewedAtt5
                                                            : activeModule === 'attachment6'
                                                              ? handleMarkReviewedAtt6
                                                              : activeModule === 'attachment7'
                                                                ? handleMarkReviewedAtt7
                                                                : handleMarkReviewedAtt8
              }
              className={`px-3.5 py-2 rounded-lg font-sans font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                (activeModule === 'module01'
                  ? review.reviewed
                  : activeModule === 'module02'
                    ? reviewM2.reviewed
                    : activeModule === 'module03'
                      ? reviewM3.reviewed
                      : activeModule === 'module04'
                        ? reviewM4.reviewed
                        : activeModule === 'module05'
                          ? reviewM5.reviewed
                          : activeModule === 'module06'
                            ? reviewM6.reviewed
                            : activeModule === 'module07'
                              ? reviewM7.reviewed
                              : activeModule === 'module08'
                                ? reviewM8.reviewed
                                : activeModule === 'module09'
                                  ? reviewM9.reviewed
                                  : activeModule === 'module10'
                                    ? reviewM10.reviewed
                                    : activeModule === 'module11'
                                      ? reviewM11.reviewed
                                      : activeModule === 'module12'
                                        ? reviewM12.reviewed
                                        : activeModule === 'module13'
                                          ? reviewM13.reviewed
                                          : activeModule === 'module14'
                                            ? reviewM14.reviewed
                                            : activeModule === 'module15'
                                              ? reviewM15.reviewed
                                              : activeModule === 'module16'
                                                ? reviewM16.reviewed
                                                : activeModule === 'module17'
                                                  ? reviewM17.reviewed
                                                  : activeModule === 'module18'
                                                    ? reviewM18.reviewed
                                                    : activeModule === 'attachment2'
                                                      ? reviewAtt2.reviewed
                                                      : activeModule === 'attachment3'
                                                        ? reviewAtt3.reviewed
                                                        : activeModule === 'attachment4'
                                                          ? reviewAtt4.reviewed
                                                          : activeModule === 'attachment5'
                                                            ? reviewAtt5.reviewed
                                                            : activeModule === 'attachment6'
                                                              ? reviewAtt6.reviewed
                                                              : activeModule === 'attachment7'
                                                                ? reviewAtt7.reviewed
                                                                : reviewAtt8.reviewed)
                  ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {activeModule === 'module01'
                  ? 'MODULE 01 REVIEWED'
                  : activeModule === 'module02'
                    ? 'MODULE 02 REVIEWED'
                    : activeModule === 'module03'
                      ? 'MODULE 03 REVIEWED'
                      : activeModule === 'module04'
                        ? 'MODULE 04 REVIEWED'
                        : activeModule === 'module05'
                          ? 'MODULE 05 REVIEWED'
                          : activeModule === 'module06'
                            ? 'MODULE 06 REVIEWED'
                            : activeModule === 'module07'
                              ? 'MODULE 07 REVIEWED'
                              : activeModule === 'module08'
                                ? 'MODULE 08 REVIEWED'
                                : activeModule === 'module09'
                                  ? 'MODULE 09 REVIEWED'
                                  : activeModule === 'module10'
                                    ? 'MODULE 10 REVIEWED'
                                    : activeModule === 'module11'
                                      ? 'MODULE 11 REVIEWED'
                                      : activeModule === 'module12'
                                        ? 'MODULE 12 REVIEWED'
                                        : activeModule === 'module13'
                                          ? 'MODULE 13 REVIEWED'
                                          : activeModule === 'module14'
                                            ? 'PART 14 REVIEWED'
                                            : activeModule === 'module15'
                                              ? 'PART 15 REVIEWED'
                                              : activeModule === 'module16'
                                                ? 'PART 16 REVIEWED'
                                                : activeModule === 'module17'
                                                  ? 'PART 17 REVIEWED'
                                                  : activeModule === 'module18'
                                                    ? 'PART 18 REVIEWED'
                                                    : activeModule === 'attachment2'
                                                      ? 'ATT. II REVIEWED'
                                                      : activeModule === 'attachment3'
                                                        ? 'ATT. III REVIEWED'
                                                        : activeModule === 'attachment4'
                                                          ? 'ATT. IV REVIEWED'
                                                          : activeModule === 'attachment5'
                                                            ? 'ATT. V REVIEWED'
                                                            : activeModule === 'attachment6'
                                                              ? 'ATT. VI REVIEWED'
                                                              : activeModule === 'attachment7'
                                                                ? 'ATT. VII REVIEWED'
                                                                : 'ATT. VIII REVIEWED'}
              </span>
            </button>
          </div>
          )}
        </div>

        {/* Top-Level Module Switcher Bar */}
        <div className="border-t border-slate-800/80 bg-slate-950/70">
          <div className="max-w-[1440px] mx-auto px-4 flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => switchModule('module01')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module01'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 01 · General Info</span>
              {review.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module02')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module02'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 02 · Geology &amp; Reservoir</span>
              {reviewM2.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module03')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module03'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 03 · Geological Program</span>
              {reviewM3.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module04')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module04'
                  ? 'border-orange-400 text-orange-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 04 · Friction Analysis</span>
              {reviewM4.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module05')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module05'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 05 · Hydraulic Analysis</span>
              {reviewM5.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module06')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module06'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 06 · Bit Plan</span>
              {reviewM6.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module07')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module07'
                  ? 'border-indigo-400 text-indigo-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 07 · BHA Plan</span>
              {reviewM7.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module08')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module08'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 08 · Drilling Parameters</span>
              {reviewM8.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module09')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module09'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 09 · Hyd. &amp; Torque</span>
              {reviewM9.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module10')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module10'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 10 · Drilling Fluid</span>
              {reviewM10.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module11')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module11'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 11 · Cementing Program</span>
              {reviewM11.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module12')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module12'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 12 · Data Acquirement</span>
              {reviewM12.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module13')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module13'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 13 · Wellhead &amp; Integrity</span>
              {reviewM13.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module14')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module14'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Module 14 · Drilling Procedure</span>
              {reviewM14.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module15')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module15'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Part 15 · Time Plan (86d)</span>
              {reviewM15.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module16')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module16'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Part 16 · HSE</span>
              {reviewM16.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module17')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module17'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Part 17 · Well Control</span>
              {reviewM17.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('module18')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'module18'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Part 18 · First Oil</span>
              {reviewM18.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment2')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment2'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. II · Fluids</span>
              {reviewAtt2.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment3')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment3'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. III · Cementing</span>
              {reviewAtt3.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment4')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment4'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. IV · Mud Logging</span>
              {reviewAtt4.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment5')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment5'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. V · Wireline</span>
              {reviewAtt5.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setAtt6FishingCat(undefined);
                switchModule('attachment6');
              }}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment6'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. VI · Equipment</span>
              {reviewAtt6.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment7')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment7'
                  ? 'border-rose-400 text-rose-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. VII · Complexes</span>
              {reviewAtt7.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('attachment8')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'attachment8'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Att. VIII · Handover</span>
              {reviewAtt8.reviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => switchModule('reservoir-production')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeModule === 'reservoir-production'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-amber-200/80 hover:text-amber-200'
              }`}
            >
              <span>Reservoir · X-mas Tree · Production</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Module Workspace */}
      {activeModule === 'reservoir-production' ? (
        <ReservoirProductionView
          reducedMotion={reducedMotion}
          onSwitchModule={(id) => switchModule(id as ActiveModule)}
        />
      ) : activeModule === 'attachment8' ? (
        <Attachment8View
          review={reviewAtt8}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt8}
          onClearReview={handleClearReviewAtt8}
          onGoToAttachment7={() => switchModule('attachment7')}
          onSwitchModule={(id) => switchModule(id as ActiveModule)}
        />
      ) : activeModule === 'attachment7' ? (
        <Attachment7View
          review={reviewAtt7}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt7}
          onClearReview={handleClearReviewAtt7}
          onGoToAttachment5={() => switchModule('attachment5')}
          onGoToAttachment6={(cat) => {
            setAtt6FishingCat(cat);
            switchModule('attachment6');
          }}
        />
      ) : activeModule === 'attachment6' ? (
        <Attachment6View
          key={att6FishingCat ?? 'default'}
          review={reviewAtt6}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt6}
          onClearReview={handleClearReviewAtt6}
          onGoToAttachment5={() => switchModule('attachment5')}
          onGoToAttachment7={() => switchModule('attachment7')}
          initialFishingCategory={att6FishingCat}
        />
      ) : activeModule === 'attachment5' ? (
        <Attachment5View
          review={reviewAtt5}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt5}
          onClearReview={handleClearReviewAtt5}
          onGoToAttachment4={() => switchModule('attachment4')}
          onGoToAttachment6={(cat) => {
            setAtt6FishingCat(cat);
            switchModule('attachment6');
          }}
          onGoToAttachment7={() => switchModule('attachment7')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'attachment4' ? (
        <Attachment4View
          review={reviewAtt4}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt4}
          onClearReview={handleClearReviewAtt4}
          onGoToAttachment3={() => switchModule('attachment3')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'attachment3' ? (
        <Attachment3View
          review={reviewAtt3}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt3}
          onClearReview={handleClearReviewAtt3}
          onGoToAttachment2={() => switchModule('attachment2')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'attachment2' ? (
        <Attachment2View
          review={reviewAtt2}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedAtt2}
          onClearReview={handleClearReviewAtt2}
          onGoToModule18={() => switchModule('module18')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module18' ? (
        <Module18View
          review={reviewM18}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM18}
          onClearReview={handleClearReviewM18}
          onGoToModule17={() => switchModule('module17')}
          onJumpToModule={(id) => switchModule(id as ActiveModule)}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module17' ? (
        <Module17View
          review={reviewM17}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM17}
          onClearReview={handleClearReviewM17}
          onGoToModule16={() => switchModule('module16')}
          onGoToModule13={() => switchModule('module13')}
          onGoToModule14={() => switchModule('module14')}
          onGoToModule18={() => switchModule('module18')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module16' ? (
        <Module16View
          review={reviewM16}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM16}
          onClearReview={handleClearReviewM16}
          onGoToModule15={() => switchModule('module15')}
          onGoToModule17={() => switchModule('module17')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module15' ? (
        <Module15View
          review={reviewM15}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM15}
          onClearReview={handleClearReviewM15}
          onGoToModule14={() => switchModule('module14')}
          onGoToModule16={() => switchModule('module16')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module14' ? (
        <Module14View
          review={reviewM14}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM14}
          onClearReview={handleClearReviewM14}
          onGoToModule13={() => switchModule('module13')}
          onGoToModule15={() => switchModule('module15')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module13' ? (
        <Module13View
          review={reviewM13}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM13}
          onClearReview={handleClearReviewM13}
          onGoToModule12={() => switchModule('module12')}
          onGoToModule14={() => switchModule('module14')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module12' ? (
        <Module12View
          review={reviewM12}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM12}
          onClearReview={handleClearReviewM12}
          onGoToModule11={() => switchModule('module11')}
          onGoToModule13={() => switchModule('module13')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module11' ? (
        <Module11View
          review={reviewM11}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM11}
          onClearReview={handleClearReviewM11}
          onGoToModule10={() => switchModule('module10')}
          onGoToModule12={() => switchModule('module12')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module10' ? (
        <Module10View
          review={reviewM10}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM10}
          onClearReview={handleClearReviewM10}
          onGoToModule09={() => switchModule('module09')}
          onGoToModule11={() => switchModule('module11')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module09' ? (
        <Module09View
          review={reviewM9}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM9}
          onClearReview={handleClearReviewM9}
          onGoToModule08={() => switchModule('module08')}
          onGoToModule10={() => switchModule('module10')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module08' ? (
        <Module08View
          review={reviewM8}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM8}
          onClearReview={handleClearReviewM8}
          onGoToModule07={() => switchModule('module07')}
          onGoToModule09={() => switchModule('module09')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module07' ? (
        <Module07View
          review={reviewM7}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM7}
          onClearReview={handleClearReviewM7}
          onGoToModule06={() => switchModule('module06')}
          onGoToModule08={() => switchModule('module08')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module06' ? (
        <Module06View
          review={reviewM6}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM6}
          onClearReview={handleClearReviewM6}
          onGoToModule05={() => switchModule('module05')}
          onGoToModule07={() => switchModule('module07')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module05' ? (
        <Module05View
          review={reviewM5}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM5}
          onClearReview={handleClearReviewM5}
          onGoToModule04={() => switchModule('module04')}
          onGoToModule06={() => switchModule('module06')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module04' ? (
        <Module04View
          review={reviewM4}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM4}
          onClearReview={handleClearReviewM4}
          onGoToModule03={() => switchModule('module03')}
          onGoToModule05={() => switchModule('module05')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module03' ? (
        <Module03View
          review={reviewM3}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM3}
          onClearReview={handleClearReviewM3}
          onGoToModule02={() => switchModule('module02')}
          onGoToModule04={() => switchModule('module04')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : activeModule === 'module02' ? (
        <Module02View
          review={reviewM2}
          reducedMotion={reducedMotion}
          onMarkReviewed={handleMarkReviewedM2}
          onClearReview={handleClearReviewM2}
          onGoToModule01={() => switchModule('module01')}
          onGoToModule03={() => switchModule('module03')}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
      ) : (
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
        {/* Left Navigation Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
          } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
        >
          <div className="space-y-1">
            <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
              Module 01 Sections
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                      : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Source Document Summary */}
          <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1">
            <div className="text-[11px] font-semibold text-slate-300">Source Reference</div>
            <p className="text-[10.5px] font-mono-tech text-slate-400 break-all leading-relaxed">
              {SOURCE_DOCUMENT.fileName}
            </p>
            <div className="text-[10.5px] text-slate-400 space-y-1 pt-1">
              <div className="flex items-center justify-between">
                <span>Data Tags:</span>
                <span className="font-mono-tech text-emerald-400">SOURCE</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Program Targets:</span>
                <span className="font-mono-tech text-amber-400">PLANNED</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Live Demo Loops:</span>
                <span className="font-mono-tech text-sky-400">SIMULATED</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Overlay Backdrop */}
        {mobileNavOpen && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
          />
        )}

        {/* Primary Workspace Content */}
        <main className="flex-1 min-w-0 p-4 space-y-4">
          {/* Quick Source KPI Strip (Always visible) */}
          <section
            aria-label="BUCS-151H key planned specifications"
            className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>Well Name</span>
                <span className="font-mono-tech text-emerald-400">SOURCE</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">BUCS-151H</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>Planned MD</span>
                <span className="font-mono-tech text-amber-400">PLANNED</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                {TOTAL_DEPTH_VALUES.plannedMd.toFixed(2)} <span className="text-[11px] text-slate-400">m</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>Planned TVD</span>
                <span className="font-mono-tech text-amber-400">PLANNED</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                {TOTAL_DEPTH_VALUES.plannedTvd.toFixed(2)} <span className="text-[11px] text-slate-400">m</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>Horiz. Length</span>
                <span className="font-mono-tech text-amber-400">PLANNED</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                {TOTAL_DEPTH_VALUES.plannedHorizontalLength.toFixed(2)} <span className="text-[11px] text-slate-400">m</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>RTKB / GL</span>
                <span className="font-mono-tech text-emerald-400">SOURCE</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                {ELEVATION_VALUES.rtkb} / {ELEVATION_VALUES.gl} <span className="text-[11px] text-slate-400">m</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-1">
                <span>Duration</span>
                <span className="font-mono-tech text-amber-400">PLANNED</span>
              </div>
              <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                {TOTAL_DEPTH_VALUES.plannedDurationDays} <span className="text-[11px] text-slate-400">days</span>
              </div>
            </div>
          </section>

          {/* Persistent Interactive Simulation Controls */}
          <SimulationControlsBar
            snapshot={snapshot}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onReset={handleReset}
            onSpeedChange={handleSpeedChange}
            onScenarioChange={handleScenarioChange}
          />

          {/* Section Views */}
          {activeSection === 'overview' && (
            <div className="space-y-4">
              <SurfaceRigCanvas snapshotRef={snapshotRef} reducedMotion={reducedMotion} />
              <WellProfileCanvas snapshotRef={snapshotRef} reducedMotion={reducedMotion} />
              <LiveTelemetryPanel snapshot={snapshot} />
              <LocationPanel />
              <ElevationDiagram />
              <TargetsDashboard />
            </div>
          )}

          {activeSection === 'identity' && <WellIdentityPanel />}

          {activeSection === 'location' && <LocationPanel />}

          {activeSection === 'elevation' && <ElevationDiagram />}

          {activeSection === 'targets' && (
            <div className="space-y-4">
              <WellProfileCanvas snapshotRef={snapshotRef} reducedMotion={reducedMotion} />
              <TargetsDashboard />
            </div>
          )}

          {activeSection === 'telemetry' && <LiveTelemetryPanel snapshot={snapshot} />}

          {activeSection === 'traceability' && <TraceabilitySection />}

          {activeSection === 'source' && (
            <SourceReviewPanel
              review={review}
              onMarkReviewed={handleMarkReviewed}
              onClearReview={handleClearReview}
            />
          )}

          {/* Previous / Next Module Navigation & Review Footer */}
          <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled
              className="px-3.5 py-2 rounded-lg border border-slate-800 bg-slate-950/60 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Module</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMarkReviewed}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                  review.reviewed
                    ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>MODULE 01 REVIEWED</span>
              </button>
              <span className="text-[11px] text-slate-400 hidden md:inline">
                Educational review only — not field approval.
              </span>
            </div>

            <button
              type="button"
              onClick={() => switchModule('module02')}
              className="px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <span>Next: Module 02</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>

          {lockedNotice && (
            <div className="bg-amber-950/70 border border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
              <span>
                Module 03 is intentionally locked until Module 02 is reviewed and explicitly approved.
              </span>
              <button
                type="button"
                onClick={() => setLockedNotice(false)}
                className="text-amber-300 hover:text-white font-semibold cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </main>
      </div>
      )}
    </div>
    </WellLifecycleProvider>
  );
}
