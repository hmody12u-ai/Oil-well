import { useState } from 'react';
import {
  BIT_PLAN_RECORDS,
  BIT_SECTIONS,
  COMPARISON_ROWS,
} from '../../data/bucs151hModule06Data';
import type { BitSizeId, Module06AnimState } from '../../types/module06';
import { BitTagBadge } from './BitTagBadge';
import { PdcBitAnimated2D } from './PdcBitAnimated2D';
import { TriconeBitAnimated2D } from './TriconeBitAnimated2D';

interface PdcVsTriconeComparisonProps {
  anim: Module06AnimState;
  reducedMotion: boolean;
}

const DUAL_BIT_SIZES: BitSizeId[] = ['16', '12-1/4', '8-1/2', '6'];

export function PdcVsTriconeComparison({
  anim,
  reducedMotion,
}: PdcVsTriconeComparisonProps) {
  const [selectedSize, setSelectedSize] = useState<BitSizeId>('8-1/2');

  const pdcRec = BIT_PLAN_RECORDS.find(
    (b) => b.sizeId === selectedSize && b.type === 'PDC'
  );
  const triRec = BIT_PLAN_RECORDS.find(
    (b) => b.sizeId === selectedSize && b.type === 'Tricone'
  );
  const section = BIT_SECTIONS[selectedSize];

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                PDC vs. Tricone Comparison Center
              </h2>
              <BitTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
            </div>
            <p className="text-xs text-slate-400">
              Side-by-side comparison of conceptual rock-breaking mechanics paired with original BUCS-151H Bit Plan photographs. No performance superiority, ROP, or cost ranking is claimed.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {DUAL_BIT_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  selectedSize === sz
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {BIT_SECTIONS[sz].sizeDisplay}
              </button>
            ))}
          </div>
        </div>

        {/* Paired Original Source Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {pdcRec && (
            <div className="bg-slate-950 border border-cyan-500/35 rounded-xl p-3 flex items-center gap-3">
              <div
                className={`w-24 h-24 shrink-0 rounded-lg border border-slate-700 flex items-center justify-center p-2 ${
                  pdcRec.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'
                }`}
              >
                <img
                  src={pdcRec.photoPath}
                  alt={pdcRec.photoAlt}
                  className="max-h-20 max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono-tech font-bold text-cyan-300">
                    {section.sizeDisplay} PDC
                  </span>
                  <BitTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="font-bold text-white truncate">{pdcRec.model}</div>
                <div className="text-[11px] text-slate-400">
                  IADC: <strong className="font-mono-tech text-slate-200">{pdcRec.iadcCode}</strong> ·{' '}
                  {pdcRec.manufacturer} · Qty:{' '}
                  <strong className="font-mono-tech text-emerald-300">{pdcRec.plannedQuantity}</strong>
                </div>
                <div className="text-[11px] text-slate-300 truncate">{pdcRec.sourceNote}</div>
              </div>
            </div>
          )}

          {triRec && (
            <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3 flex items-center gap-3">
              <div
                className={`w-24 h-24 shrink-0 rounded-lg border border-slate-700 flex items-center justify-center p-2 ${
                  triRec.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'
                }`}
              >
                <img
                  src={triRec.photoPath}
                  alt={triRec.photoAlt}
                  className="max-h-20 max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono-tech font-bold text-amber-300">
                    {section.sizeDisplay} Tricone
                  </span>
                  <BitTagBadge category="SOURCE DATA" compact />
                </div>
                <div className="font-bold text-white truncate">{triRec.model}</div>
                <div className="text-[11px] text-slate-400">
                  IADC: <strong className="font-mono-tech text-slate-200">{triRec.iadcCode}</strong> ·{' '}
                  {triRec.manufacturer} · Qty:{' '}
                  <strong className="font-mono-tech text-emerald-300">{triRec.plannedQuantity}</strong>
                </div>
                <div className="text-[11px] text-slate-300 truncate">{triRec.sourceNote}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Side-by-side Live Animated Conceptual 2D Views */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <PdcBitAnimated2D anim={anim} reducedMotion={reducedMotion} compact />
        <TriconeBitAnimated2D anim={anim} reducedMotion={reducedMotion} compact />
      </div>

      {/* General Engineering Comparison Table */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60">
          <h3 className="text-sm font-bold text-white">
            General Mechanism &amp; BUCS-151H Program Comparison
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Attribute</th>
                <th className="px-4 py-2.5 font-semibold text-cyan-300">PDC Bit (Fixed Cutter)</th>
                <th className="px-4 py-2.5 font-semibold text-amber-300">Tricone Bit (Roller Cone)</th>
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Source Class</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.aspect} className="hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-semibold text-white whitespace-nowrap">
                    {row.aspect}
                  </td>
                  <td className="px-4 py-2.5 text-slate-200 leading-relaxed">{row.pdc}</td>
                  <td className="px-4 py-2.5 text-slate-200 leading-relaxed">{row.tricone}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <BitTagBadge category={row.tag} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
