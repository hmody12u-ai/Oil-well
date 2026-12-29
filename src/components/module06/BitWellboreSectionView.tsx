import { Layers } from 'lucide-react';
import {
  BIT_PLAN_RECORDS,
  BIT_SECTIONS,
  BIT_SECTION_LIST,
} from '../../data/bucs151hModule06Data';
import type { BitSizeId, Module06AnimState } from '../../types/module06';
import { BitTagBadge } from './BitTagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

interface BitWellboreSectionViewProps {
  selectedSize: BitSizeId;
  onSelectSize: (id: BitSizeId) => void;
  anim: Module06AnimState;
  reducedMotion: boolean;
}

const SECTION_SHAPES: Record<
  BitSizeId,
  { path: string; width: number; badgeX: number; badgeY: number; labelX: number; labelY: number }
> = {
  '26': {
    path: 'M 95 28 L 95 72',
    width: 34,
    badgeX: 95,
    badgeY: 50,
    labelX: 165,
    labelY: 52,
  },
  '16': {
    path: 'M 95 72 L 95 162',
    width: 24,
    badgeX: 95,
    badgeY: 118,
    labelX: 165,
    labelY: 118,
  },
  '12-1/4': {
    path: 'M 95 162 L 95 214',
    width: 18,
    badgeX: 95,
    badgeY: 188,
    labelX: 165,
    labelY: 188,
  },
  '8-1/2': {
    path: 'M 95 214 C 95 272 135 304 235 304 L 315 304',
    width: 13,
    badgeX: 175,
    badgeY: 288,
    labelX: 182,
    labelY: 244,
  },
  '6': {
    path: 'M 315 304 L 455 304',
    width: 9,
    badgeX: 385,
    badgeY: 304,
    labelX: 385,
    labelY: 274,
  },
};

