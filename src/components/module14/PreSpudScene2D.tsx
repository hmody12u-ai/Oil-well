import { useState } from 'react';
import { M14_PRESPUD_CHECKLIST } from '../../data/bucs151hModule14Data';
import type { M14ChecklistStatus } from '../../types/module14';

interface PreSpudScene2DProps {
  timeSec: number;
  stepIndex: number;
  showLabels: boolean;
}

const STATUS_CYCLE: M14ChecklistStatus[] = ['Not Verified', 'Pending', 'In Progress', 'Completed'];

const STATUS_STYLES: Record<M14ChecklistStatus, string> = {
  Completed: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
  'In Progress': 'bg-amber-500/15 border-amber-500/40 text-amber-300',
  Pending: 'bg-slate-800 border-slate-600 text-slate-300',
  'Not Verified': 'bg-rose-500/15 border-rose-500/40 text-rose-300',
};

export function PreSpudScene2D({ timeSec, stepIndex, showLabels }: PreSpudScene2DProps) {
  const [statuses, setStatuses] = useState<Record<string, M14ChecklistStatus>>(() =>
    Object.fromEntries(M14_PRESPUD_CHECKLIST.map((i) => [i.id, i.defaultStatus]))
  );
  const [selectedZone, setSelectedZone] = useState<string>('derrick');

  const dashOffset = -timeSec * 36;
  const shakerShake = Math.sin(timeSec * 28) * 1.4;
  const pistonShift = Math.sin(timeSec * 8) * 6;
  const rotaryPulse = 0.55 + Math.sin(timeSec * 4) * 0.35;

  const zoneInfo: Record<string, { title: string; detail: string }> = {
    derrick: {
      title: 'Drilling Rig & Derrick (Rig 70DB / BHDC-36)',
      detail: 'Vertical steel mast aligned directly over the pad bs217h cellar centerline for hoisting drillstring and casing.',
    },
    floor: {
      title: 'Rig Floor & Rotary Table',
      detail: 'Main working platform housing rotary drive, slips area, and hoisting control station above the wellhead cellar.',
    },
    tanks: {
      title: 'Mud Tanks & Circulation System',
      detail: 'Active and reserve mud pits prepared with initial pre-hydrated bentonite fluid before spudding.',
    },
    pumps: {
      title: 'Mud Pumps',
      detail: 'Triplex reciprocating pumps circulating drilling fluid from active tanks up the standpipe and down the drillstring.',
    },
    shakers: {
      title: 'Solids-Control & Shale Shakers',
      detail: 'Primary vibrating screen deck bank separating returning cuttings from the liquid mud circuit.',
    },
    bha: {
      title: 'BHA Inspection Area',
      detail: 'Dedicated rack for measuring, calipering, and recording bottom-hole assembly tally sheets.',
    },
    wellhead: {
      title: 'Wellhead Equipment Staging',
      detail: 'Staged 21-1/4" casing head, flanges, and surface BOP assembly components ready for post-20" casing install.',
    },
    casing: {
      title: 'Casing & Drilling Tools Rack',
      detail: '20" surface casing joints, centralizers, and handling tools organized by running sequence.',
    },
    safety: {
      title: 'Safety Inspection & Crew-Readiness Zone',
      detail: 'Pre-spud safety meeting point confirming crew responsibilities, egress routes, and readiness gates (educational status only).',
    },
  };

  const activeInfo = zoneInfo[selectedZone] ?? zoneInfo.derrick;

  const cycleStatus = (id: string) => {
    setStatuses((prev) => {
      const idx = STATUS_CYCLE.indexOf(prev[id] ?? 'Not Verified');
      return { ...prev, [id]: STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length] };
    });
  };

  const focusGlow = (zone: string, stepMatch: number) =>
    selectedZone === zone
      ? '#22d3ee'
      : stepIndex === stepMatch
        ? '#fbbf24'
        : '#334155';

  return (
    <div className="space-y-3">
      {/* Interactive 2D Rig-Site Preparation Scene */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <svg
          viewBox="0 0 920 380"
          className="w-full h-auto block"
          role="img"
          aria-label="Animated 2D pre-spud rig site preparation scene for BUCS-151H"
        >
          <defs>
            <linearGradient id="m14Sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="m14Mud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          {/* Sky & Pad Ground */}
          <rect x="0" y="0" width="920" height="270" fill="url(#m14Sky)" />
          <rect x="0" y="270" width="920" height="110" fill="#292524" />
          <line x1="0" y1="270" x2="920" y2="270" stroke="#78716c" strokeWidth="2" />
          {/* Underground cellar silhouette */}
          <rect x="330" y="270" width="60" height="36" fill="#0f172a" stroke="#57534e" strokeWidth="1.5" />
          <rect x="355" y="270" width="10" height="110" fill="#1e293b" />

          {/* Mud circulation pipes (animated dashed flow) */}
          <path
            d="M 552 248 L 598 248 L 598 188 L 415 188 L 415 212"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="4"
            strokeDasharray="10 8"
            strokeDashoffset={dashOffset}
          />
          <path
            d="M 380 278 L 470 278 L 470 250 L 668 250"
            fill="none"
            stroke="#d97706"
            strokeWidth="4"
            strokeDasharray="8 8"
            strokeDashoffset={-dashOffset}
          />

          {/* 1. Derrick & Mast */}
          <g onClick={() => setSelectedZone('derrick')} className="cursor-pointer">
            <polygon
              points="310,224 342,32 378,32 410,224"
              fill="none"
              stroke={focusGlow('derrick', 0)}
              strokeWidth="4"
            />
            {[68, 108, 148, 188].map((y, idx) => {
              const inset = (4 - idx) * 6;
              return (
                <g key={y} stroke="#64748b" strokeWidth="1.6">
                  <line x1={314 + inset} y1={y} x2={406 - inset} y2={y} />
                  <line x1={314 + inset} y1={y} x2={406 - inset} y2={y + 36} />
                  <line x1={406 - inset} y1={y} x2={314 + inset} y2={y + 36} />
                </g>
              );
            })}
            {/* Traveling block hoisting gently */}
            <rect
              x="348"
              y={78 + Math.sin(timeSec * 1.4) * 14}
              width="24"
              height="26"
              rx="3"
              fill="#f59e0b"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <line x1="360" y1="32" x2="360" y2={78 + Math.sin(timeSec * 1.4) * 14} stroke="#cbd5e1" strokeWidth="2" />
            <rect x="336" y="20" width="48" height="12" rx="2" fill="#e11d48" />
          </g>

          {/* 2. Rig Floor & Rotary Table */}
          <g onClick={() => setSelectedZone('floor')} className="cursor-pointer">
            <rect x="290" y="224" width="140" height="14" rx="2" fill="#475569" stroke={focusGlow('floor', 0)} strokeWidth="2" />
            <rect x="298" y="238" width="14" height="32" fill="#334155" />
            <rect x="408" y="238" width="14" height="32" fill="#334155" />
            {/* Rotary Table */}
            <rect x="342" y="218" width="36" height="8" rx="2" fill="#22d3ee" fillOpacity={rotaryPulse} />
          </g>

          {/* 3. Mud Tanks */}
          <g onClick={() => setSelectedZone('tanks')} className="cursor-pointer">
            {[690, 748, 806].map((tx) => (
              <g key={tx}>
                <rect x={tx} y="224" width="52" height="46" rx="3" fill="#1e293b" stroke={focusGlow('tanks', 1)} strokeWidth="2" />
                <rect x={tx + 3} y="238" width="46" height="29" rx="1" fill="url(#m14Mud)" />
                {/* Agitator wave */}
                <path
                  d={`M ${tx + 4} ${238 + Math.sin(timeSec * 4 + tx) * 1.5} Q ${tx + 26} ${234 - Math.sin(timeSec * 4) * 2} ${tx + 48} ${238}`}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="1.2"
                />
              </g>
            ))}
          </g>

          {/* 4. Mud Pumps */}
          <g onClick={() => setSelectedZone('pumps')} className="cursor-pointer">
            <rect x="476" y="228" width="80" height="42" rx="4" fill="#0f766e" stroke={focusGlow('pumps', 1)} strokeWidth="2" />
            <rect x="488" y="238" width="22" height="16" rx="2" fill="#134e4a" />
            {/* Reciprocating pistons */}
            <line x1={514 + pistonShift} y1="246" x2="544" y2="246" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            <circle cx={514 + pistonShift} cy="246" r="3" fill="#fbbf24" />
            <rect x="482" y="220" width="24" height="8" rx="1" fill="#94a3b8" />
          </g>

          {/* 5. Shale Shakers */}
          <g onClick={() => setSelectedZone('shakers')} className="cursor-pointer">
            <rect x="588" y="218" width="82" height="52" rx="3" fill="#334155" stroke={focusGlow('shakers', 1)} strokeWidth="2" />
            <g transform={`translate(${shakerShake}, ${shakerShake * 0.4})`}>
              <polygon points="596,232 662,226 662,240 596,246" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1="600" y1="238" x2="658" y2="233" stroke="#94a3b8" strokeDasharray="3 3" />
            </g>
            {/* Cuttings discharge particles */}
            {[0, 1, 2].map((i) => {
              const cy = 248 + ((timeSec * 24 + i * 7) % 18);
              return <circle key={i} cx={668 + i * 3} cy={cy} r="2.2" fill="#a8a29e" />;
            })}
          </g>

          {/* 6. BHA Inspection Rack */}
          <g onClick={() => setSelectedZone('bha')} className="cursor-pointer">
            <rect x="132" y="246" width="128" height="24" rx="2" fill="#1e293b" stroke={focusGlow('bha', 3)} strokeWidth="2" />
            {[140, 152, 164].map((rx, i) => (
              <rect key={rx} x="138" y={248 + i * 6} width="116" height="4" rx="1.5" fill={i === 1 ? '#fbbf24' : '#94a3b8'} />
            ))}
          </g>

          {/* 7. Wellhead Equipment Staging */}
          <g onClick={() => setSelectedZone('wellhead')} className="cursor-pointer">
            <rect x="182" y="286" width="90" height="40" rx="5" fill="#1e293b" stroke={focusGlow('wellhead', 2)} strokeWidth="2" />
            <rect x="196" y="294" width="22" height="24" rx="2" fill="#ef4444" stroke="#0f172a" />
            <rect x="228" y="298" width="32" height="20" rx="2" fill="#06b6d4" stroke="#0f172a" />
          </g>

          {/* 8. Casing & Drilling Tools Rack */}
          <g onClick={() => setSelectedZone('casing')} className="cursor-pointer">
            <rect x="24" y="244" width="94" height="26" rx="2" fill="#1e293b" stroke={focusGlow('casing', 2)} strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={38 + i * 20} cy="257" r="7" fill="#475569" stroke="#e2e8f0" strokeWidth="1.2" />
            ))}
          </g>

          {/* 9. Safety & Crew Readiness Indicator */}
          <g onClick={() => setSelectedZone('safety')} className="cursor-pointer">
            <rect x="28" y="292" width="128" height="38" rx="6" fill="#064e3b" fillOpacity="0.6" stroke={focusGlow('safety', 4)} strokeWidth="2" />
            <circle cx="46" cy="311" r="7" fill="#10b981" fillOpacity={0.6 + Math.sin(timeSec * 3) * 0.3} />
            <text x="60" y="308" fill="#a7f3d0" fontSize="9.5" fontWeight="700">SAFETY BRIEFING</text>
            <text x="60" y="321" fill="#d1fae5" fontSize="8">Crew-Readiness Gate</text>
          </g>

          {/* Top Scene Badge */}
          <rect x="14" y="14" width="240" height="24" rx="6" fill="#0f172a" fillOpacity="0.88" stroke="#334155" />
          <text x="24" y="30" fill="#7dd3fc" fontSize="10" fontWeight="700">
            PAD bs217h · RIG 70DB (PRE-SPUD SCENE)
          </text>

          {/* Optional Callout Labels */}
          {showLabels && (
            <g fontSize="9.5" fontWeight="600" fill="#e2e8f0">
              <text x="424" y="88">Derrick &amp; Mast</text>
              <text x="434" y="218">Rotary Floor</text>
              <text x="516" y="214" textAnchor="middle">Mud Pumps</text>
              <text x="629" y="210" textAnchor="middle">Shale Shakers</text>
              <text x="774" y="214" textAnchor="middle">Mud Tanks</text>
              <text x="196" y="238" textAnchor="middle">BHA Rack</text>
              <text x="71" y="236" textAnchor="middle">20&quot; Casing</text>
              <text x="227" y="340" textAnchor="middle" fill="#7dd3fc">Wellhead Staging</text>
              <text x="360" y="320" textAnchor="middle" fill="#94a3b8">Cellar</text>
            </g>
          )}
        </svg>
      </div>

      {/* Selected Zone Explanation */}
      <div className="bg-slate-950 border border-cyan-500/35 rounded-xl px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold text-cyan-300">{activeInfo.title}:</span>{' '}
          <span className="text-slate-200">{activeInfo.detail}</span>
        </div>
        <span className="text-[10px] font-mono-tech text-slate-400">Click any site zone above</span>
      </div>

      {/* Interactive Pre-spud Readiness Checklist */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-white">
            Pre-spud Preparation Checklist (Interactive Learning Log — Click Status to Cycle)
          </div>
          <span className="text-[10px] font-mono-tech text-slate-400">
            Actual field sign-offs: Not Available
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 text-xs">
          {M14_PRESPUD_CHECKLIST.map((item) => {
            const st = statuses[item.id] ?? item.defaultStatus;
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="text-[9.5px] font-mono-tech text-slate-400">{item.category}</div>
                  <div className="font-bold text-white mt-0.5">{item.item}</div>
                  <p className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cycleStatus(item.id)}
                  className={`self-start px-2 py-0.5 rounded border text-[10px] font-mono-tech font-bold cursor-pointer transition ${STATUS_STYLES[st]}`}
                >
                  {st}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
