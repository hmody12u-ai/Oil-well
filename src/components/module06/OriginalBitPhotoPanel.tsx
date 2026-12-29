import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Maximize2,
  PlayCircle,
  X,
} from 'lucide-react';
import type { BitPlanRecord } from '../../types/module06';
import { MODULE06_META } from '../../data/bucs151hModule06Data';
import { BitTagBadge } from './BitTagBadge';

interface OriginalBitPhotoPanelProps {
  record: BitPlanRecord;
  onOpenAnimation?: (type: BitPlanRecord['type']) => void;
  compact?: boolean;
}

export function OriginalBitPhotoPanel({
  record,
  onOpenAnimation,
  compact = false,
}: OriginalBitPhotoPanelProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showUnavailable, setShowUnavailable] = useState(false);

  const isPdc = record.type === 'PDC';
  const accentBorder = isPdc ? 'border-cyan-500/40' : 'border-amber-500/40';
  const accentText = isPdc ? 'text-cyan-300' : 'text-amber-300';

  return (
    <>
      <article
        className={`bg-slate-900 border ${accentBorder} rounded-2xl overflow-hidden flex flex-col`}
      >
        {/* Top bar */}
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className={`text-sm font-extrabold font-mono-tech ${accentText}`}>
              {record.sizeDisplay}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs font-bold text-white truncate">{record.model}</span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                isPdc
                  ? 'bg-cyan-500/15 text-cyan-200 border-cyan-500/40'
                  : 'bg-amber-500/15 text-amber-200 border-amber-500/40'
              }`}
            >
              {record.type}
            </span>
          </div>
          <BitTagBadge category="SOURCE DATA" compact />
        </div>

        {/* Body */}
        <div className={`p-4 flex flex-col ${compact ? 'gap-3' : 'sm:flex-row gap-4'}`}>
          {/* Original Photo Frame */}
          <div
            className={`relative shrink-0 rounded-xl border border-slate-700 overflow-hidden flex flex-col items-center justify-center p-3 ${
              compact ? 'w-full h-44' : 'w-full sm:w-48 h-48'
            } ${record.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'}`}
          >
            <img
              src={record.photoPath}
              alt={record.photoAlt}
              className="max-h-36 max-w-full object-contain select-none"
              style={{ imageRendering: 'auto' }}
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-[10px] font-semibold text-white flex items-center gap-1 cursor-pointer transition"
              title="Inspect original photograph"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Inspect</span>
            </button>
            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-900/85 text-[9px] font-mono-tech text-emerald-300 border border-emerald-500/40">
              Original Photo
            </span>
          </div>

          {/* Metadata Table */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <div className="text-[10px] text-slate-400">IADC Code</div>
                <div className="font-mono-tech font-bold text-white">{record.iadcCode}</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <div className="text-[10px] text-slate-400">Manufacturer</div>
                <div className="font-semibold text-white truncate">
                  {record.manufacturer}
                  {record.manufacturerSpellingDiscrepancy && (
                    <span className="text-[9.5px] font-mono-tech text-amber-300 ml-1">
                      (&ldquo;{record.sourceManufacturerSpelling}&rdquo;)
                    </span>
                  )}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 col-span-2 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400">
                  {MODULE06_META.plannedQuantityLabel}
                </span>
                <span className="text-sm font-extrabold font-mono-tech text-emerald-300">
                  {record.plannedQuantity} {record.plannedQuantity === 1 ? 'bit' : 'bits'}
                </span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs">
              <div className="text-[10px] text-slate-400 mb-0.5">Source Intended-Use Note</div>
              <div className="font-semibold text-slate-100">{record.sourceNote}</div>
            </div>

            <div className="bg-slate-950/70 border border-sky-500/25 rounded-lg px-3 py-2 text-[11px] text-slate-300 leading-relaxed">
              <span className="font-mono-tech text-[9.5px] text-sky-300 font-bold mr-1.5">
                IADC GENERAL SYNTAX:
              </span>
              {record.iadcMeaningGeneral}
            </div>

            {record.photoReusedInSource && (
              <div className="flex items-start gap-1.5 text-[10.5px] text-amber-200 bg-amber-950/40 border border-amber-500/35 rounded-lg px-2.5 py-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                <span>{record.photoNote}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {onOpenAnimation && (
                <button
                  type="button"
                  onClick={() => onOpenAnimation(record.type)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition"
                >
                  <PlayCircle className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Open 2D {record.type} Animation</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowUnavailable((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 flex items-center gap-1 cursor-pointer transition"
              >
                {showUnavailable ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
                <span>Specs Not Provided in Source</span>
              </button>
            </div>

            {showUnavailable && (
              <ul className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 space-y-1 text-[10.5px] text-slate-400 list-disc list-inside">
                {record.unavailableSpecs.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Original drill-bit photograph for ${record.model}`}
        >
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-white truncate">
                  {record.sizeDisplay} {record.type} — {record.model}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Original photograph extracted from the BUCS-151H Bit Plan table (native embedded resolution preserved)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                aria-label="Close photograph modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className={`p-8 flex items-center justify-center ${
                record.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'
              }`}
            >
              <img
                src={record.photoPath}
                alt={record.photoAlt}
                className="max-h-[55vh] w-auto object-contain"
              />
            </div>
            <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/70 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <div className="text-[10px] text-slate-400">IADC Code</div>
                <div className="font-mono-tech font-bold text-white">{record.iadcCode}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Manufacturer</div>
                <div className="font-semibold text-white">{record.manufacturer}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Planned Qty</div>
                <div className="font-mono-tech font-bold text-emerald-300">
                  {record.plannedQuantity}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Intended Use</div>
                <div className="font-semibold text-slate-200 truncate">{record.sourceNote}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
