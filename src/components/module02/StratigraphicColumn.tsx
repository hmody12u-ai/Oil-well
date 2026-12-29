import { useState } from 'react';
import { AlertTriangle, Layers, Sparkles } from 'lucide-react';
import {
  MISHRIF_PAY_ZONES,
  STRATIGRAPHIC_FORMATIONS,
} from '../../data/bucs151hModule02Data';
import type { GeoAnimState, LithologyPatternType } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface StratigraphicColumnProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

type Selection =
  | { kind: 'formation'; id: string }
  | { kind: 'zone'; id: string };

const PATTERN_MAP: Record<LithologyPatternType, string> = {
  sandstone_evaporite: 'url(#patSandEvap)',
  evaporite_shale: 'url(#patEvapShale)',
  limestone: 'url(#patLimestone)',
  mudstone: 'url(#patMudstone)',
  packstone: 'url(#patPackstone)',
  grainstone: 'url(#patGrainstone)',
  wackestone: 'url(#patWackestone)',
  mixed_packstone_mudstone: 'url(#patMixedMc1)',
  shale_sand: 'url(#patShaleSand)',
};

export function StratigraphicColumn({ anim, reducedMotion }: StratigraphicColumnProps) {
  const [selection, setSelection] = useState<Selection>({ kind: 'zone', id: 'zone-mb21' });
  const phase = reducedMotion ? 0 : anim.timeSec;
  const shimmer = 0.5 + 0.5 * Math.sin(phase * 3.0);

  const activeFormation =
    selection.kind === 'formation'
      ? STRATIGRAPHIC_FORMATIONS.find((f) => f.id === selection.id)
      : undefined;
  const activeZone =
    selection.kind === 'zone'
      ? MISHRIF_PAY_ZONES.find((z) => z.id === selection.id)
      : undefined;

  // Fixed schematic row layout (illustrative column heights — NOT scaled thickness)
  const formRows = [
    { item: STRATIGRAPHIC_FORMATIONS[0], y: 58, h: 52 },  // Upper Fars
    { item: STRATIGRAPHIC_FORMATIONS[1], y: 110, h: 74 }, // Lower Fars
    { item: STRATIGRAPHIC_FORMATIONS[2], y: 184, h: 50 }, // Jeribe
    { item: STRATIGRAPHIC_FORMATIONS[3], y: 234, h: 48 }, // Upper Asmari (oil show note)
    { item: STRATIGRAPHIC_FORMATIONS[4], y: 282, h: 114 }, // Mishrif Target Reservoir
    { item: STRATIGRAPHIC_FORMATIONS[5], y: 396, h: 54 }, // Nahr Umr
  ];

  let zoneCursorY = 58;
  const zoneRows = MISHRIF_PAY_ZONES.map((z) => {
    const h = z.relativeThickness * 1.12;
    const row = { item: z, y: zoneCursorY, h };
    zoneCursorY += h;
    return row;
  });

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              Visual 3 — Interactive Geological Stratigraphic Column &amp; Mishrif Pay-Zone Breakout
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any formation or Mishrif pay zone (MA–MC2) to inspect source lithology description. Patterns are illustrative, not core images.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataTagText category="SOURCE INFORMATION" compact />
          <span className="text-slate-600">·</span>
          <DataTagText category="CONCEPTUAL" />
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Multi-column Drafting Sheet SVG (inspired by attached stratigraphic column Screenshot b6f3d51f) */}
        <div className="xl:col-span-8 bg-[#fcfbf7] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
          <svg
            viewBox="0 0 820 536"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Interactive BUCS-151H stratigraphic column with zoomed Mishrif MA to MC2 pay-zone breakout"
          >
            <defs>
              {/* Limestone brick pattern */}
              <pattern id="patLimestone" width="24" height="14" patternUnits="userSpaceOnUse">
                <rect width="24" height="14" fill="#bae6fd" />
                <path d="M 0 7 L 24 7 M 0 14 L 24 14 M 12 0 L 12 7 M 0 7 L 0 14 M 24 7 L 24 14" stroke="#0369a1" strokeWidth="0.8" fill="none" />
              </pattern>

              {/* Mudstone dense fine-bedding pattern */}
              <pattern id="patMudstone" width="20" height="10" patternUnits="userSpaceOnUse">
                <rect width="20" height="10" fill="#cbd5e1" />
                <line x1="2" y1="3" x2="10" y2="3" stroke="#334155" strokeWidth="1" />
                <line x1="12" y1="7" x2="19" y2="7" stroke="#334155" strokeWidth="1" />
                <line x1="0" y1="9.5" x2="20" y2="9.5" stroke="#475569" strokeWidth="0.6" />
              </pattern>

              {/* Packstone mixed grains + limestone bricks */}
              <pattern id="patPackstone" width="18" height="16" patternUnits="userSpaceOnUse">
                <rect width="18" height="16" fill="#a7f3d0" />
                <circle cx="4" cy="4" r="1.4" fill="#047857" opacity="0.8" />
                <circle cx="12" cy="5" r="1.8" fill="#065f46" opacity="0.7" />
                <circle cx="8" cy="12" r="1.5" fill="#047857" opacity="0.8" />
                <circle cx="15" cy="13" r="1.1" fill="#065f46" opacity="0.75" />
                <line x1="0" y1="8" x2="18" y2="8" stroke="#047857" strokeWidth="0.6" strokeOpacity="0.6" />
              </pattern>

              {/* Grainstone coarse golden-carbonate ooid/grain dots */}
              <pattern id="patGrainstone" width="14" height="14" patternUnits="userSpaceOnUse">
                <rect width="14" height="14" fill="#fde68a" />
                <circle cx="3.5" cy="3.5" r="2.1" fill="#f59e0b" fillOpacity="0.65" stroke="#92400e" strokeWidth="0.6" />
                <circle cx="10.5" cy="4" r="1.8" fill="#fbbf24" fillOpacity="0.7" stroke="#92400e" strokeWidth="0.6" />
                <circle cx="7" cy="10.5" r="2.2" fill="#f59e0b" fillOpacity="0.6" stroke="#92400e" strokeWidth="0.6" />
                <circle cx="1.5" cy="11.5" r="1.1" fill="#92400e" fillOpacity="0.5" />
              </pattern>

              {/* Wackestone mud matrix with floating sparse grains */}
              <pattern id="patWackestone" width="22" height="14" patternUnits="userSpaceOnUse">
                <rect width="22" height="14" fill="#fef3c7" />
                <line x1="1" y1="7" x2="9" y2="7" stroke="#b45309" strokeWidth="0.7" />
                <line x1="13" y1="12" x2="21" y2="12" stroke="#b45309" strokeWidth="0.7" />
                <circle cx="6" cy="3.5" r="1.5" fill="#d97706" fillOpacity="0.75" />
                <circle cx="16" cy="6" r="1.7" fill="#d97706" fillOpacity="0.75" />
              </pattern>

              {/* Mixed MC1 (packstone upper / mudstone lower) */}
              <pattern id="patMixedMc1" width="18" height="24" patternUnits="userSpaceOnUse">
                <rect width="18" height="12" fill="#99f6e4" />
                <circle cx="5" cy="4" r="1.5" fill="#0f766e" />
                <circle cx="13" cy="8" r="1.6" fill="#0f766e" />
                <rect y="12" width="18" height="12" fill="#cbd5e1" />
                <line x1="2" y1="16" x2="10" y2="16" stroke="#334155" strokeWidth="0.9" />
                <line x1="10" y1="21" x2="17" y2="21" stroke="#334155" strokeWidth="0.9" />
              </pattern>

              {/* Upper Fars sandstone / evaporite */}
              <pattern id="patSandEvap" width="16" height="16" patternUnits="userSpaceOnUse">
                <rect width="16" height="16" fill="#f3d9a4" />
                <circle cx="3" cy="4" r="0.9" fill="#92400e" />
                <circle cx="10" cy="3" r="0.9" fill="#92400e" />
                <circle cx="7" cy="9" r="0.9" fill="#92400e" />
                <circle cx="13" cy="11" r="0.9" fill="#92400e" />
                <circle cx="4" cy="13" r="0.9" fill="#92400e" />
              </pattern>

              {/* Lower Fars evaporite/anhydrite */}
              <pattern id="patEvapShale" width="22" height="14" patternUnits="userSpaceOnUse">
                <rect width="22" height="14" fill="#e9d5ff" />
                <path d="M 3 3 L 7 11 M 7 3 L 3 11 M 14 4 L 18 10 M 18 4 L 14 10" stroke="#7e22ce" strokeWidth="0.8" />
                <line x1="0" y1="13.5" x2="22" y2="13.5" stroke="#6b21a8" strokeWidth="0.6" />
              </pattern>

              {/* Nahr Umr shale / sand */}
              <pattern id="patShaleSand" width="20" height="12" patternUnits="userSpaceOnUse">
                <rect width="20" height="12" fill="#cbd5e1" />
                <line x1="0" y1="4" x2="12" y2="4" stroke="#334155" strokeWidth="1" />
                <line x1="8" y1="9" x2="20" y2="9" stroke="#334155" strokeWidth="1" />
                <circle cx="16" cy="4" r="0.8" fill="#475569" />
              </pattern>
            </defs>

            {/* Outer Drafting Frame */}
            <rect x="14" y="16" width="440" height="434" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />

            {/* Column Headers */}
            <g fill="#f1f5f9" stroke="#334155" strokeWidth="1">
              <rect x="14" y="16" width="52" height="42" />
              <rect x="66" y="16" width="136" height="42" />
              <rect x="202" y="16" width="106" height="42" />
              <rect x="308" y="16" width="146" height="42" />
            </g>
            <g fontSize="9.5" fontWeight="800" fill="#0f172a" textAnchor="middle">
              <text x="40" y="34">ORDER</text>
              <text x="40" y="47" fontSize="8" fontWeight="600" fill="#64748b">(Sec. 2.1)</text>
              <text x="134" y="40">FORMATION</text>
              <text x="255" y="34">LITHOLOGY</text>
              <text x="255" y="47" fontSize="7.5" fontWeight="600" fill="#64748b">(Illustrative)</text>
              <text x="381" y="40">SOURCE NOTE</text>
            </g>

            {/* Formation Rows */}
            {formRows.map(({ item, y, h }) => {
              const isSelected = selection.kind === 'formation' && selection.id === item.id;
              const isMishrif = item.id === 'mishrif-target';
              return (
                <g
                  key={item.id}
                  onClick={() => setSelection({ kind: 'formation', id: item.id })}
                  className="cursor-pointer"
                >
                  <rect
                    x="14"
                    y={y}
                    width="52"
                    height={h}
                    fill={isSelected ? '#fef3c7' : isMishrif ? '#ecfdf5' : '#ffffff'}
                    stroke="#334155"
                    strokeWidth="0.9"
                  />
                  <rect
                    x="66"
                    y={y}
                    width="136"
                    height={h}
                    fill={isSelected ? '#fef3c7' : isMishrif ? '#ecfdf5' : '#ffffff'}
                    stroke="#334155"
                    strokeWidth="0.9"
                  />
                  <rect
                    x="202"
                    y={y}
                    width="106"
                    height={h}
                    fill={PATTERN_MAP[item.pattern]}
                    stroke={isSelected ? '#b45309' : '#334155'}
                    strokeWidth={isSelected ? 2.2 : 0.9}
                  />
                  <rect
                    x="308"
                    y={y}
                    width="146"
                    height={h}
                    fill={isSelected ? '#fef3c7' : isMishrif ? '#ecfdf5' : '#ffffff'}
                    stroke="#334155"
                    strokeWidth="0.9"
                  />

                  <text x="40" y={y + h / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#334155" className="font-mono-tech">
                    {item.id === 'asmari-note' ? 'Note' : item.orderIndex}
                  </text>

                  <text x="76" y={y + h / 2 - 4} fontSize="10" fontWeight="800" fill="#0f172a">
                    {item.id === 'asmari-note'
                      ? 'Upper Asmari'
                      : item.id === 'mishrif-target'
                        ? 'Cretaceous Mishrif'
                        : item.name.replace(' Formation', '')}
                  </text>
                  <text x="76" y={y + h / 2 + 10} fontSize="8.5" fontWeight="600" fill={isMishrif ? '#047857' : '#64748b'}>
                    {item.id === 'lower-fars'
                      ? '5 lithological members'
                      : item.id === 'asmari-note'
                        ? 'Oil show (non-commercial)'
                        : item.id === 'mishrif-target'
                          ? 'MAIN TARGET RESERVOIR'
                          : 'Formation'}
                  </text>

                  <text x="317" y={y + h / 2 - 4} fontSize="8.5" fontWeight="700" fill={item.verificationFlag ? '#b45309' : '#334155'}>
                    {item.id === 'upper-fars' && 'Overview order #1'}
                    {item.id === 'lower-fars' && 'Names not specified'}
                    {item.id === 'jeribe' && 'Overview order #3'}
                    {item.id === 'asmari-note' && 'Verify exact depth order'}
                    {item.id === 'mishrif-target' && '7 Pay Zones: MA–MC2 →'}
                    {item.id === 'nahr-umr' && 'Overview order #4'}
                  </text>
                  <text x="317" y={y + h / 2 + 9} fontSize="7.8" fill="#64748b">
                    {item.id === 'lower-fars' && 'mb1 anhydrite / gas-cut flag'}
                    {item.id === 'asmari-note' && 'Non-commercial at present'}
                    {item.id === 'mishrif-target' && 'Carbonate target interval'}
                  </text>

                  {isSelected && (
                    <rect
                      x="14"
                      y={y}
                      width="440"
                      height={h}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2.8"
                    />
                  )}
                </g>
              );
            })}

            {/* Drafting breakout leader lines from Mishrif to zoomed pay-zone column */}
            <polygon
              points="454,282 512,58 512,428 454,396"
              fill="#fef3c7"
              fillOpacity="0.35"
              stroke="#b45309"
              strokeWidth="1.2"
              strokeDasharray="5 3"
            />

            {/* Zoomed Mishrif 7-Zone Breakout Column */}
            <rect x="512" y="16" width="292" height="412" fill="#ffffff" stroke="#92400e" strokeWidth="1.8" />
            <rect x="512" y="16" width="292" height="42" fill="#fef3c7" stroke="#92400e" strokeWidth="1" />
            <text x="658" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#78350f">
              MISHRIF PAY ZONES (7 INTERVALS)
            </text>
            <text x="658" y="48" textAnchor="middle" fontSize="8" fontWeight="600" fill="#92400e">
              Schematic heights — click any zone
            </text>

            {zoneRows.map(({ item, y, h }) => {
              const isSelected = selection.kind === 'zone' && selection.id === item.id;
              return (
                <g
                  key={item.id}
                  onClick={() => setSelection({ kind: 'zone', id: item.id })}
                  className="cursor-pointer"
                >
                  {/* Zone lithology swatch */}
                  <rect
                    x="512"
                    y={y}
                    width="96"
                    height={h}
                    fill={PATTERN_MAP[item.pattern]}
                    stroke="#334155"
                    strokeWidth="0.9"
                  />
                  {/* Main pay zone glow pulse */}
                  {item.isMainPayZone && (
                    <rect
                      x="512"
                      y={y}
                      width="292"
                      height={h}
                      fill="#fbbf24"
                      fillOpacity={0.1 + shimmer * 0.16}
                    />
                  )}
                  {/* Zone code & summary column */}
                  <rect
                    x="608"
                    y={y}
                    width="196"
                    height={h}
                    fill={isSelected ? '#fef3c7' : item.isMainPayZone ? '#fffbeb' : '#ffffff'}
                    stroke="#334155"
                    strokeWidth="0.9"
                  />
                  <text
                    x="620"
                    y={y + h / 2 - (item.isMainPayZone ? 5 : 2)}
                    fontSize={item.isMainPayZone ? '13.5' : '11.5'}
                    fontWeight="800"
                    fill={item.isMainPayZone ? '#92400e' : '#0f172a'}
                    className="font-mono-tech"
                  >
                    {item.code}
                  </text>
                  {item.isMainPayZone && (
                    <g transform="translate(674, 0)">
                      <rect x="0" y={y + h / 2 - 18} width="118" height="17" rx="3" fill="#b45309" />
                      <text x="59" y={y + h / 2 - 6.5} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fef3c7">
                        MAIN PAY ZONE ★
                      </text>
                    </g>
                  )}
                  <text x="620" y={y + h / 2 + 12} fontSize="8.2" fontWeight="600" fill="#475569">
                    {item.code === 'MA' && 'Compact limestone + packstone'}
                    {item.code === 'MB11' && 'Mudstone + thin wackestone'}
                    {item.code === 'MB12' && 'Mudstone'}
                    {item.code === 'MB21' && 'Grainstone & packstone (BUCS-151H)'}
                    {item.code === 'MB22' && 'Compact mudstone'}
                    {item.code === 'MC1' && 'Upper packstone / lower mudstone'}
                    {item.code === 'MC2' && 'Mainly packstone'}
                  </text>

                  {/* Active indicator bar */}
                  {isSelected && (
                    <>
                      <rect
                        x="512"
                        y={y}
                        width="292"
                        height={h}
                        fill="none"
                        stroke="#b45309"
                        strokeWidth="3"
                      />
                      <polygon
                        points={`501,${y + h / 2 - 6} 512,${y + h / 2} 501,${y + h / 2 + 6}`}
                        fill="#dc2626"
                      />
                    </>
                  )}
                </g>
              );
            })}

            {/* Bottom Lithology Pattern Legend */}
            <rect x="14" y="460" width="790" height="62" rx="5" fill="#ffffff" stroke="#334155" strokeWidth="1.2" />
            <text x="26" y="476" fontSize="9.5" fontWeight="800" fill="#0f172a">
              ILLUSTRATIVE LITHOLOGY LEGEND (Schematic Patterns — Not Measured Core Images)
            </text>
            {[
              { pat: 'url(#patLimestone)', label: 'Limestone' },
              { pat: 'url(#patMudstone)', label: 'Mudstone' },
              { pat: 'url(#patPackstone)', label: 'Packstone' },
              { pat: 'url(#patGrainstone)', label: 'Grainstone' },
              { pat: 'url(#patWackestone)', label: 'Wackestone' },
              { pat: 'url(#patEvapShale)', label: 'Evaporite / Anhydrite' },
              { pat: 'url(#patSandEvap)', label: 'Upper Fars (Mix)' },
            ].map((leg, i) => (
              <g key={leg.label} transform={`translate(${26 + i * 110}, 488)`}>
                <rect width="26" height="20" fill={leg.pat} stroke="#334155" strokeWidth="0.9" />
                <text x="32" y="13.5" fontSize="8.5" fontWeight="600" fill="#1e293b">
                  {leg.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Selected Zone / Formation Detail Inspector */}
        <div className="xl:col-span-4 space-y-3">
          {activeZone && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono-tech uppercase text-slate-400">
                    Selected Pay Zone
                  </div>
                  <div className="text-xl font-extrabold font-mono-tech text-white flex items-center gap-2">
                    {activeZone.code}
                    {activeZone.isMainPayZone && (
                      <span className="text-[10px] font-sans font-bold text-amber-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        MAIN PAY ZONE
                      </span>
                    )}
                  </div>
                </div>
                <DataTagText category="SOURCE INFORMATION" compact />
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="border-t border-slate-800 pt-2">
                  <dt className="text-slate-400">Formation</dt>
                  <dd className="text-slate-100 font-semibold mt-0.5">{activeZone.formation}</dd>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <dt className="text-slate-400">Source Lithology Description</dt>
                  <dd className="text-slate-100 mt-0.5 leading-relaxed">{activeZone.lithologyDescription}</dd>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <dt className="text-slate-400">Source Terminology</dt>
                  <dd className="font-mono-tech text-amber-300 mt-0.5">{activeZone.sourceTerminology}</dd>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <dt className="text-slate-400">Main Pay Zone?</dt>
                  <dd className={activeZone.isMainPayZone ? 'text-emerald-400 font-bold mt-0.5' : 'text-slate-300 mt-0.5'}>
                    {activeZone.isMainPayZone ? 'YES — Primary target interval (BUCS-151H T1 & T2)' : 'No'}
                  </dd>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <dt className="text-slate-400">Source Page Traceability</dt>
                  <dd className="text-slate-300 font-mono-tech text-[11px] mt-0.5">
                    {activeZone.printedPage}
                  </dd>
                  <dd className="text-amber-400 font-mono-tech text-[11px]">
                    PDF page: {activeZone.pdfPage}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {activeFormation && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono-tech uppercase text-slate-400">
                    Selected Formation
                  </div>
                  <div className="text-base font-extrabold text-white mt-0.5">
                    {activeFormation.name}
                  </div>
                </div>
                <DataTagText category="SOURCE INFORMATION" compact />
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{activeFormation.summary}</p>
              {activeFormation.highlightNote && (
                <div className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-amber-200">
                  {activeFormation.highlightNote}
                </div>
              )}
              {activeFormation.verificationFlag && (
                <div className="bg-amber-950/60 border border-amber-500/40 rounded-lg p-2.5 text-xs text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{activeFormation.verificationFlag}</span>
                </div>
              )}
              <div className="text-[11px] font-mono-tech text-slate-400 border-t border-slate-800 pt-2 space-y-0.5">
                <div>{activeFormation.printedPage}</div>
                <div className="text-amber-400">PDF page: {activeFormation.pdfPage}</div>
              </div>
            </div>
          )}

          {/* Quick Zone Selector Strip */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="text-xs font-bold text-slate-200">Quick Select Mishrif Pay Zone</div>
            <div className="grid grid-cols-4 gap-1.5">
              {MISHRIF_PAY_ZONES.map((z) => {
                const active = selection.kind === 'zone' && selection.id === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setSelection({ kind: 'zone', id: z.id })}
                    className={`px-2 py-1.5 rounded-lg text-xs font-mono-tech font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : z.isMainPayZone
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {z.code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
