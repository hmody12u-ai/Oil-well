import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  Download,
  FileText,
  Gauge,
  GraduationCap,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  ATT3_JOB_ORDER,
  ATT3_JOBS,
  ATTACHMENT3_META,
} from '../../data/bucs151hAttachment3Data';
import {
  calculateCementVolumes,
  evaluateCementingState,
  runAttachment3Validation,
  type Att3FaultMode,
} from '../../engine/cementingEngine';
import type {
  Att3JobId,
  Att3JobParams,
  Att3TabId,
} from '../../types/attachment3';
import type { ReviewRecord } from '../../types/module01';
import { CementingSystem2D } from './CementingSystem2D';
import {
  CementingCalculationsLab,
  CementingTrendsPanel,
} from './CementingTrendsAndCalc';
import {
  BondEvaluationAndScenariosPanel,
  EquipmentAndDiagnosticsPanel,
} from './CementingDiagnosticsAndEval';

const STORAGE_KEY = 'bucs151h_attachment3_cement_v1';

interface PersistedAtt3State {
  activeJobId: Att3JobId;
  paramsByJob: Record<Att3JobId, Att3JobParams>;
}

function buildDefaults(): Record<Att3JobId, Att3JobParams> {
  return {
    '20-in': { ...ATT3_JOBS['20-in'].defaultParams },
    '13-3-8-in': { ...ATT3_JOBS['13-3-8-in'].defaultParams },
    '9-5-8-s1': { ...ATT3_JOBS['9-5-8-s1'].defaultParams },
    '9-5-8-s2': { ...ATT3_JOBS['9-5-8-s2'].defaultParams },
    '7-in-liner': { ...ATT3_JOBS['7-in-liner'].defaultParams },
  };
}

