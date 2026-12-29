import { useRef, useState } from 'react';
import { Layers, MousePointerClick } from 'lucide-react';
import { M11_CASING_PROGRAMS, M11_FLOW_STEPS, MODULE11_META } from '../../data/bucs151hModule11Data';
import type { CasingProgramId, M11AnimState, M11ViewportState } from '../../types/module11';
import { CementingAnimationControls } from './CementingAnimationControls';
import { M11TagBadge } from './M11TagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

type PartId =
  | 'surface-head'
  | 'formation'
  | 'open-hole'
  | 'casing'
  | 'annulus'
  | 'cement-sheath'
  | 'centralizers'
  | 'stage-collar'
  | 'liner-hanger'
  | 'float-collar'
  | 'float-shoe';

const PART_GUIDE: Record<PartId, { title: string; zone: string; description: string }> = {
  'surface-head': {
    title: 'Cementing Head & Surface Manifold',
    zone: 'Surface Reference',
    description:
      'Connects surface cementing lines to the casing bore and holds wiper plugs for conceptual sequential release between fluid stages.',
  },
  formation: {
    title: 'Outer Subsurface Formations',
    zone: 'Geological Strata',
    description:
      'Layered sandstone, shale, and carbonate strata surrounding the open hole. Impermeable caprock zones serve as natural isolation horizons when backed by cement.',
  },
  'open-hole': {
    title: 'Open-Hole Borehole Wall',
    zone: 'Drilled Section',
    description:
      'Exposed rock cylinder drilled prior to running the current casing string. Hole irregularities motivate the excess terminology recorded in Table 11-1.',
  },
  casing: {
    title: 'Steel Casing String',
    zone: 'Primary Structural Conduit',
    description:
      'Joined steel tubulars with API threaded couplings running downward from surface (or liner hanger) to the planned setting depth.',
  },
  annulus: {
    title: 'Annular Space',
    zone: 'Casing-to-Rock Channel',
    description:
      'Ring-shaped flow channel outside the steel casing where displaced drilling fluid ascends ahead of spacer, Lead slurry, and Tail slurry.',
  },
  'cement-sheath': {
    title: 'Annular Cement Sheath',
    zone: 'Hydraulic Seal Barrier',
    description:
      'Distinct Lead slurry (upper annular coverage) and Tail slurry (lower shoe-zone coverage) layers surrounding the casing after placement.',
  },
  centralizers: {
    title: 'Bow-Spring Centralizers',
    zone: 'External Stand-Off Hardware',
    description:
      'Flexible curved steel bows keeping the casing centered in the open hole so slurry flows uniformly around the full circumference.',
  },
  'stage-collar': {
    title: 'DV Stage Collar (9-5/8" Reference)',
    zone: 'Mid-String Ported Tool',
    description:
      'Mechanical sleeve collar referenced around ~1900 m on the 9-5/8" casing to divide cementing into Stage 1 (shoe to collar) and Stage 2 (collar to surface).',
  },
  'liner-hanger': {
    title: 'Liner Hanger (7" Liner Reference)',
    zone: 'Previous Casing Overlap',
    description:
      'Anchoring slips and sealing lap element referenced around ~2676 m that suspend the 7" liner inside the lower 9-5/8" casing.',
  },
  'float-collar': {
    title: 'Float Collar',
    zone: 'Lower Landing Seat',
    description:
      'Houses a one-way check valve and serves as the mechanical landing seat for the top wiper plug, leaving a clean cement-filled shoe track below.',
  },
  'float-shoe': {
    title: 'Float Shoe',
    zone: 'Bottom Guide & Check Valve',
    description:
      'Rounded guide nose on the casing bottom containing a spring-ball check valve that permits outward flow while resisting backflow.',
  },
};

interface CementingWellbore2DProps {
  title?: string;
  selectedCasingId: CasingProgramId;
  onSelectCasing: (id: CasingProgramId) => void;
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
  onSeekProgress: (progress: number) => void;
}

