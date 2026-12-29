import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  ATT5_CHECKLIST_ITEMS,
  ATT5_QC_MEASURES,
  ATT5_RUN_INTERVALS,
  ATT5_SOURCE_CONSTRAINTS,
  ATTACHMENT5_META,
} from '../../data/bucs151hAttachment5Data';
import {
  computeRepeatComparison,
  parseWirelineCsv,
  resolveBucs151hContext,
} from '../../engine/wirelineEngine';
import type {
  Att5CalibrationRecord,
  Att5LogPoint,
  Att5LogQualityFlag,
  Att5SimInputs,
  Att5ToolInventoryItem,
} from '../../types/attachment5';

interface WirelineLogsPanelProps {
  dataset: Att5LogPoint[];
  runIntervalId: string;
  onSetDataset: (pts: Att5LogPoint[]) => void;
  onLoadDemo: () => void;
  onExportAscii: () => void;
}

function buildDepthPath(
  pts: Att5LogPoint[],
  accessor: (p: Att5LogPoint) => number | null,
  valMin: number,
  valMax: number,
  mdMin: number,
  mdMax: number,
  x0: number,
  w: number,
  y0: number,
  h: number
): string {
  const mdSpan = Math.max(1, mdMax - mdMin);
  const vSpan = Math.max(0.001, valMax - valMin);
  const segs: string[] = [];
  let penDown = false;
  for (const pt of pts) {
    const v = accessor(pt);
    if (v === null || pt.mdM < mdMin || pt.mdM > mdMax) {
      penDown = false;
      continue;
    }
    const clamped = Math.max(valMin, Math.min(valMax, v));
    const px = x0 + ((clamped - valMin) / vSpan) * w;
    const py = y0 + ((pt.mdM - mdMin) / mdSpan) * h;
    segs.push(`${penDown ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    penDown = true;
  }
  return segs.join(' ');
}

export const WirelineLogsPanel: React.FC<WirelineLogsPanelProps> = ({
  dataset,
  runIntervalId,
  onSetDataset,
  onLoadDemo,
  onExportAscii,
}) => {
  const run = ATT5_RUN_INTERVALS.find((r) => r.id === runIntervalId) ?? ATT5_RUN_INTERVALS[0];
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [zoomMode, setZoomMode] = useState<'full' | 'repeat'>('full');
  const [showGr, setShowGr] = useState(true);
  const [showCal, setShowCal] = useState(true);
  const [showDt, setShowDt] = useState(true);
  const [showDenNphi, setShowDenNphi] = useState(true);
  const [csvMsg, setCsvMsg] = useState<string | null>(null);

  // Manual row entry
  const [mDepth, setMDepth] = useState<string>(run.endMdM.toFixed(1));
  const [mCal, setMCal] = useState<string>('');
  const [mDt, setMDt] = useState<string>('');
  const [mDen, setMDen] = useState<string>('');
  const [mNphi, setMNphi] = useState<string>('');
  const [mGr, setMGr] = useState<string>('');
  const [mPass, setMPass] = useState<'main' | 'repeat'>('main');
  const [mFlag, setMFlag] = useState<Att5LogQualityFlag>('OK');

  const mains = useMemo(() => dataset.filter((d) => d.pass === 'main').sort((a, b) => a.mdM - b.mdM), [dataset]);
  const repeats = useMemo(() => dataset.filter((d) => d.pass === 'repeat').sort((a, b) => a.mdM - b.mdM), [dataset]);
  const repeatMetrics = useMemo(() => computeRepeatComparison(dataset), [dataset]);
  const hasDemo = dataset.some((d) => d.origin === 'DEMO');

  const mdBounds = useMemo(() => {
    if (dataset.length === 0) return { min: run.startMdM, max: run.endMdM };
    const allMin = Math.min(...dataset.map((d) => d.mdM));
    const allMax = Math.max(...dataset.map((d) => d.mdM));
    if (zoomMode === 'repeat' && repeats.length > 0) {
      return {
        min: Math.max(allMin, Math.min(...repeats.map((d) => d.mdM)) - 10),
        max: Math.max(...repeats.map((d) => d.mdM)) + 5,
      };
    }
    return { min: allMin, max: Math.max(allMin + 10, allMax) };
  }, [dataset, repeats, zoomMode, run.startMdM, run.endMdM]);

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    const md = Number(mDepth);
    if (!Number.isFinite(md) || md < 0) return;
    const ctx = resolveBucs151hContext(md, runIntervalId);
    const toN = (s: string) => {
      if (!s.trim()) return null;
      const v = Number(s);
      return Number.isFinite(v) ? v : null;
    };
    const next: Att5LogPoint = {
      id: `user-${Date.now()}`,
      mdM: Number(md.toFixed(2)),
      tvdM: ctx.tvdM,
      caliperIn: toN(mCal),
      sonicDtUsFt: toN(mDt),
      densityGcm3: toN(mDen),
      neutronPu: toN(mNphi),
      grApi: toN(mGr),
      pass: mPass,
      qualityFlag: mFlag,
      origin: 'USER',
    };
    onSetDataset([...dataset, next].sort((a, b) => a.mdM - b.mdM));
    setMCal(''); setMDt(''); setMDen(''); setMNphi(''); setMGr('');
  };

  const handleCsvUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseWirelineCsv(String(reader.result ?? ''), runIntervalId);
      if (parsed.length === 0) {
        setCsvMsg('No valid rows found. Ensure CSV header includes MD/Depth and numeric columns (CAL, DT, DEN, NPHI, GR, PASS).');
      } else {
        onSetDataset(parsed);
        setCsvMsg(`Imported ${parsed.length} user rows from ${file.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const dt57X = 416 + ((ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt - 40) / 100) * 165;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
            <span>Wireline Logging Curves, Repeat Comparison &amp; CSV Import (Module 6)</span>
          </h3>
          <p className="text-[11px] text-slate-400">
            Run: {run.label} ({run.startMdM}–{run.endMdM} m MD) ·{' '}
            {hasDemo ? (
              <span className="text-amber-300 font-semibold">Contains DEMO/SYNTHETIC curves (NOT field data)</span>
            ) : dataset.length > 0 ? (
              <span className="text-emerald-300 font-semibold">{dataset.length} USER rows loaded</span>
            ) : (
              <span>No dataset loaded — enter rows, import CSV, or load optional labeled demo data</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onLoadDemo}
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/45 text-amber-200 text-xs font-semibold cursor-pointer"
          >
            Load DEMO Curves
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={(e) => handleCsvUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={onExportAscii}
            disabled={dataset.length === 0}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 disabled:opacity-40 border border-cyan-500/45 text-cyan-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export ASCII</span>
          </button>
          {dataset.length > 0 && (
            <button
              type="button"
              onClick={() => onSetDataset([])}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-400 text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {csvMsg && (
        <div className="bg-slate-900 border border-cyan-500/40 rounded-lg px-3 py-2 text-xs text-cyan-200">
          {csvMsg}
        </div>
      )}

      {/* Curve toggles & Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer text-emerald-300"><input type="checkbox" checked={showGr} onChange={(e) => setShowGr(e.target.checked)} className="accent-emerald-400" /> GR</label>
          <label className="flex items-center gap-1.5 cursor-pointer text-cyan-300"><input type="checkbox" checked={showCal} onChange={(e) => setShowCal(e.target.checked)} className="accent-cyan-400" /> CAL</label>
          <label className="flex items-center gap-1.5 cursor-pointer text-violet-300"><input type="checkbox" checked={showDt} onChange={(e) => setShowDt(e.target.checked)} className="accent-violet-400" /> DT (57 ref)</label>
          <label className="flex items-center gap-1.5 cursor-pointer text-amber-300"><input type="checkbox" checked={showDenNphi} onChange={(e) => setShowDenNphi(e.target.checked)} className="accent-amber-400" /> DEN / CNC</label>
        </div>
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px] font-semibold">
          <button type="button" onClick={() => setZoomMode('full')} className={`px-2.5 py-1 rounded cursor-pointer ${zoomMode === 'full' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400'}`}>Full Run</button>
          <button type="button" onClick={() => setZoomMode('repeat')} className={`px-2.5 py-1 rounded cursor-pointer ${zoomMode === 'repeat' ? 'bg-purple-500/25 text-purple-200' : 'text-slate-400'}`}>Repeat 50 m</button>
        </div>
      </div>

      {/* Multi-Track SVG Wireline Log Plot */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
        <svg viewBox="0 0 800 320" className="w-full min-w-[660px] h-auto rounded-lg bg-[#080e1c] border border-slate-800">
          {/* Headers */}
          {[
            { x: 64, w: 165, title: 'TRACK 1: GR (0–150 API)' },
            { x: 240, w: 165, title: 'TRACK 2: CAL (5–16 IN)' },
            { x: 416, w: 165, title: 'TRACK 3: DT (40–140 μs/ft)' },
            { x: 592, w: 185, title: 'TRACK 4: DEN / CNC (NPHI)' },
          ].map((trk) => (
            <g key={trk.title}>
              <rect x={trk.x} y="30" width={trk.w} height="260" fill="#0b1324" stroke="#1e293b" />
              <text x={trk.x + trk.w / 2} y="20" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontWeight="700" fontFamily="monospace">
                {trk.title}
              </text>
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1={trk.x + f * trk.w} y1="30" x2={trk.x + f * trk.w} y2="290" stroke="#1e293b" strokeDasharray="3 3" />
              ))}
            </g>
          ))}

          {/* Depth Ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const md = mdBounds.min + f * (mdBounds.max - mdBounds.min);
            const y = 30 + f * 260;
            return (
              <g key={f}>
                <line x1="64" y1={y} x2="777" y2={y} stroke="#1e293b" strokeWidth="0.8" />
                <text x="58" y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">{md.toFixed(0)}m</text>
              </g>
            );
          })}

          {/* Source DT ~57 us/ft Casing Reference Line */}
          <line x1={dt57X} y1="30" x2={dt57X} y2="290" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.85" />
          <text x={dt57X + 3} y="42" fill="#fcd34d" fontSize="7.2" fontFamily="monospace">~57 ref</text>

          {/* Main Pass Curves */}
          {showGr && <path d={buildDepthPath(mains, (p) => p.grApi, 0, 150, mdBounds.min, mdBounds.max, 64, 165, 30, 260)} fill="none" stroke="#10b981" strokeWidth="2" />}
          {showCal && <path d={buildDepthPath(mains, (p) => p.caliperIn, 5, 16, mdBounds.min, mdBounds.max, 240, 165, 30, 260)} fill="none" stroke="#22d3ee" strokeWidth="2" />}
          {showDt && <path d={buildDepthPath(mains, (p) => p.sonicDtUsFt, 40, 140, mdBounds.min, mdBounds.max, 416, 165, 30, 260)} fill="none" stroke="#a78bfa" strokeWidth="2" />}
          {showDenNphi && (
            <>
              <path d={buildDepthPath(mains, (p) => p.densityGcm3, 1.95, 2.95, mdBounds.min, mdBounds.max, 592, 185, 30, 260)} fill="none" stroke="#f59e0b" strokeWidth="2" />
              <path d={buildDepthPath(mains, (p) => p.neutronPu, 0.45, -0.05, mdBounds.min, mdBounds.max, 592, 185, 30, 260)} fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 2" />
            </>
          )}

          {/* Repeat Pass Overlay (Dashed Magenta) */}
          {showGr && <path d={buildDepthPath(repeats, (p) => p.grApi, 0, 150, mdBounds.min, mdBounds.max, 64, 165, 30, 260)} fill="none" stroke="#f472b6" strokeWidth="1.6" strokeDasharray="4 3" />}
          {showCal && <path d={buildDepthPath(repeats, (p) => p.caliperIn, 5, 16, mdBounds.min, mdBounds.max, 240, 165, 30, 260)} fill="none" stroke="#f472b6" strokeWidth="1.6" strokeDasharray="4 3" />}
          {showDt && <path d={buildDepthPath(repeats, (p) => p.sonicDtUsFt, 40, 140, mdBounds.min, mdBounds.max, 416, 165, 30, 260)} fill="none" stroke="#f472b6" strokeWidth="1.6" strokeDasharray="4 3" />}
          {showDenNphi && <path d={buildDepthPath(repeats, (p) => p.densityGcm3, 1.95, 2.95, mdBounds.min, mdBounds.max, 592, 185, 30, 260)} fill="none" stroke="#f472b6" strokeWidth="1.6" strokeDasharray="4 3" />}

          {dataset.length === 0 && (
            <text x="420" y="168" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="monospace">
              NO LOG DATA LOADED — Enter manual readings, import CSV, or click &quot;Load DEMO Curves&quot;
            </text>
          )}
          <text x="64" y="308" fill="#64748b" fontSize="8" fontFamily="monospace">
            SOLID = Main Pass · DASHED PINK = Repeat Pass (50 m) · DEN 1.95–2.95 g/cm³ (Amber) · CNC 0.45→−0.05 v/v (Blue)
          </text>
        </svg>
      </div>

      {/* Repeat Comparison & Manual Entry */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white">Repeat vs. Main Log QC Comparison</h4>
            <span className="text-[10px] font-mono-tech text-purple-300">Att. V, p. 172</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono-tech text-xs">
            {repeatMetrics.map((m) => (
              <div key={m.channel} className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                <div className="text-[10px] text-slate-400">{m.channel} ({m.pairsCount} pts)</div>
                <div className="font-bold text-white mt-0.5">
                  RMS: {m.rmsDelta !== null ? `${m.rmsDelta} ${m.unit}` : '—'}
                </div>
                <div className="text-[9.5px] text-cyan-300">
                  Max Δ: {m.maxAbsDelta !== null ? m.maxAbsDelta : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleAddRow} className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="col-span-2 sm:col-span-4 font-bold text-white">Manual Depth Reading Entry (Tagged USER)</div>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">MD (m) *</span><input type="number" step="0.1" required value={mDepth} onChange={(e) => setMDepth(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">CAL (in)</span><input type="number" step="0.01" value={mCal} onChange={(e) => setMCal(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">DT (μs/ft)</span><input type="number" step="0.1" value={mDt} onChange={(e) => setMDt(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">GR (API)</span><input type="number" step="0.1" value={mGr} onChange={(e) => setMGr(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">DEN (g/cm³)</span><input type="number" step="0.001" value={mDen} onChange={(e) => setMDen(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">CNC/NPHI</span><input type="number" step="0.001" value={mNphi} onChange={(e) => setMNphi(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" /></label>
          <label className="space-y-1"><span className="text-[10px] text-slate-400">Pass / Flag</span>
            <div className="flex gap-1">
              <select value={mPass} onChange={(e) => setMPass(e.target.value as 'main' | 'repeat')} className="w-1/2 px-1 py-1 rounded bg-slate-950 border border-slate-700 text-white text-[10.5px]">
                <option value="main">Main</option>
                <option value="repeat">Repeat</option>
              </select>
              <select value={mFlag} onChange={(e) => setMFlag(e.target.value as Att5LogQualityFlag)} className="w-1/2 px-1 py-1 rounded bg-slate-950 border border-slate-700 text-white text-[10.5px]">
                <option value="OK">OK</option>
                <option value="WASH_OUT">Washout</option>
                <option value="USER_FLAG">Flag</option>
              </select>
            </div>
          </label>
          <div className="flex items-end">
            <button type="submit" className="w-full px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Add Row</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface WirelineRigDownAndReportPanelProps {
  mode: 'rigdown' | 'report';
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  inputs: Att5SimInputs;
  onUpdateInputs: (patch: Partial<Att5SimInputs>) => void;
  tools: Att5ToolInventoryItem[];
  calibrations: Att5CalibrationRecord[];
  logDataset: Att5LogPoint[];
  onExport: (format: 'ascii' | 'json' | 'md' | 'html') => void;
}

export const WirelineRigDownAndReportPanel: React.FC<WirelineRigDownAndReportPanelProps> = ({
  mode,
  checkedIds,
  onToggleCheck,
  inputs,
  onUpdateInputs,
  tools,
  calibrations,
  logDataset,
  onExport,
}) => {
  const sections =
    mode === 'rigdown'
      ? (['prejob', 'rigup', 'rigdown'] as const)
      : (['postproc'] as const);
  const items = ATT5_CHECKLIST_ITEMS.filter((i) => (sections as readonly string[]).includes(i.section));
  const doneCount = items.filter((i) => checkedIds.includes(i.id)).length;
  const run = ATT5_RUN_INTERVALS.find((r) => r.id === inputs.runIntervalId) ?? ATT5_RUN_INTERVALS[0];

  if (mode === 'rigdown') {
    return (
      <div className="space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Pre-Job, Rig-Up &amp; Rig-Down Verification Checklist (Modules 3 &amp; 8)</h3>
            <span className="text-xs font-mono-tech text-emerald-300">{doneCount} / {items.length} Done</span>
          </div>
          <p className="text-[11px] text-amber-200/90">{ATTACHMENT5_META.safetyDisclaimer}</p>
        </div>
        <div className="space-y-2">
          {items.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleCheck(item.id)}
                className={`w-full text-left p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer ${
                  done ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100' : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                <div>
                  <div className="text-[10.5px] font-mono-tech text-cyan-300 uppercase">
                    {item.section} · {item.stepRef} · Att. V {item.sourcePageRef}
                  </div>
                  <div className="text-xs mt-0.5">{item.text}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Data Processing, Verification &amp; Final Wireline Report (Module 9 — pp. 173–174)</span>
          </h3>
          <span className="text-[10.5px] font-mono-tech text-emerald-300">{doneCount} / {items.length} Post-Proc Done</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <label className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={inputs.dataSelfCheckDone} onChange={(e) => onUpdateInputs({ dataSelfCheckDone: e.target.checked })} className="accent-emerald-400" />
            <span>Logging Engineer Self-Check Done</span>
          </label>
          <label className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={inputs.interpreterConfirmed} onChange={(e) => onUpdateInputs({ interpreterConfirmed: e.target.checked })} className="accent-cyan-400" />
            <span>Data Interpreter Confirmed</span>
          </label>
          <label className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1">
            <span className="text-[10px] text-slate-400">Interpreter / Reviewer Name</span>
            <input type="text" placeholder="Optional name" value={inputs.interpreterName} onChange={(e) => onUpdateInputs({ interpreterName: e.target.value })} className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white" />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-tech text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Selected Run</div>
            <div className="font-bold text-white truncate">{run.holeType} ({run.endMdM} m)</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Tools Ready</div>
            <div className="font-bold text-emerald-300">{tools.filter((t) => t.markedReady).length} / {tools.length}</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Calibrations</div>
            <div className="font-bold text-cyan-300">{calibrations.length} User</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
            <div className="text-[10px] text-slate-400">Curve Rows</div>
            <div className="font-bold text-amber-300">{logDataset.length}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => onExport('ascii')} className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/45 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Download className="w-3.5 h-3.5" /> Export ASCII (.las-style)</button>
          <button type="button" onClick={() => onExport('json')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Download className="w-3.5 h-3.5" /> Export JSON Archive</button>
          <button type="button" onClick={() => onExport('md')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Download className="w-3.5 h-3.5" /> Export MD Report</button>
          <button type="button" onClick={() => onExport('html')} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Download className="w-3.5 h-3.5" /> Export HTML Report</button>
        </div>
      </div>

      {/* Post-Process Checklist & Source QC Pillars */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          <h4 className="text-xs font-bold text-white">Post-Processing Steps (pp. 173–174)</h4>
          {items.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button key={item.id} type="button" onClick={() => onToggleCheck(item.id)} className={`w-full text-left p-2.5 rounded-lg border flex items-start gap-2 cursor-pointer ${done ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100' : 'bg-slate-950/60 border-slate-800 text-slate-200'}`}>
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                <div className="text-xs"><span className="font-mono-tech text-cyan-300">{item.stepRef} ({item.sourcePageRef}):</span> {item.text}</div>
              </button>
            );
          })}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          <h4 className="text-xs font-bold text-white flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Attachment V Quality Control Measures (p. 168)</h4>
          <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
            {ATT5_QC_MEASURES.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
