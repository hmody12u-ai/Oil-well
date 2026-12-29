import type { M14SectionId } from '../../types/module14';

interface DrillingSection2DProps {
  sectionId: Exclude<M14SectionId, 'pre-spud'>;
  timeSec: number;
  stepIndex: number;
  showLabels: boolean;
}

const SECTION_GEOM: Record<
  Exclude<M14SectionId, 'pre-spud'>,
  {
    plannedTd: string;
    depthNum: number;
    prevShoe?: string;
    bitLabel: string;
    casingLabel: string;
    fluidLabel: string;
    riskLabel: string;
    holeHalfW: number;
    casingHalfW: number;
    isDirectional?: boolean;
    isHorizontal?: boolean;
    hasDvCollar?: boolean;
    accent: string;
  }
> = {
  'sec-26': {
    plannedTd: '121 m MD (prose: 120 m)',
    depthNum: 121,
    bitLabel: '26" Bit',
    casingLabel: '20" Surface Casing',
    fluidLabel: 'Hydrated Bentonite',
    riskLabel: 'Upper Fars collapse awareness',
    holeHalfW: 66,
    casingHalfW: 52,
    accent: '#f59e0b',
  },
  'sec-16': {
    plannedTd: '2178.7 m MD',
    depthNum: 2178.7,
    prevShoe: '20" Shoe (~121 m)',
    bitLabel: '16" Bit',
    casingLabel: '13-3/8" Casing (2177.7 m)',
    fluidLabel: 'BH-KSM Inhibited',
    riskLabel: 'Hole cleaning & shale stability',
    holeHalfW: 52,
    casingHalfW: 40,
    accent: '#10b981',
  },
  'sec-12-14': {
    plannedTd: '2826.5 m MD',
    depthNum: 2826.5,
    prevShoe: '13-3/8" Shoe (2177.7 m)',
    bitLabel: '12-1/4" Bit',
    casingLabel: '9-5/8" Casing + DV Collar',
    fluidLabel: 'Salt-Aware Fluid',
    riskLabel: 'Salt/anhydrite sticking · MB1 0.6–0.8 m',
    holeHalfW: 42,
    casingHalfW: 32,
    hasDvCollar: true,
    accent: '#f97316',
  },
  'sec-8-12': {
    plannedTd: '4203.59 m MD / 3844.7 m TVD',
    depthNum: 4203.59,
    prevShoe: '9-5/8" Shoe (2826.3 m)',
    bitLabel: '8-1/2" Bit + MWD/Motor',
    casingLabel: '7" Liner (~2676 m–4201 m)',
    fluidLabel: 'Loss-Aware Fluid',
    riskLabel: 'Jeribe–Jaddala lost circulation',
    holeHalfW: 32,
    casingHalfW: 24,
    isDirectional: true,
    accent: '#a78bfa',
  },
  'sec-6': {
    plannedTd: '4563.87 m MD / 3850.7 m TVD',
    depthNum: 4563.87,
    prevShoe: '7" Liner Shoe (~4201 m)',
    bitLabel: '6" Horizontal BHA + LWD',
    casingLabel: 'Perforated Liner Concept (TBD)',
    fluidLabel: 'Solid-Free Drill-In',
    riskLabel: 'Reservoir protection & H₂S awareness',
    holeHalfW: 24,
    casingHalfW: 16,
    isHorizontal: true,
    accent: '#22d3ee',
  },
};

