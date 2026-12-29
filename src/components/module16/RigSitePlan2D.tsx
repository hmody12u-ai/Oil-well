import { useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Fan,
  Hand,
  MapPin,
  RotateCcw,
  ShieldAlert,
  Wind,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SITE_ZONES, WIND_ANGLES_DEG } from '../../data/bucs151hModule16Data';
import type {
  EquipmentInspectionState,
  EquipmentInspectionStatus,
  HsePermitRecord,
  HseRiskRecord,
  HseTabId,
  SiteZoneInfo,
  TrainingAndInspectionRecord,
  WindDirection,
} from '../../types/module16';

interface RigSitePlan2DProps {
  windDirection: WindDirection;
  onChangeWind: (dir: WindDirection) => void;
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
  timeSec: number;
  h2sDrillActive?: boolean;
  onToggleH2sDrill?: () => void;
  inspections: Record<string, EquipmentInspectionState>;
  permits: HsePermitRecord[];
  risks: HseRiskRecord[];
  trainingRecords: TrainingAndInspectionRecord[];
  onInspectZone: (zoneId: string, status: EquipmentInspectionStatus, note: string) => void;
  onJumpToTab?: (tab: HseTabId) => void;
  compact?: boolean;
}

const WIND_DIRS: WindDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const SVG_W = 940;
const SVG_H = 540;

function getDownwindVector(fromDir: WindDirection): { dx: number; dy: number; degDown: number } {
  const fromDeg = WIND_ANGLES_DEG[fromDir];
  const downDeg = (fromDeg + 180) % 360;
  const rad = ((downDeg - 90) * Math.PI) / 180;
  return { dx: Math.cos(rad), dy: Math.sin(rad), degDown: downDeg };
}

function zoneCenter(z: SiteZoneInfo) {
  return { cx: z.x + z.w / 2, cy: z.y + z.h / 2 };
}

