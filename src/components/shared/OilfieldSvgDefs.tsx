import React from 'react';

/**
 * Shared oilfield engineering SVG gradients, rock lithology patterns,
 * and detailed equipment primitives for consistent Module-11-grade visuals
 * across Attachments III, IV, V, VI, and VII.
 */
export const OilfieldSvgDefs: React.FC<{ prefix?: string }> = ({ prefix = 'of' }) => (
  <defs>
    {/* Sky & Surface Ground */}
    <linearGradient id={`${prefix}-sky`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#071222" />
      <stop offset="52%" stopColor="#122842" />
      <stop offset="88%" stopColor="#1f3a57" />
      <stop offset="100%" stopColor="#354659" />
    </linearGradient>
    <radialGradient id={`${prefix}-horizon`} cx="65%" cy="95%" r="55%">
      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`${prefix}-pad`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#64748b" />
      <stop offset="30%" stopColor="#334155" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>

    {/* Metallic Industrial Surfaces */}
    <linearGradient id={`${prefix}-steel-v`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#94a3b8" />
      <stop offset="38%" stopColor="#475569" />
      <stop offset="78%" stopColor="#1e293b" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>
    <linearGradient id={`${prefix}-steel-h`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#334155" />
      <stop offset="28%" stopColor="#cbd5e1" />
      <stop offset="55%" stopColor="#64748b" />
      <stop offset="85%" stopColor="#94a3b8" />
      <stop offset="100%" stopColor="#1e293b" />
    </linearGradient>
    <linearGradient id={`${prefix}-amber-metal`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fde68a" />
      <stop offset="35%" stopColor="#f59e0b" />
      <stop offset="100%" stopColor="#92400e" />
    </linearGradient>
    <linearGradient id={`${prefix}-cyan-fluid`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.92" />
      <stop offset="55%" stopColor="#0891b2" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#164e63" stopOpacity="0.95" />
    </linearGradient>
    <linearGradient id={`${prefix}-teal-mud`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.82" />
      <stop offset="100%" stopColor="#0f766e" stopOpacity="0.95" />
    </linearGradient>
    <linearGradient id={`${prefix}-gold-slurry`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.95" />
      <stop offset="55%" stopColor="#d97706" stopOpacity="0.92" />
      <stop offset="100%" stopColor="#78350f" stopOpacity="0.95" />
    </linearGradient>
    <linearGradient id={`${prefix}-pay-zone`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#92400e" stopOpacity="0.72" />
      <stop offset="48%" stopColor="#f59e0b" stopOpacity="0.82" />
      <stop offset="100%" stopColor="#78350f" stopOpacity="0.74" />
    </linearGradient>
    <filter id={`${prefix}-glow`} x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="2.8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    {/* Geological Lithology Rock Patterns */}
    <pattern id={`${prefix}-sand`} width="22" height="14" patternUnits="userSpaceOnUse">
      <line x1="0" y1="5" x2="22" y2="5" stroke="#fcd34d" strokeOpacity="0.22" strokeWidth="0.7" strokeDasharray="5 4" />
      <circle cx="4" cy="3" r="0.9" fill="#fde68a" fillOpacity="0.38" />
      <circle cx="14" cy="9" r="0.85" fill="#fcd34d" fillOpacity="0.34" />
      <circle cx="19" cy="4" r="0.75" fill="#fef3c7" fillOpacity="0.3" />
    </pattern>
    <pattern id={`${prefix}-shale`} width="22" height="10" patternUnits="userSpaceOnUse">
      <line x1="1" y1="3" x2="9" y2="3" stroke="#cbd5e1" strokeOpacity="0.28" strokeWidth="0.7" />
      <line x1="13" y1="3" x2="20" y2="3" stroke="#94a3b8" strokeOpacity="0.24" strokeWidth="0.7" />
      <line x1="6" y1="8" x2="15" y2="8" stroke="#cbd5e1" strokeOpacity="0.26" strokeWidth="0.7" />
    </pattern>
    <pattern id={`${prefix}-limestone`} width="26" height="14" patternUnits="userSpaceOnUse">
      <line x1="0" y1="7" x2="26" y2="7" stroke="#e2e8f0" strokeOpacity="0.28" strokeWidth="0.6" />
      <line x1="0" y1="14" x2="26" y2="14" stroke="#e2e8f0" strokeOpacity="0.28" strokeWidth="0.6" />
      <line x1="6" y1="0" x2="6" y2="7" stroke="#e2e8f0" strokeOpacity="0.25" strokeWidth="0.6" />
      <line x1="19" y1="0" x2="19" y2="7" stroke="#e2e8f0" strokeOpacity="0.25" strokeWidth="0.6" />
      <line x1="13" y1="7" x2="13" y2="14" stroke="#e2e8f0" strokeOpacity="0.25" strokeWidth="0.6" />
    </pattern>
    <pattern id={`${prefix}-anhydrite`} width="18" height="12" patternUnits="userSpaceOnUse">
      <path d="M 0 6 L 4.5 2 L 9 6 L 13.5 2 L 18 6" fill="none" stroke="#e2e8f0" strokeOpacity="0.28" strokeWidth="0.65" />
      <line x1="0" y1="10" x2="18" y2="10" stroke="#94a3b8" strokeOpacity="0.2" strokeWidth="0.5" />
    </pattern>
    <pattern id={`${prefix}-grainstone`} width="14" height="10" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.25" fill="#fef08a" fillOpacity="0.48" />
      <circle cx="9.5" cy="2.5" r="1.05" fill="#fde047" fillOpacity="0.42" />
      <circle cx="6.5" cy="7.5" r="1.35" fill="#fbbf24" fillOpacity="0.52" />
      <circle cx="12" cy="7" r="0.95" fill="#fef08a" fillOpacity="0.4" />
    </pattern>
    <pattern id={`${prefix}-cement`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="#e2e8f0" strokeWidth="1.6" strokeOpacity="0.5" />
      <circle cx="3.5" cy="3.5" r="0.7" fill="#475569" fillOpacity="0.5" />
    </pattern>
  </defs>
);

/**
 * Reusable atmospheric oilfield sky + distant ridges + engineered gravel pad.
 */
export const OilfieldBackdrop: React.FC<{
  width: number;
  groundY: number;
  height: number;
  prefix?: string;
}> = ({ width, groundY, height, prefix = 'of' }) => (
  <g>
    <rect x="0" y="0" width={width} height={groundY} fill={`url(#${prefix}-sky)`} />
    <rect x="0" y="0" width={width} height={groundY} fill={`url(#${prefix}-horizon)`} />
    {/* Subtle technical horizontal grid lines */}
    {[0.25, 0.5, 0.75].map((frac) => (
      <line
        key={frac}
        x1="0"
        y1={groundY * frac}
        x2={width}
        y2={groundY * frac}
        stroke="#38bdf8"
        strokeOpacity="0.05"
        strokeWidth="1"
      />
    ))}
    {/* Distant Buzurgan desert ridges */}
    <path
      d={`M 0 ${groundY - 10} Q ${width * 0.18} ${groundY - 40} ${width * 0.36} ${groundY - 18} T ${width * 0.72} ${groundY - 34} T ${width} ${groundY - 14} L ${width} ${groundY} L 0 ${groundY} Z`}
      fill="#1e293b"
      fillOpacity="0.55"
    />
    {/* Rich Subsurface Base */}
    <rect x="0" y={groundY} width={width} height={height - groundY} fill="#141923" />
    {/* Warm layered soil strata below pad (when no explicit formation bands cover it) */}
    <rect x="0" y={groundY} width={width} height={Math.min(26, height - groundY)} fill="#5c4228" fillOpacity="0.48" />
    <rect x="0" y={groundY} width={width} height={Math.min(26, height - groundY)} fill={`url(#${prefix}-sand)`} />
    {/* Engineered Gravel Pad */}
    <rect x="0" y={groundY - 5} width={width} height="10" fill={`url(#${prefix}-pad)`} />
    <line x1="0" y1={groundY - 5} x2={width} y2={groundY - 5} stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="1" />
  </g>
);

/**
 * Reusable detailed K-braced steel lattice drilling derrick.
 */
export const LatticeDerrick: React.FC<{
  cx: number;
  baseY: number;
  topY: number;
  baseHalfW?: number;
  topHalfW?: number;
  bays?: number;
  deckY?: number;
  showPipeRack?: boolean;
  showBeacon?: boolean;
  prefix?: string;
}> = ({
  cx,
  baseY,
  topY,
  baseHalfW = 46,
  topHalfW = 16,
  bays = 5,
  deckY,
  showPipeRack = true,
  showBeacon = true,
  prefix = 'of',
}) => {
  const floorY = deckY ?? baseY - 26;
  const mastH = floorY - topY;
  return (
    <g>
      {/* Ground shadow */}
      <ellipse cx={cx} cy={baseY - 2} rx={baseHalfW + 26} ry="4.5" fill="#020617" fillOpacity="0.65" />
      {/* Substructure & cross beams */}
      <rect x={cx - baseHalfW - 14} y={floorY} width={(baseHalfW + 14) * 2} height={baseY - floorY} fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
      <line x1={cx - baseHalfW - 14} y1={floorY} x2={cx - baseHalfW + 18} y2={baseY} stroke="#475569" strokeWidth="1.5" />
      <line x1={cx + baseHalfW + 14} y1={floorY} x2={cx + baseHalfW - 18} y2={baseY} stroke="#475569" strokeWidth="1.5" />
      {/* Yellow rig floor deck & safety handrails */}
      <rect x={cx - baseHalfW - 18} y={floorY - 4} width={(baseHalfW + 18) * 2} height="5" rx="1" fill={`url(#${prefix}-amber-metal)`} stroke="#78350f" strokeWidth="0.7" />
      <line x1={cx - baseHalfW - 18} y1={floorY - 12} x2={cx + baseHalfW + 18} y2={floorY - 12} stroke="#facc15" strokeWidth="1" />
      {[-1, -0.7, 0.7, 1].map((s) => (
        <line
          key={s}
          x1={cx + s * (baseHalfW + 16)}
          y1={floorY - 12}
          x2={cx + s * (baseHalfW + 16)}
          y2={floorY - 4}
          stroke="#facc15"
          strokeWidth="0.9"
        />
      ))}

      {/* Main steel A-frame legs */}
      <polygon
        points={`${cx - baseHalfW},${floorY - 4} ${cx + baseHalfW},${floorY - 4} ${cx + topHalfW},${topY} ${cx - topHalfW},${topY}`}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="2.4"
      />
      {/* Internal K-bracing bays */}
      {Array.from({ length: bays }, (_, i) => {
        const t0 = i / bays;
        const t1 = (i + 1) / bays;
        const y0 = floorY - 4 - t0 * (mastH - 4);
        const y1 = floorY - 4 - t1 * (mastH - 4);
        const hw0 = baseHalfW - t0 * (baseHalfW - topHalfW);
        const hw1 = baseHalfW - t1 * (baseHalfW - topHalfW);
        return (
          <g key={i}>
            <line x1={cx - hw0} y1={y0} x2={cx + hw0} y2={y0} stroke="#94a3b8" strokeWidth="1.15" />
            <line x1={cx - hw0} y1={y0} x2={cx + hw1} y2={y1} stroke="#64748b" strokeWidth="0.95" />
            <line x1={cx + hw0} y1={y0} x2={cx - hw1} y2={y1} stroke="#64748b" strokeWidth="0.95" />
          </g>
        );
      })}
      {/* Pipe stands leaning inside mast */}
      {showPipeRack &&
        [4, 8, 12].map((off) => (
          <line
            key={off}
            x1={cx + off}
            y1={floorY - 4}
            x2={cx + off * 0.45}
            y2={topY + mastH * 0.36}
            stroke="#d97706"
            strokeOpacity="0.65"
            strokeWidth="1.3"
          />
        ))}
      {/* Monkeyboard platform */}
      <rect
        x={cx - baseHalfW * 0.56}
        y={topY + mastH * 0.36}
        width={baseHalfW * 1.12}
        height="4.5"
        fill="#f59e0b"
        stroke="#0f172a"
        strokeWidth="0.6"
      />
      {/* Crown Block beam */}
      <rect
        x={cx - topHalfW - 5}
        y={topY - 9}
        width={(topHalfW + 5) * 2}
        height="10"
        rx="2"
        fill={`url(#${prefix}-amber-metal)`}
        stroke="#78350f"
        strokeWidth="0.9"
      />
      {showBeacon && <circle cx={cx} cy={topY - 12} r="2.8" fill="#ef4444" filter={`url(#${prefix}-glow)`} />}
    </g>
  );
};

/**
 * Reusable detailed Wireline Logging Truck with lit operator console,
 * hydraulic winch drum, cab, AC unit, and tires.
 */
export const WirelineTruckGraphic: React.FC<{
  x: number;
  groundY: number;
  width?: number;
  speedLabel?: string;
  tensionLabel?: string;
  accentColor?: string;
  animateWinch?: boolean;
  movingDown?: boolean;
  prefix?: string;
}> = ({
  x,
  groundY,
  width = 138,
  speedLabel,
  tensionLabel,
  accentColor = '#38bdf8',
  animateWinch = false,
  movingDown = true,
  prefix = 'of',
}) => {
  const s = width / 138;
  const bodyH = 44 * s;
  const baseY = groundY - 8 * s;
  const winchCx = x + 78 * s;
  const winchCy = baseY - 22 * s;
  return (
    <g>
      <ellipse cx={x + width / 2} cy={groundY - 2} rx={width * 0.54} ry="4" fill="#020617" fillOpacity="0.68" />
      {/* Chassis frame */}
      <rect x={x} y={baseY - 4 * s} width={width} height={7 * s} rx="1.5" fill="#0f172a" stroke="#475569" strokeWidth="1" />
      {/* Rear Logging Cabin */}
      <rect
        x={x + 2 * s}
        y={baseY - bodyH - 2 * s}
        width={102 * s}
        height={bodyH}
        rx={4 * s}
        fill={`url(#${prefix}-steel-v)`}
        stroke={accentColor}
        strokeWidth="1.6"
      />
      {/* Roof AC unit */}
      <rect x={x + 18 * s} y={baseY - bodyH - 7 * s} width={22 * s} height={5.5 * s} rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.7" />
      {/* Acquisition Console Window with Live Trace */}
      <rect x={x + 10 * s} y={baseY - 37 * s} width={44 * s} height={24 * s} rx="2" fill="#020617" stroke="#64748b" strokeWidth="1" />
      <path
        d={`M ${x + 13 * s} ${baseY - 25 * s} L ${x + 21 * s} ${baseY - 30 * s} L ${x + 28 * s} ${baseY - 20 * s} L ${x + 36 * s} ${baseY - 28 * s} L ${x + 50 * s} ${baseY - 22 * s}`}
        fill="none"
        stroke="#34d399"
        strokeWidth="1.3"
      />
      <text x={x + 32 * s} y={baseY - 31 * s} textAnchor="middle" fill="#7dd3fc" fontSize={6.5 * s} fontFamily="monospace" fontWeight="700">
        {tensionLabel ?? 'ACQ. CABIN'}
      </text>
      {speedLabel && (
        <text x={x + 32 * s} y={baseY - 16 * s} textAnchor="middle" fill="#fcd34d" fontSize={6.2 * s} fontFamily="monospace">
          {speedLabel}
        </text>
      )}
      {/* Cutaway Winch Drum Compartment */}
      <rect x={x + 60 * s} y={baseY - 38 * s} width={36 * s} height={32 * s} rx="2" fill="#090f1d" stroke="#94a3b8" strokeWidth="1" />
      <circle cx={winchCx} cy={winchCy} r={12.5 * s} fill="#334155" stroke={accentColor} strokeWidth="2" />
      <circle cx={winchCx} cy={winchCy} r={6 * s} fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.2" />
      <g>
        <line x1={winchCx} y1={winchCy - 11.5 * s} x2={winchCx} y2={winchCy + 11.5 * s} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={winchCx - 11.5 * s} y1={winchCy} x2={winchCx + 11.5 * s} y2={winchCy} stroke="#94a3b8" strokeWidth="1.2" />
        {animateWinch && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={movingDown ? `0 ${winchCx} ${winchCy}` : `360 ${winchCx} ${winchCy}`}
            to={movingDown ? `360 ${winchCx} ${winchCy}` : `0 ${winchCx} ${winchCy}`}
            dur="2.2s"
            repeatCount="indefinite"
          />
        )}
      </g>
      {/* Front Truck Cab w/ Windshield */}
      <path
        d={`M ${x + 104 * s} ${baseY - 34 * s} L ${x + 128 * s} ${baseY - 34 * s} L ${x + 136 * s} ${baseY - 17 * s} L ${x + 136 * s} ${baseY - 3 * s} L ${x + 104 * s} ${baseY - 3 * s} Z`}
        fill="#0284c7"
        stroke="#bae6fd"
        strokeWidth="1.1"
      />
      <polygon
        points={`${x + 112 * s},${baseY - 30 * s} ${x + 126 * s},${baseY - 30 * s} ${x + 132 * s},${baseY - 18 * s} ${x + 112 * s},${baseY - 18 * s}`}
        fill="#0f172a"
        stroke="#38bdf8"
        strokeWidth="0.7"
      />
      {/* Wheels */}
      {[22, 42, 120].map((wx) => (
        <g key={wx}>
          <circle cx={x + wx * s} cy={groundY - 7 * s} r={7.5 * s} fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <circle cx={x + wx * s} cy={groundY - 7 * s} r={3 * s} fill="#cbd5e1" />
        </g>
      ))}
    </g>
  );
};