export function DrillingSection2D({
  sectionId,
  timeSec,
  stepIndex,
  showLabels,
}: DrillingSection2DProps) {
  const g = SECTION_GEOM[sectionId];
  const bitProgress = stepIndex === 0 ? 0.35 + ((Math.sin(timeSec * 0.9) + 1) * 0.3) : stepIndex === 1 ? 0.88 : 1;
  const isCasingPhase = stepIndex >= 2;
  const isCementPhase = stepIndex >= 3;
  const dashFlow = -timeSec * 40;
  const spinX = Math.sin(timeSec * 14) * 5;

  // Directional / Horizontal trajectory rendering (8-1/2" and 6")
  if (g.isDirectional || g.isHorizontal) {
    const pathD = g.isHorizontal
      ? 'M 190 48 L 190 155 Q 190 250 320 278 L 725 282'
      : 'M 190 48 L 190 175 Q 190 255 340 275 L 555 278';

    const bitX = g.isHorizontal ? 320 + bitProgress * 395 : 190 + bitProgress * 355;
    const bitY = g.isHorizontal ? 278 : bitProgress < 0.35 ? 60 + bitProgress * 330 : 272;

    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <svg
          viewBox="0 0 880 370"
          className="w-full h-auto block"
          role="img"
          aria-label={`Animated 2D engineering cross-section for ${g.bitLabel} trajectory`}
        >
          {/* Strata bands */}
          <rect x="0" y="0" width="880" height="115" fill="#1e293b" />
          <rect x="0" y="115" width="880" height="100" fill="#292524" />
          <rect x="0" y="215" width="880" height="45" fill="#3b2f2f" />
          <rect x="0" y="260" width="880" height="110" fill={g.isHorizontal ? '#064e3b' : '#1e3a5f'} fillOpacity="0.45" />
          {/* Surface datum */}
          <line x1="0" y1="48" x2="880" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <rect x="166" y="32" width="48" height="16" rx="2" fill="#ef4444" stroke="#0f172a" />

          {/* Borehole Wall */}
          <path d={pathD} fill="none" stroke="#0f172a" strokeWidth={g.holeHalfW * 1.45} strokeLinecap="round" />

          {/* Cement Sheath when cementing step active */}
          {isCementPhase && (
            <path d={pathD} fill="none" stroke="#cbd5e1" strokeOpacity="0.65" strokeWidth={g.holeHalfW * 1.25} strokeLinecap="round" />
          )}

          {/* Previous casing overlay (vertical 9-5/8" section) */}
          <path d="M 190 48 L 190 155" fill="none" stroke="#64748b" strokeWidth="36" />
          <path d="M 190 48 L 190 155" fill="none" stroke="#0f172a" strokeWidth="26" />

          {/* Liner / Perforated Liner Concept */}
          {isCasingPhase && (
            <path
              d={g.isHorizontal ? 'M 420 279 L 718 282' : 'M 190 120 L 190 175 Q 190 255 340 275 L 548 278'}
              fill="none"
              stroke={g.accent}
              strokeWidth={g.isHorizontal ? 16 : 20}
              strokeDasharray={g.isHorizontal ? '10 6' : undefined}
            />
          )}

          {/* Animated Fluid / Cuttings Flow */}
          <path
            d={pathD}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="4.5"
            strokeDasharray="10 10"
            strokeDashoffset={dashFlow}
          />
          {/* Returning cuttings dots */}
          {[0, 1, 2, 3, 4].map((i) => {
            const u = ((timeSec * 0.22 + i * 0.2) % 1);
            const cx = g.isHorizontal ? 710 - u * 515 : 535 - u * 340;
            const cy = cx < 245 ? 120 + (cx - 190) * 2.1 : 276 - Math.sin(u * Math.PI * 6) * 4;
            return <circle key={i} cx={Math.max(190, cx)} cy={Math.min(284, cy)} r="2.8" fill="#fbbf24" />;
          })}

          {/* Liner Hanger & Packer Markers (for 8-1/2") */}
          {g.isDirectional && (
            <g>
              <rect x="172" y="116" width="36" height="12" rx="2" fill="#f59e0b" stroke="#0f172a" />
              <circle cx="190" cy="134" r="6" fill="#34d399" stroke="#0f172a" />
            </g>
          )}

          {/* Animated Drill Bit / BHA Head */}
          {!isCasingPhase && (
            <g transform={`translate(${bitX}, ${bitY})`}>
              <circle r="10" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
              <line x1={-6} y1={spinX * 0.5} x2={6} y2={-spinX * 0.5} stroke="#0f172a" strokeWidth="2.5" />
            </g>
          )}

          {/* MD vs TVD Guide Lines */}
          <line x1="115" y1="48" x2="115" y2="282" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="115" y1="282" x2="725" y2="282" stroke="#22d3ee" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.6" />
          <text x="108" y="170" fill="#fde68a" fontSize="9.5" textAnchor="end" fontFamily="monospace">
            TVD: {g.isHorizontal ? '3850.7 m' : '3844.7 m'}
          </text>
          <text x="455" y="318" fill="#67e8f9" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="700">
            PLANNED TD: {g.plannedTd}
          </text>

          {/* Top Info Pill */}
          <rect x="16" y="12" width="315" height="24" rx="6" fill="#0f172a" stroke="#334155" />
          <text x="26" y="28" fill="#e2e8f0" fontSize="10" fontWeight="700" fontFamily="monospace">
            {g.bitLabel} · Fluid: {g.fluidLabel}
          </text>

          {/* Risk Banner */}
          <rect x="540" y="12" width="324" height="24" rx="6" fill="#450a0a" fillOpacity="0.65" stroke="#f43f5e" strokeOpacity="0.5" />
          <text x="552" y="28" fill="#fecaca" fontSize="9.5" fontWeight="600">
            Awareness: {g.riskLabel}
          </text>

          {showLabels && (
            <g fontSize="9.5" fontWeight="600" fill="#e2e8f0">
              <text x="234" y="90">Previous Casing</text>
              {g.isDirectional && (
                <>
                  <text x="220" y="126" fill="#fde68a">7&quot; Liner Hanger (~2676 m)</text>
                  <text x="220" y="142" fill="#6ee7b7">Packer Seal Concept</text>
                  <text x="172" y="198" textAnchor="end" fill="#c4b5fd">KOP ~3350 m</text>
                  <text x="285" y="236" fill="#c4b5fd">Build ~45–50°</text>
                  <text x="565" y="274" fill="#a78bfa">Landing Pt</text>
                </>
              )}
              {g.isHorizontal && (
                <>
                  <text x="415" y="246" fill="#67e8f9">7&quot; Liner Shoe (~4201 m MD)</text>
                  <text x="595" y="346" textAnchor="middle" fill="#6ee7b7">
                    Horizontal Reservoir Pay Zone (Perforated Liner Concept TBD)
                  </text>
                </>
              )}
            </g>
          )}
        </svg>
      </div>
    );
  }

  // Vertical Hole Sections: 26"/20", 16"/13-3/8", 12-1/4"/9-5/8"
  const holeTop = 76;
  const holeBottom = 326;
  const currentBitY = holeTop + 26 + bitProgress * (holeBottom - holeTop - 42);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
      <svg
        viewBox="0 0 880 370"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animated 2D engineering cross-section for ${g.bitLabel}`}
      >
        {/* Formation strata */}
        <rect x="0" y="0" width="880" height="76" fill="#0f172a" />
        <rect x="0" y="76" width="880" height="86" fill="#1e293b" />
        <rect x="0" y="162" width="880" height="86" fill="#292524" />
        <rect x="0" y="248" width="880" height="122" fill="#1f2937" />
        <line x1="0" y1="76" x2="880" y2="76" stroke="#94a3b8" strokeWidth="2" />

        {/* Wellhead BOP silhouette */}
        <rect x="410" y="42" width="60" height="34" rx="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="402" y="66" width="76" height="10" rx="2" fill="#94a3b8" />

        {/* Borehole cavity */}
        <rect
          x={440 - g.holeHalfW}
          y={holeTop}
          width={g.holeHalfW * 2}
          height={holeBottom - holeTop}
          rx="6"
          fill="#0b1120"
          stroke={g.accent}
          strokeWidth="1.8"
        />

        {/* Annular Cement Sheath (when cementing phase active) */}
        {isCementPhase && (
          <g fill="#cbd5e1" fillOpacity="0.65">
            <rect
              x={440 - g.holeHalfW + 2}
              y={holeTop}
              width={g.holeHalfW - g.casingHalfW - 2}
              height={holeBottom - holeTop - 6}
            />
            <rect
              x={440 + g.casingHalfW}
              y={holeTop}
              width={g.holeHalfW - g.casingHalfW - 2}
              height={holeBottom - holeTop - 6}
            />
          </g>
        )}

        {/* Casing string (when casing/cementing phase active) */}
        {isCasingPhase && (
          <g>
            <rect x={440 - g.casingHalfW} y={holeTop} width="8" height={holeBottom - holeTop - 10} fill="#e2e8f0" stroke="#0f172a" />
            <rect x={440 + g.casingHalfW - 8} y={holeTop} width="8" height={holeBottom - holeTop - 10} fill="#e2e8f0" stroke="#0f172a" />
            {/* Float shoe triangles */}
            <polygon points={`${440 - g.casingHalfW},${holeBottom - 16} ${440 - g.casingHalfW + 10},${holeBottom - 6} ${440 - g.casingHalfW},${holeBottom - 6}`} fill="#fbbf24" />
            <polygon points={`${440 + g.casingHalfW},${holeBottom - 16} ${440 + g.casingHalfW - 10},${holeBottom - 6} ${440 + g.casingHalfW},${holeBottom - 6}`} fill="#fbbf24" />
            {/* Optional DV Stage Collar for 12-1/4" */}
            {g.hasDvCollar && (
              <rect x={440 - g.casingHalfW - 5} y="182" width={(g.casingHalfW + 5) * 2} height="16" rx="2" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
            )}
          </g>
        )}

        {/* Drillstring & circulating mud arrows */}
        {!isCasingPhase && (
          <g>
            <rect x="433" y="20" width="14" height={currentBitY - 20} fill="#64748b" stroke="#0f172a" />
            {/* Inside mud downward flow */}
            <line
              x1="440"
              y1="28"
              x2="440"
              y2={currentBitY - 6}
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeDasharray="8 8"
              strokeDashoffset={dashFlow}
            />
            {/* Annular upward return flow */}
            <line
              x1={440 - g.holeHalfW + 8}
              y1={currentBitY}
              x2={440 - g.holeHalfW + 8}
              y2={holeTop + 8}
              stroke="#f59e0b"
              strokeWidth="3"
              strokeDasharray="6 8"
              strokeDashoffset={dashFlow}
            />
            <line
              x1={440 + g.holeHalfW - 8}
              y1={currentBitY}
              x2={440 + g.holeHalfW - 8}
              y2={holeTop + 8}
              stroke="#f59e0b"
              strokeWidth="3"
              strokeDasharray="6 8"
              strokeDashoffset={dashFlow}
            />
            {/* Returning Cuttings Particles */}
            {[0, 1, 2, 3].map((i) => {
              const py = currentBitY - ((timeSec * 42 + i * 48) % Math.max(24, currentBitY - holeTop - 10));
              const side = i % 2 === 0 ? -1 : 1;
              return <circle key={i} cx={440 + side * (g.holeHalfW - 9)} cy={py} r="2.8" fill="#fde68a" />;
            })}
            {/* Rotating Drilling Bit */}
            <polygon
              points={`${440 - 18},${currentBitY} ${440 + 18},${currentBitY} ${440 + 14},${currentBitY + 18} ${440 - 14},${currentBitY + 18}`}
              fill={g.accent}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <line
              x1={440 - 10 + spinX}
              y1={currentBitY + 9}
              x2={440 + 10 - spinX}
              y2={currentBitY + 9}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* Depth Indicator Bar */}
        <line x1="250" y1={holeTop} x2="250" y2={holeBottom} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="242" y1={holeTop} x2="258" y2={holeTop} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="242" y1={holeBottom} x2="258" y2={holeBottom} stroke={g.accent} strokeWidth="2" />
        <text x="234" y={holeTop + 4} fill="#94a3b8" fontSize="9.5" textAnchor="end" fontFamily="monospace">
          Surface
        </text>
        <text x="234" y={holeBottom + 4} fill={g.accent} fontSize="10" fontWeight="700" textAnchor="end" fontFamily="monospace">
          {g.plannedTd}
        </text>

        {/* Top Info Pill */}
        <rect x="16" y="14" width="310" height="24" rx="6" fill="#0f172a" stroke="#334155" />
        <text x="26" y="30" fill="#e2e8f0" fontSize="10" fontWeight="700" fontFamily="monospace">
          {g.bitLabel} · Fluid: {g.fluidLabel}
        </text>

        {/* Risk Banner */}
        <rect x="546" y="14" width="318" height="24" rx="6" fill="#450a0a" fillOpacity="0.65" stroke="#f43f5e" strokeOpacity="0.5" />
        <text x="558" y="30" fill="#fecaca" fontSize="9.5" fontWeight="600">
          Awareness: {g.riskLabel}
        </text>

        {/* Labels */}
        {showLabels && (
          <g fontSize="10" fontWeight="600" fill="#e2e8f0">
            <text x={440 + g.holeHalfW + 24} y="62" fill="#fca5a5">Surface BOP / Wellhead</text>
            <text x={440 + g.holeHalfW + 24} y="128" fill="#cbd5e1">
              {isCasingPhase ? g.casingLabel : 'Open-Hole Borehole'}
            </text>
            {g.hasDvCollar && isCasingPhase && (
              <text x={440 + g.holeHalfW + 24} y="194" fill="#fde68a">DV Stage Collar (2-Stage Cementing)</text>
            )}
            <text x={440 + g.holeHalfW + 24} y={holeBottom - 10} fill={g.accent}>
              {isCementPhase ? 'Cement Sheath + Shoe' : isCasingPhase ? 'Casing Shoe Position' : `Active Bit (${g.bitLabel})`}
            </text>
            {g.prevShoe && (
              <text x={440 - g.holeHalfW - 24} y="102" textAnchor="end" fill="#94a3b8">
                Above: {g.prevShoe}
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
