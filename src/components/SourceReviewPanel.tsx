import { CheckCircle2, FileText, Lock, ShieldAlert } from 'lucide-react';
import { ALL_TRACEABLE_FIELDS, SOURCE_DOCUMENT } from '../data/bucs151hData';
import type { ReviewRecord } from '../types/module01';

interface SourceReviewPanelProps {
  review: ReviewRecord;
  onMarkReviewed: () => void;
  onClearReview: () => void;
}

const CHECKLIST_ITEMS = [
  'All 10 Well Identity source fields extracted and displayed.',
  'Source coordinates (WGS-84 UTM) displayed with zero unverified map conversions.',
  'GL (22 m), RKB-GL (10.7 m), and RTKB (32.7 m) elevations verified with educational glossary.',
  'Target 1 and Target 2 records separated with exact planned TVD, MD, X, and Y values.',
  'Total Depth, Horizontal Length (360.27 m), Formation (Mishrif), and Duration (86 days) verified.',
  'All 2D diagrams animated and clearly labeled SOURCE INFORMATION, PLANNED, or SIMULATED.',
  'Unverified PDF page numbers explicitly state "Not specified in source document."',
];

export function SourceReviewPanel({ review, onMarkReviewed, onClearReview }: SourceReviewPanelProps) {
  const formattedTime = review.reviewedAtIso
    ? new Date(review.reviewedAtIso).toLocaleString()
    : null;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white">Source Document Reference</h3>
            <p className="text-xs font-mono-tech text-amber-300 mt-1 break-all">
              {SOURCE_DOCUMENT.fileName}
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {SOURCE_DOCUMENT.pageNote}
            </p>
            <div className="mt-2 text-[11px] font-mono-tech text-slate-400">
              Total traceable parameters catalogued:{' '}
              <span className="text-white font-bold">{ALL_TRACEABLE_FIELDS.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Completion Requirements Checklist */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">Module 01 Completion Checklist</h3>
        <ul className="space-y-2">
          {CHECKLIST_ITEMS.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Safety & Scope Boundary */}
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <div className="font-bold text-amber-300">Educational Scope &amp; Safety Notice</div>
          <p>
            This application is an educational and documentary 2D simulator — not a live drilling control system. It does not generate executable field instructions, equipment control commands, or operational decisions.
          </p>
          <p className="text-slate-400">
            Module 02 (Geology &amp; Reservoir Summary) is now available via the top switcher. Module 03 remains locked until Module 02 is reviewed and approved.
          </p>
        </div>
      </div>

      {/* Educational Review Status Action */}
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
              ? `Marked reviewed locally on ${formattedTime}. Does not imply field approval or operational authorization.`
              : 'Click "MODULE 01 REVIEWED" to record educational review status only. Does not imply field approval or operational authorization.'}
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
            <span>MODULE 01 REVIEWED</span>
          </button>
        </div>
      </div>

      {/* Module 02 Stop Gate */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 text-xs text-slate-400">
        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Module 01 is preserved and linked to Module 02 (Geology &amp; Reservoir Summary). Module 03 remains locked pending explicit approval.
        </span>
      </div>
    </div>
  );
}