function loadAtt3State(): PersistedAtt3State {
  const defaults: PersistedAtt3State = {
    activeJobId: '13-3-8-in',
    paramsByJob: buildDefaults(),
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedAtt3State>;
    const merged = buildDefaults();
    if (parsed.paramsByJob) {
      ATT3_JOB_ORDER.forEach((id) => {
        if (parsed.paramsByJob?.[id]) {
          merged[id] = { ...merged[id], ...parsed.paramsByJob[id] };
        }
      });
    }
    return {
      activeJobId: parsed.activeJobId && parsed.activeJobId in ATT3_JOBS ? parsed.activeJobId : defaults.activeJobId,
      paramsByJob: merged,
    };
  } catch {
    return defaults;
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface Attachment3ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment2: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const TABS: { id: Att3TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'simulator', label: 'Live 2D Simulator', icon: Gauge },
  { id: 'calculations', label: 'Design & Calcs', icon: Calculator },
  { id: 'trends', label: 'Trends & Monitor', icon: Activity },
  { id: 'diagnostics', label: 'Equipment & Faults', icon: Wrench },
  { id: 'bondeval', label: 'Bond Eval & Drills', icon: GraduationCap },
  { id: 'report', label: 'Program Report', icon: FileText },
];

export const Attachment3View: React.FC<Attachment3ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment2,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const [persisted, setPersisted] = useState<PersistedAtt3State>(() => loadAtt3State());
  const [activeTab, setActiveTab] = useState<Att3TabId>('simulator');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMult, setSpeedMult] = useState<number>(8);
  const [faultMode, setFaultMode] = useState<Att3FaultMode>('none');
  const [cumVolM3, setCumVolM3] = useState<number>(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Safe fallback
    }
  }, [persisted]);

  const profile = ATT3_JOBS[persisted.activeJobId];
  const params = persisted.paramsByJob[persisted.activeJobId];

  const vols = useMemo(() => calculateCementVolumes(profile, params), [profile, params]);
  const simState = useMemo(
    () => evaluateCementingState(profile, params, vols, cumVolM3, faultMode),
    [profile, params, vols, cumVolM3, faultMode]
  );

  const validationChecks = useMemo(() => runAttachment3Validation(), []);
  const passedChecks = validationChecks.filter((c) => c.passed).length;

  // Keep cumVolM3 safely bounded if user modifies job volumes
  useEffect(() => {
    setCumVolM3((prev) => Math.min(prev, vols.totalJobPumpVolM3));
  }, [vols.totalJobPumpVolM3]);

  // Real-time RequestAnimationFrame pumping simulation loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtSec = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!document.hidden) {
        const dVol = (params.pumpRateM3Min / 60) * dtSec * speedMult * 20;
        setCumVolM3((prev) => {
          const next = prev + dVol;
          if (next >= vols.totalJobPumpVolM3) {
            setIsPlaying(false);
            return vols.totalJobPumpVolM3;
          }
          return next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, params.pumpRateM3Min, speedMult, vols.totalJobPumpVolM3]);

  const selectJob = (jobId: Att3JobId) => {
    setPersisted((prev) => ({ ...prev, activeJobId: jobId }));
    setIsPlaying(false);
    setCumVolM3(0);
    setFaultMode('none');
  };

  const handleUpdateParam = <K extends keyof Att3JobParams>(key: K, val: number) => {
    setPersisted((prev) => ({
      ...prev,
      paramsByJob: {
        ...prev.paramsByJob,
        [prev.activeJobId]: {
          ...prev.paramsByJob[prev.activeJobId],
          [key]: val,
        },
      },
    }));
  };

  const handleResetParams = () => {
    setPersisted((prev) => ({
      ...prev,
      paramsByJob: {
        ...prev.paramsByJob,
        [prev.activeJobId]: { ...ATT3_JOBS[prev.activeJobId].defaultParams },
      },
    }));
    setCumVolM3(0);
    setIsPlaying(false);
  };

  const exportReport = (format: 'json' | 'md' | 'html') => {
    const baseName = `BUCS-151H_AttachmentIII_${profile.id}`;
    if (format === 'json') {
      downloadFile(
        `${baseName}.json`,
        JSON.stringify(
          {
            title: ATTACHMENT3_META.title,
            well: ATTACHMENT3_META.wellName,
            job: profile.title,
            sourceRef: profile.sourcePageRef,
            disclaimer: ATTACHMENT3_META.educationalNotice,
            parameters: params,
            calculatedVolumes: vols,
            snapshotState: simState,
            faultMode,
            sourceAuditFlags: profile.sourceAuditFlags,
            validationChecks,
          },
          null,
          2
        ),
        'application/json'
      );
      return;
    }

    if (format === 'md') {
      const lines = [
        `# ${ATTACHMENT3_META.title}`,
        `**Well:** ${ATTACHMENT3_META.wellName} | **Job:** ${profile.title}`,
        '',
        `> ${ATTACHMENT3_META.educationalNotice}`,
        '',
        `## Volume & Cement Estimation`,
        `- **Lead Slurry (with excess):** ${vols.leadVolWithExcessM3.toFixed(2)} m³ (${vols.estimatedLeadSacks} sacks)`,
        `- **Tail Slurry (with excess + track):** ${vols.tailVolWithExcessM3.toFixed(2)} m³ (${vols.estimatedTailSacks} sacks)`,
        `- **Total Slurry:** ${vols.totalSlurryWithExcessM3.toFixed(2)} m³`,
        `- **Estimated Dry Class G Cement:** ${vols.estimatedTotalSacks} sacks (${vols.estimatedCementTonnes.toFixed(1)} t)`,
        `- **Displacement Volume:** ${vols.displacementVolM3.toFixed(2)} m³`,
        `- **Estimated Pump Duration:** ${vols.estPumpDurationMin.toFixed(1)} min @ ${params.pumpRateM3Min.toFixed(2)} m³/min`,
        '',
        `## Simulation Snapshot (${simState.phase})`,
        `- **Cumulative Pumped:** ${simState.cumVolM3.toFixed(2)} / ${vols.totalJobPumpVolM3.toFixed(2)} m³`,
        `- **Surface Pump Pressure:** ${simState.surfacePressureMpa.toFixed(2)} MPa (${simState.surfacePressurePsi} psi)`,
        `- **Shoe ECD:** ${simState.shoeEcdGcm3.toFixed(3)} g/cm³`,
        '',
        `## Source Audit Notes`,
        ...profile.sourceAuditFlags.map((f) => `- ${f}`),
      ];
      downloadFile(`${baseName}.md`, lines.join('\n'), 'text/markdown');
      return;
    }

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${baseName}</title></head>
<body style="font-family:sans-serif;max-width:900px;margin:24px auto;color:#0f172a;line-height:1.5;">
<h1>${ATTACHMENT3_META.title}</h1>
<p><strong>Well:</strong> ${ATTACHMENT3_META.wellName} | <strong>Job:</strong> ${profile.title}</p>
<p style="background:#fef3c7;border:1px solid #f59e0b;padding:10px;font-size:12px;">${ATTACHMENT3_META.educationalNotice}</p>
<h2>Calculated Volumes &amp; Cement Quantities</h2>
<ul>
<li>Lead Slurry (with excess): ${vols.leadVolWithExcessM3.toFixed(2)} m³</li>
<li>Tail Slurry (with excess + track): ${vols.tailVolWithExcessM3.toFixed(2)} m³</li>
<li>Displacement Volume: ${vols.displacementVolM3.toFixed(2)} m³</li>
<li>Estimated Dry Cement: ${vols.estimatedTotalSacks} sacks (${vols.estimatedCementTonnes.toFixed(1)} t)</li>
</ul>
<h2>Simulation State Snapshot</h2>
<p>Phase: <strong>${simState.phase}</strong> | Pumped: ${simState.cumVolM3.toFixed(2)} m³ | Surface P: ${simState.surfacePressureMpa.toFixed(2)} MPa | Shoe ECD: ${simState.shoeEcdGcm3.toFixed(3)} g/cm³</p>
</body></html>`;
    downloadFile(`${baseName}.html`, html, 'text/html');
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
            Attachment III · Cementing
          </div>
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  onCloseMobileNav();
                }}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-500/15 text-amber-200 border border-amber-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1 text-[10.5px]">
          <div className="font-semibold text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Engine Integrity</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Validation:</span>
            <span className="font-mono-tech text-emerald-300">
              {passedChecks}/{validationChecks.length} PASS
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Cement Req.:</span>
            <span className="font-mono-tech text-white">
              {vols.estimatedCementTonnes.toFixed(1)} t
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Disp. Vol.:</span>
            <span className="font-mono-tech text-cyan-300">
              {vols.displacementVolM3.toFixed(1)} m³
            </span>
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Top Job Selector & Live Playback Controls */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{ATTACHMENT3_META.title}</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{ATTACHMENT3_META.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ATT3_JOB_ORDER.map((jid) => (
                <button
                  key={jid}
                  type="button"
                  onClick={() => selectJob(jid)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                    persisted.activeJobId === jid
                      ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {ATT3_JOBS[jid].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Real-Time Pumping Controls Bar */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (cumVolM3 >= vols.totalJobPumpVolM3 - 0.1) setCumVolM3(0);
                setIsPlaying((v) => !v);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/45 text-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause Job' : simState.plugBumped ? 'Replay Job' : 'Start Pumping'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCumVolM3(0);
                setFaultMode('none');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <div className="flex items-center gap-1 text-[11px] font-mono-tech">
              {[2, 8, 20].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeedMult(sp)}
                  className={`px-2 py-1 rounded border cursor-pointer ${
                    speedMult === sp
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>

            <label className="flex-1 min-w-[200px] flex items-center gap-2 text-xs">
              <span className="text-[11px] text-slate-400 whitespace-nowrap">Volume Scrubber:</span>
              <input
                type="range"
                min={0}
                max={vols.totalJobPumpVolM3}
                step={0.1}
                value={cumVolM3}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCumVolM3(Number(e.target.value));
                }}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="font-mono-tech text-white text-[11px] w-24 text-right whitespace-nowrap">
                {cumVolM3.toFixed(1)} / {vols.totalJobPumpVolM3.toFixed(1)}
              </span>
            </label>

            <select
              value={faultMode}
              onChange={(e) => setFaultMode(e.target.value as Att3FaultMode)}
              aria-label="Training Fault Injection Mode"
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 cursor-pointer"
            >
              <option value="none">Fault: None (Normal)</option>
              <option value="loss">Fault: Lost Circulation</option>
              <option value="channeling">Fault: Channeling Risk</option>
              <option value="high-friction">Fault: High Ann. Friction</option>
              <option value="flash-set">Fault: Premature Flash Set</option>
            </select>
          </div>
        </section>

        {/* Educational Notice */}
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-950/35 border border-amber-500/35 text-[11.5px] text-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{ATTACHMENT3_META.educationalNotice}</p>
        </div>

        {/* Active Tab Workspace */}
        {activeTab === 'simulator' && (
          <CementingSystem2D
            profile={profile}
            params={params}
            vols={vols}
            state={simState}
            faultMode={faultMode}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        )}

        {activeTab === 'calculations' && (
          <CementingCalculationsLab
            profile={profile}
            params={params}
            vols={vols}
            onUpdateParam={handleUpdateParam}
            onResetParams={handleResetParams}
          />
        )}

        {activeTab === 'trends' && (
          <CementingTrendsPanel
            profile={profile}
            params={params}
            vols={vols}
            state={simState}
            faultMode={faultMode}
            onScrubVol={(v) => {
              setIsPlaying(false);
              setCumVolM3(v);
            }}
          />
        )}

        {activeTab === 'diagnostics' && (
          <EquipmentAndDiagnosticsPanel
            faultMode={faultMode}
            onInjectFault={(m) => {
              setFaultMode(m);
              if (m !== 'none') setActiveTab('simulator');
            }}
          />
        )}

        {activeTab === 'bondeval' && <BondEvaluationAndScenariosPanel />}

        {activeTab === 'report' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Attachment III Cementing Program Report — {profile.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Source parameters, audit flags, calculated volumes, and current simulation snapshot.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => exportReport('json')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> JSON
                </button>
                <button type="button" onClick={() => exportReport('md')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> Markdown
                </button>
                <button type="button" onClick={() => exportReport('html')} className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> HTML
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="font-bold text-white">Source Program Summary ({profile.sourcePageRef})</div>
                <div className="space-y-1 text-slate-300">
                  <div><strong>Casing:</strong> {profile.casingLabel}</div>
                  <div><strong>Cementing Method:</strong> {profile.cementingType}</div>
                  <div><strong>Lead / Tail Density:</strong> {profile.sourceLeadDensNote} / {profile.sourceTailDensNote}</div>
                  <div><strong>Excess Allowance:</strong> {profile.sourceExcessNote}</div>
                  <div><strong>Thickening Time:</strong> {profile.sourceThickeningMin}</div>
                  <div><strong>Fluid Loss:</strong> {profile.sourceFluidLossMl}</div>
                  <div><strong>Accessories:</strong> {profile.accessoriesSummary}</div>
                  <div><strong>Centralizers:</strong> {profile.sourceCentralizers}</div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="font-bold text-amber-300">Source Discrepancies &amp; Engineering Notes</div>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
                  {profile.sourceAuditFlags.map((fl) => (
                    <li key={fl}>{fl}</li>
                  ))}
                  <li>{profile.pressureTestNote}</li>
                </ul>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="text-xs font-bold text-white">
                Automated Simulation Integrity Checks ({passedChecks}/{validationChecks.length} Passed)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">
                {validationChecks.map((ck) => (
                  <div
                    key={ck.id}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] ${
                      ck.passed
                        ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100'
                        : 'bg-rose-950/35 border-rose-500/45 text-rose-100'
                    }`}
                  >
                    <div className="font-semibold">{ck.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{ck.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation & Review */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToAttachment2}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Att. II (Fluids)</span>
          </button>

          <button
            type="button"
            onClick={review.reviewed ? onClearReview : onMarkReviewed}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              review.reviewed
                ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{review.reviewed ? 'ATT. III REVIEWED (CLEAR)' : 'MARK ATT. III REVIEWED'}</span>
          </button>

          <div className="text-[11px] font-mono-tech text-slate-400 whitespace-nowrap">
            Attachment III · Cementing Simulator
          </div>
        </footer>
      </main>
    </div>
  );
};
