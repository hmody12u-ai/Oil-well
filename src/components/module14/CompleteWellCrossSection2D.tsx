import { useMemo, useRef, useState } from 'react';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_FORMATIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
  findFormationByTvd,
  interpolateStationByMd,
} from '../../data/bucs151hWellModelData';
import type {
  M14DepthReference,
  M14FormationLayer,
  M14LayerVisibility,
  M14SectionId,
  M14SelectedEntity,
} from '../../types/module14';
import { LithologyPatternsDefs } from './LithologyPatternsDefs';

interface CompleteWellCrossSection2DProps {
  activePhaseId: M14SectionId;
  activeBitMd: number;
  depthRef: M14DepthReference;
  layers: M14LayerVisibility;
  zoom: number;
  pan: { x: number; y: number };
  onPanChange: (next: { x: number; y: number }) => void;
  measureMode: boolean;
  timeSec: number;
  running: boolean;
  selectedId: string | null;
  onSelectEntity: (entity: M14SelectedEntity) => void;
}

// Piecewise engineering vertical scale (clearly labeled!) so shallow casings, 4-grade 9-5/8",
// evaporite MB5-MB1, build curve, and glowing Mishrif MB21 lateral are all simultaneously legible.
const TVD_ANCHORS: Array<[number, number]> = [
  [0, 148],
  [121, 204],
  [2097.7, 296],
  [2410.7, 326],
  [2651.7, 358],
  [2798.7, 384],
  [2825.7, 404],
  [2853.7, 424],
  [2905.7, 442],
  [3002.7, 458],
  [3229.7, 476],
  [3350.0, 496],
  [3405.7, 514],
  [3486.7, 536],
  [3622.7, 560],
  [3705.7, 582],
  [3759.7, 600],
  [3800.7, 618],
  [3844.7, 636],
  [3850.7, 678], // Expanded pay zone thickness so 6" lateral & grainstone lithology shine clearly
];

function tvdToY(tvd: number): number {
  if (tvd <= TVD_ANCHORS[0][0]) return TVD_ANCHORS[0][1];
  for (let i = 0; i < TVD_ANCHORS.length - 1; i++) {
    const [t0, y0] = TVD_ANCHORS[i];
    const [t1, y1] = TVD_ANCHORS[i + 1];
    if (tvd >= t0 && tvd <= t1) {
      return y0 + ((tvd - t0) / Math.max(0.0001, t1 - t0)) * (y1 - y0);
    }
  }
  return TVD_ANCHORS[TVD_ANCHORS.length - 1][1];
}

function yToTvd(y: number): number {
  if (y <= TVD_ANCHORS[0][1]) return 0;
  for (let i = 0; i < TVD_ANCHORS.length - 1; i++) {
    const [t0, y0] = TVD_ANCHORS[i];
    const [t1, y1] = TVD_ANCHORS[i + 1];
    if (y >= y0 && y <= y1) {
      return t0 + ((y - y0) / Math.max(0.0001, y1 - y0)) * (t1 - t0);
    }
  }
  return 3850.7;
}

const WELL_X0 = 258;
function vsectToX(vs: number): number {
  return WELL_X0 + (vs / 932.56) * 538;
}
function xToVsect(x: number): number {
  return Math.max(0, Math.min(1000, ((x - WELL_X0) / 538) * 932.56));
}

