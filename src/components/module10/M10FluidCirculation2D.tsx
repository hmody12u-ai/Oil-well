import { useState } from 'react';
import { Droplets, MousePointerClick } from 'lucide-react';
import { M10_INTERVALS } from '../../data/bucs151hModule10Data';
import type { M10AnimState, M10IntervalId } from '../../types/module10';
import { M10AnimControlsBar } from './M10AnimControlsBar';
import { M10TagBadge } from './M10TagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

type LoopPartId =
  | 'mud-tanks'
  | 'drill-pipe'
  | 'bit'
  | 'annulus'
  | 'shale-shaker'
  | 'formations';

const PART_INFO: Record<LoopPartId, { title: string; role: string; concept: string }> = {
  'mud-tanks': {
    title: 'Surface Mud Tanks',
    role: 'Active Storage & Conditioning Hub',
    concept:
      'Receives cleaned drilling fluid from the shale shaker and solids-control train, mixes/conditions it uniformly, and supplies the rig mud pumps for continuous circulation.',
  },
  'drill-pipe': {
    title: 'Drill Pipe (Downward Internal Flow)',
    role: 'Pressurized Delivery Conduit',
    concept:
      'Clean conditioned drilling fluid travels downward inside the hollow drill string toward the drill bit nozzles. Downward arrows show internal mud delivery.',
  },
  bit: {
    title: 'Drill Bit & Jetting Zone',
    role: 'Cuttings Flushing & Cooling',
    concept:
      'Fluid exits through bit nozzles, sweeps freshly generated rock cuttings away from the bit face, cools the cutting structure, and initiates upward annular return.',
  },
  annulus: {
    title: 'Annular Space (Upward Return Flow)',
    role: 'Cuttings Transport & Pressure Support',
    concept:
      'Fluid travels upward between the outside of the drill pipe and the wellbore wall, suspending and carrying drilled rock cuttings back to surface while providing hydrostatic pressure.',
  },
  'shale-shaker': {
    title: 'Shale Shaker',
    role: 'Primary Solids Removal',
    concept:
      'Returning fluid flows over vibrating screens that separate coarse rock cuttings into the waste discharge while passing reusable liquid drilling fluid down into the mud tanks.',
  },
  formations: {
    title: 'Formation Boundaries',
    role: 'Subsurface Rock Strata',
    concept:
      'Different geological formations interact differently with drilling fluid — shallow beds rely on simple support while deeper reactive shales and permeable zones require inhibition and filtration awareness.',
  },
};

