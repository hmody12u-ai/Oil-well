import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  MousePointerClick,
  RotateCw,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { FRICTION_SECTIONS } from '../../data/bucs151hModule04Data';
import {
  WELLBORE_PART_GUIDES,
  WELLBORE_PART_ORDER,
} from '../../data/module04WellboreGuide';
import type {
  FrictionSectionId,
  ManualWhatIfInputs,
  Module04AnimState,
  OperationKey,
  WellborePartId,
  WhatIfSummary,
} from '../../types/module04';
import { FrictionTagBadge } from './FrictionTagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

interface WellboreMechanicalSchematicProps {
  anim: Module04AnimState;
  reducedMotion: boolean;
  activeSectionId: FrictionSectionId | 'all';
  selectedOpKey: OperationKey;
  onSelectSection?: (id: FrictionSectionId) => void;
  onSelectOp?: (key: OperationKey) => void;
  liveInputs?: ManualWhatIfInputs;
  liveSummary?: WhatIfSummary;
}

const OP_LABELS: Record<OperationKey, { label: string; labelAr: string; motion: string; color: string }> = {
  pooh: {
    label: 'POOH',
    labelAr: 'سحب الأنابيب للأعلى',
    motion: 'Upward hoisting — axial friction adds to hook load',
    color: '#f59e0b',
  },
  rih: {
    label: 'RIH',
    labelAr: 'إنزال الأنابيب للأسفل',
    motion: 'Downward running — axial friction opposes gravity',
    color: '#38bdf8',
  },
  rotating: {
    label: 'Rotating',
    labelAr: 'حفر دوراني على القاع',
    motion: 'Continuous string rotation on bottom with bit torque',
    color: '#10b981',
  },
  back_reaming: {
    label: 'Back reaming',
    labelAr: 'سحب مع دوران وتنظيف',
    motion: 'Simultaneous upward travel and string rotation',
    color: '#a78bfa',
  },
  rotating_off_bottom: {
    label: 'Rotating off bottom',
    labelAr: 'دوران فوق القاع',
    motion: 'String rotation suspended above hole bottom',
    color: '#22d3ee',
  },
  sliding: {
    label: 'Sliding',
    labelAr: 'حفر انزلاقي موجّه',
    motion: 'Axial advance without surface rotation (0.0 N.m surface torque)',
    color: '#fb7185',
  },
};

const OP_ORDER: OperationKey[] = [
  'pooh',
  'rih',
  'rotating',
  'back_reaming',
  'rotating_off_bottom',
  'sliding',
];

