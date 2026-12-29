import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { ATT6_RIG_EQUIPMENT } from '../../data/bucs151hAttachment6Data';
import { LatticeDerrick, OilfieldBackdrop, OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface RigEquipment2DProps {
  hookloadMt: number;
  torqueKnm: number;
  activePitM3: number;
  pumpsOnline: number;
  reducedMotion: boolean;
}

const COMP_DETAIL: Record<string, { title: string; spec: string; note: string; page: string }> = {
  crown: { title: 'Crown Block — TC450', spec: 'Rated Capacity: 450 MT', note: 'Static overhead block supporting traveling block and drill string load (printed OCR shows "own block").', page: 'Att. VI, p. 175' },
  block: { title: 'Traveling Block — YC450', spec: 'Rated Capacity: 450 MT', note: 'Moves vertically inside derrick driven by drawworks JC-70DB.', page: 'Att. VI, p. 175' },
  topdrive: { title: 'Top Drive — DQ-70BSD', spec: 'Beijing Petroleum Machinery Co., Ltd · 35 MPa · 450 MT · Continuous 56 kN·m · Max Make-Up 90 kN·m', note: 'Primary rotary drive system on Rig 70DB (BHDC-36).', page: 'Att. VI, p. 175' },
  drawworks: { title: 'Drawworks — JC-70DB', spec: '2000 HP · Electric VFD', note: 'Main hoisting drum controlling trip speed and hookload.', page: 'Att. VI, p. 175' },
  pumps: { title: 'Mud Pumps — F-1600HL (×3)', spec: 'Baoji Oilfield Machinery Co., Ltd. · 3 sets', note: 'High-pressure triplex mud pumps feeding standpipe & downhole circulation.', page: 'Att. VI, p. 175' },
  pits: { title: 'Mud Pit System', spec: 'Active: 480 m³ · Reserve: 240 m³ (Total: 720 m³)', note: 'Active circulating pits supply F-1600HL pumps; reserve holds weighted/kill mud.', page: 'Att. VI, p. 175' },
  mudlog: { title: 'DML-DATALOG Mudlogging Unit', spec: 'Joint-manufactured by BHDC NO.1 Mud Logging Co. & Canadian Datalog Co.', note: 'Monitors gas, cuttings, depth, and drilling parameters continuously.', page: 'Att. VI, p. 175' },
};

const UtilGauge: React.FC<{
  label: string;
  value: number;
  max: number;
  warn: number;
  danger: number;
  unit: string;
  sublabel: string;
}> = ({ label, value, max, warn, danger, unit, sublabel }) => {
  const clamped = Math.max(0, Math.min(max, value));
  const cx = 75;
  const cy = 66;
  const r = 46;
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
  const tip = pt(clamped, 37);
  const col = value >= danger ? '#f43f5e' : value >= warn ? '#f59e0b' : '#10b981';

  return (
    <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-2 flex flex-col items-center">
      <svg viewBox="0 0 150 108" className="w-full max-w-[160px] h-auto" role="img" aria-label={label}>
        <path d={arc(0, warn)} fill="none" stroke="#10b981" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
        <path d={arc(warn, danger)} fill="none" stroke="#f59e0b" strokeWidth="7" opacity="0.85" />
        <path d={arc(danger, max)} fill="none" stroke="#f43f5e" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
        <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke={col} strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
        <text x={cx} y="90" textAnchor="middle" fill={col} fontSize="13.5" fontWeight="800" fontFamily="monospace">{value.toFixed(0)}</text>
        <text x={cx} y="102" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontFamily="monospace">{unit} · {sublabel}</text>
      </svg>
      <div className="text-[10.5px] font-semibold text-slate-300 -mt-1">{label}</div>
    </div>
  );
};

export const RigEquipment2D: React.FC<RigEquipment2DProps> = ({
  hookloadMt,
  torqueKnm,
  activePitM3,
  pumpsOnline,
  reducedMotion,
}) => {
  const [selected, setSelected] = useState<string>('topdrive');
  const info = COMP_DETAIL[selected] ?? COMP_DETAIL.topdrive;
  const pitRatio = Math.max(0.05, Math.min(1, activePitM3 / 480));
  const strokeFor = (id: string, base: string) => (selected === id ? '#fbbf24' : base);

  return (
    <div className="space-y-4">
      {/* Live Equipment Rating Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <UtilGauge
          label="Hookload vs TC450 / YC450"
          value={hookloadMt}
          max={500}
          warn={360}
          danger={450}
          unit="MT"
          sublabel="Max 450"
        />
        <UtilGauge
          label="TDS Torque vs DQ-70BSD"
          value={torqueKnm}
          max={100}
          warn={56}
          danger={90}
          unit="kN·m"
          sublabel="Cont 56 / Max 90"
        />
        <UtilGauge
          label="Active Mud Pit Level"
          value={activePitM3}
          max={480}
          warn={420}
          danger={465}
          unit="m³"
          sublabel="Cap 480 m³"
        />
      </div>

      {/* Interactive 2D Rig 70DB Schematic */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-xs font-bold text-white">Interactive 2D Rig 70DB (BHDC-36) Equipment Schematic</h3>
            <span className="text-[10px] font-mono-tech text-cyan-300">CLICK ANY UNIT · p. 175</span>
          </div>
          <svg viewBox="0 0 700 320" className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800">
            <OilfieldSvgDefs prefix="att6" />
            <OilfieldBackdrop width={700} groundY={256} height={320} prefix="att6" />
            <rect x="0" y="256" width="700" height="32" fill="#6b4f32" fillOpacity="0.4" />
            <rect x="0" y="256" width="700" height="32" fill="url(#att6-sand)" />
            <rect x="0" y="288" width="700" height="32" fill="#334155" fillOpacity="0.55" />
            <rect x="0" y="288" width="700" height="32" fill="url(#att6-shale)" />

            {/* Detailed K-Braced 70DB Derrick */}
            <LatticeDerrick cx={250} baseY={256} topY={42} baseHalfW={52} topHalfW={18} bays={5} deckY={226} prefix="att6" />

            {/* Crown Block TC450 */}
            <g className="cursor-pointer" onClick={() => setSelected('crown')}>
              <rect x="220" y="26" width="60" height="18" rx="3" fill="url(#att6-amber-metal)" stroke={strokeFor('crown', '#fde68a')} strokeWidth="2" />
              <text x="250" y="38" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="800" fontFamily="monospace">TC450</text>
              <text x="250" y="16" textAnchor="middle" fill="#bae6fd" fontSize="7.5" fontWeight="700" fontFamily="monospace">Crown Block 450MT</text>
            </g>

            {/* Multi-Sheave Drilling Lines */}
            {[-10, -4, 4, 10].map((dx) => (
              <line key={dx} x1={250 + dx} y1="44" x2={250 + dx} y2="96" stroke="#cbd5e1" strokeWidth="1.2" />
            ))}

            {/* Traveling Block YC450 */}
            <g className="cursor-pointer" onClick={() => setSelected('block')}>
              <rect x="228" y="96" width="44" height="28" rx="4" fill="url(#att6-steel-h)" stroke={strokeFor('block', '#e2e8f0')} strokeWidth="2" />
              <text x="250" y="113" textAnchor="middle" fill="#0f172a" fontSize="8.5" fontWeight="800" fontFamily="monospace">YC450</text>
            </g>

            {/* Top Drive DQ-70BSD */}
            <g className="cursor-pointer" onClick={() => setSelected('topdrive')}>
              <rect x="222" y="130" width="56" height="44" rx="5" fill={torqueKnm > 56 ? 'url(#att6-amber-metal)' : 'url(#att6-steel-v)'} stroke={strokeFor('topdrive', torqueKnm > 56 ? '#f59e0b' : '#10b981')} strokeWidth="2.2" />
              <text x="250" y="149" textAnchor="middle" fill={torqueKnm > 56 ? '#0f172a' : '#6ee7b7'} fontSize="8" fontWeight="800" fontFamily="monospace">DQ-70BSD</text>
              <text x="250" y="162" textAnchor="middle" fill={torqueKnm > 56 ? '#1e293b' : '#e2e8f0'} fontSize="7" fontFamily="monospace">{torqueKnm} kN·m</text>
              {/* Drillpipe down to cellar */}
              <line x1="250" y1="174" x2="250" y2="306" stroke="#e2e8f0" strokeWidth="4" />
            </g>

            {/* Drawworks JC-70DB Housing + Drum */}
            <g className="cursor-pointer" onClick={() => setSelected('drawworks')}>
              <ellipse cx="101" cy="252" rx="52" ry="3.5" fill="#020617" fillOpacity="0.65" />
              <rect x="52" y="182" width="98" height="68" rx="6" fill="url(#att6-steel-v)" stroke={strokeFor('drawworks', '#a78bfa')} strokeWidth="2.2" />
              <circle cx="72" cy="216" r="14" fill="#0f172a" stroke="#c4b5fd" strokeWidth="2" />
              <circle cx="72" cy="216" r="5" fill="#a78bfa" />
              <text x="114" y="206" textAnchor="middle" fill="#ede9fe" fontSize="8.8" fontWeight="800" fontFamily="monospace">JC-70DB</text>
              <text x="114" y="219" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="monospace">2000 HP VFD</text>
              <text x="114" y="232" textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="monospace">{hookloadMt} MT</text>
            </g>
            <line x1="150" y1="190" x2="222" y2="36" stroke="#cbd5e1" strokeWidth="1.6" strokeDasharray="5 3" />

            {/* High-Pressure Mud Standpipe Line */}
            <path d="M 358 214 L 358 148 L 280 148" fill="none" stroke="#334155" strokeWidth="7" strokeLinejoin="round" />
            <path d="M 358 214 L 358 148 L 280 148" fill="none" stroke={pumpsOnline > 0 ? '#22d3ee' : '#64748b'} strokeWidth="3.2" strokeDasharray="7 5" strokeLinejoin="round">
              {pumpsOnline > 0 && !reducedMotion && (
                <animate attributeName="stroke-dashoffset" from="24" to="0" dur={`${Math.max(0.5, 1.8 / pumpsOnline).toFixed(2)}s`} repeatCount="indefinite" />
              )}
            </path>

            {/* 3x Industrial F-1600HL Triplex Mud Pump Skids */}
            <g className="cursor-pointer" onClick={() => setSelected('pumps')}>
              {[0, 1, 2].map((i) => {
                const online = i < pumpsOnline;
                const px = 340 + i * 56;
                return (
                  <g key={i}>
                    <rect x={px} y="246" width="50" height="6" rx="1" fill="#0f172a" />
                    <rect x={px + 2} y="210" width="46" height="36" rx="4" fill="url(#att6-steel-v)" stroke={strokeFor('pumps', online ? '#22d3ee' : '#475569')} strokeWidth="2" />
                    <circle cx={px + 12} cy="228" r="5" fill={online ? '#06b6d4' : '#334155'} stroke="#e2e8f0" strokeWidth="0.9" />
                    <text x={px + 31} y="226" textAnchor="middle" fill={online ? '#e0f2fe' : '#94a3b8'} fontSize="7" fontWeight="700" fontFamily="monospace">MP-{i + 1}</text>
                    <text x={px + 31} y="238" textAnchor="middle" fill={online ? '#34d399' : '#64748b'} fontSize="6.5" fontWeight="700" fontFamily="monospace">{online ? 'ON' : 'STBY'}</text>
                  </g>
                );
              })}
              <text x="424" y="201" textAnchor="middle" fill="#e2e8f0" fontSize="8.2" fontWeight="700" fontFamily="monospace">F-1600HL ×3 Triplex Pumps</text>
            </g>

            {/* Cutaway Metallic Active 480 m3 & Reserve 240 m3 Mud Pits */}
            <g className="cursor-pointer" onClick={() => setSelected('pits')}>
              <rect x="520" y="196" width="102" height="58" rx="4" fill="url(#att6-steel-v)" stroke={strokeFor('pits', '#38bdf8')} strokeWidth="2" />
              <rect x="525" y="201" width="92" height="48" rx="2" fill="#042f2e" />
              <rect x="525" y={249 - pitRatio * 46} width="92" height={pitRatio * 46} fill="url(#att6-teal-mud)" />
              <text x="571" y="220" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800" fontFamily="monospace">ACTIVE</text>
              <text x="571" y="234" textAnchor="middle" fill="#ecfeff" fontSize="7.6" fontFamily="monospace">{activePitM3} / 480 m³</text>

              <rect x="628" y="210" width="58" height="44" rx="4" fill="url(#att6-steel-v)" stroke={strokeFor('pits', '#94a3b8')} strokeWidth="1.6" />
              <rect x="632" y="215" width="50" height="34" rx="2" fill="#082f49" />
              <rect x="632" y="226" width="50" height="23" fill="url(#att6-cyan-fluid)" opacity="0.65" />
              <text x="657" y="231" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="700" fontFamily="monospace">RESERVE</text>
              <text x="657" y="242" textAnchor="middle" fill="#e0f2fe" fontSize="6.5" fontFamily="monospace">240 m³</text>
            </g>

            {/* Detailed DML-DATALOG Mud Logging Cabin */}
            <g className="cursor-pointer" onClick={() => setSelected('mudlog')}>
              <rect x="536" y="88" width="28" height="7" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.7" />
              <rect x="520" y="95" width="156" height="60" rx="6" fill="url(#att6-steel-v)" stroke={strokeFor('mudlog', '#f59e0b')} strokeWidth="2" />
              <rect x="530" y="105" width="44" height="28" rx="2" fill="#020617" stroke="#64748b" strokeWidth="0.9" />
              <path d="M 533 121 L 542 114 L 550 124 L 558 112 L 570 119" fill="none" stroke="#34d399" strokeWidth="1.3" />
              <text x="626" y="118" textAnchor="middle" fill="#fde68a" fontSize="8.8" fontWeight="800" fontFamily="monospace">DML-DATALOG</text>
              <text x="626" y="131" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">Mud Logging Unit</text>
              <text x="626" y="143" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="monospace">BHDC NO.1 / Datalog</text>
            </g>
            <line x1="598" y1="155" x2="598" y2="196" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
          </svg>
        </div>

        {/* Selected Spec Inspector */}
        <div className="xl:col-span-4 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono-tech text-cyan-400">{info.page}</div>
                <h4 className="text-sm font-bold text-white">{info.title}</h4>
              </div>
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <div className="font-mono-tech text-[11px] text-amber-200 bg-slate-950/70 rounded px-2.5 py-2 border border-slate-800">
              {info.spec}
            </div>
            <p className="text-slate-300 leading-relaxed">{info.note}</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1.5 text-[11px] max-h-56 overflow-y-auto">
            <div className="font-bold text-white px-1">All Rig Specs (p. 175)</div>
            {ATT6_RIG_EQUIPMENT.map((item) => (
              <div key={item.id} className="px-2 py-1.5 rounded bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] text-slate-400">{item.label}</div>
                <div className="text-slate-200 font-medium">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