const DEFAULT_VIEW: M11ViewportState = { zoom: 1, panX: 0, panY: 0 };

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function CementingWellbore2D({
  title = 'Interactive 2D Cross-Sectional Cementing Wellbore',
  selectedCasingId,
  onSelectCasing,
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
  onSeekProgress,
}: CementingWellbore2DProps) {
  const [selectedPart, setSelectedPart] = useState<PartId>('cement-sheath');
  const [viewport, setViewport] = useState<M11ViewportState>(DEFAULT_VIEW);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const activeCasing =
    M11_CASING_PROGRAMS.find((c) => c.id === selectedCasingId) ?? M11_CASING_PROGRAMS[1];
  const isTwoStage = activeCasing.methodCategory === 'two-stage';
  const isLiner = activeCasing.methodCategory === 'liner';
  const hasLeadTail = activeCasing.hasLeadTailDistinction;

  const p = clamp(anim.progress, 0, 1);
  const t = reducedMotion ? 0 : anim.timeSec;

  // Fluid progression inside casing bore (y: 122..516) and up annulus (y: 528..122)
  const boreTop = 122;
  const boreBottom = 516;
  const boreLen = boreBottom - boreTop;
  const shoeY = 532;
  const annTopTarget = isLiner ? 242 : 122;
  const annLen = shoeY - annTopTarget;

  // Continuous front positions along the normalized 0..1 animation timeline
  const bottomPlugFrac = clamp(p / 0.56, 0, 1);
  const leadEndFrac = clamp((p - 0.14) / 0.58, 0, 1);
  const tailStartFrac = clamp((p - 0.34) / 0.62, 0, 1);

  const bottomPlugY = boreTop + bottomPlugFrac * (boreBottom - boreTop - 22);
  const topPlugY = boreTop + clamp((p - 0.34) / 0.64, 0, 1) * (boreBottom - boreTop - 44);

  // Inside casing bore segment heights
  const leadBoreTop = p < 0.34 ? boreTop : topPlugY + 12;
  const leadBoreBottom = Math.min(boreBottom, p < 0.56 ? bottomPlugY : boreBottom);
  const tailBoreTop = p < 0.34 ? boreTop : topPlugY + 10;
  const tailBoreBottom = Math.min(leadBoreBottom, tailBoreTop + (leadBoreBottom - tailBoreTop) * (hasLeadTail ? 0.45 : 1));
  const showDispInBore = p > 0.34;
  const dispBottomY = clamp(topPlugY, boreTop, boreBottom);

  // Annular rising fluid fronts (starts after cement rounds float shoe ~p=0.45)
  const annRise = clamp((p - 0.44) / 0.56, 0, 1);
  const spacerRise = clamp((p - 0.38) / 0.58, 0, 1);
  const tailAnnRise = clamp((p - 0.68) / 0.32, 0, 1);

  const spacerTopY = shoeY - spacerRise * annLen;
  const leadAnnTopY = shoeY - annRise * annLen;
  const tailAnnTopY = shoeY - tailAnnRise * (annLen * (hasLeadTail ? 0.34 : 0.96));

  const currentStep =
    [...M11_FLOW_STEPS].reverse().find((s) => p >= s.progress - 0.08) ?? M11_FLOW_STEPS[0];

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: viewport.panX,
      origY: viewport.panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setViewport((prev) => ({
      ...prev,
      panX: clamp(dragRef.current!.origX + dx, -220, 220),
      panY: clamp(dragRef.current!.origY + dy, -180, 180),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const info = PART_GUIDE[selectedPart];

  // Key wellbore x geometry (centered at x=430)
  const cx = 430;
  const holeHalfW = 92;
  const casingOuterHalfW = 46;
  const casingWall = 8;
  const casingInnerHalfW = casingOuterHalfW - casingWall;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Header & Controls */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm sm:text-base font-extrabold text-white">{title}</h3>
              <M11TagBadge category="ANIMATED SCHEMATIC" compact />
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <MousePointerClick className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>
                Click components to highlight · Scroll or use zoom controls · Drag canvas to pan · {MODULE11_META.schematicDisclaimer}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {M11_CASING_PROGRAMS.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={() => onSelectCasing(cp.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono-tech font-bold border transition cursor-pointer whitespace-nowrap ${
                  cp.id === selectedCasingId
                    ? `${cp.accentBgClass} ${cp.accentBorderClass} ${cp.accentTextClass}`
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cp.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <CementingAnimationControls
          label="Placement Loop"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
          onSeekProgress={onSeekProgress}
          steps={M11_FLOW_STEPS}
          viewport={viewport}
          onZoomIn={() => setViewport((v) => ({ ...v, zoom: clamp(v.zoom + 0.2, 0.8, 2.2) }))}
          onZoomOut={() => setViewport((v) => ({ ...v, zoom: clamp(v.zoom - 0.2, 0.8, 2.2) }))}
          onResetView={() => setViewport(DEFAULT_VIEW)}
        />
      </div>

      {/* Main SVG Wellbore Stage + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-8 bg-[#060c18] p-3 border-b xl:border-b-0 xl:border-r border-slate-800 space-y-2">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#08101f]">
            <svg
              viewBox="0 0 880 610"
              className="w-full h-auto block touch-none select-none cursor-grab active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={(e) => {
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.12 : -0.12;
                setViewport((v) => ({ ...v, zoom: clamp(v.zoom + delta, 0.8, 2.2) }));
              }}
              role="img"
              aria-label="Interactive animated 2D cementing wellbore cross-section schematic"
            >
              <OilfieldSvgDefs prefix="m11" />
              <defs>
                {/* Industrial Steel Gradient */}
                <linearGradient id="m11Steel" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="22%" stopColor="#94a3b8" />
                  <stop offset="48%" stopColor="#e2e8f0" />
                  <stop offset="76%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="m11SteelWall" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="m11Brass" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#78350f" />
                  <stop offset="50%" stopColor="#fcd34d" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>
                <linearGradient id="m11LeadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0e7490" />
                  <stop offset="50%" stopColor="#67e8f9" />
                  <stop offset="100%" stopColor="#155e75" />
                </linearGradient>
                <linearGradient id="m11TailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>

                {/* Rock Texture Patterns */}
                <pattern id="m11SandPat" width="24" height="16" patternUnits="userSpaceOnUse">
                  <rect width="24" height="16" fill="#6b5136" />
                  <circle cx="4" cy="4" r="1.2" fill="#9c7a52" opacity="0.5" />
                  <circle cx="15" cy="10" r="1.1" fill="#4a3723" opacity="0.55" />
                  <circle cx="20" cy="4" r="0.9" fill="#c29b70" opacity="0.4" />
                </pattern>
                <pattern id="m11ShalePat" width="32" height="12" patternUnits="userSpaceOnUse">
                  <rect width="32" height="12" fill="#3a3b42" />
                  <line x1="0" y1="3" x2="14" y2="3" stroke="#52525b" strokeWidth="1.2" />
                  <line x1="16" y1="8" x2="31" y2="8" stroke="#27272a" strokeWidth="1.3" />
                </pattern>
                <pattern id="m11CarbPat" width="28" height="16" patternUnits="userSpaceOnUse">
                  <rect width="28" height="16" fill="#4b4e57" />
                  <rect x="0" y="0" width="14" height="8" fill="none" stroke="#64748b" strokeWidth="0.6" opacity="0.5" />
                  <rect x="14" y="8" width="14" height="8" fill="none" stroke="#64748b" strokeWidth="0.6" opacity="0.5" />
                </pattern>
                <pattern id="m11CementHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeWidth="1" opacity="0.16" />
                </pattern>
              </defs>

              <g
                transform={`translate(${440 + viewport.panX} ${305 + viewport.panY}) scale(${viewport.zoom}) translate(-440 -305)`}
              >
                {/* Atmospheric Dusk Sky, Desert Ridges & Gravel Pad */}
                <OilfieldBackdrop width={880} groundY={122} height={610} prefix="m11" />

                {/* Layered Textured Subsurface Formations */}
                <g onClick={() => setSelectedPart('formation')} className="cursor-pointer">
                  <rect x="0" y="122" width="880" height="84" fill="url(#m11SandPat)" />
                  <rect x="0" y="206" width="880" height="92" fill="url(#m11ShalePat)" />
                  <rect x="0" y="298" width="880" height="106" fill="url(#m11CarbPat)" />
                  <rect x="0" y="404" width="880" height="96" fill="url(#m11ShalePat)" />
                  <rect x="0" y="500" width="880" height="110" fill="url(#m11-pay-zone)" />
                  <rect x="0" y="500" width="880" height="110" fill="url(#m11-grainstone)" />
                  {[122, 206, 298, 404, 500].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="880"
                      y2={y}
                      stroke={selectedPart === 'formation' ? '#38bdf8' : y === 500 ? '#fbbf24' : '#1e293b'}
                      strokeWidth={selectedPart === 'formation' ? 1.8 : 1.2}
                    />
                  ))}
                  {/* Formation strata labels on far left */}
                  <g fontSize="10" fontFamily="monospace" fill="#e2e8f0" opacity="0.82">
                    <text x="16" y="168">Shallow Sandstone</text>
                    <text x="16" y="254">Reactive Shale</text>
                    <text x="16" y="352">Carbonate Layer</text>
                    <text x="16" y="454">Lower Caprock Shale</text>
                    <text x="16" y="556" fill="#fef08a" fontWeight="700">Objective Formation</text>
                  </g>
                </g>

                {/* Subtle K-Braced Steel Lattice Derrick behind Cementing Head */}
                <g opacity="0.42">
                  <LatticeDerrick
                    cx={cx}
                    baseY={120}
                    topY={10}
                    baseHalfW={48}
                    topHalfW={16}
                    bays={4}
                    deckY={104}
                    showPipeRack={false}
                    prefix="m11"
                  />
                </g>

                {/* Surface Cementing Bulk Silo + Pumper Unit + Lines + Cementing Head */}
                <g onClick={() => setSelectedPart('surface-head')} className="cursor-pointer">
                  {/* Bulk Cement Silo Hopper on Far Left */}
                  <g transform="translate(64, 24)">
                    <ellipse cx="32" cy="91" rx="34" ry="3.5" fill="#020617" fillOpacity="0.65" />
                    <path d="M 10 20 Q 32 8 54 20 L 54 64 L 36 82 L 28 82 L 10 64 Z" fill="url(#m11-steel-h)" stroke="#64748b" strokeWidth="1.2" />
                    <line x1="12" y1="82" x2="12" y2="91" stroke="#475569" strokeWidth="3" />
                    <line x1="52" y1="82" x2="52" y2="91" stroke="#475569" strokeWidth="3" />
                    <rect x="20" y="38" width="24" height="18" rx="2" fill="#0f172a" stroke="#fbbf24" strokeWidth="0.9" />
                    <text x="32" y="50" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="monospace" fontWeight="700">SILO</text>
                    <line x1="54" y1="68" x2="112" y2="86" stroke="#94a3b8" strokeWidth="4" />
                  </g>

                  {/* Surface Cementing Pumper Truck Skid */}
                  <ellipse cx="232" cy="116" rx="60" ry="3.5" fill="#020617" fillOpacity="0.65" />
                  <rect x="176" y="64" width="112" height="50" rx="5" fill="url(#m11-steel-v)" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="186" y="72" width="42" height="24" rx="2" fill="url(#m11-cyan-fluid)" opacity="0.88" stroke="#bae6fd" strokeWidth="0.8" />
                  <text x="207" y="87" textAnchor="middle" fill="#082f49" fontSize="7" fontFamily="monospace" fontWeight="700">MIXER</text>
                  <circle cx="256" cy="88" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
                  <line x1="256" y1="88" x2={256 + Math.cos(t * 4) * 9} y2={88 + Math.sin(t * 4) * 9} stroke="#fbbf24" strokeWidth="2" />
                  <circle cx="193" cy="111" r="8" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="193" cy="111" r="3" fill="#cbd5e1" />
                  <circle cx="269" cy="111" r="8" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="269" cy="111" r="3" fill="#cbd5e1" />

                  {/* High-pressure surface cementing line */}
                  <path
                    d="M 288 86 L 352 86 L 352 54 L 404 54"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 288 86 L 352 86 L 352 54 L 404 54"
                    fill="none"
                    stroke={p < 0.34 ? '#67e8f9' : '#fbbf24'}
                    strokeWidth="3.2"
                    strokeDasharray="10 8"
                    strokeDashoffset={-(t * 58)}
                    strokeLinejoin="round"
                  />

                  {/* Return mud line to surface pit */}
                  <path
                    d="M 522 126 L 610 126 L 610 92 L 664 92"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 522 126 L 610 126 L 610 92 L 664 92"
                    fill="none"
                    stroke="#8d6e4a"
                    strokeWidth="3"
                    strokeDasharray="8 8"
                    strokeDashoffset={-(t * 46)}
                    strokeLinejoin="round"
                  />
                  <rect x="664" y="72" width="96" height="42" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
                  <rect x="670" y="88" width="84" height="20" fill="#5d4630" opacity="0.85" />

                  {/* Detailed Cementing Head */}
                  <rect
                    x={cx - 26}
                    y="30"
                    width="52"
                    height="84"
                    rx="4"
                    fill="url(#m11Steel)"
                    stroke={selectedPart === 'surface-head' ? '#38bdf8' : '#94a3b8'}
                    strokeWidth={selectedPart === 'surface-head' ? 2.6 : 1.4}
                  />
                  <rect x={cx - 32} y="44" width="64" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                  <rect x={cx - 32} y="76" width="64" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                  {/* Side plug-release manifold wing valves */}
                  <rect x={cx + 26} y="50" width="18" height="10" rx="2" fill="#dc2626" />
                  <rect x={cx + 26} y="82" width="18" height="10" rx="2" fill="#16a34a" />
                </g>

                {/* Open-Hole Excavation Wall */}
                <g onClick={() => setSelectedPart('open-hole')} className="cursor-pointer">
                  <path
                    d={`M ${cx - holeHalfW} 122 L ${cx - holeHalfW} 532 Q ${cx - holeHalfW} 562 ${cx} 562 Q ${cx + holeHalfW} 562 ${cx + holeHalfW} 532 L ${cx + holeHalfW} 122 Z`}
                    fill="#111827"
                    stroke={selectedPart === 'open-hole' ? '#38bdf8' : '#292524'}
                    strokeWidth={selectedPart === 'open-hole' ? 3 : 2.5}
                  />
                  {/* Slight rock wall roughness scallops */}
                  <path
                    d={`M ${cx - holeHalfW} 122 Q ${cx - holeHalfW - 6} 180 ${cx - holeHalfW} 230 Q ${cx - holeHalfW - 8} 290 ${cx - holeHalfW} 360 Q ${cx - holeHalfW - 5} 440 ${cx - holeHalfW} 520`}
                    fill="none"
                    stroke="#78716c"
                    strokeWidth="2"
                    opacity="0.45"
                  />
                  <path
                    d={`M ${cx + holeHalfW} 122 Q ${cx + holeHalfW + 6} 185 ${cx + holeHalfW} 245 Q ${cx + holeHalfW + 8} 310 ${cx + holeHalfW} 380 Q ${cx + holeHalfW + 5} 450 ${cx + holeHalfW} 520`}
                    fill="none"
                    stroke="#78716c"
                    strokeWidth="2"
                    opacity="0.45"
                  />
                </g>

                {/* === ANNULAR SPACE (Displaced Mud + Spacer + Lead + Tail Slurry) === */}
                <g onClick={() => setSelectedPart('annulus')} className="cursor-pointer">
                  {/* Base drilling mud occupying annulus */}
                  <path
                    d={`M ${cx - holeHalfW + 2} 122 L ${cx - holeHalfW + 2} 532 Q ${cx - holeHalfW + 2} 558 ${cx} 558 Q ${cx + holeHalfW - 2} 558 ${cx + holeHalfW - 2} 532 L ${cx + holeHalfW - 2} 122 Z`}
                    fill="#5c4632"
                  />
                  {/* Subtle upward mud displacement streamlines */}
                  {p > 0.05 && p < 0.96 && (
                    <>
                      <line
                        x1={cx - 70}
                        y1={shoeY}
                        x2={cx - 70}
                        y2={128}
                        stroke="#c29b70"
                        strokeWidth="2.2"
                        strokeDasharray="10 10"
                        strokeDashoffset={t * 44}
                        opacity="0.55"
                      />
                      <line
                        x1={cx + 70}
                        y1={shoeY}
                        x2={cx + 70}
                        y2={128}
                        stroke="#c29b70"
                        strokeWidth="2.2"
                        strokeDasharray="10 10"
                        strokeDashoffset={t * 44}
                        opacity="0.55"
                      />
                    </>
                  )}
                </g>

                {/* Annular Cement Sheath Layers (Lead, Spacer, Tail) */}
                <g onClick={() => setSelectedPart('cement-sheath')} className="cursor-pointer">
                  {/* Wash / Spacer Cushion ahead of cement */}
                  {spacerRise > 0.01 && (
                    <>
                      <rect
                        x={cx - holeHalfW + 2}
                        y={Math.max(122, spacerTopY)}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={Math.max(0, Math.min(shoeY, leadAnnTopY + 18) - Math.max(122, spacerTopY))}
                        fill="#7dd3fc"
                        opacity="0.65"
                      />
                      <rect
                        x={cx + casingOuterHalfW}
                        y={Math.max(122, spacerTopY)}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={Math.max(0, Math.min(shoeY, leadAnnTopY + 18) - Math.max(122, spacerTopY))}
                        fill="#7dd3fc"
                        opacity="0.65"
                      />
                    </>
                  )}

                  {/* Lead Slurry rising in both annular channels */}
                  {annRise > 0.01 && (
                    <>
                      <rect
                        x={cx - holeHalfW + 2}
                        y={leadAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - leadAnnTopY}
                        fill="url(#m11LeadGrad)"
                        stroke={selectedPart === 'cement-sheath' ? '#ffffff' : 'none'}
                        strokeWidth={selectedPart === 'cement-sheath' ? 1.8 : 0}
                      />
                      <rect
                        x={cx + casingOuterHalfW}
                        y={leadAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - leadAnnTopY}
                        fill="url(#m11LeadGrad)"
                        stroke={selectedPart === 'cement-sheath' ? '#ffffff' : 'none'}
                        strokeWidth={selectedPart === 'cement-sheath' ? 1.8 : 0}
                      />
                      {/* Bottom cavity cement pool around float shoe */}
                      <path
                        d={`M ${cx - holeHalfW + 2} ${shoeY} Q ${cx - holeHalfW + 2} 558 ${cx} 558 Q ${cx + holeHalfW - 2} 558 ${cx + holeHalfW - 2} ${shoeY} Z`}
                        fill={hasLeadTail ? 'url(#m11TailGrad)' : 'url(#m11LeadGrad)'}
                      />
                    </>
                  )}

                  {/* Tail Slurry (distinct denser lower zone around shoe) */}
                  {tailAnnRise > 0.01 && (
                    <>
                      <rect
                        x={cx - holeHalfW + 2}
                        y={tailAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - tailAnnTopY}
                        fill="url(#m11TailGrad)"
                      />
                      <rect
                        x={cx + casingOuterHalfW}
                        y={tailAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - tailAnnTopY}
                        fill="url(#m11TailGrad)"
                      />
                    </>
                  )}

                  {/* Subtle diagonal cement hatch texture */}
                  {annRise > 0.05 && (
                    <>
                      <rect
                        x={cx - holeHalfW + 2}
                        y={leadAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - leadAnnTopY}
                        fill="url(#m11CementHatch)"
                      />
                      <rect
                        x={cx + casingOuterHalfW}
                        y={leadAnnTopY}
                        width={holeHalfW - casingOuterHalfW - 2}
                        height={shoeY - leadAnnTopY}
                        fill="url(#m11CementHatch)"
                      />
                    </>
                  )}

                  {/* Rising animated slurry particles in annulus */}
                  {annRise > 0.05 &&
                    p < 0.99 &&
                    Array.from({ length: 14 }).map((_, idx) => {
                      const prog = (t * 0.35 + idx * 0.072) % 1;
                      const side = idx % 2 === 0 ? -1 : 1;
                      const y = shoeY - prog * (shoeY - leadAnnTopY);
                      const x = cx + side * (casingOuterHalfW + 14 + ((idx * 11) % 24));
                      return (
                        <circle
                          key={`ap-${idx}`}
                          cx={x}
                          cy={y}
                          r={2.1}
                          fill={y > tailAnnTopY ? '#fef3c7' : '#e0f2fe'}
                          opacity="0.85"
                        />
                      );
                    })}
                </g>

                {/* If Liner Mode: Outer Host 9-5/8" Casing Sleeve down to lap */}
                {isLiner && (
                  <g>
                    <rect x={cx - 66} y="122" width="12" height="148" fill="url(#m11SteelWall)" stroke="#0f172a" strokeWidth="1" />
                    <rect x={cx + 54} y="122" width="12" height="148" fill="url(#m11SteelWall)" stroke="#0f172a" strokeWidth="1" />
                  </g>
                )}

                {/* === STEEL CASING STRING === */}
                <g onClick={() => setSelectedPart('casing')} className="cursor-pointer">
                  {/* Interior borehole background (filled initially with drilling mud) */}
                  <rect
                    x={cx - casingInnerHalfW}
                    y={boreTop}
                    width={casingInnerHalfW * 2}
                    height={boreLen}
                    fill="#5c4632"
                  />

                  {/* Animated Fluid Columns Inside Casing Bore */}
                  {leadEndFrac > 0.01 && leadBoreBottom > leadBoreTop && (
                    <rect
                      x={cx - casingInnerHalfW}
                      y={leadBoreTop}
                      width={casingInnerHalfW * 2}
                      height={leadBoreBottom - leadBoreTop}
                      fill="url(#m11LeadGrad)"
                    />
                  )}
                  {hasLeadTail && tailStartFrac > 0.01 && tailBoreBottom > tailBoreTop && (
                    <rect
                      x={cx - casingInnerHalfW}
                      y={tailBoreTop}
                      width={casingInnerHalfW * 2}
                      height={tailBoreBottom - tailBoreTop}
                      fill="url(#m11TailGrad)"
                    />
                  )}
                  {showDispInBore && (
                    <rect
                      x={cx - casingInnerHalfW}
                      y={boreTop}
                      width={casingInnerHalfW * 2}
                      height={dispBottomY - boreTop}
                      fill="#1e3a5f"
                    />
                  )}

                  {/* Downward animated bore tracer line */}
                  {p > 0.02 && p < 0.99 && (
                    <line
                      x1={cx}
                      y1={boreTop + 8}
                      x2={cx}
                      y2={boreBottom - 8}
                      stroke="#ffffff"
                      strokeWidth="2.8"
                      strokeDasharray="10 14"
                      strokeDashoffset={-(t * 72)}
                      opacity="0.58"
                    />
                  )}

                  {/* Bottom Wiper Plug (hollow, travels down & seats at Float Collar) */}
                  {p > 0.06 && (
                    <g transform={`translate(${cx} ${bottomPlugY})`}>
                      <rect x={-casingInnerHalfW + 2} y="-10" width={(casingInnerHalfW - 2) * 2} height="20" rx="2" fill="#0f766e" stroke="#99f6e4" strokeWidth="1" />
                      <line x1={-casingInnerHalfW} y1="-5" x2={casingInnerHalfW} y2="-5" stroke="#5eead4" strokeWidth="2" />
                      <line x1={-casingInnerHalfW} y1="3" x2={casingInnerHalfW} y2="3" stroke="#5eead4" strokeWidth="2" />
                    </g>
                  )}

                  {/* Top Solid Wiper Plug (travels behind Tail slurry & lands on Bottom Plug) */}
                  {p > 0.34 && (
                    <g transform={`translate(${cx} ${topPlugY})`}>
                      <rect x={-casingInnerHalfW + 2} y="-11" width={(casingInnerHalfW - 2) * 2} height="22" rx="2" fill="#18181b" stroke="#fbbf24" strokeWidth="1.2" />
                      <line x1={-casingInnerHalfW} y1="-6" x2={casingInnerHalfW} y2="-6" stroke="#f59e0b" strokeWidth="2" />
                      <line x1={-casingInnerHalfW} y1="1" x2={casingInnerHalfW} y2="1" stroke="#f59e0b" strokeWidth="2" />
                      <line x1={-casingInnerHalfW} y1="7" x2={casingInnerHalfW} y2="7" stroke="#f59e0b" strokeWidth="2" />
                    </g>
                  )}

                  {/* Left & Right Metallic Casing Walls */}
                  <rect
                    x={cx - casingOuterHalfW}
                    y={boreTop}
                    width={casingWall}
                    height={boreLen}
                    fill="url(#m11SteelWall)"
                    stroke={selectedPart === 'casing' ? '#38bdf8' : '#0f172a'}
                    strokeWidth={selectedPart === 'casing' ? 2.2 : 1.1}
                  />
                  <rect
                    x={cx + casingInnerHalfW}
                    y={boreTop}
                    width={casingWall}
                    height={boreLen}
                    fill="url(#m11SteelWall)"
                    stroke={selectedPart === 'casing' ? '#38bdf8' : '#0f172a'}
                    strokeWidth={selectedPart === 'casing' ? 2.2 : 1.1}
                  />

                  {/* Machined API Threaded Coupling Collars */}
                  {[186, 268, 354, 438].map((cy) => (
                    <g key={cy}>
                      <rect x={cx - casingOuterHalfW - 2} y={cy} width={casingWall + 4} height="12" rx="1" fill="#64748b" stroke="#0f172a" strokeWidth="0.9" />
                      <rect x={cx + casingInnerHalfW - 2} y={cy} width={casingWall + 4} height="12" rx="1" fill="#64748b" stroke="#0f172a" strokeWidth="0.9" />
                    </g>
                  ))}
                </g>

                {/* === BOW-SPRING CENTRALIZERS === */}
                <g onClick={() => setSelectedPart('centralizers')} className="cursor-pointer">
                  {[215, 330, 456].map((cy) => (
                    <g key={cy}>
                      <path
                        d={`M ${cx - casingOuterHalfW} ${cy - 22} Q ${cx - holeHalfW + 6} ${cy} ${cx - casingOuterHalfW} ${cy + 22}`}
                        fill="none"
                        stroke={selectedPart === 'centralizers' ? '#38bdf8' : '#fbbf24'}
                        strokeWidth="3.5"
                      />
                      <path
                        d={`M ${cx + casingOuterHalfW} ${cy - 22} Q ${cx + holeHalfW - 6} ${cy} ${cx + casingOuterHalfW} ${cy + 22}`}
                        fill="none"
                        stroke={selectedPart === 'centralizers' ? '#38bdf8' : '#fbbf24'}
                        strokeWidth="3.5"
                      />
                    </g>
                  ))}
                </g>

                {/* === DV STAGE COLLAR (Shown for 9-5/8" Two-Stage) === */}
                {isTwoStage && (
                  <g onClick={() => setSelectedPart('stage-collar')} className="cursor-pointer">
                    <rect
                      x={cx - casingOuterHalfW - 6}
                      y="292"
                      width={casingOuterHalfW * 2 + 12}
                      height="30"
                      rx="3"
                      fill="url(#m11Brass)"
                      stroke={selectedPart === 'stage-collar' ? '#38bdf8' : '#451a03'}
                      strokeWidth={selectedPart === 'stage-collar' ? 2.6 : 1.3}
                    />
                    {/* Side cementing ports */}
                    <rect x={cx - casingOuterHalfW - 6} y="303" width="12" height="8" fill="#0f172a" />
                    <rect x={cx + casingOuterHalfW - 6} y="303" width="12" height="8" fill="#0f172a" />
                    <text x={cx} y="311" textAnchor="middle" fill="#451a03" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                      DV COLLAR
                    </text>
                  </g>
                )}

                {/* === LINER HANGER (Shown for 7" Liner) === */}
                {isLiner && (
                  <g onClick={() => setSelectedPart('liner-hanger')} className="cursor-pointer">
                    <rect
                      x={cx - 56}
                      y="236"
                      width="112"
                      height="24"
                      rx="3"
                      fill="url(#m11Brass)"
                      stroke={selectedPart === 'liner-hanger' ? '#38bdf8' : '#451a03'}
                      strokeWidth={selectedPart === 'liner-hanger' ? 2.5 : 1.3}
                    />
                    <text x={cx} y="252" textAnchor="middle" fill="#451a03" fontSize="9" fontWeight="bold" fontFamily="monospace">
                      LINER HANGER
                    </text>
                  </g>
                )}

                {/* === FLOAT COLLAR === */}
                <g onClick={() => setSelectedPart('float-collar')} className="cursor-pointer">
                  <rect
                    x={cx - casingOuterHalfW - 3}
                    y="486"
                    width={casingOuterHalfW * 2 + 6}
                    height="20"
                    rx="2"
                    fill="url(#m11Brass)"
                    stroke={selectedPart === 'float-collar' ? '#38bdf8' : '#451a03'}
                    strokeWidth={selectedPart === 'float-collar' ? 2.4 : 1.2}
                  />
                  {/* Internal check-ball glyph */}
                  <circle cx={cx} cy="496" r="5" fill="#f8fafc" stroke="#334155" strokeWidth="1" />
                </g>

                {/* === FLOAT SHOE === */}
                <g onClick={() => setSelectedPart('float-shoe')} className="cursor-pointer">
                  <path
                    d={`M ${cx - casingOuterHalfW - 2} 516 L ${cx + casingOuterHalfW + 2} 516 L ${cx + casingOuterHalfW - 4} 538 Q ${cx} 550 ${cx - casingOuterHalfW + 4} 538 Z`}
                    fill="url(#m11Brass)"
                    stroke={selectedPart === 'float-shoe' ? '#38bdf8' : '#451a03'}
                    strokeWidth={selectedPart === 'float-shoe' ? 2.5 : 1.3}
                  />
                  <circle cx={cx} cy="527" r="4.5" fill="#f8fafc" stroke="#334155" strokeWidth="1" />
                  {/* Outward jet arcs around float shoe when pumping */}
                  {p > 0.35 && p < 0.96 && (
                    <>
                      <path
                        d={`M ${cx - 12} 546 Q ${cx - 56} 558 ${cx - 66} 524`}
                        fill="none"
                        stroke="#67e8f9"
                        strokeWidth="2.8"
                        strokeDasharray="6 5"
                        strokeDashoffset={-(t * 58)}
                      />
                      <path
                        d={`M ${cx + 12} 546 Q ${cx + 56} 558 ${cx + 66} 524`}
                        fill="none"
                        stroke="#67e8f9"
                        strokeWidth="2.8"
                        strokeDasharray="6 5"
                        strokeDashoffset={-(t * 58)}
                      />
                    </>
                  )}
                </g>

                {/* === LEADER-LINE ENGINEERING CALLOUTS (RIGHT SIDE) === */}
                <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="11.5" fontWeight="600">
                  {[
                    { part: 'surface-head' as PartId, x1: cx + 44, y1: 68, x2: 618, y2: 46, label: 'Cementing Head' },
                    { part: 'casing' as PartId, x1: cx + casingOuterHalfW, y1: 184, x2: 618, y2: 184, label: activeCasing.casingSizeLabel },
                    { part: 'annulus' as PartId, x1: cx + 70, y1: 230, x2: 618, y2: 230, label: 'Annular Space' },
                    isTwoStage
                      ? { part: 'stage-collar' as PartId, x1: cx + 52, y1: 306, x2: 618, y2: 306, label: 'DV Stage Collar (~1900 m)' }
                      : isLiner
                        ? { part: 'liner-hanger' as PartId, x1: cx + 56, y1: 248, x2: 618, y2: 274, label: 'Liner Hanger (~2676 m)' }
                        : { part: 'centralizers' as PartId, x1: cx + 78, y1: 330, x2: 618, y2: 330, label: 'Bow-Spring Centralizer' },
                    { part: 'cement-sheath' as PartId, x1: cx + 74, y1: 392, x2: 618, y2: 392, label: 'Cement Sheath (Lead/Tail)' },
                    { part: 'float-collar' as PartId, x1: cx + 48, y1: 496, x2: 618, y2: 486, label: 'Float Collar' },
                    { part: 'float-shoe' as PartId, x1: cx + 42, y1: 534, x2: 618, y2: 534, label: 'Float Shoe' },
                  ].map((c) => (
                    <g
                      key={c.label}
                      className="cursor-pointer"
                      onClick={() => setSelectedPart(c.part)}
                    >
                      <line
                        x1={c.x1}
                        y1={c.y1}
                        x2={c.x2 - 8}
                        y2={c.y2}
                        stroke={selectedPart === c.part ? '#38bdf8' : '#94a3b8'}
                        strokeWidth={selectedPart === c.part ? 1.8 : 1.1}
                        strokeDasharray={selectedPart === c.part ? 'none' : '3 3'}
                      />
                      <circle
                        cx={c.x1}
                        cy={c.y1}
                        r="3"
                        fill={selectedPart === c.part ? '#38bdf8' : '#e2e8f0'}
                      />
                      <text
                        x={c.x2}
                        y={c.y2 + 4}
                        fill={selectedPart === c.part ? '#7dd3fc' : '#f1f5f9'}
                      >
                        {c.label}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Canvas Footer Note */}
                <text x="16" y="594" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
                  {MODULE11_META.schematicDisclaimer}
                </text>
                <text x="864" y="594" textAnchor="end" fill="#67e8f9" fontSize="10.5" fontFamily="monospace">
                  Phase: {currentStep.label}
                </text>
              </g>
            </svg>
          </div>

          {/* Compact Color Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 text-[10.5px] text-slate-300">
            {[
              { color: 'bg-slate-400', label: 'Steel Casing' },
              { color: 'bg-cyan-400', label: 'Lead Slurry' },
              { color: 'bg-amber-400', label: hasLeadTail ? 'Tail Slurry' : 'Primary Slurry' },
              { color: 'bg-sky-300', label: 'Wash / Spacer' },
              { color: 'bg-[#7d5f44]', label: 'Drilling Fluid' },
              { color: 'bg-blue-900', label: 'Displacement Fluid' },
              { color: 'bg-amber-500/80 border border-amber-200', label: 'Float / Collar / Hanger' },
            ].map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-sm ${item.color}`} />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Right Side Inspector & Active Casing Summary */}
        <div className="xl:col-span-4 p-4 bg-slate-900 flex flex-col gap-3">
          <div className={`rounded-xl border p-3 space-y-1.5 ${activeCasing.accentBgClass} ${activeCasing.accentBorderClass}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono-tech text-slate-300">Selected Casing</span>
              <M11TagBadge category="SOURCE REFERENCE" compact />
            </div>
            <div className={`text-sm font-extrabold ${activeCasing.accentTextClass}`}>
              {activeCasing.casingSizeLabel} — {activeCasing.cementClass}
            </div>
            <div className="text-xs font-semibold text-white">{activeCasing.cementingMethod}</div>
            <div className="text-[11px] text-slate-200 leading-relaxed">
              <strong>Top of Cement:</strong> {activeCasing.topOfCement}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono-tech text-cyan-400">Active Animation Phase</div>
            <div className="text-xs font-extrabold text-white">{currentStep.label}</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">{currentStep.desc}</p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300">Highlight Wellbore Component:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(PART_GUIDE) as PartId[])
                .filter((id) => {
                  if (id === 'stage-collar') return isTwoStage;
                  if (id === 'liner-hanger') return isLiner;
                  return true;
                })
                .map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedPart(id)}
                    className={`px-2 py-1.5 rounded-lg border text-left text-[10.5px] font-semibold transition cursor-pointer truncate ${
                      selectedPart === id
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {PART_GUIDE[id].title.split(' (')[0]}
                  </button>
                ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-cyan-500/35 rounded-xl p-3.5 space-y-1.5 flex-1">
            <div className="text-[10px] font-mono-tech text-cyan-400">{info.zone}</div>
            <h4 className="text-sm font-extrabold text-white">{info.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{info.description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
