import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { OriginalHydraulicChartAsset } from '../../types/module05';
import { HydraulicTagBadge } from './HydraulicTagBadge';

interface OriginalHydraulicChartPanelProps {
  title: string;
  charts: OriginalHydraulicChartAsset[];
}

export function OriginalHydraulicChartPanel({
  title,
  charts,
}: OriginalHydraulicChartPanelProps) {
  const [expanded, setExpanded] = useState<OriginalHydraulicChartAsset | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-white">{title}</h4>
        <HydraulicTagBadge category="SOURCE DATA" compact />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {charts.map((chart) => (
          <figure
            key={chart.id}
            className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/70">
              <span className="text-xs font-bold text-slate-100 truncate">{chart.title}</span>
              <button
                type="button"
                onClick={() => setExpanded(chart)}
                className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-sky-300 flex items-center gap-1 cursor-pointer transition shrink-0"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Enlarge</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(chart)}
              className="bg-white p-2 flex items-center justify-center cursor-zoom-in overflow-hidden"
            >
              <img
                src={chart.imagePath}
                alt={chart.alt}
                className="w-full h-auto block object-contain"
              />
            </button>
            <figcaption className="px-3.5 py-2.5 border-t border-slate-800 space-y-1 text-[11px]">
              <div className="font-semibold text-slate-200">{chart.caption}</div>
              <div className="text-slate-400 font-mono-tech text-[10px]">
                X: {chart.xAxisLabel} · Y: {chart.yAxisLabel}
              </div>
              {chart.sourceNote && (
                <div className="text-amber-300/90 text-[10.5px]">{chart.sourceNote}</div>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Zoom Modal (zero printed page references) */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={expanded.title}
          onClick={() => setExpanded(null)}
        >
          <div
            className="bg-slate-950 border border-slate-700 rounded-2xl max-w-[1220px] w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{expanded.title}</div>
                <div className="text-[11px] text-slate-400 truncate">{expanded.axisRangeNote}</div>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(null)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
                aria-label="Close enlarged hydraulic chart"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white p-3 overflow-auto flex-1">
              <img
                src={expanded.imagePath}
                alt={expanded.alt}
                className="w-full h-auto block min-w-[660px]"
              />
            </div>
            <div className="px-4 py-2.5 border-t border-slate-800 text-xs text-slate-300 flex items-center justify-between gap-2">
              <span>{expanded.caption}</span>
              <HydraulicTagBadge category="SOURCE DATA" compact />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
