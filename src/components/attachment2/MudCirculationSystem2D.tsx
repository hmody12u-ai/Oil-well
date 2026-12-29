import React, { useMemo, useState } from 'react';
import { Info, Pause, Play, RotateCcw } from 'lucide-react';
import { ATT2_CIRCULATION_UNITS } from '../../data/bucs151hAttachment2Data';
import type {
  Att2CirculationUnitId,
  Att2Mode,
  Att2SectionProfile,
} from '../../types/attachment2';

interface MudCirculationSystem2DProps {
  profile: Att2SectionProfile;
  mode: Att2Mode;
  effectiveMw: number;
  effectiveYp: number;
  effectivePv: number;
  reducedMotion: boolean;
}

export const MudCirculationSystem2D: React.FC<MudCirculationSystem2DProps> = ({
  profile,
  mode,
  effectiveMw,
  effectiveYp,
  effectivePv,
  reducedMotion,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<Att2CirculationUnitId>('shale-shaker');
  const [pumpRateLpm, setPumpRateLpm] = useState<number>(profile.holeSizeIn >= 16 ? 2800 : profile.holeSizeIn >= 12 ? 2200 : 1200);
  const [running, setRunning] = useState<boolean>(true);

  const animate = running && !reducedMotion;

  // Cycle duration in seconds scales smoothly with pump rate and viscosity concept
  const flowDurationSec = useMemo(() => {
    const rateFactor = Math.max(0.55, Math.min(2.4, 2000 / Math.max(400, pumpRateLpm)));
    const viscFactor = 1 + Math.min(0.45, Math.max(0, (effectivePv - 12) * 0.012));
    return Number((3.4 * rateFactor * viscFactor).toFixed(2));
  }, [pumpRateLpm, effectivePv]);

  const activeUnit =
    ATT2_CIRCULATION_UNITS.find((u) => u.id === selectedUnit) ?? ATT2_CIRCULATION_UNITS[0];

  const isSelected = (id: Att2CirculationUnitId) => selectedUnit === id;
  const strokeFor = (id: Att2CirculationUnitId, base: string) =>
    isSelected(id) ? '#fbbf24' : base;
  const strokeWidthFor = (id: Att2CirculationUnitId) => (isSelected(id) ? 3 : 1.5);

  const mudColor =
    profile.groupId === 'sec-1225'
      ? '#f59e0b'
      : profile.groupId === 'sec-26'
        ? '#84cc16'
        : '#38bdf8';

  const cuttingsCount = effectiveYp >= 10 ? 4 : 3;
  const modeLabel =
    mode === 'original'
      ? 'Original Program Reference'
      : mode === 'simulation'
        ? 'Hypothetical Simulation'
        : 'Comparison Reference';

  // Conceptual hole-cleaning qualitative indicator (NOT field measurement)
  const holeCleaningConcept =
    pumpRateLpm >= 1600 && effectiveYp >= 8
      ? 'Strong conceptual lift'
      : pumpRateLpm >= 1000 && effectiveYp >= 5
        ? 'Moderate conceptual lift'
        : 'Low conceptual lift (watch cuttings)';

  return (
    <div className="space-y-4">
      {/* Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Pause Loop' : 'Play Loop'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPumpRateLpm(profile.holeSizeIn >= 16 ? 2800 : profile.holeSizeIn >= 12 ? 2200 : 1200);
              setSelectedUnit('shale-shaker');
              setRunning(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="whitespace-nowrap text-slate-400">Hypothetical Flow:</span>
            <input
              type="range"
              min={400}
              max={3600}
              step={100}
              value={pumpRateLpm}
              onChange={(e) => setPumpRateLpm(Number(e.target.value))}
              className="w-28 accent-cyan-400 cursor-pointer"
            />
            <span className="font-mono-tech text-white w-20 text-right">
              {pumpRateLpm.toLocaleString()} L/min
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tech">
          <span className="text-slate-400">
            Section: <strong className="text-white">{profile.holeSizeLabel}</strong>
          </span>
          <span className="text-slate-400">
            MW: <strong className="text-amber-300">{effectiveMw.toFixed(2)} g/cm³</strong>
          </span>
          <span className="text-slate-400">
            State: <strong className="text-cyan-300">{holeCleaningConcept}</strong>
          </span>
        </div>
      </div>

      {/* Main Layout: 2D SVG Diagram + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex items-center justify-between gap-2 mb-2 px-1">
            <div>
              <h3 className="text-xs font-bold text-white tracking-wide">
                Animated 2D Drilling-Fluid Circulation Loop — {profile.shortLabel}
              </h3>
              <p className="text-[11px] text-slate-400">
                Click any equipment unit to inspect its engineering role ({modeLabel}).
              </p>
            </div>
            <span className="text-[10px] font-mono-tech text-amber-300 whitespace-nowrap">
              SIMULATED 2D SCHEMATIC
            </span>
          </div>

          <svg
            viewBox="0 0 920 500"
            className="w-full min-w-[700px] h-auto rounded-lg bg-[#090f1d] border border-slate-800"
            role="img"
            aria-label="Interactive 2D mud circulation system schematic"
          >
            <defs>
              <marker id="att2-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={mudColor} />
              </marker>
              <marker id="att2-cut-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#cbd5e1" />
              </marker>
              <linearGradient id="att2-earth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="35%" stopColor="#172033" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>

            {/* Sky / Surface vs Subsurface Ground Line */}
            <rect x="0" y="0" width="920" height="238" fill="#0b1324" />
            <rect x="0" y="238" width="920" height="262" fill="url(#att2-earth)" />
            <line x1="0" y1="238" x2="920" y2="238" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />
            <text x="14" y="232" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              GROUND LEVEL / SURFACE EQUIPMENT
            </text>
            <text x="14" y="253" fill="#94a3b8" fontSize="10" fontFamily="monospace">
              SUBSURFACE WELLBORE ({profile.depthRangeLabel})
            </text>

            {/* Subtle Subsurface Strata Bands */}
            <line x1="0" y1="305" x2="920" y2="305" stroke="#334155" strokeWidth="1" strokeDasharray="3 4" />
            <line x1="0" y1="378" x2="920" y2="378" stroke="#334155" strokeWidth="1" strokeDasharray="3 4" />
            <text x="14" y="300" fill="#64748b" fontSize="9" fontFamily="monospace">
              SURFACE / INTERMEDIATE
            </text>
            <text x="14" y="373" fill="#64748b" fontSize="9" fontFamily="monospace">
              TARGET SECTION
            </text>

            {/* --- PIPING PATHS (Background static pipes) --- */}
            {/* Active Tanks -> Mud Pumps */}
            <path d="M 190 190 L 265 190" fill="none" stroke="#334155" strokeWidth="10" />
            {/* Mud Pumps -> Standpipe */}
            <path d="M 375 182 L 420 182 L 420 82 L 495 82" fill="none" stroke="#334155" strokeWidth="10" strokeLinejoin="round" />
            {/* Mixing Tank visual-only tie line (dashed) */}
            <path d="M 118 118 L 118 152" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
            {/* Standpipe -> Drill String */}
            <path d="M 495 82 L 548 82 L 548 238" fill="none" stroke="#334155" strokeWidth="9" strokeLinejoin="round" />
            {/* Flowline (Annulus -> Shale Shaker) */}
            <path d="M 592 214 L 680 214 L 680 132 L 705 132" fill="none" stroke="#334155" strokeWidth="10" strokeLinejoin="round" />
            {/* Solids Control Liquid Return (Shaker -> Desander -> Desilter -> Centrifuge -> Active Tanks overhead) */}
            <path d="M 755 152 L 755 188 L 785 188" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round" />
            <path d="M 855 188 L 882 188 L 882 40 L 118 40 L 118 152" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round" opacity="0.7" />
            {/* Solids discharge arrows toward Cuttings Collection Area */}
            <path d="M 755 132 L 755 218 L 710 218" fill="none" stroke="#475569" strokeWidth="3" strokeDasharray="3 3" markerEnd="url(#att2-cut-arrow)" />

            {/* --- ANIMATED FLUID FLOW STREAMS --- */}
            {/* Suction & Discharge */}
            <path
              d="M 190 190 L 265 190"
              fill="none"
              stroke={mudColor}
              strokeWidth="4"
              strokeDasharray="10 8"
              markerEnd="url(#att2-arrow)"
            >
              {animate && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="36"
                  to="0"
                  dur={`${flowDurationSec * 0.45}s`}
                  repeatCount="indefinite"
                />
              )}
            </path>
            <path
              d="M 375 182 L 420 182 L 420 82 L 548 82 L 548 424"
              fill="none"
              stroke={mudColor}
              strokeWidth="3.5"
              strokeDasharray="10 10"
            >
              {animate && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="40"
                  to="0"
                  dur={`${flowDurationSec * 0.75}s`}
                  repeatCount="indefinite"
                />
              )}
            </path>
            {/* Clean liquid return loop back to active tanks */}
            <path
              d="M 855 188 L 882 188 L 882 40 L 118 40 L 118 152"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.5"
              strokeDasharray="8 10"
              opacity="0.8"
            >
              {animate && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="36"
                  to="0"
                  dur={`${flowDurationSec * 1.15}s`}
                  repeatCount="indefinite"
                />
              )}
            </path>

            {/* --- 1. MIXING TANK (VISUAL ONLY) --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('mixing-tank')}
            >
              <rect
                x="44"
                y="68"
                width="148"
                height="50"
                rx="6"
                fill="#111827"
                stroke={strokeFor('mixing-tank', '#64748b')}
                strokeWidth={strokeWidthFor('mixing-tank')}
                strokeDasharray="4 2"
              />
              <text x="118" y="88" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
                Mixing Tank
              </text>
              <text x="118" y="103" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">
                VISUAL ONLY · NO RECIPES
              </text>
            </g>

            {/* --- 2. ACTIVE MUD TANKS --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('active-tanks')}
            >
              <rect
                x="34"
                y="152"
                width="156"
                height="68"
                rx="6"
                fill="#0f172a"
                stroke={strokeFor('active-tanks', '#38bdf8')}
                strokeWidth={strokeWidthFor('active-tanks')}
              />
              <rect x="38" y="176" width="148" height="40" rx="3" fill={mudColor} opacity="0.28" />
              <line x1="86" y1="152" x2="86" y2="220" stroke="#334155" strokeWidth="1" />
              <line x1="138" y1="152" x2="138" y2="220" stroke="#334155" strokeWidth="1" />
              <text x="112" y="168" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                Active Mud Tanks
              </text>
              <text x="112" y="204" textAnchor="middle" fill="#bae6fd" fontSize="9" fontFamily="monospace">
                Surf. {profile.volumeEstimate.surfaceVolumeM3.toFixed(0)} m³ (src)
              </text>
            </g>

            {/* --- 3. MUD PUMPS --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('mud-pumps')}
            >
              <rect
                x="265"
                y="156"
                width="110"
                height="60"
                rx="8"
                fill="#111827"
                stroke={strokeFor('mud-pumps', '#22d3ee')}
                strokeWidth={strokeWidthFor('mud-pumps')}
              />
              <circle cx="300" cy="186" r="14" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
              <line x1="300" y1="172" x2="300" y2="200" stroke="#22d3ee" strokeWidth="2">
                {animate && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 300 186"
                    to="360 300 186"
                    dur={`${Math.max(0.5, flowDurationSec * 0.4)}s`}
                    repeatCount="indefinite"
                  />
                )}
              </line>
              <text x="342" y="182" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">
                Mud
              </text>
              <text x="342" y="196" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">
                Pumps
              </text>
            </g>

            {/* --- 4. STANDPIPE --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('standpipe')}
            >
              <rect
                x="410"
                y="92"
                width="20"
                height="78"
                rx="4"
                fill="#1e293b"
                stroke={strokeFor('standpipe', '#64748b')}
                strokeWidth={strokeWidthFor('standpipe')}
              />
              <text x="454" y="114" fill="#e2e8f0" fontSize="10" fontWeight="700">
                Standpipe
              </text>
              <text x="454" y="127" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                Press. Path
              </text>
            </g>

            {/* Simple Rig Derrick Frame Outline */}
            <path d="M 526 238 L 542 62 L 558 62 L 574 238" fill="none" stroke="#475569" strokeWidth="2" />
            <line x1="532" y1="168" x2="568" y2="168" stroke="#475569" strokeWidth="1.5" />
            <line x1="537" y1="118" x2="563" y2="118" stroke="#475569" strokeWidth="1.5" />

            {/* --- 5 & 7. WELLBORE, ANNULUS & DRILL STRING --- */}
            {/* Annulus Background (Clickable) */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('annulus')}
            >
              <rect
                x="508"
                y="238"
                width="84"
                height="205"
                rx="4"
                fill="#0b1529"
                stroke={strokeFor('annulus', '#475569')}
                strokeWidth={strokeWidthFor('annulus')}
              />
              <rect x="514" y="238" width="24" height="192" fill={mudColor} opacity="0.2" />
              <rect x="562" y="238" width="24" height="192" fill={mudColor} opacity="0.2" />
              {/* Annulus Return Arrows */}
              <path
                d="M 526 420 L 526 244"
                fill="none"
                stroke={mudColor}
                strokeWidth="3"
                strokeDasharray="8 10"
              >
                {animate && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="36"
                    dur={`${flowDurationSec * 0.9}s`}
                    repeatCount="indefinite"
                  />
                )}
              </path>
              <path
                d="M 574 420 L 574 244"
                fill="none"
                stroke={mudColor}
                strokeWidth="3"
                strokeDasharray="8 10"
              >
                {animate && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="36"
                    dur={`${flowDurationSec * 0.9}s`}
                    repeatCount="indefinite"
                  />
                )}
              </path>
              {/* Animated rising cuttings particles */}
              {Array.from({ length: cuttingsCount }).map((_, idx) => (
                <circle key={`cut-l-${idx}`} cx={521 + (idx % 2) * 8} cy={410} r="3" fill="#d6d3d1">
                  {animate && (
                    <animate
                      attributeName="cy"
                      from="420"
                      to="242"
                      dur={`${flowDurationSec * 1.1}s`}
                      begin={`${idx * (flowDurationSec / cuttingsCount)}s`}
                      repeatCount="indefinite"
                    />
                  )}
                </circle>
              ))}
              {Array.from({ length: cuttingsCount }).map((_, idx) => (
                <circle key={`cut-r-${idx}`} cx={569 + (idx % 2) * 8} cy={410} r="3" fill="#d6d3d1">
                  {animate && (
                    <animate
                      attributeName="cy"
                      from="420"
                      to="242"
                      dur={`${flowDurationSec * 1.1}s`}
                      begin={`${0.35 + idx * (flowDurationSec / cuttingsCount)}s`}
                      repeatCount="indefinite"
                    />
                  )}
                </circle>
              ))}
              <text x="498" y="340" textAnchor="end" fill="#e2e8f0" fontSize="10" fontWeight="700">
                Annular Return
              </text>
              <text x="498" y="353" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                ECD Sensitive
              </text>
            </g>

            {/* Drill String */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('drill-string')}
            >
              <rect
                x="539"
                y="238"
                width="22"
                height="182"
                fill="#1e293b"
                stroke={strokeFor('drill-string', '#94a3b8')}
                strokeWidth={strokeWidthFor('drill-string')}
              />
              <line x1="550" y1="242" x2="550" y2="416" stroke={mudColor} strokeWidth="4" strokeDasharray="8 8">
                {animate && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="32"
                    to="0"
                    dur={`${flowDurationSec * 0.6}s`}
                    repeatCount="indefinite"
                  />
                )}
              </line>
              <text x="605" y="330" fill="#e2e8f0" fontSize="10" fontWeight="700">
                Drill String
              </text>
              <text x="605" y="343" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                Downward Flow
              </text>
            </g>

            {/* --- 6. DRILL BIT --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('drill-bit')}
            >
              <path
                d="M 529 420 L 571 420 L 563 442 L 537 442 Z"
                fill="#475569"
                stroke={strokeFor('drill-bit', '#cbd5e1')}
                strokeWidth={strokeWidthFor('drill-bit')}
              />
              <text x="550" y="460" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                Drill Bit ({profile.holeSizeLabel})
              </text>
              <text x="550" y="473" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                TD {profile.depthBaseM} m MD
              </text>
            </g>

            {/* --- 8. FLOWLINE --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('flowline')}
            >
              <rect
                x="600"
                y="204"
                width="74"
                height="20"
                rx="3"
                fill="#0f172a"
                stroke={strokeFor('flowline', '#38bdf8')}
                strokeWidth={strokeWidthFor('flowline')}
              />
              <path
                d="M 604 214 L 670 214"
                fill="none"
                stroke={mudColor}
                strokeWidth="3"
                strokeDasharray="6 6"
              >
                {animate && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="24"
                    to="0"
                    dur={`${flowDurationSec * 0.55}s`}
                    repeatCount="indefinite"
                  />
                )}
              </path>
              <text x="637" y="198" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                Flowline
              </text>
            </g>

            {/* --- 9. SHALE SHAKER --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('shale-shaker')}
            >
              <rect
                x="705"
                y="98"
                width="98"
                height="54"
                rx="6"
                fill="#111827"
                stroke={strokeFor('shale-shaker', '#10b981')}
                strokeWidth={strokeWidthFor('shale-shaker')}
              />
              <line x1="714" y1="132" x2="794" y2="118" stroke="#34d399" strokeWidth="3" strokeDasharray="4 3" />
              <text x="754" y="114" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">
                Shale Shaker
              </text>
              <text x="754" y="144" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">
                {profile.solidsControlNotes[0]?.meshOrCut.split('(')[0].trim()}
              </text>
            </g>

            {/* --- 10. DESANDER --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('desander')}
            >
              <rect
                x="814"
                y="68"
                width="74"
                height="46"
                rx="6"
                fill="#111827"
                stroke={strokeFor('desander', '#06b6d4')}
                strokeWidth={strokeWidthFor('desander')}
              />
              <text x="851" y="88" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                Desander
              </text>
              <text x="851" y="102" textAnchor="middle" fill="#67e8f9" fontSize="8" fontFamily="monospace">
                Sand cones
              </text>
            </g>

            {/* --- 11. DESILTER --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('desilter')}
            >
              <rect
                x="814"
                y="122"
                width="74"
                height="46"
                rx="6"
                fill="#111827"
                stroke={strokeFor('desilter', '#38bdf8')}
                strokeWidth={strokeWidthFor('desilter')}
              />
              <text x="851" y="142" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                Desilter
              </text>
              <text x="851" y="156" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
                Silt cones
              </text>
            </g>

            {/* --- 12. ACTIVE CENTRIFUGE --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('centrifuge')}
            >
              <rect
                x="785"
                y="174"
                width="103"
                height="48"
                rx="6"
                fill="#111827"
                stroke={strokeFor('centrifuge', '#a78bfa')}
                strokeWidth={strokeWidthFor('centrifuge')}
              />
              <text x="836" y="195" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                Centrifuge
              </text>
              <text x="836" y="209" textAnchor="middle" fill="#c4b5fd" fontSize="8" fontFamily="monospace">
                Fine LGS control
              </text>
            </g>

            {/* --- 13. CUTTINGS COLLECTION AREA --- */}
            <g
              className="cursor-pointer"
              onClick={() => setSelectedUnit('cuttings-pit')}
            >
              <rect
                x="634"
                y="264"
                width="160"
                height="48"
                rx="6"
                fill="#1f2937"
                stroke={strokeFor('cuttings-pit', '#94a3b8')}
                strokeWidth={strokeWidthFor('cuttings-pit')}
              />
              <path d="M 650 305 Q 685 278 725 305 Q 755 282 782 305 Z" fill="#64748b" opacity="0.65" />
              <text x="714" y="282" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
                Cuttings Collection
              </text>
              <text x="714" y="295" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
                Separated Solids Area
              </text>
            </g>
            {/* Dashed drop line to cuttings collection */}
            <path d="M 754 152 L 714 264" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#att2-cut-arrow)" />
          </svg>
        </div>

        {/* Unit Inspector Panel */}
        <div className="xl:col-span-4 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-mono-tech text-cyan-400">
                  {activeUnit.category.toUpperCase()}
                </div>
                <h4 className="text-sm font-bold text-white mt-0.5">{activeUnit.name}</h4>
              </div>
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            </div>

            {activeUnit.visualOnlyNote && (
              <div className="px-3 py-2 rounded-lg bg-amber-950/50 border border-amber-500/40 text-[11px] font-semibold text-amber-200">
                {activeUnit.visualOnlyNote}
              </div>
            )}

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="text-slate-400 text-[11px] font-semibold">Purpose</div>
                <p className="text-slate-200 leading-relaxed">{activeUnit.purpose}</p>
              </div>
              <div>
                <div className="text-slate-400 text-[11px] font-semibold">Operating Principle</div>
                <p className="text-slate-200 leading-relaxed">{activeUnit.operatingPrinciple}</p>
              </div>
              <div>
                <div className="text-slate-400 text-[11px] font-semibold">Educational Concept</div>
                <p className="text-slate-300 leading-relaxed">{activeUnit.educationalCheck}</p>
              </div>
            </div>
          </div>

          {/* All 13 Selectable Units Quick Index */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] font-semibold text-slate-300 mb-2">
              All 13 Circulation Units
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ATT2_CIRCULATION_UNITS.map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnit(unit.id)}
                  className={`px-2 py-1.5 rounded-md text-left text-[11px] font-medium transition cursor-pointer truncate border ${
                    selectedUnit === unit.id
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {unit.name.replace(' (Visual Learning Only)', '')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
