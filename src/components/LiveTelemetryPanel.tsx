import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { SimulationSnapshot, TelemetrySample, TrendDirection } from '../types/module01';

interface LiveTelemetryPanelProps {
  snapshot: SimulationSnapshot;
}

interface ArcGaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  accentColor: string;
  trend?: TrendDirection;
  subtitle: string;
}

function ArcGauge({ label, value, min, max, unit, accentColor, trend, subtitle }: ArcGaugeProps) {
  const clamped = Math.max(min, Math.min(max, value));
  const frac = (clamped - min) / (max - min);
  // Semicircle from -135 deg to +135 deg (270 deg sweep)
  const angleDeg = -135 + frac * 270;
  const cx = 100;
  const cy = 96;
  const r = 68;
  const circumference = 2 * Math.PI * r;
  const arcSpan = circumference * (270 / 360);
  const dashOffset = arcSpan * (1 - frac);

  const trendBadge =
    trend === 'rising' ? (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-rose-400">
        <ArrowUpRight className="w-3.5 h-3.5" />
        Rising
      </span>
    ) : trend === 'falling' ? (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-400">
        <ArrowDownRight className="w-3.5 h-3.5" />
        Falling
      </span>
    ) : trend === 'stable' ? (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400">
        <ArrowRight className="w-3.5 h-3.5" />
        Stable
      </span>
    ) : null;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <span className="text-[10px] font-mono-tech text-sky-400">SIMULATED</span>
      </div>

      <svg viewBox="0 0 200 148" className="w-full max-w-[200px] mx-auto mt-1" aria-hidden="true">
        {/* Track arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#1e293b"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${arcSpan} ${circumference}`}
          transform={`rotate(135 ${cx} ${cy})`}
        />
        {/* Active arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={accentColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${arcSpan} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(135 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 180ms ease-out' }}
        />
        {/* Needle */}
        <g transform={`rotate(${angleDeg} ${cx} ${cy})`} style={{ transition: 'transform 180ms ease-out' }}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 54} stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5.5" fill={accentColor} stroke="#0f172a" strokeWidth="2" />
        </g>

        {/* Value Readout */}
        <text
          x={cx}
          y={128}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="21"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
        >
          {value.toFixed(max <= 100 ? 1 : 0)}
        </text>
        <text x={cx} y={143} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
          {unit} ({min}–{max})
        </text>
      </svg>

      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] pt-2 border-t border-slate-800/80">
        <span className="text-slate-400 truncate">{subtitle}</span>
        {trendBadge}
      </div>
    </div>
  );
}

interface LineChartProps {
  title: string;
  unit: string;
  color: string;
  min: number;
  max: number;
  samples: TelemetrySample[];
  accessor: (s: TelemetrySample) => number;
}

function TimeSeriesChart({ title, unit, color, min, max, samples, accessor }: LineChartProps) {
  const w = 480;
  const h = 152;
  const padL = 44;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const minT = samples.length > 0 ? samples[0].timeSec : 0;
  const maxT = samples.length > 1 ? samples[samples.length - 1].timeSec : minT + 10;
  const spanT = Math.max(1, maxT - minT);

  const toX = (t: number) => padL + ((t - minT) / spanT) * innerW;
  const toY = (v: number) => padT + (1 - (Math.max(min, Math.min(max, v)) - min) / (max - min)) * innerH;

  const linePts = samples.map((s) => `${toX(s.timeSec).toFixed(1)},${toY(accessor(s)).toFixed(1)}`).join(' ');
  const areaPts =
    samples.length > 1
      ? `${toX(samples[0].timeSec).toFixed(1)},${(padT + innerH).toFixed(1)} ${linePts} ${toX(
          samples[samples.length - 1].timeSec
        ).toFixed(1)},${(padT + innerH).toFixed(1)}`
      : '';

  const last = samples[samples.length - 1];
  const yTicks = [min, (min + max) / 2, max];

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="text-xs font-semibold text-white">
          {title} <span className="text-slate-400 font-normal">({unit}) vs. Simulated Time</span>
        </div>
        <span className="text-[11px] font-mono-tech font-bold" style={{ color }}>
          {last ? `${accessor(last).toFixed(max <= 100 ? 1 : 0)} ${unit}` : `— ${unit}`} · SIMULATED
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label={`${title} versus simulated time chart`}>
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={padL} y1={toY(tick)} x2={w - padR} y2={toY(tick)} stroke="#1e293b" strokeWidth="1" />
            <text
              x={padL - 6}
              y={toY(tick) + 3.5}
              textAnchor="end"
              fill="#64748b"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {Math.round(tick)}
            </text>
          </g>
        ))}

        {/* Event Markers */}
        {samples.map((s, idx) =>
          s.eventTag ? (
            <g key={`${s.timeSec}-${idx}`}>
              <line
                x1={toX(s.timeSec)}
                y1={padT}
                x2={toX(s.timeSec)}
                y2={padT + innerH}
                stroke="rgba(245, 158, 11, 0.4)"
                strokeDasharray="3 3"
              />
              <text
                x={toX(s.timeSec) + 2}
                y={padT - 5}
                fill="#fbbf24"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {s.eventTag}
              </text>
            </g>
          ) : null
        )}

        {areaPts && <polygon points={areaPts} fill={color} fillOpacity="0.14" />}
        {linePts && (
          <polyline
            points={linePts}
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {last && (
          <circle
            cx={toX(last.timeSec)}
            cy={toY(accessor(last))}
            r="4"
            fill={color}
            stroke="#0f172a"
            strokeWidth="1.5"
          />
        )}

        {/* X Axis timestamps */}
        <text x={padL} y={h - 6} fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          {minT.toFixed(0)} s
        </text>
        <text x={w - padR} y={h - 6} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          {maxT.toFixed(0)} s
        </text>
      </svg>
    </div>
  );
}