export function BitWellboreSectionView({
  selectedSize,
  onSelectSize,
  anim,
  reducedMotion,
}: BitWellboreSectionViewProps) {
  const activeSection = BIT_SECTIONS[selectedSize];
  const sectionBits = BIT_PLAN_RECORDS.filter((r) => r.sizeId === selectedSize);
  const pulse = reducedMotion ? 1 : 0.72 + Math.sin(anim.timeSec * 4) * 0.28;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-300" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Bit-Size &amp; Wellbore Section Visualization
              </h2>
              <BitTagBadge category="SOURCE DATA" compact />
              <BitTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-xs text-slate-400">
              Interactive telescoping borehole schematic using verified BUCS-151H section depth intervals. Trajectory geometry is schematic (not to scale). Click any section to inspect its planned bits.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BIT_SECTION_LIST.map((sec) => (
              <button
                key={sec.sizeId}
                type="button"
                onClick={() => onSelectSize(sec.sizeId)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  selectedSize === sec.sizeId
                    ? `${sec.accentBgClass} ${sec.accentTextClass} ${sec.accentBorderClass}`
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {sec.sizeDisplay}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* 2D Telescoping Wellbore SVG */}
          <div className="lg:col-span-7 bg-[#070d19] border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10.5px] font-mono-tech text-slate-400 px-1 pb-1">
              <span>BUCS-151H Schematic Wellbore (26&quot; → 6&quot;)</span>
              <span className="text-emerald-300">TD: 4,563.87 m MD</span>
            </div>
            <svg
              viewBox="0 0 510 388"
              className="w-full h-auto rounded-lg border border-slate-800/80"
              role="img"
              aria-label="Interactive 2D BUCS-151H telescoping wellbore section visualization"
            >
              <OilfieldSvgDefs prefix="m6" />

              {/* Dusk Sky, Desert Ridges & Gravel Pad */}
              <OilfieldBackdrop width={510} groundY={74} height={388} prefix="m6" />

              {/* Detailed Lattice Derrick centered over wellhead (x=95) */}
              <LatticeDerrick
                cx={95}
                baseY={74}
                topY={12}
                baseHalfW={20}
                topHalfW={8}
                bays={3}
                deckY={64}
                showPipeRack={false}
                prefix="m6"
              />
              <text x="148" y="64" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                RIG 70DB · Surface (0 m MD)
              </text>

              {/* Shifted Wellbore & Strata Group */}
              <g transform="translate(0, 46)">
                {/* Textured Geological Formation Bands */}
                {[
                  { y: 28, h: 44, fill: '#5d462e', pat: 'sand' },
                  { y: 72, h: 90, fill: '#3c434d', pat: 'shale' },
                  { y: 162, h: 52, fill: '#4f4a43', pat: 'limestone' },
                  { y: 214, h: 72, fill: '#433b52', pat: 'anhydrite' },
                  { y: 286, h: 56, fill: 'url(#m6-pay-zone)', pat: 'grainstone' },
                ].map((band) => (
                  <g key={band.y}>
                    <rect x="0" y={band.y} width="510" height={band.h} fill={band.fill} />
                    <rect x="0" y={band.y} width="510" height={band.h} fill={`url(#m6-${band.pat})`} />
                    <line x1="0" y1={band.y} x2="510" y2={band.y} stroke="#0f172a" strokeWidth="1" opacity="0.6" />
                  </g>
                ))}
                <line x1="0" y1="286" x2="510" y2="286" stroke="#fbbf24" strokeWidth="0.9" strokeDasharray="5 4" opacity="0.65" />

                {/* Horizon reference labels (right edge, clean margin) */}
                <text x="498" y="156" textAnchor="end" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace" opacity="0.78">
                  13-3/8&quot; Csg · ~2,178.7 m
                </text>
                <text x="498" y="208" textAnchor="end" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace" opacity="0.78">
                  9-5/8&quot; Csg · ~2,826.5 m
                </text>
                <text x="498" y="334" textAnchor="end" fill="#fef08a" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                  Horizontal Reservoir (4,203.59 – 4,563.87 m)
                </text>

                {/* Telescoping Hole Sections */}
                {BIT_SECTION_LIST.map((sec) => {
                  const shp = SECTION_SHAPES[sec.sizeId];
                  const isSel = sec.sizeId === selectedSize;
                  return (
                    <g
                      key={sec.sizeId}
                      className="cursor-pointer"
                      onClick={() => onSelectSize(sec.sizeId)}
                    >
                      {/* Outer halo on selection */}
                      {isSel && (
                        <path
                          d={shp.path}
                          fill="none"
                          stroke={sec.accentHex}
                          strokeWidth={shp.width + 11}
                          strokeLinecap="round"
                          opacity={0.3 * pulse}
                        />
                      )}
                      {/* Hole wall outer metallic casing sleeve */}
                      <path
                        d={shp.path}
                        fill="none"
                        stroke={isSel ? sec.accentHex : '#64748b'}
                        strokeWidth={shp.width + 1}
                        strokeLinecap="butt"
                      />
                      {/* Borehole inner fluid track */}
                      <path
                        d={shp.path}
                        fill="none"
                        stroke="#091322"
                        strokeWidth={Math.max(4, shp.width - 5)}
                        strokeLinecap="butt"
                      />
                      {/* Animated centerline circulation marker */}
                      <path
                        d={shp.path}
                        fill="none"
                        stroke={sec.accentHex}
                        strokeWidth={isSel ? 2.6 : 1.3}
                        strokeDasharray={isSel ? '8 8' : '4 10'}
                        strokeDashoffset={reducedMotion ? 0 : -anim.timeSec * 28}
                        opacity={isSel ? 0.95 : 0.45}
                      />
                      {/* Label callout with subtle readable scrim */}
                      <g>
                        <text
                          x={shp.labelX}
                          y={shp.labelY}
                          fill={isSel ? '#fef08a' : '#f1f5f9'}
                          fontSize={isSel ? '11.5' : '10'}
                          fontWeight="bold"
                          fontFamily="monospace"
                          textAnchor={sec.sizeId === '6' ? 'middle' : 'start'}
                        >
                          {sec.sizeDisplay} ({sec.depthIntervalDisplay})
                        </text>
                        <text
                          x={shp.labelX}
                          y={shp.labelY + 12}
                          fill="#cbd5e1"
                          fontSize="8.5"
                          fontFamily="sans-serif"
                          textAnchor={sec.sizeId === '6' ? 'middle' : 'start'}
                        >
                          {sec.casingSummary}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Landing Point / 7" Liner Shoe (shifted left so zero overlap with Horizontal label) */}
                <polygon points="315,296 323,304 315,312" fill="#22d3ee" stroke="#0f172a" strokeWidth="1" />
                <line x1="315" y1="312" x2="290" y2="326" stroke="#67e8f9" strokeWidth="1" strokeDasharray="2 2" />
                <text x="285" y="334" textAnchor="end" fill="#67e8f9" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                  7&quot; Shoe (~4,201 m)
                </text>

                {/* Planned TD marker */}
                <polygon points="455,295 466,304 455,313" fill="#fbbf24" stroke="#0f172a" strokeWidth="1" />
                <text x="455" y="290" textAnchor="middle" fill="#fef08a" fontSize="9" fontFamily="monospace" fontWeight="700">
                  TD
                </text>
              </g>
            </svg>
          </div>

          {/* Right Panel: Proportional Bit-Diameter Rings + Selected Section Details */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {/* Proportional Diameter Ring Comparison (scaled strictly to 26" down to 6") */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-white">Proportional Nominal Diameters</span>
                <span className="font-mono-tech text-[10px] text-slate-400">Scaled 26&quot; → 6&quot;</span>
              </div>
              <div className="flex items-center justify-center py-1">
                <svg
                  viewBox="0 0 220 175"
                  className="w-full max-w-[240px] h-auto"
                  role="img"
                  aria-label="Concentric proportional bit diameter comparison from 26 inches down to 6 inches"
                >
                  {BIT_SECTION_LIST.map((sec) => {
                    const r = (sec.diameterInches / 26) * 76;
                    const isSel = sec.sizeId === selectedSize;
                    return (
                      <circle
                        key={sec.sizeId}
                        cx="110"
                        cy="88"
                        r={r}
                        fill={isSel ? `${sec.accentHex}28` : 'none'}
                        stroke={sec.accentHex}
                        strokeWidth={isSel ? 3 : 1.5}
                        opacity={isSel ? 1 : 0.65}
                        className="cursor-pointer transition-all"
                        onClick={() => onSelectSize(sec.sizeId)}
                      />
                    );
                  })}
                  <text
                    x="110"
                    y="92"
                    textAnchor="middle"
                    fill={activeSection.accentHex}
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {activeSection.sizeDisplay}
                  </text>
                </svg>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-mono-tech">
                {BIT_SECTION_LIST.map((sec) => (
                  <button
                    key={sec.sizeId}
                    type="button"
                    onClick={() => onSelectSize(sec.sizeId)}
                    className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                      sec.sizeId === selectedSize
                        ? 'border-white/50 text-white bg-slate-800'
                        : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-1"
                      style={{ backgroundColor: sec.accentHex }}
                    />
                    {sec.sizeDisplay}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Section Summary */}
            <div className={`bg-slate-950 border ${activeSection.accentBorderClass} rounded-xl p-3.5 space-y-2 flex-1`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className={`text-sm font-extrabold ${activeSection.accentTextClass}`}>
                  {activeSection.title}
                </h3>
                <span className="font-mono-tech text-[11px] text-slate-300">
                  {activeSection.depthIntervalDisplay}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeSection.drillingContext}
              </p>
              <div className="text-[11px] text-slate-400">
                <strong className="text-slate-200">Casing / Liner:</strong>{' '}
                {activeSection.casingSummary}
              </div>
              <div className="space-y-1.5 pt-1 border-t border-slate-800">
                <div className="text-[10.5px] font-semibold text-slate-400">
                  Planned Bits in This Section ({sectionBits.length} source{' '}
                  {sectionBits.length === 1 ? 'record' : 'records'}):
                </div>
                {sectionBits.map((b) => (
                  <div
                    key={b.id}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-9 h-9 rounded border border-slate-700 shrink-0 flex items-center justify-center p-0.5 ${
                          b.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'
                        }`}
                      >
                        <img
                          src={b.photoPath}
                          alt={b.photoAlt}
                          className="max-h-7 max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{b.model}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {b.type} · IADC {b.iadcCode} · {b.manufacturer}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tech text-xs font-bold text-emerald-300 shrink-0">
                      Qty {b.plannedQuantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
