import { M12_QUALITY_PILLARS } from '../../data/bucs151hModule12Data';
import { M12TagBadge } from './M12TagBadge';

const TAXONOMY_CARDS = [
  {
    tag: 'PLANNED LOGGING REQUIREMENT' as const,
    title: 'Planned Logging Requirement',
    body: 'Source-table specifications listed in BUCS-151H Table 12-1 and Table 12-2 describing intended sampling intervals, weights, and logging suites.',
  },
  {
    tag: 'ACTUAL MEASUREMENT' as const,
    title: 'Actual Measurement',
    body: 'Real downhole sensor recordings or laboratory cuttings observations acquired while drilling or logging the well. None are fabricated or embedded here.',
  },
  {
    tag: 'EDUCATIONAL ILLUSTRATION' as const,
    title: 'Educational Illustration',
    body: 'Animated 2D schematics, concept strips, and fluorescence viewing demos created solely to explain engineering principles without live well values.',
  },
  {
    tag: 'INTERPRETED RESULT' as const,
    title: 'Interpreted Result',
    body: 'Engineering conclusions derived by petrophysicists or geologists after reviewing validated raw measurements and borehole quality checks.',
  },
];

export function DataQualityPanel() {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Data State Taxonomy — Separating Plan, Measurement &amp; Concept</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Every screen inside Module 12 distinguishes planned drilling-program entries from actual measurements, illustrations, and interpretations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {TAXONOMY_CARDS.map((card) => (
            <div key={card.title} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <M12TagBadge category={card.tag} compact />
              <div className="font-bold text-white">{card.title}</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-white">Seven Data-Quality &amp; Interpretation Pillars</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Core quality verification concepts guiding mud logging sample custody and wireline / LWD evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
          {M12_QUALITY_PILLARS.map((p, idx) => (
            <div key={p.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-[10.5px] font-bold text-cyan-300">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h4 className="font-bold text-white">{p.title}</h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{p.description}</p>
              <div className="text-[10.5px] text-slate-400 border-t border-slate-800/80 pt-1.5">
                <strong className="text-slate-300">Quality Check:</strong> {p.keyCheck}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
