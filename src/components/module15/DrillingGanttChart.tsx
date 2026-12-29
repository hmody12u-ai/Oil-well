import { useMemo } from 'react';
import { Diamond, Flag, GitCommitHorizontal } from 'lucide-react';
import { M15_MILESTONES, M15_PHASES } from '../../data/bucs151hModule15Data';
import type {
  M15ComputedOperation,
  M15DurationBasis,
  M15OperationStatus,
} from '../../types/module15';

interface DrillingGanttChartProps {
  operations: M15ComputedOperation[];
  visibleOps: M15ComputedOperation[];
  totalPlannedDays: number;
  totalSimDays: number;
  currentDay: number;
  zoom: number;
  basis: M15DurationBasis;
  showMilestones: boolean;
  showDetailedOps: boolean;
  selectedOpNo: number | null;
  activeOpNo: number;
  onSelectOp: (opNo: number) => void;
  onSeekDay: (day: number) => void;
}

const STATUS_BAR_COLORS: Record<M15OperationStatus, string> = {
  Planned: '#3b82f6',
  'In Progress': '#f59e0b',
  Completed: '#10b981',
  Delayed: '#ef4444',
};

const PHASE_ROW_H = 44; // h-11
const OPS_DIVIDER_H = 24; // h-6
const OP_ROW_H = 34; // h-[34px]

