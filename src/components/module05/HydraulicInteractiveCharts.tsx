import { useState } from 'react';
import { Activity, BarChart3, Info, Play, Pause, RotateCcw } from 'lucide-react';
import { HYDRAULIC_SECTIONS } from '../../data/bucs151hModule05Data';
import type {
  HydraulicSectionId,
  Module05AnimState,
} from '../../types/module05';
import { HydraulicTagBadge } from './HydraulicTagBadge';

interface HydraulicInteractiveChartsProps {
  sectionId: HydraulicSectionId;
  mode: 'both' | 'pressure' | 'velocity';
  chartAnim: Module05AnimState;
  reducedMotion: boolean;
  onToggleChartAnim: () => void;
  onResetChartAnim: () => void;
  onChangeChartSpeed: (spd: number) => void;
}

// Qualitative conceptual SVG curve paths strictly mirroring the visual structure of the source charts
// (NO invented numerical readings are emitted or displayed — strictly tagged CONCEPTUAL VISUALIZATION)
const PRESSURE_PATHS_85: Record<string, string> = {
  max_pump: 'M 72 34 L 548 34',
  system_loss: 'M 72 152 L 156 146 L 245 140 L 298 134 L 320 144 L 408 136 L 452 136 L 548 122',
  string_loss: 'M 72 214 L 180 202 L 300 189 L 420 176 L 548 164',
  annulus_loss: 'M 72 216 L 152 221 L 298 224 L 322 238 L 415 240 L 452 246 L 548 247',
  bit_loss: 'M 72 260 L 290 257 L 548 253',
};

const PRESSURE_PATHS_60: Record<string, string> = {
  max_pump: 'M 72 34 L 548 34',
  system_loss: 'M 72 154 L 160 140 L 250 124 L 340 106 L 430 88 L 468 79',
  string_loss: 'M 72 190 L 160 176 L 250 162 L 340 146 L 430 130 L 468 122',
  annulus_loss: 'M 72 262 L 468 260',
  bit_loss: 'M 72 261 L 260 258 L 468 256',
};

// Conceptual step-profile X positions reflecting the qualitative stair-step shape of the source AV charts
function buildAvStepPath(baseX: number, bump1: number, dip: number, isSixInch: boolean): string {
  if (!isSixInch) {
    return `M ${baseX} 34 L ${baseX} 122 L ${baseX + bump1} 122 L ${baseX + bump1} 145 L ${baseX - dip} 145 L ${baseX - dip} 178 L ${baseX - dip * 0.4} 178 L ${baseX - dip * 0.4} 254 L ${baseX} 254`;
  }
  return `M ${baseX} 34 L ${baseX} 120 L ${baseX + bump1} 120 L ${baseX + bump1} 142 L ${baseX - dip} 142 L ${baseX - dip} 170 L ${baseX + bump1 * 2.2} 170 L ${baseX + bump1 * 2.2} 254`;
}

function getDashArray(style: string): string | undefined {
  if (style === 'dashed') return '7 4';
  if (style === 'dotted') return '2 4';
  if (style === 'dashdot') return '7 3 2 3';
  return undefined;
}

