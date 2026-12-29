import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { MODULE13_META } from '../../data/bucs151hModule13Data';
import { M13TagBadge } from './M13TagBadge';

type KickScenarioId = 'lower-margin' | 'higher-margin' | 'formation-strength';

const SCENARIOS: Record<
  KickScenarioId,
  {
    label: string;
    annularPct: number;
    formationPct: number;
    fracturePct: number;
    explanation: string;
    accent: string;
  }
> = {
  'lower-margin': {
    label: 'Lower Pressure Margin',
    annularPct: 0.72,
    formationPct: 0.56,
    fracturePct: 0.80,
    explanation:
      'Illustrates a narrow gap between the annular pressure line and the conceptual formation fracture ceiling — smaller margin for unexpected subsurface pressure changes.',
    accent: '#fb7185',
  },
  'higher-margin': {
    label: 'Higher Pressure Margin',
    annularPct: 0.60,
    formationPct: 0.50,
    fracturePct: 0.86,
    explanation:
      'Illustrates a wider conceptual gap between subsurface formation pressure, annular pressure, and the fracture-pressure concept.',
    accent: '#34d399',
  },
  'formation-strength': {
    label: 'Different Formation Strength',
    annularPct: 0.64,
    formationPct: 0.52,
    fracturePct: 0.94,
    explanation:
      'Illustrates how stronger rock at the shoe raises the conceptual fracture ceiling without changing the underlying formation pressure trend.',
    accent: '#38bdf8',
  },
};

export function KickToleranceModel2D() {
  const [scenarioId, setScenarioId] = useState<KickScenarioId>('higher-margin');
  const scenario = SCENARIOS[scenarioId];

  const makeLine = (factor: number, curvature = 0) => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = 66 + u * 430;
      const base = factor * (0.25 + u * 0.75) + Math.sin(u * Math.PI) * curvature;
      const y = 210 - base * 168;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      {/* Mandatory 13.5.2 Notice & Disclaimer */}
      <div className="bg-rose-950/30 border border-rose-500/45 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5 text-xs">
        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-rose-200">
            Source Audit Note — Subsection 13.5.2 Absent
          </div>
          <p className="text-rose-200/90 leading-relaxed">{MODULE13_META.missingSubsectionNote}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Kick Tolerance — Educational Concept Model</span>
            <M13TagBadge category="EDUCATIONAL CONCEPT" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{MODULE13_META.kickDisclaimer}</p>
        </div>
      </div>

      {/* Scenario Toggles */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SCENARIOS) as KickScenarioId[]).map((id) => {
          const item = SCENARIOS[id];
          const active = scenarioId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setScenarioId(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                active
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Normalized Conceptual Graph */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl p-2 overflow-hidden">
          <svg
            viewBox="0 0 540 250"
            className="w-full h-auto block"
            role="img"
            aria-label="Normalized conceptual relationship between formation pressure, annular pressure, and fracture pressure concept"
          >
            {[50, 90, 130, 170, 210].map((y) => (
              <line key={y} x1="66" y1={y} x2="500" y2={y} stroke="#1e293b" strokeDasharray="4 4" />
            ))}
            <line x1="66" y1="26" x2="66" y2="210" stroke="#64748b" strokeWidth="1.5" />
            <line x1="66" y1="210" x2="506" y2="210" stroke="#64748b" strokeWidth="1.5" />

            {/* Conceptual safe margin band */}
            <path
              d={makeLine(scenario.fracturePct, 0.02)}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.8"
              strokeDasharray="6 4"
            />
            <path
              d={makeLine(scenario.annularPct, 0.015)}
              fill="none"
              stroke={scenario.accent}
              strokeWidth="3"
            />
            <path
              d={makeLine(scenario.formationPct, 0.0)}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.6"
            />

            {/* End Labels */}
            <text x="502" y={210 - scenario.fracturePct * 168} fill="#fda4af" fontSize="9.5" textAnchor="end" dy="-6" fontWeight="700">
              Fracture-Pressure Concept
            </text>
            <text x="502" y={210 - scenario.annularPct * 168} fill={scenario.accent} fontSize="9.5" textAnchor="end" dy="-4" fontWeight="700">
              Annular Pressure Concept
            </text>
            <text x="502" y={210 - scenario.formationPct * 168} fill="#fde68a" fontSize="9.5" textAnchor="end" dy="12" fontWeight="700">
              Formation Pressure Concept
            </text>

            {/* Double-arrow margin bracket at normalized depth u=0.8 */}
            {(() => {
              const x = 66 + 0.72 * 430;
              const yFrac = 210 - scenario.fracturePct * (0.25 + 0.72 * 0.75) * 168;
              const yAnn = 210 - scenario.annularPct * (0.25 + 0.72 * 0.75) * 168;
              return (
                <g>
                  <line x1={x} y1={yFrac + 2} x2={x} y2={yAnn - 2} stroke="#cbd5e1" strokeWidth="1.5" />
                  <circle cx={x} cy={yFrac} r="2.5" fill="#f43f5e" />
                  <circle cx={x} cy={yAnn} r="2.5" fill={scenario.accent} />
                  <text x={x - 8} y={(yFrac + yAnn) / 2 + 3} fill="#e2e8f0" fontSize="8.5" textAnchor="end">
                    Margin
                  </text>
                </g>
              );
            })()}

            <text x="285" y="234" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
              Normalized Wellbore Depth (Qualitative — No Field Calculation)
            </text>
            <text
              x="22"
              y="120"
              fill="#94a3b8"
              fontSize="9.5"
              textAnchor="middle"
              transform="rotate(-90 22 120)"
            >
              Normalized Pressure (Conceptual)
            </text>
          </svg>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-3 text-xs">
          <div>
            <div className="text-[10.5px] font-mono-tech text-cyan-300 font-bold">
              {scenario.label}
            </div>
            <p className="text-slate-300 leading-relaxed mt-1">{scenario.explanation}</p>
          </div>
          <div className="space-y-1.5 border-t border-slate-800 pt-2.5 text-[11px]">
            <div className="flex items-center gap-2 text-rose-300">
              <span className="w-4 h-0.5 bg-rose-400 inline-block" />
              <span>Fracture-Pressure Concept (Upper Limit)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <span className="w-4 h-0.5 inline-block" style={{ backgroundColor: scenario.accent }} />
              <span>Annular Pressure Concept</span>
            </div>
            <div className="flex items-center gap-2 text-amber-300">
              <span className="w-4 h-0.5 bg-amber-400 inline-block" />
              <span>Formation Pressure Concept (Lower Ref.)</span>
            </div>
          </div>
          <div className="text-[10.5px] text-slate-500 border-t border-slate-800 pt-2">
            Intentionally omitted: influx volumes, mud weights, killing flowrates, and field kick-tolerance equations.
          </div>
        </div>
      </div>
    </div>
  );
}
