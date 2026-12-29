import React, { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Att2SectionProfile, Att2SolidsEquipmentSpec } from '../../types/attachment2';

interface SolidsControlSim2DProps {
  profile: Att2SectionProfile;
  reducedMotion: boolean;
}

export const SolidsControlSim2D: React.FC<SolidsControlSim2DProps> = ({
  profile,
  reducedMotion,
}) => {
  const [selectedStage, setSelectedStage] = useState<Att2SolidsEquipmentSpec['id']>('shaker');
  const [inletSolidsPct, setInletSolidsPct] = useState<number>(profile.groupId === 'sec-1225' ? 12.0 : 8.0);
  const [enabled, setEnabled] = useState<Record<Att2SolidsEquipmentSpec['id'], boolean>>({
    shaker: true,
    desander: profile.groupId !== 'sec-1225',
    desilter: profile.groupId !== 'sec-1225',
    centrifuge: true,
  });

  // Compute conceptual sequential hypothetical removal cascade (explicitly labeled HYPOTHETICAL!)
  const cascade = useMemo(() => {
    let remainingLarge = inletSolidsPct * 0.42;
    let remainingSand = inletSolidsPct * 0.25;
    let remainingSilt = inletSolidsPct * 0.21;
    let remainingFine = inletSolidsPct * 0.12;

    const stages = profile.solidsControlNotes.map((eq) => {
      const isOn = enabled[eq.id];
      const inletTotal = remainingLarge + remainingSand + remainingSilt + remainingFine;
      const frac = isOn ? eq.simulatedRemovalPctDefault / 100 : 0;

      let removed = 0;
      if (eq.id === 'shaker') {
        removed = remainingLarge * frac + remainingSand * frac * 0.18;
        remainingLarge *= 1 - frac;
        remainingSand *= 1 - frac * 0.18;
      } else if (eq.id === 'desander') {
        removed = remainingSand * frac + remainingSilt * frac * 0.15;
        remainingSand *= 1 - frac;
        remainingSilt *= 1 - frac * 0.15;
      } else if (eq.id === 'desilter') {
        removed = remainingSilt * frac + remainingFine * frac * 0.12;
        remainingSilt *= 1 - frac;
        remainingFine *= 1 - frac * 0.12;
      } else {
        removed = remainingFine * frac + remainingSilt * frac * 0.25;
        remainingFine *= 1 - frac;
        remainingSilt *= 1 - frac * 0.25;
      }

      const outletTotal = remainingLarge + remainingSand + remainingSilt + remainingFine;
      return {
        eq,
        isOn,
        inletTotal: Number(inletTotal.toFixed(2)),
        outletTotal: Number(outletTotal.toFixed(2)),
        removedPct: Number(removed.toFixed(2)),
      };
    });

    const finalOutlet = remainingLarge + remainingSand + remainingSilt + remainingFine;
    const totalRemovedPct = inletSolidsPct > 0 ? ((inletSolidsPct - finalOutlet) / inletSolidsPct) * 100 : 0;
    return {
      stages,
      finalOutlet: Number(finalOutlet.toFixed(2)),
      totalRemovedPct: Number(totalRemovedPct.toFixed(1)),
    };
  }, [enabled, inletSolidsPct, profile.solidsControlNotes]);

  const activeStage = cascade.stages.find((s) => s.eq.id === selectedStage) ?? cascade.stages[0];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-white">
              Animated 2D Solids Control Simulator — {profile.shortLabel}
            </h3>
            <span className="text-[10px] font-mono-tech text-amber-300 border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 rounded">
              HYPOTHETICAL SIMULATION OUTPUT
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Conceptual separation of large cuttings, sand-sized particles, fine silt, and liquid phase. Source screen meshes reflect Attachment II PDF; inlet/outlet numbers are illustrative only.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
          <span className="whitespace-nowrap">Hypothetical Drilled Solids In:</span>
          <input
            type="range"
            min={2}
            max={18}
            step={0.5}
            value={inletSolidsPct}
            onChange={(e) => setInletSolidsPct(Number(e.target.value))}
            className="w-24 accent-cyan-400 cursor-pointer"
          />
          <span className="font-mono-tech text-white w-12 text-right">{inletSolidsPct.toFixed(1)}%</span>
        </label>
      </div>

      {/* Animated 2D Separation Cascade SVG */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
        <svg
          viewBox="0 0 920 265"
          className="w-full min-w-[700px] h-auto rounded-lg bg-[#090f1d] border border-slate-800"
          role="img"
          aria-label="Conceptual 2D solids control separation diagram"
        >
          {/* Inlet flow arrow */}
          <path d="M 16 105 L 86 105" stroke="#38bdf8" strokeWidth="6" strokeDasharray="8 6">
            {!reducedMotion && (
              <animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.1s" repeatCount="indefinite" />
            )}
          </path>
          <text x="16" y="88" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            INLET ({inletSolidsPct.toFixed(1)}%)
          </text>
          <text x="16" y="128" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
            Mud + Cuttings
          </text>

          {/* Particle Type Legend */}
          <g transform="translate(18, 224)">
            <circle cx="8" cy="0" r="5" fill="#d97706" />
            <text x="18" y="4" fill="#cbd5e1" fontSize="9.5">Large cuttings</text>
            <circle cx="122" cy="0" r="4" fill="#facc15" />
            <text x="132" y="4" fill="#cbd5e1" fontSize="9.5">Sand-sized particles</text>
            <circle cx="268" cy="0" r="3" fill="#a78bfa" />
            <text x="278" y="4" fill="#cbd5e1" fontSize="9.5">Fine silt / LGS</text>
            <circle cx="386" cy="0" r="3.5" fill="#38bdf8" />
            <text x="396" y="4" fill="#cbd5e1" fontSize="9.5">Clean liquid phase</text>
          </g>

          {/* 4 Stages */}
          {cascade.stages.map((st, idx) => {
            const x = 90 + idx * 195;
            const selected = selectedStage === st.eq.id;
            const stroke = selected ? '#fbbf24' : st.isOn ? '#10b981' : '#475569';
            const particleColor =
              idx === 0 ? '#d97706' : idx === 1 ? '#facc15' : idx === 2 ? '#a78bfa' : '#c084fc';
            const particleRadius = idx === 0 ? 5 : idx === 1 ? 3.8 : idx === 2 ? 2.8 : 2.1;

            return (
              <g
                key={st.eq.id}
                className="cursor-pointer"
                onClick={() => setSelectedStage(st.eq.id)}
              >
                {/* Connecting pipe to next stage */}
                {idx < 3 && (
                  <path
                    d={`M ${x + 150} 105 L ${x + 195} 105`}
                    stroke={st.isOn ? '#22d3ee' : '#475569'}
                    strokeWidth="5"
                    strokeDasharray="7 6"
                  >
                    {!reducedMotion && (
                      <animate attributeName="stroke-dashoffset" from="26" to="0" dur="1.2s" repeatCount="indefinite" />
                    )}
                  </path>
                )}

                {/* Stage Box */}
                <rect
                  x={x}
                  y="48"
                  width="150"
                  height="110"
                  rx="8"
                  fill={st.isOn ? '#0f172a' : '#111827'}
                  stroke={stroke}
                  strokeWidth={selected ? 3 : 1.5}
                  opacity={st.isOn ? 1 : 0.6}
                />
                <text x={x + 75} y="70" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">
                  {st.eq.name}
                </text>
                <text
                  x={x + 75}
                  y="85"
                  textAnchor="middle"
                  fill={st.isOn ? '#34d399' : '#94a3b8'}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {st.isOn ? 'SIM: ACTIVE' : 'SIM: BYPASSED'}
                </text>
                <text x={x + 75} y="108" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                  In: {st.inletTotal.toFixed(2)}%
                </text>
                <text x={x + 75} y="124" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
                  Out: {st.outletTotal.toFixed(2)}%
                </text>
                <text x={x + 75} y="143" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">
                  Removed: {st.removedPct.toFixed(2)}%
                </text>

                {/* Animated discharge particles falling out when active */}
                {st.isOn && (
                  <>
                    <line x1={x + 75} y1="158" x2={x + 75} y2="196" stroke="#475569" strokeWidth="2" strokeDasharray="3 3" />
                    <circle cx={x + 71} cy="164" r={particleRadius} fill={particleColor}>
                      {!reducedMotion && (
                        <animate attributeName="cy" from="160" to="196" dur="1.1s" repeatCount="indefinite" />
                      )}
                    </circle>
                    <circle cx={x + 79} cy="176" r={particleRadius} fill={particleColor}>
                      {!reducedMotion && (
                        <animate attributeName="cy" from="160" to="196" dur="1.1s" begin="0.5s" repeatCount="indefinite" />
                      )}
                    </circle>
                  </>
                )}
                <text x={x + 75} y="206" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                  {idx === 0 ? 'Coarse drop' : idx === 1 ? 'Sand drop' : idx === 2 ? 'Silt drop' : 'Fines drop'}
                </text>
              </g>
            );
          })}

          {/* Final Clean Return */}
          <path d="M 825 105 L 896 105" stroke="#22d3ee" strokeWidth="6" strokeDasharray="8 6">
            {!reducedMotion && (
              <animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.0s" repeatCount="indefinite" />
            )}
          </path>
          <text x="842" y="88" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
            OUT ({cascade.finalOutlet.toFixed(2)}%)
          </text>
          <text x="842" y="128" fill="#34d399" fontSize="8.5" fontFamily="monospace">
            -{cascade.totalRemovedPct.toFixed(1)}% removed
          </text>
        </svg>
      </div>

      {/* Individual Panels for All 4 Equipment Stages */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {cascade.stages.map((st) => {
          const isSelected = selectedStage === st.eq.id;
          return (
            <div
              key={st.eq.id}
              onClick={() => setSelectedStage(st.eq.id)}
              className={`bg-slate-900 border rounded-xl p-3.5 space-y-2.5 cursor-pointer transition ${
                isSelected ? 'border-amber-400/70' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">{st.eq.name}</div>
                  <div className="text-[10.5px] text-slate-400">{st.eq.meshOrCut}</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEnabled((prev) => ({ ...prev, [st.eq.id]: !prev[st.eq.id] }));
                  }}
                  className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border whitespace-nowrap ${
                    st.isOn
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {st.isOn ? 'ON' : 'BYPASS'}
                </button>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{st.eq.role}</p>
              <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10.5px] font-mono-tech">
                <span className="text-slate-400">Sim. Inlet/Outlet</span>
                <span className="text-cyan-300">
                  {st.inletTotal.toFixed(1)}% → {st.outletTotal.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Focused Stage Note */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-[10.5px] font-mono-tech text-cyan-400">
            SELECTED STAGE DETAIL — {activeStage.eq.name.toUpperCase()}
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            <strong>Source recommendation:</strong> {activeStage.eq.statusText} ({activeStage.eq.meshOrCut}).{' '}
            <strong>Target particles:</strong> {activeStage.eq.simulatedTargetParticle}.
          </p>
        </div>
        <div className="text-right font-mono-tech">
          <div className="text-[10px] text-amber-300">HYPOTHETICAL CUMULATIVE</div>
          <div className="text-lg font-bold text-white">
            {cascade.totalRemovedPct.toFixed(1)}% <span className="text-xs text-slate-400">solids removed</span>
          </div>
        </div>
      </div>
    </div>
  );
};
