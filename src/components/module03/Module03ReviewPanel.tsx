import { BookOpen, CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import {
  MODULE03_COMPLETION_CHECKLIST,
  MODULE03_GLOSSARY,
} from '../../data/bucs151hModule03Data';
import type { ReviewRecord } from '../../types/module01';

interface Module03ReviewPanelProps {
  review: ReviewRecord;
  onMarkReviewed: () => void;
  onClearReview: () => void;
}

export function Module03ReviewPanel({
  review,
  onMarkReviewed,
  onClearReview,
}: Module03ReviewPanelProps) {
  const formattedTime = review.reviewedAtIso
    ? new Date(review.reviewedAtIso).toLocaleString()
    : null;

  return (
    <div className="space-y-4">
      {/* Educational Glossary */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Module 03 Educational Glossary</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {MODULE03_GLOSSARY.map((entry) => (
            <div
              key={entry.term}
              className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5"
            >
              <div className="text-xs font-extrabold text-amber-300 font-mono-tech">
                {entry.term}
              </div>
              <div className="text-xs font-semibold text-white">{entry.fullName}</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{entry.definition}</p>
              <p className="text-[11px] text-sky-300/90 leading-relaxed border-t border-slate-800 pt-1.5">
                {entry.contextInModule03}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 21-Item Completion Checklist */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">
          Module 03 Final Review Checklist ({MODULE03_COMPLETION_CHECKLIST.length} Items)
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {MODULE03_COMPLETION_CHECKLIST.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800/80 rounded-lg p-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Safety Notice */}
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <div className="font-bold text-amber-300">Educational Scope &amp; Non-Operational Notice</div>
          <p>
            Module 03 is strictly an educational and documentary 2D geological simulator. It does not generate drilling mud-weight settings, operational pressure windows, wellbore-stability instructions, or field decisions.
          </p>
        </div>
      </div>

      {/* Review Button Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-bold text-white">
            Educational Review Status:{' '}
            <span className={review.reviewed ? 'text-emerald-400' : 'text-amber-400'}>
              {review.reviewed ? 'Reviewed (Educational Only)' : 'Pending Review'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {review.reviewed && formattedTime
              ? `Marked reviewed locally on ${formattedTime}. Does not represent operational authorization or field approval.`
              : 'Click "MODULE 03 REVIEWED" to record educational review status locally.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {review.reviewed && (
            <button
              type="button"
              onClick={onClearReview}
              className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              Clear Status
            </button>
          )}
          <button
            type="button"
            onClick={onMarkReviewed}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
              review.reviewed
                ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>MODULE 03 REVIEWED</span>
          </button>
        </div>
      </div>

      {/* Module 04 Stop Gate */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 text-xs text-slate-400">
        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Stop Gate Active: Module 04 has NOT been built. Awaiting review and explicit user approval of Module 03 before proceeding.
        </span>
      </div>
    </div>
  );
}