// Compute path string between MD start and end using exact Table 4-3 stations
function buildTrajectoryPath(mdStart: number, mdEnd: number): string {
  const pts: Array<{ x: number; y: number }> = [];
  const startSt = interpolateStationByMd(mdStart);
  pts.push({ x: vsectToX(startSt.vsect), y: tvdToY(startSt.tvd) });

  for (const st of BUCS151H_TRAJECTORY_STATIONS) {
    if (st.md > mdStart && st.md < mdEnd) {
      pts.push({ x: vsectToX(st.vsect), y: tvdToY(st.tvd) });
    }
  }

  const endSt = interpolateStationByMd(mdEnd);
  pts.push({ x: vsectToX(endSt.vsect), y: tvdToY(endSt.tvd) });

  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

function getPhaseMdRange(phaseId: M14SectionId): [number, number] {
  switch (phaseId) {
    case 'pre-spud':
      return [0, 0];
    case 'sec-26':
      return [0, 121];
    case 'sec-16':
      return [121, 2178.7];
    case 'sec-12-14':
      return [2178.7, 2826.5];
    case 'sec-8-12':
      return [2826.5, 4203.59];
    case 'sec-6':
      return [4203.59, 4563.87];
  }
}

export function CompleteWellCrossSection2D({
  activePhaseId,
  activeBitMd,
  depthRef,
  layers,
  zoom,
  pan,
  onPanChange,
  measureMode,
  timeSec,
  running,
  selectedId,
  onSelectEntity,
}: CompleteWellCrossSection2DProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; px: number; py: number }>({
    active: false,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
  });

  const [cursorPt, setCursorPt] = useState<{ x: number; y: number } | null>(null);
  const [measurePts, setMeasurePts] = useState<Array<{ x: number; y: number; tvd: number; vs: number }>>([]);

  const [phaseStartMd, phaseEndMd] = getPhaseMdRange(activePhaseId);
  const drillPathD = useMemo(() => buildTrajectoryPath(0, Math.max(20, activeBitMd)), [activeBitMd]);
  const fullTrajD = useMemo(() => buildTrajectoryPath(0, 4563.87), []);
  const bitStation = useMemo(() => interpolateStationByMd(activeBitMd), [activeBitMd]);
  const bitX = vsectToX(bitStation.vsect);
  const bitY = tvdToY(bitStation.tvd);

  const dashOffset = running ? -timeSec * 36 : 0;
  const shakerOffset = running ? Math.sin(timeSec * 28) * 1.4 : 0;

  const screenToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const rawX = ((clientX - rect.left) / rect.width) * 920;
    const rawY = ((clientY - rect.top) / rect.height) * 748;
    // Account for view transform centered at (460, 374)
    const cx = 460;
    const cy = 374;
    const x = (rawX - cx - pan.x) / zoom + cx;
    const y = (rawY - cy - pan.y) / zoom + cy;
    return { x, y };
  };

  const selectFormation = (fm: M14FormationLayer) => {
    onSelectEntity({
      id: fm.id,
      kind: 'Formation',
      title: fm.name,
      subtitle: `${fm.era}${fm.group ? ` · ${fm.group}` : ''}`,
      status: fm.status,
      fields: [
        { label: 'Predicted Top (TVD-RTKB)', value: fm.topTvdRtkb !== null ? `${fm.topTvdRtkb.toFixed(2)} m` : 'Blank in source', dataStatus: 'Predicted' },
        { label: 'Predicted Top (MD-RTKB)', value: fm.topMdRtkb !== null ? `${fm.topMdRtkb.toFixed(2)} m` : 'Blank in source', dataStatus: 'Predicted' },
        { label: 'Lithology (Source)', value: fm.lithology, dataStatus: 'Source Information' },
        { label: 'Reservoir Flag', value: fm.isMainTarget ? 'Primary Horizontal Target (T1→T2)' : fm.isReservoir ? 'Mishrif Member' : 'Non-reservoir', dataStatus: 'Predicted' },
      ],
      description: fm.notes ?? `Predicted stratigraphic unit from BUCS-151H geological prognosis. Actual measured tops: Not Available.`,
      sourceRef: 'BUCS-151H Geological Prognosis (Table 3-2)',
    });
  };

  const selectCasing = (csgId: string) => {
    const c = BUCS151H_CASING_SECTIONS.find((s) => s.id === csgId);
    if (!c) return;
    onSelectEntity({
      id: c.id,
      kind: 'Casing Section',
      title: c.sectionLabel,
      subtitle: `${c.odIn} (${c.odMm} mm OD) · ${c.weightPpf} ppf · ${c.grade} · ${c.connection}`,
      status: c.status,
      fields: [
        { label: 'Hole Diameter', value: `${c.holeSizeIn} (${c.holeSizeMm} mm)`, dataStatus: 'Planned' },
        { label: 'Depth Interval (MD)', value: `${c.topMdM.toFixed(1)} – ${c.bottomMdM.toFixed(1)} m (${c.lengthM.toFixed(1)} m)`, dataStatus: 'Planned' },
        { label: 'Inside Diameter (ID)', value: `${c.idMm} mm (${c.idIn} in)`, dataStatus: 'Source Information' },
        { label: 'Drift Diameter', value: c.driftMm ? `${c.driftMm} mm (${c.driftIn} in)` : 'Not specified', dataStatus: 'Source Information' },
        { label: 'Calc. Radial Clearance', value: `${c.radialClearanceMm} mm (${c.radialClearanceIn} in)`, dataStatus: 'Calculated' },
        { label: 'Top of Cement (TOC)', value: c.tocLabel, dataStatus: 'Planned' },
        { label: 'Collapse / Burst / Yield', value: `${c.collapseMpa} MPa / ${c.burstMpa} MPa / ${c.yieldKn} kN`, dataStatus: 'Source Information' },
        ...(c.torqueOptNm ? [{ label: 'Make-up Torque (Min/Opt/Max)', value: `${c.torqueMinNm} / ${c.torqueOptNm} / ${c.torqueMaxNm} N·m`, dataStatus: 'Source Information' as const }] : []),
      ],
      description: c.notes ?? `Planned ${c.cementMethod}. Actual field tally: Not Available.`,
      sourceRef: 'BUCS-151H Well Structure & Casing Specification (Section 5)',
    });
  };

  // Phase highlight opacity helper (entire well remains visible!)
  const isPhaseHighlighted = (pId: M14SectionId) => activePhaseId === pId || activePhaseId === 'pre-spud';

  // Formation vertical bands for SVG
  const formationBands = BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker).map((fm) => {
    const yTop = tvdToY(fm.topTvdRtkb ?? 0);
    const yBot = tvdToY(fm.baseTvdRtkb ?? 3850.7);
    return { fm, yTop, yBot, h: Math.max(4, yBot - yTop) };
  });

  // 9-5/8" casing sections in SVG
  const csg958Sections = BUCS151H_CASING_SECTIONS.filter((c) => c.parentCasingId === '9-5-8-in');

  // Cursor readout
  const cursorInfo = useMemo(() => {
    if (!cursorPt || cursorPt.y < 148 || cursorPt.y > 682) return null;
    const tvd = yToTvd(cursorPt.y);
    const vs = xToVsect(cursorPt.x);
    const fm = findFormationByTvd(tvd);
    const nearMd =
      tvd <= 3350
        ? tvd
        : 3350 + (Math.min(tvd, 3850.7) - 3350) * 1.65 + (vs > 572 ? Math.min(360, vs - 572) : 0);
    return { tvd, vs, nearMd: Math.min(4563.87, nearMd), fm };
  }, [cursorPt]);

  return (
    <div className="relative w-full bg-[#070f1d] border border-slate-700/80 rounded-xl overflow-hidden select-none">
      {/* Top engineering scale disclaimer bar */}
      <div className="px-3 py-1.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech">
        <span className="text-cyan-300 font-semibold">
          BUCS-151H COMPLETE WELLBORE CROSS-SECTION · RKB/RTKB = {BUCS151H_SURFACE_DATUM.rtkbElevationM} m · GL = {BUCS151H_SURFACE_DATUM.glElevationM} m
        </span>
        <span className="text-amber-300/90">
          {measureMode ? 'MEASURE TOOL ACTIVE — Click 2 points' : 'Compressed Vertical Engineering Scale (True Depth Labels Shown)'}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 920 748"
        className={`w-full h-auto block ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        role="img"
        aria-label="Complete BUCS-151H engineering well cross-section from surface to 4563.87 m MD"
        onPointerDown={(e) => {
          if (measureMode) {
            const pt = screenToSvg(e.clientX, e.clientY);
            if (!pt) return;
            const entry = { x: pt.x, y: pt.y, tvd: yToTvd(pt.y), vs: xToVsect(pt.x) };
            setMeasurePts((prev) => (prev.length >= 2 ? [entry] : [...prev, entry]));
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y };
        }}
        onPointerMove={(e) => {
          const pt = screenToSvg(e.clientX, e.clientY);
          if (pt) setCursorPt(pt);
          if (dragRef.current.active && !measureMode) {
            const svg = svgRef.current;
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            const dx = ((e.clientX - dragRef.current.sx) / rect.width) * 920;
            const dy = ((e.clientY - dragRef.current.sy) / rect.height) * 748;
            onPanChange({ x: dragRef.current.px + dx, y: dragRef.current.py + dy });
          }
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          setCursorPt(null);
        }}
      >
        <LithologyPatternsDefs idPrefix="well" />

        <g transform={`translate(${460 + pan.x}, ${374 + pan.y}) scale(${zoom}) translate(-460, -374)`}>
          {/* 1. Sky & Pad Surface */}
          <rect x="0" y="0" width="920" height="148" fill="url(#well-sky)" />
          {/* Desert horizon silhouette */}
          <path d="M0 148 L0 132 Q120 126 240 136 T520 130 T920 138 L920 148 Z" fill="#1e293b" fillOpacity="0.55" />
          <rect x="0" y="144" width="920" height="6" fill="#78716c" />

          {/* 2. Surface Rig 70DB (BHDC-36), Wellhead & Mud System */}
          <g>
            {/* Mud tanks right side */}
            {[462, 502, 542].map((tx) => (
              <g key={tx}>
                <rect x={tx} y="114" width="36" height="30" rx="2" fill="#1e3a5f" stroke="#64748b" strokeWidth="1" />
                <rect x={tx + 2} y="122" width="32" height="20" fill="#0369a1" fillOpacity="0.7" />
              </g>
            ))}
            {/* Shale shaker bank */}
            <g transform={`translate(${shakerOffset}, 0)`}>
              <rect x="404" y="118" width="46" height="26" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
              <line x1="408" y1="126" x2="446" y2="122" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 2" />
            </g>
            {/* Mud pumps left side */}
            <rect x="116" y="118" width="54" height="26" rx="3" fill="#0f766e" stroke="#5eead4" strokeWidth="1" />
            <rect x="128" y="108" width="22" height="10" rx="1" fill="#475569" />
            {/* Animated surface mud line */}
            <path
              d="M 170 130 L 236 130 L 236 112"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeDashoffset={dashOffset}
            />
            <path
              d="M 278 134 L 404 134"
              fill="none"
              stroke="#d97706"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeDashoffset={-dashOffset}
            />

            {/* Derrick Lattice Mast */}
            <polygon points="222,120 248,14 268,14 294,120" fill="none" stroke="#cbd5e1" strokeWidth="2.4" />
            {[36, 58, 80, 102].map((y, idx) => {
              const ins = (4 - idx) * 4.5;
              return (
                <g key={y} stroke="#94a3b8" strokeWidth="1">
                  <line x1={226 + ins} y1={y} x2={290 - ins} y2={y} />
                  <line x1={226 + ins} y1={y} x2={290 - ins} y2={y + 20} />
                  <line x1={290 - ins} y1={y} x2={226 + ins} y2={y + 20} />
                </g>
              );
            })}
            {/* Crown block */}
            <rect x="242" y="8" width="32" height="8" rx="1.5" fill="#dc2626" stroke="#0f172a" />
            {/* Top drive / traveling block */}
            <rect
              x="251"
              y={42 + (running ? Math.sin(timeSec * 1.4) * 8 : 0)}
              width="14"
              height="18"
              rx="2"
              fill="#f59e0b"
              stroke="#0f172a"
            />
            <line
              x1="258"
              y1="16"
              x2="258"
              y2={42 + (running ? Math.sin(timeSec * 1.4) * 8 : 0)}
              stroke="#e2e8f0"
              strokeWidth="1.4"
            />
            {/* Substructure & Rig Floor */}
            <rect x="208" y="118" width="100" height="8" rx="1.5" fill="#475569" stroke="#cbd5e1" strokeWidth="0.9" />
            <rect x="214" y="126" width="10" height="22" fill="#334155" />
            <rect x="292" y="126" width="10" height="22" fill="#334155" />
            {/* Wellhead & BOP stack clickable */}
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSelectEntity({
                  id: 'wellhead',
                  kind: 'Wellhead',
                  title: 'Surface Wellhead & BOP Assembly',
                  subtitle: 'Rig 70DB (BHDC-36) · Pad bs217h',
                  status: 'Source Information',
                  fields: [
                    { label: 'Ground Level (GL)', value: `${BUCS151H_SURFACE_DATUM.glElevationM} m`, dataStatus: 'Source Information' },
                    { label: 'RKB − GL Height', value: `${BUCS151H_SURFACE_DATUM.rkbToGlM} m`, dataStatus: 'Source Information' },
                    { label: 'RTKB Datum', value: `${BUCS151H_SURFACE_DATUM.rtkbElevationM} m`, dataStatus: 'Source Information' },
                    { label: 'Surface Coords (UTM 38N)', value: `X ${BUCS151H_SURFACE_DATUM.wellheadX} m · Y ${BUCS151H_SURFACE_DATUM.wellheadY} m`, dataStatus: 'Source Information' },
                  ],
                  description: 'Wellhead progresses from 21-1/4" 14 MPa surface stack to 13-5/8" 35/70 MPa BOP and 11" FF-NL tubing head (detailed in Module 13).',
                  sourceRef: 'BUCS-151H General Information & Wellhead Section',
                });
              }}
            >
              <rect x="247" y="126" width="22" height="19" rx="2" fill="#ef4444" stroke="#0f172a" strokeWidth="1" />
              <rect x="243" y="142" width="30" height="7" rx="1" fill="#06b6d4" stroke="#0f172a" strokeWidth="0.9" />
            </g>
            {/* Datum reference markers */}
            <line x1="60" y1="122" x2="210" y2="122" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth="0.9" />
            <text x="64" y="118" fontSize="8" fill="#7dd3fc" fontFamily="monospace">RKB 0.0 m (RTKB 32.7 m)</text>
            <text x="64" y="140" fontSize="8" fill="#cbd5e1" fontFamily="monospace">GL 22.0 m</text>
          </g>

          {/* 3. Geological Stratigraphy Bands (Full Width) */}
          {layers.formations &&
            formationBands.map(({ fm, yTop, yBot, h }) => {
              const isSelected = selectedId === fm.id;
              const isRes = fm.isReservoir && layers.reservoir;
              return (
                <g
                  key={fm.id}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectFormation(fm);
                  }}
                >
                  <rect
                    x="60"
                    y={yTop}
                    width="820"
                    height={h}
                    fill={layers.lithology ? `url(#well-pat-${fm.patternId})` : fm.color}
                    fillOpacity={isSelected ? 1 : fm.isMainTarget ? 0.96 : 0.88}
                    stroke={isSelected ? '#22d3ee' : fm.accentBorder}
                    strokeWidth={isSelected ? 1.8 : 0.7}
                  />
                  {/* Reservoir hydrocarbon glow overlay */}
                  {isRes && fm.isMainTarget && (
                    <rect x="60" y={yTop} width="820" height={h} fill="url(#well-res-glow)" />
                  )}
                  {/* Boundary crisp line */}
                  <line x1="60" y1={yBot} x2="880" y2={yBot} stroke="#0f172a" strokeOpacity="0.45" strokeWidth="0.7" />
                  {/* Formation labels inside right/left margin when enabled */}
                  {layers.formationLabels && h >= 13 && (
                    <text
                      x="874"
                      y={yTop + Math.min(h / 2 + 3, h - 2)}
                      fontSize={h >= 18 ? '8.5' : '7.5'}
                      fontWeight={fm.isMainTarget ? '700' : '600'}
                      fill={fm.isMainTarget ? '#fef08a' : '#f1f5f9'}
                      textAnchor="end"
                      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
                    >
                      {fm.shortName}
                    </text>
                  )}
                </g>
              );
            })}

          {/* Extra rock base below TD */}
          <rect x="60" y="678" width="820" height="44" fill="#1f160e" />
          <text x="580" y="704" fontSize="10" fontWeight="700" fill="#fbbf24" textAnchor="middle" letterSpacing="1">
            MISHRIF MB21 RESERVOIR HORIZON (GRAINSTONE · T1 → T2)
          </text>

          {/* 4. Vertical Depth Ruler (Left) */}
          {layers.depthMeasurements && (
            <g fontFamily="monospace" fontSize="8" fill="#cbd5e1">
              <rect x="0" y="144" width="60" height="578" fill="#09111f" stroke="#1e293b" />
              {[0, 121, 2097.7, 2410.7, 2651.7, 2825.7, 3002.7, 3350, 3622.7, 3759.7, 3844.7, 3850.7].map((tvd) => {
                const y = tvdToY(tvd);
                const mdDisplay =
                  tvd === 3844.7 ? '4203.6' : tvd === 3850.7 ? '4563.9' : tvd === 3759.7 ? '3834.6' : tvd === 3622.7 ? '3639.1' : tvd.toFixed(0);
                return (
                  <g key={tvd}>
                    <line x1="52" y1={y} x2="60" y2={y} stroke="#38bdf8" strokeWidth="1" />
                    <text x="49" y={y + 3} textAnchor="end" fill={tvd >= 3844 ? '#fcd34d' : '#94a3b8'}>
                      {depthRef === 'TVD' ? tvd.toFixed(0) : mdDisplay}
                    </text>
                  </g>
                );
              })}
              <text x="28" y="140" fill="#38bdf8" textAnchor="middle" fontWeight="700" fontSize="7.5">
                {depthRef} (m)
              </text>
            </g>
          )}

          {/* 5. Horizontal Displacement Ruler (Bottom) */}
          {layers.depthMeasurements && (
            <g fontFamily="monospace" fontSize="8" fill="#94a3b8">
              <rect x="60" y="722" width="820" height="24" fill="#09111f" stroke="#1e293b" />
              {[0, 200, 400, 572.8, 800, 932.6].map((vs) => {
                const x = vsectToX(vs);
                return (
                  <g key={vs}>
                    <line x1={x} y1="722" x2={x} y2="728" stroke="#38bdf8" strokeWidth="1" />
                    <text x={x} y="739" textAnchor="middle" fill={vs > 570 ? '#fde68a' : '#94a3b8'}>
                      {vs.toFixed(vs % 1 === 0 ? 0 : 1)} m
                    </text>
                  </g>
                );
              })}
              <text x="148" y="739" textAnchor="middle" fill="#64748b" fontSize="7.5">
                H-DISP (VSect)
              </text>
            </g>
          )}

          {/* 6. Complete Nested Wellbore, Cement Sheaths & Casing Architecture */}
          {/* 6a. 26" Hole + Cement + 20" Surface Casing (0 – 120 m) */}
          <g opacity={isPhaseHighlighted('sec-26') ? 1 : 0.48}>
            {layers.cement && (
              <rect x={WELL_X0 - 30} y="148" width="60" height={tvdToY(121) - 148} fill="url(#well-cement)" stroke="#475569" strokeWidth="0.6" />
            )}
            {layers.casings && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  selectCasing('csg-20');
                }}
              >
                <rect x={WELL_X0 - 23} y="148" width="46" height={tvdToY(120) - 148} fill="#0b1120" stroke="#94a3b8" strokeWidth="3.2" />
                {/* 20" Shoe */}
                <polygon points={`${WELL_X0 - 27},${tvdToY(120) - 5} ${WELL_X0 - 20},${tvdToY(120) + 1} ${WELL_X0 - 27},${tvdToY(120) + 1}`} fill="#f59e0b" />
                <polygon points={`${WELL_X0 + 27},${tvdToY(120) - 5} ${WELL_X0 + 20},${tvdToY(120) + 1} ${WELL_X0 + 27},${tvdToY(120) + 1}`} fill="#f59e0b" />
              </g>
            )}
          </g>

          {/* 6b. 16" Hole + Cement + 13-3/8" Intermediate Casing (0 – 2177.7 m) */}
          <g opacity={isPhaseHighlighted('sec-16') ? 1 : 0.55}>
            {layers.cement && (
              <rect x={WELL_X0 - 21} y="148" width="42" height={tvdToY(2178.7) - 148} fill="url(#well-cement)" stroke="#475569" strokeWidth="0.5" />
            )}
            {layers.casings && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  selectCasing('csg-13-38');
                }}
              >
                <rect x={WELL_X0 - 16} y="148" width="32" height={tvdToY(2177.7) - 148} fill="#0b1120" stroke="#cbd5e1" strokeWidth="2.8" />
                {/* 13-3/8" Shoe */}
                <polygon points={`${WELL_X0 - 19},${tvdToY(2177.7) - 5} ${WELL_X0 - 13},${tvdToY(2177.7) + 1} ${WELL_X0 - 19},${tvdToY(2177.7) + 1}`} fill="#10b981" />
                <polygon points={`${WELL_X0 + 19},${tvdToY(2177.7) - 5} ${WELL_X0 + 13},${tvdToY(2177.7) + 1} ${WELL_X0 + 19},${tvdToY(2177.7) + 1}`} fill="#10b981" />
              </g>
            )}
          </g>

          {/* 6c. 12-1/4" Hole + Two-Stage Cement + 4 DISTINCT 9-5/8" Casing Sections */}
          <g opacity={isPhaseHighlighted('sec-12-14') ? 1 : 0.58}>
            {layers.cement && (
              <rect x={WELL_X0 - 14} y="148" width="28" height={tvdToY(2826.5) - 148} fill="url(#well-cement)" />
            )}
            {layers.casings &&
              csg958Sections.map((sec) => {
                const y1 = tvdToY(sec.topMdM);
                const y2 = tvdToY(sec.bottomMdM);
                return (
                  <g
                    key={sec.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectCasing(sec.id);
                    }}
                  >
                    <rect x={WELL_X0 - 10.5} y={y1} width="21" height={Math.max(4, y2 - y1)} fill="#09101d" stroke={sec.color} strokeWidth="2.8" />
                  </g>
                );
              })}
            {/* DV Stage Collar @ 1900 m */}
            {layers.casings && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectEntity({
                    id: 'dv-collar',
                    kind: 'DV Collar',
                    title: '9-5/8" DV Stage Collar (~1900 m MD)',
                    subtitle: 'Two-Stage Cementing Transition · L-80 → VM95HC',
                    status: 'Planned',
                    fields: [
                      { label: 'Depth (MD)', value: '1900.0 m', dataStatus: 'Planned' },
                      { label: 'Above Collar', value: '47 ppf L-80 (VAM21)', dataStatus: 'Source Information' },
                      { label: 'Below Collar', value: '53.5 ppf VM95HC (VAM21)', dataStatus: 'Source Information' },
                      { label: 'Stage 1 / Stage 2 TOC', value: 'DV @ 1900 m / GL Surface', dataStatus: 'Planned' },
                    ],
                    description: 'Splits 9-5/8" cementing into two stages, dividing the 47 ppf L-80 upper string from the 53.5 ppf high-collapse lower sections.',
                    sourceRef: 'BUCS-151H Section 5 & Table 11-1',
                  });
                }}
              >
                <rect x={WELL_X0 - 15} y={tvdToY(1900) - 4} width="30" height="8" rx="1.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1" />
              </g>
            )}
            {/* 9-5/8" Shoe @ 2826.3 m */}
            <polygon points={`${WELL_X0 - 14},${tvdToY(2826.3) - 5} ${WELL_X0 - 8},${tvdToY(2826.3) + 1} ${WELL_X0 - 14},${tvdToY(2826.3) + 1}`} fill="#38bdf8" />
            <polygon points={`${WELL_X0 + 14},${tvdToY(2826.3) - 5} ${WELL_X0 + 8},${tvdToY(2826.3) + 1} ${WELL_X0 + 14},${tvdToY(2826.3) + 1}`} fill="#38bdf8" />
          </g>

          {/* 6d. 8-1/2" Directional Hole + Cement + 7" Liner (2676 → 4201 m MD) */}
          <g opacity={isPhaseHighlighted('sec-8-12') ? 1 : 0.62}>
            {layers.cement && (
              <path
                d={buildTrajectoryPath(2676, 4201)}
                fill="none"
                stroke="url(#well-cement)"
                strokeWidth="19"
                strokeLinecap="round"
              />
            )}
            {layers.casings && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  selectCasing('csg-7-liner');
                }}
              >
                <path
                  d={buildTrajectoryPath(2676, 4201)}
                  fill="none"
                  stroke="#2dd4bf"
                  strokeWidth="13"
                  strokeLinecap="butt"
                />
                <path
                  d={buildTrajectoryPath(2676, 4201)}
                  fill="none"
                  stroke="#0b1120"
                  strokeWidth="7.5"
                  strokeLinecap="butt"
                />
              </g>
            )}
            {/* 7" Liner Hanger & Packer @ 2676 m */}
            {layers.casings && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectEntity({
                    id: 'liner-hanger',
                    kind: 'Liner Hanger',
                    title: '7" Liner Hanger & Packer (~2676 m MD)',
                    subtitle: 'Overlap inside 9-5/8" casing (~150 m above shoe)',
                    status: 'Planned',
                    fields: [
                      { label: 'Hanger Depth (MD)', value: '~2676.0 m', dataStatus: 'Planned' },
                      { label: 'Liner Shoe Depth (MD)', value: '~4201.0 m', dataStatus: 'Planned' },
                      { label: 'Calculated Liner Length', value: '1525.0 m', dataStatus: 'Calculated' },
                      { label: 'Specification', value: '29 ppf · VM95 13CRSS · VAM21', dataStatus: 'Source Information' },
                    ],
                    description: 'Suspends and seals the 7" production liner inside the lower 9-5/8" VM110-13CRSSHC interval.',
                    sourceRef: 'BUCS-151H Section 5 & Table 11-1',
                  });
                }}
              >
                <rect x={WELL_X0 - 11} y={tvdToY(2676) - 5} width="22" height="10" rx="1.5" fill="#14b8a6" stroke="#0f172a" strokeWidth="1" />
              </g>
            )}
          </g>

          {/* 6e. 6" Final Horizontal Open-Hole Interval (4203.59 → 4563.87 m MD) */}
          {layers.openHole && (
            <g
              className="cursor-pointer"
              opacity={isPhaseHighlighted('sec-6') ? 1 : 0.65}
              onClick={(e) => {
                e.stopPropagation();
                onSelectEntity({
                  id: 'open-hole-6',
                  kind: 'Open Hole',
                  title: '6" Horizontal Reservoir Interval (Mishrif MB21)',
                  subtitle: 'T1 (4203.59 m MD) → T2 / TD (4563.87 m MD)',
                  status: 'Planned',
                  fields: [
                    { label: 'Hole Diameter', value: '6 in (152.4 mm)', dataStatus: 'Planned' },
                    { label: 'Measured Length (T1→T2)', value: '360.27 m (source)', dataStatus: 'Source Information' },
                    { label: 'TVD Interval', value: '3844.70 – 3850.70 m', dataStatus: 'Planned' },
                    { label: 'Completion Status', value: 'Deferred to Completion Program', dataStatus: 'Source Information' },
                  ],
                  description: 'Final reservoir horizontal open-hole interval with dashed perforated-liner conceptual reference only (Table 4-3 notes 4-1/2"Liner remark at 4560 m).',
                  sourceRef: 'BUCS-151H Sections 3, 4, 5 & 14',
                });
              }}
            >
              <path
                d={buildTrajectoryPath(4201, 4563.87)}
                fill="none"
                stroke="#0f172a"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d={buildTrajectoryPath(4203.59, 4563.87)}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="7.5"
                strokeDasharray="6 4"
                strokeLinecap="butt"
              />
            </g>
          )}

          {/* 7. Active Phase Bracket / Highlight Band */}
          {activePhaseId !== 'pre-spud' && (
            <path
              d={buildTrajectoryPath(phaseStartMd, phaseEndMd)}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="22"
              strokeOpacity="0.16"
              strokeLinecap="round"
            />
          )}

          {/* 8. Trajectory Centerline Overlay (Table 4-3) */}
          {layers.trajectory && (
            <path
              d={fullTrajD}
              fill="none"
              stroke="#f8fafc"
              strokeWidth="0.9"
              strokeDasharray="4 4"
              strokeOpacity="0.7"
            />
          )}

          {/* 9. Animated Drill String, Mud Circulation & BHA */}
          {layers.drillString && activeBitMd > 10 && (
            <g>
              <path
                d={drillPathD}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.8"
                strokeDasharray="6 6"
                strokeDashoffset={dashOffset}
              />
            </g>
          )}
          {layers.bha && activeBitMd > 10 && (
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSelectEntity({
                  id: 'active-bha',
                  kind: 'Drill String / BHA',
                  title: 'Simulated Active Bit & BHA Position',
                  subtitle: `${bitStation.phase} · ${bitStation.md.toFixed(1)} m MD`,
                  status: 'Illustrative Only',
                  fields: [
                    { label: 'Simulated MD', value: `${bitStation.md.toFixed(2)} m`, dataStatus: 'Illustrative Only' },
                    { label: 'Interpolated TVD', value: `${bitStation.tvd.toFixed(2)} m`, dataStatus: 'Calculated' },
                    { label: 'Planned Inc / Azi', value: `${bitStation.inc.toFixed(2)}° / ${bitStation.azi.toFixed(2)}°`, dataStatus: 'Planned' },
                    { label: 'Actual Field Position', value: 'Not Available', dataStatus: 'Actual Field Measurement' },
                  ],
                  description: 'Interactive educational animation indicator traveling along the planned BUCS-151H Table 4-3 trajectory.',
                  sourceRef: 'BUCS-151H Trajectory Plan (Table 4-3)',
                });
              }}
            >
              <circle cx={bitX} cy={bitY} r="7" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx={bitX} cy={bitY} r="12" fill="none" stroke="#fde047" strokeWidth="1.4" strokeOpacity={running ? 0.4 + Math.sin(timeSec * 6) * 0.35 : 0.4} />
            </g>
          )}

          {/* 10. T1 & T2 Target Markers */}
          {BUCS151H_TARGETS.map((t) => {
            const st = interpolateStationByMd(t.mdM);
            const tx = vsectToX(st.vsect);
            const ty = tvdToY(st.tvd);
            return (
              <g
                key={t.id}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectEntity({
                    id: t.id,
                    kind: 'Target',
                    title: t.label,
                    subtitle: `${BUCS151H_SURFACE_DATUM.crs}`,
                    status: 'Planned',
                    fields: [
                      { label: 'Planned MD', value: `${t.mdM.toFixed(2)} m`, dataStatus: 'Planned' },
                      { label: 'Planned TVD', value: `${t.tvdM.toFixed(2)} m`, dataStatus: 'Planned' },
                      { label: 'Easting (X)', value: `${t.xM} m`, dataStatus: 'Planned' },
                      { label: 'Northing (Y)', value: `${t.yM} m`, dataStatus: 'Planned' },
                      { label: 'Inc / Azi', value: `${t.incDeg}° / ${t.aziDeg}°`, dataStatus: 'Planned' },
                    ],
                    description: `Planned ${t.code} directional target inside Mishrif MB21 grainstone reservoir.`,
                    sourceRef: 'BUCS-151H Targets & Trajectory (Tables 3-1 & 4-1)',
                  });
                }}
              >
                <circle cx={tx} cy={ty} r="5.5" fill={t.id === 't1' ? '#f87171' : '#4ade80'} stroke="#0f172a" strokeWidth="1.5" />
                <text x={tx} y={ty - 11} fontSize="9.5" fontWeight="800" fill={t.id === 't1' ? '#fecaca' : '#bbf7d0'} textAnchor="middle">
                  {t.code}
                </text>
              </g>
            );
          })}

          {/* 11. Engineering Callout Labels (Casing Specs, DV, Liner Hanger, 6" OH) */}
          {layers.formationLabels && (
            <g fontSize="8.8" fontFamily="monospace">
              {/* 20" Casing */}
              <g>
                <line x1={WELL_X0 + 25} y1="176" x2="352" y2="176" stroke="#cbd5e1" strokeWidth="1" />
                <rect x="352" y="160" width="166" height="32" rx="4" fill="#0f172a" fillOpacity="0.92" stroke="#64748b" />
                <text x="360" y="173" fill="#fff" fontWeight="700">20&quot; Casing (94 ppf, K55, BTC)</text>
                <text x="360" y="185" fill="#fde68a">Shoe ~120 m · 26&quot; bit ~121 m</text>
              </g>

              {/* 13-3/8" Casing */}
              <g>
                <line x1={WELL_X0 + 18} y1="252" x2="352" y2="252" stroke="#cbd5e1" strokeWidth="1" />
                <rect x="352" y="236" width="176" height="32" rx="4" fill="#0f172a" fillOpacity="0.92" stroke="#10b981" />
                <text x="360" y="249" fill="#fff" fontWeight="700">13-3/8&quot; Casing (68 ppf, N-80)</text>
                <text x="360" y="261" fill="#6ee7b7">Shoe 2177.7 m · 16&quot; hole 2178.7 m</text>
              </g>

              {/* DV Collar @ 1900m */}
              <g>
                <line x1={WELL_X0 - 15} y1={tvdToY(1900)} x2="178" y2={tvdToY(1900)} stroke="#fbbf24" strokeWidth="1" />
                <rect x="70" y={tvdToY(1900) - 10} width="108" height="20" rx="3" fill="#0f172a" fillOpacity="0.92" stroke="#fbbf24" />
                <text x="124" y={tvdToY(1900) + 3} fill="#fde68a" fontSize="8" textAnchor="middle" fontWeight="700">
                  DV Collar @ 1900 m
                </text>
              </g>

              {/* 9-5/8" Multi-Grade Casing */}
              <g>
                <line x1={WELL_X0 + 13} y1="358" x2="352" y2="358" stroke="#38bdf8" strokeWidth="1" />
                <rect x="352" y="330" width="224" height="58" rx="4" fill="#0f172a" fillOpacity="0.94" stroke="#38bdf8" />
                <text x="360" y="343" fill="#fff" fontWeight="700">9-5/8&quot; Casing (VAM21 · 4 Sections)</text>
                <text x="360" y="355" fill="#7dd3fc" fontSize="7.6">0–1900: 47 ppf L-80 | 1900–2390: 53.5 VM95HC</text>
                <text x="360" y="366" fill="#fcd34d" fontSize="7.6">2390–2704: 53.5 VM110-13CRSSHC</text>
                <text x="360" y="378" fill="#bae6fd" fontSize="7.6">2704–2826.3: 53.5 VM95HC · Shoe in MB1</text>
              </g>

              {/* 7" Liner Hanger */}
              <g>
                <line x1={WELL_X0 - 12} y1={tvdToY(2676)} x2="196" y2={tvdToY(2676)} stroke="#2dd4bf" strokeWidth="1" />
                <rect x="70" y={tvdToY(2676) - 10} width="126" height="20" rx="3" fill="#0f172a" fillOpacity="0.92" stroke="#2dd4bf" />
                <text x="133" y={tvdToY(2676) + 3} fill="#99f6e4" fontSize="7.8" textAnchor="middle" fontWeight="700">
                  7&quot; Hanger @ ~2676 m
                </text>
              </g>

              {/* KOP marker */}
              <g>
                <line x1={WELL_X0 - 10} y1={tvdToY(3350)} x2="192" y2={tvdToY(3350)} stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" />
                <text x="188" y={tvdToY(3350) + 3} fill="#7dd3fc" fontSize="8" textAnchor="end" fontWeight="700">
                  KOP 3350 m (MD/TVD)
                </text>
              </g>

              {/* 7" Liner Label */}
              <g>
                <rect x="448" y="544" width="194" height="32" rx="4" fill="#0f172a" fillOpacity="0.92" stroke="#2dd4bf" />
                <text x="456" y="557" fill="#fff" fontWeight="700">7&quot; Liner (29 ppf, VM95 13CRSS)</text>
                <text x="456" y="569" fill="#99f6e4">2676–4201 m MD (1525 m length)</text>
              </g>

              {/* 6" Open Hole */}
              <g>
                <rect x="612" y="592" width="188" height="32" rx="4" fill="#0f172a" fillOpacity="0.94" stroke="#f59e0b" />
                <text x="620" y="605" fill="#fff" fontWeight="700">6&quot; Horizontal Reservoir Hole</text>
                <text x="620" y="617" fill="#fde68a">4203.59–4563.87 m MD (360.27 m)</text>
              </g>
            </g>
          )}

          {/* 12. Interactive Measurement Line */}
          {measurePts.length > 0 && (
            <g>
              {measurePts.map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r="4.5" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.5" />
              ))}
              {measurePts.length === 2 && (() => {
                const [a, b] = measurePts;
                const dTvd = Math.abs(b.tvd - a.tvd);
                const dVs = Math.abs(b.vs - a.vs);
                const dist = Math.hypot(dTvd, dVs);
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g>
                    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22d3ee" strokeWidth="2" strokeDasharray="4 3" />
                    <rect x={mx - 84} y={my - 26} width="168" height="22" rx="4" fill="#083344" stroke="#22d3ee" />
                    <text x={mx} y={my - 12} fill="#e0f2fe" fontSize="8.5" textAnchor="middle" fontFamily="monospace" fontWeight="700">
                      ΔTVD {dTvd.toFixed(0)}m · ΔH {dVs.toFixed(0)}m · {dist.toFixed(0)}m
                    </text>
                  </g>
                );
              })()}
            </g>
          )}

          {/* 13. Live Formation Depth Cursor */}
          {cursorInfo && !measureMode && (
            <g pointerEvents="none">
              <line x1="60" y1={cursorPt!.y} x2="880" y2={cursorPt!.y} stroke="#22d3ee" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1" />
              <rect x="64" y={Math.max(152, cursorPt!.y - 18)} width="206" height="16" rx="3" fill="#0f172a" fillOpacity="0.92" stroke="#22d3ee" strokeOpacity="0.6" />
              <text x="70" y={Math.max(163, cursorPt!.y - 7)} fontSize="8" fill="#67e8f9" fontFamily="monospace">
                TVD ~{cursorInfo.tvd.toFixed(0)}m · {cursorInfo.fm.shortName}
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Bottom Legend Bar */}
      <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[9.5px]">
        <div className="flex flex-wrap items-center gap-3 text-slate-300">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#64748b] inline-block" /> 20&quot; K55</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#94a3b8] inline-block" /> 13-3/8&quot; N-80</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#38bdf8] inline-block" /> 9-5/8&quot; L-80 / VM95HC</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#f59e0b] inline-block" /> 9-5/8&quot; VM110-13CRSSHC</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#2dd4bf] inline-block" /> 7&quot; Liner</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#cbd5e1] inline-block" /> Cement</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-[#d98a2b] inline-block" /> Mishrif MB21 Reservoir</span>
        </div>
        {measureMode && measurePts.length > 0 && (
          <button
            type="button"
            onClick={() => setMeasurePts([])}
            className="text-cyan-300 hover:text-white underline cursor-pointer font-mono-tech"
          >
            Clear Measure
          </button>
        )}
      </div>
    </div>
  );
}
