import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, Radio, ShieldAlert, Zap } from 'lucide-react';
import {
  ATT5_ABNORMAL_SCENARIOS,
  ATT5_RIGUP_COMPONENT_INFO,
  ATT5_RUN_INTERVALS,
  ATT5_SOURCE_CONSTRAINTS,
  ATTACHMENT5_META,
  type Att5AbnormalScenario,
} from '../../data/bucs151hAttachment5Data';
import {
  BUCS151H_FORMATIONS,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
} from '../../data/bucs151hWellModelData';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
  WirelineTruckGraphic,
} from '../shared/OilfieldSvgDefs';
import type {
  Att5ConstraintAlert,
  Att5LogPoint,
  Att5PhaseId,
  Att5SimInputs,
  Att5WellboreContext,
} from '../../types/attachment5';
import { AnalogWirelineGauges } from './WirelineDetailedSchematics';

interface WirelineRigAndWell2DProps {
  inputs: Att5SimInputs;
  ctx: Att5WellboreContext;
  phase: Att5PhaseId;
  isRunning: boolean;
  reducedMotion: boolean;
  alerts: Att5ConstraintAlert[];
  logDataset: Att5LogPoint[];
  onInjectScenario?: (scenarioId: Att5AbnormalScenario['id']) => void;
}

const PHASE_LABELS: Record<Att5PhaseId, string> = {
  standby: 'Standby',
  rih: 'Run In Hole (RIH)',
  'repeat-log': 'Repeat Log (50 m Up)',
  'main-log': 'Main Log (Pull-Up)',
  pooh: 'Pull Out Of Hole (POOH)',
};