export function WellboreMechanicalSchematic({
  anim,
  reducedMotion,
  activeSectionId,
  selectedOpKey,
  onSelectSection,
  onSelectOp,
  liveInputs,
  liveSummary,
}: WellboreMechanicalSchematicProps) {
  const [selectedPartId, setSelectedPartId] = useState<WellborePartId>('build_curve');

  const t = reducedMotion ? 0 : anim.timeSec;
  const opMeta = OP_LABELS[selectedOpKey];
  const selectedPart = WELLBORE_PART_GUIDES[selectedPartId];

  const isUpward = selectedOpKey === 'pooh' || selectedOpKey === 'back_reaming';
  const isDownward = selectedOpKey === 'rih' || selectedOpKey === 'sliding';
  const isRotating =
    selectedOpKey === 'rotating' ||
    selectedOpKey === 'back_reaming' ||
    selectedOpKey === 'rotating_off_bottom';

  // Live visual reaction driven by Manual What-If inputs (defaults cleanly to baseline)
  const casingFfShow = liveInputs?.casingFf ?? 0.25;
  const openFfShow = liveInputs?.openHoleFf ?? 0.30;
  const hookWeightShow = liveInputs?.hookWeightT ?? 25;
  const rigCapShow = liveInputs?.rigCapacityT ?? 450;
  const rpmRatio = liveInputs && liveInputs.rpm > 0 ? liveInputs.rpm / 40 : 1;
  const ffRatio = liveSummary?.ffRatio ?? 1;
  const rigUtilPct = liveSummary?.simRigUtilPct ?? 36.4;

  // Dynamic friction wall glow color (calm emerald/sky -> amber -> crimson under heavy friction)
  const contactGlowColor =
    ffRatio >= 1.55 ? '#f43f5e' : ffRatio >= 1.2 ? '#f59e0b' : '#38bdf8';
  const contactGlowOpacity = Math.min(0.95, 0.22 + (ffRatio - 0.8) * 0.65);

  const flowSpeed = isUpward ? -52 : isDownward ? 52 : 0;
  const dashOffset = reducedMotion ? 0 : (t * flowSpeed) % 40;
  const rotaryPulse = reducedMotion ? 0.85 : 0.4 + 0.6 * Math.abs(Math.sin(t * 3.4 * Math.max(0.6, Math.min(2, rpmRatio))));
  const spinAngle = reducedMotion ? 0 : (t * 140 * Math.max(0.5, Math.min(2.2, rpmRatio))) % 360;
  const blockOsc =
    reducedMotion || (!isUpward && !isDownward)
      ? 0
      : Math.sin(t * 1.4) * (isUpward ? -4.5 : 4.5);

  const dim85 = activeSectionId !== 'all' && activeSectionId !== 'sec-8-5';
  const dim70 = activeSectionId !== 'all' && activeSectionId !== 'sec-7-0';
  const dim60 = activeSectionId !== 'all' && activeSectionId !== 'sec-6-0';

  const readoutSection =
    activeSectionId === 'all' ? FRICTION_SECTIONS['sec-8-5'] : FRICTION_SECTIONS[activeSectionId];
  const readoutOp = readoutSection.operations.find((o) => o.key === selectedOpKey);
  const simReadoutOp = liveSummary?.operations.find((o) => o.key === selectedOpKey);

  // Wellbore geometry path coordinates (conceptual 2D CAD cross-section, NOT to geometric scale)
  const stringPathFull =
    'M 160 112 L 160 218 Q 160 322 288 322 L 560 322 L 812 322';
  const verticalPath = 'M 160 112 L 160 220';
  const buildCurvePath = 'M 160 218 Q 160 322 288 322';
  const interval85Path = 'M 160 112 L 160 218 Q 160 322 288 322 L 575 322';
  const interval70Path = 'M 160 112 L 160 218 Q 160 322 288 322 L 552 322';
  const interval60Path = 'M 552 322 L 812 322';

  const activeBeadPos = (() => {
    const cycle = (t * 0.22) % 1;
    if (isUpward) {
      const u = 1 - cycle;
      return u < 0.35
        ? { x: 160, y: 120 + (u / 0.35) * 140 }
        : u < 0.55
          ? {
              x: 160 + ((u - 0.35) / 0.2) * 128,
              y: 260 + Math.sin(((u - 0.35) / 0.2) * (Math.PI / 2)) * 62,
            }
          : { x: 288 + ((u - 0.55) / 0.45) * 515, y: 322 };
    }
    if (isDownward) {
      const u = cycle;
      return u < 0.35
        ? { x: 160, y: 120 + (u / 0.35) * 140 }
        : u < 0.55
          ? {
              x: 160 + ((u - 0.35) / 0.2) * 128,
              y: 260 + Math.sin(((u - 0.35) / 0.2) * (Math.PI / 2)) * 62,
            }
          : { x: 288 + ((u - 0.55) / 0.45) * 515, y: 322 };
    }
    return { x: 552, y: 322 };
  })();

  const pickPart = (id: WellborePartId, alsoSection?: FrictionSectionId) => {
    setSelectedPartId(id);
    if (alsoSection && onSelectSection) onSelectSection(alsoSection);
  };

  const isPart = (id: WellborePartId) => selectedPartId === id;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/90">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Activity className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-bold text-white">
              2D Interactive Wellbore &amp; Drill-String Schematic — BUCS-151H
            </h3>
            <FrictionTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            {liveSummary && Math.abs(ffRatio - 1) > 0.01 && (
              <FrictionTagBadge category="SIMULATED ESTIMATE" compact />
            )}
          </div>
          <p className="text-[11px] text-amber-200/90 flex items-center gap-1.5" dir="rtl">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>اضغط على أي جزء داخل الرسم (البرج، التوب درايف، المنحنى، البطانة، الحذاء، البت، جدار الاحتكاك...) ليظهر لك شرح تفصيلي لما يحدث بالضبط!</span>
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px]">
          {isUpward && <ArrowUp className="w-3.5 h-3.5 text-amber-400" />}
          {isDownward && <ArrowDown className="w-3.5 h-3.5 text-sky-400" />}
          {isRotating && (
            <RotateCw
              className="w-3.5 h-3.5 text-emerald-400"
              style={reducedMotion ? undefined : { transform: `rotate(${spinAngle}deg)` }}
            />
          )}
          <span className="font-bold text-white">{opMeta.label}</span>
          <span className="text-slate-600 hidden sm:inline">·</span>
          <span className="text-slate-300 hidden sm:inline">{opMeta.labelAr}</span>
        </div>
      </div>

      {/* Operation selector strip */}
      {onSelectOp && (
        <div className="px-4 py-2 border-b border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-semibold text-slate-400 mr-1">
            Visualize Operation:
          </span>
          {OP_ORDER.map((key) => {
            const active = selectedOpKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectOp(key)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-amber-300 border-amber-500/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {OP_LABELS[key].label}
              </button>
            );
          })}
        </div>
      )}

      {/* 2D CAD SVG Diagram — EVERY major part is clickable */}
      <div className="bg-[#070d19] p-2 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 920 436"
          className="w-full h-auto select-none rounded-xl border border-slate-800/80"
          role="img"
          aria-label="Interactive conceptual 2D wellbore schematic for BUCS-151H — click any component for a detailed Arabic and English engineering explanation"
        >
          <OilfieldSvgDefs prefix="m4" />
          <defs>
            <pattern id="m4CasingHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeWidth="1.2" opacity="0.55" />
            </pattern>
            <filter id="m4PartGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Atmospheric Dusk Sky, Distant Desert Ridges & Gravel Pad */}
          <OilfieldBackdrop width={920} groundY={112} height={436} prefix="m4" />

          {/* Rich Textured Geological Strata */}
          {[
            { y: 112, h: 48, fill: '#5d462e', pat: 'sand', name: 'Upper Alluvium / Sand' },
            { y: 160, h: 52, fill: '#3c434d', pat: 'shale', name: 'Reactive Shale Cap' },
            { y: 212, h: 46, fill: '#4e4b45', pat: 'limestone', name: 'Carbonate Sequence' },
            { y: 258, h: 32, fill: '#433b52', pat: 'anhydrite', name: 'Anhydrite Seal' },
            { y: 290, h: 68, fill: 'url(#m4-pay-zone)', pat: 'grainstone', name: 'Mishrif Pay Zone' },
            { y: 358, h: 78, fill: '#2c2927', pat: 'shale', name: 'Underlying Basalt / Shale' },
          ].map((band) => (
            <g key={band.name}>
              <rect x="0" y={band.y} width="920" height={band.h} fill={band.fill} />
              <rect x="0" y={band.y} width="920" height={band.h} fill={`url(#m4-${band.pat})`} />
              <line x1="0" y1={band.y} x2="920" y2={band.y} stroke="#0f172a" strokeWidth="1.2" opacity="0.65" />
            </g>
          ))}
          <line x1="260" y1="290" x2="905" y2="290" stroke="#fbbf24" strokeWidth="1" strokeDasharray="6 4" opacity="0.7" />
          <line x1="260" y1="358" x2="905" y2="358" stroke="#fbbf24" strokeWidth="1" strokeDasharray="6 4" opacity="0.7" />
          <text x="900" y="305" textAnchor="end" fill="#fef08a" fontSize="9.5" fontFamily="monospace" fontWeight="700" opacity="0.92">
            MISHRIF HORIZONTAL PAY ZONE
          </text>
          <text x="900" y="132" textAnchor="end" fill="#e2d5c4" fontSize="8.5" fontFamily="monospace" opacity="0.65">
            Shallow Sand
          </text>
          <text x="900" y="182" textAnchor="end" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace" opacity="0.65">
            Reactive Shale
          </text>
          <text x="900" y="278" textAnchor="end" fill="#d8b4fe" fontSize="8.5" fontFamily="monospace" opacity="0.68">
            Caprock Seal
          </text>

          {/* Compact Wellhead / Surface Rig Floor Label */}
          <rect x="12" y="14" width="212" height="22" rx="4" fill="#0f172a" fillOpacity="0.82" stroke="#334155" strokeWidth="0.9" />
          <text x="20" y="29" fill="#cbd5e1" fontSize="9" fontFamily="monospace" fontWeight="bold">
            RIG 70DB · BHDC-36 · BUCS-151H
          </text>

          {/* === CLICKABLE 1: K-BRACED STEEL DERRICK & CROWN BLOCK === */}
          <g
            className="cursor-pointer group"
            onClick={() => pickPart('derrick_crown')}
          >
            {isPart('derrick_crown') && (
              <rect x="116" y="14" width="88" height="100" rx="6" fill="#38bdf8" opacity="0.14" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 3" />
            )}
            <LatticeDerrick
              cx={160}
              baseY={112}
              topY={28}
              baseHalfW={26}
              topHalfW={10}
              bays={4}
              deckY={98}
              prefix="m4"
            />
          </g>

          {/* Surface BOP Cellar Stack */}
          <g transform="translate(148, 100)">
            <rect x="0" y="0" width="24" height="6" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
            <rect x="-2" y="6" width="28" height="6" rx="1" fill="#991b1b" stroke="#fecaca" strokeWidth="0.6" />
          </g>

          {/* Surface Doghouse & Mud Tank Silhouette on Right */}
          <g transform="translate(708, 68)">
            <rect x="0" y="8" width="96" height="32" rx="3" fill="url(#m4-steel-v)" stroke="#64748b" strokeWidth="1.2" />
            <rect x="6" y="19" width="84" height="18" fill="url(#m4-teal-mud)" opacity="0.88" />
            <text x="48" y="4" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">ACTIVE PITS</text>
            <rect x="108" y="2" width="76" height="38" rx="3" fill="url(#m4-steel-v)" stroke="#38bdf8" strokeWidth="1.1" />
            <rect x="116" y="10" width="28" height="14" rx="1.5" fill="#020617" stroke="#38bdf8" strokeWidth="0.8" />
            <path d="M 119 18 L 126 14 L 132 20 L 140 15" fill="none" stroke="#34d399" strokeWidth="1.2" />
            <text x="146" y="32" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace" fontWeight="700">DOGHOUSE</text>
          </g>

          {/* === CLICKABLE 2: TOP DRIVE & HOOK + LIVE RIG LOAD GAUGE === */}
          <g
            transform={`translate(124, ${18 + blockOsc})`}
            className="cursor-pointer"
            onClick={() => pickPart('top_drive_hook')}
          >
            <line x1="36" y1={10 - blockOsc} x2="36" y2="46" stroke="#e2e8f0" strokeWidth="1.6" strokeDasharray="3 2" />
            <rect
              x="26"
              y="44"
              width="20"
              height="24"
              rx="3"
              fill={opMeta.color}
              stroke={isPart('top_drive_hook') ? '#ffffff' : '#f8fafc'}
              strokeWidth={isPart('top_drive_hook') ? 2.4 : 1.1}
              filter={isPart('top_drive_hook') ? 'url(#m4PartGlow)' : undefined}
            />
            <rect x="30" y="48" width="12" height="6" rx="1" fill="#0f172a" fillOpacity="0.45" />
            <line x1="36" y1="68" x2="36" y2={82 - blockOsc} stroke="#cbd5e1" strokeWidth="3.2" />
          </g>

          {/* Live Rig Capacity Bar Panel (Clickable -> derrick_crown) */}
          <g
            transform="translate(194, 24)"
            className="cursor-pointer"
            onClick={() => pickPart('derrick_crown')}
          >
            <rect
              x="0"
              y="0"
              width="196"
              height="68"
              rx="7"
              fill="#0f172a"
              stroke={isPart('derrick_crown') ? '#38bdf8' : '#334155'}
              strokeWidth={isPart('derrick_crown') ? 1.8 : 1}
            />
            <text x="10" y="16" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
              HOOK + TOP DRIVE: {hookWeightShow} T
            </text>
            <text x="10" y="29" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
              RIG CAPACITY: {rigCapShow} T ({rigUtilPct.toFixed(1)}% used)
            </text>
            {/* Dynamic Utilization Bar */}
            <rect x="10" y="36" width="176" height="8" rx="4" fill="#1e293b" />
            <rect
              x="10"
              y="36"
              width={Math.min(176, (rigUtilPct / 100) * 176)}
              height="8"
              rx="4"
              fill={rigUtilPct >= 75 ? '#f43f5e' : rigUtilPct >= 55 ? '#f59e0b' : '#10b981'}
            />
            <text x="10" y="57" fill="#64748b" fontSize="8" fontFamily="monospace">
              CLOSURE: 932.56 m · Click to inspect Rig
            </text>
          </g>

          {/* === CLICKABLE 3: FRICTION CONTACT GLOW / WALL INTERFACE === */}
          <g
            className="cursor-pointer"
            onClick={() => pickPart('contact_wall')}
          >
            <path
              d={stringPathFull}
              fill="none"
              stroke={contactGlowColor}
              strokeWidth={ffRatio >= 1.3 ? '42' : '38'}
              strokeLinecap="round"
              opacity={contactGlowOpacity * 0.35}
            />
          </g>

          {/* === CLICKABLE 4: 8.5-INCH OPEN HOLE ENVELOPE === */}
          <g
            opacity={dim85 ? 0.35 : 1}
            className="cursor-pointer"
            onClick={() => pickPart('hole_8_5', 'sec-8-5')}
          >
            <path
              d={interval85Path}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="36"
              strokeLinecap="butt"
              opacity={isPart('hole_8_5') ? 0.32 : dim85 ? 0.12 : 0.18}
            />
            <path
              d={interval85Path}
              fill="none"
              stroke={isPart('hole_8_5') ? '#bae6fd' : '#38bdf8'}
              strokeWidth={isPart('hole_8_5') ? 3 : 2}
              strokeDasharray="6 4"
            />
          </g>

          {/* === CLICKABLE 5: 7-INCH CASING SLEEVE === */}
          <g
            opacity={dim70 ? 0.35 : 1}
            className="cursor-pointer"
            onClick={() => pickPart('casing_7_0', 'sec-7-0')}
          >
            <path d={interval70Path} fill="none" stroke="url(#m4CasingHatch)" strokeWidth="28" strokeLinecap="butt" />
            <path d={interval70Path} fill="none" stroke="#f59e0b" strokeWidth="24" opacity={isPart('casing_7_0') ? 0.28 : 0.14} />
            <path
              d={interval70Path}
              fill="none"
              stroke={isPart('casing_7_0') ? '#fef3c7' : '#f59e0b'}
              strokeWidth={isPart('casing_7_0') ? 2.8 : 1.8}
            />
          </g>

          {/* === CLICKABLE 6: 6-INCH HORIZONTAL RESERVOIR INTERVAL === */}
          <g
            opacity={dim60 ? 0.35 : 1}
            className="cursor-pointer"
            onClick={() => pickPart('hole_6_0', 'sec-6-0')}
          >
            <path
              d={interval60Path}
              fill="none"
              stroke="#10b981"
              strokeWidth="22"
              strokeLinecap="butt"
              opacity={isPart('hole_6_0') ? 0.36 : dim60 ? 0.14 : 0.22}
            />
            <path
              d={interval60Path}
              fill="none"
              stroke={isPart('hole_6_0') ? '#a7f3d0' : '#10b981'}
              strokeWidth={isPart('hole_6_0') ? 2.8 : 1.8}
              strokeDasharray="5 3"
            />
          </g>

          {/* Inner Core Wellbore Cavity */}
          <path d={stringPathFull} fill="none" stroke="#0b1120" strokeWidth="14" strokeLinecap="round" />

          {/* === CLICKABLE 7: VERTICAL SECTION HOTSPOT === */}
          <path
            d={verticalPath}
            fill="none"
            stroke={isPart('vertical_section') ? '#93c5fd' : 'transparent'}
            strokeWidth="24"
            opacity="0.32"
            className="cursor-pointer"
            onClick={() => pickPart('vertical_section')}
          />

          {/* === CLICKABLE 8: BUILD CURVE (CAPSTAN) HOTSPOT === */}
          <path
            d={buildCurvePath}
            fill="none"
            stroke={isPart('build_curve') ? '#c4b5fd' : '#a78bfa'}
            strokeWidth="26"
            opacity={isPart('build_curve') ? 0.35 : 0.08}
            className="cursor-pointer"
            onClick={() => pickPart('build_curve')}
          />

          {/* === CLICKABLE 9: DRILL STRING BODY === */}
          <g
            className="cursor-pointer"
            onClick={() => pickPart('drill_string')}
          >
            <path
              d={stringPathFull}
              fill="none"
              stroke={isPart('drill_string') ? '#e2e8f0' : '#94a3b8'}
              strokeWidth={isPart('drill_string') ? 6 : 4.5}
              strokeLinecap="round"
            />
            <path
              d={stringPathFull}
              fill="none"
              stroke={opMeta.color}
              strokeWidth="2.4"
              strokeDasharray="10 10"
              strokeDashoffset={dashOffset}
              opacity={isUpward || isDownward ? 0.95 : 0.4}
            />
          </g>

          {/* Rotational Torque Chevrons */}
          {isRotating && (
            <g opacity={rotaryPulse} pointerEvents="none">
              {[
                { x: 160, y: 175 },
                { x: 204, y: 288 },
                { x: 375, y: 322 },
                { x: 505, y: 322 },
                { x: 680, y: 322 },
              ].map((pt, i) => (
                <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="11"
                    ry="5.5"
                    fill="none"
                    stroke={ffRatio >= 1.55 ? '#fb7185' : '#34d399'}
                    strokeWidth="1.7"
                    strokeDasharray="14 6"
                    transform={`rotate(${i >= 2 ? 90 : 0})`}
                  />
                </g>
              ))}
            </g>
          )}

          {/* Moving directional pulse bead */}
          <circle
            cx={activeBeadPos.x}
            cy={activeBeadPos.y}
            r={isRotating ? 5.5 : 4.5}
            fill={opMeta.color}
            stroke="#ffffff"
            strokeWidth="1.4"
            pointerEvents="none"
          />

          {/* === CLICKABLE 10: CASING SHOE @ 4,201 m === */}
          <g
            className="cursor-pointer"
            onClick={() => pickPart('casing_shoe', 'sec-7-0')}
          >
            {isPart('casing_shoe') && (
              <circle cx="555" cy="322" r="22" fill="#fbbf24" opacity="0.22" stroke="#fde68a" strokeWidth="1.5" />
            )}
            <polygon points="552,304 552,315 563,309.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="0.9" />
            <polygon points="552,340 552,329 563,334.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="0.9" />
            <text x="556" y="362" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
              SHOE 4,201 m
            </text>
          </g>

          {/* === CLICKABLE 11: DRILL BIT @ TD === */}
          <g
            transform="translate(812, 322)"
            className="cursor-pointer"
            onClick={() => pickPart('drill_bit', 'sec-6-0')}
          >
            <circle cx="6" cy="0" r={isPart('drill_bit') ? 19 : 14} fill="#10b981" opacity={isPart('drill_bit') ? 0.32 : 0.12} />
            <polygon points="0,-8 12,-4 12,4 0,8" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
            <text x="6" y="29" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
              BIT @ TD
            </text>
          </g>

          {/* === CLICKABLE FRICTION FACTOR BOX === */}
          <g
            transform="translate(18, 198)"
            className="cursor-pointer"
            onClick={() => pickPart('contact_wall')}
          >
            <rect
              x="0"
              y="0"
              width="122"
              height="68"
              rx="7"
              fill="#0f172a"
              stroke={isPart('contact_wall') ? '#f43f5e' : contactGlowColor}
              strokeWidth={isPart('contact_wall') ? 2 : 1.2}
            />
            <text x="9" y="15" fill="#cbd5e1" fontSize="8.2" fontFamily="monospace" fontWeight="bold">
              FRICTION (μ · N)
            </text>
            <text x="9" y="31" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
              Casing: {casingFfShow.toFixed(2)}
            </text>
            <text x="9" y="45" fill={ffRatio >= 1.55 ? '#fb7185' : '#fbbf24'} fontSize="9.5" fontFamily="monospace" fontWeight="bold">
              Open: {openFfShow.toFixed(2)}
            </text>
            <text x="9" y="59" fill="#64748b" fontSize="7.6" fontFamily="monospace">
              Click to explain wall
            </text>
          </g>

          {/* Quick clickable Zone Callout Badges */}
          <g
            transform="translate(26, 286)"
            className="cursor-pointer"
            onClick={() => pickPart('build_curve')}
          >
            <rect
              x="0"
              y="0"
              width="142"
              height="40"
              rx="6"
              fill="#0f172a"
              stroke={isPart('build_curve') ? '#c4b5fd' : '#6d28d9'}
              strokeWidth={isPart('build_curve') ? 2 : 1}
            />
            <text x="10" y="16" fill="#c4b5fd" fontSize="9" fontFamily="monospace" fontWeight="bold">
              BUILD CURVE (CAPSTAN)
            </text>
            <text x="10" y="30" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              High contact · Click me
            </text>
          </g>

          {/* Section Card 8.5" */}
          <g
            transform="translate(242, 186)"
            className="cursor-pointer"
            onClick={() => pickPart('hole_8_5', 'sec-8-5')}
            opacity={dim85 ? 0.45 : 1}
          >
            <line x1="28" y1="56" x2="28" y2="108" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" />
            <rect
              x="0"
              y="0"
              width="174"
              height="56"
              rx="7"
              fill="#0f172a"
              stroke={isPart('hole_8_5') ? '#bae6fd' : '#38bdf8'}
              strokeWidth={isPart('hole_8_5') ? 2.4 : 1.1}
            />
            <text x="10" y="16" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="bold">8½" HOLE SECTION</text>
            <text x="10" y="31" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">MD: 4,203.59 m</text>
            <text x="10" y="46" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">POOH: 1,536.3 kN · Click</text>
          </g>

          {/* Section Card 7" Casing */}
          <g
            transform="translate(460, 186)"
            className="cursor-pointer"
            onClick={() => pickPart('casing_7_0', 'sec-7-0')}
            opacity={dim70 ? 0.45 : 1}
          >
            <line x1="94" y1="56" x2="94" y2="118" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 2" />
            <rect
              x="0"
              y="0"
              width="180"
              height="56"
              rx="7"
              fill="#0f172a"
              stroke={isPart('casing_7_0') ? '#fef3c7' : '#f59e0b'}
              strokeWidth={isPart('casing_7_0') ? 2.4 : 1.1}
            />
            <text x="10" y="16" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">7" CASING SECTION</text>
            <text x="10" y="31" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">Seat: 4,201 m (12 m/min)</text>
            <text x="10" y="46" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">POOH: 1,606.9 kN · Click</text>
          </g>

          {/* Section Card 6" Hole */}
          <g
            transform="translate(684, 186)"
            className="cursor-pointer"
            onClick={() => pickPart('hole_6_0', 'sec-6-0')}
            opacity={dim60 ? 0.45 : 1}
          >
            <line x1="128" y1="56" x2="128" y2="126" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 2" />
            <rect
              x="0"
              y="0"
              width="202"
              height="56"
              rx="7"
              fill="#0f172a"
              stroke={isPart('hole_6_0') ? '#a7f3d0' : '#10b981'}
              strokeWidth={isPart('hole_6_0') ? 2.4 : 1.1}
            />
            <text x="10" y="16" fill="#34d399" fontSize="10" fontFamily="monospace" fontWeight="bold">6" HORIZONTAL HOLE</text>
            <text x="10" y="31" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">TD / MD: 4,563.87 m</text>
            <text x="10" y="46" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">POOH: 1,405.5 kN · Click</text>
          </g>

          {/* Bottom conceptual legend */}
          <g transform="translate(20, 390)">
            <rect x="0" y="0" width="880" height="32" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
            <circle cx="18" cy="16" r="4.5" fill="#38bdf8" />
            <text x="28" y="19.5" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">8½" Open Hole</text>
            <rect x="128" y="11" width="12" height="10" fill="#f59e0b" opacity="0.7" />
            <text x="146" y="19.5" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">7" Casing Sleeve</text>
            <circle cx="274" cy="16" r="4.5" fill="#10b981" />
            <text x="284" y="19.5" fill="#cbd5e1" fontSize="9.2" fontFamily="monospace">6" Reservoir</text>
            <circle cx="384" cy="16" r="4.5" fill={contactGlowColor} />
            <text x="394" y="19.5" fill={contactGlowColor} fontSize="9.2" fontFamily="monospace">
              Wall Friction Glow ({ffRatio.toFixed(2)}×)
            </text>
            <text x="866" y="19.5" textAnchor="end" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
              {opMeta.motion}
            </text>
          </g>
        </svg>
      </div>

      {/* Synchronized Readout Strip (Source vs Live Manual Estimate) */}
      <div className="px-4 py-2.5 bg-slate-950/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-slate-400">
            Focused: <strong className={readoutSection.accentTextClass}>{readoutSection.shortLabel}</strong>
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-400">
            Operation: <strong className="text-white">{opMeta.label}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono-tech">
          {readoutOp ? (
            <>
              <span className="text-slate-300">
                Source WOH: <strong className="text-white">{readoutOp.wohKn.toFixed(1)} kN</strong>
              </span>
              {simReadoutOp && Math.abs(simReadoutOp.deltaWohKn) > 0.1 && (
                <span className="text-fuchsia-300">
                  → What-If: <strong>{simReadoutOp.simWohKn.toFixed(1)} kN</strong> ({simReadoutOp.deltaWohKn >= 0 ? '+' : ''}{simReadoutOp.deltaWohKn.toFixed(1)})
                </span>
              )}
              <span className="text-slate-300">
                Torque: <strong className="text-amber-300">{readoutOp.torqueNm.toFixed(1)} N.m</strong>
              </span>
              <FrictionTagBadge category="SOURCE DATA" compact />
            </>
          ) : (
            <span className="text-amber-300 italic font-sans">
              {opMeta.label}: Not provided in source for {readoutSection.shortLabel}
            </span>
          )}
        </div>
      </div>

      {/* === LIVE INTERACTIVE PART INSPECTOR (Detailed Arabic + English Step-by-Step Explanation) === */}
      <div className="border-t border-slate-800 bg-slate-950 p-4 space-y-4">
        {/* Quick Part Picker Buttons (great on mobile & desktop) */}
        <div className="flex flex-wrap items-center gap-1.5" dir="rtl">
          <span className="text-[11px] font-bold text-slate-400 ml-1">اختر جزءاً للشرح:</span>
          {WELLBORE_PART_ORDER.map((id) => {
            const p = WELLBORE_PART_GUIDES[id];
            const active = selectedPartId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedPartId(id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-white border-amber-400/80 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {p.titleAr.split('(')[0].trim()}
              </button>
            );
          })}
        </div>

        {/* Rich Detailed Explanation Card */}
        <div
          className="rounded-2xl border bg-slate-900/85 p-4 space-y-4"
          style={{ borderColor: `${selectedPart.accentHex}66` }}
          dir="rtl"
        >
          {/* Inspector Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedPart.accentHex }}
                />
                <h4 className="text-base font-extrabold text-white">{selectedPart.titleAr}</h4>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-300">
                  {selectedPart.badge}
                </span>
              </div>
              <p className="text-[11px] font-mono-tech text-slate-400" dir="ltr">
                {selectedPart.titleEn}
              </p>
            </div>
            <div className="bg-slate-950 border border-amber-500/35 rounded-xl px-3 py-2 text-[11px] max-w-md">
              <span className="font-bold text-amber-300">الحالة الآن ({opMeta.label}): </span>
              <span className="text-slate-200">{selectedPart.operationBehaviorAr[selectedOpKey]}</span>
            </div>
          </div>

          {/* 2-Column Deep Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
              <div className="font-bold text-sky-300 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                <span>شنو وظيفة هذا الجزء بالواقع؟</span>
              </div>
              <p className="text-slate-300">{selectedPart.realWorldRoleAr}</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>شنو جاي يصير فيزيائياً هنا بالضبط؟</span>
              </div>
              <p className="text-slate-300">{selectedPart.physicsHappeningAr}</p>
            </div>
          </div>

          {/* Step-by-Step Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="text-xs font-bold text-white">شرح تفصيلي خطوة بخطوة:</div>
            <ol className="space-y-2">
              {selectedPart.stepByStepAr.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                  <span
                    className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10.5px] font-bold font-mono-tech text-slate-950 mt-0.5"
                    style={{ backgroundColor: selectedPart.accentHex }}
                  >
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* What-if Effect + BUCS Context + Risk Watch */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
            <div className="bg-slate-950 border border-fuchsia-500/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-fuchsia-300">لو غيّرت المعطيات، شنو يختلف هنا؟</div>
              <p className="text-slate-300">{selectedPart.ifParamsIncreaseAr}</p>
            </div>
            <div className="bg-slate-950 border border-emerald-500/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>بيانات بئر BUCS-151H الحقيقية</span>
              </div>
              <p className="text-slate-300">{selectedPart.bucsContextAr}</p>
            </div>
            <div className="bg-slate-950 border border-rose-500/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>شنو المخاطر اللي نراقبها؟</span>
              </div>
              <p className="text-slate-300">{selectedPart.riskWatchAr}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
