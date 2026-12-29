import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Database,
  Pause,
  Play,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { ATT2_PROFILES } from '../../data/bucs151hAttachment2Data';
import { ATT3_JOBS } from '../../data/bucs151hAttachment3Data';
import { ATT6_FISHING_TOOLS, ATT6_TOTAL_H2S_UNITS } from '../../data/bucs151hAttachment6Data';
import {
  BUCS151H_FORMATIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TRAJECTORY_STATIONS,
} from '../../data/bucs151hWellModelData';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type { Att7CalcInputs, Att7DiagnosticScenario } from '../../types/attachment7';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
  WirelineTruckGraphic,
} from '../shared/OilfieldSvgDefs';

export interface FullLifecycleSnapshot {
  // Att. II
  att2Saved: boolean;
  mudProfile: string;
  mudMw: string;
  // Att. III
  att3Saved: boolean;
  cementJob: string;
  cementDens: string;
  // Att. IV
  att4Saved: boolean;
  mudLogScenario: string;
  mudLogGas: string;
  // Att. V
  att5Saved: boolean;
  wlDepthMdM: number;
  wlTensionKn: number;
  wlTensionLimitKn: number;
  wlSpeedMMin: number;
  wlSourceLoaded: boolean;
  wlToolsReady: number;
  wlToolsTotal: number;
  wlCalCount: number;
  wlCurvesCount: number;
  wlEventsCount: number;
  // Att. VI
  att6Saved: boolean;
  fishReadyCount: number;
  h2sReadyUnits: number;
}

export function readAllLifecycleSnapshots(): FullLifecycleSnapshot {
  const snap: FullLifecycleSnapshot = {
    att2Saved: false,
    mudProfile: ATT2_PROFILES['850-2826-4203']?.title ?? '8-1/2" Section',
    mudMw: 'Program ref',
    att3Saved: false,
    cementJob: ATT3_JOBS['9-5-8-s1']?.title ?? '9-5/8" Casing',
    cementDens: ATT3_JOBS['9-5-8-s1']?.sourceLeadDensNote ?? '—',
    att4Saved: false,
    mudLogScenario: 'normal',
    mudLogGas: '—',
    att5Saved: false,
    wlDepthMdM: 3520,
    wlTensionKn: 11.4,
    wlTensionLimitKn: 28,
    wlSpeedMMin: 0,
    wlSourceLoaded: false,
    wlToolsReady: 0,
    wlToolsTotal: 6,
    wlCalCount: 0,
    wlCurvesCount: 0,
    wlEventsCount: 0,
    att6Saved: false,
    fishReadyCount: 0,
    h2sReadyUnits: 0,
  };

  try {
    const r2 = window.localStorage.getItem('bucs151h_attachment2_fluid_v1');
    if (r2) {
      const p2 = JSON.parse(r2);
      const pid = p2?.activeProfileId as keyof typeof ATT2_PROFILES | undefined;
      if (pid && ATT2_PROFILES[pid]) {
        snap.att2Saved = true;
        snap.mudProfile = ATT2_PROFILES[pid].title;
        if (p2?.inputsByProfile?.[pid]?.mw) snap.mudMw = `${p2.inputsByProfile[pid].mw} g/cm³`;
      }
    }
  } catch { /* safe */ }

  try {
    const r3 = window.localStorage.getItem('bucs151h_attachment3_cement_v1');
    if (r3) {
      const p3 = JSON.parse(r3);
      const jid = p3?.activeJobId as keyof typeof ATT3_JOBS | undefined;
      if (jid && ATT3_JOBS[jid]) {
        snap.att3Saved = true;
        snap.cementJob = ATT3_JOBS[jid].title;
        const d = p3?.paramsByJob?.[jid]?.leadDensityGcm3 ?? p3?.paramsByJob?.[jid]?.tailDensityGcm3;
        snap.cementDens = d ? `${d} g/cm³` : ATT3_JOBS[jid].sourceLeadDensNote;
      }
    }
  } catch { /* safe */ }

  try {
    const r4 = window.localStorage.getItem('bucs151h_attachment4_mudlog_v1');
    if (r4) {
      const p4 = JSON.parse(r4);
      snap.att4Saved = true;
      if (typeof p4?.scenario === 'string') snap.mudLogScenario = p4.scenario;
      if (p4?.inputs?.totalGasPct !== undefined && p4?.inputs?.totalGasPct !== '') snap.mudLogGas = `${p4.inputs.totalGasPct}%`;
    }
  } catch { /* safe */ }

  try {
    const r5 = window.localStorage.getItem('bucs151h_attachment5_wireline_v1');
    if (r5) {
      const p5 = JSON.parse(r5);
      snap.att5Saved = true;
      if (typeof p5?.inputs?.depthMdM === 'number') snap.wlDepthMdM = p5.inputs.depthMdM;
      if (typeof p5?.inputs?.tensionKn === 'number') snap.wlTensionKn = p5.inputs.tensionKn;
      if (typeof p5?.inputs?.totalTensionLimitKn === 'number') snap.wlTensionLimitKn = p5.inputs.totalTensionLimitKn;
      if (typeof p5?.inputs?.speedMMin === 'number') snap.wlSpeedMMin = p5.inputs.speedMMin;
      snap.wlSourceLoaded = Boolean(p5?.inputs?.sourceLoaded);
      if (Array.isArray(p5?.tools)) {
        snap.wlToolsTotal = p5.tools.length;
        snap.wlToolsReady = p5.tools.filter((t: { markedReady?: boolean }) => t.markedReady).length;
      }
      if (Array.isArray(p5?.calibrations)) snap.wlCalCount = p5.calibrations.length;
      if (Array.isArray(p5?.logDataset)) snap.wlCurvesCount = p5.logDataset.length;
      if (Array.isArray(p5?.events)) snap.wlEventsCount = p5.events.length;
    }
  } catch { /* safe */ }

  try {
    const r6 = window.localStorage.getItem('bucs151h_attachment6_equipment_v1');
    if (r6) {
      const p6 = JSON.parse(r6);
      snap.att6Saved = true;
      if (Array.isArray(p6?.fishingReadyNos)) snap.fishReadyCount = p6.fishingReadyNos.length;
      if (p6?.h2sReadyCounts && typeof p6.h2sReadyCounts === 'object') {
        snap.h2sReadyUnits = Object.values(p6.h2sReadyCounts as Record<string, number>).reduce(
          (s, v) => s + (typeof v === 'number' ? v : 0),
          0
        );
      }
    }
  } catch { /* safe */ }

  return snap;
}

