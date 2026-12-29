import { useState } from 'react';
import { Gauge, Thermometer } from 'lucide-react';
import { PRESSURE_TEMP_FACTS } from '../../data/bucs151hModule02Data';
import type { GeoAnimState } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface PressureTempVisualizerProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

function GaugeArc({
  value,
  min,
  max,
  color,
  label,
  subLabel,
}: {
  value: number;
  min: number;
  max: number;
  color: string;
  label: string;
  subLabel: string;
}) {
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = 64;
  const cx = 86;
  const cy = 82;
  const startAngle = Math.PI;
  const endAngle = 0;
  const angle = startAngle + (endAngle - startAngle) * ratio;
  const needleX = cx + (r - 10) * Math.cos(angle);
  const needleY = cy - (r - 10) * Math.sin(angle);
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - ratio);

  return (
    <svg viewBox="0 0 172 108" className="w-full max-w-[200px] mx-auto block select-none">
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="#1e293b"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={arcLen}
        strokeDashoffset={dashOffset}
      />
      <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill="#f8fafc" />
      <text x={cx} y={cy - 20} textAnchor="middle" fontSize="20" fontWeight="800" fill="#ffffff" className="font-mono-tech">
        {label}
      </text>
      <text x={cx} y="99" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#94a3b8">
        {subLabel}
      </text>
    </svg>
  );
}

