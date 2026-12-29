import { CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import { MODULE02_COMPLETION_CHECKLIST } from '../../data/bucs151hModule02Data';
import type { ReviewRecord } from '../../types/module01';

interface Module02ReviewPanelProps {
  review: ReviewRecord;
  onMarkReviewed: () => void;
  onClearReview: () => void;
}

export function Module02ReviewPanel({
  review,
  onMarkReviewed,
  onClearReview,
}: Module02ReviewPanelProps) {
  const formattedTime = review.reviewedAtIso
    ? new Date(review.reviewedAtIso).toLocaleString()
    : null;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">
          Module 02 Completion Checklist ({MODULE02_COMPLETION_CHECKLIST.length} Requirements)
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {MODULE02_COMPLETION_CHECKLIST.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800/80 rounded-lg p-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Educational Scope & Safety Notice */}
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <div className="font-bold text-amber-300">Educational Scope &amp; Non-Operational Notice</div>
          <p>
            Module 02 is an educational and documentary 2D geological and reservoir visualizer for BUCS-151H. It does not generate drilling procedures, equipment-control commands, well shut-in steps, or injection-rate directives.
          </p>
          <p className="text-slate-400">
            Marking Module 02 reviewed records educational review only — it does not constitute operational approval or geological sign-off.
          </p>
        </div>
      </div>

      {/* Action Card */}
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
              ? `Marked reviewed locally on ${formattedTime}. Educational review only — not field approval.`
              : 'Click "MODULE 02 REVIEWED" to record educational review status locally.'}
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
            <span>MODULE 02 REVIEWED</span>
          </button>
        </div>
      </div>

      {/* Module 03 Stop Gate */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 text-xs text-slate-400">
        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Stop Gate Active: Module 03 has NOT been built. Awaiting review and explicit approval of Module 02 before proceeding.
        </span>
      </div>
    </div>
  );
}
