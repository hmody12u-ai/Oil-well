import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  ExternalLink,
  Info,
} from 'lucide-react';
import {
  FIGURE_3_1_CALIBRATION,
  FIGURE_3_1_OBSERVATIONS,
  ORIGINAL_BUCS151H_PDF_URL,
  TABLE_3_2_ROWS,
  TABLE_3_3_ROWS,
} from '../../data/bucs151hModule03Data';
import { FIGURE_3_1_SAMPLES, type Figure31Sample } from '../../data/figure31Digitized';
import type { Module03AnimState } from '../../types/module03';

interface BoreholeStabilityViewProps {
  anim: Module03AnimState;
  reducedMotion: boolean;
}

const MIN_D = 0;
const MAX_D = 5000;
const MIN_EMW = 0.8;
const MAX_EMW = 3.5;

// Strata strip aligned to Table 3-2 TVD-RTKB depths
const STRATA_BANDS = [
  { d0: 0, d1: 2097.7, label: 'Upper Fars', fill: '#fde68a', text: '#78350f' },
  { d0: 2097.7, d1: 2410.7, label: 'LF mb5', fill: '#e9d5ff', text: '#581c87' },
  { d0: 2410.7, d1: 2825.7, label: 'LF mb4–mb2', fill: '#d8b4fe', text: '#4c1d95' },
  { d0: 2825.7, d1: 2853.7, label: 'mb1', fill: '#c4b5fd', text: '#3b0764' },
  { d0: 2853.7, d1: 3356.7, label: 'Jeribe–Jaddala', fill: '#99f6e4', text: '#115e59' },
  { d0: 3356.7, d1: 3705.7, label: 'Aaliji–Khasib', fill: '#bae6fd', text: '#0c4a6e' },
  { d0: 3705.7, d1: 3850.7, label: 'Mishrif', fill: '#6ee7b7', text: '#064e3b' },
  { d0: 3850.7, d1: 4563.9, label: '> TD TVD', fill: '#f1f5f9', text: '#475569' },
  { d0: 4563.9, d1: 5000, label: '> TD MD', fill: '#e2e8f0', text: '#64748b' },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function interpolateSample(depthM: number): Figure31Sample {
  const pts = FIGURE_3_1_SAMPLES;
  if (depthM <= pts[0].d) return pts[0];
  if (depthM >= pts[pts.length - 1].d) return pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (depthM >= a.d && depthM <= b.d) {
      const t = (depthM - a.d) / (b.d - a.d);
      return {
        d: depthM,
        cm: lerp(a.cm, b.cm, t),
        cMin: lerp(a.cMin, b.cMin, t),
        cMax: lerp(a.cMax, b.cMax, t),
        pm: lerp(a.pm, b.pm, t),
        pMin: lerp(a.pMin, b.pMin, t),
        pMax: lerp(a.pMax, b.pMax, t),
        fm: lerp(a.fm, b.fm, t),
        fMin: lerp(a.fMin, b.fMin, t),
        fMax: lerp(a.fMax, b.fMax, t),
        incl: lerp(a.incl, b.incl, t),
        az: lerp(a.az, b.az, t),
      };
    }
  }
  return pts[pts.length - 1];
}

function lookupTable32Context(depthM: number) {
  if (depthM < 2097.7) {
    return {
      strata: 'Upper Fars (Table 3-2)',
      lithology: TABLE_3_2_ROWS[0].lithology,
      pressureRow: TABLE_3_3_ROWS[0],
    };
  }
  const datedT32 = TABLE_3_2_ROWS.filter((r) => r.tvdRtkb !== null);
  let activeT32 = datedT32[0];
  for (const row of datedT32) {
    if ((row.tvdRtkb ?? 0) <= depthM) activeT32 = row;
  }
  const datedT33 = TABLE_3_3_ROWS.filter((r) => r.topTvd !== null);
  let activeT33 = datedT33[0];
  for (const row of datedT33) {
    if ((row.topTvd ?? 0) <= depthM) activeT33 = row;
  }
  return {
    strata: depthM > 3850.7 ? 'Below Planned TD TVD (3850.70 m)' : activeT32.sourceName,
    lithology: depthM > 3850.7
      ? 'Figure 3-1 extends to ~4875 m (deeper than BUCS-151H planned TD: 3850.70 m TVD / 4563.87 m MD).'
      : activeT32.lithology,
    pressureRow: activeT33,
  };
}

