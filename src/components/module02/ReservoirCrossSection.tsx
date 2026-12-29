import { useState } from 'react';
import { AlertTriangle, BookOpen, Droplets, TrendingUp } from 'lucide-react';
import { OWC_RECORDS, RESERVOIR_GLOSSARY } from '../../data/bucs151hModule02Data';
import type { GeoAnimState } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface ReservoirCrossSectionProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

export function ReservoirCrossSection({ anim, reducedMotion }: ReservoirCrossSectionProps) {
  const [selectedOwcId, setSelectedOwcId] = useState<string>('owc-mb21-s');
  const [showRiseConcept, setShowRiseConcept] = useState<boolean>(true);

  const selected = OWC_RECORDS.find((r) => r.id === selectedOwcId) ?? OWC_RECORDS[1];
  const phase = reducedMotion ? 0 : anim.timeSec;
  const waveShift = (phase * 20) % 48;
  // Conceptual gentle cyclic rise of OWC indicator (0..1) — NOT measured history
  const riseProgress = showRiseConcept ? 0.5 + 0.5 * Math.sin(phase * 0.9) : 0;
  const currentOwcY = 276 - riseProgress * 22;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">
              Visual 4 — Animated Conceptual Reservoir Cross-Section &amp; OWC Distribution (Section 2.2)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Mishrif MB21 structural edge-water anticline with wide oil–water transition zone &amp; conceptual rising OWC indicator
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showRiseConcept}
              onChange={(e) => setShowRiseConcept(e.target.checked)}
              className="accent-sky-500"
            />
            <span>Animate rising OWC concept</span>
          </label>
          <DataTagText category="CONCEPTUAL" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Arched Anticline Cutaway (style inspired by Screenshot b9b80255) */}
          <div className="xl:col-span-8 bg-[#dff1ff] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 800 410"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Conceptual anticline reservoir cross-section illustrating caprock, oil zone, wide transition zone, edge water, and rising OWC"
            >
              <defs>
                <linearGradient id="skyGrad02" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#93c5fd" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
                <linearGradient id="caprockGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9ca3af" />
                  <stop offset="100%" stopColor="#6b7280" />
                </linearGradient>
                <linearGradient id="oilGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#451a03" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
                <linearGradient id="transitionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78350f" />
                  <stop offset="50%" stopColor="#0f766e" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="aquiferGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>
                <pattern id="strataDots" width="16" height="16" patternUnits="userSpaceOnUse">
                  <rect width="16" height="16" fill="#d9c29c" />
                  <circle cx="4" cy="5" r="0.9" fill="#9a6b32" opacity="0.45" />
                  <circle cx="12" cy="11" r="1" fill="#9a6b32" opacity="0.45" />
                </pattern>
                <clipPath id="anticlineReservoirClip">
                  <path d="M 30 332 Q 400 94 770 332 L 770 398 L 30 398 Z" />
                </clipPath>
              </defs>

              {/* Sky */}
              <rect x="0" y="0" width="800" height="72" fill="url(#skyGrad02)" />
              {/* Drifting clouds */}
              <g transform={`translate(${((phase * 14) % 920) - 90}, 20)`} fill="#ffffff" fillOpacity="0.82">
                <ellipse cx="40" cy="14" rx="28" ry="9" />
                <ellipse cx="62" cy="10" rx="18" ry="10" />
                <ellipse cx="22" cy="16" rx="16" ry="7" />
              </g>
              <g transform={`translate(${((phase * 9 + 410) % 920) - 90}, 34)`} fill="#ffffff" fillOpacity="0.7">
                <ellipse cx="36" cy="12" rx="24" ry="8" />
                <ellipse cx="54" cy="9" rx="14" ry="8" />
              </g>

              {/* Surface Ground Line (MSL cue) */}
              <rect x="0" y="72" width="800" height="338" fill="#e5c89e" />
              <line x1="0" y1="72" x2="800" y2="72" stroke="#92400e" strokeWidth="2" />

              {/* Arched overburden strata layers */}
              <path d="M 0 118 Q 400 26 800 118 L 800 410 L 0 410 Z" fill="url(#strataDots)" stroke="#9a6b32" strokeWidth="1.2" />
              <path d="M 0 158 Q 400 66 800 158 L 800 410 L 0 410 Z" fill="#c9ae82" stroke="#78532a" strokeWidth="1.2" />
              <path d="M 0 198 Q 400 100 800 198 L 800 410 L 0 410 Z" fill="url(#caprockGrad)" stroke="#374151" strokeWidth="1.5" />

              {/* Reservoir Arch Interior (clipped fluids) */}
              <g clipPath="url(#anticlineReservoirClip)">
                {/* Full reservoir base */}
                <rect x="0" y="160" width="800" height="250" fill="url(#aquiferGrad)" />
                {/* Oil Zone above transition */}
                <rect x="0" y="160" width="800" height={Math.max(10, currentOwcY - 178)} fill="url(#oilGrad)" />
                {/* Wide Oil-Water Transition Zone */}
                <rect x="0" y={currentOwcY - 18} width="800" height="44" fill="url(#transitionGrad)" />

                {/* Animated edge-water encroachment arrows */}
                <g stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85">
                  <path d={`M ${95 + waveShift * 0.45} 302 L ${155 + waveShift * 0.45} 282`} />
                  <polygon
                    points={`${160 + waveShift * 0.45},280 ${149 + waveShift * 0.45},279 ${152 + waveShift * 0.45},288`}
                    fill="#e0f2fe"
                  />
                  <path d={`M ${705 - waveShift * 0.45} 302 L ${645 - waveShift * 0.45} 282`} />
                  <polygon
                    points={`${640 - waveShift * 0.45},280 ${648 - waveShift * 0.45},288 ${651 - waveShift * 0.45},279`}
                    fill="#e0f2fe"
                  />
                </g>

                {/* Subtle water wave line inside aquifer */}
                <path
                  d={`M 0 326 Q 60 ${320 + Math.sin(phase * 2) * 3} 120 326 T 240 326 T 360 326 T 480 326 T 600 326 T 720 326 T 840 326`}
                  fill="none"
                  stroke="#bae6fd"
                  strokeWidth="1.5"
                  strokeOpacity="0.6"
                />
                <path
                  d={`M 0 356 Q 60 ${351 - Math.sin(phase * 2) * 3} 120 356 T 240 356 T 360 356 T 480 356 T 600 356 T 720 356 T 840 356`}
                  fill="none"
                  stroke="#bae6fd"
                  strokeWidth="1.2"
                  strokeOpacity="0.45"
                />
              </g>

              {/* Original OWC dashed reference line (static datum) */}
              <line x1="92" y1="276" x2="708" y2="276" stroke="#fde047" strokeWidth="2" strokeDasharray="8 5" />
              <g transform="translate(556, 282)">
                <rect x="0" y="0" width="212" height="22" rx="4" fill="#0f172a" fillOpacity="0.9" stroke="#fde047" strokeWidth="1" />
                <text x="106" y="14.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fde047" className="font-mono-tech">
                  Original OWC: {selected.depthDisplay}
                </text>
              </g>

              {/* Animated Rising OWC Conceptual Marker */}
              {showRiseConcept && (
                <g>
                  <line
                    x1="150"
                    y1={currentOwcY}
                    x2="650"
                    y2={currentOwcY}
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                  />
                  <g transform={`translate(24, ${currentOwcY - 12})`}>
                    <rect x="0" y="0" width="144" height="22" rx="4" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.2" />
                    <text x="72" y="14.5" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#e0f2fe">
                      ↑ Rising OWC (Concept)
                    </text>
                  </g>
                </g>
              )}

              {/* Anticline outline highlight */}
              <path d="M 30 332 Q 400 94 770 332" fill="none" stroke="#1e293b" strokeWidth="2" />

              {/* Surface Rig Silhouette at Crest (BUCS-151H) */}
              <g transform="translate(382, 16)">
                {/* Derrick */}
                <polygon points="10,56 18,4 22,4 30,56" fill="none" stroke="#1e3a8a" strokeWidth="2.2" />
                <line x1="12" y1="42" x2="28" y2="42" stroke="#1e3a8a" strokeWidth="1.2" />
                <line x1="14" y1="28" x2="26" y2="28" stroke="#1e3a8a" strokeWidth="1.2" />
                <line x1="16" y1="15" x2="24" y2="15" stroke="#1e3a8a" strokeWidth="1.2" />
                <rect x="0" y="50" width="40" height="6" fill="#0f172a" />
                <rect x="13" y="0" width="14" height="4" fill="#dc2626" />
              </g>
              {/* Simplified horizontal schematic wellbore landing in MB21 crest */}
              <path
                d="M 402 72 L 402 204 Q 402 224 422 224 L 516 224"
                fill="none"
                stroke="#f8fafc"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 402 72 L 402 204 Q 402 224 422 224 L 516 224"
                fill="none"
                stroke="#0f172a"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <g transform="translate(428, 22)">
                <rect x="0" y="0" width="128" height="22" rx="4" fill="#0f172a" />
                <text x="64" y="14.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fbbf24" className="font-mono-tech">
                  BUCS-151H (MB21)
                </text>
              </g>

              {/* Layer Labels */}
              <text x="598" y="160" fontSize="11" fontWeight="800" fill="#f8fafc" letterSpacing="1">
                CAPROCK SEAL
              </text>
              <text x="400" y="216" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fde68a" letterSpacing="1.5">
                OIL ZONE (NO % INVENTED)
              </text>
              <text x="400" y={currentOwcY + 12} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                WIDE OIL–WATER TRANSITION ZONE
              </text>
              <text x="400" y="344" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#e0f2fe" letterSpacing="1.5">
                EDGE-WATER AQUIFER
              </text>

              {/* Disclaimer badge */}
              <rect x="14" y="376" width="520" height="22" rx="4" fill="#0f172a" fillOpacity="0.88" />
              <text x="24" y="390.5" fontSize="9.2" fontWeight="600" fill="#bae6fd">
                CONCEPTUAL CROSS-SECTION — Not to vertical/horizontal scale. No water-saturation % invented.
              </text>
            </svg>
          </div>

          {/* Right Panel: OWC Zone Selector + Natural Energy Ranking */}
          <div className="xl:col-span-4 space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">Original OWC Records (Sec. 2.2)</span>
                <DataTagText category="SOURCE INFORMATION" compact />
              </div>
              <div className="space-y-1.5">
                {OWC_RECORDS.map((rec) => {
                  const active = rec.id === selected.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setSelectedOwcId(rec.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-sky-500/15 border-sky-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold font-mono-tech">{rec.zone} · <span className="font-sans font-semibold text-slate-300">{rec.sector}</span></div>
                        {rec.verificationFlag && (
                          <div className="text-[10px] text-amber-400 mt-0.5 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Datum suffix unstated</span>
                          </div>
                        )}
                      </div>
                      <span className="font-mono-tech font-bold text-amber-300 shrink-0">
                        {rec.depthDisplay}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-slate-800">
                {selected.driveNote}
              </p>
            </div>

            {/* Natural Energy Comparison */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Natural Energy Relative Comparison</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Qualitative source ranking (no numeric energy index invented):
              </p>
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-200 font-semibold">Asmari (Missan Oilfields)</span>
                    <span className="text-emerald-400 font-mono-tech text-[10px]">STRONGER</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[90%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-amber-300 font-bold">Mishrif (Buzurgan Oilfield)</span>
                    <span className="text-amber-400 font-mono-tech text-[10px]">INTERMEDIATE</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded overflow-hidden">
                    <div className="h-full bg-amber-500 w-[62%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300 font-semibold">Mishrif (Fauqi Oilfield)</span>
                    <span className="text-slate-400 font-mono-tech text-[10px]">WEAKER</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded overflow-hidden">
                    <div className="h-full bg-slate-500 w-[34%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated OWC & TVDSS Educational Glossary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {RESERVOIR_GLOSSARY.map((entry) => (
            <div key={entry.acronym} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="text-xs font-extrabold text-white">
                  <span className="font-mono-tech text-amber-300 mr-1.5">{entry.acronym}</span>
                  — {entry.fullName}
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{entry.definition}</p>
              <p className="text-[11px] text-sky-300 leading-relaxed">{entry.distinction}</p>
              <div className="text-[10.5px] font-mono-tech text-slate-400 border-t border-slate-800 pt-1.5">
                {entry.exampleInSource}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
