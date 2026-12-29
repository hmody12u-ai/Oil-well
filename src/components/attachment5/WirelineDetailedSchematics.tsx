import React, { useState } from 'react';
import { Info, ShieldAlert } from 'lucide-react';
import { ATT5_SOURCE_CONSTRAINTS } from '../../data/bucs151hAttachment5Data';
import type {
  Att5PhaseId,
  Att5SimInputs,
  Att5UnitSubsystemStatus,
  Att5WellboreContext,
} from '../../types/attachment5';

/* =========================================================================
 * 1. LIVE INDUSTRIAL RADIAL DIAL GAUGES (GENUINELY WIRED TO SIMULATION STATE)
 * ========================================================================= */
interface RadialGaugeProps {
  label: string;
  value: number;
  max: number;
  warnThreshold: number;
  dangerThreshold: number;
  unit: string;
  sublabel: string;
}

const RadialGauge: React.FC<RadialGaugeProps> = ({
  label,
  value,
  max,
  warnThreshold,
  dangerThreshold,
  unit,
  sublabel,
}) => {
  const clamped = Math.max(0, Math.min(max, value));
  // Sweep from -130° to +130° (260° span)
  const angleDeg = -130 + (clamped / Math.max(1, max)) * 260;
  const cx = 75;
  const cy = 68;
  const r = 48;

  const arcPoint = (deg: number, radius = r) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const buildArc = (vStart: number, vEnd: number) => {
    const a1 = -130 + (Math.max(0, Math.min(max, vStart)) / max) * 260;
    const a2 = -130 + (Math.max(0, Math.min(max, vEnd)) / max) * 260;
    const p1 = arcPoint(a1);
    const p2 = arcPoint(a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  const tip = arcPoint(angleDeg, 39);
  const valColor =
    value >= dangerThreshold
      ? '#f43f5e'
      : value >= warnThreshold
        ? '#f59e0b'
        : '#10b981';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
      <svg viewBox="0 0 150 112" className="w-full max-w-[165px] h-auto" role="img" aria-label={label}>
        <path d={buildArc(0, warnThreshold)} fill="none" stroke="#10b981" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
        <path d={buildArc(warnThreshold, dangerThreshold)} fill="none" stroke="#f59e0b" strokeWidth="7" opacity="0.8" />
        <path d={buildArc(dangerThreshold, max)} fill="none" stroke="#f43f5e" strokeWidth="7" strokeLinecap="round" opacity="0.85" />

        {/* Needle */}
        <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke={valColor} strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="5.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />

        <text x={cx} y="92" textAnchor="middle" fill={valColor} fontSize="14" fontWeight="800" fontFamily="monospace">
          {value.toFixed(1)}
        </text>
        <text x={cx} y="104" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
          {unit} · {sublabel}
        </text>
      </svg>
      <div className="text-[10.5px] font-semibold text-slate-300 -mt-1">{label}</div>
    </div>
  );
};

export const AnalogWirelineGauges: React.FC<{
  inputs: Att5SimInputs;
  ctx: Att5WellboreContext;
  phase: Att5PhaseId;
}> = ({ inputs, ctx, phase }) => {
  // Static nominal cable weight estimate tied to real depth (educational physics estimate)
  const expectedTensionKn = Number((4.8 + (ctx.mdM / 4563.87) * 8.6 + (inputs.armOpen ? 1.4 : 0)).toFixed(2));
  const diffTensionKn = Math.max(0, Number(Math.abs(inputs.tensionKn - expectedTensionKn).toFixed(2)));
  const speedLimit = phase === 'repeat-log' || phase === 'main-log'
    ? ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMaxMMin
    : ctx.activeSpeedLimitMMin;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <RadialGauge
        label="Hoist Speed Gauge"
        value={inputs.speedMMin}
        max={Math.max(100, speedLimit + 20)}
        warnThreshold={speedLimit * 0.85}
        dangerThreshold={speedLimit}
        unit="m/min"
        sublabel={`Lim ${speedLimit}`}
      />
      <RadialGauge
        label="Total Line Tension"
        value={inputs.tensionKn}
        max={Math.max(40, inputs.totalTensionLimitKn * 1.15)}
        warnThreshold={inputs.totalTensionLimitKn * 0.85}
        dangerThreshold={inputs.totalTensionLimitKn}
        unit="kN"
        sublabel={`Lim ${inputs.totalTensionLimitKn}`}
      />
      <RadialGauge
        label="Differential Tension (Est.)"
        value={diffTensionKn}
        max={Math.max(15, inputs.diffTensionLimitKn * 1.25)}
        warnThreshold={inputs.diffTensionLimitKn * 0.75}
        dangerThreshold={inputs.diffTensionLimitKn}
        unit="kN"
        sublabel={`Lim ${inputs.diffTensionLimitKn}`}
      />
    </div>
  );
};

