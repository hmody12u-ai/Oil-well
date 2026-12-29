import { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { M13_INTEGRITY_COMPONENTS, MODULE13_META } from '../../data/bucs151hModule13Data';
import type { M13AnimState } from '../../types/module13';
import { M13AnimationControls } from './M13AnimationControls';
import { M13TagBadge } from './M13TagBadge';

interface PressureIntegrityPanelProps {
  reducedMotion: boolean;
}

type CurveMode = 'holding' | 'drop';

export function PressureIntegrityPanel({ reducedMotion }: PressureIntegrityPanelProps) {
  const [curveMode, setCurveMode] = useState<CurveMode>('holding');
  const [selectedCompIdx, setSelectedCompIdx] = useState(0);
  const [anim, setAnim] = useState<M13AnimState>({
    running: !reducedMotion,
    speed: 1,
    timeSec: 0,
    progress: 0,
  });

  useEffect(() => {
    if (reducedMotion) setAnim((p) => ({ ...p, running: false }));
  }, [reducedMotion]);

  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setAnim((p) => ({
        ...p,
        timeSec: p.timeSec + dt * p.speed,
        progress: (p.progress + dt * p.speed * 0.18) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  // Normalized conceptual curve y-values (0..100, higher = more normalized pressure)
  const buildPath = (mode: CurveMode, progressLimit: number) => {
    const pts: string[] = [];
    const steps = 40;
    const maxStep = Math.max(1, Math.round(steps * progressLimit));
    for (let i = 0; i <= maxStep; i++) {
      const u = i / steps;
      const x = 54 + u * 446;
      let val = 0;
      if (u < 0.22) {
        val = (u / 0.22) * 0.72;
      } else if (u < 0.78) {
        const h = (u - 0.22) / 0.56;
        val = mode === 'holding' ? 0.72 - Math.sin(h * Math.PI) * 0.008 : 0.72 - Math.pow(h, 1.35) * 0.34;
      } else {
        const r = (u - 0.78) / 0.22;
        const start = mode === 'holding' ? 0.72 : 0.38;
        val = start * (1 - r);
      }
      const y = 196 - val * 145;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const p = anim.timeSec < 0.05 ? 1 : anim.progress < 0.06 ? 0.06 : anim.progress;
  const currentNorm =
    p < 0.22
      ? (p / 0.22) * 0.72
      : p < 0.78
        ? curveMode === 'holding'
          ? 0.72
          : 0.72 - Math.pow((p - 0.22) / 0.56, 1.35) * 0.34
        : (curveMode === 'holding' ? 0.72 : 0.38) * (1 - (p - 0.78) / 0.22);

  const needleAngle = -115 + currentNorm * 230;
  const selectedComp = M13_INTEGRITY_COMPONENTS[selectedCompIdx] ?? M13_INTEGRITY_COMPONENTS[0];

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
              <span>Pressure Integrity Concepts (Qualitative Only)</span>
              <M13TagBadge category="EDUCATIONAL CONCEPT" compact />
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Conceptual overview of how pressure-barrier integrity is framed in wellhead engineering. Operational test pressures, hold durations, and acceptance drop limits are excluded.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-amber-300 bg-amber-950/35 border border-amber-500/40 px-2.5 py-1 rounded-lg">
            {MODULE13_META.gaugeDisclaimer}
          </span>
        </div>

        {/* Conceptual Distinction Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[11px] font-bold text-cyan-300">Rated-Pressure Designation</div>
            <p className="text-slate-300 leading-relaxed">
              The manufacturer design class printed on a wellhead or BOP housing (for example, the source-listed 14 MPa, 35 MPa, and 70 MPa class designations).
            </p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[11px] font-bold text-emerald-300">Test-Pressure Concept</div>
            <p className="text-slate-300 leading-relaxed">
              A controlled conceptual verification check confirming sealing elements, flanges, and casings maintain containment without relying on live well pressure.
            </p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[11px] font-bold text-amber-300">Holding vs. Pressure Drop</div>
            <p className="text-slate-300 leading-relaxed">
              A flat normalized trend illustrates stable sealing containment, whereas a declining curve illustrates conceptual leakage, compressibility, or seal seating issues.
            </p>
          </div>
        </div>

        <M13AnimationControls
          label="Qualitative Response Curve"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={() => setAnim((prev) => ({ ...prev, running: true }))}
          onPause={() => setAnim((prev) => ({ ...prev, running: false }))}
          onReset={() => setAnim({ running: !reducedMotion, speed: 1, timeSec: 0, progress: 0 })}
          onSpeed={(speed) => setAnim((prev) => ({ ...prev, speed }))}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCurveMode('holding')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition ${
              curveMode === 'holding'
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Pressure-Holding Concept</span>
          </button>
          <button
            type="button"
            onClick={() => setCurveMode('drop')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition ${
              curveMode === 'drop'
                ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Pressure-Drop Concept</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
          {/* Qualitative SVG Response Graph */}
          <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl p-2 overflow-hidden">
            <svg
              viewBox="0 0 540 230"
              className="w-full h-auto block"
              role="img"
              aria-label="Qualitative normalized pressure integrity concept curve"
            >
              {/* Grid lines */}
              {[60, 100, 140, 180].map((y) => (
                <line key={y} x1="54" y1={y} x2="500" y2={y} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              ))}
              {/* Axes */}
              <line x1="54" y1="30" x2="54" y2="196" stroke="#64748b" strokeWidth="1.5" />
              <line x1="54" y1="196" x2="505" y2="196" stroke="#64748b" strokeWidth="1.5" />
              {/* Phase shading */}
              <rect x="54" y="34" width="98" height="162" fill="#0ea5e9" fillOpacity="0.06" />
              <rect x="152" y="34" width="250" height="162" fill={curveMode === 'holding' ? '#10b981' : '#f43f5e'} fillOpacity="0.06" />
              <rect x="402" y="34" width="98" height="162" fill="#64748b" fillOpacity="0.06" />
              <text x="103" y="47" fill="#7dd3fc" fontSize="9.5" textAnchor="middle" fontWeight="600">BUILD-UP</text>
              <text x="277" y="47" fill={curveMode === 'holding' ? '#6ee7b7' : '#fda4af'} fontSize="9.5" textAnchor="middle" fontWeight="600">
                {curveMode === 'holding' ? 'STABLE HOLD CONCEPT' : 'DECLINING TREND CONCEPT'}
              </text>
              <text x="451" y="47" fill="#cbd5e1" fontSize="9.5" textAnchor="middle" fontWeight="600">RELEASE</text>

              {/* Ghost reference line */}
              <path
                d={buildPath(curveMode, 1)}
                fill="none"
                stroke={curveMode === 'holding' ? '#10b981' : '#f43f5e'}
                strokeOpacity="0.25"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Animated trace */}
              <path
                d={buildPath(curveMode, p)}
                fill="none"
                stroke={curveMode === 'holding' ? '#34d399' : '#fb7185'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Moving indicator dot */}
              <circle
                cx={54 + p * 446}
                cy={196 - currentNorm * 145}
                r="5.5"
                fill={curveMode === 'holding' ? '#34d399' : '#fb7185'}
                stroke="#0f172a"
                strokeWidth="2"
              />

              {/* Qualitative axis labels (NO numeric pressure or time values) */}
              <text x="280" y="218" fill="#94a3b8" fontSize="10" textAnchor="middle">
                Normalized Elapsed Time (Qualitative — No Field Duration)
              </text>
              <text
                x="18"
                y="115"
                fill="#94a3b8"
                fontSize="10"
                textAnchor="middle"
                transform="rotate(-90 18 115)"
              >
                Normalized Pressure (Conceptual)
              </text>
              <text x="48" y="64" fill="#64748b" fontSize="8.5" textAnchor="end">High</text>
              <text x="48" y="130" fill="#64748b" fontSize="8.5" textAnchor="end">Mid</text>
              <text x="48" y="196" fill="#64748b" fontSize="8.5" textAnchor="end">Zero</text>
            </svg>
          </div>

          {/* Illustrative Gauge */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 text-center">
            <div className="text-[10px] font-mono-tech text-amber-300 font-bold leading-snug">
              {MODULE13_META.gaugeDisclaimer}
            </div>
            <svg viewBox="0 0 180 140" className="w-40 h-auto block" role="img" aria-label="Illustrative conceptual gauge">
              <circle cx="90" cy="88" r="56" fill="#0f172a" stroke="#334155" strokeWidth="5" />
              <path
                d="M 46 116 A 52 52 0 1 1 134 116"
                fill="none"
                stroke={curveMode === 'holding' ? '#10b981' : '#f43f5e'}
                strokeWidth="6"
                strokeOpacity="0.35"
              />
              <g transform={`rotate(${needleAngle} 90 88)`}>
                <line x1="90" y1="88" x2="90" y2="42" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
              </g>
              <circle cx="90" cy="88" r="6" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
              <text x="90" y="120" fill="#94a3b8" fontSize="8.5" textAnchor="middle" fontWeight="700">
                CONCEPT ONLY
              </text>
              <text x="48" y="108" fill="#64748b" fontSize="7.5" textAnchor="middle">LOW</text>
              <text x="132" y="108" fill="#64748b" fontSize="7.5" textAnchor="middle">HIGH</text>
            </svg>
            <div className="text-[11px] text-slate-400">
              {curveMode === 'holding'
                ? 'Needle stabilizes at illustrative level to depict seal integrity.'
                : 'Needle declines qualitatively to depict loss of containment.'}
            </div>
          </div>
        </div>
      </div>

      {/* 7 Component Integrity Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-white">Containment Boundary Components (7 Elements)</h4>
          <M13TagBadge category="EDUCATIONAL CONCEPT" compact />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 text-xs">
          {M13_INTEGRITY_COMPONENTS.map((comp, idx) => {
            const active = idx === selectedCompIdx;
            return (
              <button
                key={comp.name}
                type="button"
                onClick={() => setSelectedCompIdx(idx)}
                className={`text-left bg-slate-950 border rounded-xl p-3 space-y-1.5 transition cursor-pointer ${
                  active ? 'border-cyan-400/70 bg-slate-900/80' : 'border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="text-[10px] font-mono-tech text-cyan-300">Barrier {idx + 1}</div>
                <div className="font-bold text-white">{comp.name}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{comp.whyImportant}</p>
              </button>
            );
          })}
        </div>
        <div className="bg-slate-950 border border-cyan-500/35 rounded-xl px-3.5 py-2.5 text-xs text-slate-200">
          <strong className="text-cyan-300">{selectedComp.name}:</strong> {selectedComp.conceptNote}
        </div>
      </div>
    </div>
  );
}