export function PressureTempVisualizer({ anim, reducedMotion }: PressureTempVisualizerProps) {
  const [selectedGradient, setSelectedGradient] = useState<number>(2.25);
  const [surfaceRefTempDemo, setSurfaceRefTempDemo] = useState<number>(25); // Clearly tagged SIMULATED demo baseline

  const phase = reducedMotion ? 0 : anim.timeSec;
  // Animated conceptual probe scanning down to ~3850 m TVD (BUCS-151H planned depth context)
  const depthScanRatio = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(phase * 0.7 - Math.PI / 2));
  const currentDemoDepthM = depthScanRatio * 3850.7;
  const demoDeltaT = (selectedGradient * currentDemoDepthM) / 100;
  const demoTempAtDepth = surfaceRefTempDemo + demoDeltaT;

  // Animated pressure coefficient sweep strictly between 1.15 (initial) and 0.93 (current MB21)
  const pSweep = 0.5 + 0.5 * Math.sin(phase * 0.85 - Math.PI / 2);
  const visualCoeff =
    PRESSURE_TEMP_FACTS.initialPressureCoeff -
    (PRESSURE_TEMP_FACTS.initialPressureCoeff - PRESSURE_TEMP_FACTS.currentPressureCoeff) * pSweep;

  const endMinX = 64 + (PRESSURE_TEMP_FACTS.tempGradientMin / 3.2) * 250;
  const endMaxX = 64 + (PRESSURE_TEMP_FACTS.tempGradientMax / 3.2) * 250;
  const endSelX = 64 + (selectedGradient / 3.2) * 250;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Visual 5 — Animated Temperature Gradient (1.6–2.9 °C/100 m) */}
      <section className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm font-bold text-white">
                Visual 5 — Temperature Gradient Visualizer (Section 2.2.2)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Source gradient range: <strong className="text-amber-300 font-mono-tech">1.6–2.9 °C/100 m</strong> (“normal temperature system”)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <DataTagText category="SOURCE INFORMATION" compact />
            <span className="text-slate-600">·</span>
            <DataTagText category="SIMULATED" />
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-2">
            <svg viewBox="0 0 470 250" className="w-full h-auto block select-none">
              <defs>
                <linearGradient id="thermalColGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="35%" stopColor="#34d399" />
                  <stop offset="68%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
                <linearGradient id="envelopeFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.28" />
                </linearGradient>
              </defs>

              {/* Left vertical thermal rock strip */}
              <rect x="20" y="24" width="28" height="196" rx="4" fill="url(#thermalColGrad)" stroke="#64748b" strokeWidth="1" />
              <text x="34" y="15" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#94a3b8">
                HEAT
              </text>

              {/* Depth grid */}
              {[0, 1000, 2000, 3000, 3850].map((d) => {
                const y = 24 + (d / 3850.7) * 196;
                return (
                  <g key={d}>
                    <line x1="64" y1={y} x2="365" y2={y} stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="58" y={y + 3} textAnchor="end" fontSize="8.5" fill="#94a3b8" className="font-mono-tech">
                      {d}
                    </text>
                  </g>
                );
              })}

              {/* Envelope polygon representing 1.6–2.9 °C/100 m range (normalized slope visualization) */}
              <polygon
                points={`64,24 ${endMaxX},220 ${endMinX},220`}
                fill="url(#envelopeFill)"
              />
              {/* Min & Max envelope lines */}
              <line x1="64" y1="24" x2={endMinX} y2="220" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 4" />
              <line x1="64" y1="24" x2={endMaxX} y2="220" stroke="#f97316" strokeWidth="1.5" strokeDasharray="5 4" />

              {/* Selected gradient line */}
              <line x1="64" y1="24" x2={endSelX} y2="220" stroke="#fbbf24" strokeWidth="2.8" />

              {/* Animated conceptual probe point */}
              <circle
                cx={64 + (endSelX - 64) * depthScanRatio}
                cy={24 + 196 * depthScanRatio}
                r="6"
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <line
                x1="48"
                y1={24 + 196 * depthScanRatio}
                x2={64 + (endSelX - 64) * depthScanRatio}
                y2={24 + 196 * depthScanRatio}
                stroke="#f8fafc"
                strokeWidth="1"
                strokeDasharray="2 2"
              />

              {/* End labels */}
              <text x={endMinX} y="236" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#38bdf8" className="font-mono-tech">
                1.6 °C/100m
              </text>
              <text x={endMaxX} y="236" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fb923c" className="font-mono-tech">
                2.9 °C/100m
              </text>

              {/* Right live readout box inside SVG */}
              <g transform="translate(372, 34)">
                <rect width="88" height="176" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                <text x="44" y="20" textAnchor="middle" fontSize="8" fontWeight="700" fill="#38bdf8">
                  SIMULATED
                </text>
                <text x="44" y="32" textAnchor="middle" fontSize="7.5" fill="#94a3b8">
                  Demo Readout
                </text>
                <line x1="10" y1="40" x2="78" y2="40" stroke="#334155" strokeWidth="1" />

                <text x="44" y="58" textAnchor="middle" fontSize="7.5" fill="#94a3b8">
                  Probe Depth
                </text>
                <text x="44" y="73" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff" className="font-mono-tech">
                  {Math.round(currentDemoDepthM)} m
                </text>

                <text x="44" y="96" textAnchor="middle" fontSize="7.5" fill="#94a3b8">
                  Selected Grad
                </text>
                <text x="44" y="111" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fbbf24" className="font-mono-tech">
                  {selectedGradient.toFixed(2)}
                </text>
                <text x="44" y="122" textAnchor="middle" fontSize="7" fill="#94a3b8">
                  °C / 100 m
                </text>

                <text x="44" y="142" textAnchor="middle" fontSize="7.5" fill="#94a3b8">
                  Demo Est. T
                </text>
                <text x="44" y="159" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#fb7185" className="font-mono-tech">
                  {demoTempAtDepth.toFixed(1)} °C
                </text>
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-300 font-semibold">Gradient (Source Range)</span>
                <span className="font-mono-tech text-amber-300 font-bold">{selectedGradient.toFixed(2)} °C/100 m</span>
              </div>
              <input
                type="range"
                min={PRESSURE_TEMP_FACTS.tempGradientMin}
                max={PRESSURE_TEMP_FACTS.tempGradientMax}
                step={0.05}
                value={selectedGradient}
                onChange={(e) => setSelectedGradient(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[10px] font-mono-tech text-slate-500">
                <span>1.6 min</span>
                <span>2.9 max</span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-300 font-semibold">Surface Baseline (Demo)</span>
                <span className="font-mono-tech text-sky-400 font-bold">{surfaceRefTempDemo} °C</span>
              </div>
              <input
                type="range"
                min={15}
                max={40}
                step={1}
                value={surfaceRefTempDemo}
                onChange={(e) => setSurfaceRefTempDemo(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
              <div className="text-[10px] text-sky-400/90">
                SIMULATED assumption only — not a measured PDF value.
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            {PRESSURE_TEMP_FACTS.note}
          </p>
        </div>
      </section>

      {/* Visual 6 — Pressure Coefficient Comparison (1.15 vs ≈ 0.93) */}
      <section className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-white">
                Visual 6 — Pressure Coefficient Comparison
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Initial Mishrif (1.15) vs. Current MB21 (≈ 0.93)
            </p>
          </div>
          <DataTagText category="SOURCE INFORMATION" compact />
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
              <GaugeArc
                value={PRESSURE_TEMP_FACTS.initialPressureCoeff}
                min={0.6}
                max={1.4}
                color="#10b981"
                label="1.15"
                subLabel="Initial Mishrif"
              />
              <div className="text-[10px] font-mono-tech text-emerald-400 mt-1">
                SOURCE · OVERPRESSURED
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
              <GaugeArc
                value={PRESSURE_TEMP_FACTS.currentPressureCoeff}
                min={0.6}
                max={1.4}
                color="#f59e0b"
                label="≈ 0.93"
                subLabel="Current MB21"
              />
              <div className="text-[10px] font-mono-tech text-amber-400 mt-1">
                SOURCE · DECLINING
              </div>
            </div>
          </div>

          {/* Animated conceptual transition between the ONLY TWO reported points */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Conceptual Transition Between Reported Points</span>
              <DataTagText category="CONCEPTUAL" />
            </div>
            <div className="relative h-6 bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-100"
                style={{ width: `${Math.max(10, ((visualCoeff - 0.6) / 0.8) * 100)}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-3 text-[11px] font-mono-tech font-bold text-white drop-shadow">
                <span>1.15 → {visualCoeff.toFixed(2)} → ≈ 0.93</span>
              </div>
            </div>
            <div className="flex justify-between text-[10.5px] font-mono-tech text-slate-400">
              <span>Net Change: −0.22 ratio</span>
              <span>Hydrostatic ref = 1.00</span>
            </div>
          </div>

          <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-3 text-[11px] text-amber-200 leading-relaxed">
            <strong>Data Integrity Note:</strong> Only two source values are reported (Initial Mishrif = <strong>1.15</strong>; Current MB21 ≈ <strong>0.93</strong>). No intermediate calendar dates or continuous historical depletion curve are invented.
          </div>
        </div>
      </section>
    </div>
  );
}