/* =========================================================================
 * 1. CONTINUOUS WELL LIFECYCLE BANNER (ATT. II → III → IV → V → VI → VII)
 * ========================================================================= */
export const LifecycleContinuityBanner: React.FC<{
  snap: FullLifecycleSnapshot;
  onGoToAttachment5?: () => void;
  onGoToAttachment6?: (cat?: string) => void;
}> = ({ snap, onGoToAttachment5, onGoToAttachment6 }) => {
  const { params } = useWellLifecycle();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-white flex items-center gap-1.5">
          <Database className="w-4 h-4 text-cyan-400" />
          <span>BUCS-151H Continuous Well Lifecycle Inheritance</span>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10.5px]">
          {onGoToAttachment5 && (
            <button type="button" onClick={onGoToAttachment5} className="px-2 py-1 rounded bg-sky-500/15 border border-sky-500/40 text-sky-200 hover:bg-sky-500/25 cursor-pointer flex items-center gap-1">
              <span>Att. V Wireline</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
          {onGoToAttachment6 && (
            <button type="button" onClick={() => onGoToAttachment6()} className="px-2 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 cursor-pointer flex items-center gap-1">
              <span>Att. VI Fishing</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-1.5 text-[10px]">
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-cyan-400">CENTRAL DB</div>
          <div className="text-white font-semibold">TD {BUCS151H_SURFACE_DATUM.plannedTdMdM} m</div>
          <div className="text-slate-400">RTKB {BUCS151H_SURFACE_DATUM.rtkbElevationM} · P {params.currentPressurePsig}</div>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-emerald-400">ATT. II {snap.att2Saved ? 'SAVED' : 'REF'}</div>
          <div className="text-white font-semibold truncate">{snap.mudMw}</div>
          <div className="text-slate-400 truncate">{snap.mudProfile}</div>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-sky-400">ATT. III {snap.att3Saved ? 'SAVED' : 'REF'}</div>
          <div className="text-white font-semibold truncate">{snap.cementDens}</div>
          <div className="text-slate-400 truncate">{snap.cementJob}</div>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-amber-400">ATT. IV {snap.att4Saved ? 'SAVED' : 'REF'}</div>
          <div className="text-white font-semibold">{snap.mudLogScenario}</div>
          <div className="text-slate-400">Gas: {snap.mudLogGas}</div>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-violet-400">ATT. V {snap.att5Saved ? 'LIVE' : 'DEF'}</div>
          <div className="text-white font-semibold">{snap.wlDepthMdM.toFixed(0)} m · {snap.wlTensionKn.toFixed(1)} kN</div>
          <div className="text-slate-400">Tools {snap.wlToolsReady}/{snap.wlToolsTotal} · Src {snap.wlSourceLoaded ? 'YES' : 'NO'}</div>
        </div>
        <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2">
          <div className="font-mono-tech text-rose-400">ATT. VI {snap.att6Saved ? 'SAVED' : 'REF'}</div>
          <div className="text-white font-semibold">Fish {snap.fishReadyCount}/43</div>
          <div className="text-slate-400">H2S {snap.h2sReadyUnits}/{ATT6_TOTAL_H2S_UNITS}</div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 2. ANIMATED 2D STUCK-WIRELINE SCHEMATIC + REPLAY TIMELINE + LIVE GAUGES
 * ========================================================================= */
const MiniRadial: React.FC<{ label: string; value: number; max: number; warn: number; danger: number; unit: string }> = ({
  label,
  value,
  max,
  warn,
  danger,
  unit,
}) => {
  const clamped = Math.max(0, Math.min(max, value));
  const cx = 64;
  const cy = 54;
  const r = 38;
  const pt = (v: number, rad = r) => {
    const deg = -130 + (Math.max(0, Math.min(max, v)) / Math.max(1, max)) * 260;
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) };
  };
  const arc = (a: number, b: number) => {
    const p1 = pt(a);
    const p2 = pt(b);
    const span = ((b - a) / Math.max(1, max)) * 260;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };
  const tip = pt(clamped, 30);
  const col = value >= danger ? '#f43f5e' : value >= warn ? '#f59e0b' : '#10b981';

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
      <svg viewBox="0 0 128 88" className="w-full max-w-[136px] h-auto">
        <path d={arc(0, warn)} fill="none" stroke="#10b981" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        <path d={arc(warn, danger)} fill="none" stroke="#f59e0b" strokeWidth="6" opacity="0.85" />
        <path d={arc(danger, max)} fill="none" stroke="#f43f5e" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
        <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke={col} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="4.5" fill="#e2e8f0" />
        <text x={cx} y="73" textAnchor="middle" fill={col} fontSize="12" fontWeight="800" fontFamily="monospace">{value.toFixed(1)}</text>
        <text x={cx} y="83" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">{unit}</text>
      </svg>
      <div className="text-[10px] font-semibold text-slate-300 -mt-0.5">{label}</div>
    </div>
  );
};

export const StuckWirelineRigAndWell2D: React.FC<{
  scenario: Att7DiagnosticScenario;
  calcs: Att7CalcInputs;
  reducedMotion: boolean;
}> = ({ scenario, calcs, reducedMotion }) => {
  const [replayPct, setReplayPct] = useState(65);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setReplayPct((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 120);
    return () => window.clearInterval(t);
  }, [playing]);

  const activeFrame = useMemo(() => {
    const frames = scenario.replayFrames;
    let best = frames[0];
    for (const f of frames) {
      if (replayPct >= f.pct) best = f;
    }
    return best;
  }, [scenario.replayFrames, replayPct]);

  const simDepthMd = Math.max(0, Math.min(BUCS151H_SURFACE_DATUM.plannedTdMdM, scenario.zoneMdM + activeFrame.depthOffsetM));
  const simTensionKn = Number((calcs.nominalTensionKn * activeFrame.tensionFactor).toFixed(1));
  const depthErrM = Math.abs(calcs.cableDepthM - calcs.referenceDepthM);

  const mapPoint = (vsectM: number, tvdM: number) => ({
    x: 82 + (vsectM / 980) * 280,
    y: 26 + (tvdM / 3960) * 320,
  });

  const trajectoryPath = useMemo(
    () =>
      BUCS151H_TRAJECTORY_STATIONS.map((st, idx) => {
        const p = mapPoint(st.vsect, st.tvd);
        return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }).join(' '),
    []
  );

  const toolPt = useMemo(() => {
    let best = BUCS151H_TRAJECTORY_STATIONS[0];
    let dist = Infinity;
    for (const st of BUCS151H_TRAJECTORY_STATIONS) {
      const d = Math.abs(st.md - simDepthMd);
      if (d < dist) {
        dist = d;
        best = st;
      }
    }
    return mapPoint(best.vsect, best.tvd);
  }, [simDepthMd]);

  const statusColor =
    activeFrame.status === 'STUCK'
      ? '#f43f5e'
      : activeFrame.status === 'WARN' || activeFrame.status === 'HOLD'
        ? '#f59e0b'
        : '#10b981';

  return (
    <div className="space-y-3">
      {/* Live Gauges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <MiniRadial label="Replay Tension" value={simTensionKn} max={Math.max(35, calcs.tensionLimitKn * 1.2)} warn={calcs.tensionLimitKn * 0.75} danger={calcs.tensionLimitKn} unit="kN" />
        <MiniRadial label="Depth Diff |ΔMD|" value={depthErrM} max={20} warn={2} danger={5} unit="m" />
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col justify-center">
          <div className="text-[10px] text-slate-400 font-mono-tech">REPLAY DEPTH MD</div>
          <div className="text-lg font-bold font-mono-tech text-white">{simDepthMd.toFixed(1)} m</div>
          <div className="text-[10px] text-cyan-300 truncate">{activeFrame.label}</div>
        </div>
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col justify-center">
          <div className="text-[10px] text-slate-400 font-mono-tech">REPLAY STATUS</div>
          <div className="text-lg font-bold font-mono-tech" style={{ color: statusColor }}>{activeFrame.status}</div>
          <div className="text-[10px] text-slate-400">Timeline: {replayPct}%</div>
        </div>
      </div>

      {/* Synchronized Replay Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setPlaying((v) => !v)} className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{playing ? 'Pause' : 'Replay'}</span>
        </button>
        <button type="button" onClick={() => { setPlaying(false); setReplayPct(0); }} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 text-xs cursor-pointer flex items-center gap-1">
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
        <input type="range" min={0} max={100} value={replayPct} onChange={(e) => setReplayPct(Number(e.target.value))} className="flex-1 min-w-[160px] accent-cyan-400 cursor-pointer" />
        <span className="text-[11px] font-mono-tech text-amber-200">{scenario.title}</span>
      </div>

      {/* Dual 2D Schematic: Surface Unit + Actual BUCS-151H Wellbore */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold text-white mb-2">Surface Wireline Rig-Up &amp; Cablehead</div>
          <svg viewBox="0 0 340 270" className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800">
            <OilfieldSvgDefs prefix="att7s" />
            <OilfieldBackdrop width={340} groundY={210} height={270} prefix="att7s" />
            <rect x="0" y="210" width="340" height="30" fill="#6b4f32" fillOpacity="0.45" />
            <rect x="0" y="210" width="340" height="30" fill="url(#att7s-sand)" />
            <rect x="0" y="240" width="340" height="30" fill="#334155" fillOpacity="0.58" />
            <rect x="0" y="240" width="340" height="30" fill="url(#att7s-shale)" />

            {/* K-Braced Rig Derrick */}
            <LatticeDerrick cx={238} baseY={210} topY={38} baseHalfW={40} topHalfW={14} bays={4} deckY={188} showPipeRack={false} prefix="att7s" />

            {/* Detailed Wireline Logging Truck */}
            <WirelineTruckGraphic
              x={12}
              groundY={210}
              width={136}
              tensionLabel={`${simTensionKn} kN`}
              speedLabel={activeFrame.status}
              accentColor={statusColor}
              animateWinch={!reducedMotion && activeFrame.status !== 'STUCK' && activeFrame.status !== 'HOLD'}
              prefix="att7s"
            />

            {/* Animated Wireline Cable */}
            <path d="M 90 176 L 208 202 L 238 82 L 238 258" fill="none" stroke={statusColor} strokeWidth="2.4" strokeDasharray="5 4">
              {!reducedMotion && activeFrame.status !== 'STUCK' && activeFrame.status !== 'HOLD' && (
                <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.1s" repeatCount="indefinite" />
              )}
            </path>
            {/* Sheaves */}
            <circle cx="238" cy="82" r="10.5" fill="url(#att7s-steel-h)" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="238" cy="82" r="3" fill="#0f172a" />
            <circle cx="208" cy="202" r="9.5" fill="url(#att7s-steel-h)" stroke="#facc15" strokeWidth="2" />
            <circle cx="208" cy="202" r="3" fill="#0f172a" />
            {/* Metallic Cased Wellbore Stub & Tool String */}
            <rect x="226" y="210" width="24" height="54" fill="#020617" stroke="#94a3b8" strokeWidth="2" />
            <rect x="233" y="218" width="10" height="34" rx="3" fill={statusColor} stroke="#fff" strokeWidth="0.9" />
            <text x="258" y="234" fill="#e2e8f0" fontSize="7.8" fontWeight="700" fontFamily="monospace">Tool String</text>
            <text x="258" y="246" fill="#94a3b8" fontSize="7" fontFamily="monospace">{calcs.toolOdIn}&quot; OD</text>
          </svg>
        </div>

        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-white mb-2">
            <span>BUCS-151H Trajectory &amp; Restriction Zone</span>
            <span className="font-mono-tech text-[10px] text-amber-300">TD 4563.87 m MD</span>
          </div>
          <svg viewBox="0 0 420 365" className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800">
            <OilfieldSvgDefs prefix="att7w" />
            {BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker).map((fm) => {
              const y1 = 26 + ((fm.topTvdRtkb ?? 0) / 3960) * 320;
              const y2 = 26 + ((fm.baseTvdRtkb ?? 3850.7) / 3960) * 320;
              const h = Math.max(2, y2 - y1);
              const pat = fm.isMainTarget
                ? 'url(#att7w-grainstone)'
                : fm.patternId === 'clay_sand'
                ? 'url(#att7w-sand)'
                : fm.patternId === 'anhydrite_shale'
                ? 'url(#att7w-anhydrite)'
                : fm.patternId === 'compact_ls' || fm.patternId === 'ls_packstone'
                ? 'url(#att7w-limestone)'
                : 'url(#att7w-shale)';
              return (
                <g key={fm.id}>
                  <rect x="48" y={y1} width="356" height={h} fill={fm.isMainTarget ? 'url(#att7w-pay-zone)' : fm.color} opacity={fm.isMainTarget ? 0.92 : fm.isReservoir ? 0.44 : 0.28} />
                  <rect x="48" y={y1} width="356" height={h} fill={pat} />
                  {h >= 12 && (
                    <text x="400" y={y1 + Math.min(h - 2, 10)} textAnchor="end" fill={fm.isMainTarget ? '#fef08a' : '#f1f5f9'} fontSize="7" fontFamily="monospace">
                      {fm.shortName}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Depth ruler ticks */}
            {[0, 1000, 2000, 3000, 3851].map((tvd) => {
              const y = 26 + (tvd / 3960) * 320;
              return (
                <g key={tvd}>
                  <line x1="48" y1={y} x2="404" y2={y} stroke="#475569" strokeOpacity="0.4" strokeDasharray="3 4" strokeWidth="0.7" />
                  <text x="44" y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">{tvd}</text>
                </g>
              );
            })}
            {/* Concentric metallic wellbore */}
            <path d={trajectoryPath} fill="none" stroke="#020617" strokeWidth="14" strokeLinecap="round" />
            <path d={trajectoryPath} fill="none" stroke="#94a3b8" strokeWidth="10.5" strokeLinecap="round" />
            <path d={trajectoryPath} fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <path d={trajectoryPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 4" />
            <g>
              <circle cx={toolPt.x} cy={toolPt.y} r="14" fill="rgba(244,63,94,0.25)" stroke={statusColor} strokeWidth="2.2">
                {!reducedMotion && (
                  <>
                    <animate attributeName="r" from="10" to="25" dur="1.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.9" to="0.1" dur="1.4s" repeatCount="indefinite" />
                  </>
                )}
              </circle>
              <circle cx={toolPt.x} cy={toolPt.y} r="5.5" fill={statusColor} stroke="#fff" strokeWidth="1.5" />
            </g>
            <text x="220" y="357" textAnchor="middle" fill="#e2e8f0" fontSize="8.2" fontWeight="700" fontFamily="monospace">
              Active Position: {simDepthMd.toFixed(1)} m MD · {activeFrame.label}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 3. EDITABLE ENGINEERING CALCULATIONS PANEL
 * ========================================================================= */
export const EngineeringCalcsPanel: React.FC<{
  calcs: Att7CalcInputs;
  onUpdate: (patch: Partial<Att7CalcInputs>) => void;
}> = ({ calcs, onUpdate }) => {
  const depthDiffM = calcs.cableDepthM - calcs.referenceDepthM;
  const cableConsistencyPct = calcs.referenceDepthM > 0 ? ((calcs.reelMarksLengthM - calcs.referenceDepthM) / calcs.referenceDepthM) * 100 : 0;
  const radialClearanceIn = (calcs.boreholeIdIn - calcs.toolOdIn) / 2;
  const overpullKn = calcs.observedTensionKn - calcs.nominalTensionKn;
  const tensionUtilPct = calcs.tensionLimitKn > 0 ? (calcs.observedTensionKn / calcs.tensionLimitKn) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <span>Interactive Stuck-Wireline Engineering Calculations (All Editable)</span>
          </h3>
          <span className="text-[10px] font-mono-tech text-amber-300">USER INPUTS → LIVE CALCULATED</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
          {[
            ['cableDepthM', 'Cable Depth (m)'],
            ['referenceDepthM', 'Ref. / CCL Depth (m)'],
            ['reelMarksLengthM', 'Reel Marks Length (m)'],
            ['toolOdIn', 'Tool String OD (in)'],
            ['toolLengthM', 'Tool Length (m)'],
            ['boreholeIdIn', 'Hole / Liner ID (in)'],
            ['observedTensionKn', 'Observed Tension (kN)'],
            ['nominalTensionKn', 'Nominal Weight (kN)'],
            ['tensionLimitKn', 'Tension Limit (kN)'],
          ].map(([key, label]) => (
            <label key={key} className="space-y-1">
              <span className="text-[10px] text-slate-400">{label}</span>
              <input
                type="number"
                step="any"
                value={calcs[key as keyof Att7CalcInputs] as number}
                onChange={(e) => onUpdate({ [key]: Number(e.target.value) || 0 } as Partial<Att7CalcInputs>)}
                className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[10px] font-mono-tech text-cyan-400">DEPTH DIFFERENCE [CALCULATED]</div>
          <div className={`text-xl font-bold font-mono-tech ${Math.abs(depthDiffM) > 3 ? 'text-amber-300' : 'text-emerald-300'}`}>
            {depthDiffM >= 0 ? '+' : ''}{depthDiffM.toFixed(2)} m
          </div>
          <div className="text-[10px] text-slate-400">Formula: Cable MD − Reference MD</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[10px] font-mono-tech text-sky-400">CABLE LENGTH CONSISTENCY</div>
          <div className={`text-xl font-bold font-mono-tech ${Math.abs(cableConsistencyPct) > 0.5 ? 'text-amber-300' : 'text-emerald-300'}`}>
            {cableConsistencyPct >= 0 ? '+' : ''}{cableConsistencyPct.toFixed(3)}%
          </div>
          <div className="text-[10px] text-slate-400">Formula: (Reel − Ref) / Ref × 100</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[10px] font-mono-tech text-violet-400">RADIAL ANNULAR CLEARANCE</div>
          <div className={`text-xl font-bold font-mono-tech ${radialClearanceIn < 0.75 ? 'text-rose-300' : 'text-emerald-300'}`}>
            {radialClearanceIn.toFixed(3)} in
          </div>
          <div className="text-[10px] text-slate-400">Formula: (Hole/Liner ID − Tool OD) / 2</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[10px] font-mono-tech text-amber-400">OVERPULL &amp; UTILIZATION</div>
          <div className={`text-xl font-bold font-mono-tech ${tensionUtilPct >= 95 ? 'text-rose-300' : tensionUtilPct >= 80 ? 'text-amber-300' : 'text-emerald-300'}`}>
            +{overpullKn.toFixed(1)} kN ({tensionUtilPct.toFixed(0)}%)
          </div>
          <div className="text-[10px] text-slate-400">Formula: Observed − Nominal Weight</div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 4. LIVE ATT. VI FISHING TOOLS COMPATIBILITY MATCHER
 * ========================================================================= */
export const FishingCompatibilityPanel: React.FC<{
  calcs: Att7CalcInputs;
  onUpdate: (patch: Partial<Att7CalcInputs>) => void;
  onGoToAttachment6: (cat?: string) => void;
}> = ({ calcs, onUpdate, onGoToAttachment6 }) => {
  const readyNos = useMemo<number[]>(() => {
    try {
      const r6 = window.localStorage.getItem('bucs151h_attachment6_equipment_v1');
      if (!r6) return [];
      const p6 = JSON.parse(r6);
      return Array.isArray(p6?.fishingReadyNos) ? p6.fishingReadyNos : [];
    } catch {
      return [];
    }
  }, []);

  const compatibleTools = useMemo(
    () => ATT6_FISHING_TOOLS.filter((t) => t.compatibleHoles.includes(calcs.holeSizeLabel)),
    [calcs.holeSizeLabel]
  );

  return (
    <div className="space-y-3">
      <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-100 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Geometric hole compatibility screening ONLY using verbatim <strong>Attachment VI</strong> items (pp. 176–177). No invented tool load ratings or guaranteed recovery outcomes are displayed.
        </span>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-end justify-between gap-3 text-xs">
        <div className="flex flex-wrap gap-3 items-end">
          <label className="space-y-1">
            <span className="text-[10px] text-slate-400">Wellbore Hole Size</span>
            <select value={calcs.holeSizeLabel} onChange={(e) => onUpdate({ holeSizeLabel: e.target.value as Att7CalcInputs['holeSizeLabel'] })} className="block px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech">
              {(['16"', '12-1/4"', '8-1/2"', '6"'] as const).map((h) => (
                <option key={h} value={h}>{h} Hole</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-400">Fish OD (in)</span>
            <input type="number" step="0.125" value={calcs.fishOdIn} onChange={(e) => onUpdate({ fishOdIn: Number(e.target.value) || 0 })} className="block w-24 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-400">Fish Length (m)</span>
            <input type="number" step="0.5" value={calcs.fishLengthM} onChange={(e) => onUpdate({ fishLengthM: Number(e.target.value) || 0 })} className="block w-24 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </label>
        </div>

        <button type="button" onClick={() => onGoToAttachment6('Overshot / Slip Socket')} className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/45 text-amber-200 font-semibold flex items-center gap-1.5 cursor-pointer">
          <Wrench className="w-3.5 h-3.5" />
          <span>Open Full Att. VI Inventory</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[650px]">
          <thead className="bg-slate-950 text-slate-400 font-mono-tech text-[10.5px]">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Tool Name</th>
              <th className="px-3 py-2">Source Specification</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Att. VI Status</th>
              <th className="px-3 py-2">Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {compatibleTools.map((t) => {
              const rdy = readyNos.includes(t.no);
              return (
                <tr key={t.no} className={rdy ? 'bg-emerald-950/15' : 'hover:bg-slate-800/40'}>
                  <td className="px-3 py-2 font-mono-tech text-slate-400">{t.no}</td>
                  <td className="px-3 py-2 font-semibold text-white">{t.name}</td>
                  <td className="px-3 py-2 font-mono-tech text-cyan-200">{t.type}</td>
                  <td className="px-3 py-2 text-slate-300">{t.category}</td>
                  <td className="px-3 py-2 font-mono-tech">
                    <span className={rdy ? 'text-emerald-400 font-bold' : 'text-slate-500'}>{rdy ? 'READY' : 'PENDING'}</span>
                  </td>
                  <td className="px-3 py-2 font-mono-tech text-slate-500">{t.sourcePageRef}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