function getEngineeringInsight(depthM: number, s: Figure31Sample): {
  title: string;
  body: string;
  tone: 'normal' | 'warning' | 'danger' | 'info';
} {
  if (depthM < 2097.7) {
    return {
      title: 'Normal Shallow Overburden Regime',
      body: `Pore pressure tracks near hydrostatic (~${s.pm.toFixed(2)} g/cm³), while fracture resistance sits high (~${s.fm.toFixed(2)} g/cm³). A wide visual gap separates the lower curves from the fracture curve. Table 3-3 notes caving and bit balling risk in Upper Fars.`,
      tone: 'normal',
    };
  }
  if (depthM < 2410.7) {
    return {
      title: 'Upper Transition Zone (Lower Fars mb5)',
      body: `Entering the evaporite seal, pore pressure begins climbing (~${s.pm.toFixed(2)} g/cm³) and fracture spikes widen (~${s.fMin.toFixed(2)}–${s.fMax.toFixed(2)} g/cm³). Table 3-3 classifies mb5 as a Transition Zone with natural flow risk.`,
      tone: 'warning',
    };
  }
  if (depthM < 2853.7) {
    return {
      title: 'High Overpressure Core (Lower Fars mb4–mb2)',
      body: `Major geomechanical bulge! Pore pressure surges to ~${s.pm.toFixed(2)} g/cm³ (source Table 3-3: 2.20–2.22), pulling collapse peaks upward (~${s.cMax.toFixed(2)} g/cm³) and compressing the margin against fracture (~${s.fm.toFixed(2)} g/cm³). Classic salt/anhydrite super-pressure zone.`,
      tone: 'danger',
    };
  }
  if (depthM < 3390) {
    return {
      title: 'Post-Salt Pressure Drop (Jeribe → Aaliji)',
      body: `Once below Lower Fars mb1, pore pressure drops steeply back toward ~${s.pm.toFixed(2)} g/cm³ and fracture steps down to ~${s.fm.toFixed(2)} g/cm³. Wellbore stays vertical (Incl ~0°). Table 3-3 highlights circulation loss risk across Jeribe–Jaddala and gas cut in Aaliji.`,
      tone: 'warning',
    };
  }
  if (depthM < 3844.7) {
    return {
      title: 'Directional Build & Tangent Section (incl. Azimth Shift)',
      body: `At ~3400 m the Figure 3-1 trace kicks off to ~${s.incl.toFixed(0)}° inclination, while the magenta "Azimth" line drops abruptly from ~360° to ~${s.az.toFixed(0)}° (flagged discrepancy vs. wellhead-to-target geometry). Pore pressure holds steady (~${s.pm.toFixed(2)} g/cm³).`,
      tone: 'info',
    };
  }
  if (depthM < 4300) {
    return {
      title: 'Second Build Into Horizontal Lateral (~88–90°)',
      body: `Inclination climbs rapidly through ~${s.incl.toFixed(0)}° toward horizontal, while fracture EMW rises sharply (~${s.fm.toFixed(2)} g/cm³) and pore pressure eases slightly (~${s.pm.toFixed(2)} g/cm³). Note: 3844.7–4203.6 m spans MB21 TVD vs. MD.`,
      tone: 'normal',
    };
  }
  return {
    title: 'Deep Horizontal Hold Tail (~4300–4875 m)',
    body: `The Figure 3-1 plot holds constant (~${s.incl.toFixed(0)}° incl, ~${s.az.toFixed(0)}° azimth, pore ~${s.pm.toFixed(2)}, fracture ~${s.fm.toFixed(2)} g/cm³) past BUCS-151H planned TD (3850.70 m TVD / 4563.87 m MD). Curves end flat at ~4875 m in the original PDF.`,
    tone: 'warning',
  };
}

const JUMP_DEPTHS = [
  { label: 'Shallow (1000 m)', d: 1000 },
  { label: 'LF Surge (2750 m)', d: 2750 },
  { label: 'Kickoff (3450 m)', d: 3450 },
  { label: 'MB21 TVD (3845 m)', d: 3845 },
  { label: 'Build (4100 m)', d: 4100 },
  { label: 'Tail (4600 m)', d: 4600 },
];

