import { useEffect, useState } from 'react';
import { Expand, Info, X } from 'lucide-react';
import { BitTagBadge } from './BitTagBadge';

interface CutawayLabelItem {
  id: string;
  label: string;
  side: 'Left' | 'Right';
  role: string;
}

const PDC_CUTAWAY_LABELS: CutawayLabelItem[] = [
  {
    id: 'api-connection',
    label: 'API Connection',
    side: 'Left',
    role: 'Standardized threaded pin that connects the drill bit directly into the bit sub, motor, RSS, or bottomhole assembly.',
  },
  {
    id: 'identification-slot',
    label: 'Identification Slot',
    side: 'Left',
    role: 'Machined recess used to stamp or mark bit identification details for tracking and rig-floor verification.',
  },
  {
    id: 'crown-chamfer',
    label: 'Crown Chamfer',
    side: 'Left',
    role: 'Beveled transition area on the upper shoulder of the blades that helps protect the gauge region and guide cuttings into the junk slots.',
  },
  {
    id: 'gauge-pad',
    label: 'Gauge Pad',
    side: 'Left',
    role: 'Stabilizing flat surface along the outer bit diameter that maintains borehole size and reduces lateral vibration or wobble.',
  },
  {
    id: 'shank',
    label: 'Shank',
    side: 'Right',
    role: 'Steel upper neck section connecting the threaded API connection to the matrix or steel bit body, housing the internal mud bore.',
  },
  {
    id: 'breaker-slot',
    label: 'Breaker Slot',
    side: 'Right',
    role: 'Flat machined wrench pocket allowing a bit breaker to grip and safely make up or break out the bit at the rig floor.',
  },
  {
    id: 'weld',
    label: 'Weld',
    side: 'Right',
    role: 'Structural joint bonding the upper steel shank to the lower bit crown/body on matrix-body PDC designs.',
  },
  {
    id: 'bit-body',
    label: 'Bit Body',
    side: 'Right',
    role: 'Main structural crown carrying the fixed blades, internal hydraulic passages, nozzle ports, and cutter pockets.',
  },
  {
    id: 'nozzle',
    label: 'Nozzle',
    side: 'Right',
    role: 'Replaceable orifice that directs high-velocity drilling fluid jets to clean cutters, cool the bit face, and sweep rock cuttings upward.',
  },
  {
    id: 'cutters',
    label: 'Cutters',
    side: 'Right',
    role: 'Fixed polycrystalline diamond compact (PDC) elements mounted along the blade profiles to shear rock continuously during rotation.',
  },
];

const PDC_CUTAWAY_SRC = '/assets/aistudio/Screenshot_________________9dfa5710.jpg';

export function PdcCutawayReferenceCard() {
  const [selectedId, setSelectedId] = useState<string>('cutters');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const activeItem =
    PDC_CUTAWAY_LABELS.find((item) => item.id === selectedId) ?? PDC_CUTAWAY_LABELS[0];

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
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-cyan-300">
                PDC Drill Bit Cutaway Anatomy (Reference Illustration)
              </h3>
              <BitTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              Generic cutaway diagram showing standard PDC bit structural terms. Not a specific BUCS-151H manufacturer drawing.
            </p>
          </div>
          {!imgError && (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Expand className="w-3.5 h-3.5 text-cyan-300" />
              <span>Zoom Diagram</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-stretch">
          {/* Cutaway Image Stage */}
          <div className="lg:col-span-7 flex flex-col">
            {imgError ? (
              <div className="flex-1 min-h-[260px] rounded-xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col items-center justify-center p-6 text-center gap-2">
                <Info className="w-6 h-6 text-cyan-400" />
                <div className="text-sm font-bold text-slate-200">
                  PDC Cutaway Anatomy Reference
                </div>
                <p className="text-xs text-slate-400 max-w-sm">
                  The cutaway reference image could not be displayed. Use the interactive label definitions panel to review all 10 standard PDC structural terms.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="group relative flex-1 bg-white rounded-xl border border-slate-700/80 overflow-hidden p-3 flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                aria-label="Open full-size PDC drill bit cutaway anatomy diagram"
              >
                <img
                  src={PDC_CUTAWAY_SRC}
                  alt="Labeled PDC drill bit cutaway anatomy showing API Connection, Identification Slot, Crown Chamfer, Gauge Pad, Shank, Breaker Slot, Weld, Bit Body, Nozzle, and Cutters"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full max-h-[340px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-slate-900/85 text-slate-100 text-[10px] font-semibold flex items-center gap-1 opacity-90 group-hover:opacity-100">
                  <Expand className="w-3 h-3 text-cyan-300" />
                  <span>Click to enlarge</span>
                </span>
              </button>
            )}
          </div>

          {/* Interactive Label Glossary */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-300">
                Select any visible cutaway label to inspect its general function:
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {PDC_CUTAWAY_LABELS.map((item) => {
                  const active = item.id === activeItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`px-2.5 py-2 rounded-lg text-left text-[11px] font-semibold border transition cursor-pointer flex items-center justify-between gap-1 ${
                        active
                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="text-[9.5px] font-mono-tech text-slate-400 shrink-0">
                        {item.side[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-cyan-200">{activeItem.label}</span>
                <span className="text-[10.5px] text-slate-400">
                  {activeItem.side} side callout
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeItem.role}</p>
            </div>

            <div className="text-[10.5px] text-slate-400 leading-relaxed flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                General industry anatomy only — no cutter counts, weld geometries, nozzle sizes, or dimensional tolerances are assumed for BUCS-151H bits.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {zoomOpen && !imgError && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="PDC drill bit cutaway anatomy full view"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-white">
                  PDC Drill Bit Cutaway Anatomy — External Reference
                </div>
                <div className="text-[11px] text-slate-400">
                  Illustrative generic anatomy only; not specific to any BUCS-151H vendor drawing.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
                aria-label="Close zoomed diagram"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white p-4 flex items-center justify-center">
              <img
                src={PDC_CUTAWAY_SRC}
                alt="Full-size PDC drill bit cutaway anatomy diagram"
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
