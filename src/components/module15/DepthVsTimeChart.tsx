import { useState } from 'react';
import { TrendingDown } from 'lucide-react';
import type { M15ComputedOperation, M15DurationBasis } from '../../types/module15';

interface DepthVsTimeChartProps {
  operations: M15ComputedOperation[];
  totalPlannedDays: number;
  totalSimDays: number;
  currentDay: number;
  basis: M15DurationBasis;
  onSelectOp: (opNo: number) => void;
}

const KEY_NODES = [
  { opNo: 2, label: '121 m' },
  { opNo: 6, label: '2178.7 m' },
  { opNo: 13, label: '2826.5 m' },
  { opNo: 22, label: 'KOP 3350 m' },
  { opNo: 26, label: '4203.6 m' },
  { opNo: 32, label: 'TD 4563.9 m' },
];

export function DepthVsTimeChart({
  operations,
  totalPlannedDays,
  totalSimDays,
  currentDay,
  basis,
  onSelectOp,
}: DepthVsTimeChartProps) {
  const [hoveredOpNo, setHoveredOpNo] = useState<number | null>(null);

  const maxDays = Math.max(95, Math.ceil((Math.max(totalPlannedDays, totalSimDays) + 4) / 10) * 10);
  const maxDepth = 5000;

  const padL = 48;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const W = 540;
  const H = 250;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (day: number) => padL + (day / maxDays) * plotW;
  const yOf = (depth: number) => padT + (depth / maxDepth) * plotH;

  const plannedPath = operations
    .map((op, i) => `${i === 0 ? 'M' : 'L'} ${xOf(op.plannedEndDay).toFixed(1)} ${yOf(op.depthMdM).toFixed(1)}`)
    .join(' ');

  const simPath = operations
    .map((op, i) => `${i === 0 ? 'M' : 'L'} ${xOf(op.simEndDay).toFixed(1)} ${yOf(op.depthMdM).toFixed(1)}`)
    .join(' ');

  const hasDelay = totalSimDays > totalPlannedDays + 0.01;

  // Interpolate active bit position on simulated curve
  const activePos = (() => {
    for (let i = 0; i < operations.length; i++) {
      const op = operations[i];
      if (currentDay <= op.simEndDay) {
        const prevDepth = i === 0 ? 0 : operations[i - 1].depthMdM;
        const frac =
          op.simDurationDays <= 0
            ? 1
            : Math.max(0, Math.min(1, (currentDay - op.simStartDay) / op.simDurationDays));
        return {
          day: currentDay,
          depth: prevDepth + (op.depthMdM - prevDepth) * frac,
          op,
        };
      }
    }
    const last = operations[operations.length - 1];
    return { day: last.simEndDay, depth: last.depthMdM, op: last };
  })();

  const hoveredOp = hoveredOpNo !== null ? operations.find((o) => o.no === hoveredOpNo) ?? null : null;

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
      <div className="px-3.5 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-white">
          <TrendingDown className="w-4 h-4 text-amber-300" />
          <span>Depth vs. Time Plan (Figure 15-1 Model)</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono-tech">
          <span className="text-amber-300 flex items-center gap-1">
            <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Planned ({basis === 'source-com-days' ? '86 d' : '87 d'})
          </span>
          {hasDelay && (
            <span className="text-rose-400 flex items-center gap-1">
              <span className="w-3 h-0.5 bg-rose-400 inline-block" /> Simulated ({totalSimDays.toFixed(1)} d)
            </span>
          )}
        </div>
      </div>

      <div className="p-2.5 bg-[#070e1c]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="BUCS-151H Depth versus Time drilling curve">
          {/* Horizontal depth grid */}
          {[0, 1000, 2000, 3000, 4000, 5000].map((d) => (
            <g key={d}>
              <line x1={padL} y1={yOf(d)} x2={W - padR} y2={yOf(d)} stroke="#1e293b" strokeWidth="1" />
              <text x={padL - 6} y={yOf(d) + 3} fontSize="9" fill="#94a3b8" textAnchor="end" fontFamily="monospace">
                {d}
              </text>
            </g>
          ))}

          {/* Vertical time grid */}
          {Array.from({ length: Math.floor(maxDays / 10) + 1 }, (_, i) => i * 10).map((day) => (
            <g key={day}>
              <line x1={xOf(day)} y1={padT} x2={xOf(day)} y2={H - padB} stroke="#1e293b" strokeWidth="1" />
              <text x={xOf(day)} y={H - padB + 13} fontSize="9" fill="#94a3b8" textAnchor="middle" fontFamily="monospace">
                {day}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth="1.3" />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth="1.3" />

          {/* Planned Baseline Curve */}
          <path
            d={plannedPath}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={hasDelay ? 2 : 2.6}
            strokeDasharray={hasDelay ? '5 3' : undefined}
            strokeOpacity={hasDelay ? 0.85 : 1}
          />

          {/* Simulated Curve (if delays exist) */}
          {hasDelay && (
            <path d={simPath} fill="none" stroke="#f87171" strokeWidth="2.6" />
          )}

          {/* Live Playhead Vertical Guide */}
          <line
            x1={xOf(activePos.day)}
            y1={padT}
            x2={xOf(activePos.day)}
            y2={H - padB}
            stroke="#22d3ee"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />

          {/* Key Depth Nodes */}
          {KEY_NODES.map((n) => {
            const op = operations.find((o) => o.no === n.opNo);
            if (!op) return null;
            const cx = xOf(hasDelay ? op.simEndDay : op.plannedEndDay);
            const cy = yOf(op.depthMdM);
            const isAbove = n.opNo === 26 || n.opNo === 32 || n.opNo === 13;
            return (
              <g
                key={n.opNo}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredOpNo(n.opNo)}
                onMouseLeave={() => setHoveredOpNo(null)}
                onClick={() => onSelectOp(n.opNo)}
              >
                <circle cx={cx} cy={cy} r="4.2" fill={hasDelay ? '#f87171' : '#fbbf24'} stroke="#0f172a" strokeWidth="1.4" />
                <text
                  x={n.opNo === 32 ? cx - 6 : cx + 5}
                  y={isAbove ? cy - 8 : cy + 12}
                  fontSize="8.5"
                  fill="#fde68a"
                  fontFamily="monospace"
                  fontWeight="700"
                  textAnchor={n.opNo === 32 ? 'end' : 'start'}
                >
                  {n.label}
                </text>
              </g>
            );
          })}

          {/* Animated Active Simulated Marker */}
          <circle
            cx={xOf(activePos.day)}
            cy={yOf(activePos.depth)}
            r="5.5"
            fill="#22d3ee"
            stroke="#0f172a"
            strokeWidth="1.6"
          />

          {/* Axis Titles */}
          <text x={padL + plotW / 2} y={H - 6} fontSize="10" fill="#cbd5e1" textAnchor="middle" fontWeight="600">
            Cumulative Time (Days)
          </text>
          <text
            x={14}
            y={padT + plotH / 2}
            fontSize="10"
            fill="#cbd5e1"
            textAnchor="middle"
            fontWeight="600"
            transform={`rotate(-90 14 ${padT + plotH / 2})`}
          >
            Measured Depth (m)
          </text>

          {/* Dynamic Hover Readout */}
          {hoveredOp && (
            <g pointerEvents="none">
              <rect x={padL + 8} y={padT + 4} width="235" height="20" rx="4" fill="#0f172a" fillOpacity="0.94" stroke="#22d3ee" strokeOpacity="0.6" />
              <text x={padL + 15} y={padT + 17} fontSize="8.8" fill="#e0f2fe" fontFamily="monospace">
                Op {hoveredOp.no}: D{hoveredOp.simEndDay.toFixed(2)} · {hoveredOp.depthMdM} m MD
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