export function BoreholeStabilityView({
  anim,
  reducedMotion,
}: BoreholeStabilityViewProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [animMode, setAnimMode] = useState<'scan' | 'draw'>('scan');
  const [useAutoCursor, setUseAutoCursor] = useState<boolean>(true);
  const [manualDepthM, setManualDepthM] = useState<number>(2750);
  const [hoverDepthM, setHoverDepthM] = useState<number | null>(null);

  const [layers, setLayers] = useState({
    collapse: true,
    pore: true,
    fracture: true,
    envelopes: true,
    marginFill: true,
    angles: true,
    plannedRefs: true,
  });

  const toggleLayer = (key: keyof typeof layers) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  // Smooth continuous progress synced to global Start/Pause/Reset/Speed bar
  const cycle = reducedMotion ? 0.54 : (anim.timeSec * 0.065) % 1;
  const cursorDepthM =
    hoverDepthM !== null
      ? Math.max(125, Math.min(4875, Math.round(hoverDepthM)))
      : useAutoCursor && !reducedMotion
        ? Math.round(125 + cycle * (4875 - 125))
        : manualDepthM;

  // In 'draw' mode, reveal curves progressively down to the active cursor depth
  const revealDepthM = animMode === 'draw' ? cursorDepthM : 5000;

  // Chart layout coordinates (viewBox 920 x 560)
  const plotTop = 58;
  const plotBot = 508;
  const plotH = plotBot - plotTop;
  const strataX = 56;
  const strataW = 104;
  const emwX = 176;
  const emwW = 456;
  const angX = 656;
  const angW = 244;

  const yForD = (d: number) => plotTop + ((d - MIN_D) / (MAX_D - MIN_D)) * plotH;
  const xForEmw = (v: number) => emwX + ((v - MIN_EMW) / (MAX_EMW - MIN_EMW)) * emwW;
  const xForAng = (a: number) => angX + (a / 360) * angW;
  const dForY = (y: number) => MIN_D + ((y - plotTop) / plotH) * (MAX_D - MIN_D);

  // Precompute crisp vector SVG paths from the 191 real digitized PDF rows
  const paths = useMemo(() => {
    const pts = FIGURE_3_1_SAMPLES;
    const linePath = (fn: (p: Figure31Sample) => number, xMap: (v: number) => number) =>
      pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xMap(fn(p)).toFixed(1)} ${yForD(p.d).toFixed(1)}`)
        .join(' ');

    const envelopePoly = (
      loFn: (p: Figure31Sample) => number,
      hiFn: (p: Figure31Sample) => number,
      xMap: (v: number) => number
    ) => {
      const fwd = pts.map((p) => `${xMap(hiFn(p)).toFixed(1)},${yForD(p.d).toFixed(1)}`);
      const rev = [...pts].reverse().map((p) => `${xMap(loFn(p)).toFixed(1)},${yForD(p.d).toFixed(1)}`);
      return [...fwd, ...rev].join(' ');
    };

    return {
      collapseMed: linePath((p) => p.cm, xForEmw),
      collapseEnv: envelopePoly((p) => p.cMin, (p) => p.cMax, xForEmw),
      poreMed: linePath((p) => p.pm, xForEmw),
      poreEnv: envelopePoly((p) => p.pMin, (p) => p.pMax, xForEmw),
      fracMed: linePath((p) => p.fm, xForEmw),
      fracEnv: envelopePoly((p) => p.fMin, (p) => p.fMax, xForEmw),
      safeWindow: envelopePoly((p) => Math.max(p.pm, p.cm), (p) => p.fm, xForEmw),
      inclPath: linePath((p) => p.incl, xForAng),
      azPath: linePath((p) => p.az, xForAng),
    };
    // Coordinates are constants; rebuild only once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const live = interpolateSample(cursorDepthM);
  const ctx = lookupTable32Context(cursorDepthM);
  const insight = getEngineeringInsight(cursorDepthM, live);
  const lowerBound = Math.max(live.pm, live.cm);
  const marginEmw = Math.max(0, live.fm - lowerBound);
  const curY = yForD(cursorDepthM);
  const revealClipH = Math.max(0, yForD(revealDepthM) - plotTop + 4);

  // Pointer scrubbing on the live vector SVG
  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const py = ((e.clientY - rect.top) / rect.height) * 560;
    if (py >= plotTop && py <= plotBot) {
      setHoverDepthM(dForY(py));
    } else {
      setHoverDepthM(null);
    }
  };

  // Compass & inclination dial geometry
  const inclRad = (live.incl * Math.PI) / 180;
  const azRad = ((live.az - 90) * Math.PI) / 180;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">
              Section 3.4 — Interactive Live Figure 3-1 (“Estimated Formation Pressure”)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Redrawn from scratch as live animated 2D vectors · 191 real digitized depth bins (125–4875 m) from BUCS-151H PDF p. 21 (Printed p. 14)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`${ORIGINAL_BUCS151H_PDF_URL}#page=${FIGURE_3_1_CALIBRATION.pdfPageNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open PDF p. 21</span>
          </a>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-950/70 border border-emerald-500/40 text-[10.5px] font-bold text-emerald-300">
            <CheckCircle2 className="w-3 h-3" />
            <span>DIGITIZED FROM PDF</span>
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Controls Toolbar: Mode + Quick Jump + Curve Layer Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-semibold text-slate-400 mr-1">Mode:</span>
            {(['scan', 'draw'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setAnimMode(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  animMode === m
                    ? 'bg-sky-500 text-slate-950 border-sky-400'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {m === 'scan' ? 'Full Log + Scan Cursor' : 'Live Draw Downhole'}
              </button>
            ))}

            <span className="text-[10.5px] font-semibold text-slate-400 ml-2 mr-1">Jump:</span>
            {JUMP_DEPTHS.map((j) => (
              <button
                key={j.d}
                type="button"
                onClick={() => {
                  setUseAutoCursor(false);
                  setHoverDepthM(null);
                  setManualDepthM(j.d);
                }}
                className={`px-2 py-1 rounded-md text-[10.5px] font-semibold border transition cursor-pointer ${
                  Math.abs(cursorDepthM - j.d) < 60 && !useAutoCursor
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {j.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['collapse', 'Collapse', 'bg-blue-500'],
                ['pore', 'Pore', 'bg-amber-400'],
                ['fracture', 'Fracture', 'bg-fuchsia-500'],
                ['envelopes', 'Spike Envelopes', 'bg-slate-400'],
                ['marginFill', 'Stability Band', 'bg-emerald-400'],
                ['angles', 'Incl/Azimth', 'bg-sky-400'],
                ['plannedRefs', 'TD Lines', 'bg-rose-400'],
              ] as const
            ).map(([key, label, dot]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleLayer(key)}
                className={`px-2 py-1 rounded-md text-[10.5px] font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
                  layers[key]
                    ? 'bg-slate-800 text-white border-slate-600'
                    : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${layers[key] ? dot : 'bg-slate-700'}`} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Interactive Stage */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* FRESHLY REDRAWN LIVE VECTOR FIGURE 3-1 */}
          <div className="xl:col-span-8 bg-[#fcfbf7] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              ref={svgRef}
              viewBox="0 0 920 560"
              className="w-full h-auto block select-none cursor-crosshair"
              onPointerMove={handlePointer}
              onPointerLeave={() => setHoverDepthM(null)}
              onClick={(e) => {
                const svg = svgRef.current;
                if (!svg) return;
                const rect = svg.getBoundingClientRect();
                const py = ((e.clientY - rect.top) / rect.height) * 560;
                if (py >= plotTop && py <= plotBot) {
                  setUseAutoCursor(false);
                  setManualDepthM(Math.max(125, Math.min(4875, Math.round(dForY(py)))));
                }
              }}
              role="img"
              aria-label="Interactive live redrawn Figure 3-1 Estimated Formation Pressure built from real digitized BUCS-151H PDF data"
            >
              <defs>
                <clipPath id="fig31RevealClip">
                  <rect x={emwX - 2} y={plotTop} width={angX + angW - emwX + 4} height={revealClipH} />
                </clipPath>
                <linearGradient id="marginGrad31" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.12" />
                </linearGradient>
              </defs>

              {/* Title Bar */}
              <text x="460" y="21" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">
                Figure 3-1 — Estimated Formation Pressure &amp; Directional Profile (Live Redrawn Vector Data)
              </text>

              {/* Column Headers */}
              <text x={strataX + strataW / 2} y="46" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#334155">
                STRATA (T3-2)
              </text>
              <text x={emwX + emwW / 2} y="46" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                EMW (g/cm³)
              </text>
              <text x={angX + angW / 2} y="46" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                Angle (deg)
              </text>

              {/* Track Frames */}
              <rect x={strataX} y={plotTop} width={strataW} height={plotH} fill="#f8fafc" stroke="#334155" strokeWidth="1.2" />
              <rect x={emwX} y={plotTop} width={emwW} height={plotH} fill="#ffffff" stroke="#334155" strokeWidth="1.3" />
              <rect x={angX} y={plotTop} width={angW} height={plotH} fill="#ffffff" stroke="#334155" strokeWidth="1.3" />

              {/* Track 1: Table 3-2 Formation Column */}
              {STRATA_BANDS.map((band) => {
                const y0 = yForD(band.d0);
                const h = Math.max(4, yForD(band.d1) - y0);
                const isActive = cursorDepthM >= band.d0 && cursorDepthM < band.d1;
                return (
                  <g key={band.label}>
                    <rect
                      x={strataX}
                      y={y0}
                      width={strataW}
                      height={h}
                      fill={band.fill}
                      fillOpacity={isActive ? 1 : 0.72}
                      stroke={isActive ? '#0f172a' : '#94a3b8'}
                      strokeWidth={isActive ? 1.6 : 0.6}
                    />
                    {h >= 12 && (
                      <text
                        x={strataX + strataW / 2}
                        y={y0 + h / 2 + 3}
                        textAnchor="middle"
                        fontSize={h < 18 ? '6.6' : '7.7'}
                        fontWeight={isActive ? '800' : '700'}
                        fill={band.text}
                      >
                        {band.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Horizontal Depth Grid (0–5000 m, every 500 m) */}
              {[0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000].map((d) => {
                const y = yForD(d);
                return (
                  <g key={d}>
                    <line x1={emwX} y1={y} x2={emwX + emwW} y2={y} stroke="#e2e8f0" strokeWidth="0.9" strokeDasharray="4 4" />
                    <line x1={angX} y1={y} x2={angX + angW} y2={y} stroke="#e2e8f0" strokeWidth="0.9" strokeDasharray="4 4" />
                    <text
                      x={strataX - 7}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="8.2"
                      fontWeight={d === 2500 ? '800' : '700'}
                      fill={d === 2500 ? '#b91c1c' : '#334155'}
                      className="font-mono-tech"
                    >
                      {d === 2500 ? '2500*' : d}
                    </text>
                  </g>
                );
              })}
              <text
                x="14"
                y={plotTop + plotH / 2}
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                fill="#334155"
                transform={`rotate(-90 14 ${plotTop + plotH / 2})`}
              >
                Depth (m) — *PDF prints “500” typo
              </text>

              {/* EMW X-Axis Grid (exact original PDF ticks: 0.8 to 3.5 step 0.3) */}
              {[0.8, 1.1, 1.4, 1.7, 2.0, 2.3, 2.6, 2.9, 3.2, 3.5].map((v) => {
                const x = xForEmw(v);
                return (
                  <g key={v}>
                    <line x1={x} y1={plotTop} x2={x} y2={plotBot} stroke="#e2e8f0" strokeWidth="0.9" strokeDasharray="3 4" />
                    <text x={x} y={plotBot + 14} textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155" className="font-mono-tech">
                      {v === 2.0 ? '2' : v.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Angle X-Axis Grid (exact original PDF ticks: 0, 90, 180, 270, 360) */}
              {[0, 90, 180, 270, 360].map((a) => {
                const x = xForAng(a);
                return (
                  <g key={a}>
                    <line x1={x} y1={plotTop} x2={x} y2={plotBot} stroke="#e2e8f0" strokeWidth="0.9" strokeDasharray="3 4" />
                    <text x={x} y={plotBot + 14} textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155" className="font-mono-tech">
                      {a}°
                    </text>
                  </g>
                );
              })}

              {/* Subtle Highlight Region for Lower Fars Overpressure Zone (2410–2853 m) */}
              <rect
                x={emwX}
                y={yForD(2410.7)}
                width={emwW}
                height={yForD(2853.7) - yForD(2410.7)}
                fill="#fef2f2"
                fillOpacity="0.6"
              />

              {/* Animated Clipped Live Curves */}
              <g clipPath="url(#fig31RevealClip)">
                {/* Educational Safe Stability Corridor Fill */}
                {layers.marginFill && (
                  <polygon points={paths.safeWindow} fill="url(#marginGrad31)" />
                )}

                {/* Real Digitized Min–Max Spike Envelopes */}
                {layers.envelopes && layers.collapse && (
                  <polygon points={paths.collapseEnv} fill="#2563eb" fillOpacity="0.22" />
                )}
                {layers.envelopes && layers.pore && (
                  <polygon points={paths.poreEnv} fill="#f59e0b" fillOpacity="0.25" />
                )}
                {layers.envelopes && layers.fracture && (
                  <polygon points={paths.fracEnv} fill="#db2777" fillOpacity="0.22" />
                )}

                {/* Real Digitized Median Curve Traces */}
                {layers.collapse && (
                  <path
                    d={paths.collapseMed}
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                )}
                {layers.pore && (
                  <>
                    <path
                      d={paths.poreMed}
                      fill="none"
                      stroke="#78350f"
                      strokeWidth="3.4"
                      strokeLinejoin="round"
                      strokeOpacity="0.35"
                    />
                    <path
                      d={paths.poreMed}
                      fill="none"
                      stroke="#facc15"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </>
                )}
                {layers.fracture && (
                  <path
                    d={paths.fracMed}
                    fill="none"
                    stroke="#db2777"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                )}

                {/* Angle Panel: Real Digitized Incl & Azimth */}
                {layers.angles && (
                  <>
                    <path
                      d={paths.inclPath}
                      fill="none"
                      stroke="#1d4ed8"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d={paths.azPath}
                      fill="none"
                      stroke="#db2777"
                      strokeWidth="2.3"
                      strokeLinejoin="round"
                    />
                  </>
                )}
              </g>

              {/* Planned BUCS-151H TD Reference Lines */}
              {layers.plannedRefs && (
                <g pointerEvents="none">
                  <line
                    x1={emwX}
                    y1={yForD(3850.7)}
                    x2={angX + angW}
                    y2={yForD(3850.7)}
                    stroke="#0284c7"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                  <rect x={emwX + emwW - 118} y={yForD(3850.7) - 13} width="114" height="12" rx="2" fill="#0284c7" />
                  <text x={emwX + emwW - 61} y={yForD(3850.7) - 4} textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">
                    TD TVD: 3850.7 m
                  </text>

                  <line
                    x1={emwX}
                    y1={yForD(4563.87)}
                    x2={angX + angW}
                    y2={yForD(4563.87)}
                    stroke="#dc2626"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                  <rect x={emwX + emwW - 114} y={yForD(4563.87) - 13} width="110" height="12" rx="2" fill="#dc2626" />
                  <text x={emwX + emwW - 59} y={yForD(4563.87) - 4} textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">
                    TD MD: 4563.9 m
                  </text>
                </g>
              )}

              {/* Annotation for Overpressure Bulge */}
              <g pointerEvents="none">
                <rect x={emwX + 258} y={yForD(2580)} width="112" height="22" rx="3" fill="#ffffff" fillOpacity="0.92" stroke="#b91c1c" strokeWidth="0.9" />
                <text x={emwX + 314} y={yForD(2580) + 10} textAnchor="middle" fontSize="7" fontWeight="800" fill="#991b1b">
                  LOWER FARS SURGE
                </text>
                <text x={emwX + 314} y={yForD(2580) + 18.5} textAnchor="middle" fontSize="6.6" fill="#7f1d1d">
                  Pore ≈ 2.1–2.2 g/cm³
                </text>
              </g>

              {/* Annotation for Azimth drop */}
              {layers.angles && (
                <g pointerEvents="none">
                  <rect x={angX + 94} y={yForD(3120)} width="118" height="22" rx="3" fill="#fff1f2" stroke="#db2777" strokeWidth="0.9" />
                  <text x={angX + 153} y={yForD(3120) + 10} textAnchor="middle" fontSize="7" fontWeight="800" fill="#9d174d">
                    ~3400 m AZIMTH DROP
                  </text>
                  <text x={angX + 153} y={yForD(3120) + 18.5} textAnchor="middle" fontSize="6.5" fill="#831843">
                    360° → ~128° (flagged)
                  </text>
                </g>
              )}

              {/* Synchronized Live Depth Scan Cursor & Live Dots */}
              <g pointerEvents="none">
                <line
                  x1={strataX}
                  y1={curY}
                  x2={angX + angW}
                  y2={curY}
                  stroke="#0f172a"
                  strokeWidth="1.4"
                  strokeDasharray="6 3"
                />
                <rect x={4} y={curY - 9} width="48" height="18" rx="4" fill="#0f172a" />
                <text x={28} y={curY + 3.2} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fbbf24" className="font-mono-tech">
                  {cursorDepthM}m
                </text>

                {/* Active Value Dots on EMW Curves */}
                {layers.collapse && (
                  <circle cx={xForEmw(live.cm)} cy={curY} r="4.8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.8" />
                )}
                {layers.pore && (
                  <circle cx={xForEmw(live.pm)} cy={curY} r="5" fill="#eab308" stroke="#0f172a" strokeWidth="1.4" />
                )}
                {layers.fracture && (
                  <circle cx={xForEmw(live.fm)} cy={curY} r="4.8" fill="#db2777" stroke="#ffffff" strokeWidth="1.8" />
                )}
                {/* Active Value Dots on Angle Curves */}
                {layers.angles && (
                  <>
                    <circle cx={xForAng(live.incl)} cy={curY} r="4.6" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.6" />
                    <circle cx={xForAng(live.az)} cy={curY} r="4.6" fill="#db2777" stroke="#ffffff" strokeWidth="1.6" />
                  </>
                )}
              </g>

              {/* Bottom Crisp Legend */}
              <g transform="translate(56, 535)" fontSize="8.3" fontWeight="700" fill="#1e293b">
                <line x1="0" y1="6" x2="18" y2="6" stroke="#1d4ed8" strokeWidth="2.8" />
                <text x="23" y="9">Collapse (“Callapse”)</text>

                <line x1="138" y1="6" x2="156" y2="6" stroke="#eab308" strokeWidth="3.2" />
                <text x="161" y="9">Pore pressure</text>

                <line x1="252" y1="6" x2="270" y2="6" stroke="#db2777" strokeWidth="2.8" />
                <text x="275" y="9">Fracture pressure</text>

                <rect x="386" y="1" width="16" height="10" fill="url(#marginGrad31)" stroke="#10b981" strokeWidth="0.9" />
                <text x="407" y="9">Visual Margin (Concept)</text>

                <line x1="546" y1="6" x2="564" y2="6" stroke="#1d4ed8" strokeWidth="2.6" />
                <text x="569" y="9">Incl (0–90°)</text>

                <line x1="648" y1="6" x2="666" y2="6" stroke="#db2777" strokeWidth="2.6" />
                <text x="671" y="9">Azimth (0–360°)</text>
              </g>
            </svg>
            <div className="px-3.5 py-2 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
              <span>
                Move mouse over the chart to inspect any depth, or click to lock cursor ·{' '}
                <strong className="text-sky-300">191 real digitized bins</strong>
              </span>
              <a
                href={`${ORIGINAL_BUCS151H_PDF_URL}#page=${FIGURE_3_1_CALIBRATION.pdfPageNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Source PDF p. 21</span>
              </a>
            </div>
          </div>

          {/* RIGHT LIVE TELEMETRY, COMPASS & LOGICAL INSIGHT PANEL */}
          <div className="xl:col-span-4 space-y-3">
            {/* Live Cursor & Depth Slider */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono-tech text-slate-400">Active Depth</div>
                  <div className="text-xl font-extrabold font-mono-tech text-amber-300">
                    {cursorDepthM} m
                  </div>
                </div>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={useAutoCursor}
                    onChange={(e) => {
                      setUseAutoCursor(e.target.checked);
                      if (e.target.checked) setHoverDepthM(null);
                    }}
                    className="accent-sky-500"
                  />
                  <span>Auto scan</span>
                </label>
              </div>

              <input
                type="range"
                min={125}
                max={4875}
                step={25}
                value={cursorDepthM}
                onChange={(e) => {
                  setUseAutoCursor(false);
                  setHoverDepthM(null);
                  setManualDepthM(Number(e.target.value));
                }}
                className="w-full accent-amber-500"
              />

              {/* Matching Formation & Source Risk */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{ctx.strata}</span>
                  <span className="text-[10px] font-mono-tech text-emerald-400">Table 3-2 / 3-3</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{ctx.lithology}</p>
                {cursorDepthM <= 3850.7 && (
                  <div className="text-[10.5px] text-amber-300 pt-0.5">
                    Table 3-3 Coeff: <strong>{ctx.pressureRow.coeffDisplay}</strong> · Risk: {ctx.pressureRow.risk}
                  </div>
                )}
              </div>
            </div>

            {/* Live Digitized Numeric Readings */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Live Curve Readings (EMW g/cm³)</span>
                <span className="text-[9.5px] font-mono-tech text-slate-400">Median [Envelope]</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-blue-950/35 border border-blue-500/35 rounded-lg p-2">
                  <div className="text-[10px] font-semibold text-blue-300">Collapse</div>
                  <div className="text-sm font-extrabold font-mono-tech text-white mt-0.5">
                    {live.cm.toFixed(2)}
                  </div>
                  <div className="text-[9px] font-mono-tech text-blue-300/80">
                    [{live.cMin.toFixed(2)}–{live.cMax.toFixed(2)}]
                  </div>
                </div>
                <div className="bg-amber-950/35 border border-amber-500/35 rounded-lg p-2">
                  <div className="text-[10px] font-semibold text-amber-300">Pore</div>
                  <div className="text-sm font-extrabold font-mono-tech text-white mt-0.5">
                    {live.pm.toFixed(2)}
                  </div>
                  <div className="text-[9px] font-mono-tech text-amber-300/80">
                    [{live.pMin.toFixed(2)}–{live.pMax.toFixed(2)}]
                  </div>
                </div>
                <div className="bg-fuchsia-950/35 border border-fuchsia-500/35 rounded-lg p-2">
                  <div className="text-[10px] font-semibold text-fuchsia-300">Fracture</div>
                  <div className="text-sm font-extrabold font-mono-tech text-white mt-0.5">
                    {live.fm.toFixed(2)}
                  </div>
                  <div className="text-[9px] font-mono-tech text-fuchsia-300/80">
                    [{live.fMin.toFixed(2)}–{live.fMax.toFixed(2)}]
                  </div>
                </div>
              </div>

              {/* Educational Visual Margin Gauge */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Visual EMW Gap (Frac − max(Pore, Col))</span>
                  <span className="font-mono-tech font-bold text-emerald-300">
                    {marginEmw.toFixed(2)} g/cm³
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      marginEmw < 0.7 ? 'bg-rose-500' : marginEmw < 1.2 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, (marginEmw / 2.4) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Live Directional Dials (Inclination Tilt + Azimuth Compass) */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Compass className="w-4 h-4 text-sky-400" />
                <span>Live Directional Attitude (from Figure 3-1)</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {/* Inclination Arc */}
                <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-2 flex flex-col items-center">
                  <svg viewBox="0 0 110 78" className="w-24 h-16">
                    <path d="M 20 12 A 54 54 0 0 1 74 66" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                    <line x1="20" y1="12" x2="20" y2="66" stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />
                    <line x1="20" y1="12" x2="74" y2="12" stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />
                    <line
                      x1="20"
                      y1="12"
                      x2={20 + Math.sin(inclRad) * 52}
                      y2={12 + Math.cos(inclRad) * 52}
                      stroke="#38bdf8"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <circle cx="20" cy="12" r="4.5" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
                    <text x="20" y="75" textAnchor="middle" fontSize="8" fill="#94a3b8">0°</text>
                    <text x="88" y="15" textAnchor="start" fontSize="8" fill="#94a3b8">90°</text>
                  </svg>
                  <div className="text-[10px] text-slate-400">Inclination</div>
                  <div className="text-sm font-extrabold font-mono-tech text-sky-300">
                    {live.incl.toFixed(1)}°
                  </div>
                </div>

                {/* Azimuth Compass */}
                <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-2 flex flex-col items-center">
                  <svg viewBox="0 0 100 84" className="w-24 h-16">
                    <circle cx="50" cy="42" r="32" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
                    <text x="50" y="18" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#94a3b8">N</text>
                    <text x="76" y="45" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">E</text>
                    <text x="50" y="70" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">S</text>
                    <text x="24" y="45" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">W</text>
                    <line
                      x1="50"
                      y1="42"
                      x2={50 + Math.cos(azRad) * 24}
                      y2={42 + Math.sin(azRad) * 24}
                      stroke="#e879f9"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <circle cx="50" cy="42" r="3.5" fill="#ffffff" />
                  </svg>
                  <div className="text-[10px] text-slate-400">Azimth (PDF)</div>
                  <div className="text-sm font-extrabold font-mono-tech text-fuchsia-300">
                    {live.az.toFixed(1)}°
                  </div>
                </div>
              </div>
            </div>

            {/* Logical Plain-Language Depth Insight */}
            <div
              className={`rounded-xl p-3.5 border text-xs leading-relaxed space-y-1 ${
                insight.tone === 'danger'
                  ? 'bg-rose-950/40 border-rose-500/45 text-rose-100'
                  : insight.tone === 'warning'
                    ? 'bg-amber-950/40 border-amber-500/45 text-amber-100'
                    : insight.tone === 'info'
                      ? 'bg-sky-950/40 border-sky-500/45 text-sky-100'
                      : 'bg-emerald-950/40 border-emerald-500/45 text-emerald-100'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>{insight.title}</span>
              </div>
              <p className="text-[11px] opacity-95">{insight.body}</p>
            </div>
          </div>
        </div>

        {/* Source Notes & Discrepancies */}
        <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-300">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Source Digitization Honesty &amp; Original PDF Discrepancies</span>
            </span>
            <span className="text-[10px] font-mono-tech text-slate-400">
              Educational reconstruction — not operational mud-weight guidance
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
            {FIGURE_3_1_OBSERVATIONS.map((obs) => (
              <div
                key={obs.id}
                className={`rounded-lg p-2.5 border text-[11px] leading-relaxed ${
                  obs.severity === 'discrepancy'
                    ? 'bg-rose-950/30 border-rose-500/35 text-rose-100'
                    : obs.severity === 'typo'
                      ? 'bg-amber-950/30 border-amber-500/35 text-amber-100'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="font-bold mb-0.5">{obs.label}</div>
                <p className="opacity-90">{obs.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
