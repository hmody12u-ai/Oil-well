import { useState } from 'react';
import { Gauge } from 'lucide-react';
import { PRESSURE_LOSS_PATHS } from '../../data/bucs151hModule05Data';
import type {
  HydraulicSectionId,
  Module05AnimState,
  PressureLossCategoryId,
} from '../../types/module05';
import { HydraulicCirculationSimulator } from './HydraulicCirculationSimulator';
import { HydraulicTagBadge } from './HydraulicTagBadge';

interface PressureLossExplorerProps {
  sectionId: HydraulicSectionId;
  anim: Module05AnimState;
  reducedMotion: boolean;
  onChangeSection: (id: HydraulicSectionId) => void;
}

export function PressureLossExplorer({
  sectionId,
  anim,
  reducedMotion,
  onChangeSection,
}: PressureLossExplorerProps) {
  const [selectedId, setSelectedId] = useState<PressureLossCategoryId>('system_loss');
  const activePath =
    PRESSURE_LOSS_PATHS.find((p) => p.id === selectedId) ?? PRESSURE_LOSS_PATHS[0];

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              Pressure-Loss Distribution &amp; Flow-Path Explorer
            </h3>
          </div>
          <HydraulicTagBadge category="SOURCE DATA" compact />
        </div>
        <p className="text-xs text-slate-400">
          Select any of the five pressure-loss categories below to highlight its physical segment on the animated 2D circulation diagram and inspect documented values vs. un-tabulated source items.
        </p>

        {/* 5 Selectable Pressure Loss Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2.5">
          {PRESSURE_LOSS_PATHS.map((p) => {
            const isSel = selectedId === p.id;
            const tableDisplay =
              sectionId === 'hyd-8-5'
                ? p.tableValue85Upper === p.tableValue85Lower
                  ? p.tableValue85Upper
                  : `${p.tableValue85Upper} / ${p.tableValue85Lower}`
                : p.tableValue60;
            const isMissing = tableDisplay.includes('Not provided');

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`text-left rounded-xl border p-3 space-y-1.5 transition cursor-pointer ${
                  isSel
                    ? 'bg-slate-800 border-white/60 shadow-sm'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.colorHex }} />
                  <span className="text-[11px] font-bold text-white leading-tight">{p.titleEn}</span>
                </div>
                <div
                  className={`text-xs pt-0.5 ${
                    isMissing
                      ? 'italic text-amber-300 text-[10.5px]'
                      : 'font-mono-tech font-extrabold text-emerald-300'
                  }`}
                >
                  {tableDisplay}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Path Detailed Explanation (EN + AR) */}
        <div
          className="rounded-xl border bg-slate-950 p-4 space-y-2 text-xs leading-relaxed"
          style={{ borderColor: `${activePath.colorHex}66` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: activePath.colorHex }} />
              <span>{activePath.titleEn}</span>
            </div>
            <span className="text-[10.5px] font-mono-tech text-slate-400">{activePath.sourceLabel}</span>
          </div>
          <p className="text-slate-300">{activePath.explanationEn}</p>
          <p className="text-sky-200/95" dir="rtl">
            <strong>{activePath.titleAr}:</strong> {activePath.explanationAr}
          </p>
        </div>
      </section>

      {/* Live Highlighted Animated 2D Circulation Simulator */}
      <HydraulicCirculationSimulator
        sectionId={sectionId}
        anim={anim}
        reducedMotion={reducedMotion}
        onChangeSection={onChangeSection}
        highlightedLossPath={selectedId}
      />
    </div>
  );
}
