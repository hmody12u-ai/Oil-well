import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  HardHat,
  Info,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  ShieldAlert,
  SlidersHorizontal,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  M14_GLOSSARY,
  M14_SUBSECTIONS,
  MODULE14_META,
} from '../../data/bucs151hModule14Data';
import { runModule14DataValidation } from '../../data/bucs151hModule14Validation';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_DISCREPANCY_NOTES,
  BUCS151H_FORMATIONS,
  BUCS151H_HOLE_SECTIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  interpolateStationByMd,
} from '../../data/bucs151hWellModelData';
import type { ReviewRecord } from '../../types/module01';
import type {
  M14DataStatus,
  M14DepthReference,
  M14FormationLayer,
  M14LayerVisibility,
  M14SectionId,
  M14SelectedEntity,
} from '../../types/module14';
import { CompleteWellCrossSection2D } from './CompleteWellCrossSection2D';
import { GeologicalColumnPanel } from './GeologicalColumnPanel';
import { LithologyPatternsDefs } from './LithologyPatternsDefs';
import { PreSpudScene2D } from './PreSpudScene2D';
import { TrajectoryPanel2D3D } from './TrajectoryPanel2D3D';

interface Module14ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule13: () => void;
  onGoToModule15?: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const SECTION_ICONS: Record<M14SectionId, React.ComponentType<{ className?: string }>> = {
  'pre-spud': HardHat,
  'sec-26': Layers,
  'sec-16': Layers,
  'sec-12-14': Layers,
  'sec-8-12': Compass,
  'sec-6': Compass,
};

const PHASE_MD_BOUNDS: Record<M14SectionId, { start: number; end: number }> = {
  'pre-spud': { start: 0, end: 0 },
  'sec-26': { start: 0, end: 121.0 },
  'sec-16': { start: 121.0, end: 2178.7 },
  'sec-12-14': { start: 2178.7, end: 2826.5 },
  'sec-8-12': { start: 2826.5, end: 4203.59 },
  'sec-6': { start: 4203.59, end: 4563.87 },
};

const DEFAULT_LAYERS: M14LayerVisibility = {
  formations: true,
  lithology: true,
  casings: true,
  cement: true,
  openHole: true,
  drillString: true,
  bha: true,
  trajectory: true,
  reservoir: true,
  depthMeasurements: true,
  formationLabels: true,
};

const LAYER_META: Array<{ key: keyof M14LayerVisibility; label: string }> = [
  { key: 'formations', label: 'Formations' },
  { key: 'lithology', label: 'Lithology Patterns' },
  { key: 'casings', label: 'Casing & Liner' },
  { key: 'cement', label: 'Cement Sheaths' },
  { key: 'openHole', label: '6" Open Hole' },
  { key: 'drillString', label: 'Drill String' },
  { key: 'bha', label: 'Active BHA / Bit' },
  { key: 'trajectory', label: 'Trajectory Line' },
  { key: 'reservoir', label: 'Reservoir Glow' },
  { key: 'depthMeasurements', label: 'Depth Rulers' },
  { key: 'formationLabels', label: 'Labels & Callouts' },
];