export function RigSitePlan2D({
  windDirection,
  onChangeWind,
  selectedZoneId,
  onSelectZone,
  timeSec,
  h2sDrillActive = false,
  onToggleH2sDrill,
  inspections,
  permits,
  risks,
  trainingRecords,
  onInspectZone,
  onJumpToTab,
  compact = false,
}: RigSitePlan2DProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panMode, setPanMode] = useState(false);
  const [showHazards, setShowHazards] = useState(true);
  const [showEvac, setShowEvac] = useState(true);
  const [showFans, setShowFans] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showEmergencyEq, setShowEmergencyEq] = useState(true);
  const [showPlume, setShowPlume] = useState(false);
  const [defectNote, setDefectNote] = useState('');
  const [showDefectInput, setShowDefectInput] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0, moved: false });

  const selectedZone: SiteZoneInfo = useMemo(
    () => SITE_ZONES.find((z) => z.id === selectedZoneId) ?? SITE_ZONES[0],
    [selectedZoneId]
  );

  // Per-zone live cross-module metrics
  const zoneStatusMap = useMemo(() => {
    const map: Record<
      string,
      {
        activePermits: number;
        suspendedPermits: number;
        totalPermits: number;
        openRisks: number;
        openActions: number;
        inspection: EquipmentInspectionStatus;
      }
    > = {};
    for (const z of SITE_ZONES) {
      const zp = permits.filter((p) => p.linkedZoneId === z.id);
      const zr = risks.filter((r) => r.linkedZoneId === z.id);
      const za = trainingRecords.filter((t) => t.linkedZoneId === z.id && t.status === 'Open');
      map[z.id] = {
        activePermits: zp.filter((p) => p.authorizationStatus === 'Simulated Active').length,
        suspendedPermits: zp.filter((p) => p.authorizationStatus === 'Suspended').length,
        totalPermits: zp.length,
        openRisks: zr.filter((r) => r.status === 'Open' || r.status === 'Under Review').length,
        openActions: za.length,
        inspection: inspections[z.id]?.status ?? 'Pending Verification',
      };
    }
    return map;
  }, [permits, risks, trainingRecords, inspections]);

  const defectCount = useMemo(
    () => Object.values(zoneStatusMap).filter((v) => v.inspection === 'Defect Open').length,
    [zoneStatusMap]
  );

  const activePtwZoneCount = useMemo(
    () => Object.values(zoneStatusMap).filter((v) => v.activePermits > 0).length,
    [zoneStatusMap]
  );

  const plumeInfo = useMemo(() => {
    const cx = 463;
    const cy = 237;
    const { dx, dy, degDown } = getDownwindVector(windDirection);
    const len = 360;
    const halfSpread = 112;
    const px = -dy;
    const py = dx;
    const tipX = cx + dx * len;
    const tipY = cy + dy * len;
    const d = `M ${cx} ${cy} L ${(tipX + px * halfSpread).toFixed(1)} ${(tipY + py * halfSpread).toFixed(1)} L ${(tipX - px * halfSpread).toFixed(1)} ${(tipY - py * halfSpread).toFixed(1)} Z`;

    const dotA = ((819 - cx) * dx + (102 - cy) * dy) / Math.hypot(819 - cx, 102 - cy);
    const dotB = ((72 - cx) * dx + (66 - cy) * dy) / Math.hypot(72 - cx, 66 - cy);
    const recommendedMuster: 'A' | 'B' = dotA <= dotB ? 'A' : 'B';

    return { d, degDown, recommendedMuster };
  }, [windDirection]);

  const effectivePlume = showPlume || h2sDrillActive;
  const fanAngle = (timeSec * 220) % 360;
  const dashOffset = -(timeSec * 32);
  const flowDash = -(timeSec * 42);
  const shakerJiggle = h2sDrillActive ? 0 : Math.sin(timeSec * 38) * 0.85;
  const pulseOpacity = 0.55 + 0.4 * Math.sin(timeSec * 4.5);

  const canPan = zoom > 1 || panMode;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canPan) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) dragRef.current.moved = true;
    const limitX = 280 * zoom;
    const limitY = 180 * zoom;
    setPan({
      x: Math.max(-limitX, Math.min(limitX, dragRef.current.origPanX + dx)),
      y: Math.max(-limitY, Math.min(limitY, dragRef.current.origPanY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleZoneClick = (id: string) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    onSelectZone(id);
    setShowDefectInput(false);
  };

  const handleFitView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setPanMode(false);
  };

  const handleZoomStep = (delta: number) => {
    setZoom((z) => {
      const next = Math.max(1, Math.min(2.2, Number((z + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const getStrokeInfo = (id: string, defaultColor: string, defaultWidth = 1.4) => {
    const st = zoneStatusMap[id];
    const isSel = selectedZone.id === id;
    if (isSel) return { stroke: '#38bdf8', width: 2.8, dash: undefined };
    if (st?.inspection === 'Defect Open') return { stroke: '#f43f5e', width: 2.5, dash: '5 3' };
    if (st?.suspendedPermits > 0) return { stroke: '#f59e0b', width: 2.3, dash: '6 3' };
    if (st?.activePermits > 0) return { stroke: '#22c55e', width: 2.2, dash: undefined };
    return { stroke: defaultColor, width: defaultWidth, dash: undefined };
  };

  const renderStatusBadge = (z: SiteZoneInfo) => {
    const st = zoneStatusMap[z.id];
    if (!st) return null;
    if (st.inspection === 'Defect Open') {
      return (
        <g pointerEvents="none" opacity={pulseOpacity}>
          <circle cx={z.x + z.w - 8} cy={z.y + 8} r="7.5" fill="#be123c" stroke="#fecdd3" strokeWidth="1.2" />
          <text x={z.x + z.w - 8} y={z.y + 11.5} fontSize="9.5" fill="#fff" textAnchor="middle" fontWeight="900">
            !
          </text>
        </g>
      );
    }
    if (st.suspendedPermits > 0) {
      return (
        <g pointerEvents="none">
          <rect x={z.x + z.w - 33} y={z.y + 2} width="31" height="12" rx="2.5" fill="#b45309" stroke="#fde68a" strokeWidth="0.9" />
          <text x={z.x + z.w - 17.5} y={z.y + 10.5} fontSize="6.8" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            STOP
          </text>
        </g>
      );
    }
    if (st.activePermits > 0) {
      return (
        <g pointerEvents="none">
          <rect x={z.x + z.w - 28} y={z.y + 2} width="26" height="12" rx="2.5" fill="#15803d" stroke="#bbf7d0" strokeWidth="0.9" />
          <text x={z.x + z.w - 15} y={z.y + 10.5} fontSize="6.8" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
            PTW
          </text>
        </g>
      );
    }
    if (st.inspection === 'Checked (Demo)' && z.kind !== 'emergency-eq') {
      return (
        <g pointerEvents="none">
          <circle cx={z.x + z.w - 8} cy={z.y + 8} r="5.5" fill="#065f46" stroke="#6ee7b7" strokeWidth="1" />
          <path d={`M ${z.x + z.w - 10.5} ${z.y + 8} l 1.8 1.8 l 3.2 -3.5`} fill="none" stroke="#d1fae5" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    }
    return null;
  };

  const selStats = zoneStatusMap[selectedZone.id];
  const selInsp = inspections[selectedZone.id];

  const handleLogDefect = (e: React.FormEvent) => {
    e.preventDefault();
    const note = defectNote.trim() || `Equipment defect flagged on ${selectedZone.tagId} (${selectedZone.name})`;
    onInspectZone(selectedZone.id, 'Defect Open', note);
    setDefectNote('');
    setShowDefectInput(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
      {/* Header Toolbar */}
      <div className="px-3.5 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-cyan-300 shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-white tracking-tight">
            Advanced 2D Rig Site Plan ({SITE_ZONES.length} Selectable Units)
          </span>
          <span className="text-[10px] text-amber-300 font-mono-tech">
            Illustrative · Not Surveyed Coordinates
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Wind selector */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10.5px]">
            <Wind className="w-3.5 h-3.5 text-sky-300" />
            <span className="text-slate-400 hidden sm:inline">Wind From:</span>
            <select
              value={windDirection}
              onChange={(e) => onChangeWind(e.target.value as WindDirection)}
              className="bg-transparent text-white font-mono-tech font-bold cursor-pointer outline-none"
              aria-label="Select prevailing wind direction"
            >
              {WIND_DIRS.map((dir) => (
                <option key={dir} value={dir} className="bg-slate-950 text-white">
                  {dir}
                </option>
              ))}
            </select>
          </div>

          {/* Pan & Zoom Controls */}
          <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-700 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setPanMode((p) => !p)}
              className={`px-1.5 py-1 rounded text-[10px] cursor-pointer flex items-center gap-1 ${
                panMode ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle drag-to-pan mode"
              aria-label="Toggle pan mode"
            >
              <Hand className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(-0.2)}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Zoom out site plan"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-tech text-[10px] text-slate-300 px-1 min-w-[36px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomStep(0.2)}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Zoom in site plan"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFitView}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              title="Fit full site plan"
              aria-label="Reset zoom and pan"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Layer Controls */}
      <div className="px-3.5 py-1.5 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] text-slate-300">
        <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={showHazards} onChange={(e) => setShowHazards(e.target.checked)} className="accent-amber-400" />
          <span>Hazard Arcs</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={showEvac} onChange={(e) => setShowEvac(e.target.checked)} className="accent-emerald-400" />
          <span>Evac Routes</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={showFans} onChange={(e) => setShowFans(e.target.checked)} className="accent-sky-400" />
          <span>Exhaust Fans</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={showEmergencyEq} onChange={(e) => setShowEmergencyEq(e.target.checked)} className="accent-rose-400" />
          <span>Emerg. Gear</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-cyan-400" />
          <span>Tag IDs</span>
        </label>

        <div className="ml-auto flex items-center gap-2 text-[10px] font-mono-tech">
          {activePtwZoneCount > 0 && (
            <span className="text-emerald-300">{activePtwZoneCount} Active PTW</span>
          )}
          {defectCount > 0 && (
            <span className="text-rose-400 font-bold">{defectCount} Defect Open</span>
          )}
          <button
            type="button"
            onClick={() => {
              if (onToggleH2sDrill) onToggleH2sDrill();
              else setShowPlume((p) => !p);
            }}
            className={`px-2.5 py-1 rounded-md border text-[10px] font-semibold font-sans cursor-pointer transition whitespace-nowrap ${
              effectivePlume
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {effectivePlume ? 'Hide Drill Plume' : 'Simulate Wind Plume'}
          </button>
        </div>
      </div>

      {/* Main Zoom/Pan SVG Viewport */}
      <div
        className={`bg-[#1a1815] overflow-hidden relative select-none ${
          canPan ? 'cursor-grab active:cursor-grabbing touch-none' : 'cursor-default'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: dragRef.current.active ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Interactive top-view 2D engineering rig site plan for BUCS-151H with 22 selectable equipment units"
          >
            <defs>
              <linearGradient id="hse-desert-v2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6c5942" />
                <stop offset="55%" stopColor="#584835" />
                <stop offset="100%" stopColor="#463829" />
              </linearGradient>
              <pattern id="hse-gravel-v2" width="18" height="18" patternUnits="userSpaceOnUse">
                <rect width="18" height="18" fill="#32363d" />
                <circle cx="4" cy="5" r="0.8" fill="#4b515c" />
                <circle cx="12" cy="10" r="0.9" fill="#25282e" />
                <circle cx="8" cy="15" r="0.7" fill="#464c56" />
              </pattern>
              <pattern id="hse-hazard-stripe-v2" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="10" height="10" fill="rgba(245, 158, 11, 0.08)" />
                <rect width="4" height="10" fill="rgba(245, 158, 11, 0.25)" />
              </pattern>
              <radialGradient id="hse-plume-grad-v2" cx="0%" cy="50%" r="100%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.46" />
                <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
              </radialGradient>
              <linearGradient id="hse-steel-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="hse-tank-blue" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#075985" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0c4a6e" />
              </linearGradient>
              <linearGradient id="hse-fuel-amber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>

            {/* Desert Terrain Background */}
            <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#hse-desert-v2)" />
            <path d="M0 78 Q180 38 410 66 T820 46 L940 72 L940 0 L0 0 Z" fill="#3f3325" fillOpacity="0.45" />
            <path d="M0 478 Q280 512 560 486 T940 496 L940 540 L0 540 Z" fill="#33281d" fillOpacity="0.55" />

            {/* Compacted Rig Pad & Perimeter Fence */}
            <rect x="78" y="54" width="664" height="430" rx="8" fill="url(#hse-gravel-v2)" stroke="#94a3b8" strokeWidth="2.8" />
            <rect x="85" y="61" width="650" height="416" rx="5" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="10 6" />
            {/* Pad corner fence posts */}
            {[
              [78, 54],
              [742, 54],
              [78, 484],
              [742, 484],
            ].map(([fx, fy], idx) => (
              <rect key={idx} x={fx - 4} y={fy - 4} width="8" height="8" rx="1" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
            ))}

            {/* Hazard Classification Boundary Arcs */}
            {showHazards && (
              <g pointerEvents="none">
                {SITE_ZONES.filter((z) => z.hazardRadius).map((z) => {
                  const { cx, cy } = zoneCenter(z);
                  const isFuel = z.kind === 'fuel';
                  return (
                    <g key={`haz-${z.id}`}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={z.hazardRadius}
                        fill={isFuel ? 'rgba(249, 115, 22, 0.08)' : 'rgba(245, 158, 11, 0.07)'}
                        stroke={isFuel ? '#fb923c' : '#f59e0b'}
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                        strokeDasharray="6 4"
                      />
                      <text
                        x={cx}
                        y={cy - (z.hazardRadius ?? 60) + 11}
                        fontSize="6.5"
                        fill={isFuel ? '#fdba74' : '#fde68a'}
                        fontFamily="monospace"
                        textAnchor="middle"
                        fontWeight="700"
                      >
                        {isFuel ? 'FLAM ZONE' : 'HAZARD BOUNDARY'}
                      </text>
                    </g>
                  );
                })}
                {/* Substructure floor hazard stripe */}
                <rect x="374" y="160" width="178" height="218" rx="6" fill="url(#hse-hazard-stripe-v2)" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.6" />
              </g>
            )}

            {/* Downwind H2S Educational Dispersion Plume Cone */}
            {effectivePlume && (
              <g pointerEvents="none">
                <path
                  d={plumeInfo.d}
                  fill="url(#hse-plume-grad-v2)"
                  stroke="#ef4444"
                  strokeOpacity="0.72"
                  strokeWidth="1.5"
                  strokeDasharray="7 5"
                  strokeDashoffset={dashOffset}
                />
                <text x="463" y="152" fontSize="8.2" fill="#fecaca" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                  SIMULATED DRIFT ({plumeInfo.degDown}°) — EDU ONLY
                </text>
              </g>
            )}

            {/* Interconnecting Mud Piping & Power Cable Trench */}
            <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Suction & discharge mud header: mud-tanks -> mud-pumps -> rig */}
              <path d="M 238 228 L 264 228" stroke="#0369a1" strokeWidth="8" />
              <path d="M 238 228 L 264 228" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 5" strokeDashoffset={flowDash} />
              <path d="M 360 232 L 382 232" stroke="#0369a1" strokeWidth="8" />
              <path d="M 360 232 L 382 232" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 5" strokeDashoffset={flowDash} />
              {/* Return flowline: rig -> shale-shaker -> cuttings-pit */}
              <path d="M 382 288 L 250 288 L 250 326 L 238 326" stroke="#475569" strokeWidth="7" />
              <path d="M 382 288 L 250 288 L 250 326 L 238 326" stroke="#a3e635" strokeWidth="2" strokeDasharray="5 6" strokeDashoffset={flowDash} />
              {/* Shaker overflow to cuttings pit */}
              <path d="M 165 380 L 165 396" stroke="#78716c" strokeWidth="8" />
              {/* Diesel supply line: fuel-storage -> generators */}
              <path d="M 590 426 L 546 426" stroke="#78350f" strokeWidth="5" />
              <path d="M 590 426 L 546 426" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 4" strokeDashoffset={flowDash} />
              {/* Armored power cable tray: generators -> rig/pumps */}
              <path d="M 378 392 L 378 345 L 312 345 L 312 284" stroke="#1e293b" strokeWidth="4" strokeDasharray="4 2" />
              {/* Hydraulic V-door ramp connecting pipe-rack & rig floor */}
              <rect x="444" y="138" width="38" height="32" fill="#334155" stroke="#64748b" strokeWidth="1" />
              <line x1="454" y1="138" x2="454" y2="170" stroke="#94a3b8" strokeWidth="1.2" />
              <line x1="472" y1="138" x2="472" y2="170" stroke="#94a3b8" strokeWidth="1.2" />
            </g>

            {/* Animated Evacuation Routes */}
            {showEvac && (
              <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path
                  d={
                    plumeInfo.recommendedMuster === 'A'
                      ? 'M 250 370 L 250 150 L 726 150 L 752 104'
                      : 'M 250 370 L 250 100 L 128 70'
                  }
                  stroke="#22c55e"
                  strokeWidth="3.2"
                  strokeDasharray="9 7"
                  strokeDashoffset={dashOffset}
                />
                <path
                  d="M 578 364 L 726 364 L 726 150"
                  stroke="#ef4444"
                  strokeWidth="2.1"
                  strokeDasharray="7 6"
                  strokeDashoffset={dashOffset}
                />
                <path
                  d="M 274 470 L 570 470 L 570 458"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeDasharray="7 6"
                  strokeDashoffset={dashOffset}
                />
              </g>
            )}

            {/* === 1. ACCESS ROAD & OHL CROSSING === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'access-road')!;
              const st = getStrokeInfo(z.id, '#64748b', 1.6);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="3" fill="#23272f" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  <line x1={z.x + z.w / 2} y1={z.y + 12} x2={z.x + z.w / 2} y2={z.y + z.h - 10} stroke="#eab308" strokeWidth="2.5" strokeDasharray="16 14" />
                  {/* Overhead power line corridor */}
                  <line x1={z.x - 16} y1={246} x2={z.x + z.w + 26} y2={246} stroke="#facc15" strokeWidth="1.6" strokeDasharray="5 4" />
                  <line x1={z.x - 16} y1={254} x2={z.x + z.w + 26} y2={254} stroke="#facc15" strokeWidth="1.1" strokeDasharray="5 4" />
                  <text x={z.x + z.w / 2} y={240} fontSize="7.2" fill="#fde047" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    OHL WARNING
                  </text>
                  {/* Service Truck */}
                  <rect x={z.x + 22} y={322} width="26" height="48" rx="4" fill="#d97706" stroke="#0f172a" strokeWidth="1.4" />
                  <rect x={z.x + 25} y={328} width="20" height="10" rx="1.5" fill="#bae6fd" />
                  <rect x={z.x + 24} y={342} width="22" height="22" rx="1" fill="#f59e0b" />
                  {/* Ambulance Standby Bay */}
                  <rect x={z.x + 80} y={388} width="28" height="52" rx="4" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.3" />
                  <rect x={z.x + 83} y={393} width="22" height="9" rx="1.5" fill="#7dd3fc" />
                  <path d={`M ${z.x + 94} 414 v 12 M ${z.x + 88} 420 h 12`} stroke="#dc2626" strokeWidth="3" />
                  <text x={z.x + z.w / 2} y={482} fontSize="8.8" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    ACCESS ROAD
                  </text>
                  {showLabels && (
                    <text x={z.x + z.w / 2} y={495} fontSize="6.8" fill="#94a3b8" fontFamily="monospace" textAnchor="middle">
                      {z.tagId}
                    </text>
                  )}
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 2. PIPE RACK & LIFTING CORRIDOR === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'pipe-rack')!;
              const st = getStrokeInfo(z.id, '#64748b', 1.3);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#273244" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <g key={i}>
                      <line x1={z.x + 14} y1={z.y + 11 + i * 9} x2={z.x + z.w - 14} y2={z.y + 11 + i * 9} stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
                      <line x1={z.x + 14} y1={z.y + 10 + i * 9} x2={z.x + z.w - 14} y2={z.y + 10 + i * 9} stroke="#cbd5e1" strokeWidth="1" />
                    </g>
                  ))}
                  {/* Crane boom pivot dot */}
                  <circle cx={z.x + z.w - 28} cy={z.y + z.h - 14} r="5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="7.6" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    PIPE RACK / LIFTING {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 3. ACTIVE MUD TANKS & MIXING === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'mud-tanks')!;
              const st = getStrokeInfo(z.id, '#60a5fa', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#0f2540" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {[0, 1, 2, 3].map((idx) => {
                    const ty = z.y + 10 + idx * 30;
                    return (
                      <g key={idx}>
                        <rect x={z.x + 10} y={ty} width={z.w - 38} height="22" rx="3" fill="url(#hse-tank-blue)" stroke="#93c5fd" strokeWidth="0.9" />
                        <g transform={`translate(${z.x + 40}, ${ty + 11}) rotate(${fanAngle * 0.45})`}>
                          <line x1="-5" y1="0" x2="5" y2="0" stroke="#bae6fd" strokeWidth="1.6" />
                          <line x1="0" y1="-5" x2="0" y2="5" stroke="#bae6fd" strokeWidth="1.6" />
                        </g>
                        <g transform={`translate(${z.x + 84}, ${ty + 11}) rotate(${-fanAngle * 0.45})`}>
                          <line x1="-5" y1="0" x2="5" y2="0" stroke="#bae6fd" strokeWidth="1.6" />
                          <line x1="0" y1="-5" x2="0" y2="5" stroke="#bae6fd" strokeWidth="1.6" />
                        </g>
                      </g>
                    );
                  })}
                  {/* Mixing hopper & Trip tank */}
                  <rect x={z.x + z.w - 24} y={z.y + 10} width="16" height="52" rx="2" fill="#0e7490" stroke="#67e8f9" strokeWidth="0.9" />
                  <circle cx={z.x + z.w - 16} cy={z.y + 92} r="9" fill="#1e3a5f" stroke="#7dd3fc" strokeWidth="1" />
                  <text x={z.x + z.w / 2} y={z.y + z.h - 7} fontSize="7.4" fill="#bae6fd" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    MUD TANKS {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 4. TRIPLEX MUD PUMPS === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'mud-pumps')!;
              const st = getStrokeInfo(z.id, '#38bdf8', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="url(#hse-steel-grad)" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {[0, 1].map((idx) => (
                    <g key={idx}>
                      <rect x={z.x + 10} y={z.y + 12 + idx * 32} width="76" height="24" rx="3" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1" />
                      {[0, 1, 2].map((cyl) => (
                        <circle key={cyl} cx={z.x + 24 + cyl * 22} cy={z.y + 24 + idx * 32} r="4.5" fill="#0f172a" stroke="#e0f2fe" strokeWidth="1" />
                      ))}
                    </g>
                  ))}
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="6.9" fill="#e0f2fe" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    MUD PUMPS
                  </text>
                  {showLabels && (
                    <text x={z.x + z.w / 2} y={z.y + 9} fontSize="5.8" fill="#7dd3fc" fontFamily="monospace" textAnchor="middle">
                      {z.tagId}
                    </text>
                  )}
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 5. SHALE SHAKERS, DEGASSER & GAS TRAP === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'shale-shaker')!;
              const st = getStrokeInfo(z.id, '#94a3b8', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#1e293b" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {[0, 1, 2].map((idx) => (
                    <g key={idx} transform={`translate(${idx % 2 === 0 ? shakerJiggle : -shakerJiggle}, 0)`}>
                      <rect x={z.x + 12} y={z.y + 10 + idx * 22} width="72" height="16" rx="2" fill="#334155" stroke="#38bdf8" strokeWidth="1" />
                      <line x1={z.x + 18} y1={z.y + 15 + idx * 22} x2={z.x + 78} y2={z.y + 15 + idx * 22} stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="3 2" />
                      <line x1={z.x + 18} y1={z.y + 21 + idx * 22} x2={z.x + 78} y2={z.y + 21 + idx * 22} stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="3 2" />
                    </g>
                  ))}
                  {/* Vacuum degasser cylinder */}
                  <circle cx={z.x + 114} cy={z.y + 28} r="14" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.2" />
                  <text x={z.x + 114} y={z.y + 30.5} fontSize="5.8" fill="#ccfbf1" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    DEG
                  </text>
                  <rect x={z.x + 98} y={z.y + 50} width="32" height="18" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.9" />
                  <text x={z.x + 114} y={z.y + 62} fontSize="5.5" fill="#f8fafc" fontFamily="monospace" textAnchor="middle">
                    GAS TRAP
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="7.2" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    SHALE SHAKERS {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 6. CUTTINGS CONTAINMENT PIT === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'cuttings-pit')!;
              const st = getStrokeInfo(z.id, '#a8a29e', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#44403c" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  <rect x={z.x + 10} y={z.y + 9} width={z.w - 20} height="34" rx="2" fill="#292524" stroke="#78716c" strokeWidth="1" />
                  <path d={`M ${z.x + 14} ${z.y + 39} Q ${z.x + 48} ${z.y + 18} ${z.x + 84} ${z.y + 34} T ${z.x + 132} ${z.y + 24} L ${z.x + 132} ${z.y + 42} L ${z.x + 14} ${z.y + 42} Z`} fill="#57534e" />
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="7.1" fill="#e7e5e4" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    CUTTINGS PIT {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 7. RIG 70DB FLOOR & LATTICE DERRICK === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'rig-center')!;
              const st = getStrokeInfo(z.id, '#e2e8f0', 1.9);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="5" fill="#1e293b" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  <rect x={z.x + 14} y={z.y + 14} width={z.w - 28} height={z.h - 32} rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
                  {/* Draw-works housing at back */}
                  <rect x={z.x + 28} y={z.y + 92} width="106" height="18" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                  {/* Top-down lattice derrick mast */}
                  <polygon points="410,188 516,188 516,258 410,258" fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
                  <line x1="410" y1="188" x2="516" y2="258" stroke="#94a3b8" strokeWidth="1.5" />
                  <line x1="516" y1="188" x2="410" y2="258" stroke="#94a3b8" strokeWidth="1.5" />
                  <line x1="463" y1="188" x2="463" y2="258" stroke="#475569" strokeWidth="1" />
                  <line x1="410" y1="223" x2="516" y2="223" stroke="#475569" strokeWidth="1" />
                  {/* Crown block & Well center rotary table */}
                  <rect x="444" y="205" width="38" height="36" rx="4" fill="#dc2626" stroke="#f8fafc" strokeWidth="1.6" />
                  <circle cx="463" cy="223" r="9.5" fill="#0f172a" stroke="#fde047" strokeWidth="2" />
                  <circle cx="463" cy="223" r="3" fill="#38bdf8" />
                  {/* Mini Windsock on derrick corner */}
                  <g transform={`translate(${z.x + z.w - 16}, ${z.y + 22}) rotate(${plumeInfo.degDown})`}>
                    <line x1="0" y1="0" x2="0" y2="-16" stroke="#f8fafc" strokeWidth="1.2" />
                    <polygon points="-2.5,-4 2.5,-4 1.3,-15 -1.3,-15" fill="#ef4444" stroke="#f8fafc" strokeWidth="0.6" />
                  </g>
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="7.8" fill="#f8fafc" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    RIG 70DB / FLOOR {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 8. BOP STACK, CELLAR & CHOKE MANIFOLD === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'bop-cellar')!;
              const st = getStrokeInfo(z.id, '#f87171', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#3b0712" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {/* BOP stack & HCR rams */}
                  <circle cx={z.x + 63} cy={z.y + 20} r="11" fill="#dc2626" stroke="#fecaca" strokeWidth="1.5" />
                  <circle cx={z.x + 63} cy={z.y + 20} r="4" fill="#0f172a" />
                  {/* Accumulator bottles */}
                  {[0, 1, 2, 3].map((b) => (
                    <rect key={b} x={z.x + 12 + b * 8} y={z.y + 10} width="5" height="20" rx="2" fill="#22c55e" stroke="#0f172a" strokeWidth="0.6" />
                  ))}
                  {/* Choke manifold lines */}
                  <rect x={z.x + 84} y={z.y + 10} width="32" height="20" rx="2" fill="#475569" stroke="#e2e8f0" strokeWidth="0.8" />
                  <line x1={z.x + 88} y1={z.y + 16} x2={z.x + 112} y2={z.y + 16} stroke="#f59e0b" strokeWidth="1.4" />
                  <line x1={z.x + 88} y1={z.y + 24} x2={z.x + 112} y2={z.y + 24} stroke="#f59e0b" strokeWidth="1.4" />
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="6.9" fill="#fecaca" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    BOP / CHOKE {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 9. DIESEL GENERATORS & SCR/VFD === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'generators')!;
              const st = getStrokeInfo(z.id, '#f59e0b', 1.4);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#3a1d06" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <rect x={z.x + 12 + i * 58} y={z.y + 10} width="48" height="36" rx="2.5" fill="#d97706" stroke="#0f172a" strokeWidth="1.2" />
                      <line x1={z.x + 18 + i * 58} y1={z.y + 18} x2={z.x + 54 + i * 58} y2={z.y + 18} stroke="#451a03" strokeWidth="1.2" />
                      <line x1={z.x + 18 + i * 58} y1={z.y + 26} x2={z.x + 54 + i * 58} y2={z.y + 26} stroke="#451a03" strokeWidth="1.2" />
                      <circle cx={z.x + 48 + i * 58} cy={z.y + 38} r="3.5" fill="#1c1917" stroke="#fef3c7" strokeWidth="0.6" />
                    </g>
                  ))}
                  {/* SCR/VFD House */}
                  <rect x={z.x + 186} y={z.y + 10} width="50" height="36" rx="2.5" fill="#1e293b" stroke="#fbbf24" strokeWidth="1" />
                  <text x={z.x + 211} y={z.y + 31} fontSize="6.5" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    SCR/VFD
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="7.4" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    GENERATORS &amp; SWITCHGEAR {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 10. SITE OFFICES & HSE CABIN === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'site-cabins')!;
              const st = getStrokeInfo(z.id, '#93c5fd', 1.3);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#1e3a5f" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  <rect x={z.x + 10} y={z.y + 10} width={z.w - 20} height="22" rx="2" fill="#334155" stroke="#cbd5e1" strokeWidth="0.8" />
                  <rect x={z.x + 10} y={z.y + 38} width={z.w - 20} height="22" rx="2" fill="#334155" stroke="#cbd5e1" strokeWidth="0.8" />
                  <text x={z.x + z.w / 2} y={z.y + 24} fontSize="6.3" fill="#e0f2fe" fontFamily="monospace" textAnchor="middle">
                    PTW / HSE DESK
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + 52} fontSize="6.3" fill="#bae6fd" fontFamily="monospace" textAnchor="middle">
                    SITE OFFICE
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="6.9" fill="#e0f2fe" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    HSE CABIN {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 11. CHEMICAL & BARITE RESERVE STORE (SEPARATED) === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'chemical-store')!;
              const st = getStrokeInfo(z.id, '#a5b4fc', 1.3);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#2e2a70" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {/* Chemical Drums */}
                  {[0, 1].map((row) =>
                    [0, 1, 2].map((col) => (
                      <circle key={`${row}-${col}`} cx={z.x + 24 + col * 24} cy={z.y + 22 + row * 24} r="8" fill="#4f46e5" stroke="#c7d2fe" strokeWidth="0.9" />
                    ))
                  )}
                  {/* Barite reserve pallets */}
                  <rect x={z.x + 88} y={z.y + 12} width="32" height="22" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="0.8" />
                  <rect x={z.x + 88} y={z.y + 38} width="32" height="22" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
                  <text x={z.x + 104} y={z.y + 26} fontSize="5.4" fill="#0f172a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    BARITE
                  </text>
                  <text x={z.x + 104} y={z.y + 52} fontSize="5.4" fill="#0f172a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    SACKS
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="6.8" fill="#e0e7ff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    CHEM &amp; BARITE {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 12. BUNDED DIESEL FUEL STORAGE FARM (SEPARATED!) === */}
            {(() => {
              const z = SITE_ZONES.find((s) => s.id === 'fuel-storage')!;
              const st = getStrokeInfo(z.id, '#fb923c', 1.5);
              return (
                <g onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="4" fill="#431407" stroke={st.stroke} strokeWidth={st.width} strokeDasharray={st.dash} />
                  {/* Concrete secondary containment bund */}
                  <rect x={z.x + 8} y={z.y + 8} width={z.w - 16} height="58" rx="3" fill="#292524" stroke="#f97316" strokeWidth="1" strokeDasharray="4 2" />
                  {/* Two horizontal diesel tanks */}
                  {[0, 1].map((t) => (
                    <g key={t}>
                      <rect x={z.x + 16} y={z.y + 15 + t * 25} width={z.w - 32} height="18" rx="6" fill="url(#hse-fuel-amber)" stroke="#fef3c7" strokeWidth="0.9" />
                      <line x1={z.x + 32} y1={z.y + 24 + t * 25} x2={z.x + z.w - 32} y2={z.y + 24 + t * 25} stroke="#78350f" strokeWidth="1" />
                    </g>
                  ))}
                  <text x={z.x + z.w / 2} y={z.y + z.h - 6} fontSize="6.9" fill="#fed7aa" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    FUEL FARM {showLabels ? `· ${z.tagId}` : ''}
                  </text>
                  {renderStatusBadge(z)}
                </g>
              );
            })()}

            {/* === 13 & 14. MUSTER POINTS A & B === */}
            {(['muster-primary', 'muster-alternate'] as const).map((mid) => {
              const z = SITE_ZONES.find((s) => s.id === mid)!;
              const isPref = (mid === 'muster-primary' && plumeInfo.recommendedMuster === 'A') || (mid === 'muster-alternate' && plumeInfo.recommendedMuster === 'B');
              const isSel = selectedZone.id === z.id;
              return (
                <g key={mid} onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="6"
                    fill={isPref ? 'rgba(22, 163, 74, 0.36)' : 'rgba(51, 65, 85, 0.62)'}
                    stroke={isSel ? '#38bdf8' : isPref ? '#4ade80' : '#94a3b8'}
                    strokeWidth={isSel ? 2.8 : isPref ? 2.4 : 1.4}
                    strokeDasharray="6 4"
                  />
                  <text x={z.x + z.w / 2} y={z.y + 25} fontSize={mid === 'muster-primary' ? '9.2' : '8.1'} fill={isPref ? '#dcfce7' : '#cbd5e1'} fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    {mid === 'muster-primary' ? 'MUSTER POINT A' : 'MUSTER PT B'}
                  </text>
                  <text x={z.x + z.w / 2} y={z.y + 42} fontSize="7.1" fill={isPref ? '#86efac' : '#f59e0b'} fontFamily="monospace" textAnchor="middle" fontWeight="700">
                    {isPref ? 'UPWIND (PREFERRED)' : 'ALTERNATE / CHECK'}
                  </text>
                  {/* Person icons */}
                  {[-12, 0, 12].map((ox) => (
                    <g key={ox} transform={`translate(${z.x + z.w / 2 + ox}, ${z.y + 56})`}>
                      <circle r="2.6" fill={isPref ? '#bbf7d0' : '#cbd5e1'} />
                      <line x1="0" y1="2.8" x2="0" y2="8.5" stroke={isPref ? '#bbf7d0' : '#cbd5e1'} strokeWidth="1.6" />
                    </g>
                  ))}
                  {showLabels && (
                    <text x={z.x + z.w / 2} y={z.y + z.h - 4} fontSize="5.8" fill="#cbd5e1" fontFamily="monospace" textAnchor="middle">
                      {z.tagId}
                    </text>
                  )}
                </g>
              );
            })}

            {/* === 15–18. EMERGENCY EQUIPMENT STATIONS (SELECTABLE!) === */}
            {showEmergencyEq &&
              SITE_ZONES.filter((z) => z.kind === 'emergency-eq').map((z) => {
                const isSel = selectedZone.id === z.id;
                const isDef = zoneStatusMap[z.id]?.inspection === 'Defect Open';
                const color =
                  z.id === 'fire-station'
                    ? '#dc2626'
                    : z.id === 'scba-cabinet'
                      ? '#0284c7'
                      : z.id === 'eyewash-mud'
                        ? '#16a34a'
                        : '#0d9488';
                const glyph =
                  z.id === 'fire-station'
                    ? 'FIRE'
                    : z.id === 'scba-cabinet'
                      ? 'SCBA'
                      : z.id === 'eyewash-mud'
                        ? 'EYE'
                        : 'SPIL';
                return (
                  <g key={z.id} onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                    <rect
                      x={z.x}
                      y={z.y}
                      width={z.w}
                      height={z.h}
                      rx="5"
                      fill={color}
                      stroke={isSel ? '#38bdf8' : isDef ? '#fecdd3' : '#f8fafc'}
                      strokeWidth={isSel ? 2.8 : 1.4}
                    />
                    <text x={z.x + z.w / 2} y={z.y + 17.5} fontSize="7.1" fill="#ffffff" fontFamily="monospace" textAnchor="middle" fontWeight="800">
                      {glyph}
                    </text>
                    {isDef && (
                      <circle cx={z.x + z.w - 3} cy={z.y + 3} r="5" fill="#be123c" stroke="#fff" strokeWidth="1" opacity={pulseOpacity} />
                    )}
                  </g>
                );
              })}

            {/* === 19–22. FOUR SELECTABLE EMERGENCY EXITS === */}
            {SITE_ZONES.filter((z) => z.kind === 'exit').map((z) => {
              const isSel = selectedZone.id === z.id;
              return (
                <g key={z.id} onClick={() => handleZoneClick(z.id)} className="cursor-pointer">
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="3.5"
                    fill="#15803d"
                    stroke={isSel ? '#38bdf8' : '#dcfce7'}
                    strokeWidth={isSel ? 2.5 : 1.1}
                  />
                  <text x={z.x + z.w / 2} y={z.y + 13.5} fontSize="7.3" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="800">
                    {z.tagId}
                  </text>
                </g>
              );
            })}

            {/* Animated Explosion-Proof Exhaust Fans */}
            {showFans &&
              [
                { x: 394, y: 180 },
                { x: 106, y: 132 },
                { x: 106, y: 300 },
              ].map((fn, i) => (
                <g key={i} transform={`translate(${fn.x}, ${fn.y})`} pointerEvents="none">
                  <circle r="9.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                  <g transform={`rotate(${fanAngle})`}>
                    <line x1="-5.5" y1="0" x2="5.5" y2="0" stroke="#7dd3fc" strokeWidth="2" />
                    <line x1="0" y1="-5.5" x2="0" y2="5.5" stroke="#7dd3fc" strokeWidth="2" />
                  </g>
                </g>
              ))}

            {/* Compass Rose */}
            <g transform="translate(904, 40)" pointerEvents="none">
              <circle r="18" fill="#0f172a" fillOpacity="0.9" stroke="#64748b" strokeWidth="1.2" />
              <polygon points="0,-13 4,0 0,-3 -4,0" fill="#f8fafc" />
              <polygon points="0,13 4,0 0,3 -4,0" fill="#64748b" />
              <text y="-21" fontSize="9" fill="#f8fafc" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                N
              </text>
            </g>

            {/* Wind Status Readout */}
            <g transform="translate(212, 26)" pointerEvents="none">
              <rect x="-56" y="-17" width="146" height="32" rx="5" fill="#0f172a" fillOpacity="0.92" stroke="#38bdf8" strokeWidth="1" />
              <g transform={`translate(-34, -1) rotate(${plumeInfo.degDown})`}>
                <line x1="0" y1="8" x2="0" y2="-8" stroke="#38bdf8" strokeWidth="2" />
                <polygon points="0,-10 -3.5,-3 3.5,-3" fill="#38bdf8" />
              </g>
              <text x="24" y="-4" fontSize="6.8" fill="#94a3b8" fontFamily="monospace" textAnchor="middle">
                WIND FROM {windDirection}
              </text>
              <text x="24" y="9" fontSize="9.5" fill="#f8fafc" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                EVAC → MUSTER {plumeInfo.recommendedMuster}
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Site Plan Legend */}
      <div className="px-3.5 py-2 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-300">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-0 border-t-2 border-dashed border-emerald-400 inline-block" /> Upwind Route
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-2.5 border border-emerald-400 rounded-xs inline-block" /> Active PTW
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-2.5 border border-dashed border-rose-500 rounded-xs inline-block" /> Defect Open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-2.5 border border-dashed border-amber-400 rounded-xs inline-block" /> Hazard Arc
          </span>
          <span className="flex items-center gap-1">
            <Fan className="w-3 h-3 text-sky-300" /> Ex-Fan
          </span>
        </div>
        <span className="font-mono-tech text-slate-400">
          {canPan ? 'Drag to pan · Click unit to inspect' : 'Click any unit, exit, or emergency station'}
        </span>
      </div>

      {/* Built-in Equipment Inspection & Cross-Module Action Panel */}
      <div className={`p-3.5 bg-slate-950/85 border-t border-slate-800 grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-3'} gap-3.5 text-xs`}>
        {/* Col 1: Identity & Live Inspection Status */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-cyan-300 font-semibold text-[11px]">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{selectedZone.name}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
            <span className="text-white font-bold">{selectedZone.tagId}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300">{selectedZone.classificationZone ?? 'Operational Area'}</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">{selectedZone.description}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1 font-mono-tech text-[10px]">
            <span className={selStats?.activePermits ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
              PTW: {selStats?.totalPermits ?? 0} ({selStats?.activePermits ?? 0} active)
            </span>
            <span className={selStats?.openRisks ? 'text-amber-300 font-bold' : 'text-slate-400'}>
              Risks: {selStats?.openRisks ?? 0}
            </span>
            <span className={selStats?.openActions ? 'text-rose-400 font-bold' : 'text-slate-400'}>
              Open Actions: {selStats?.openActions ?? 0}
            </span>
          </div>
        </div>

        {/* Col 2: Built-In Inspection Actions */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-white flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Equipment Inspection</span>
            </span>
            <span
              className={`font-mono-tech text-[9.5px] font-bold ${
                selInsp?.status === 'Defect Open'
                  ? 'text-rose-400'
                  : selInsp?.status === 'Checked (Demo)'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
              }`}
            >
              {selInsp?.status ?? 'Pending Verification'}
            </span>
          </div>
          <p className="text-[10.5px] text-slate-400 leading-snug">
            {selInsp?.note} · <span className="font-mono-tech">{selInsp?.lastChecked}</span>
          </p>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                onInspectZone(
                  selectedZone.id,
                  'Checked (Demo)',
                  `Routine visual inspection verified on ${selectedZone.tagId} (educational record).`
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Mark Checked (Demo)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDefectInput((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <AlertOctagon className="w-3 h-3" />
              <span>Log Defect → Action</span>
            </button>
          </div>

          {showDefectInput && (
            <form onSubmit={handleLogDefect} className="flex gap-1.5 pt-1">
              <input
                value={defectNote}
                onChange={(e) => setDefectNote(e.target.value)}
                placeholder="Describe defect (auto-creates Corrective Action)..."
                className="flex-1 min-w-0 bg-slate-900 border border-rose-500/50 rounded-lg px-2 py-1 text-[10.5px] text-white outline-none"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
              >
                Submit
              </button>
            </form>
          )}
        </div>

        {/* Col 3: Safety Rules, PPE & Cross-Module Navigation */}
        <div className={`space-y-1.5 ${compact ? 'md:col-span-2' : ''}`}>
          <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Safety Rules &amp; Linked Modules</span>
          </div>
          <div className="text-[10.5px] text-slate-300 leading-snug">
            · {selectedZone.safetyRequirements[0]}
          </div>
          <div className="text-[10px] text-slate-400">
            PPE: {selectedZone.ppeRequired.slice(0, 4).join(' · ')}
          </div>
          {onJumpToTab && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(['ptw', 'risk', 'h2s', 'environment', 'training'] as HseTabId[]).map((tb) => {
                const label =
                  tb === 'ptw'
                    ? 'Permits'
                    : tb === 'risk'
                      ? 'Risks'
                      : tb === 'h2s'
                        ? 'H₂S'
                        : tb === 'environment'
                          ? 'Env'
                          : 'Actions';
                return (
                  <button
                    key={tb}
                    type="button"
                    onClick={() => onJumpToTab(tb)}
                    className="px-2 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[10px] text-cyan-300 font-medium cursor-pointer whitespace-nowrap"
                  >
                    View {label} →
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