export function LiveTelemetryPanel({ snapshot }: LiveTelemetryPanelProps) {
  const tempColor =
    snapshot.tempTrend === 'rising'
      ? '#f43f5e'
      : snapshot.tempTrend === 'falling'
        ? '#38bdf8'
        : '#f59e0b';

  const levelPct = Math.max(10, Math.min(95, snapshot.pitLevelPct));

  return (
    <div className="space-y-4">
      {/* Data Integrity Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-mono-tech font-bold text-sky-400 mr-2">SIMULATED</span>
          <span className="text-slate-300">
            Demonstration data stream only — BUCS-151H PDF does not supply live temperature or pressure time-series measurements.
          </span>
        </div>
        <span className="text-amber-400 font-semibold whitespace-nowrap">
          State: {snapshot.systemStatusLabel}
        </span>
      </div>

      {/* Animated Gauges Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <ArcGauge
          label="Fluid Temperature"
          value={snapshot.temperatureC}
          min={20}
          max={80}
          unit="°C"
          accentColor={tempColor}
          trend={snapshot.tempTrend}
          subtitle={`Trend reacts to scenario events`}
        />

        <ArcGauge
          label="Standpipe Pressure"
          value={snapshot.pressurePsi}
          min={0}
          max={3000}
          unit="psi"
          accentColor="#38bdf8"
          trend={snapshot.pressureTrend}
          subtitle="Pump hydraulic demo readout"
        />

        {/* Animated Flow Rate Indicator */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Simulated Flow Rate</span>
            <span className="text-[10px] font-mono-tech text-sky-400">SIMULATED</span>
          </div>

          <div className="my-3 text-center">
            <div className="text-3xl font-bold font-mono-tech text-cyan-400">
              {snapshot.flowGpm.toFixed(0)}
              <span className="text-xs text-slate-400 ml-1.5">GPM</span>
            </div>
            <div className="mt-3 relative h-8 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden flex items-center px-2">
              <div
                className="absolute inset-y-0 left-0 bg-cyan-500/20 transition-all duration-200"
                style={{ width: `${Math.min(100, (snapshot.flowGpm / 750) * 100)}%` }}
              />
              <svg viewBox="0 0 220 24" className="relative w-full h-5" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <g key={idx}>
                    <polyline
                      points="0,4 10,12 0,20"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      transform={`translate(${idx * 38}, 0)`}
                    >
                      {snapshot.status === 'running' && (
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          from={`${idx * 38} 0`}
                          to={`${idx * 38 + 38} 0`}
                          dur={`${Math.max(0.35, 1.4 - snapshot.flowGpm / 650)}s`}
                          repeatCount="indefinite"
                        />
                      )}
                    </polyline>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>Directional mud loop</span>
            <span className="font-mono-tech text-slate-300">{Math.round((snapshot.flowGpm / 750) * 100)}% cap.</span>
          </div>
        </div>

        {/* Transparent Vertical Schematic Mud Pit Fluid Level */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Active Mud Pit Level</span>
            <span className="text-[10px] font-mono-tech text-sky-400">SIMULATED</span>
          </div>

          <div className="my-2 flex items-center justify-center gap-4">
            <div className="relative w-16 h-24 rounded-lg border-2 border-sky-500/70 bg-slate-900 overflow-hidden">
              <div
                className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-sky-700 to-sky-400/85 transition-all duration-300"
                style={{ height: `${levelPct}%` }}
              >
                <div className="w-full h-1 bg-sky-200/75" />
              </div>
              <div className="absolute inset-y-0 right-1 flex flex-col justify-between py-1 text-[8px] font-mono-tech text-slate-400 pointer-events-none">
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl font-bold font-mono-tech text-sky-300">
                {snapshot.pitLevelPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-400 max-w-[110px] leading-snug">
                Moves inversely with active pipe displacement
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>Schematic Tank</span>
            <span className="font-mono-tech text-slate-300">Cycle {Math.round(snapshot.trajectoryProgress * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Animated Time-Series Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <TimeSeriesChart
          title="Temperature"
          unit="°C"
          color={tempColor}
          min={20}
          max={80}
          samples={snapshot.history}
          accessor={(s) => s.temperatureC}
        />
        <TimeSeriesChart
          title="Standpipe Pressure"
          unit="psi"
          color="#38bdf8"
          min={0}
          max={3000}
          samples={snapshot.history}
          accessor={(s) => s.pressurePsi}
        />
      </div>

      {/* Simulated Event & Flow Progress Bar */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">
            Active Event Explanation (Temperature &amp; Pressure Response)
          </span>
          <span className="font-mono-tech text-amber-400">
            Trajectory Cycle: {Math.round(snapshot.trajectoryProgress * 100)}%
          </span>
        </div>
        <p className="text-xs text-slate-300">{snapshot.lastEventMessage}</p>
        <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-150"
            style={{ width: `${Math.round(snapshot.trajectoryProgress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