export function HydraulicInteractiveCharts({
  sectionId,
  mode,
  chartAnim,
  reducedMotion,
  onToggleChartAnim,
  onResetChartAnim,
  onChangeChartSpeed,
}: HydraulicInteractiveChartsProps) {
  const sec = HYDRAULIC_SECTIONS[sectionId];
  const isSixInch = sectionId === 'hyd-6-0';

  const [selectedPressureId, setSelectedPressureId] = useState<string>('system_loss');
  const [selectedAvId, setSelectedAvId] = useState<string>(isSixInch ? 'q_080' : 'q_155');

  const effectiveAvId = sec.annularVelocityLegend.some((c) => c.id === selectedAvId)
    ? selectedAvId
    : sec.annularVelocityLegend[1]?.id ?? sec.annularVelocityLegend[0].id;

  const activePressureCurve =
    sec.pressureLossLegend.find((c) => c.id === selectedPressureId) ?? sec.pressureLossLegend[0];
  const activeAvCurve =
    sec.annularVelocityLegend.find((c) => c.id === effectiveAvId) ?? sec.annularVelocityLegend[0];

  // Progressive drawing reveal (0 -> 1 loop cleanly) controlled independently from circulation anim
  const progress = reducedMotion ? 1 : Math.min(1, ((chartAnim.timeSec * 0.28) % 1.25));
  const revealFactor = progress > 1 ? 1 : progress;
  const dashLength = 700;
  const revealOffset = dashLength * (1 - revealFactor);

  const pPaths = isSixInch ? PRESSURE_PATHS_60 : PRESSURE_PATHS_85;
  const minCleanX = isSixInch ? 528 : 434;

  // Map qualitative X positions across the SVG width for each pump-rate curve
  const avProfiles = sec.annularVelocityLegend.map((curve, idx) => {
    if (curve.isCritical) {
      const cx = isSixInch ? 426 : 464;
      return {
        curve,
        d: isSixInch
          ? `M ${cx} 34 L ${cx} 122 L ${cx + 6} 122 L ${cx + 6} 142 L ${cx - 16} 142 L ${cx - 16} 170 L ${cx + 12} 170 L ${cx + 12} 254`
          : `M ${cx} 34 L ${cx} 122 L ${cx + 7} 122 L ${cx + 7} 145 L ${cx - 12} 145 L ${cx - 12} 254`,
      };
    }
    const startX = isSixInch ? 112 + idx * 34 : 98 + idx * 24;
    const bump = isSixInch ? 12 : 16;
    const dip = isSixInch ? 16 : 14;
    return {
      curve,
      d: buildAvStepPath(startX, bump, dip, isSixInch),
    };
  });

  return (
    <div className="space-y-4">
      {/* Independent Chart Animation Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white">
          <BarChart3 className="w-4 h-4 text-violet-400" />
          <span>Interactive Conceptual Curve Explorer — {sec.shortLabel}</span>
          <HydraulicTagBadge category="CONCEPTUAL VISUALIZATION" compact />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleChartAnim}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition ${
              chartAnim.running
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {chartAnim.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{chartAnim.running ? 'Pause Charts' : 'Play Charts'}</span>
          </button>
          <button
            type="button"
            onClick={onResetChartAnim}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay</span>
          </button>
          {[0.5, 1, 2].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => onChangeChartSpeed(spd)}
              className={`px-2 py-1 rounded-md text-[10.5px] font-mono-tech font-semibold cursor-pointer ${
                chartAnim.speed === spd
                  ? 'bg-violet-500/20 text-violet-200 border border-violet-400/60'
                  : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              {spd === 0.5 ? 'Slow' : spd === 1 ? 'Normal' : 'Fast'}
            </button>
          ))}
        </div>
      </div>

      {/* Zero-Fabrication Notice */}
      <div className="bg-slate-950 border border-violet-500/35 rounded-xl px-3.5 py-2 flex items-start gap-2 text-[11px] text-slate-300">
        <Info className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
        <span>
          These interactive curves illustrate the qualitative shape and legend structure of the original BUCS-151H charts for educational highlighting — <strong className="text-violet-200">no numerical coordinates are guessed from image pixels</strong>. Refer directly to the cropped original Landmark charts for exact axis readings.
        </span>
      </div>

      <div className={`grid grid-cols-1 ${mode === 'both' ? 'xl:grid-cols-2' : ''} gap-4`}>
        {/* ===================== CHART A: PRESSURE LOSS VS PUMP RATE ===================== */}
        {(mode === 'both' || mode === 'pressure') && (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-white">
                  Chart A — Pressure Loss vs. Pump Rate ({sec.shortLabel})
                </h4>
                <p className="text-[10.5px] font-mono-tech text-slate-400">
                  X: Pump Rate (m³/min) [{sec.pumpRateMaxLabel}] · Y: Pressure Loss (kPa) [{sec.pressureAxisMaxLabel}]
                </p>
              </div>
              <HydraulicTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>

            <div className="bg-[#070d19] border border-slate-800 rounded-xl p-2 overflow-x-auto">
              <svg viewBox="0 0 580 300" className="w-full h-auto min-w-[440px]">
                {/* Grid */}
                {[34, 80, 126, 172, 218, 264].map((y) => (
                  <line key={y} x1="72" y1={y} x2="548" y2={y} stroke="#1e293b" strokeWidth="0.8" />
                ))}
                {[72, 151, 230, 310, 389, 468, 548].map((x) => (
                  <line key={x} x1={x} y1="26" x2={x} y2="264" stroke="#1e293b" strokeWidth="0.8" />
                ))}

                {/* Axes */}
                <line x1="72" y1="26" x2="72" y2="264" stroke="#64748b" strokeWidth="1.5" />
                <line x1="72" y1="264" x2="548" y2="264" stroke="#64748b" strokeWidth="1.5" />

                {/* Axis Titles */}
                <text x="310" y="290" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
                  Pump Rate (m³/min)
                </text>
                <text
                  x="22"
                  y="148"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                  transform="rotate(-90 22 148)"
                >
                  Pressure Loss (kPa)
                </text>

                {/* Max Pump red tint band */}
                <rect x="72" y="26" width="476" height="8" fill="#ef4444" opacity="0.22" />

                {/* Minimum Cleaning Flow Rate vertical reference line (VERIFIED from source chart!) */}
                <line
                  x1={minCleanX}
                  y1="26"
                  x2={minCleanX}
                  y2="264"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text
                  x={minCleanX - 5}
                  y="246"
                  textAnchor="end"
                  fill="#fde68a"
                  fontSize="8.2"
                  fontFamily="monospace"
                  transform={`rotate(-90 ${minCleanX - 5} 246)`}
                >
                  Min Cleaning Q = {sec.minCleaningFlowRateM3Min.toFixed(4)} m³/min
                </text>

                {/* Interactive Curves */}
                {sec.pressureLossLegend.map((curve) => {
                  const d = pPaths[curve.id];
                  if (!d) return null;
                  const isSel = selectedPressureId === curve.id;
                  return (
                    <path
                      key={curve.id}
                      d={d}
                      fill="none"
                      stroke={curve.colorHex}
                      strokeWidth={isSel ? 3.8 : 1.7}
                      opacity={isSel ? 1 : 0.35}
                      strokeDasharray={dashLength}
                      strokeDashoffset={isSel ? revealOffset : 0}
                      className="cursor-pointer transition-opacity duration-200"
                      onClick={() => setSelectedPressureId(curve.id)}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Selectable Legend Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {sec.pressureLossLegend.map((curve) => {
                const isSel = selectedPressureId === curve.id;
                return (
                  <button
                    key={curve.id}
                    type="button"
                    onClick={() => setSelectedPressureId(curve.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-2 transition cursor-pointer ${
                      isSel
                        ? 'bg-slate-800 text-white border-white/60'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-3.5 h-1 rounded-full shrink-0" style={{ backgroundColor: curve.colorHex }} />
                    <span>{curve.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Curve Explanation */}
            <div
              className="rounded-xl border bg-slate-950 p-3 space-y-1 text-xs"
              style={{ borderColor: `${activePressureCurve.colorHex}66` }}
            >
              <div className="font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activePressureCurve.colorHex }} />
                <span>{activePressureCurve.label}</span>
              </div>
              <p className="text-slate-300 leading-relaxed">{activePressureCurve.descriptionEn}</p>
              <p className="text-sky-200/90 leading-relaxed" dir="rtl">{activePressureCurve.descriptionAr}</p>
            </div>
          </section>
        )}

        {/* ===================== CHART B: ANNULAR VELOCITY VS DEPTH ===================== */}
        {(mode === 'both' || mode === 'velocity') && (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Chart B — Annular Velocity vs. Depth ({sec.shortLabel})</span>
                </h4>
                <p className="text-[10.5px] font-mono-tech text-slate-400">
                  X: Annular Velocity (m/min) [{sec.annularAxisRangeLabel}] · Y: Distance along String (m) [{sec.depthAxisRangeLabel}]
                </p>
              </div>
              <HydraulicTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>

            <div className="bg-[#070d19] border border-slate-800 rounded-xl p-2 overflow-x-auto">
              <svg viewBox="0 0 580 300" className="w-full h-auto min-w-[440px]">
                {/* Grid */}
                {[34, 78, 122, 166, 210, 254].map((y) => (
                  <line key={y} x1="72" y1={y} x2="548" y2={y} stroke="#1e293b" strokeWidth="0.8" />
                ))}
                {[72, 151, 230, 310, 389, 468, 548].map((x) => (
                  <line key={x} x1={x} y1="26" x2={x} y2="264" stroke="#1e293b" strokeWidth="0.8" />
                ))}

                {/* Ground level top line */}
                <line x1="72" y1="34" x2="548" y2="34" stroke="#3b82f6" strokeWidth="1.2" opacity="0.7" />
                <text x="76" y="29" fill="#93c5fd" fontSize="8" fontFamily="monospace">
                  Ground Level = 0.00 m
                </text>

                {/* Axes */}
                <line x1="72" y1="26" x2="72" y2="264" stroke="#64748b" strokeWidth="1.5" />
                <line x1="72" y1="264" x2="548" y2="264" stroke="#64748b" strokeWidth="1.5" />

                <text x="310" y="290" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
                  Annular Velocity (m/min)
                </text>
                <text
                  x="22"
                  y="148"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                  transform="rotate(-90 22 148)"
                >
                  Distance along String (m)
                </text>

                {/* Step profiles */}
                {avProfiles.map(({ curve, d }) => {
                  const isSel = effectiveAvId === curve.id;
                  const isCrit = Boolean(curve.isCritical);
                  return (
                    <path
                      key={curve.id}
                      d={d}
                      fill="none"
                      stroke={curve.colorHex}
                      strokeWidth={isSel ? 3.5 : isCrit ? 2.6 : 1.5}
                      strokeDasharray={isSel ? undefined : getDashArray(curve.lineStyle)}
                      opacity={isSel ? 1 : isCrit ? 0.85 : 0.35}
                      className="cursor-pointer transition-opacity duration-200"
                      onClick={() => setSelectedAvId(curve.id)}
                    />
                  );
                })}

                {/* Highlighted animated depth scanner traveling along selected curve */}
                {!reducedMotion && (
                  <line
                    x1="72"
                    y1={34 + revealFactor * 220}
                    x2="548"
                    y2={34 + revealFactor * 220}
                    stroke={activeAvCurve.colorHex}
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.5"
                    pointerEvents="none"
                  />
                )}
              </svg>
            </div>

            {/* Selectable Pump-Rate Curve Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {sec.annularVelocityLegend.map((curve) => {
                const isSel = effectiveAvId === curve.id;
                return (
                  <button
                    key={curve.id}
                    type="button"
                    onClick={() => setSelectedAvId(curve.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-2 transition cursor-pointer ${
                      isSel
                        ? 'bg-slate-800 text-white border-white/60'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-3.5 h-1 rounded-full shrink-0" style={{ backgroundColor: curve.colorHex }} />
                    <span>{curve.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Curve Info */}
            <div
              className="rounded-xl border bg-slate-950 p-3 space-y-1 text-xs"
              style={{ borderColor: `${activeAvCurve.colorHex}66` }}
            >
              <div className="font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeAvCurve.colorHex }} />
                <span>{activeAvCurve.label}</span>
                {activeAvCurve.isCritical && (
                  <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/50 text-rose-300">
                    SOURCE REFERENCE
                  </span>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed">{activeAvCurve.descriptionEn}</p>
              <p className="text-emerald-200/90 leading-relaxed" dir="rtl">{activeAvCurve.descriptionAr}</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