interface M10FluidCirculation2DProps {
  intervalId: M10IntervalId;
  onSelectInterval: (id: M10IntervalId) => void;
  anim: M10AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function M10FluidCirculation2D({
  intervalId,
  onSelectInterval,
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: M10FluidCirculation2DProps) {
  const [selectedPart, setSelectedPart] = useState<LoopPartId>('annulus');
  const activeInterval = M10_INTERVALS.find((i) => i.id === intervalId) ?? M10_INTERVALS[0];
  const isBentonite = activeInterval.fluidSystemId === 'hydrated-bentonite';

  const t = reducedMotion ? 0 : anim.timeSec;
  const downOffset = -(t * 68);
  const upOffset = t * 48;
  const surfaceOffset = -(t * 55);
  const shakerShake = reducedMotion ? 0 : Math.sin(t * 28) * 1.4;
  const bitSpinPhase = (t * 1.6) % 1;

  const fluidAccent = isBentonite ? '#34d399' : '#22d3ee';
  const fluidDeep = isBentonite ? '#065f46' : '#0e7490';
  const info = PART_INFO[selectedPart];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Animated 2D Drilling-Fluid Circulation Loop
              </h3>
              <M10TagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <MousePointerClick className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>
                Click any component inside the 2D schematic to inspect its engineering role. Continuous downward internal flow &amp; upward annular return.
              </span>
            </p>
          </div>
          <select
            aria-label="Select BUCS-151H interval"
            value={intervalId}
            onChange={(e) => onSelectInterval(e.target.value as M10IntervalId)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono-tech text-slate-100 cursor-pointer"
          >
            {M10_INTERVALS.map((iv) => (
              <option key={iv.id} value={iv.id}>
                {iv.holeSizeDisplay} ({iv.depthRangeM})
              </option>
            ))}
          </select>
        </div>

        <M10AnimControlsBar
          label="Circulation Loop"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      {/* Main SVG Canvas + Component Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-8 bg-[#070d18] p-3 border-b xl:border-b-0 xl:border-r border-slate-800">
          <svg
            viewBox="0 0 760 440"
            className="w-full h-auto rounded-xl border border-slate-800"
            role="img"
            aria-label="Interactive animated 2D drilling fluid circulation schematic"
          >
            <OilfieldSvgDefs prefix="m10" />
            <defs>
              <linearGradient id="m10PipeSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="28%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#f1f5f9" />
                <stop offset="78%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="m10BitGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="48%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
              <clipPath id="m10PipeClip">
                <rect x="292" y="132" width="44" height="236" />
              </clipPath>
            </defs>

            {/* Atmospheric Dusk Sky, Distant Ridges & Engineered Gravel Pad */}
            <OilfieldBackdrop width={760} groundY={145} height={440} prefix="m10" />

            {/* Layered Formation Strata with Lithology Rock Textures (clickable) */}
            <g
              onClick={() => setSelectedPart('formations')}
              className="cursor-pointer"
            >
              {[
                { y: 145, h: 48, fill: '#6e5239', pat: 'sand', label: 'Shallow Unconsolidated Strata' },
                { y: 193, h: 52, fill: '#3c434d', pat: 'shale', label: 'Upper Reactive Clay / Shale' },
                { y: 245, h: 50, fill: '#575046', pat: 'limestone', label: 'Intermediate Permeable Beds' },
                { y: 295, h: 58, fill: '#433b52', pat: 'anhydrite', label: 'Evaporite / Shale Transition' },
                { y: 353, h: 87, fill: 'url(#m10-pay-zone)', pat: 'grainstone', label: 'Deeper Target Formation Zone' },
              ].map((s, idx) => (
                <g key={s.label}>
                  <rect
                    x="0"
                    y={s.y}
                    width="760"
                    height={s.h}
                    fill={s.fill}
                    stroke={selectedPart === 'formations' ? '#38bdf8' : '#18181b'}
                    strokeWidth={selectedPart === 'formations' ? 1.5 : 0.7}
                  />
                  <rect x="0" y={s.y} width="760" height={s.h} fill={`url(#m10-${s.pat})`} />
                  <line
                    x1="0"
                    y1={s.y}
                    x2="760"
                    y2={s.y}
                    stroke={idx === 4 ? '#fbbf24' : '#a88b6b'}
                    strokeWidth={idx === 4 ? '1.3' : '0.9'}
                    strokeDasharray={idx % 2 === 0 ? 'none' : '8 6'}
                    opacity={idx === 4 ? '0.8' : '0.5'}
                  />
                  <text
                    x="742"
                    y={s.y + s.h / 2 + 4}
                    textAnchor="end"
                    fill={idx === 4 ? '#fef08a' : '#e7d6be'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight={idx === 4 ? '700' : '400'}
                    opacity="0.92"
                  >
                    {s.label}
                  </text>
                </g>
              ))}
            </g>

            {/* Detailed K-Braced Steel Lattice Rig Derrick */}
            <LatticeDerrick
              cx={314}
              baseY={140}
              topY={24}
              baseHalfW={30}
              topHalfW={12}
              bays={4}
              deckY={122}
              prefix="m10"
            />
            <rect x="298" y="128" width="32" height="7" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
            <rect x="295" y="135" width="38" height="7" rx="1" fill="#991b1b" stroke="#fecaca" strokeWidth="0.6" />

            {/* Surface Mud Tanks (Left — Metallic Industrial Cutaway with Agitators) */}
            <g onClick={() => setSelectedPart('mud-tanks')} className="cursor-pointer">
              <ellipse cx="115" cy="140" rx="92" ry="3.5" fill="#020617" fillOpacity="0.62" />
              {/* Safety handrails */}
              <line x1="28" y1="64" x2="202" y2="64" stroke="#facc15" strokeWidth="1" />
              {[28, 86, 144, 202].map((rx) => (
                <line key={rx} x1={rx} y1="64" x2={rx} y2="72" stroke="#facc15" strokeWidth="1" />
              ))}
              <rect
                x="28"
                y="72"
                width="174"
                height="66"
                rx="5"
                fill="url(#m10-steel-v)"
                stroke={selectedPart === 'mud-tanks' ? '#38bdf8' : '#64748b'}
                strokeWidth={selectedPart === 'mud-tanks' ? 2.5 : 1.5}
              />
              {/* Liquid level inside mud tanks */}
              <rect x="34" y="92" width="162" height="40" rx="3" fill={fluidDeep} opacity="0.92" />
              <line x1="88" y1="74" x2="88" y2="136" stroke="#334155" strokeWidth="2.5" />
              <line x1="144" y1="74" x2="144" y2="136" stroke="#334155" strokeWidth="2.5" />
              {/* Rotating vertical agitator shafts & impellers */}
              {[60, 116, 172].map((cx, i) => (
                <g key={cx}>
                  <rect x={cx - 4} y="68" width="8" height="7" rx="1" fill="#0284c7" stroke="#bae6fd" strokeWidth="0.6" />
                  <line x1={cx} y1="75" x2={cx} y2="112" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path
                    d={`M ${cx - 14} ${102 + Math.sin(t * 4 + i) * 2.5} Q ${cx} ${96 - Math.sin(t * 4 + i) * 3} ${cx + 14} ${102 + Math.sin(t * 4 + i) * 2.5}`}
                    fill="none"
                    stroke={fluidAccent}
                    strokeWidth="1.6"
                    opacity="0.78"
                  />
                </g>
              ))}
              <text x="115" y="57" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                Surface Mud Tanks
              </text>
              <text x="115" y="124" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace" fontWeight="700">
                {isBentonite ? 'Hydrated Bentonite' : 'BH-KSM System'}
              </text>
            </g>

            {/* Pump Discharge Line -> Standpipe -> Top of Drill Pipe */}
            <path
              d="M 202 108 L 246 108 L 246 44 L 314 44 L 314 132"
              fill="none"
              stroke="#475569"
              strokeWidth="10"
              strokeLinejoin="round"
            />
            <path
              d="M 202 108 L 246 108 L 246 44 L 314 44 L 314 132"
              fill="none"
              stroke={fluidAccent}
              strokeWidth="3.5"
              strokeDasharray="10 8"
              strokeDashoffset={surfaceOffset}
              strokeLinejoin="round"
            />
            {/* Pump unit icon */}
            <circle cx="222" cy="108" r="11" fill="#1e293b" stroke={fluidAccent} strokeWidth="2" />
            <text x="222" y="111" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="bold">
              MP
            </text>

            {/* Wellbore & Annular Space */}
            <g onClick={() => setSelectedPart('annulus')} className="cursor-pointer">
              <rect
                x="234"
                y="142"
                width="160"
                height="268"
                rx="8"
                fill="#0b1526"
                stroke={selectedPart === 'annulus' ? '#38bdf8' : '#b89b74'}
                strokeWidth={selectedPart === 'annulus' ? 3 : 4}
              />
              {/* Mud shading in annulus */}
              <rect x="238" y="146" width="152" height="260" fill={fluidDeep} opacity="0.32" />
              {/* Upward Return Flow Streamlines */}
              <line
                x1="262"
                y1="388"
                x2="262"
                y2="140"
                stroke={fluidAccent}
                strokeWidth="3"
                strokeDasharray="12 10"
                strokeDashoffset={upOffset}
              />
              <line
                x1="366"
                y1="388"
                x2="366"
                y2="140"
                stroke={fluidAccent}
                strokeWidth="3"
                strokeDasharray="12 10"
                strokeDashoffset={upOffset}
              />
              {/* Upward Flow Arrowheads */}
              <polygon points="262,190 255,204 269,204" fill={fluidAccent} />
              <polygon points="366,190 359,204 373,204" fill={fluidAccent} />
              <polygon points="262,300 255,314 269,314" fill={fluidAccent} />
              <polygon points="366,300 359,314 373,314" fill={fluidAccent} />

              {/* Animated Cuttings Moving UP the Annulus */}
              {Array.from({ length: 14 }).map((_, idx) => {
                const prog = (t * 0.19 + idx * 0.143) % 1;
                const isLeft = idx % 2 === 0;
                const x = isLeft ? 248 + ((idx * 17) % 30) : 352 + ((idx * 13) % 30);
                const y = 392 - prog * 244;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={2.5 + (idx % 3) * 0.9}
                    fill="#d6b48c"
                    stroke="#7c5c3c"
                    strokeWidth="0.6"
                    opacity={0.95 - prog * 0.3}
                  />
                );
              })}
            </g>

            {/* Return Flowline from Annulus to Shale Shaker */}
            <path
              d="M 394 148 L 474 148 L 474 96 L 492 96"
              fill="none"
              stroke="#475569"
              strokeWidth="10"
              strokeLinejoin="round"
            />
            <path
              d="M 394 148 L 474 148 L 474 96 L 492 96"
              fill="none"
              stroke={fluidAccent}
              strokeWidth="3.2"
              strokeDasharray="10 8"
              strokeDashoffset={surfaceOffset}
              strokeLinejoin="round"
            />

            {/* Shale Shaker (Right Surface) */}
            <g
              onClick={() => setSelectedPart('shale-shaker')}
              transform={`translate(0 ${shakerShake})`}
              className="cursor-pointer"
            >
              <rect
                x="492"
                y="68"
                width="148"
                height="62"
                rx="6"
                fill="#1e293b"
                stroke={selectedPart === 'shale-shaker' ? '#38bdf8' : '#64748b'}
                strokeWidth={selectedPart === 'shale-shaker' ? 2.5 : 1.5}
              />
              {/* Vibrating Screen Deck */}
              <line x1="504" y1="88" x2="626" y2="108" stroke="#f59e0b" strokeWidth="3.2" strokeDasharray="5 3" />
              {/* Filtered liquid dropping down */}
              {[525, 552, 578].map((dx, i) => (
                <circle
                  key={dx}
                  cx={dx}
                  cy={102 + ((t * 36 + i * 11) % 22)}
                  r="2.2"
                  fill={fluidAccent}
                />
              ))}
              {/* Separated cuttings exiting right chute */}
              {[0, 1, 2].map((i) => {
                const p = (t * 0.65 + i * 0.33) % 1;
                return (
                  <circle
                    key={i}
                    cx={628 + p * 36}
                    cy={108 + p * 26}
                    r="3.2"
                    fill="#d6b48c"
                  />
                );
              })}
              <text x="566" y="59" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">
                Shale Shaker
              </text>
              <text x="668" y="128" textAnchor="start" fill="#fcd34d" fontSize="9" fontFamily="monospace">
                Cuttings
              </text>
            </g>

            {/* Clean Return Line from Shaker back to Mud Tanks */}
            <path
              d="M 566 130 L 566 158 L 115 158 L 115 138"
              fill="none"
              stroke="#334155"
              strokeWidth="6"
              strokeLinejoin="round"
              opacity="0.55"
            />
            <path
              d="M 566 130 L 566 158 L 115 158 L 115 138"
              fill="none"
              stroke={fluidAccent}
              strokeWidth="2.2"
              strokeDasharray="8 8"
              strokeDashoffset={surfaceOffset}
              strokeLinejoin="round"
              opacity="0.8"
            />

            {/* Drill Pipe (Downward Internal Flow) */}
            <g onClick={() => setSelectedPart('drill-pipe')} className="cursor-pointer">
              <rect
                x="292"
                y="132"
                width="44"
                height="236"
                fill="url(#m10PipeSteel)"
                stroke={selectedPart === 'drill-pipe' ? '#38bdf8' : '#64748b'}
                strokeWidth={selectedPart === 'drill-pipe' ? 2.5 : 1.2}
              />
              {/* Downward rotating sheen cues */}
              <g clipPath="url(#m10PipeClip)">
                {Array.from({ length: 5 }).map((_, i) => {
                  const ph = (bitSpinPhase + i / 5) % 1;
                  return (
                    <line
                      key={i}
                      x1={292 + ph * 44}
                      y1="132"
                      x2={Math.min(336, 292 + ph * 44 + 8)}
                      y2="368"
                      stroke="#cbd5e1"
                      strokeWidth="1.4"
                      opacity="0.22"
                    />
                  );
                })}
              </g>
              {/* Internal Downward Mud Flow */}
              <line
                x1="314"
                y1="136"
                x2="314"
                y2="364"
                stroke={fluidAccent}
                strokeWidth="4"
                strokeDasharray="11 9"
                strokeDashoffset={downOffset}
              />
              {/* Downward Arrowheads */}
              <polygon points="314,218 307,204 321,204" fill="#f8fafc" />
              <polygon points="314,322 307,308 321,308" fill="#f8fafc" />
            </g>

            {/* Drill Bit & Jetting Zone */}
            <g onClick={() => setSelectedPart('bit')} className="cursor-pointer">
              {/* Nozzle jets shooting down and outward */}
              <line
                x1="300"
                y1="386"
                x2="254"
                y2="404"
                stroke={fluidAccent}
                strokeWidth="3.6"
                strokeDasharray="6 5"
                strokeDashoffset={downOffset}
              />
              <line
                x1="328"
                y1="386"
                x2="374"
                y2="404"
                stroke={fluidAccent}
                strokeWidth="3.6"
                strokeDasharray="6 5"
                strokeDashoffset={downOffset}
              />
              <path
                d="M 284 368 L 344 368 L 350 388 L 336 402 L 292 402 L 278 388 Z"
                fill="url(#m10BitGold)"
                stroke={selectedPart === 'bit' ? '#38bdf8' : '#fde68a'}
                strokeWidth={selectedPart === 'bit' ? 2.5 : 1.5}
              />
              <text x="314" y="388" textAnchor="middle" fill="#451a03" fontSize="9.5" fontWeight="bold">
                BIT
              </text>
            </g>

            {/* Legend pill badges inside canvas footer */}
            <g>
              <rect x="20" y="396" width="188" height="30" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" opacity="0.92" />
              <text x="32" y="415" fill={fluidAccent} fontSize="10" fontFamily="monospace" fontWeight="bold">
                ↓ Pipe Flow  ↑ Annulus Return
              </text>
            </g>
          </svg>
        </div>

        {/* Right Side Component Guide & Active Interval Context */}
        <div className="xl:col-span-4 p-4 bg-slate-900 flex flex-col gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-mono-tech text-slate-400">Selected Interval</span>
              <M10TagBadge category="SOURCE STRUCTURE" compact />
            </div>
            <div className={`text-sm font-extrabold ${activeInterval.accentTextClass}`}>
              {activeInterval.intervalLabel}
            </div>
            <div className="text-xs text-slate-200 font-semibold">
              {activeInterval.fluidSystemName}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-0.5">
              {activeInterval.educationalRole}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300">Inspect Loop Component:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(PART_INFO) as LoopPartId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedPart(id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-left text-[11px] font-semibold transition cursor-pointer ${
                    selectedPart === id
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {PART_INFO[id].title.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-cyan-500/35 rounded-xl p-3.5 space-y-1.5 flex-1">
            <div className="text-[10px] font-mono-tech text-cyan-400 uppercase">{info.role}</div>
            <h4 className="text-sm font-extrabold text-white">{info.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{info.concept}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