export const WirelineRigAndWell2D: React.FC<WirelineRigAndWell2DProps> = ({
  inputs,
  ctx,
  phase,
  isRunning,
  reducedMotion,
  alerts,
  logDataset,
  onInjectScenario,
}) => {
  const [selectedComp, setSelectedComp] = useState<string>('tool-string');
  const [selectedScenarioId, setSelectedScenarioId] = useState<Att5AbnormalScenario['id']>('normal');
  const animate = isRunning && !reducedMotion && phase !== 'standby';
  const movingDown = phase === 'rih';

  const run = ATT5_RUN_INTERVALS.find((r) => r.id === inputs.runIntervalId) ?? ATT5_RUN_INTERVALS[0];

  // Map actual BUCS-151H planned TVD (0..3900 m) and Vertical Section (0..980 m) to SVG coordinates
  const mapPoint = (vsectM: number, tvdM: number) => {
    const x = 115 + (vsectM / 980) * 320;
    const y = 34 + (tvdM / 3960) * 392;
    return { x, y };
  };

  const trajectoryPath = useMemo(() => {
    return BUCS151H_TRAJECTORY_STATIONS.map((st, idx) => {
      const p = mapPoint(st.vsect, st.tvd);
      return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join(' ');
  }, []);

  // Build sub-path along actual BUCS-151H trajectory for a given MD interval
  const buildIntervalPath = (startMd: number, endMd: number) => {
    const pts = BUCS151H_TRAJECTORY_STATIONS.filter((st) => st.md >= startMd && st.md <= endMd);
    if (pts.length < 2) return '';
    return pts
      .map((st, idx) => {
        const p = mapPoint(st.vsect, st.tvd);
        return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ');
  };

  const toolPt = mapPoint(ctx.vsectM, ctx.tvdM);
  const compInfo = ATT5_RIGUP_COMPONENT_INFO[selectedComp] ?? ATT5_RIGUP_COMPONENT_INFO['tool-string'];

  // Find nearest reading at current depth if dataset exists
  const activeReading = useMemo(() => {
    if (logDataset.length === 0) return null;
    let best: Att5LogPoint | null = null;
    let bestDist = Infinity;
    for (const pt of logDataset) {
      const d = Math.abs(pt.mdM - ctx.mdM);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    return bestDist <= 30 ? best : null;
  }, [logDataset, ctx.mdM]);

  // Real connected tension bar ratio
  const tensionRatio = Math.min(1, Math.max(0, inputs.tensionKn / Math.max(1, inputs.totalTensionLimitKn)));
  const tensionColor = tensionRatio >= 1 ? '#f43f5e' : tensionRatio >= 0.85 ? '#f59e0b' : '#10b981';

  const keyBands = BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker);
  const runRepeatEnd = Math.min(run.endMdM, inputs.repeatStartMdM + ATT5_SOURCE_CONSTRAINTS.repeatSectionLengthM);

  const isSel = (id: string) => selectedComp === id;
  const strokeFor = (id: string, base: string) => (isSel(id) ? '#fbbf24' : base);

  // Depth of cable visually inside surface wellhead (animated dash offset direction matches RIH/POOH)
  const cableDashFrom = movingDown ? '0' : '22';
  const cableDashTo = movingDown ? '22' : '0';

  return (
    <div className="space-y-4">
      {/* Real Connected Telemetry KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Depth MD</div>
          <div className="text-sm font-bold font-mono-tech text-white">{ctx.mdM.toFixed(1)} m</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Planned TVD</div>
          <div className="text-sm font-bold font-mono-tech text-cyan-300">{ctx.tvdM.toFixed(1)} m</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Inc / Azi</div>
          <div className="text-sm font-bold font-mono-tech text-white">
            {ctx.incDeg.toFixed(1)}° / {ctx.aziDeg.toFixed(0)}°
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Speed / Limit</div>
          <div
            className={`text-sm font-bold font-mono-tech ${
              (phase === 'pooh' && ctx.withinWellhead100m && inputs.speedMMin >= 10) ||
              ((phase === 'rih' || phase === 'pooh') && inputs.speedMMin > ctx.activeSpeedLimitMMin)
                ? 'text-rose-300'
                : 'text-emerald-300'
            }`}
          >
            {inputs.speedMMin.toFixed(1)} <span className="text-[10px] text-slate-400">/ {ctx.activeSpeedLimitMMin}</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Tension / Lim</div>
          <div className="text-sm font-bold font-mono-tech" style={{ color: tensionColor }}>
            {inputs.tensionKn.toFixed(1)} <span className="text-[10px] text-slate-400">/ {inputs.totalTensionLimitKn.toFixed(0)} kN</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Wellbore Env.</div>
          <div className={`text-xs font-bold mt-0.5 truncate ${ctx.isCased ? 'text-sky-300' : 'text-amber-300'}`}>
            {ctx.isCased ? `Cased (${ctx.casingIdIn ?? '—'}" ID)` : `OH (${ctx.holeDiameterIn}")`}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Formation</div>
          <div className={`text-xs font-bold mt-0.5 truncate ${ctx.isReservoir ? 'text-amber-300' : 'text-white'}`}>
            {ctx.formationName}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2">
          <div className="text-[10px] text-slate-400">Active Phase</div>
          <div className="text-xs font-bold font-mono-tech text-cyan-200 mt-0.5 truncate">
            {PHASE_LABELS[phase]}
          </div>
        </div>
      </div>

      {/* Real Connected Analog Radial Dial Gauges */}
      <AnalogWirelineGauges inputs={inputs} ctx={ctx} phase={phase} />

      {/* Live Constraint Alerts Banner */}
      {alerts.length > 0 && (
        <div className="space-y-1.5">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`px-3.5 py-2 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-2 ${
                al.severity === 'ALERT'
                  ? 'bg-rose-950/45 border-rose-500/55 text-rose-100'
                  : 'bg-amber-950/40 border-amber-500/45 text-amber-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className={`w-4 h-4 shrink-0 ${al.severity === 'ALERT' ? 'text-rose-400' : 'text-amber-400'}`} />
                <span className="font-mono-tech font-bold">[{al.code}]</span>
                <span>{al.message}</span>
              </div>
              <span className="text-[10.5px] font-mono-tech opacity-80">{al.sourceRef}</span>
            </div>
          ))}
        </div>
      )}

      {/* Dual Synchronized 2D Schematics: Surface Rig-Up + Actual BUCS-151H Well */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: Surface Wireline Rig-Up */}
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex items-center justify-between gap-2 mb-2 px-1">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                <span>2D Wireline Rig-Up Arrangement (Module 3)</span>
              </h3>
              <p className="text-[10.5px] text-slate-400">
                Click components to inspect · Typical crew: {ATT5_SOURCE_CONSTRAINTS.rigUpOperatorsCount} operators (2 wellhead, 2 catwalk)
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 420 450"
            className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800"
            role="img"
            aria-label="Animated 2D wireline rig-up arrangement"
          >
            <OilfieldSvgDefs prefix="att5s" />
            <OilfieldBackdrop width={420} groundY={330} height={450} prefix="att5s" />
            {/* Textured cellar rock */}
            <rect x="0" y="330" width="420" height="58" fill="#6b4f32" fillOpacity="0.45" />
            <rect x="0" y="330" width="420" height="58" fill="url(#att5s-sand)" />
            <rect x="0" y="388" width="420" height="62" fill="#334155" fillOpacity="0.58" />
            <rect x="0" y="388" width="420" height="62" fill="url(#att5s-shale)" />

            {/* Optional 65 ft Radioactive Source Exclusion Zone Indicator */}
            {inputs.sourceLoaded && (
              <g>
                <circle
                  cx="300"
                  cy="318"
                  r="82"
                  fill="rgba(245, 158, 11, 0.14)"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                />
                <text x="300" y="226" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontWeight="700" fontFamily="monospace">
                  65 FT SOURCE EXCLUSION (p. 170)
                </text>
              </g>
            )}

            {/* K-Braced Drilling Derrick */}
            <LatticeDerrick cx={300} baseY={330} topY={64} baseHalfW={48} topHalfW={16} bays={5} deckY={304} showPipeRack={false} prefix="att5s" />
            <text x="242" y="168" textAnchor="end" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">Monkey Board</text>

            {/* Upper Sheave Rig Sling + T-Bar + Elevator Cross Bar */}
            <line x1="300" y1="64" x2="300" y2="128" stroke="#cbd5e1" strokeWidth="3" />
            <rect x="284" y="76" width="32" height="8" rx="2" fill="url(#att5s-steel-h)" stroke="#0f172a" strokeWidth="0.6" />
            <text x="332" y="84" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">T-Bar / Cross Bar</text>

            {/* === WIRELINE CABLE (ANIMATED DIRECTION) === */}
            <path
              d="M 102 286 L 264 318 L 289 144 L 300 144 L 300 412"
              fill="none"
              stroke={alerts.some((a) => a.severity === 'ALERT') ? '#f43f5e' : '#38bdf8'}
              strokeWidth="2.4"
              strokeDasharray="6 5"
            >
              {animate && (
                <animate
                  attributeName="stroke-dashoffset"
                  from={cableDashFrom}
                  to={cableDashTo}
                  dur={`${Math.max(0.35, 1.8 / Math.max(1, inputs.speedMMin / 15)).toFixed(2)}s`}
                  repeatCount="indefinite"
                />
              )}
            </path>

            {/* === DETAILED LOGGING UNIT TRUCK / CABIN === */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('logging-unit')}>
              <WirelineTruckGraphic
                x={14}
                groundY={330}
                width={158}
                tensionLabel="ACQ. CABIN"
                speedLabel={`${inputs.speedMMin.toFixed(0)} m/m`}
                accentColor={strokeFor('logging-unit', '#38bdf8')}
                animateWinch={animate}
                movingDown={movingDown}
                prefix="att5s"
              />
              <text x="93" y="264" textAnchor="middle" fill="#e2e8f0" fontSize="8.8" fontWeight="700">Logging Unit &amp; Winch</text>
            </g>

            {/* === FLOOR SHEAVE + ANCHOR CHAIN === */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('floor-sheave')}>
              <line x1="264" y1="318" x2="232" y2="330" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3 2" />
              <circle cx="264" cy="318" r="11" fill="#1e293b" stroke={strokeFor('floor-sheave', '#cbd5e1')} strokeWidth={isSel('floor-sheave') ? 3 : 2} />
              <circle cx="264" cy="318" r="3.5" fill="#fbbf24" />
              <text x="218" y="346" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontWeight="700">Floor Sheave</text>
              <text x="218" y="356" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Certified Chain</text>
            </g>

            {/* === LOAD CELL === */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('load-cell')}>
              <rect x="288" y="102" width="24" height="26" rx="3" fill="#0f172a" stroke={strokeFor('load-cell', tensionColor)} strokeWidth={isSel('load-cell') ? 3 : 2} />
              <text x="282" y="113" textAnchor="end" fill="#e2e8f0" fontSize="8" fontWeight="700">Load Cell</text>
              <text x="282" y="124" textAnchor="end" fill={tensionColor} fontSize="8.5" fontFamily="monospace" fontWeight="700">
                {inputs.tensionKn.toFixed(1)} kN
              </text>
            </g>

            {/* === UPPER SHEAVE === */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('upper-sheave')}>
              <circle cx="294" cy="144" r="13" fill="#1e293b" stroke={strokeFor('upper-sheave', '#38bdf8')} strokeWidth={isSel('upper-sheave') ? 3 : 2} />
              <circle cx="294" cy="144" r="4" fill="#38bdf8" />
              <text x="314" y="148" fill="#cbd5e1" fontSize="8" fontWeight="700">Upper Sheave</text>
            </g>

            {/* === WELLHEAD / SOURCE CATCHER === */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('wellhead')}>
              <rect x="284" y="312" width="32" height="26" rx="3" fill="#1e293b" stroke={strokeFor('wellhead', '#94a3b8')} strokeWidth={isSel('wellhead') ? 3 : 1.5} />
              <text x="322" y="324" fill="#e2e8f0" fontSize="8" fontWeight="700">Wellhead</text>
              <text x="322" y="335" fill="#64748b" fontSize="7" fontFamily="monospace">RTKB 32.7 m</text>
            </g>

            {/* === DOWNHOLE BOREHOLE STUB & TOOL STRING === */}
            <rect x="288" y="338" width="24" height="98" fill="#020617" stroke="#475569" strokeWidth="1.5" />
            <g className="cursor-pointer" onClick={() => setSelectedComp('tool-string')}>
              <rect
                x="295"
                y={ctx.withinWellhead100m ? 344 : 382}
                width="10"
                height="44"
                rx="3"
                fill={inputs.instrumentResponseOk ? '#10b981' : '#f43f5e'}
                stroke={strokeFor('tool-string', '#e2e8f0')}
                strokeWidth={isSel('tool-string') ? 2.5 : 1}
              />
              <text x="320" y="394" fill="#e2e8f0" fontSize="8" fontWeight="700">Tool String</text>
              <text x="320" y="405" fill="#67e8f9" fontSize="7.5" fontFamily="monospace">
                {ctx.mdM.toFixed(0)} m MD
              </text>
            </g>

            {/* Live Tension Gauge Bar */}
            <rect x="20" y="388" width="150" height="44" rx="6" fill="#0f172a" stroke="#1e293b" />
            <text x="28" y="403" fill="#94a3b8" fontSize="8" fontFamily="monospace">LIVE TENSION / LIMIT</text>
            <rect x="28" y="410" width="134" height="8" rx="4" fill="#1e293b" />
            <rect x="28" y="410" width={Math.max(4, tensionRatio * 134)} height="8" rx="4" fill={tensionColor} />
            <text x="162" y="427" textAnchor="end" fill={tensionColor} fontSize="7.5" fontFamily="monospace">
              {inputs.tensionKn.toFixed(1)} / {inputs.totalTensionLimitKn.toFixed(0)} kN
            </text>
          </svg>
        </div>

        {/* RIGHT: Actual BUCS-151H Well Cross-Section & Animated Tool String */}
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div>
              <h3 className="text-xs font-bold text-white">
                Integrated BUCS-151H Wellbore Cross-Section (Modules 4, 5, 7, 10 &amp; 11)
              </h3>
              <p className="text-[10.5px] text-slate-400">
                Actual planned trajectory (Table 4-3) · Casing shoes: 20&quot; (120 m) · 13-3/8&quot; (2177.7 m) · 9-5/8&quot; (2826.3 m) · 7&quot; Liner (2676–4201 m) · TD 4563.87 m MD
              </p>
            </div>
            <span className="text-[10px] font-mono-tech text-cyan-300">SOURCE GEOMETRY</span>
          </div>

          <svg
            viewBox="0 0 490 450"
            className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800"
            role="img"
            aria-label="Dynamic 2D cross-section of actual BUCS-151H well with animated wireline string"
          >
            <OilfieldSvgDefs prefix="att5w" />
            {/* Geological Formation Background Bands (Predicted Tops w/ Lithology Textures) */}
            {keyBands.map((fm) => {
              const yTop = 34 + ((fm.topTvdRtkb ?? 0) / 3960) * 392;
              const yBot = 34 + ((fm.baseTvdRtkb ?? 3850.7) / 3960) * 392;
              const h = Math.max(2, yBot - yTop);
              const pat = fm.isMainTarget
                ? 'url(#att5w-grainstone)'
                : fm.patternId === 'clay_sand'
                ? 'url(#att5w-sand)'
                : fm.patternId === 'anhydrite_shale'
                ? 'url(#att5w-anhydrite)'
                : fm.patternId === 'compact_ls' || fm.patternId === 'ls_packstone'
                ? 'url(#att5w-limestone)'
                : 'url(#att5w-shale)';
              return (
                <g key={fm.id}>
                  <rect x="64" y={yTop} width="414" height={h} fill={fm.isMainTarget ? 'url(#att5w-pay-zone)' : fm.color} opacity={fm.isMainTarget ? 0.9 : fm.isReservoir ? 0.44 : 0.28} />
                  <rect x="64" y={yTop} width="414" height={h} fill={pat} />
                  {h >= 12 && (
                    <text x="474" y={yTop + Math.min(h - 2, 11)} textAnchor="end" fill={fm.isMainTarget ? '#fef08a' : '#f1f5f9'} fontSize="7.4" fontWeight={fm.isMainTarget ? 700 : 500} fontFamily="monospace">
                      {fm.shortName}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Depth Grid Lines (TVD) */}
            {[0, 1000, 2000, 2826, 3350, 3851].map((tvd) => {
              const y = 34 + (tvd / 3960) * 392;
              return (
                <g key={tvd}>
                  <line x1="64" y1={y} x2="478" y2={y} stroke="#334155" strokeWidth="0.7" strokeDasharray="3 4" />
                  <text x="58" y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                    {tvd} m
                  </text>
                </g>
              );
            })}
            <text x="12" y="22" fill="#64748b" fontSize="8" fontFamily="monospace">TVD-RTKB</text>

            {/* Borehole Base Trajectory */}
            <path d={trajectoryPath} fill="none" stroke="#1e293b" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />

            {/* Casing & Liner Steel Geometry (Actual BUCS-151H Shoes) */}
            <path d={buildIntervalPath(0, 120)} fill="none" stroke="#94a3b8" strokeWidth="16" strokeLinecap="butt" opacity="0.8" />
            <path d={buildIntervalPath(0, 2177.7)} fill="none" stroke="#cbd5e1" strokeWidth="12" strokeLinecap="butt" opacity="0.85" />
            <path d={buildIntervalPath(0, 2826.3)} fill="none" stroke="#38bdf8" strokeWidth="8.5" strokeLinecap="butt" opacity="0.85" />
            <path d={buildIntervalPath(2676, 4201)} fill="none" stroke="#2dd4bf" strokeWidth="6.5" strokeLinecap="butt" opacity="0.9" />
            {/* 6" Horizontal Open Hole in Mishrif MB21 */}
            <path d={buildIntervalPath(4203.59, 4563.87)} fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeDasharray="4 2" />

            {/* Highlight Active Selected Run Interval */}
            <path
              d={buildIntervalPath(run.startMdM, run.endMdM)}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              opacity="0.9"
            />

            {/* Highlight 50 m Repeat Section */}
            <path
              d={buildIntervalPath(inputs.repeatStartMdM, runRepeatEnd)}
              fill="none"
              stroke="#a855f7"
              strokeWidth="10"
              opacity="0.5"
            />

            {/* Shoe & Key Horizon Callouts */}
            {[
              { md: 120, label: '20" (120 m)', dx: 18 },
              { md: 2177.7, label: '13-3/8" Shoe (2177.7 m)', dx: 18 },
              { md: 2826.3, label: '9-5/8" Shoe (2826.3 m)', dx: 18 },
              { md: 3350, label: 'KOP (3350 m)', dx: 18 },
            ].map((mk) => {
              const p = mapPoint(0, mk.md);
              return (
                <g key={mk.label}>
                  <line x1={p.x - 8} y1={p.y} x2={p.x + 8} y2={p.y} stroke="#fbbf24" strokeWidth="2" />
                  <text x={p.x + mk.dx} y={p.y + 3} fill="#fcd34d" fontSize="8" fontFamily="monospace">
                    {mk.label}
                  </text>
                </g>
              );
            })}

            {/* T1 / T2 Target Markers */}
            {BUCS151H_TARGETS.map((tgt) => {
              const p = mapPoint(tgt.vsectM, tgt.tvdM);
              return (
                <g key={tgt.id}>
                  <circle cx={p.x} cy={p.y} r="5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
                  <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="700" fontFamily="monospace">
                    {tgt.code} ({tgt.mdM}m)
                  </text>
                </g>
              );
            })}

            {/* Active Wireline Cable Down to Current Depth */}
            <path
              d={buildIntervalPath(0, Math.max(0.5, ctx.mdM))}
              fill="none"
              stroke={alerts.some((a) => a.severity === 'ALERT') ? '#f43f5e' : '#38bdf8'}
              strokeWidth="2.2"
              strokeDasharray="5 4"
            >
              {animate && (
                <animate
                  attributeName="stroke-dashoffset"
                  from={cableDashFrom}
                  to={cableDashTo}
                  dur="1.0s"
                  repeatCount="indefinite"
                />
              )}
            </path>

            {/* Animated Downhole Tool String Marker */}
            <g className="cursor-pointer" onClick={() => setSelectedComp('tool-string')}>
              <circle
                cx={toolPt.x}
                cy={toolPt.y}
                r="10"
                fill={inputs.instrumentResponseOk ? 'rgba(16, 185, 129, 0.25)' : 'rgba(244, 63, 94, 0.35)'}
                stroke={inputs.instrumentResponseOk ? '#10b981' : '#f43f5e'}
                strokeWidth="2"
              />
              <circle cx={toolPt.x} cy={toolPt.y} r="4.5" fill="#ffffff" />
              <rect
                x={Math.min(340, toolPt.x + 14)}
                y={Math.max(36, toolPt.y - 18)}
                width="128"
                height="30"
                rx="4"
                fill="#020617"
                stroke={inputs.instrumentResponseOk ? '#10b981' : '#f43f5e'}
              />
              <text x={Math.min(346, toolPt.x + 20)} y={Math.max(48, toolPt.y - 5)} fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="monospace">
                {ctx.mdM.toFixed(1)} m MD · {ctx.incDeg.toFixed(0)}°
              </text>
              <text x={Math.min(346, toolPt.x + 20)} y={Math.max(59, toolPt.y + 6)} fill="#67e8f9" fontSize="7.2" fontFamily="monospace">
                {ctx.formationName}
              </text>
            </g>

            {/* Horizontal Axis */}
            <text x="275" y="440" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
              Vertical Section / Departure (0 → 932.56 m at T2) · Purple band = 50 m repeat interval
            </text>
          </svg>
        </div>
      </div>

      {/* Component Inspector, Reading at Current Depth & Safety Disclaimer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono-tech text-cyan-400">{compInfo.sourceRef}</div>
              <h4 className="text-sm font-bold text-white">{compInfo.title}</h4>
            </div>
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
          <p className="text-slate-300 leading-relaxed">{compInfo.role}</p>
          <p className="text-amber-200/90 text-[11px] leading-relaxed">{compInfo.safetyNote}</p>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-bold text-white">Live Response @ {ctx.mdM.toFixed(1)} m MD</h4>
            <span className="text-[10px] font-mono-tech text-amber-300">
              {activeReading ? activeReading.origin : 'NO DATA'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono-tech text-[11px]">
            <div className="bg-slate-950 rounded px-2 py-1.5">
              CAL: <strong className="text-cyan-300">{activeReading?.caliperIn ?? '—'}</strong> in
            </div>
            <div className="bg-slate-950 rounded px-2 py-1.5">
              DT: <strong className="text-violet-300">{activeReading?.sonicDtUsFt ?? (ctx.isCased ? '~57 ref' : '—')}</strong> μs/ft
            </div>
            <div className="bg-slate-950 rounded px-2 py-1.5">
              DEN: <strong className="text-amber-300">{activeReading?.densityGcm3 ?? '—'}</strong> g/cm³
            </div>
            <div className="bg-slate-950 rounded px-2 py-1.5">
              CNC: <strong className="text-emerald-300">{activeReading?.neutronPu ?? '—'}</strong> v/v
            </div>
          </div>
          <div className="text-[10.5px] text-slate-400">
            Casing DT ref (~{ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt} μs/ft, Att. V p. 172) is a source-specific reference observation, NOT a universal constant.
          </div>
        </div>

        <div className="lg:col-span-4 bg-amber-950/35 border border-amber-500/40 rounded-xl p-3.5 text-[11px] text-amber-100 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Engineering Visualization &amp; Safety Notice</div>
            <p className="leading-relaxed">{ATTACHMENT5_META.safetyDisclaimer}</p>
          </div>
        </div>
      </div>

      {/* Interactive Abnormal Condition & Corrective Engineering Guide */}
      {(() => {
        const activeAlertCodes = alerts.map((a) => a.code);
        const autoScenarioId: Att5AbnormalScenario['id'] = !inputs.instrumentResponseOk
          ? 'tool-abnormal'
          : activeAlertCodes.some((c) => c.includes('WH-100M'))
            ? 'wh-approach'
            : activeAlertCodes.some((c) => c.includes('TENSION'))
              ? 'high-tension'
              : activeAlertCodes.some((c) => c.includes('SPD'))
                ? 'speed-exceed'
                : ctx.nearCasingShoe
                  ? 'shoe-approach'
                  : 'normal';
        const displayed =
          ATT5_ABNORMAL_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? ATT5_ABNORMAL_SCENARIOS[0];

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Abnormal Condition Scenarios &amp; Corrective Principles</span>
                </h4>
                <p className="text-[10.5px] text-slate-400">
                  Detected state: <strong className="text-cyan-300 font-mono-tech">{autoScenarioId}</strong> · Select any condition to review cause, indicator &amp; corrective principle, or inject it live.
                </p>
              </div>
              {onInjectScenario && (
                <button
                  type="button"
                  onClick={() => onInjectScenario(displayed.id)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-[11px] font-semibold text-amber-200 cursor-pointer"
                >
                  Inject: {displayed.label}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ATT5_ABNORMAL_SCENARIOS.map((sc) => {
                const isSelSc = sc.id === selectedScenarioId;
                const isAuto = sc.id === autoScenarioId && sc.id !== 'normal';
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedScenarioId(sc.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer transition ${
                      isSelSc
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                        : isAuto
                          ? 'bg-rose-950/45 border-rose-500/55 text-rose-200'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px] bg-slate-950/70 border border-slate-800 rounded-lg p-3">
              <div>
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">Cause</div>
                <p className="text-slate-200 mt-0.5 leading-relaxed">{displayed.cause}</p>
              </div>
              <div>
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">Indicator ({displayed.sourceRef})</div>
                <p className="text-amber-200 mt-0.5 leading-relaxed">{displayed.indicator}</p>
              </div>
              <div>
                <div className="text-[10px] font-mono-tech text-slate-400 uppercase">Corrective Principle</div>
                <p className="text-emerald-200 mt-0.5 leading-relaxed">{displayed.correctivePrinciple}</p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