/* =========================================================================
 * 2. MODULE 3 — WIRELINE LOGGING UNIT INTERNAL CUTAWAY (ATT. V pp. 168–169)
 * ========================================================================= */
const UNIT_PART_INFO: Record<string, { name: string; page: string; desc: string }> = {
  battery: { name: 'DC Battery Bank', page: 'p. 168 Step 6', desc: 'Initial low-voltage power switched on prior to engine start and operation-cabin DC switch.' },
  engine: { name: 'Truck Engine & Air Supply', page: 'p. 168 Step 7', desc: 'Drives PTO once air pressure is ready; oil level verified prior to start.' },
  pto: { name: 'PTO & Hydraulic Generator', page: 'p. 168 Step 8', desc: 'Engages hydraulic winch power and generates electrical power for acquisition cabin.' },
  winch: { name: 'Winch Drum & Armored Cable', page: 'p. 169–172', desc: 'Spools multi-conductor wireline cable through level-wind to floor sheave; rotates directionally with RIH/POOH.' },
  slipring: { name: 'Slip Ring Assembly', page: 'p. 169 Step 11', desc: 'Transfers electrical signals cleanly from rotating winch drum conductors to stationary cabin acquisition panels.' },
  panels: { name: 'Surface Panels (External First)', page: 'pp. 168–169', desc: 'Source lists: Oscillography, Display Screen, AC/DC Power Supply Panel, Line Control Panel, and Hoist Processing Unit.' },
  computer: { name: 'Main Computer / Acquisition OS', page: 'pp. 168–169', desc: 'Powered ON after external panels; records real-time depth, tension, tool logs, and backup files.' },
};

