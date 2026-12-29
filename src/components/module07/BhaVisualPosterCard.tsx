import { useEffect, useState } from 'react';
import { Expand, Info, X } from 'lucide-react';
import { BhaTagBadge } from './BhaTagBadge';

const BHA_POSTER_SRC =
  '/assets/aistudio/file_000000006f9c9210abe9e794b300337c_0f365bd2.png';

export function BhaVisualPosterCard() {
  const [expanded, setExpanded] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  return (
    <>
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 bg-slate-950/60 border-b border-slate-800">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-white">
                Conceptual BHA Wellbore Overview Poster
              </h3>
              <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              Illustrative artwork only — depicts a simplified sample list (omitting 8.5-E, 8.5-F, 8.5-G, 6-D, and 6-E) and generic tool ordering. Use the live interactive schematic below for all 19 verified BUCS-151H configurations.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!imgError && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Expand className="w-3.5 h-3.5 text-cyan-300" />
                <span>Zoom Poster</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/50 text-indigo-200 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap"
            >
              {expanded ? 'Hide Poster' : 'Show Poster'}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5">
              {imgError ? (
                <div className="min-h-[260px] rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col items-center justify-center p-6 text-center gap-2">
                  <Info className="w-6 h-6 text-amber-400" />
                  <div className="text-xs font-bold text-slate-200">
                    Conceptual BHA Overview Poster
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Poster artwork could not be loaded. Use the interactive 2D wellbore schematic below to inspect all 19 verified configurations.
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="group relative w-full rounded-xl overflow-hidden border border-slate-700 bg-slate-950 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  aria-label="Enlarge conceptual BHA overview poster"
                >
                  <img
                    src={BHA_POSTER_SRC}
                    alt="Conceptual BHA Bottom Hole Assembly overview poster for BUCS-151H showing wellbore rock strata, drill string tools, PDC bit, and tricone bit"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full max-h-[420px] object-contain mx-auto transition-transform duration-200 group-hover:scale-[1.015]"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-slate-950/85 text-slate-100 text-[10px] font-semibold flex items-center gap-1">
                    <Expand className="w-3 h-3 text-cyan-300" />
                    <span>Click to enlarge</span>
                  </span>
                </button>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="text-sm font-bold text-white">
                How to read this overview artwork vs. the verified simulator
              </div>
              <ul className="space-y-2 list-disc list-inside text-slate-300">
                <li>
                  <strong className="text-white">Visual Concept:</strong> Helps orient learners to a vertical wellbore passing through layered sedimentary formations with a metallic drill string descending from surface to bottomhole.
                </li>
                <li>
                  <strong className="text-amber-300">Simplified Sample List:</strong> The poster lists a partial subset of configurations for visual orientation and omits{' '}
                  <span className="font-mono-tech text-slate-100">8.5-E</span>,{' '}
                  <span className="font-mono-tech text-slate-100">8.5-F</span>,{' '}
                  <span className="font-mono-tech text-slate-100">8.5-G</span>,{' '}
                  <span className="font-mono-tech text-slate-100">6-D</span>, and{' '}
                  <span className="font-mono-tech text-slate-100">6-E</span>.
                </li>
                <li>
                  <strong className="text-amber-300">Generic Component Stack:</strong> The tool order shown on the artwork is purely illustrative — for example, actual BUCS-151H directional strings follow the exact bottom-to-top sequence in the source table.
                </li>
                <li>
                  <strong className="text-emerald-300">Verified Engineering Note Preserved:</strong>{' '}
                  &ldquo;BHA shall be adjusted according to actual drilling situation.&rdquo;
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>

      {zoomOpen && !imgError && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Conceptual BHA overview poster full view"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-white">
                  Conceptual BHA Overview Poster — BUCS-151H
                </div>
                <div className="text-[11px] text-amber-300">
                  Illustrative visual reference only. Use the interactive simulator for all 19 exact configurations.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
                aria-label="Close zoomed poster"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 p-3 flex items-center justify-center">
              <img
                src={BHA_POSTER_SRC}
                alt="Full-size conceptual BHA overview poster for BUCS-151H"
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
