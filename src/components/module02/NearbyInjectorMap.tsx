import { AlertTriangle, Radio } from 'lucide-react';
import { INJECTOR_BU34_DATA } from '../../data/bucs151hModule02Data';
import type { GeoAnimState } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface NearbyInjectorMapProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

export function NearbyInjectorMap({ anim, reducedMotion }: NearbyInjectorMapProps) {
  const phase = reducedMotion ? 0 : anim.timeSec;
  const ring1 = (phase * 0.45) % 1;
  const ring2 = (phase * 0.45 + 0.5) % 1;
  // Slowly orbit conceptual marker along the 1603 m circle ONLY to reinforce unknown bearing
  const orbitAngle = reducedMotion ? -0.55 : -0.55 + Math.sin(phase * 0.25) * 0.22;
  const cx = 290;
  const cy = 200;
  const radiusPx = 136;
  const bu34X = cx + Math.cos(orbitAngle) * radiusPx;
  const bu34Y = cy + Math.sin(orbitAngle) * radiusPx;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">
              Visual 9 — Nearby Injector Conceptual Plan View: Well BU-34 (Section 2.4.1)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Radial distance ring (1603 m) — exact compass bearing between BUCS-151H and BU-34 is NOT specified in the source document
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataTagText category="SOURCE INFORMATION" compact />
          <span className="text-slate-600">·</span>
          <DataTagText category="CONCEPTUAL" />
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-[#091526] border border-slate-800 rounded-xl overflow-hidden">
          <svg
            viewBox="0 0 580 400"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Non-directional conceptual 2D plan view showing BUCS-151H at center and BU-34 on a 1603 m radial distance ring"
          >
            <defs>
              <pattern id="radarGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e3a5f" strokeWidth="0.6" strokeOpacity="0.6" />
              </pattern>
              <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#091526" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="0" y="0" width="580" height="400" fill="url(#radarGrid)" />
            <circle cx={cx} cy={cy} r="190" fill="url(#radarGlow)" />

            {/* Reference faint range circles */}
            <circle cx={cx} cy={cy} r="68" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx={cx} cy={cy} r={radiusPx} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="9 5" />
            <circle cx={cx} cy={cy} r="174" fill="none" stroke="#1e3a5f" strokeWidth="1" />

            {/* Subtle crosshairs */}
            <line x1="90" y1={cy} x2="490" y2={cy} stroke="#1e3a5f" strokeWidth="1" />
            <line x1={cx} y1="20" x2={cx} y2="380" stroke="#1e3a5f" strokeWidth="1" />

            {/* Animated conceptual pressure-wave rings radiating from BU-34 */}
            <circle
              cx={bu34X}
              cy={bu34Y}
              r={18 + ring1 * 128}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.8"
              strokeOpacity={(1 - ring1) * 0.65}
            />
            <circle
              cx={bu34X}
              cy={bu34Y}
              r={18 + ring2 * 128}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeOpacity={(1 - ring2) * 0.55}
            />

            {/* Non-directional radius line */}
            <line
              x1={cx}
              y1={cy}
              x2={bu34X}
              y2={bu34Y}
              stroke="#fbbf24"
              strokeWidth="2.2"
              strokeDasharray="6 4"
            />
            <g transform={`translate(${(cx + bu34X) / 2 - 42}, ${(cy + bu34Y) / 2 - 22})`}>
              <rect width="84" height="20" rx="4" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.1" />
              <text x="42" y="13.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fbbf24" className="font-mono-tech">
                1603 m
              </text>
            </g>

            {/* Center: BUCS-151H */}
            <g transform={`translate(${cx}, ${cy})`}>
              <circle r="10" fill="#ef4444" stroke="#ffffff" strokeWidth="2.4" />
              <rect x="-58" y="16" width="116" height="22" rx="4" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="1" />
              <text x="0" y="30.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff" className="font-mono-tech">
                BUCS-151H (Ref)
              </text>
            </g>

            {/* BU-34 Injector marker on the 1603 m radial circle */}
            <g transform={`translate(${bu34X}, ${bu34Y})`}>
              <circle r="11" fill="#0891b2" stroke="#ecfeff" strokeWidth="2.2" />
              <polygon points="0,-5 4.5,3 -4.5,3" fill="#ecfeff" />
              <rect x="14" y="-16" width="114" height="32" rx="5" fill="#0c4a6e" stroke="#22d3ee" strokeWidth="1.2" />
              <text x="71" y="-2" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ecfeff" className="font-mono-tech">
                INJECTOR BU-34
              </text>
              <text x="71" y="10" textAnchor="middle" fontSize="8" fontWeight="600" fill="#bae6fd">
                20 Bar · 4000 bbl/d
              </text>
            </g>

            {/* Ring legend pill inside SVG */}
            <g transform="translate(16, 16)">
              <rect width="236" height="36" rx="5" fill="#0f172a" fillOpacity="0.9" stroke="#334155" strokeWidth="1" />
              <text x="10" y="15" fontSize="9" fontWeight="700" fill="#fbbf24">
                NON-DIRECTIONAL RADIUS ONLY
              </text>
              <text x="10" y="28" fontSize="8" fill="#cbd5e1">
                Bearing NOT specified in source PDF
              </text>
            </g>

            <text x={cx} y="388" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748b">
              Animated pressure-wave rings are CONCEPTUAL illustrations — not modeled reservoir pressure fronts.
            </text>
          </svg>
        </div>

        {/* Right Info Panel */}
        <div className="xl:col-span-5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] text-slate-400">Injector Well</div>
              <div className="text-lg font-extrabold font-mono-tech text-cyan-300 mt-0.5">
                {INJECTOR_BU34_DATA.injectorName}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] text-slate-400">Distance to BUCS-151H</div>
              <div className="text-lg font-extrabold font-mono-tech text-amber-300 mt-0.5">
                {INJECTOR_BU34_DATA.distanceDisplay}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] text-slate-400">Wellhead Pressure</div>
              <div className="text-lg font-extrabold font-mono-tech text-white mt-0.5">
                {INJECTOR_BU34_DATA.wellheadPressureDisplay}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] text-slate-400">Daily Injection Rate</div>
              <div className="text-lg font-extrabold font-mono-tech text-emerald-300 mt-0.5">
                {INJECTOR_BU34_DATA.dailyInjectionRateDisplay}
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs space-y-2">
            <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Injection Zone</span>
              <span className="font-mono-tech font-bold text-white text-right">
                {INJECTOR_BU34_DATA.injectionZone}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
              <span className="text-slate-400">Compass Bearing</span>
              <span className="font-mono-tech text-amber-400 text-right">
                {INJECTOR_BU34_DATA.bearingStatus}
              </span>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Educational Context</div>
              <p className="text-slate-200 leading-relaxed">{INJECTOR_BU34_DATA.relevanceNote}</p>
            </div>
          </div>

          <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2 text-[11px] text-amber-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Why a radial circle?</strong> Because the source specifies distance (1603 m) without a compass bearing or BU-34 coordinates, placing BU-34 at a fixed invented direction would misrepresent the source document. The marker oscillates slowly along the dashed 1603 m circle strictly as a conceptual reminder that direction is unknown.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
