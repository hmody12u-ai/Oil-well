import React from 'react';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_FORMATIONS,
  BUCS151H_SURFACE_DATUM,
} from '../../data/bucs151hWellModelData';
import {
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';
import type {
  CoupledEngineeringResults,
  SharedWellParameters,
} from '../../types/module18';

export type InspectableElementId =
  | 'xmas'
  | 'separator'
  | 'tubing'
  | 'lift'
  | 'packer'
  | 'lateral'
  | 'casings'
  | 'upper-fars'
  | 'lower-fars'
  | 'jeribe-asmari'
  | 'cretaceous'
  | 'mishrif-cap'
  | 'mishrif-mb21'
  | 'mishrif-lower'
  | 'aquifer';

interface ProductionWellXmas2DProps {
  params: SharedWellParameters;
  results: CoupledEngineeringResults;
  timeSec: number;
  selectedMonth: number;
  valveOpen: boolean;
  selectedId: InspectableElementId;
  onSelect: (id: InspectableElementId) => void;
  onToggleValve: () => void;
  reducedMotion: boolean;
}

const SVG_PREFIX = 'rpx';

export const ProductionWellXmas2D: React.FC<ProductionWellXmas2DProps> = ({
  params,
  results,
  timeSec,
  selectedMonth,
  valveOpen,
  selectedId,
  onSelect,
  onToggleValve,
  reducedMotion,
}) => {
  const activePoint =
    results.forecast[Math.min(results.forecast.length - 1, Math.max(0, selectedMonth))] ??
    results.forecast[0];

  const modelFlows = activePoint ? activePoint.qLiquidStbd > 0 : results.operatingPoint.flows;
  const isFlowing = valveOpen && modelFlows;
  const qOil = valveOpen ? (activePoint ? activePoint.qOilStbd : results.operatingPoint.qOilStbd) : 0;
  const qWater = valveOpen ? (activePoint ? activePoint.qWaterStbd : results.operatingPoint.qWaterStbd) : 0;
  const qGas = valveOpen ? (activePoint ? activePoint.qGasMmscfd : results.operatingPoint.qGasMmscfd) : 0;
  const wcPct = activePoint ? activePoint.waterCutPct : params.initialWaterCutPct;
  const pRes = activePoint ? activePoint.resPressurePsig : params.currentPressurePsig;
  const shoe20 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-20')?.bottomMdM ?? 120;
  const shoe1338 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-13-38')?.bottomMdM ?? 2177.7;
  const shoe958 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-9-58-s4')?.bottomMdM ?? 2826.3;
  const lfMb5Top = BUCS151H_FORMATIONS.find((f) => f.id === 'lf-mb5')?.topTvdRtkb ?? 2097.7;
  const whpLabel = valveOpen ? `WHP ${params.wellheadPressurePsig} psig` : 'SHUT-IN (Isolated)';

  const flowSpeed = isFlowing && !reducedMotion ? 16 + Math.min(54, (qOil + qWater) / 130) : 0;
  const oilDash = -(timeSec * flowSpeed);
  const gasDash = -(timeSec * flowSpeed * 1.35);

  // Horizontal lateral sits in Mishrif MB21; OWC line moves dynamically with standoff
  const lateralY = 434;
  const owcOffsetPx = Math.max(24, Math.min(72, results.owcStandoffM * 0.72));
  const owcY = lateralY + owcOffsetPx;
  const bottomY = 568;

  // Separator live fluid fill fractions (clamped visually)
  const totalLiq = Math.max(1, qOil + qWater);
  const waterRatio = isFlowing ? qWater / totalLiq : 0.18;
  const oilRatio = isFlowing ? qOil / totalLiq : 0.32;
  const sepBodyY = 74;
  const sepBodyH = 42;
  const liqH = isFlowing ? 26 : 12;
  const waterH = Math.max(isFlowing && qWater > 0 ? 4 : 0, Math.round(liqH * waterRatio));
  const oilH = Math.max(isFlowing && qOil > 0 ? 4 : 0, Math.round(liqH * oilRatio));
  const oilTopY = sepBodyY + sepBodyH - waterH - oilH;
  const waterTopY = sepBodyY + sepBodyH - waterH;

  const isSelected = (id: InspectableElementId) => selectedId === id;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
      {/* Compact Instrument Toolbar */}
      <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-semibold text-white whitespace-nowrap">
            Wellhead X-mas Tree, Formation Layers &amp; First Oil Cutaway
          </span>
          <span className="hidden sm:inline text-slate-500">·</span>
          <span className="hidden sm:inline text-slate-400 text-[11px] whitespace-nowrap">
            Click any layer or hardware component to inspect
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono tabular-nums text-[11px] text-slate-300 whitespace-nowrap">
            Month {selectedMonth}
          </span>
          <button
            type="button"
            onClick={onToggleValve}
            className={`px-3 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              valveOpen
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
                : 'bg-rose-500/15 border-rose-400/55 text-rose-200 hover:bg-rose-500/25'
            }`}
          >
            {valveOpen ? 'Master Valve: Open' : 'Master Valve: Shut-In'}
          </button>
        </div>
      </div>

      {/* Main Responsive SVG Stage */}
      <svg
        viewBox="0 0 920 568"
        className="w-full h-auto block cursor-crosshair"
        role="img"
        aria-label="Interactive 2D oil well production schematic with Christmas tree, test separator, cemented casings, geological formation layers, and horizontal lateral inside Mishrif MB21"
      >
        <OilfieldSvgDefs prefix={SVG_PREFIX} />

        <defs>
          <linearGradient id={`${SVG_PREFIX}-water-aq`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`${SVG_PREFIX}-xmas-red`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="40%" stopColor="#ef4444" />
            <stop offset="75%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id={`${SVG_PREFIX}-xmas-active`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0369a1" />
            <stop offset="45%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
          <marker id={`${SVG_PREFIX}-arr-amber`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
          </marker>
          <marker id={`${SVG_PREFIX}-arr-cyan`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
          </marker>
        </defs>

        {/* Atmospheric Oilfield Dusk Sky & Desert Pad */}
        <OilfieldBackdrop width={920} groundY={136} height={bottomY} prefix={SVG_PREFIX} />

        {/* === CLICKABLE GEOLOGICAL STRATA LAYERS === */}
        {/* Layer 1: Upper Fars (136 -> 196) */}
        <g onClick={() => onSelect('upper-fars')} className="cursor-pointer">
          <rect
            x="0"
            y="136"
            width="920"
            height="60"
            fill={isSelected('upper-fars') ? '#78562b' : '#4a3a26'}
            fillOpacity={isSelected('upper-fars') ? 0.78 : 0.56}
          />
          <rect x="0" y="136" width="920" height="60" fill={`url(#${SVG_PREFIX}-sand)`} />
          <line
            x1="0"
            y1="196"
            x2="920"
            y2="196"
            stroke={isSelected('upper-fars') ? '#fde68a' : '#78716c'}
            strokeOpacity={isSelected('upper-fars') ? 0.9 : 0.45}
            strokeWidth={isSelected('upper-fars') ? 1.5 : 0.9}
          />
          <text x="16" y="160" fill="#fde68a" fontSize="10" fontWeight="700" fontFamily="monospace">
            Upper Fars
          </text>
          <text x="16" y="174" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
            Clay / shale / sand · 0 – {lfMb5Top.toLocaleString()} m
          </text>
        </g>

        {/* Layer 2: Lower Fars MB5–MB1 Evaporites (196 -> 266) */}
        <g onClick={() => onSelect('lower-fars')} className="cursor-pointer">
          <rect
            x="0"
            y="196"
            width="920"
            height="70"
            fill={isSelected('lower-fars') ? '#4c3575' : '#2e2447'}
            fillOpacity={isSelected('lower-fars') ? 0.82 : 0.68}
          />
          <rect x="0" y="196" width="920" height="70" fill={`url(#${SVG_PREFIX}-anhydrite)`} />
          <line
            x1="0"
            y1="266"
            x2="920"
            y2="266"
            stroke={isSelected('lower-fars') ? '#ddd6fe' : '#a78bfa'}
            strokeOpacity={isSelected('lower-fars') ? 0.9 : 0.35}
            strokeWidth={isSelected('lower-fars') ? 1.5 : 0.9}
          />
          <text x="16" y="225" fill="#ddd6fe" fontSize="10" fontWeight="700" fontFamily="monospace">
            Lower Fars (MB5 – MB1)
          </text>
          <text x="16" y="239" fill="#c4b5fd" fontSize="8.8" fontFamily="monospace">
            Anhydrite / salt / shale · {lfMb5Top.toLocaleString()} – {shoe958.toLocaleString()} m
          </text>
        </g>

        {/* Layer 3: Jeribe & Upper Asmari (266 -> 322) */}
        <g onClick={() => onSelect('jeribe-asmari')} className="cursor-pointer">
          <rect
            x="0"
            y="266"
            width="920"
            height="56"
            fill={isSelected('jeribe-asmari') ? '#1e4b6e' : '#1b3148'}
            fillOpacity={isSelected('jeribe-asmari') ? 0.85 : 0.72}
          />
          <rect x="0" y="266" width="920" height="56" fill={`url(#${SVG_PREFIX}-limestone)`} />
          <line
            x1="0"
            y1="322"
            x2="920"
            y2="322"
            stroke={isSelected('jeribe-asmari') ? '#7dd3fc' : '#38bdf8'}
            strokeOpacity={isSelected('jeribe-asmari') ? 0.85 : 0.3}
            strokeWidth={isSelected('jeribe-asmari') ? 1.5 : 0.9}
          />
          <text x="16" y="290" fill="#bae6fd" fontSize="10" fontWeight="700" fontFamily="monospace">
            Jeribe / Upper Asmari
          </text>
          <text x="16" y="304" fill="#93c5fd" fontSize="8.8" fontFamily="monospace">
            Fractured limestone · non-commercial oil show
          </text>
        </g>

        {/* Layer 4: Cretaceous Overburden — Shiranish / Khasib (322 -> 372) */}
        <g onClick={() => onSelect('cretaceous')} className="cursor-pointer">
          <rect
            x="0"
            y="322"
            width="920"
            height="50"
            fill={isSelected('cretaceous') ? '#334155' : '#1e293b'}
            fillOpacity={isSelected('cretaceous') ? 0.9 : 0.84}
          />
          <rect x="0" y="322" width="920" height="50" fill={`url(#${SVG_PREFIX}-shale)`} />
          <line
            x1="0"
            y1="372"
            x2="920"
            y2="372"
            stroke={isSelected('cretaceous') ? '#e2e8f0' : '#64748b'}
            strokeOpacity={isSelected('cretaceous') ? 0.85 : 0.45}
            strokeWidth={isSelected('cretaceous') ? 1.5 : 0.9}
          />
          <text x="16" y="344" fill="#e2e8f0" fontSize="9.8" fontWeight="700" fontFamily="monospace">
            Shiranish / Khasib / Tanuma
          </text>
          <text x="16" y="357" fill="#94a3b8" fontSize="8.6" fontFamily="monospace">
            Caprock seal shale &amp; marly limestone
          </text>
        </g>

        {/* Layer 5: Mishrif Upper Cap (MA, MB11, MB12) (372 -> 402) */}
        <g onClick={() => onSelect('mishrif-cap')} className="cursor-pointer">
          <rect
            x="0"
            y="372"
            width="920"
            height="30"
            fill={isSelected('mishrif-cap') ? '#3f5239' : '#263329'}
            fillOpacity={0.86}
          />
          <rect x="0" y="372" width="920" height="30" fill={`url(#${SVG_PREFIX}-limestone)`} />
          <line
            x1="0"
            y1="402"
            x2="920"
            y2="402"
            stroke={isSelected('mishrif-cap') ? '#fde047' : '#d97706'}
            strokeOpacity={0.75}
            strokeWidth={isSelected('mishrif-cap') ? 1.8 : 1.1}
          />
          <text x="16" y="391" fill="#a7f3d0" fontSize="9.2" fontWeight="700" fontFamily="monospace">
            Mishrif MA / MB11 / MB12
          </text>
          <text x="742" y="391" fill="#6ee7b7" fontSize="8.4" fontFamily="monospace">
            Tight carbonate barrier
          </text>
        </g>

        {/* Layer 6: Mishrif MB21 MAIN PAY ZONE (402 -> owcY) */}
        <g onClick={() => onSelect('mishrif-mb21')} className="cursor-pointer">
          <rect
            x="0"
            y="402"
            width="920"
            height={Math.max(40, owcY - 402)}
            fill={`url(#${SVG_PREFIX}-pay-zone)`}
            fillOpacity={isSelected('mishrif-mb21') ? 0.92 : 0.72}
          />
          <rect
            x="0"
            y="402"
            width="920"
            height={Math.max(40, owcY - 402)}
            fill={`url(#${SVG_PREFIX}-grainstone)`}
          />
          <text x="16" y="422" fill="#fef3c7" fontSize="10.2" fontWeight="700" fontFamily="monospace">
            Mishrif MB21 — Main Pay
          </text>
          <text x="16" y="436" fill="#fde68a" fontSize="8.7" fontFamily="monospace">
            Top {params.mb21TopTvdM.toFixed(1)} m TVD · φ {(params.porosityFrac * 100).toFixed(1)}% · k {params.permeabilityMd} mD
          </text>
        </g>

        {/* Layer 7: Mishrif Lower & Aquifer below OWC */}
        <g onClick={() => onSelect('aquifer')} className="cursor-pointer">
          <rect x="0" y={owcY} width="920" height={bottomY - owcY} fill={`url(#${SVG_PREFIX}-water-aq)`} />
          <line x1="0" y1={owcY} x2="920" y2={owcY} stroke="#38bdf8" strokeWidth="1.9" strokeDasharray="8 5" />
          <text x="16" y={Math.min(bottomY - 26, owcY + 17)} fill="#bae6fd" fontSize="9.6" fontWeight="700" fontFamily="monospace">
            South Dome OWC ({params.owcSouthDomeTvdssM} m TVDSS) · Standoff {results.owcStandoffM.toFixed(1)} m
          </text>
          <g onClick={(e) => { e.stopPropagation(); onSelect('mishrif-lower'); }}>
            <text x="16" y={Math.min(bottomY - 10, owcY + 34)} fill="#7dd3fc" fontSize="8.6" fontFamily="monospace">
              Edge-Water Drive Zone · MB22 / MC1 / MC2 below contact
            </text>
          </g>
        </g>

        {/* Surface Elevation Tag */}
        <text x="904" y="126" textAnchor="end" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
          GL +{BUCS151H_SURFACE_DATUM.glElevationM} m · RTKB +{BUCS151H_SURFACE_DATUM.rtkbElevationM} m · TVD / MD (NTS)
        </text>

        {/* Concrete Wellhead Cellar Pad */}
        <rect x="218" y="129" width="84" height="12" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
        <line x1="226" y1="135" x2="294" y2="135" stroke="#1e293b" strokeWidth="1.2" />

        {/* === API-STYLE SURFACE CHRISTMAS TREE === */}
        <g onClick={() => onSelect('xmas')} className="cursor-pointer">
          {/* Tubing head spool / wellhead base */}
          <rect x="239" y="114" width="42" height="15" rx="2" fill={`url(#${SVG_PREFIX}-steel-h)`} stroke="#e2e8f0" strokeWidth="1" />
          {/* Vertical tree body */}
          <rect
            x="248"
            y="42"
            width="24"
            height="72"
            rx="2"
            fill={isSelected('xmas') ? `url(#${SVG_PREFIX}-xmas-active)` : `url(#${SVG_PREFIX}-xmas-red)`}
            stroke={isSelected('xmas') ? '#e0f2fe' : '#fecaca'}
            strokeWidth="1.2"
          />
          {/* Lower Master Valve + Handwheels */}
          <rect x="236" y="96" width="48" height="9" rx="1.5" fill={`url(#${SVG_PREFIX}-steel-h)`} stroke="#334155" strokeWidth="0.8" />
          <line x1="222" y1="100.5" x2="236" y2="100.5" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="218" cy="100.5" r="5" fill="none" stroke={valveOpen ? '#34d399' : '#f87171'} strokeWidth="2.2" />
          {/* Upper Master Valve */}
          <rect x="236" y="79" width="48" height="9" rx="1.5" fill={`url(#${SVG_PREFIX}-steel-h)`} stroke="#334155" strokeWidth="0.8" />
          <line x1="222" y1="83.5" x2="236" y2="83.5" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="218" cy="83.5" r="5" fill="none" stroke={valveOpen ? '#34d399' : '#f87171'} strokeWidth="2.2" />
          {/* Crown / Swab Valve + Tree Cap Gauge */}
          <rect x="242" y="47" width="36" height="8" rx="1.5" fill={`url(#${SVG_PREFIX}-steel-h)`} stroke="#334155" strokeWidth="0.8" />
          <rect x="252" y="31" width="16" height="11" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="260" cy="21" r="8" fill="#020617" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="260" y1="21" x2={valveOpen ? '264' : '266'} y2={valveOpen ? '16' : '19'} stroke={valveOpen ? '#fbbf24' : '#f87171'} strokeWidth="1.6" />
          <text x="275" y="24" fill="#fde68a" fontSize="9.2" fontWeight="700" fontFamily="monospace">
            {whpLabel}
          </text>
          <text x="210" y="65" textAnchor="end" fill="#e2e8f0" fontSize="9" fontWeight="700" fontFamily="monospace">
            X-mas Tree
          </text>
          <text x="210" y="76" textAnchor="end" fill={valveOpen ? '#6ee7b7' : '#fda4af'} fontSize="8.2" fontFamily="monospace">
            {valveOpen ? 'OPEN' : 'SHUT-IN'}
          </text>
          {/* Flow Wing Valve on right */}
          <rect x="272" y="60" width="22" height="16" rx="1.5" fill={`url(#${SVG_PREFIX}-steel-v)`} stroke="#94a3b8" strokeWidth="1" />
          <line x1="283" y1="53" x2="283" y2="60" stroke="#cbd5e1" strokeWidth="2.2" />
          <line x1="276" y1="53" x2="290" y2="53" stroke={valveOpen ? '#34d399' : '#f87171'} strokeWidth="2.5" strokeLinecap="round" />

          {/* Flowline Pipe to Choke Manifold & 3-Phase Separator */}
          <path
            d="M 294 68 L 520 68 L 520 96 L 548 96"
            fill="none"
            stroke="#475569"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 294 68 L 520 68 L 520 96 L 548 96"
            fill="none"
            stroke="#0f172a"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {isFlowing && (
            <path
              d="M 294 68 L 520 68 L 520 96 L 548 96"
              fill="none"
              stroke={wcPct > 55 ? '#38bdf8' : '#f59e0b'}
              strokeWidth="3.2"
              strokeDasharray="11 8"
              strokeDashoffset={oilDash}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Adjustable Choke Assembly */}
          <rect x="378" y="55" width="58" height="26" rx="4" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
          <text x="407" y="66" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontFamily="monospace">
            CHOKE
          </text>
          <text x="407" y="77" textAnchor="middle" fill="#fde68a" fontSize="8.8" fontWeight="700" fontFamily="monospace">
            {params.chokeSize64th}/64&quot;
          </text>
        </g>

        {/* === 3-PHASE PRODUCTION SEPARATOR (Oil / Water / Gas) === */}
        <g onClick={() => onSelect('separator')} className="cursor-pointer">
          {/* Steel skid legs */}
          <rect x="572" y="116" width="8" height="16" fill="#475569" stroke="#94a3b8" strokeWidth="0.7" />
          <rect x="708" y="116" width="8" height="16" fill="#475569" stroke="#94a3b8" strokeWidth="0.7" />
          {/* Vessel shell */}
          <rect
            x="548"
            y={sepBodyY}
            width="192"
            height={sepBodyH}
            rx="16"
            fill="#0b1120"
            stroke={isSelected('separator') ? '#38bdf8' : '#64748b'}
            strokeWidth={isSelected('separator') ? 2.2 : 1.6}
          />
          {/* Clip inner fluid layers cleanly */}
          <clipPath id={`${SVG_PREFIX}-sep-clip`}>
            <rect x="550" y={sepBodyY + 2} width="188" height={sepBodyH - 4} rx="14" />
          </clipPath>
          <g clipPath={`url(#${SVG_PREFIX}-sep-clip)`}>
            {/* Gas head space */}
            <rect x="550" y={sepBodyY + 2} width="188" height={sepBodyH - 4} fill="#eab308" fillOpacity={isFlowing ? 0.14 : 0.06} />
            {/* Oil phase band */}
            {oilH > 0 && (
              <rect x="550" y={oilTopY} width="188" height={oilH} fill="#d97706" fillOpacity="0.88" />
            )}
            {/* Water phase band */}
            {waterH > 0 && (
              <rect x="550" y={waterTopY} width="188" height={waterH} fill="#0284c7" fillOpacity="0.88" />
            )}
          </g>
          {/* Weir divider baffle */}
          <line x1="652" y1={sepBodyY + 18} x2="652" y2={sepBodyY + sepBodyH - 2} stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="644" y={sepBodyY - 6} textAnchor="middle" fill="#e2e8f0" fontSize="8.8" fontWeight="700" fontFamily="monospace">
            3-Phase Test Separator (Sim)
          </text>
          {/* Outlet lines: Gas (top), Oil (right upper), Water (right lower) */}
          <path d="M 644 74 L 644 46 L 856 46" fill="none" stroke="#eab308" strokeWidth="2.4" strokeOpacity={isFlowing ? 0.9 : 0.35} />
          {isFlowing && (
            <path d="M 644 46 L 856 46" fill="none" stroke="#fef08a" strokeWidth="1.8" strokeDasharray="7 7" strokeDashoffset={gasDash} />
          )}
          <text x="862" y="49" fill="#fef08a" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            GAS {qGas.toFixed(2)}
          </text>

          <line x1="740" y1="92" x2="856" y2="92" stroke="#f59e0b" strokeWidth="2.8" strokeOpacity={isFlowing ? 0.95 : 0.35} markerEnd={isFlowing ? `url(#${SVG_PREFIX}-arr-amber)` : undefined} />
          <text x="862" y="95" fill="#fde68a" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            OIL {qOil.toLocaleString()}
          </text>

          <line x1="740" y1="108" x2="856" y2="108" stroke="#38bdf8" strokeWidth="2.4" strokeOpacity={isFlowing ? 0.95 : 0.35} markerEnd={isFlowing ? `url(#${SVG_PREFIX}-arr-cyan)` : undefined} />
          <text x="862" y="111" fill="#7dd3fc" fontSize="8.4" fontFamily="monospace" fontWeight="700">
            H₂O {qWater.toLocaleString()}
          </text>
        </g>

        {/* === CEMENTED CASINGS & WELLBORE ENVELOPE === */}
        <g onClick={() => onSelect('casings')} className="cursor-pointer">
          {/* 20" Surface casing */}
          <rect x="224" y="136" width="72" height="36" fill={`url(#${SVG_PREFIX}-cement)`} stroke="#94a3b8" strokeWidth="0.6" />
          <rect x="232" y="136" width="56" height="36" fill="#0b1120" stroke="#cbd5e1" strokeWidth="2.2" />
          {/* 13-3/8" Intermediate casing */}
          <rect x="235" y="136" width="50" height="104" fill={`url(#${SVG_PREFIX}-cement)`} opacity="0.65" />
          <rect x="241" y="136" width="38" height="104" fill="#0b1120" stroke="#cbd5e1" strokeWidth="1.9" />
          {/* 9-5/8" Intermediate casing */}
          <rect x="244" y="136" width="32" height="162" fill="#0284c7" opacity="0.2" />
          <rect x="247" y="136" width="26" height="162" fill="#070d19" stroke="#38bdf8" strokeWidth="1.7" />
          {/* 7" Production liner curving into MB21 T1 */}
          <path
            d={`M 260 278 L 260 356 Q 260 ${lateralY} 358 ${lateralY} L 430 ${lateralY}`}
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="22"
            opacity="0.24"
          />
          <path
            d={`M 260 278 L 260 356 Q 260 ${lateralY} 358 ${lateralY} L 430 ${lateralY}`}
            fill="none"
            stroke={isSelected('casings') ? '#67e8f9' : '#2dd4bf'}
            strokeWidth="16"
          />
          <path
            d={`M 260 278 L 260 356 Q 260 ${lateralY} 358 ${lateralY} L 430 ${lateralY}`}
            fill="none"
            stroke="#070d19"
            strokeWidth="11"
          />

          {/* Right-side casing shoe callouts (sourced from BUCS151H_CASING_SECTIONS) */}
          <text x="304" y="170" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">20&quot; @ {shoe20} m</text>
          <text x="292" y="238" fill="#cbd5e1" fontSize="8.3" fontFamily="monospace">13-3/8&quot; @ {shoe1338.toLocaleString()} m</text>
          <text x="284" y="296" fill="#7dd3fc" fontSize="8.3" fontFamily="monospace">9-5/8&quot; @ {shoe958.toLocaleString()} m</text>
          <text x="284" y="348" fill="#5eead4" fontSize="8.3" fontFamily="monospace">7&quot; Liner Shoe @ {params.linerShoeMdM.toLocaleString()} m</text>
        </g>

        {/* === 6" HORIZONTAL LATERAL INSIDE MB21 === */}
        <g onClick={() => onSelect('lateral')} className="cursor-pointer">
          <rect
            x="430"
            y={lateralY - 12}
            width="420"
            height="24"
            rx="6"
            fill="#14110f"
            stroke={isSelected('lateral') ? '#38bdf8' : '#f59e0b'}
            strokeWidth="1.9"
          />
          {params.completionType === 'slotted-liner' && (
            <g stroke="#cbd5e1" strokeWidth="1.5">
              <line x1="433" y1={lateralY - 7} x2="846" y2={lateralY - 7} />
              <line x1="433" y1={lateralY + 7} x2="846" y2={lateralY + 7} />
              {Array.from({ length: 19 }).map((_, i) => (
                <line
                  key={i}
                  x1={444 + i * 21}
                  y1={lateralY - 4}
                  x2={454 + i * 21}
                  y2={lateralY - 4}
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
          {params.completionType === 'sand-screen' && (
            <g>
              {Array.from({ length: 48 }).map((_, i) => (
                <line
                  key={i}
                  x1={436 + i * 8.5}
                  y1={lateralY - 8}
                  x2={436 + i * 8.5}
                  y2={lateralY + 8}
                  stroke="#94a3b8"
                  strokeWidth="1.3"
                />
              ))}
            </g>
          )}

          {isFlowing && (
            <>
              <path
                d={`M 840 ${lateralY} L 430 ${lateralY}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="4"
                strokeDasharray="11 9"
                strokeDashoffset={oilDash}
              />
              {wcPct > 18 && (
                <path
                  d={`M 836 ${lateralY + 4} L 432 ${lateralY + 4}`}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                  strokeDasharray="7 12"
                  strokeDashoffset={oilDash * 0.9}
                />
              )}
              {[490, 585, 680, 775].map((ax) => (
                <line
                  key={ax}
                  x1={ax}
                  y1={lateralY - 27}
                  x2={ax}
                  y2={lateralY - 14}
                  stroke="#f59e0b"
                  strokeWidth="1.6"
                  markerEnd={`url(#${SVG_PREFIX}-arr-amber)`}
                />
              ))}
            </>
          )}

          <circle cx="430" cy={lateralY - 17} r="3.5" fill="#2dd4bf" />
          <text x="430" y={lateralY - 24} textAnchor="middle" fill="#5eead4" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            T1 ({params.linerShoeMdM} m)
          </text>
          <circle cx="850" cy={lateralY - 17} r="3.5" fill="#f59e0b" />
          <text x="850" y={lateralY - 24} textAnchor="end" fill="#fde68a" fontSize="8.8" fontFamily="monospace" fontWeight="700">
            T2 / TD ({params.tdMdM.toFixed(1)} m MD)
          </text>
          <text x="640" y={lateralY + 25} textAnchor="middle" fill="#fef08a" fontSize="8.8" fontFamily="monospace">
            {params.finalHoleDiameterIn}&quot; {params.completionType.toUpperCase()} · Lateral {params.lateralLengthM.toFixed(1)} m
          </text>
        </g>

        {/* === PRODUCTION TUBING + PACKER + ARTIFICIAL LIFT === */}
        <g onClick={() => onSelect('tubing')} className="cursor-pointer">
          <path
            d={`M 260 114 L 260 356 Q 260 ${lateralY} 358 ${lateralY} L 404 ${lateralY}`}
            fill="none"
            stroke={isSelected('tubing') ? '#fde047' : '#cbd5e1'}
            strokeWidth="6.5"
          />
          {isFlowing && (
            <path
              d={`M 404 ${lateralY} L 358 ${lateralY} Q 260 ${lateralY} 260 356 L 260 114`}
              fill="none"
              stroke={wcPct > 55 ? '#38bdf8' : '#f59e0b'}
              strokeWidth="3.2"
              strokeDasharray="10 9"
              strokeDashoffset={oilDash}
            />
          )}
        </g>

        <g onClick={() => onSelect('packer')} className="cursor-pointer">
          <rect
            x="393"
            y={lateralY - 10}
            width="14"
            height="20"
            rx="2"
            fill={isSelected('packer') ? '#38bdf8' : '#eab308'}
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <text x="400" y={lateralY + 25} textAnchor="middle" fill="#fde047" fontSize="8.2" fontFamily="monospace">
            Packer
          </text>
        </g>

        {params.artificialLift !== 'natural' && (
          <g onClick={() => onSelect('lift')} className="cursor-pointer">
            {params.artificialLift === 'esp' ? (
              <>
                <rect x="251" y="316" width="18" height="28" rx="3" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
                <text x="276" y="333" fill="#6ee7b7" fontSize="8.6" fontFamily="monospace" fontWeight="700">
                  ESP (+{params.espBoostPsi} psi)
                </text>
              </>
            ) : (
              <>
                <rect x="251" y="256" width="18" height="14" rx="2" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.1" />
                <line x1="210" y1="263" x2="251" y2="263" stroke="#c084fc" strokeWidth="2" strokeDasharray="4 3" />
                <text x="276" y="266" fill="#d8b4fe" fontSize="8.6" fontFamily="monospace" fontWeight="700">
                  Gas-Lift Valve
                </text>
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
