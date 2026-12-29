import { useState } from 'react';
import { AlertTriangle, Compass, MapPin } from 'lucide-react';
import { MISSAN_REGIONAL_FACTS } from '../../data/bucs151hModule02Data';
import type { GeoAnimState } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface MissanAndDomeMapsProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

export function MissanAndDomeMaps({ anim, reducedMotion }: MissanAndDomeMapsProps) {
  const [selectedField, setSelectedField] = useState<'buzurgan' | 'abughirab' | 'fauqi'>('buzurgan');
  const [showConceptualContours, setShowConceptualContours] = useState(true);

  const phase = reducedMotion ? 0 : anim.timeSec;
  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.4);
  const dashOffset = -(phase * 18) % 60;

  return (
    <div className="space-y-4">
      {/* Visual 1 — Missan Oilfield Location Map (Figure 2-1 ref) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">
                Visual 1 — Missan Oilfield Regional Location Schematic (Figure 2-1 Reference)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Southeastern Iraq · Missan Province · Close to Iraq–Iran border · ~175 km north of Basra
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <DataTagText category="SOURCE INFORMATION" compact />
            <span className="text-slate-600">·</span>
            <DataTagText category="CONCEPTUAL" />
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 bg-[#f4efe4] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 760 400"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Conceptual 2D regional schematic of Missan Oilfields including Abu Ghirab, Buzurgan, and Fauqi"
            >
              <defs>
                <linearGradient id="missanLand" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#efe8d5" />
                  <stop offset="55%" stopColor="#e6dcc3" />
                  <stop offset="100%" stopColor="#dacba8" />
                </linearGradient>
                <linearGradient id="iranSide" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#dde4dc" />
                  <stop offset="100%" stopColor="#cbd6ca" />
                </linearGradient>
                <pattern id="grid20" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#94a3b8" strokeWidth="0.4" strokeOpacity="0.35" />
                </pattern>
                <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.2" />
                </filter>
                <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Base terrain */}
              <rect x="0" y="0" width="760" height="400" fill="url(#missanLand)" />
              {/* Iran side eastern polygon */}
              <path
                d="M 475 0 L 760 0 L 760 400 L 595 400 L 560 330 L 548 258 L 515 190 L 495 110 Z"
                fill="url(#iranSide)"
              />
              {/* Subtle marsh/river cue */}
              <path
                d="M 155 0 C 175 75 195 120 205 180 C 215 245 255 295 310 345 L 330 400"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="4.5"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />
              <path
                d="M 155 0 C 175 75 195 120 205 180 C 215 245 255 295 310 345 L 330 400"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="1.8"
                strokeDasharray="10 12"
                strokeDashoffset={dashOffset}
              />

              {/* Drafting grid */}
              <rect x="0" y="0" width="760" height="400" fill="url(#grid20)" />

              {/* Subtle animated daylight sheen */}
              <rect
                x={-160 + ((phase * 35) % 1080)}
                y="0"
                width="140"
                height="400"
                fill="url(#sheenGrad)"
                transform="skewX(-18)"
                pointerEvents="none"
              />

              {/* Country Labels */}
              <text x="86" y="54" fontSize="22" fontWeight="800" fill="#64748b" opacity="0.45" letterSpacing="4">
                IRAQ
              </text>
              <text x="615" y="132" fontSize="22" fontWeight="800" fill="#475569" opacity="0.4" letterSpacing="4">
                IRAN
              </text>
              <text x="82" y="76" fontSize="11.5" fontWeight="700" fill="#475569">
                MISSAN PROVINCE
              </text>

              {/* Iraq-Iran international border */}
              <path
                d="M 475 0 L 495 110 L 515 190 L 548 258 L 560 330 L 595 400"
                fill="none"
                stroke="#b91c1c"
                strokeWidth="2.8"
                strokeDasharray="12 6 3 6"
              />
              <g transform="translate(515, 76)">
                <rect x="-4" y="-12" width="128" height="20" rx="4" fill="#fff1f2" stroke="#b91c1c" strokeWidth="1" />
                <text x="60" y="2" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">
                  IRAQ–IRAN BORDER
                </text>
              </g>

              {/* Distance from Basra conceptual vector */}
              <line
                x1="342"
                y1="352"
                x2="394"
                y2="180"
                stroke="#1e293b"
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
              <circle cx="342" cy="352" r="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
              <g transform="translate(244, 342)">
                <rect x="0" y="-10" width="88" height="22" rx="4" fill="#0f172a" filter="url(#softShadow)" />
                <text x="44" y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
                  BASRA (South)
                </text>
              </g>
              <g transform="translate(260, 260)">
                <rect x="0" y="-12" width="126" height="22" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="1.2" filter="url(#softShadow)" />
                <text x="63" y="2" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a" className="font-mono-tech">
                  ≈ 175 km North
                </text>
              </g>

              {/* NW-SE Regional Oilfields (conceptual placement showing relative cluster) */}
              {/* Abu Ghirab (NW) */}
              <g
                transform="translate(335, 118) rotate(36)"
                className="cursor-pointer"
                onClick={() => setSelectedField('abughirab')}
              >
                <ellipse
                  rx="42"
                  ry="16"
                  fill={selectedField === 'abughirab' ? '#0ea5e9' : '#64748b'}
                  fillOpacity={selectedField === 'abughirab' ? 0.85 : 0.65}
                  stroke={selectedField === 'abughirab' ? '#0c4a6e' : '#334155'}
                  strokeWidth="2"
                />
                <ellipse rx="24" ry="8" fill="#e0f2fe" fillOpacity="0.45" />
              </g>
              <g
                transform="translate(212, 102)"
                className="cursor-pointer"
                onClick={() => setSelectedField('abughirab')}
              >
                <line x1="88" y1="8" x2="108" y2="12" stroke="#334155" strokeWidth="1.2" />
                <rect x="0" y="-8" width="90" height="22" rx="4" fill={selectedField === 'abughirab' ? '#0369a1' : '#ffffff'} stroke="#0369a1" strokeWidth="1.3" filter="url(#softShadow)" />
                <text x="45" y="6" textAnchor="middle" fontSize="10" fontWeight="700" fill={selectedField === 'abughirab' ? '#ffffff' : '#0c4a6e'}>
                  Abu Ghirab
                </text>
              </g>

              {/* Buzurgan (Central — Highlighted) */}
              <g
                transform="translate(405, 166) rotate(36)"
                className="cursor-pointer"
                onClick={() => setSelectedField('buzurgan')}
              >
                <ellipse
                  rx={56 + pulse * 6}
                  ry={24 + pulse * 4}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="1.6"
                  strokeOpacity={0.35 + (1 - pulse) * 0.45}
                />
                <ellipse
                  rx="50"
                  ry="20"
                  fill={selectedField === 'buzurgan' ? '#f59e0b' : '#fbbf24'}
                  fillOpacity="0.88"
                  stroke="#92400e"
                  strokeWidth="2.4"
                />
                <ellipse rx="32" ry="11" fill="#fef3c7" fillOpacity="0.7" />
                {/* Two dome pins */}
                <circle cx="-18" cy="0" r="3" fill="#78350f" />
                <circle cx="18" cy="0" r="3.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1" />
              </g>
              <g
                transform="translate(432, 134)"
                className="cursor-pointer"
                onClick={() => setSelectedField('buzurgan')}
              >
                <line x1="0" y1="22" x2="-14" y2="28" stroke="#92400e" strokeWidth="1.5" />
                <rect x="0" y="-8" width="136" height="32" rx="5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.6" filter="url(#softShadow)" />
                <text x="68" y="6" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fef3c7">
                  BUZURGAN (BUCS-151H)
                </text>
                <text x="68" y="18" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#fde68a">
                  South Dome · 353.4 km²
                </text>
              </g>

              {/* Fauqi (SE) */}
              <g
                transform="translate(468, 224) rotate(36)"
                className="cursor-pointer"
                onClick={() => setSelectedField('fauqi')}
              >
                <ellipse
                  rx="38"
                  ry="14"
                  fill={selectedField === 'fauqi' ? '#10b981' : '#64748b'}
                  fillOpacity={selectedField === 'fauqi' ? 0.85 : 0.65}
                  stroke={selectedField === 'fauqi' ? '#065f46' : '#334155'}
                  strokeWidth="2"
                />
                <ellipse rx="21" ry="7" fill="#d1fae5" fillOpacity="0.45" />
              </g>
              <g
                transform="translate(495, 232)"
                className="cursor-pointer"
                onClick={() => setSelectedField('fauqi')}
              >
                <rect x="0" y="-8" width="76" height="22" rx="4" fill={selectedField === 'fauqi' ? '#047857' : '#ffffff'} stroke="#047857" strokeWidth="1.3" filter="url(#softShadow)" />
                <text x="38" y="6" textAnchor="middle" fontSize="10" fontWeight="700" fill={selectedField === 'fauqi' ? '#ffffff' : '#065f46'}>
                  Fauqi
                </text>
              </g>

              {/* NW-SE axis guide */}
              <line
                x1="286"
                y1="82"
                x2="514"
                y2="258"
                stroke="#78350f"
                strokeWidth="1.1"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <text
                x="306"
                y="78"
                fontSize="9"
                fontWeight="700"
                fill="#78350f"
                opacity="0.85"
              >
                NW–SE Trend
              </text>

              {/* Compass Rose */}
              <g transform="translate(684, 58)">
                <circle r="28" fill="#ffffff" fillOpacity="0.88" stroke="#334155" strokeWidth="1.4" />
                <polygon points="0,-21 5,0 0,-4 -5,0" fill="#dc2626" />
                <polygon points="0,21 5,0 0,4 -5,0" fill="#334155" />
                <text x="0" y="-24" textAnchor="middle" fontSize="10" fontWeight="800" fill="#dc2626">
                  N
                </text>
                <text x="23" y="3" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569">
                  E
                </text>
                <text x="-23" y="3" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569">
                  W
                </text>
                <text x="0" y="31" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569">
                  S
                </text>
              </g>

              {/* Disclaimer ribbon */}
              <g transform="translate(14, 366)">
                <rect x="0" y="0" width="440" height="22" rx="4" fill="#0f172a" fillOpacity="0.86" />
                <text x="10" y="14.5" fontSize="9.5" fontWeight="600" fill="#fde68a">
                  CONCEPTUAL SCHEMATIC (Not to survey scale) — Source text facts only
                </text>
              </g>
            </svg>
          </div>

          <div className="xl:col-span-4 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-400" />
                Missan Oilfields Source Summary
              </div>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-slate-800/80 pb-1.5">
                  <dt className="text-slate-400">Location</dt>
                  <dd className="text-slate-100 text-right font-medium">{MISSAN_REGIONAL_FACTS.province}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-800/80 pb-1.5">
                  <dt className="text-slate-400">Border</dt>
                  <dd className="text-slate-100 text-right font-medium">{MISSAN_REGIONAL_FACTS.borderNote}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-800/80 pb-1.5">
                  <dt className="text-slate-400">Distance to Basra</dt>
                  <dd className="text-amber-300 font-mono-tech font-bold">≈ {MISSAN_REGIONAL_FACTS.distanceFromBasraKm} km N</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Producing Fields</dt>
                  <dd className="text-emerald-300 text-right font-semibold">
                    {MISSAN_REGIONAL_FACTS.producingFields.join(', ')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5">
              <div className="font-bold text-amber-300">
                Selected:{' '}
                {selectedField === 'buzurgan'
                  ? 'Buzurgan Oilfield'
                  : selectedField === 'abughirab'
                    ? 'Abu Ghirab Oilfield'
                    : 'Fauqi Oilfield'}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {selectedField === 'buzurgan' &&
                  'Primary field of BUCS-151H. NW–SE axis anticline (~353.4 km²) with North and South Domes. Mishrif natural energy is weaker than Asmari (Missan) and stronger than Mishrif (Fauqi).'}
                {selectedField === 'abughirab' &&
                  'Identified in Section 2.1 as one of the three producing Missan Oilfields alongside Buzurgan and Fauqi. No additional field parameters are specified in this brief.'}
                {selectedField === 'fauqi' &&
                  'Identified in Section 2.1 as a producing Missan Oilfield. Section 2.2 states Mishrif natural energy in Buzurgan is stronger than Mishrif in Fauqi Oilfield.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 2 — Buzurgan South Dome Map (Figure 2-2 & 2-3 ref, contour style inspired by Screenshot f0118561) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">
              Visual 2 — Buzurgan Structure &amp; South Dome Map (Figures 2-2 &amp; 2-3 Reference)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              NW–SE anticline · ~353.4 km² · North &amp; South Domes · BUCS-151H (T1) ~477 m SW of BU-30
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showConceptualContours}
                onChange={(e) => setShowConceptualContours(e.target.checked)}
                className="accent-amber-500"
              />
              <span>Show conceptual contours</span>
            </label>
            <DataTagText category="CONCEPTUAL" />
          </div>
        </div>

        {/* Discrepancy flag banner */}
        <div className="mx-4 mt-3 bg-amber-950/60 border border-amber-500/40 rounded-lg px-3 py-2 flex items-start gap-2 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Figure Numbering Flag:</strong> Source brief cites <strong>Figure 2-2</strong> and{' '}
            <strong>Figure 2-3 (Buzurgan South Dome Map)</strong> with potential caption-numbering discrepancy. Verify original PDF printed pages before citation. Contour colors below are illustrative styling only — no surveyed contour depths are invented.
          </span>
        </div>

        <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-9 bg-[#f8fafc] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 820 430"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Conceptual contoured NW-SE Buzurgan anticline showing North Dome, South Dome, BU-30, and BUCS-151H T1"
            >
              <defs>
                <pattern id="draftGrid" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#94a3b8" strokeWidth="0.45" strokeOpacity="0.4" />
                </pattern>
                <linearGradient id="structBg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#dff5e3" />
                  <stop offset="50%" stopColor="#e8f7f5" />
                  <stop offset="100%" stopColor="#d4effa" />
                </linearGradient>
              </defs>

              {/* Coordinate frame */}
              <rect x="44" y="20" width="626" height="378" fill="url(#structBg)" stroke="#1e293b" strokeWidth="1.8" />
              <rect x="44" y="20" width="626" height="378" fill="url(#draftGrid)" />

              {/* Conceptual NW-SE Anticline Contours (inspired by attached contour map palette) */}
              {showConceptualContours && (
                <g transform="translate(342, 206) rotate(36)">
                  <ellipse rx="242" ry="118" fill="#67e8f9" fillOpacity="0.28" stroke="#0891b2" strokeWidth="1" />
                  <ellipse rx="205" ry="96" fill="#5eead4" fillOpacity="0.34" stroke="#0d9488" strokeWidth="1" />
                  <ellipse rx="168" ry="76" fill="#6ee7b7" fillOpacity="0.42" stroke="#059669" strokeWidth="1.1" />
                  <ellipse rx="134" ry="58" fill="#86efac" fillOpacity="0.52" stroke="#16a34a" strokeWidth="1.2" />
                  {/* North Dome Closure */}
                  <ellipse cx="-68" cy="0" rx="52" ry="34" fill="#4ade80" fillOpacity="0.6" stroke="#15803d" strokeWidth="1.3" />
                  <ellipse cx="-68" cy="0" rx="28" ry="18" fill="#22c55e" fillOpacity="0.6" stroke="#14532d" strokeWidth="1.2" />
                  {/* South Dome Closure */}
                  <ellipse cx="64" cy="0" rx="64" ry="40" fill="#4ade80" fillOpacity="0.68" stroke="#15803d" strokeWidth="1.5" />
                  <ellipse cx="64" cy="0" rx="38" ry="24" fill="#22c55e" fillOpacity="0.65" stroke="#14532d" strokeWidth="1.3" />
                  {/* Anticline axis line */}
                  <line x1="-220" y1="0" x2="220" y2="0" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="8 5" opacity="0.65" />
                </g>
              )}

              {/* Subtle conceptual structural saddle divider */}
              <line x1="252" y1="290" x2="404" y2="124" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="7 5" opacity="0.55" />
              <text x="292" y="136" fontSize="9.5" fontWeight="700" fill="#991b1b" opacity="0.8">
                Conceptual Saddle
              </text>

              {/* Axis & Area Annotations */}
              <text x="116" y="72" fontSize="11.5" fontWeight="800" fill="#14532d">
                NORTH DOME
              </text>
              <text x="116" y="87" fontSize="9.5" fontWeight="600" fill="#166534">
                NW Sector · MB21 OWC: -3875 m TVDSS
              </text>

              {/* North Dome Marker */}
              <circle cx="286" cy="166" r="5" fill="#14532d" stroke="#ffffff" strokeWidth="2" />
              <line x1="286" y1="166" x2="224" y2="92" stroke="#14532d" strokeWidth="1" strokeDasharray="3 2" />

              {/* South Dome Zoomed Area Callout Box */}
              <rect x="336" y="198" width="236" height="148" rx="8" fill="#ffffff" fillOpacity="0.82" stroke="#15803d" strokeWidth="1.6" strokeDasharray="5 3" />
              <text x="348" y="216" fontSize="11" fontWeight="800" fill="#14532d">
                SOUTH DOME (Inset Detail)
              </text>
              <text x="348" y="230" fontSize="9" fontWeight="600" fill="#166534">
                MB21 OWC: -3885 m TVDSS
              </text>

              {/* Well BU-30 Marker */}
              <g transform="translate(502, 260)">
                <circle r="7" fill="#0369a1" stroke="#ffffff" strokeWidth="2" />
                <line x1="-11" y1="0" x2="11" y2="0" stroke="#0369a1" strokeWidth="1.5" />
                <line x1="0" y1="-11" x2="0" y2="11" stroke="#0369a1" strokeWidth="1.5" />
                <rect x="12" y="-12" width="58" height="22" rx="4" fill="#0c4a6e" />
                <text x="41" y="2" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff" className="font-mono-tech">
                  BU-30
                </text>
              </g>

              {/* 477 m SW Vector Line (animated pulse) */}
              <line
                x1="502"
                y1="260"
                x2="416"
                y2="308"
                stroke="#b45309"
                strokeWidth="2.8"
                strokeDasharray="6 4"
                strokeDashoffset={dashOffset}
              />
              <g transform="translate(424, 268)">
                <rect x="-8" y="-11" width="90" height="19" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="1.2" />
                <text x="37" y="1.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#92400e" className="font-mono-tech">
                  ≈ 477 m SW
                </text>
              </g>

              {/* BUCS-151H (T1) Marker */}
              <g transform="translate(416, 308)">
                <circle r={11 + pulse * 5} fill="none" stroke="#dc2626" strokeWidth="1.5" strokeOpacity={0.35 + (1 - pulse) * 0.5} />
                <polygon points="0,-9 8,0 0,9 -8,0" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
                <rect x="-66" y="12" width="128" height="22" rx="4" fill="#991b1b" />
                <text x="-2" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff" className="font-mono-tech">
                  BUCS-151H (T1)
                </text>
              </g>

              {/* Compass & North label */}
              <g transform="translate(82, 354)">
                <circle r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.2" />
                <polygon points="0,-16 4,0 0,-3 -4,0" fill="#dc2626" />
                <polygon points="0,16 4,0 0,3 -4,0" fill="#334155" />
                <text x="0" y="-19" textAnchor="middle" fontSize="9" fontWeight="800" fill="#dc2626">N</text>
              </g>

              {/* Conceptual border axis notes */}
              <text x="357" y="416" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
                Conceptual Planar Schematic (NW–SE Buzurgan Anticline · Area ≈ 353.4 km²) — No Surveyed Contour Depths Assumed
              </text>
              <text
                x="18"
                y="212"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#475569"
                transform="rotate(-90 18 212)"
              >
                NORTH ↑ (Schematic Orientation)
              </text>

              {/* Right-side Legend Panel (inspired by attached contour map legend) */}
              <g transform="translate(684, 20)">
                <rect x="0" y="0" width="126" height="378" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="63" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                  LEGEND
                </text>
                <line x1="12" y1="28" x2="114" y2="28" stroke="#e2e8f0" strokeWidth="1" />

                <text x="12" y="46" fontSize="8.5" fontWeight="700" fill="#475569">
                  CONCEPTUAL HIGH → LOW
                </text>
                {[
                  { c: '#22c55e', l: 'Dome Crest' },
                  { c: '#4ade80', l: 'Upper Flank' },
                  { c: '#86efac', l: 'Mid Flank' },
                  { c: '#5eead4', l: 'Lower Flank' },
                  { c: '#67e8f9', l: 'Outer Closure' },
                ].map((band, i) => (
                  <g key={band.l} transform={`translate(12, ${56 + i * 24})`}>
                    <rect width="26" height="18" fill={band.c} stroke="#475569" strokeWidth="0.6" />
                    <text x="34" y="12.5" fontSize="8.5" fill="#1e293b">{band.l}</text>
                  </g>
                ))}

                <line x1="12" y1="186" x2="114" y2="186" stroke="#e2e8f0" strokeWidth="1" />
                <text x="12" y="204" fontSize="8.5" fontWeight="700" fill="#475569">
                  MAP SYMBOLS
                </text>

                <g transform="translate(12, 218)">
                  <polygon points="10,-5 16,2 10,9 4,2" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
                  <text x="26" y="5.5" fontSize="8.5" fill="#0f172a" fontWeight="700">BUCS-151H (T1)</text>
                </g>
                <g transform="translate(12, 244)">
                  <circle cx="10" cy="2" r="5" fill="#0369a1" stroke="#ffffff" strokeWidth="1.2" />
                  <text x="26" y="5.5" fontSize="8.5" fill="#0f172a" fontWeight="700">Well BU-30</text>
                </g>
                <g transform="translate(12, 270)">
                  <line x1="0" y1="2" x2="20" y2="2" stroke="#b45309" strokeWidth="2.4" strokeDasharray="4 3" />
                  <text x="26" y="5.5" fontSize="8.5" fill="#0f172a">~477 m SW</text>
                </g>
                <g transform="translate(12, 296)">
                  <line x1="0" y1="2" x2="20" y2="2" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="4 3" />
                  <text x="26" y="5.5" fontSize="8.5" fill="#0f172a">Saddle Cue</text>
                </g>
                <g transform="translate(12, 322)">
                  <line x1="0" y1="2" x2="20" y2="2" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="5 3" />
                  <text x="26" y="5.5" fontSize="8.5" fill="#0f172a">NW–SE Axis</text>
                </g>

                <text x="63" y="362" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">
                  Values: CONCEPTUAL
                </text>
                <text x="63" y="372" textAnchor="middle" fontSize="7.5" fill="#64748b">
                  (No invented depths)
                </text>
              </g>
            </svg>
          </div>

          <div className="xl:col-span-3 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="font-bold text-white">Buzurgan Structural Facts</div>
              <div className="border-b border-slate-800 pb-2">
                <div className="text-slate-400">Structure Type</div>
                <div className="font-semibold text-slate-100 mt-0.5">{MISSAN_REGIONAL_FACTS.buzurganStructureType}</div>
              </div>
              <div className="border-b border-slate-800 pb-2">
                <div className="text-slate-400">Approximate Area</div>
                <div className="font-mono-tech font-bold text-amber-300 mt-0.5">{MISSAN_REGIONAL_FACTS.buzurganAreaKm2} km²</div>
              </div>
              <div className="border-b border-slate-800 pb-2">
                <div className="text-slate-400">Structural Domes</div>
                <div className="font-semibold text-emerald-300 mt-0.5">North Dome &amp; South Dome</div>
              </div>
              <div>
                <div className="text-slate-400">Offset Reference</div>
                <div className="text-slate-200 mt-0.5 leading-relaxed">{MISSAN_REGIONAL_FACTS.bu30OffsetNote}</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 leading-relaxed">
              <div className="font-bold text-violet-300 mb-1">Honesty Notice</div>
              Color-ramp contours visualize the conceptual NW–SE anticline shape inspired by standard structure maps. Exact depth contours and fault traces are not digitized from the PDF and are therefore not labeled with numeric contour elevations.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