export const LoggingUnitCutaway2D: React.FC<{
  unitStatus: Att5UnitSubsystemStatus;
  onToggleKey: (key: keyof Att5UnitSubsystemStatus) => void;
  isRunning: boolean;
  phase: Att5PhaseId;
  reducedMotion: boolean;
  tensionKn: number;
  speedMMin: number;
}> = ({ unitStatus, onToggleKey, isRunning, phase, reducedMotion, tensionKn, speedMMin }) => {
  const [selected, setSelected] = useState<string>('panels');
  const animate = isRunning && !reducedMotion && phase !== 'standby';
  const info = UNIT_PART_INFO[selected] ?? UNIT_PART_INFO.panels;

  const col = (on: boolean) => (on ? '#10b981' : '#475569');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-white">Module 3 — Surface Wireline Logging Unit Internal Cutaway</h4>
          <p className="text-[10.5px] text-slate-400">
            Exact equipment listed in Attachment V pp. 168–169. Click any internal subsystem to inspect or toggle live power state.
          </p>
        </div>
        <span className="text-[10px] font-mono-tech text-cyan-300">SOURCE: pp. 168–169</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        <div className="xl:col-span-8 overflow-x-auto">
          <svg viewBox="0 0 700 245" className="w-full min-w-[580px] h-auto rounded-lg bg-[#080e1c] border border-slate-800">
            {/* Chassis Body */}
            <rect x="18" y="34" width="664" height="162" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
            <line x1="252" y1="34" x2="252" y2="196" stroke="#334155" strokeWidth="2" />
            <line x1="422" y1="34" x2="422" y2="196" stroke="#334155" strokeWidth="2" />
            {/* Wheels */}
            <circle cx="96" cy="204" r="22" fill="#0b1324" stroke="#64748b" strokeWidth="5" />
            <circle cx="520" cy="204" r="22" fill="#0b1324" stroke="#64748b" strokeWidth="5" />
            <circle cx="595" cy="204" r="22" fill="#0b1324" stroke="#64748b" strokeWidth="5" />

            {/* Compartment Labels */}
            <text x="135" y="25" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">DRIVE / HYDRAULIC BAY</text>
            <text x="337" y="25" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">WINCH &amp; SLIP RING BAY</text>
            <text x="552" y="25" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">ACQUISITION CABIN</text>

            {/* Power / Signal Bus Lines */}
            <path d="M 102 150 L 180 150 L 180 112 L 264 112" fill="none" stroke={col(unitStatus.ptoConnected && unitStatus.engineRunning)} strokeWidth="3" strokeDasharray="5 4">
              {unitStatus.ptoConnected && !reducedMotion && <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.1s" repeatCount="indefinite" />}
            </path>
            <path d="M 380 112 L 444 112" fill="none" stroke={col(unitStatus.slipRingConnected)} strokeWidth="2.5" strokeDasharray="4 4">
              {unitStatus.slipRingConnected && !reducedMotion && <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.9s" repeatCount="indefinite" />}
            </path>

            {/* DC Battery */}
            <g className="cursor-pointer" onClick={() => { setSelected('battery'); onToggleKey('dcBatteryOn'); }}>
              <rect x="34" y="130" width="76" height="44" rx="5" fill="#111827" stroke={col(unitStatus.dcBatteryOn)} strokeWidth={selected === 'battery' ? 3 : 2} />
              <text x="72" y="150" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">DC Battery</text>
              <text x="72" y="164" textAnchor="middle" fill={col(unitStatus.dcBatteryOn)} fontSize="8" fontFamily="monospace">{unitStatus.dcBatteryOn ? 'ON' : 'OFF'}</text>
            </g>

            {/* Engine */}
            <g className="cursor-pointer" onClick={() => { setSelected('engine'); onToggleKey('engineRunning'); }}>
              <rect x="34" y="56" width="96" height="58" rx="5" fill="#111827" stroke={col(unitStatus.engineRunning)} strokeWidth={selected === 'engine' ? 3 : 2} />
              <text x="82" y="79" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">Unit Engine</text>
              <text x="82" y="95" textAnchor="middle" fill={col(unitStatus.engineRunning)} fontSize="8" fontFamily="monospace">{unitStatus.engineRunning ? 'RUNNING' : 'STOPPED'}</text>
            </g>

            {/* PTO & Hydraulic Generator */}
            <g className="cursor-pointer" onClick={() => { setSelected('pto'); onToggleKey('ptoConnected'); }}>
              <rect x="148" y="56" width="88" height="118" rx="5" fill="#111827" stroke={col(unitStatus.ptoConnected && unitStatus.hydraulicGenOn)} strokeWidth={selected === 'pto' ? 3 : 2} />
              <text x="192" y="88" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">PTO Clutch</text>
              <text x="192" y="102" textAnchor="middle" fill={col(unitStatus.ptoConnected)} fontSize="7.5" fontFamily="monospace">{unitStatus.ptoConnected ? 'ENGAGED' : 'OPEN'}</text>
              <line x1="160" y1="115" x2="224" y2="115" stroke="#334155" />
              <text x="192" y="135" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">Hyd. Gen.</text>
              <text x="192" y="149" textAnchor="middle" fill={col(unitStatus.hydraulicGenOn)} fontSize="7.5" fontFamily="monospace">{unitStatus.hydraulicGenOn ? 'ON' : 'OFF'}</text>
            </g>

            {/* Winch Drum */}
            <g className="cursor-pointer" onClick={() => setSelected('winch')}>
              <circle cx="322" cy="112" r="46" fill="#1e293b" stroke={selected === 'winch' ? '#fbbf24' : '#38bdf8'} strokeWidth={selected === 'winch' ? 3 : 2} />
              <circle cx="322" cy="112" r="30" fill="#0b1324" stroke="#64748b" strokeWidth="6" strokeDasharray="6 4" />
              <g>
                <line x1="322" y1="70" x2="322" y2="154" stroke="#94a3b8" strokeWidth="2" />
                <line x1="280" y1="112" x2="364" y2="112" stroke="#94a3b8" strokeWidth="2" />
                {animate && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from={phase === 'rih' ? '0 322 112' : '360 322 112'}
                    to={phase === 'rih' ? '360 322 112' : '0 322 112'}
                    dur={`${Math.max(0.7, 2.4 / Math.max(1, speedMMin / 20)).toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                )}
              </g>
              <text x="322" y="178" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
                {tensionKn.toFixed(1)} kN · {speedMMin.toFixed(1)} m/m
              </text>
            </g>

            {/* Slip Ring */}
            <g className="cursor-pointer" onClick={() => { setSelected('slipring'); onToggleKey('slipRingConnected'); }}>
              <rect x="378" y="88" width="32" height="48" rx="4" fill="#111827" stroke={col(unitStatus.slipRingConnected)} strokeWidth={selected === 'slipring' ? 3 : 2} />
              <text x="394" y="110" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">SLIP</text>
              <text x="394" y="121" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">RING</text>
            </g>

            {/* Surface Panels Rack (Oscillography, Display, AC/DC, Line Ctrl, Hoist Proc) */}
            <g className="cursor-pointer" onClick={() => { setSelected('panels'); onToggleKey('surfacePanelOn'); }}>
              <rect x="440" y="50" width="124" height="128" rx="5" fill="#111827" stroke={col(unitStatus.surfacePanelOn)} strokeWidth={selected === 'panels' ? 3 : 2} />
              {['Oscillography', 'Display Screen', 'AC/DC Power Supply', 'Line Control Panel', 'Hoist Processor'].map((lbl, idx) => (
                <g key={lbl}>
                  <rect x="448" y={58 + idx * 23} width="108" height="19" rx="3" fill="#020617" stroke="#334155" />
                  <circle cx="456" cy={67 + idx * 23} r="2.6" fill={col(unitStatus.surfacePanelOn)} />
                  <text x="464" y={70 + idx * 23} fill="#e2e8f0" fontSize="7.4" fontFamily="monospace">{lbl}</text>
                </g>
              ))}
            </g>

            {/* Main Computer */}
            <g className="cursor-pointer" onClick={() => { setSelected('computer'); onToggleKey('acquisitionOsOn'); }}>
              <rect x="576" y="64" width="90" height="100" rx="5" fill="#111827" stroke={col(unitStatus.acquisitionOsOn)} strokeWidth={selected === 'computer' ? 3 : 2} />
              <rect x="584" y="74" width="74" height="44" rx="3" fill="#020617" stroke={col(unitStatus.acquisitionOsOn)} />
              <text x="621" y="94" textAnchor="middle" fill={unitStatus.acquisitionOsOn ? '#67e8f9' : '#64748b'} fontSize="7.5" fontFamily="monospace">ACQ. OS</text>
              <text x="621" y="108" textAnchor="middle" fill={col(unitStatus.acquisitionOsOn)} fontSize="7.5" fontFamily="monospace">{unitStatus.acquisitionOsOn ? 'ONLINE' : 'OFFLINE'}</text>
              <text x="621" y="142" textAnchor="middle" fill="#cbd5e1" fontSize="7.8" fontWeight="700">Main Computer</text>
              <text x="621" y="154" textAnchor="middle" fill="#64748b" fontSize="6.8" fontFamily="monospace">Backup / CD</text>
            </g>
          </svg>
        </div>

        <div className="xl:col-span-4 bg-slate-950/70 border border-slate-800 rounded-lg p-3 space-y-2 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono-tech text-cyan-400">Att. V · {info.page}</div>
              <h5 className="text-sm font-bold text-white">{info.name}</h5>
            </div>
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
          <p className="text-slate-300 leading-relaxed">{info.desc}</p>
          <p className="text-[10.5px] text-amber-200/85">
            Clicking toggles the component power/status state directly linked to Module 1 Job Preparation.
          </p>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 3. MODULE 4 — CABLE, SHEAVE & CABLEHEAD DETAIL (ATT. V pp. 169–171)
 * ========================================================================= */
export const SheaveAndCableDetail2D: React.FC<{
  tensionKn: number;
  speedMMin: number;
  isRunning: boolean;
  phase: Att5PhaseId;
  reducedMotion: boolean;
  continuityOk: boolean;
  insulationMohm: string;
}> = ({ tensionKn, speedMMin, isRunning, phase, reducedMotion, continuityOk, insulationMohm }) => {
  const animate = isRunning && !reducedMotion && phase !== 'standby';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-white">Module 4 — Cable, Sheave &amp; Cablehead Engineering Detail</h4>
        <span className="text-[10px] font-mono-tech text-cyan-300">SOURCE: pp. 169–171</span>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 680 190" className="w-full min-w-[560px] h-auto rounded-lg bg-[#080e1c] border border-slate-800">
          {/* Upper Sheave Rigging */}
          <rect x="20" y="14" width="210" height="162" rx="8" fill="#0b1324" stroke="#1e293b" />
          <text x="125" y="30" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontWeight="700" fontFamily="monospace">UPPER SHEAVE &amp; LOAD CELL</text>
          <line x1="125" y1="38" x2="125" y2="62" stroke="#94a3b8" strokeWidth="4" />
          <rect x="96" y="54" width="58" height="10" rx="2" fill="#64748b" />
          <text x="160" y="62" fill="#94a3b8" fontSize="7" fontFamily="monospace">T-Bar / Cross Bar</text>
          <rect x="108" y="68" width="34" height="24" rx="4" fill="#111827" stroke="#10b981" strokeWidth="2" />
          <text x="125" y="83" textAnchor="middle" fill="#6ee7b7" fontSize="7.5" fontFamily="monospace">{tensionKn.toFixed(1)}kN</text>
          <circle cx="125" cy="126" r="28" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />
          <circle cx="125" cy="126" r="8" fill="#0b1324" stroke="#e2e8f0" strokeWidth="2" />
          <g>
            <line x1="125" y1="100" x2="125" y2="152" stroke="#64748b" strokeWidth="1.8" />
            <line x1="99" y1="126" x2="151" y2="126" stroke="#64748b" strokeWidth="1.8" />
            {animate && <animateTransform attributeName="transform" type="rotate" from={phase === 'rih' ? '0 125 126' : '360 125 126'} to={phase === 'rih' ? '360 125 126' : '0 125 126'} dur="1.8s" repeatCount="indefinite" />}
          </g>
          <text x="125" y="168" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Raised to/above Monkey Board</text>

          {/* Floor Sheave */}
          <rect x="242" y="14" width="200" height="162" rx="8" fill="#0b1324" stroke="#1e293b" />
          <text x="342" y="30" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontWeight="700" fontFamily="monospace">FLOOR SHEAVE &amp; ANCHOR</text>
          <line x1="274" y1="146" x2="342" y2="108" stroke="#fbbf24" strokeWidth="4" strokeDasharray="4 3" />
          <text x="262" y="164" fill="#fcd34d" fontSize="7" fontFamily="monospace">Certified Floor Chain / Stand</text>
          <circle cx="342" cy="108" r="24" fill="#1e293b" stroke="#cbd5e1" strokeWidth="3" />
          <circle cx="342" cy="108" r="6" fill="#fbbf24" />
          <path d="M 262 108 L 342 84 L 418 48" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 4">
            {animate && <animate attributeName="stroke-dashoffset" from="18" to="0" dur={`${Math.max(0.4, 2 / Math.max(1, speedMMin / 15)).toFixed(2)}s`} repeatCount="indefinite" />}
          </path>
          <text x="342" y="148" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">Never touch while running!</text>

          {/* Cablehead Cutaway */}
          <rect x="454" y="14" width="206" height="162" rx="8" fill="#0b1324" stroke="#1e293b" />
          <text x="557" y="30" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontWeight="700" fontFamily="monospace">CABLEHEAD CUTAWAY</text>
          <rect x="488" y="68" width="138" height="44" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <rect x="504" y="64" width="10" height="52" rx="2" fill="#f59e0b" />
          <rect x="588" y="64" width="10" height="52" rx="2" fill="#f59e0b" />
          <line x1="464" y1="90" x2="646" y2="90" stroke={continuityOk ? '#10b981' : '#f43f5e'} strokeWidth="4" />
          <text x="509" y="56" textAnchor="middle" fill="#fcd34d" fontSize="7" fontFamily="monospace">O-Rings</text>
          <text x="557" y="130" textAnchor="middle" fill={continuityOk ? '#6ee7b7' : '#fb7185'} fontSize="8" fontFamily="monospace">
            Continuity: {continuityOk ? 'OK' : 'CHECK'}
          </text>
          <text x="557" y="144" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            Insulation: {insulationMohm || 'Not entered'} MΩ
          </text>
          <text x="557" y="162" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Inspect O-ring &amp; conductor (p. 170)</text>
        </svg>
      </div>
    </div>
  );
};

/* =========================================================================
 * 4. MODULE 5 — LOGGING TOOL STRING ASSEMBLY (BOTTOM-FIRST, p. 171)
 * ========================================================================= */
const TOOL_STACK = [
  { id: 'head', label: 'Cablehead', color: '#94a3b8', detail: 'Connects armored wireline cable to top of tool string; check insulation & continuity (p. 169).' },
  { id: 'ccl', label: 'CCL', color: '#2dd4bf', detail: 'Casing Collar Locator — depth tie-in across casing couplings (Table 12-2 cased-hole runs).' },
  { id: 'gr', label: 'GR / SGR', color: '#10b981', detail: 'Gamma Ray / Spectral GR — lithology & correlation (Table 12-2 all intervals).' },
  { id: 'sonic', label: 'Sonic DT', color: '#a78bfa', detail: 'Acoustic slowness — verify DT ~57 μs/ft reference observation inside casing (p. 172).' },
  { id: 'cnc', label: 'Neutron CNC', color: '#38bdf8', detail: 'Compensated Neutron (source label CNC) — requires source catcher during loading (p. 171).' },
  { id: 'den', label: 'Density DEN', color: '#f59e0b', detail: 'Bulk Density skid — load source with wellhead covered; 65 ft clearance for irrelevant staff (p. 170).' },
  { id: 'cal', label: 'Caliper Arms', color: '#22d3ee', detail: 'Articulated mechanical arms check casing ID & open-hole washouts; open during logging up (p. 172).' },
];

export const ToolStringAssembly2D: React.FC<{
  armOpen: boolean;
  onToggleArm: () => void;
  sourceLoaded: boolean;
  onToggleSource: () => void;
  reducedMotion: boolean;
}> = ({ armOpen, onToggleArm, sourceLoaded, onToggleSource, reducedMotion }) => {
  const [selected, setSelected] = useState<string>('cal');
  const selObj = TOOL_STACK.find((s) => s.id === selected) ?? TOOL_STACK[TOOL_STACK.length - 1];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-white">Module 5 — Downhole Logging Tool String Assembly (Bottom-First)</h4>
          <p className="text-[10.5px] text-slate-400">
            Per Attachment V p. 171: hang bottom instrument first; assemble upward; apply standoff/centralizers (p. 168).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button type="button" onClick={onToggleArm} className={`px-2.5 py-1 rounded border font-semibold cursor-pointer ${armOpen ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-700 text-slate-300'}`}>
            Arms: {armOpen ? 'OPEN' : 'CLOSED'}
          </button>
          <button type="button" onClick={onToggleSource} className={`px-2.5 py-1 rounded border font-semibold cursor-pointer ${sourceLoaded ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-700 text-slate-300'}`}>
            Source: {sourceLoaded ? 'LOADED (65 ft)' : 'NOT LOADED'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-8 overflow-x-auto">
          <svg viewBox="0 0 700 132" className="w-full min-w-[580px] h-auto rounded-lg bg-[#080e1c] border border-slate-800">
            {/* Borehole wall reference */}
            <line x1="20" y1="22" x2="680" y2="22" stroke="#334155" strokeWidth="2" strokeDasharray="6 4" />
            <line x1="20" y1="108" x2="680" y2="108" stroke="#334155" strokeWidth="2" strokeDasharray="6 4" />
            {/* Cable entering left */}
            <line x1="16" y1="65" x2="54" y2="65" stroke="#38bdf8" strokeWidth="3" />

            {/* Tool Segments Left -> Right = Top -> Bottom */}
            {TOOL_STACK.map((seg, i) => {
              const x = 54 + i * 86;
              const isSel = selected === seg.id;
              return (
                <g key={seg.id} className="cursor-pointer" onClick={() => setSelected(seg.id)}>
                  <rect
                    x={x}
                    y={49}
                    width={78}
                    height={32}
                    rx="4"
                    fill="#0f172a"
                    stroke={isSel ? '#fbbf24' : seg.color}
                    strokeWidth={isSel ? 3 : 2}
                  />
                  <text x={x + 39} y={69} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700" fontFamily="monospace">
                    {seg.label}
                  </text>
                  <text x={x + 39} y={124} textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">
                    #{TOOL_STACK.length - i}
                  </text>

                  {/* Connector sub */}
                  {i < TOOL_STACK.length - 1 && <rect x={x + 78} y={58} width={8} height={14} fill="#475569" />}

                  {/* Sonic acoustic pulse rings */}
                  {seg.id === 'sonic' && !reducedMotion && (
                    <circle cx={x + 39} cy={42} r="4" fill="none" stroke="#a78bfa" strokeWidth="1.2">
                      <animate attributeName="r" from="2" to="14" dur="1.4s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.9" to="0" dur="1.4s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* Radioactive Source Dot on DEN/CNC when loaded */}
                  {(seg.id === 'den' || seg.id === 'cnc') && sourceLoaded && (
                    <circle cx={x + 68} cy={56} r="4" fill="#f59e0b" stroke="#0f172a" strokeWidth="1" />
                  )}

                  {/* Animated Articulated Caliper Arms */}
                  {seg.id === 'cal' && (
                    <>
                      <path
                        d={armOpen ? `M ${x + 18} 49 L ${x + 40} 24 L ${x + 62} 49` : `M ${x + 18} 49 L ${x + 40} 44 L ${x + 62} 49`}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="2.5"
                      />
                      <path
                        d={armOpen ? `M ${x + 18} 81 L ${x + 40} 106 L ${x + 62} 81` : `M ${x + 18} 81 L ${x + 40} 86 L ${x + 62} 81`}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="2.5"
                      />
                    </>
                  )}
                </g>
              );
            })}
            {/* Bullnose */}
            <path d="M 656 51 Q 678 65 656 79 Z" fill="#64748b" />
            <text x="54" y="15" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">TOP (SURFACE CABLE) → BOTTOM (#1 FIRST IN HOLE)</text>
          </svg>
        </div>

        <div className="lg:col-span-4 bg-slate-950/70 border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs">
          <div className="font-bold text-white">{selObj.label}</div>
          <p className="text-slate-300 leading-relaxed">{selObj.detail}</p>
          <div className="flex items-start gap-1.5 text-[10.5px] text-amber-200/90 pt-1">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
            <span>Safety-critical lifting &amp; source loading require approved company procedures and qualified personnel.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
