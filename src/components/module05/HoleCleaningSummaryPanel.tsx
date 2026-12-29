import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import {
  HOLE_CLEANING_TOPICS,
  MODULE05_META,
} from '../../data/bucs151hModule05Data';
import { HydraulicTagBadge } from './HydraulicTagBadge';

export function HoleCleaningSummaryPanel() {
  const [openId, setOpenId] = useState<string>(HOLE_CLEANING_TOPICS[0].id);

  return (
    <div className="space-y-4">
      {/* Source-Documented Engineering Observation */}
      <section className="bg-slate-900 border border-amber-500/45 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            Source-Documented Hole-Cleaning Summary — BUCS-151H
          </h3>
          <HydraulicTagBadge category="SOURCE DATA" compact />
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 leading-relaxed">
          {MODULE05_META.summarySourceText}
        </div>
        <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3.5 text-xs text-emerald-100 leading-relaxed" dir="rtl">
          <strong>الترجمة الهندسية الدقيقة: </strong>
          {MODULE05_META.summaryAr}
        </div>

        {/* Highlighted Measures Mentioned in Source */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950 border border-sky-500/30 rounded-xl p-3 space-y-1">
            <div className="font-bold text-sky-300">Short Trips (الرحلات القصيرة)</div>
            <p className="text-slate-300 leading-relaxed">
              Source-noted measure to disturb settled cuttings beds and confirm open, clean wellbore geometry across deviated and horizontal intervals.
            </p>
          </div>
          <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-3 space-y-1">
            <div className="font-bold text-amber-300">High-Viscosity Mud (طين عالي اللزوجة)</div>
            <p className="text-slate-300 leading-relaxed">
              Source-noted measure to boost cuttings suspension and carrying efficiency where annular velocity trails the Landmark minimum cleaning flow-rate mark.
            </p>
          </div>
        </div>
      </section>

      {/* Expandable Educational Accordion (EN + AR) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-bold text-white">
            Hole Cleaning &amp; Hydraulics — Educational Engineering Guide (EN / AR)
          </h3>
        </div>
        <div className="space-y-2">
          {HOLE_CLEANING_TOPICS.map((topic) => {
            const isOpen = openId === topic.id;
            return (
              <div
                key={topic.id}
                className={`rounded-xl border transition overflow-hidden ${
                  isOpen
                    ? 'bg-slate-950 border-sky-500/45'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : topic.id)}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-100">
                    {topic.titleEn} <span className="text-slate-400 font-normal ml-1">— {topic.titleAr}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-sky-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-800/80 space-y-2 text-xs leading-relaxed">
                    <p className="text-slate-300">{topic.bodyEn}</p>
                    <p className="text-sky-200/95" dir="rtl">{topic.bodyAr}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Strict Non-Operational Disclaimer */}
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed space-y-1">
          <div className="font-bold text-amber-300">Educational Scope Only — Non-Operational Notice</div>
          <p>
            All hydraulic summaries, diagrams, and visualizations are strictly educational representations of the BUCS-151H engineering program. They do not issue executable field procedures, pump-control commands, or real-time rig monitoring.
          </p>
        </div>
      </div>
    </div>
  );
}