const STATUS_BADGE_CLASS: Record<M14DataStatus, string> = {
  Planned: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Predicted: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Calculated: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
  'Actual Field Measurement': 'bg-slate-800 text-slate-300 border-slate-600',
  'Illustrative Only': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  'Source Information': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

const TAG_STYLE: Record<string, string> = {
  SOURCE: 'text-emerald-300',
  PLANNED: 'text-amber-300',
  PREDICTED: 'text-sky-300',
  CALCULATED: 'text-violet-300',
  'EDUCATIONAL CONCEPT': 'text-cyan-300',
  'REQUIRES VERIFICATION': 'text-rose-300',
};

function makeTargetEntity(targetId: 't1' | 't2'): M14SelectedEntity {
  const t = BUCS151H_TARGETS.find((x) => x.id === targetId) ?? BUCS151H_TARGETS[0];
  return {
    id: t.id,
    kind: 'Target',
    title: t.label,
    subtitle: BUCS151H_SURFACE_DATUM.crs,
    status: 'Planned',
    fields: [
      { label: 'Planned MD-RTKB', value: `${t.mdM.toFixed(2)} m`, dataStatus: 'Planned' },
      { label: 'Planned TVD-RTKB', value: `${t.tvdM.toFixed(2)} m`, dataStatus: 'Planned' },
      { label: 'Easting (X)', value: `${t.xM} m`, dataStatus: 'Planned' },
      { label: 'Northing (Y)', value: `${t.yM} m`, dataStatus: 'Planned' },
      { label: 'VSect / N-S / E-W', value: `${t.vsectM} m / ${t.nsM} m / ${t.ewM} m`, dataStatus: 'Planned' },
      { label: 'Inc / Azi', value: `${t.incDeg}° / ${t.aziDeg}°`, dataStatus: 'Planned' },
      { label: 'Actual Survey Coord', value: 'Not Available', dataStatus: 'Actual Field Measurement' },
    ],
    description: `Planned directional target ${t.code} inside Mishrif MB21 grainstone pay zone.`,
    sourceRef: 'BUCS-151H Targets & Trajectory (Tables 3-1 & 4-1)',
  };
}

function makeFormationEntity(fm: M14FormationLayer): M14SelectedEntity {
  return {
    id: fm.id,
    kind: 'Formation',
    title: fm.name,
    subtitle: `${fm.era}${fm.group ? ` · ${fm.group}` : ''}`,
    status: fm.status,
    fields: [
      {
        label: 'Predicted Top (TVD-RTKB)',
        value: fm.id === 'upper-fars' ? 'Blank in source' : fm.topTvdRtkb !== null ? `${fm.topTvdRtkb.toFixed(2)} m` : '—',
        dataStatus: 'Predicted',
      },
      {
        label: 'Predicted Top (MD-RTKB)',
        value: fm.id === 'upper-fars' ? 'Blank in source' : fm.topMdRtkb !== null ? `${fm.topMdRtkb.toFixed(2)} m` : '—',
        dataStatus: 'Predicted',
      },
      { label: 'Lithology (Source)', value: fm.lithology, dataStatus: 'Source Information' },
      {
        label: 'Reservoir Role',
        value: fm.isMainTarget ? 'Primary Horizontal Target (T1→T2)' : fm.isReservoir ? 'Mishrif Reservoir Member' : 'Overburden / Seal',
        dataStatus: 'Predicted',
      },
      { label: 'Actual Measured Top', value: 'Not Available', dataStatus: 'Actual Field Measurement' },
    ],
    description: fm.notes ?? 'Predicted stratigraphic unit from BUCS-151H geological prognosis.',
    sourceRef: 'BUCS-151H Geological Prognosis (Table 3-2)',
  };
}

export function Module14View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule13,
  onGoToModule15,
  mobileNavOpen,
  onCloseMobileNav,
}: Module14ViewProps) {
  const [sectionId, setSectionId] = useState<M14SectionId>('sec-6');
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(!reducedMotion);
  const [speed, setSpeed] = useState(1);
  const [timeSec, setTimeSec] = useState(0);
  const [activeBitMd, setActiveBitMd] = useState<number>(4563.87);

  const [depthRef, setDepthRef] = useState<M14DepthReference>('TVD');
  const [trajMode, setTrajMode] = useState<'vsect' | 'plan' | '3d'>('vsect');
  const [workspaceFocus, setWorkspaceFocus] = useState<'cross-section' | '3d'>('cross-section');
  const [layers, setLayers] = useState<M14LayerVisibility>(DEFAULT_LAYERS);
  const [layersOpen, setLayersOpen] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [lowerTab, setLowerTab] = useState<'procedure' | 'casing' | 'lithology' | 'discrepancies'>('procedure');
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<M14SelectedEntity>(() =>
    makeTargetEntity('t2')
  );

  const active = M14_SUBSECTIONS.find((s) => s.id === sectionId) ?? M14_SUBSECTIONS[0];
  const checks = useMemo(() => runModule14DataValidation(), []);
  const passedCount = checks.filter((c) => c.passed).length;
  const bitStation = useMemo(() => interpolateStationByMd(activeBitMd), [activeBitMd]);
  const uniqueLithologyItems = useMemo(() => {
    const seen = new Set<string>();
    return BUCS151H_FORMATIONS.filter((f) => {
      if (f.isTdMarker || seen.has(f.patternId)) return false;
      seen.add(f.patternId);
      return true;
    });
  }, []);

  useEffect(() => {
    if (reducedMotion) setRunning(false);
  }, [reducedMotion]);

  // Continuous animation clock + smooth bit traversal across full well or active phase
  useEffect(() => {
    if (!running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const bounds = PHASE_MD_BOUNDS[sectionId];
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setTimeSec((t) => t + dt * speed);
      if (sectionId !== 'pre-spud' && bounds.end > bounds.start) {
        setActiveBitMd((md) => {
          const advance = dt * speed * 260;
          const next = md + advance;
          return next > bounds.end ? bounds.start : next;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, reducedMotion, speed, sectionId]);

  const selectSection = (id: M14SectionId) => {
    setSectionId(id);
    setStepIndex(0);
    setActiveBitMd(id === 'pre-spud' ? 0 : PHASE_MD_BOUNDS[id].end);
    if (id === 'pre-spud') setLowerTab('procedure');
    onCloseMobileNav();
  };

  const toggleLayer = (key: keyof M14LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTimeSec(0);
    setStepIndex(0);
    setMeasureMode(false);
    setActiveBitMd(sectionId === 'pre-spud' ? 0 : PHASE_MD_BOUNDS[sectionId].end);
  };

  const handleToggleLabels = () => {
    setLayers((prev) => ({ ...prev, formationLabels: !prev.formationLabels }));
  };

  const nineFiveEighths = BUCS151H_CASING_SECTIONS.filter((c) => c.parentCasingId === '9-5-8-in');
  const progressPct = ((stepIndex + 1) / active.steps.length) * 100;

  return (
    <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
      {/* Mobile Drawer Stage Rail */}
      {mobileNavOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 pt-20 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-3 overflow-y-auto lg:hidden">
          <div className="space-y-1.5">
            <div className="px-2 py-1 text-[11px] font-bold text-cyan-300">
              Part 14 — Drilling Phases
            </div>
            {M14_SUBSECTIONS.map((item, idx) => {
              const Icon = SECTION_ICONS[item.id];
              const isSel = sectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`w-full px-2.5 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    isSel
                      ? 'bg-cyan-500/20 text-white border border-cyan-400/60'
                      : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-mono-tech flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.shortLabel}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setGlossaryOpen((v) => !v);
                onCloseMobileNav();
              }}
              className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2 text-amber-300 hover:bg-slate-800 cursor-pointer mt-2 border-t border-slate-800 pt-3"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Technical Glossary</span>
            </button>
          </div>
        </aside>
      )}
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Main Workstation Container */}
      <main className="flex-1 min-w-0 p-3 sm:p-4 space-y-3">
        {/* Top Workstation Header & Controls Bar */}
        <header className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                  BUCS-151H Complete Well Engineering Model — Part 14
                </h2>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                  Buzurgan · Pad bs217h · Rig 70DB (BHDC-36)
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Unified surface-to-TD wellbore cross-section · Actual field execution measurements:{' '}
                <span className="text-slate-200 font-semibold">Not Available</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono-tech">
              <button
                type="button"
                onClick={() => setGlossaryOpen((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Glossary</span>
              </button>
              <span
                className={`px-2 py-1.5 rounded-lg border font-bold ${
                  passedCount === checks.length
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/50 border-rose-500/40 text-rose-300'
                }`}
              >
                Audit {passedCount}/{checks.length}
              </span>
            </div>
          </div>

          {/* Interactive Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
            {/* Playback */}
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              disabled={reducedMotion}
              className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{running ? 'Pause' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 border border-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {/* Speed */}
            <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[10.5px] font-mono-tech">
              {[0.5, 1, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1.5 cursor-pointer transition ${
                    speed === sp ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>

            {/* MD / TVD Toggle */}
            <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[10.5px] font-mono-tech ml-1">
              {(['TVD', 'MD'] as const).map((ref) => (
                <button
                  key={ref}
                  type="button"
                  onClick={() => setDepthRef(ref)}
                  className={`px-2.5 py-1.5 cursor-pointer transition ${
                    depthRef === ref ? 'bg-amber-500/25 text-amber-200 font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {ref}
                </button>
              ))}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 ml-auto sm:ml-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0.75}
                max={2.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-20 accent-cyan-400"
                aria-label="Cross-section zoom level"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
                className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="text-[10px] font-mono-tech text-slate-300 hover:text-cyan-300 px-1 cursor-pointer"
                title="Fit entire well"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            </div>

            {/* Focus / 3D / Measure / Labels / Layers */}
            <button
              type="button"
              onClick={() => {
                const next = workspaceFocus === 'cross-section' ? '3d' : 'cross-section';
                setWorkspaceFocus(next);
                if (next === '3d') setTrajMode('3d');
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border cursor-pointer transition ${
                workspaceFocus === '3d'
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>{workspaceFocus === '3d' ? '2D Well View' : '3D Focus'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMeasureMode((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border cursor-pointer transition ${
                measureMode
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Measure</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLabels}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border cursor-pointer transition ${
                layers.formationLabels
                  ? 'bg-slate-800 border-slate-600 text-slate-100'
                  : 'bg-slate-950 border-slate-700 text-slate-400'
              }`}
            >
              {layers.formationLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{layers.formationLabels ? 'Hide Labels' : 'Show Labels'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLayersOpen((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border cursor-pointer transition ${
                layersOpen
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Layers (11)</span>
            </button>
          </div>

          {/* Expandable 11-Layer Visibility Toggle Bar */}
          {layersOpen && (
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
              {LAYER_META.map((item) => {
                const activeLayer = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleLayer(item.key)}
                    className={`px-2 py-1 rounded-md border text-[10.5px] font-semibold transition cursor-pointer ${
                      activeLayer
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {activeLayer ? '● ' : '○ '}
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setLayers(DEFAULT_LAYERS)}
                className="ml-auto text-[10px] font-mono-tech text-slate-400 hover:text-white underline cursor-pointer"
              >
                Show All
              </button>
            </div>
          )}
        </header>

        {/* Educational Safety Notice */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] text-slate-300">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{MODULE14_META.educationalDisclaimer}</span>
        </div>

        {/* PRIMARY WORKSTATION GRID — Mirrors reference petroleum engineering layout */}
        <section className="grid grid-cols-1 xl:grid-cols-[152px_212px_minmax(0,1fr)_316px] gap-3 items-stretch">
          {/* 1. Left Vertical Stage Rail (6 Part 14 Subsections) */}
          <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-2 flex xl:flex-col gap-1.5 overflow-x-auto xl:overflow-visible">
            <div className="hidden xl:block text-[10px] font-mono-tech font-bold text-cyan-300 px-1.5 pb-1 border-b border-slate-800">
              DRILLING PHASES
            </div>
            {M14_SUBSECTIONS.map((item, idx) => {
              const Icon = SECTION_ICONS[item.id];
              const isSelected = sectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`shrink-0 xl:shrink w-auto xl:w-full px-2.5 py-2 rounded-lg border text-left transition cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400/70 text-white shadow-sm shadow-cyan-900/40'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-mono-tech font-bold flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold leading-tight truncate flex items-center gap-1">
                      <Icon className="w-3 h-3 shrink-0 hidden sm:inline" />
                      <span>{item.shortLabel}</span>
                    </div>
                    <div className="text-[9px] font-mono-tech text-slate-400 leading-tight mt-0.5 truncate">
                      {item.plannedTdLabel}
                    </div>
                  </div>
                </button>
              );
            })}
            <div className="hidden xl:block mt-auto pt-2 border-t border-slate-800 px-1 text-[9.5px] text-slate-400 leading-snug">
              <div className="font-semibold text-slate-200">Active Bit (Sim)</div>
              <div className="font-mono-tech text-amber-300 mt-0.5">
                {bitStation.md.toFixed(1)} m MD
              </div>
              <div className="font-mono-tech text-slate-400">
                {bitStation.tvd.toFixed(1)} m TVD · {bitStation.inc.toFixed(1)}°
              </div>
            </div>
          </div>

          {/* 2. Geological Column (20 Predicted Formations + TD) */}
          <GeologicalColumnPanel
            depthRef={depthRef}
            selectedFormationId={selectedEntity.kind === 'Formation' ? selectedEntity.id : null}
            onSelectFormation={(fm) => setSelectedEntity(makeFormationEntity(fm))}
          />

          {/* 3. Center Complete BUCS-151H Well Cross-Section (Surface → Final TD) */}
          <div className="flex flex-col gap-2 min-w-0">
            {workspaceFocus === 'cross-section' ? (
              <CompleteWellCrossSection2D
                activePhaseId={sectionId}
                activeBitMd={activeBitMd}
                depthRef={depthRef}
                layers={layers}
                zoom={zoom}
                pan={pan}
                onPanChange={setPan}
                measureMode={measureMode}
                timeSec={timeSec}
                running={running}
                selectedId={selectedEntity.id}
                onSelectEntity={setSelectedEntity}
              />
            ) : (
              <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3 space-y-2 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white">
                    BUCS-151H Interactive 3D Trajectory Focus (Table 4-3 Survey)
                  </span>
                  <button
                    type="button"
                    onClick={() => setWorkspaceFocus('cross-section')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[10.5px] font-semibold cursor-pointer"
                  >
                    Return to Well Cross-Section
                  </button>
                </div>
                <TrajectoryPanel2D3D
                  activeBitMd={activeBitMd}
                  mode="3d"
                  onModeChange={(m) => {
                    setTrajMode(m);
                    if (m !== '3d') setWorkspaceFocus('cross-section');
                  }}
                  onSelectTarget={(tid) => setSelectedEntity(makeTargetEntity(tid))}
                />
              </div>
            )}

            {/* Quick Phase Highlight & Bit Scrub Bar */}
            <div className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono-tech font-bold text-cyan-300 shrink-0">
                  {active.code} · {active.shortLabel}
                </span>
                <span className="text-slate-400 truncate">
                  {active.holeSize} → {active.casingOrLiner}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-slate-400 font-mono-tech">Scrub MD:</span>
                <input
                  type="range"
                  min={0}
                  max={4563.87}
                  step={10}
                  value={activeBitMd}
                  onChange={(e) => {
                    setRunning(false);
                    setActiveBitMd(Number(e.target.value));
                  }}
                  className="w-28 sm:w-36 accent-amber-400"
                  aria-label="Scrub simulated bit measured depth"
                />
                <span className="font-mono-tech text-amber-300 tabular-nums w-[72px] text-right">
                  {activeBitMd.toFixed(0)} m
                </span>
              </div>
            </div>
          </div>

          {/* 4. Right Engineering Data Column */}
          <div className="flex flex-col gap-3 min-w-0">
            {/* Well Data Panel (100% Verified PDF Values — Zero Fake Gauges) */}
            <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                <span className="text-[11px] font-bold text-white">Well Data</span>
                <span className="text-[9px] font-mono-tech text-amber-300">PLANNED / SOURCE</span>
              </div>
              <div className="p-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10.5px]">
                <div className="text-slate-400">Planned TD (MD)</div>
                <div className="font-mono-tech text-right text-white font-semibold">
                  {BUCS151H_SURFACE_DATUM.plannedTdMdM.toFixed(2)} m
                </div>
                <div className="text-slate-400">Planned TD (TVD)</div>
                <div className="font-mono-tech text-right text-white font-semibold">
                  {BUCS151H_SURFACE_DATUM.plannedTdTvdM.toFixed(2)} m
                </div>
                <div className="text-slate-400">Horizontal Length</div>
                <div className="font-mono-tech text-right text-amber-300 font-semibold">
                  {BUCS151H_SURFACE_DATUM.horizontalLengthSourceM.toFixed(2)} m
                </div>
                <div className="text-slate-400">Kickoff Point (KOP)</div>
                <div className="font-mono-tech text-right text-cyan-300 font-semibold">
                  {BUCS151H_SURFACE_DATUM.kopMdM.toFixed(0)} m MD/TVD
                </div>
                <div className="text-slate-400">Max Inclination</div>
                <div className="font-mono-tech text-right text-white font-semibold">
                  {BUCS151H_SURFACE_DATUM.maxIncDeg.toFixed(2)}°
                </div>
                <div className="text-slate-400">Azimuth (Build→Lat.)</div>
                <div className="font-mono-tech text-right text-white font-semibold">
                  {BUCS151H_SURFACE_DATUM.buildAzimuthDeg}° → {BUCS151H_SURFACE_DATUM.horizontalAzimuthDeg}°
                </div>
                <div className="text-slate-400">Closure / VSect (T2)</div>
                <div className="font-mono-tech text-right text-emerald-300 font-semibold">
                  {BUCS151H_SURFACE_DATUM.totalDisplacementM.toFixed(2)} m
                </div>
                <div className="text-slate-400">RTKB / GL Datum</div>
                <div className="font-mono-tech text-right text-slate-200">
                  {BUCS151H_SURFACE_DATUM.rtkbElevationM} / {BUCS151H_SURFACE_DATUM.glElevationM} m
                </div>
                <div className="text-slate-400">Actual Field TD</div>
                <div className="font-mono-tech text-right text-slate-400">Not Available</div>
              </div>
            </div>

            {/* Trajectory View (VSect / Plan / 3D Orbit) */}
            <TrajectoryPanel2D3D
              activeBitMd={activeBitMd}
              mode={trajMode}
              onModeChange={setTrajMode}
              onSelectTarget={(tid) => setSelectedEntity(makeTargetEntity(tid))}
            />

            {/* Casing Specifications Summary (showing all 4 separate 9-5/8" sections!) */}
            <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                <span className="text-[11px] font-bold text-white">Casing Specifications</span>
                <span className="text-[9px] font-mono-tech text-emerald-300">TABLE 5-3</span>
              </div>
              <div className="p-2.5 space-y-1.5 text-[10px] font-mono-tech">
                <div className="flex justify-between gap-2 text-slate-200">
                  <span className="text-slate-400">20&quot; Surface</span>
                  <span>94 ppf · K55 · BTC</span>
                </div>
                <div className="flex justify-between gap-2 text-slate-200">
                  <span className="text-slate-400">13-3/8&quot; Int.</span>
                  <span>68 ppf · N-80 · BTC</span>
                </div>
                <div className="pt-1 border-t border-slate-800">
                  <div className="text-cyan-300 font-bold mb-1">
                    9-5/8&quot; VAM21 (4 Distinct Sections)
                  </div>
                  <div className="space-y-1 pl-1.5 border-l-2 border-cyan-500/40">
                    {nineFiveEighths.map((sec) => (
                      <div key={sec.id} className="flex justify-between gap-1 text-[9.5px]">
                        <span className="text-slate-400">
                          {sec.topMdM.toFixed(0)}–{sec.bottomMdM.toFixed(sec.bottomMdM % 1 === 0 ? 0 : 1)}m
                        </span>
                        <span className="text-right font-semibold" style={{ color: sec.color }}>
                          {sec.weightPpf} ppf {sec.grade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between gap-2 text-teal-300 pt-1 border-t border-slate-800">
                  <span className="text-slate-400">7&quot; Liner</span>
                  <span>29 ppf · VM95 13CRSS</span>
                </div>
              </div>
            </div>

            {/* Selected Component Technical Inspector */}
            <div className="bg-slate-900 border border-cyan-500/45 rounded-xl overflow-hidden flex-1">
              <div className="px-3 py-2 border-b border-slate-800 bg-cyan-950/35 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-cyan-200 flex items-center gap-1.5 truncate">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{selectedEntity.kind} Inspector</span>
                </span>
                <span
                  className={`text-[9px] font-mono-tech px-1.5 py-0.5 rounded border shrink-0 ${STATUS_BADGE_CLASS[selectedEntity.status]}`}
                >
                  {selectedEntity.status}
                </span>
              </div>
              <div className="p-2.5 space-y-2 text-[10.5px]">
                <div>
                  <div className="font-bold text-white leading-tight">{selectedEntity.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{selectedEntity.subtitle}</div>
                </div>
                <div className="space-y-1 border-t border-slate-800 pt-2">
                  {selectedEntity.fields.map((f) => (
                    <div key={f.label} className="flex items-start justify-between gap-2">
                      <span className="text-slate-400 leading-tight">{f.label}</span>
                      <span className="font-mono-tech text-slate-100 text-right leading-tight">
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed bg-slate-950 border border-slate-800 rounded-lg p-2">
                  {selectedEntity.description}
                </p>
                <div className="text-[9.5px] font-mono-tech text-slate-500">
                  Source: {selectedEntity.sourceRef}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOWER ENGINEERING WORKBENCH TABS */}
        <section className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden">
          <div className="px-3 pt-2.5 border-b border-slate-800 bg-slate-950/60 flex flex-wrap gap-1.5">
            {([
              ['procedure', `${active.code} Procedure & Data`],
              ['casing', 'Hole & Multi-Section Casing Table'],
              ['lithology', `Lithology Legend (${uniqueLithologyItems.length})`],
              ['discrepancies', `Source Discrepancies (${BUCS151H_DISCREPANCY_NOTES.length})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLowerTab(id)}
                className={`px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition cursor-pointer ${
                  lowerTab === id
                    ? 'bg-slate-900 text-cyan-300 border-cyan-400'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4">
            {lowerTab === 'procedure' && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {active.code} {active.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5 max-w-4xl leading-relaxed">
                      {active.summary}
                    </p>
                  </div>
                  <span className="font-mono-tech text-[11px] text-cyan-300">
                    Step {stepIndex + 1} / {active.steps.length}
                  </span>
                </div>

                {active.sourceFlag && (
                  <div className="bg-amber-950/35 border border-amber-500/45 rounded-xl px-3 py-2 flex items-start gap-2 text-xs text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{active.sourceFlag}</span>
                  </div>
                )}

                {/* Progress Steps */}
                <div className="space-y-2">
                  <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${progressPct}%`, backgroundColor: active.accentColor }}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                    {active.steps.map((st, idx) => (
                      <button
                        key={st.title}
                        type="button"
                        onClick={() => setStepIndex(idx)}
                        className={`text-left px-2.5 py-2 rounded-lg border text-[10.5px] transition cursor-pointer ${
                          idx === stepIndex
                            ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                            : idx < stepIndex
                              ? 'bg-emerald-950/30 border-emerald-500/35 text-emerald-200'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="font-mono-tech text-[9.5px] opacity-80">
                          {idx + 1}. {st.category}
                        </div>
                        <div className="font-semibold truncate mt-0.5">{st.title}</div>
                      </button>
                    ))}
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs">
                    <span className="font-bold text-cyan-300">{active.steps[stepIndex].title}:</span>{' '}
                    <span className="text-slate-200">{active.steps[stepIndex].description}</span>
                  </div>
                </div>

                {/* Preserved Interactive Pre-Spud Rig-Site Scene & Checklist when Stage 14.1 is selected */}
                {sectionId === 'pre-spud' && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-cyan-300">
                      Interactive Pre-Spud Rig-Site Preparation Scene &amp; Readiness Checklist
                    </h4>
                    <PreSpudScene2D
                      timeSec={timeSec}
                      stepIndex={stepIndex}
                      showLabels={layers.formationLabels}
                    />
                  </div>
                )}

                {/* Planned vs Actual Data Table + Key Engineering Considerations */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div className="xl:col-span-2 overflow-x-auto">
                    <h4 className="text-xs font-bold text-white mb-2">
                      Section {active.code} — Planned / Design Values vs. Actual Field Measurements
                    </h4>
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10.5px]">
                          <th className="py-2 pr-3">Parameter</th>
                          <th className="py-2 px-3">Planned / Design Value</th>
                          <th className="py-2 px-3">Actual Field Value</th>
                          <th className="py-2 pl-3">Classification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {active.dataFields.map((df) => (
                          <tr key={df.label} className="hover:bg-slate-950/60">
                            <td className="py-2 pr-3 font-semibold text-white">{df.label}</td>
                            <td className="py-2 px-3 font-mono-tech text-amber-200">{df.plannedValue}</td>
                            <td className="py-2 px-3 font-mono-tech text-slate-500">{df.actualValue}</td>
                            <td className={`py-2 pl-3 font-mono-tech text-[10px] font-bold ${TAG_STYLE[df.tag] ?? 'text-slate-300'}`}>
                              {df.tag}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white">Key Engineering Considerations</h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {active.riskHighlights.map((r) => (
                        <li key={r} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 leading-relaxed">
                          {r}
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 space-y-1.5">
                      <h5 className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Section Equipment</span>
                      </h5>
                      {active.equipmentHighlights.map((eq) => (
                        <div key={eq.name} className="text-[11px] bg-slate-950/60 border border-slate-800/80 rounded-lg px-2.5 py-1.5">
                          <span className="font-semibold text-cyan-200">{eq.name}:</span>{' '}
                          <span className="text-slate-400">{eq.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {lowerTab === 'casing' && (
              <div className="space-y-5">
                {/* Hole Sections Architecture */}
                <div className="overflow-x-auto">
                  <h4 className="text-xs font-bold text-white mb-2">
                    BUCS-151H Complete Hole Section &amp; Annular Architecture (Planned)
                  </h4>
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10px]">
                        <th className="py-2 pr-3">Hole Section</th>
                        <th className="py-2 px-2">Interval (MD)</th>
                        <th className="py-2 px-2">End TVD</th>
                        <th className="py-2 px-2">Casing / Liner</th>
                        <th className="py-2 px-2">Radial Clearance</th>
                        <th className="py-2 pl-2">Cemented / Open-Hole Interval</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {BUCS151H_HOLE_SECTIONS.map((h) => (
                        <tr key={h.id} className="hover:bg-slate-950/60">
                          <td className="py-2 pr-3 font-bold text-white">
                            {h.label}{' '}
                            <span className="text-[9.5px] font-mono-tech text-slate-400">({h.holeDiameterMm} mm)</span>
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-amber-200">
                            {h.plannedStartMdM.toFixed(1)}–{h.plannedEndMdM.toFixed(2)} m
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-slate-300">
                            {h.plannedEndTvdM.toFixed(1)} m
                          </td>
                          <td className="py-2 px-2 text-slate-200">{h.casingOrLiner}</td>
                          <td className="py-2 px-2 font-mono-tech text-violet-300">{h.radialClearanceText}</td>
                          <td className="py-2 pl-2 text-slate-300">
                            <div>{h.cementedIntervalText}</div>
                            <div className="text-[10px] text-slate-400">{h.openHoleIntervalText}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Multi-Section Casing Table (4 separate 9-5/8" rows!) */}
                <div className="overflow-x-auto">
                  <h4 className="text-xs font-bold text-white mb-2">
                    Multi-Section Casing &amp; Liner Engineering Specification (Table 5-3 Verified)
                  </h4>
                  <table className="w-full text-left border-collapse text-[10.5px]">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[9.5px]">
                        <th className="py-2 pr-2">Section</th>
                        <th className="py-2 px-2">Depth (MD)</th>
                        <th className="py-2 px-2">Weight / Grade / Conn.</th>
                        <th className="py-2 px-2">ID / Drift (mm)</th>
                        <th className="py-2 px-2">TOC</th>
                        <th className="py-2 px-2">Collapse / Burst / Yield</th>
                        <th className="py-2 pl-2">Make-up Torque (N·m)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {BUCS151H_CASING_SECTIONS.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-950/60">
                          <td className="py-2 pr-2 font-semibold" style={{ color: c.color }}>
                            {c.sectionLabel}
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-slate-200 whitespace-nowrap">
                            {c.topMdM.toFixed(0)}–{c.bottomMdM.toFixed(1)} m ({c.lengthM.toFixed(1)} m)
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-white whitespace-nowrap">
                            {c.weightPpf} ppf · {c.grade} · {c.connection}
                          </td>
                          <td className="py-2 px-2 font-mono-tech text-slate-300 whitespace-nowrap">
                            {c.idMm} / {c.driftMm ?? '—'} mm
                          </td>
                          <td className="py-2 px-2 text-slate-300">{c.tocLabel}</td>
                          <td className="py-2 px-2 font-mono-tech text-emerald-300 whitespace-nowrap">
                            {c.collapseMpa} / {c.burstMpa} MPa · {c.yieldKn} kN
                          </td>
                          <td className="py-2 pl-2 font-mono-tech text-slate-400 whitespace-nowrap">
                            {c.torqueOptNm ? `${c.torqueMinNm} / ${c.torqueOptNm} / ${c.torqueMaxNm}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {lowerTab === 'lithology' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Distinct geological SVG hatch patterns mapped directly to source lithology descriptions from the BUCS-151H geological prognosis (predicted tops — not measured actuals).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {uniqueLithologyItems.map((fm) => (
                    <button
                      key={fm.id}
                      type="button"
                      onClick={() => setSelectedEntity(makeFormationEntity(fm))}
                      className="bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-lg p-2.5 flex items-center gap-3 text-left transition cursor-pointer"
                    >
                      <svg viewBox="0 0 44 30" className="w-11 h-[30px] rounded border border-slate-600 shrink-0" aria-hidden="true">
                        <LithologyPatternsDefs idPrefix={`leg-${fm.id}`} />
                        <rect width="44" height="30" fill={`url(#leg-${fm.id}-pat-${fm.patternId})`} />
                      </svg>
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{fm.name}</div>
                        <div className="text-[10.5px] text-slate-400 leading-snug">{fm.lithology}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lowerTab === 'discrepancies' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {BUCS151H_DISCREPANCY_NOTES.map((note) => (
                  <div
                    key={note.id}
                    className="bg-amber-950/25 border border-amber-500/40 rounded-xl p-3 space-y-1"
                  >
                    <div className="font-bold text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{note.title}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{note.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Optional Glossary Drawer */}
        {glossaryOpen && (
          <section className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>Technical Drilling Glossary</span>
              </h3>
              <button
                type="button"
                onClick={() => setGlossaryOpen(false)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                aria-label="Close glossary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {M14_GLOSSARY.map((g) => (
                <div key={g.term} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                  <div className="font-bold text-white">{g.term}</div>
                  <p className="text-slate-400 mt-0.5 leading-relaxed">{g.definition}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Automated Validation Matrix */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Part 14 Automated Data Validation Matrix</h3>
            <span className="font-mono-tech text-xs font-bold text-emerald-400">
              {passedCount}/{checks.length} PASSED
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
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
        </section>

        {/* Review & Navigation Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule13}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Module 13</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Part 14 Reviewed (Edu)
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
                <span>Mark Part 14 Reviewed</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onGoToModule15}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <span>Next: Part 15 (Time Plan)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>
    </div>
  );
}
