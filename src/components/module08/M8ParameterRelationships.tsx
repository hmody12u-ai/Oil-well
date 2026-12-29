import { useState } from 'react';
import { ArrowDown, Droplets, GitCompareArrows, RotateCw } from 'lucide-react';
import { M8_RELATIONSHIPS } from '../../data/bucs151hModule08Data';
import { M8TagBadge } from './M8TagBadge';

export function M8ParameterRelationships() {
  const [selectedId, setSelectedId] = useState<string>('rel-triad');
  const active =
    M8_RELATIONSHIPS.find((r) => r.id === selectedId) ?? M8_RELATIONSHIPS[0];

  const isNodeActive = (node: 'wob' | 'rpm' | 'flow') =>
    active.concepts.includes(node);

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <GitCompareArrows className="w-4 h-4 text-cyan-300" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            8.7 Parameter Relationships — Qualitative Explorer
          </h2>
          <M8TagBadge category="EDUCATIONAL CONCEPT" compact />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          General educational concepts showing how WOB, RPM, and Flow Rate interact qualitatively. No curves, calculated formulas, numeric recommendations, or operating setpoints are generated.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Interactive Triangle SVG */}
        <div className="lg:col-span-5 bg-[#090d16] border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 320 260"
            className="w-full max-w-[330px] h-auto"
            role="img"
            aria-label="Qualitative WOB, RPM, and Flow Rate conceptual triangle"
          >
            {/* Connecting edges */}
            <line
              x1="160"
              y1="44"
              x2="64"
              y2="206"
              stroke={active.id === 'rel-wob-rpm' || active.id === 'rel-triad' ? '#e879f9' : '#334155'}
              strokeWidth={active.id === 'rel-wob-rpm' || active.id === 'rel-triad' ? 4 : 2}
              className="cursor-pointer"
              onClick={() => setSelectedId('rel-wob-rpm')}
            />
            <line
              x1="160"
              y1="44"
              x2="256"
              y2="206"
              stroke={active.id === 'rel-wob-flow' || active.id === 'rel-triad' ? '#38bdf8' : '#334155'}
              strokeWidth={active.id === 'rel-wob-flow' || active.id === 'rel-triad' ? 4 : 2}
              className="cursor-pointer"
              onClick={() => setSelectedId('rel-wob-flow')}
            />
            <line
              x1="64"
              y1="206"
              x2="256"
              y2="206"
              stroke={active.id === 'rel-rpm-flow' || active.id === 'rel-triad' ? '#22d3ee' : '#334155'}
              strokeWidth={active.id === 'rel-rpm-flow' || active.id === 'rel-triad' ? 4 : 2}
              className="cursor-pointer"
              onClick={() => setSelectedId('rel-rpm-flow')}
            />

            {/* Center Triad Button */}
            <g className="cursor-pointer" onClick={() => setSelectedId('rel-triad')}>
              <circle
                cx="160"
                cy="148"
                r="30"
                fill={active.id === 'rel-triad' ? '#0e7490' : '#0f172a'}
                stroke={active.id === 'rel-triad' ? '#67e8f9' : '#475569'}
                strokeWidth="2"
              />
              <text x="160" y="145" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                3-Way
              </text>
              <text x="160" y="157" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="monospace">
                System
              </text>
            </g>

            {/* WOB Node */}
            <g className="cursor-pointer" onClick={() => setSelectedId('rel-wob-rpm')}>
              <circle
                cx="160"
                cy="44"
                r="32"
                fill={isNodeActive('wob') ? '#451a03' : '#1e293b'}
                stroke={isNodeActive('wob') ? '#fbbf24' : '#475569'}
                strokeWidth="2.4"
              />
              <text x="160" y="42" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontFamily="monospace" fontWeight="bold">
                WOB
              </text>
              <text x="160" y="55" textAnchor="middle" fill="#fef3c7" fontSize="7.5" fontFamily="monospace">
                Axial Load
              </text>
            </g>

            {/* RPM Node */}
            <g className="cursor-pointer" onClick={() => setSelectedId('rel-wob-rpm')}>
              <circle
                cx="64"
                cy="206"
                r="32"
                fill={isNodeActive('rpm') ? '#3b0764' : '#1e293b'}
                stroke={isNodeActive('rpm') ? '#e879f9' : '#475569'}
                strokeWidth="2.4"
              />
              <text x="64" y="204" textAnchor="middle" fill="#f5d0fe" fontSize="11.5" fontFamily="monospace" fontWeight="bold">
                RPM
              </text>
              <text x="64" y="217" textAnchor="middle" fill="#fae8ff" fontSize="7.5" fontFamily="monospace">
                Rotation
              </text>
            </g>

            {/* Flow Rate Node */}
            <g className="cursor-pointer" onClick={() => setSelectedId('rel-wob-flow')}>
              <circle
                cx="256"
                cy="206"
                r="32"
                fill={isNodeActive('flow') ? '#082f49' : '#1e293b'}
                stroke={isNodeActive('flow') ? '#38bdf8' : '#475569'}
                strokeWidth="2.4"
              />
              <text x="256" y="204" textAnchor="middle" fill="#bae6fd" fontSize="11" fontFamily="monospace" fontWeight="bold">
                FLOW
              </text>
              <text x="256" y="217" textAnchor="middle" fill="#e0f2fe" fontSize="7.5" fontFamily="monospace">
                Circulation
              </text>
            </g>
          </svg>
          <span className="text-[10.5px] text-slate-400 mt-1">
            Click any edge, node, or card to explore the qualitative relationship
          </span>
        </div>

        {/* Relationship Cards + Selected Detail */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            {M8_RELATIONSHIPS.map((rel) => {
              const sel = rel.id === selectedId;
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => setSelectedId(rel.id)}
                  className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                    sel
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs font-mono-tech font-bold text-cyan-300">{rel.pair}</div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5 line-clamp-1">{rel.headline}</div>
                </button>
              );
            })}
          </div>

          <article className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 mt-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {active.concepts.includes('wob') && <ArrowDown className="w-3.5 h-3.5 text-amber-300" />}
                {active.concepts.includes('rpm') && <RotateCw className="w-3.5 h-3.5 text-fuchsia-300" />}
                {active.concepts.includes('flow') && <Droplets className="w-3.5 h-3.5 text-sky-300" />}
                <h3 className="text-sm font-extrabold text-white">{active.headline}</h3>
              </div>
              <M8TagBadge category={active.tag} compact />
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {active.qualitativeExplanation}
            </p>

            <ul className="space-y-1.5 text-[11.5px] text-slate-300 list-disc list-inside leading-relaxed">
              {active.keyTakeaways.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>

            <div className="pt-2 border-t border-slate-800 text-[10.5px] text-slate-400 italic">
              General educational concept only — no mathematical curves, optimization equations, or numeric recommendations are derived.
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
