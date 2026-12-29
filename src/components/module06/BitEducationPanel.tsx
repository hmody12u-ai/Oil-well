import { BookOpen, Info } from 'lucide-react';
import {
  BIT_EDUCATION_TOPICS,
  MODULE06_META,
} from '../../data/bucs151hModule06Data';
import { BitTagBadge } from './BitTagBadge';
import { PdcCutawayReferenceCard } from './PdcCutawayReferenceCard';

export function BitEducationPanel() {
  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-300" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            Drill-Bit Engineering Guide (English Reference)
          </h2>
          <BitTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Concise engineering fundamentals supporting the BUCS-151H Bit Plan. General classification explanations are kept strictly separate from program-specific source data and conceptual 2D animations.
        </p>
      </section>

      <PdcCutawayReferenceCard />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {BIT_EDUCATION_TOPICS.map((topic) => (
          <article
            key={topic.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 flex flex-col"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-white leading-snug">{topic.title}</h3>
              <BitTagBadge category={topic.tag} compact />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{topic.summary}</p>
            <ul className="space-y-1 text-[11.5px] text-slate-400 list-disc list-inside leading-relaxed">
              {topic.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <section className="bg-slate-950 border border-amber-500/35 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-amber-300">Data Integrity &amp; Scope Notice</div>
          <p>{MODULE06_META.nonFabricationNotice}</p>
          <p className="text-[11px] text-slate-400">{MODULE06_META.discrepancyNote}</p>
        </div>
      </section>
    </div>
  );
}
