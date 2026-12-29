import { useEffect, useRef, useState } from 'react';
import { MODULE12_META } from '../../data/bucs151hModule12Data';
import type { M12AnimState, M12HoleType, M12ViewportState } from '../../types/module12';
import { M12AnimationControls } from './M12AnimationControls';
import { M12TagBadge } from './M12TagBadge';
import { OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface OpenCasedHoleLogging2DProps {
  mode: M12HoleType | 'both';
  onModeChange?: (mode: M12HoleType | 'both') => void;
  reducedMotion: boolean;
}

export function OpenCasedHoleLogging2D({
  mode,
  onModeChange,
  reducedMotion,
}: OpenCasedHoleLogging2DProps) {
  const [anim, setAnim] = useState<M12AnimState>({
    running: !reducedMotion,
    speed: 1,
    progress: 0.35,
    timeSec: 0,
  });
  const [viewport, setViewport] = useState<M12ViewportState>({ zoom: 1, panX: 0, panY: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; px: number; py: number }>({
    active: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
  });

  useEffect(() => {
    if (reducedMotion) setAnim((p) => ({ ...p, running: false }));
  }, [reducedMotion]);

  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setAnim((p) => ({
        ...p,
        timeSec: p.timeSec + dt * p.speed,
        progress: (p.progress + dt * p.speed * 0.12) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  // Smooth up-and-down logging pass
  const osc = Math.sin(anim.progress * Math.PI * 2) * 0.5 + 0.5;
  const toolTopY = 74 + osc * 195;
  const pulse = (anim.timeSec * 1.4) % 1;

  const strata = [
    { y: 40, h: 66, fill: '#4f3a25', pat: 'shale', label: 'Upper Shale Bed' },
    { y: 106, h: 68, fill: '#5d462e', pat: 'sand', label: 'Porous Sandstone' },
    { y: 174, h: 64, fill: '#3c434d', pat: 'shale', label: 'Shale Marker' },
    { y: 238, h: 86, fill: 'url(#m12o-pay-zone)', pat: 'grainstone', label: 'Carbonate Zone' },
    { y: 324, h: 76, fill: '#433b52', pat: 'anhydrite', label: 'Tight Formation' },
  ];

  const renderPanel = (kind: 'open-hole' | 'cased-hole', offsetX: number, panelW: number) => {
    const cx = offsetX + panelW / 2;
    const isOH = kind === 'open-hole';
    const holeHalf = isOH ? 42 : 46;
    const casingInnerHalf = 27;

    return (
      <g key={kind}>
        {/* Panel Title */}
        <rect x={offsetX + 12} y="8" width={panelW - 24} height="26" rx="6" fill="#0f172a" stroke={isOH ? '#38bdf8' : '#14b8a6'} strokeWidth="1.2" />
        <text x={cx} y="25" fill={isOH ? '#7dd3fc' : '#5eead4'} fontSize="11.5" fontWeight="700" textAnchor="middle">
          {isOH ? 'OPEN-HOLE LOGGING SCHEMATIC' : 'CASED-HOLE LOGGING SCHEMATIC'}
        </text>

        {/* Rock Formations with Distinct Lithology Textures */}
        {strata.map((s) => (
          <g key={`${kind}-${s.y}`}>
            <rect x={offsetX + 14} y={s.y} width={panelW - 28} height={s.h} fill={s.fill} />
            <rect x={offsetX + 14} y={s.y} width={panelW - 28} height={s.h} fill={`url(#m12o-${s.pat})`} />
            <line x1={offsetX + 14} y1={s.y} x2={offsetX + panelW - 14} y2={s.y} stroke="#0f172a" strokeOpacity="0.65" strokeWidth="1.1" />
            <text x={offsetX + 22} y={s.y + 16} fill="#f1f5f9" fontSize="8.5" fontWeight="600" opacity="0.92">
              {s.label}
            </text>
          </g>
        ))}

        {/* Borehole + Washout Pocket */}
        <path
          d={`M${cx - holeHalf} 40 L${cx - holeHalf} 122 Q${cx - holeHalf - 16} 142 ${cx - holeHalf} 162 L${cx - holeHalf} 396 L${cx + holeHalf} 396 L${cx + holeHalf} 162 Q${cx + holeHalf + 16} 142 ${cx + holeHalf} 122 L${cx + holeHalf} 40 Z`}
          fill={isOH ? '#0b1824' : '#3b4f62'}
          stroke="#475569"
          strokeWidth="1.4"
        />

        {/* Mudcake (Open-Hole) vs Cement Sheath + Steel Casing (Cased-Hole) */}
        {isOH ? (
          <>
            <rect x={cx - holeHalf} y={248} width="6" height="62" fill="#09090b" stroke="#64748b" strokeWidth="0.6" />
            <rect x={cx + holeHalf - 6} y={248} width="6" height="62" fill="#09090b" stroke="#64748b" strokeWidth="0.6" />
            {/* Label callouts */}
            <line x1={cx + holeHalf + 10} y1="142" x2={cx + 98} y2="142" stroke="#7dd3fc" strokeWidth="1" />
            <text x={cx + 103} y="145" fill="#7dd3fc" fontSize="9.5" fontWeight="600">Washout</text>
            <line x1={cx + holeHalf} y1="278" x2={cx + 98} y2="278" stroke="#fcd34d" strokeWidth="1" />
            <text x={cx + 103} y="281" fill="#fcd34d" fontSize="9.5" fontWeight="600">Mudcake</text>
          </>
        ) : (
          <>
            {/* Annular Cement Sheath (fills washout too) */}
            <path
              d={`M${cx - holeHalf} 40 L${cx - holeHalf} 122 Q${cx - holeHalf - 16} 142 ${cx - holeHalf} 162 L${cx - holeHalf} 390 L${cx + holeHalf} 390 L${cx + holeHalf} 162 Q${cx + holeHalf + 16} 142 ${cx + holeHalf} 122 L${cx + holeHalf} 40 Z`}
              fill="#64748b"
              fillOpacity="0.72"
            />
            <path
              d={`M${cx - holeHalf} 40 L${cx - holeHalf} 122 Q${cx - holeHalf - 16} 142 ${cx - holeHalf} 162 L${cx - holeHalf} 390 L${cx + holeHalf} 390 L${cx + holeHalf} 162 Q${cx + holeHalf + 16} 142 ${cx + holeHalf} 122 L${cx + holeHalf} 40 Z`}
              fill="url(#m12o-cement)"
            />
            {/* Casing Steel Wall */}
            <rect x={cx - casingInnerHalf - 7} y="40" width="7" height="346" fill="url(#m12CasingGrad)" stroke="#1e293b" strokeWidth="0.8" />
            <rect x={cx + casingInnerHalf} y="40" width="7" height="346" fill="url(#m12CasingGrad)" stroke="#1e293b" strokeWidth="0.8" />
            {/* Casing Couplings */}
            {[118, 224, 326].map((cy) => (
              <g key={cy}>
                <rect x={cx - casingInnerHalf - 9} y={cy} width="9" height="10" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
                <rect x={cx + casingInnerHalf} y={cy} width="9" height="10" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
              </g>
            ))}
            {/* Bore Fluid */}
            <rect x={cx - casingInnerHalf} y="40" width={casingInnerHalf * 2} height="346" fill="#082f49" fillOpacity="0.85" />
            {/* Leader Callouts */}
            <line x1={cx + casingInnerHalf + 22} y1="192" x2={cx + 98} y2="192" stroke="#cbd5e1" strokeWidth="1" />
            <text x={cx + 103} y="195" fill="#cbd5e1" fontSize="9.5" fontWeight="600">Cement Sheath</text>
            <line x1={cx + casingInnerHalf + 8} y1="229" x2={cx + 98} y2="229" stroke="#5eead4" strokeWidth="1" />
            <text x={cx + 103} y="232" fill="#5eead4" fontSize="9.5" fontWeight="600">Casing Collar (CCL)</text>
          </>
        )}

        {/* Armored Wireline Cable */}
        <line x1={cx} y1="40" x2={cx} y2={toolTopY} stroke="#cbd5e1" strokeWidth="2.4" strokeDasharray="3 1" />

        {/* Pulsing Conceptual Investigation Waves */}
        <g>
          <ellipse
            cx={cx}
            cy={toolTopY + 58}
            rx={(isOH ? 44 : 26) + pulse * (isOH ? 46 : 36)}
            ry={14 + pulse * 14}
            fill="none"
            stroke={isOH ? '#38bdf8' : '#14b8a6'}
            strokeWidth="1.6"
            opacity={1 - pulse}
          />
          <ellipse
            cx={cx}
            cy={toolTopY + 58}
            rx={(isOH ? 30 : 20) + ((pulse + 0.5) % 1) * (isOH ? 46 : 36)}
            ry={10 + ((pulse + 0.5) % 1) * 14}
            fill="none"
            stroke={isOH ? '#38bdf8' : '#2dd4bf'}
            strokeWidth="1.2"
            opacity={1 - ((pulse + 0.5) % 1)}
          />
        </g>

        {/* Detailed Multi-Section Logging Tool String */}
        <g transform={`translate(${cx}, ${toolTopY})`}>
          {/* Cable head cone */}
          <polygon points="-5,0 5,0 9,10 -9,10" fill="#94a3b8" stroke="#1e293b" strokeWidth="0.9" />
          {/* Upper GR / CCL electronics cartridge */}
          <rect x="-8" y="10" width="16" height="26" rx="2" fill="url(#m12ToolGrad)" stroke="#334155" strokeWidth="0.9" />
          <rect x="-5" y="17" width="10" height="8" rx="1" fill={isOH ? '#10b981' : '#2dd4bf'} />
          {/* Sub connector */}
          <rect x="-6" y="36" width="12" height="6" fill="#475569" />
          {/* Main sensor mandrel */}
          <rect x="-10" y="42" width="20" height="42" rx="3" fill="url(#m12ToolGrad)" stroke="#1e293b" strokeWidth="1" />
          {isOH ? (
            <>
              {/* Articulated Caliper / Pad Arms */}
              <path d="M-10 48 L-28 60 L-10 74" fill="none" stroke="#06b6d4" strokeWidth="2.2" />
              <path d="M10 48 L28 60 L10 74" fill="none" stroke="#06b6d4" strokeWidth="2.2" />
              <rect x="-6" y="50" width="12" height="24" rx="1" fill="#f59e0b" fillOpacity="0.8" />
            </>
          ) : (
            <>
              {/* Centralizer bow springs + Acoustic Transmitter / 3ft / 5ft Receivers */}
              <path d="M-10 44 Q-25 60 -10 78 M10 44 Q25 60 10 78" fill="none" stroke="#cbd5e1" strokeWidth="1.6" />
              <rect x="-5" y="46" width="10" height="7" fill="#f43f5e" />
              <rect x="-5" y="61" width="10" height="6" fill="#22d3ee" />
              <rect x="-5" y="74" width="10" height="6" fill="#22d3ee" />
            </>
          )}
          {/* Lower resistivity / nose section */}
          <rect x="-8" y="84" width="16" height="20" rx="2" fill="#64748b" stroke="#1e293b" strokeWidth="0.9" />
          <path d="M-8 104 Q0 118 8 104 Z" fill="#334155" stroke="#cbd5e1" strokeWidth="0.8" />
        </g>

        {/* Footer Caption */}
        <text x={cx} y="416" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="ui-monospace">
          {isOH ? 'Concept: Rock & Fluid Properties (Not a live log)' : 'Concept: Cement Bond & Collar Depth (Not CBL/VDL)'}
        </text>
      </g>
    );
  };

  const viewW = mode === 'both' ? 880 : 480;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>
              {mode === 'open-hole'
                ? 'Open-Hole Wireline Logging Cross-Section'
                : mode === 'cased-hole'
                  ? 'Cased-Hole Cement Evaluation Cross-Section'
                  : 'Open-Hole vs. Cased-Hole Wireline Comparison'}
            </span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {MODULE12_META.schematicDisclaimer}
          </p>
        </div>

        {onModeChange && (
          <div className="flex flex-wrap gap-1">
            {(['both', 'open-hole', 'cased-hole'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onModeChange(m)}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                  mode === m
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {m === 'both' ? 'Side-by-Side' : m === 'open-hole' ? 'Open-Hole Only' : 'Cased-Hole Only'}
              </button>
            ))}
          </div>
        )}
      </div>

      <M12AnimationControls
        label="Wireline Pass"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, progress: 0, timeSec: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
        onSeekProgress={(progress) => setAnim((p) => ({ ...p, progress, running: false }))}
        viewport={viewport}
        onZoomIn={() => setViewport((p) => ({ ...p, zoom: Math.min(2.2, Number((p.zoom + 0.2).toFixed(2))) }))}
        onZoomOut={() => setViewport((p) => ({ ...p, zoom: Math.max(0.75, Number((p.zoom - 0.2).toFixed(2))) }))}
        onResetView={() => setViewport({ zoom: 1, panX: 0, panY: 0 })}
      />

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <svg
          viewBox={`0 0 ${viewW} 430`}
          className="w-full h-auto block select-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            dragRef.current = { active: true, x: e.clientX, y: e.clientY, px: viewport.panX, py: viewport.panY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            setViewport((p) => ({
              ...p,
              panX: Math.max(-180, Math.min(180, dragRef.current.px + (e.clientX - dragRef.current.x))),
              panY: Math.max(-140, Math.min(140, dragRef.current.py + (e.clientY - dragRef.current.y))),
            }));
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          role="img"
          aria-label="Animated open-hole and cased-hole wireline logging comparison cross-section"
        >
          <OilfieldSvgDefs prefix="m12o" />
          <defs>
            <linearGradient id="m12CasingGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="m12ToolGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="45%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>

          <g transform={`translate(${viewW / 2 + viewport.panX}, ${215 + viewport.panY}) scale(${viewport.zoom}) translate(${-viewW / 2}, -215)`}>
            {mode === 'both' ? (
              <>
                {renderPanel('open-hole', 10, 424)}
                {renderPanel('cased-hole', 446, 424)}
              </>
            ) : mode === 'open-hole' ? (
              renderPanel('open-hole', 20, 440)
            ) : (
              renderPanel('cased-hole', 20, 440)
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