export function DrillingGanttChart({
  operations,
  visibleOps,
  totalPlannedDays,
  totalSimDays,
  currentDay,
  zoom,
  basis,
  showMilestones,
  showDetailedOps,
  selectedOpNo,
  activeOpNo,
  onSelectOp,
  onSeekDay,
}: DrillingGanttChartProps) {
  const maxAxisDays = Math.max(90, Math.ceil((Math.max(totalPlannedDays, totalSimDays) + 2) / 5) * 5);
  const trackMinWidth = Math.round(980 * zoom);

  // Day tick marks adapt smoothly to zoom
  const tickStep = zoom >= 2.5 ? 2 : zoom >= 1.5 ? 5 : 10;
  const ticks = useMemo(() => {
    const arr: number[] = [];
    for (let d = 0; d <= maxAxisDays; d += tickStep) arr.push(d);
    if (arr[arr.length - 1] !== maxAxisDays) arr.push(maxAxisDays);
    return arr;
  }, [maxAxisDays, tickStep]);

  const activePhaseId = useMemo(() => {
    const refOp = operations.find((o) => o.no === (selectedOpNo ?? activeOpNo));
    return refOp?.phaseId ?? M15_PHASES[0].id;
  }, [operations, selectedOpNo, activeOpNo]);

  // Phase rollup rows built strictly from full operations list
  const phaseRows = useMemo(() => {
    return M15_PHASES.map((ph) => {
      const ops = operations.filter((o) => o.phaseId === ph.id);
      const plannedStart = ops.length ? ops[0].plannedStartDay : 0;
      const plannedEnd = ops.length ? ops[ops.length - 1].plannedEndDay : 0;
      const simStart = ops.length ? ops[0].simStartDay : 0;
      const simEnd = ops.length ? ops[ops.length - 1].simEndDay : 0;
      const hasDelay = ops.some((o) => o.simDelayHours > 0 || o.status === 'Delayed');
      const allDone = ops.length > 0 && ops.every((o) => o.status === 'Completed');
      const anyActive = ops.some((o) => o.status === 'In Progress');
      const firstOpNo = ops[0]?.no ?? 1;
      const totalHrs = ops.reduce((s, o) => s + o.hours, 0);
      const delayHrs = ops.reduce((s, o) => s + o.simDelayHours, 0);
      return {
        phase: ph,
        plannedStart,
        plannedEnd,
        simStart,
        simEnd,
        hasDelay,
        allDone,
        anyActive,
        firstOpNo,
        totalHrs,
        delayHrs,
      };
    });
  }, [operations]);

  const toPct = (day: number) => Math.max(0, Math.min(100, (day / maxAxisDays) * 100));
  const toX = (day: number) => (Math.max(0, Math.min(maxAxisDays, day)) / maxAxisDays) * trackMinWidth;

  // Height of the SVG connector layer spanning phase rows + optional detailed operation rows
  const totalBodyH =
    phaseRows.length * PHASE_ROW_H +
    (showDetailedOps ? OPS_DIVIDER_H + visibleOps.length * OP_ROW_H : 0);

  // Finish-to-Start elbow connector lines for phase transitions
  const phaseConnectors = useMemo(() => {
    const paths: Array<{ key: string; d: string; color: string }> = [];
    for (let i = 0; i < phaseRows.length - 1; i++) {
      const a = phaseRows[i];
      const b = phaseRows[i + 1];
      const x1 = toX(a.simEnd);
      const y1 = i * PHASE_ROW_H + PHASE_ROW_H * 0.5;
      const x2 = toX(b.simStart);
      const y2 = (i + 1) * PHASE_ROW_H + PHASE_ROW_H * 0.5;
      const midY = (i + 1) * PHASE_ROW_H;
      const d =
        Math.abs(x2 - x1) < 2
          ? `M ${x1.toFixed(1)} ${(y1 + 9).toFixed(1)} L ${x1.toFixed(1)} ${(y2 - 9).toFixed(1)}`
          : `M ${x1.toFixed(1)} ${(y1 + 9).toFixed(1)} L ${x1.toFixed(1)} ${midY.toFixed(1)} L ${x2.toFixed(1)} ${midY.toFixed(1)} L ${x2.toFixed(1)} ${(y2 - 9).toFixed(1)}`;
      paths.push({
        key: `ph-${a.phase.id}-${b.phase.id}`,
        d,
        color: b.hasDelay ? '#f87171' : '#38bdf8',
      });
    }
    return paths;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseRows, maxAxisDays, trackMinWidth]);

  // Finish-to-Start elbow connector lines for consecutive sequential visible operations
  const opConnectors = useMemo(() => {
    if (!showDetailedOps || visibleOps.length < 2) return [];
    const baseOffset = phaseRows.length * PHASE_ROW_H + OPS_DIVIDER_H;
    const paths: Array<{ key: string; d: string; active: boolean; delayed: boolean }> = [];
    for (let i = 0; i < visibleOps.length - 1; i++) {
      const a = visibleOps[i];
      const b = visibleOps[i + 1];
      // Only link truly consecutive Table 15-1 ops so filtered subsets don't draw misleading jumps
      if (b.no !== a.no + 1) continue;
      const x1 = toX(a.simEndDay);
      const y1 = baseOffset + i * OP_ROW_H + OP_ROW_H * 0.5;
      const x2 = toX(b.simStartDay);
      const y2 = baseOffset + (i + 1) * OP_ROW_H + OP_ROW_H * 0.5;
      const active = selectedOpNo === a.no || selectedOpNo === b.no;
      const delayed = a.simDelayHours > 0 || b.simDelayHours > 0;
      const d =
        Math.abs(x2 - x1) < 2
          ? `M ${x1.toFixed(1)} ${(y1 + 8).toFixed(1)} L ${x1.toFixed(1)} ${(y2 - 8).toFixed(1)}`
          : `M ${x1.toFixed(1)} ${(y1 + 8).toFixed(1)} L ${x1.toFixed(1)} ${(baseOffset + (i + 1) * OP_ROW_H).toFixed(1)} L ${x2.toFixed(1)} ${(baseOffset + (i + 1) * OP_ROW_H).toFixed(1)} L ${x2.toFixed(1)} ${(y2 - 8).toFixed(1)}`;
      paths.push({ key: `op-${a.no}-${b.no}`, d, active, delayed });
    }
    return paths;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDetailedOps, visibleOps, phaseRows.length, selectedOpNo, maxAxisDays, trackMinWidth]);

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeekDay(Number((ratio * maxAxisDays).toFixed(2)));
  };

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <GitCommitHorizontal className="w-4 h-4 text-cyan-300 shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            Interactive Drilling Schedule Gantt Chart — Tier 2
          </span>
          <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35">
            {basis === 'source-com-days' ? 'Source Com. Days: 86.00 d' : 'Calculated Hours/24: 87.00 d'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono-tech text-slate-300">
          <span className="text-cyan-300 font-bold">
            Playhead: Day {currentDay.toFixed(2)} / {totalSimDays.toFixed(2)} d
          </span>
          {totalSimDays > totalPlannedDays + 0.01 && (
            <span className="text-rose-400 font-bold">
              +{(totalSimDays - totalPlannedDays).toFixed(2)} d Schedule Slip
            </span>
          )}
        </div>
      </div>

      {/* Scrollable Horizontal Gantt Container */}
      <div className="overflow-x-auto bg-[#070e1c]">
        <div className="flex min-w-max">
          {/* Left Sticky Label Column */}
          <div className="sticky left-0 z-30 w-[220px] sm:w-[290px] shrink-0 bg-slate-950 border-r border-slate-800">
            <div className="h-9 px-2.5 flex items-center justify-between border-b border-slate-800 text-[10px] font-mono-tech text-slate-400 font-semibold">
              <span>Phase / Operation (Table 15-1)</span>
              <span>Dur / MD</span>
            </div>

            {/* Phase Summary Labels */}
            {phaseRows.map((row) => {
              const isActivePhase = row.phase.id === activePhaseId;
              return (
                <button
                  key={row.phase.id}
                  type="button"
                  onClick={() => onSelectOp(row.firstOpNo)}
                  style={{ height: PHASE_ROW_H }}
                  className={`w-full px-2.5 border-b border-slate-800/70 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                    isActivePhase
                      ? 'bg-cyan-500/15 border-l-2 border-l-cyan-400'
                      : 'hover:bg-slate-900/90 border-l-2 border-l-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-5 h-5 rounded-full text-[10px] font-mono-tech font-bold text-slate-950 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: row.phase.accentColor }}
                    >
                      {row.phase.order}
                    </span>
                    <div className="min-w-0">
                      <div className={`text-[11px] font-bold truncate ${isActivePhase ? 'text-cyan-200' : 'text-white'}`}>
                        {row.phase.shortTitle}
                      </div>
                      <div className="text-[9px] font-mono-tech text-slate-400 truncate">
                        {row.phase.opRangeLabel} · {row.totalHrs}h
                        {row.delayHrs > 0 && (
                          <span className="text-rose-400 ml-1">+{row.delayHrs}h NPT</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-[9.5px] font-mono-tech text-slate-300 shrink-0">
                    {row.phase.targetDepthMdM}m
                  </span>
                </button>
              );
            })}

            {/* Detailed 33 Table 15-1 Operation Labels */}
            {showDetailedOps && (
              <>
                <div
                  style={{ height: OPS_DIVIDER_H }}
                  className="px-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[9.5px] font-mono-tech text-cyan-300 font-bold"
                >
                  <span>ALL OPERATIONS ({visibleOps.length} / {operations.length})</span>
                  <span className="text-slate-500">Click to jump</span>
                </div>
                {visibleOps.map((op) => {
                  const isSel = selectedOpNo === op.no;
                  const isPlayheadOp = activeOpNo === op.no;
                  return (
                    <button
                      key={op.no}
                      type="button"
                      onClick={() => onSelectOp(op.no)}
                      style={{ height: OP_ROW_H }}
                      className={`w-full px-2.5 border-b border-slate-800/50 flex items-center justify-between gap-1.5 text-left transition cursor-pointer ${
                        isSel
                          ? 'bg-cyan-500/20 text-white border-l-2 border-l-cyan-400'
                          : isPlayheadOp
                            ? 'bg-amber-500/10 text-amber-100 border-l-2 border-l-amber-400'
                            : 'hover:bg-slate-900/70 text-slate-300 border-l-2 border-l-transparent'
                      }`}
                      title={`#${op.no} ${op.operation} (${op.hours} h | ${op.depthMdM} m MD)`}
                    >
                      <span className="text-[10.5px] truncate">
                        <span className="font-mono-tech text-slate-500 mr-1">{op.no}.</span>
                        {op.operation}
                      </span>
                      <span className="text-[9px] font-mono-tech text-slate-400 shrink-0">
                        {op.hours}h · {op.depthMdM}m
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {/* Milestones Row Label */}
            {showMilestones && (
              <div className="h-12 px-2.5 bg-slate-900/60 flex items-center gap-1.5 text-[10px] font-semibold text-amber-300 border-t border-slate-800">
                <Flag className="w-3.5 h-3.5 shrink-0" />
                <span>Critical Milestones</span>
              </div>
            )}
          </div>

          {/* Right Scrollable Timeline Grid */}
          <div className="relative" style={{ width: `${trackMinWidth}px` }}>
            {/* Time Header Scale (Clickable to scrub day) */}
            <div
              onClick={handleTrackClick}
              className="relative h-9 border-b border-slate-800 bg-slate-950/90 cursor-pointer select-none"
              title="Click timeline to scrub simulation to any day"
            >
              {ticks.map((d) => (
                <div
                  key={d}
                  className="absolute top-0 bottom-0 border-l border-slate-800/90 flex items-center"
                  style={{ left: `${toPct(d)}%` }}
                >
                  <span className="pl-1 text-[9.5px] font-mono-tech text-slate-400 whitespace-nowrap">
                    D{d}
                  </span>
                </div>
              ))}
              {/* Active playhead pill on axis */}
              <div
                className="absolute top-1 z-20 -translate-x-1/2 px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 text-[8.5px] font-mono-tech font-bold pointer-events-none"
                style={{ left: `${toPct(currentDay)}%` }}
              >
                D{currentDay.toFixed(1)}
              </div>
            </div>

            {/* Vertical Grid Lines + Live Playhead */}
            <div className="absolute inset-x-0 top-9 bottom-0 pointer-events-none z-10">
              {ticks.map((d) => (
                <div
                  key={d}
                  className="absolute top-0 bottom-0 border-l border-slate-800/45"
                  style={{ left: `${toPct(d)}%` }}
                />
              ))}
              {/* Milestone vertical dashed guidelines */}
              {showMilestones &&
                M15_MILESTONES.map((ms) => {
                  const opRef = operations.find((o) => o.no === ms.opNo);
                  const dayPos = opRef ? opRef.simEndDay : basis === 'source-com-days' ? ms.sourceComDay : ms.calcComDay;
                  return (
                    <div
                      key={ms.id}
                      className="absolute top-0 bottom-0 border-l border-dashed border-amber-400/20"
                      style={{ left: `${toPct(dayPos)}%` }}
                    />
                  );
                })}
              {/* Playhead vertical cursor */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/95 shadow-[0_0_8px_rgba(34,211,238,0.85)]"
                style={{ left: `${toPct(currentDay)}%` }}
              />
            </div>

            {/* Finish-to-Start Sequence Dependency Connector SVG Overlay */}
            <svg
              width={trackMinWidth}
              height={totalBodyH}
              className="absolute left-0 top-9 pointer-events-none z-10"
              aria-hidden="true"
            >
              {phaseConnectors.map((c) => (
                <path
                  key={c.key}
                  d={c.d}
                  fill="none"
                  stroke={c.color}
                  strokeWidth="1.2"
                  strokeOpacity="0.48"
                  strokeDasharray="3 2"
                />
              ))}
              {opConnectors.map((c) => (
                <path
                  key={c.key}
                  d={c.d}
                  fill="none"
                  stroke={c.delayed ? '#f87171' : c.active ? '#22d3ee' : '#64748b'}
                  strokeWidth={c.active ? '1.5' : '0.9'}
                  strokeOpacity={c.active ? 0.9 : 0.45}
                />
              ))}
            </svg>

            {/* Phase Summary Bars */}
            {phaseRows.map((row) => {
              const isActivePhase = row.phase.id === activePhaseId;
              const pLeft = toPct(row.plannedStart);
              const pWidth = Math.max(0.8, toPct(row.plannedEnd) - pLeft);
              const sLeft = toPct(row.simStart);
              const sWidth = Math.max(0.8, toPct(row.simEnd) - sLeft);
              const sWidthPx = (sWidth / 100) * trackMinWidth;
              const durDays = Math.max(0, row.simEnd - row.simStart);
              const barColor = row.hasDelay
                ? '#ef4444'
                : row.allDone
                  ? '#10b981'
                  : row.anyActive
                    ? '#f59e0b'
                    : row.phase.accentColor;

              return (
                <div
                  key={row.phase.id}
                  onClick={() => onSelectOp(row.firstOpNo)}
                  style={{ height: PHASE_ROW_H }}
                  className={`relative border-b border-slate-800/70 cursor-pointer flex items-center transition ${
                    isActivePhase ? 'bg-cyan-500/10' : 'hover:bg-slate-900/40'
                  }`}
                >
                  {/* Planned Baseline Ghost Bar */}
                  <div
                    className="absolute h-2 rounded-full bg-slate-500/35 bottom-1.5"
                    style={{ left: `${pLeft}%`, width: `${pWidth}%` }}
                    title={`Planned: Day ${row.plannedStart.toFixed(2)} – ${row.plannedEnd.toFixed(2)}`}
                  />
                  {/* Active Simulated Phase Bar */}
                  <div
                    className={`absolute h-5 rounded-md border flex items-center px-1.5 overflow-hidden transition-all duration-200 z-20 ${
                      isActivePhase ? 'border-cyan-200 ring-1 ring-cyan-400/50' : 'border-white/25'
                    }`}
                    style={{
                      left: `${sLeft}%`,
                      width: `${sWidth}%`,
                      backgroundColor: `${barColor}d9`,
                    }}
                    title={`${row.phase.title}: ${row.totalHrs} h | Sim D${row.simStart.toFixed(2)} → D${row.simEnd.toFixed(2)} (${durDays.toFixed(1)} d)`}
                  >
                    {sWidthPx >= 36 && (
                      <span className="text-[9.5px] font-mono-tech font-bold text-slate-950 truncate">
                        {sWidthPx >= 95 ? `${durDays.toFixed(1)}d (${row.totalHrs}h)` : `${durDays.toFixed(1)}d`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Detailed 33 Table 15-1 Operation Bars */}
            {showDetailedOps && (
              <>
                <div
                  style={{ height: OPS_DIVIDER_H }}
                  className="bg-slate-900/80 border-b border-slate-800"
                />
                {visibleOps.map((op) => {
                  const isSel = selectedOpNo === op.no;
                  const pLeft = toPct(op.plannedStartDay);
                  const pWidth = Math.max(0.45, toPct(op.plannedEndDay) - pLeft);
                  const sLeft = toPct(op.simStartDay);
                  const sWidth = Math.max(0.6, toPct(op.simEndDay) - sLeft);
                  const sWidthPx = (sWidth / 100) * trackMinWidth;
                  const fillColor =
                    op.simDelayHours > 0 ? '#ef4444' : STATUS_BAR_COLORS[op.status];

                  const fillPct =
                    op.simDurationDays <= 0
                      ? currentDay >= op.simStartDay
                        ? 100
                        : 0
                      : Math.max(0, Math.min(100, ((currentDay - op.simStartDay) / op.simDurationDays) * 100));

                  const durationLabel =
                    sWidthPx >= 86
                      ? `${op.hours}h · ${op.simDurationDays.toFixed(1)}d`
                      : sWidthPx >= 38
                        ? `${op.hours}h`
                        : '';

                  return (
                    <div
                      key={op.no}
                      onClick={() => onSelectOp(op.no)}
                      style={{ height: OP_ROW_H }}
                      className={`relative border-b border-slate-800/50 cursor-pointer flex items-center ${
                        isSel ? 'bg-cyan-500/15' : 'hover:bg-slate-900/35'
                      }`}
                    >
                      {/* Thin planned baseline when shifted */}
                      {(op.simDelayHours > 0 || Math.abs(op.simStartDay - op.plannedStartDay) > 0.01) && (
                        <div
                          className="absolute bottom-0.5 h-1 rounded-full bg-slate-400/45"
                          style={{ left: `${pLeft}%`, width: `${pWidth}%` }}
                        />
                      )}

                      {op.no === 1 ? (
                        <div
                          className="absolute w-3.5 h-3.5 rotate-45 bg-cyan-300 border border-slate-950 -translate-x-1/2 z-20"
                          style={{ left: `${sLeft}%` }}
                          title="Op 1: Spud in (Day 0)"
                        />
                      ) : (
                        <>
                          <div
                            className={`absolute h-[18px] rounded overflow-hidden border z-20 flex items-center ${
                              isSel ? 'border-cyan-200 ring-1 ring-cyan-300/70' : 'border-white/25'
                            }`}
                            style={{
                              left: `${sLeft}%`,
                              width: `${sWidth}%`,
                              backgroundColor: `${fillColor}3d`,
                            }}
                            title={`#${op.no} ${op.operation}\nHours: ${op.hours} h (${op.simDelayHours > 0 ? `+${op.simDelayHours} h delay` : op.simDelayHours < 0 ? `${op.simDelayHours} h` : 'no delay'})\nPlanned: D${op.plannedStartDay.toFixed(2)}–D${op.plannedEndDay.toFixed(2)}\nSimulated: D${op.simStartDay.toFixed(2)}–D${op.simEndDay.toFixed(2)}\nDepth: ${op.depthMdM} m MD`}
                          >
                            {/* Animated elapsed fill */}
                            <div
                              className="h-full transition-all duration-150"
                              style={{
                                width: `${fillPct}%`,
                                backgroundColor: fillColor,
                              }}
                            />
                            {/* Inline duration label when bar fits cleanly */}
                            {durationLabel && (
                              <span
                                className="absolute inset-0 flex items-center justify-center text-[8.5px] font-mono-tech font-bold text-white px-1 truncate pointer-events-none"
                                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}
                              >
                                {durationLabel}
                              </span>
                            )}
                          </div>
                          {/* External duration pill when bar is very narrow */}
                          {!durationLabel && sLeft < 90 && (
                            <span
                              className="absolute text-[8.5px] font-mono-tech text-slate-400 pl-1.5 pointer-events-none z-20 whitespace-nowrap"
                              style={{ left: `${sLeft + sWidth}%` }}
                            >
                              {op.hours}h{op.simDelayHours > 0 ? ` (+${op.simDelayHours}h)` : ''}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {/* Critical Milestones Track */}
            {showMilestones && (
              <div className="relative h-12 bg-slate-900/60 border-t border-slate-800">
                {M15_MILESTONES.map((ms) => {
                  const opRef = operations.find((o) => o.no === ms.opNo);
                  const dayPos = opRef ? opRef.simEndDay : basis === 'source-com-days' ? ms.sourceComDay : ms.calcComDay;
                  const pct = toPct(dayPos);
                  return (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => onSelectOp(ms.opNo)}
                      className="absolute top-1.5 -translate-x-1/2 flex flex-col items-center group cursor-pointer z-20"
                      style={{ left: `${pct}%` }}
                      title={`${ms.label} — Day ${dayPos.toFixed(2)} (Click to jump simulation)`}
                    >
                      <Diamond
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-200 group-hover:scale-125 transition"
                      />
                      <span className="text-[8px] font-mono-tech font-bold text-amber-200 whitespace-nowrap bg-slate-950/90 px-1 rounded mt-0.5 border border-amber-500/30">
                        {ms.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Color Legend */}
      <div className="px-3.5 py-2 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div className="flex flex-wrap items-center gap-3 text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded-xs bg-[#3b82f6] inline-block" /> Planned
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded-xs bg-[#f59e0b] inline-block" /> In Progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded-xs bg-[#10b981] inline-block" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded-xs bg-[#ef4444] inline-block" /> Delayed / NPT
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 rounded-full bg-slate-400/50 inline-block" /> Baseline Plan
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0 border-t border-dashed border-cyan-400 inline-block" /> Sequence Link
          </span>
        </div>
        <span className="text-slate-400 font-mono-tech">Click any operation bar, phase, or milestone to jump simulation</span>
      </div>
    </div>
  );
}
