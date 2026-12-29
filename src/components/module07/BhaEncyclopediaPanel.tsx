import { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Search } from 'lucide-react';
import { BHA_ENCYCLOPEDIA } from '../../data/bucs151hModule07Data';
import type { BhaConfiguration, BhaEncyclopediaEntry } from '../../types/module07';
import { BhaComponentGlyph } from './BhaComponentGlyph';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaEncyclopediaPanelProps {
  activeConfig: BhaConfiguration;
  onJumpToComponent?: (itemId: string) => void;
}

const CATEGORIES: Array<'All' | BhaEncyclopediaEntry['category']> = [
  'All',
  'Bit',
  'Tubular',
  'Steering & Stabilization',
  'Downhole Measurement',
  'Valve / Sub',
  'Jar & Friction',
  'Logging',
];

export function BhaEncyclopediaPanel({
  activeConfig,
  onJumpToComponent,
}: BhaEncyclopediaPanelProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | BhaEncyclopediaEntry['category']>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BHA_ENCYCLOPEDIA.filter((e) => {
      if (category !== 'All' && e.category !== category) return false;
      if (
        q &&
        !`${e.abbreviation} ${e.fullName} ${e.purpose} ${e.sourceSizes.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category]);

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-300" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                7.2 BHA Components Encyclopedia (21 Source-Listed Tools)
              </h2>
              <BhaTagBadge category="VERIFIED EXTERNAL REFERENCE" compact />
            </div>
            <p className="text-xs text-slate-400">
              Interactive library covering every component type appearing in the BUCS-151H BHA Plan. Unverified abbreviations are preserved verbatim with clear verification labels.
            </p>
          </div>
          <span className="text-[11px] font-mono-tech text-cyan-300 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1">
            Active Config: {activeConfig.id}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search abbreviation, tool name, or size..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                  category === cat
                    ? 'bg-sky-500/20 text-sky-200 border-sky-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((entry) => {
          const matchesInActive = activeConfig.sequence
            .map((s, idx) => ({ s, pos: idx + 1 }))
            .filter(({ s }) => s.kind === entry.kind);

          return (
            <article
              key={entry.kind}
              className="bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl p-4 flex flex-col gap-3 transition"
            >
              <div className="flex items-start gap-3">
                <BhaComponentGlyph kind={entry.kind} size={62} />
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span
                      className="font-mono-tech text-xs font-extrabold"
                      style={{ color: entry.accentHex }}
                    >
                      {entry.abbreviation}
                    </span>
                    <BhaTagBadge category={entry.dataClass} compact />
                  </div>
                  <h3 className="text-xs font-bold text-white leading-snug">
                    {entry.fullName}
                  </h3>
                  <div className="text-[10px] text-slate-400">{entry.category}</div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed flex-1">
                {entry.purpose}
              </p>

              <div className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-[10.5px] space-y-1">
                <div>
                  <span className="text-slate-400">Source Sizes: </span>
                  <span className="font-mono-tech text-slate-200">
                    {entry.sourceSizes.join(', ')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400">In {activeConfig.id}: </span>
                  {matchesInActive.length === 0 ? (
                    <span className="text-slate-500">Not present</span>
                  ) : (
                    matchesInActive.map(({ s, pos }) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onJumpToComponent?.(s.id)}
                        className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/40 text-cyan-200 font-mono-tech text-[10px] hover:bg-cyan-500/30 cursor-pointer"
                      >
                        Pos #{pos}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {!entry.expansionVerified && (
                <div className="flex items-start gap-1.5 text-[10.5px] text-amber-200 bg-amber-950/40 border border-amber-500/35 rounded-lg px-2.5 py-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{entry.expansionStatusNote}</span>
                </div>
              )}
              {entry.expansionVerified && (
                <div className="text-[10px] text-slate-500 italic">
                  {entry.expansionStatusNote}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
