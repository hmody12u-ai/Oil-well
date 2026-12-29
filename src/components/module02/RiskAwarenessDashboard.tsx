import { useState } from 'react';
import { AlertTriangle, ShieldAlert, Wind } from 'lucide-react';
import {
  GAS_COMPOSITION_RECORDS,
  RISK_HINTS_ITEMS,
} from '../../data/bucs151hModule02Data';
import type { GeoAnimState, RiskCategory } from '../../types/module02';
import { DataTagText } from './DataTagBadge';

interface RiskAwarenessDashboardProps {
  anim: GeoAnimState;
  reducedMotion: boolean;
}

const CATEGORIES: Array<'All' | RiskCategory> = [
  'All',
  'Formation-related concerns',
  'Fluid-related concerns',
  'Structural concerns',
  'Gas composition awareness',
  'Data uncertainty',
];

export function RiskAwarenessDashboard({ anim, reducedMotion }: RiskAwarenessDashboardProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | RiskCategory>('All');
  const phase = reducedMotion ? 0 : anim.timeSec;
  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.5);

  const visibleItems =
    activeCategory === 'All'
      ? RISK_HINTS_ITEMS
      : RISK_HINTS_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h2 className="text-sm font-bold text-white">
              Visual 8 — Geological Hints &amp; Hazard-Awareness Dashboard (Section 2.4)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            All 11 source geological hints &amp; gas-composition ranges. Educational awareness only — no numeric risk scores or field operating instructions.
          </p>
        </div>
        <DataTagText category="SOURCE INFORMATION" />
      </div>

      <div className="p-4 space-y-4">
        {/* Gas Composition Awareness Visual Meters (No Risk Scores) */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Wind className="w-4 h-4 text-amber-400" />
              <span>Gas Composition Awareness Ranges (CO₂ &amp; H₂S)</span>
            </div>
            <span className="text-[10.5px] font-mono-tech text-slate-400">
              Educational hazard awareness only (No procedures)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {GAS_COMPOSITION_RECORDS.map((gas) => {
              const isH2s = gas.component === 'H₂S';
              const scaleMax = isH2s ? 3.0 : 10.0;
              const leftPct = (gas.minPct / scaleMax) * 100;
              const widthPct = Math.max(4, ((gas.maxPct - gas.minPct) / scaleMax) * 100);
              return (
                <div
                  key={gas.id}
                  className={`rounded-xl border p-3 space-y-2 ${
                    isH2s
                      ? 'bg-rose-950/30 border-rose-500/40'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      {gas.formation} ·{' '}
                      <span className={isH2s ? 'text-rose-400 font-mono-tech' : 'text-amber-300 font-mono-tech'}>
                        {gas.component}
                      </span>
                    </span>
                    <span className="text-xs font-mono-tech font-extrabold text-white">
                      {gas.rangeDisplay}
                    </span>
                  </div>
                  <div className="relative h-4 bg-slate-950 rounded-md border border-slate-800 overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-sm transition-opacity"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        background: isH2s
                          ? 'linear-gradient(90deg, #f43f5e, #e11d48)'
                          : 'linear-gradient(90deg, #f59e0b, #d97706)',
                        opacity: isH2s ? 0.72 + pulse * 0.28 : 0.9,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono-tech text-slate-500">
                    <span>0%</span>
                    <span>{scaleMax}% scale</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{gas.note}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Hints Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleItems.map((item) => {
            const accentClass =
              item.severityVisual === 'hazard'
                ? 'border-l-rose-500'
                : item.severityVisual === 'caution'
                  ? 'border-l-amber-500'
                  : 'border-l-sky-500';
            return (
              <article
                key={item.id}
                className={`bg-slate-950 border border-slate-800 border-l-4 ${accentClass} rounded-xl p-3.5 space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono-tech text-slate-400">
                      #{String(item.order).padStart(2, '0')} · {item.category}
                    </div>
                    <h3 className="text-xs font-bold text-white mt-0.5">{item.title}</h3>
                  </div>
                  <span className="text-[10px] font-mono-tech text-slate-300 shrink-0">
                    {item.targetInterval}
                  </span>
                </div>

                <p className="text-xs text-slate-100 leading-relaxed bg-slate-900/70 border border-slate-800/80 rounded-lg px-2.5 py-2">
                  {item.sourceStatement}
                </p>

                <p className="text-[11px] text-slate-400 leading-relaxed">{item.educationalNote}</p>

                {item.verificationFlag && (
                  <div className="bg-amber-950/60 border border-amber-500/40 rounded-lg px-2.5 py-2 text-[11px] text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item.verificationFlag}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-500 pt-1 border-t border-slate-800/70">
                  <span>{item.printedPage}</span>
                  <span className="text-amber-400">{item.pdfPage}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
