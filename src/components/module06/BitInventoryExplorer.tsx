import { useMemo, useState } from 'react';
import { ArrowLeftRight, Filter, Search, X } from 'lucide-react';
import {
  BIT_PLAN_RECORDS,
  BIT_SECTION_LIST,
  MANUFACTURER_OPTIONS,
  MODULE06_META,
} from '../../data/bucs151hModule06Data';
import type { BitPlanRecord, BitSizeId, BitType } from '../../types/module06';
import { BitTagBadge } from './BitTagBadge';
import { OriginalBitPhotoPanel } from './OriginalBitPhotoPanel';

interface BitInventoryExplorerProps {
  onOpenAnimation: (type: BitType) => void;
}

export function BitInventoryExplorer({
  onOpenAnimation,
}: BitInventoryExplorerProps) {
  const [sizeFilter, setSizeFilter] = useState<BitSizeId | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<BitType | 'All'>('All');
  const [mfrFilter, setMfrFilter] = useState<(typeof MANUFACTURER_OPTIONS)[number]>('All');
  const [query, setQuery] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIT_PLAN_RECORDS.filter((r) => {
      if (sizeFilter !== 'All' && r.sizeId !== sizeFilter) return false;
      if (typeFilter !== 'All' && r.type !== typeFilter) return false;
      if (mfrFilter !== 'All' && r.manufacturer !== mfrFilter) return false;
      if (
        q &&
        !`${r.model} ${r.iadcCode} ${r.manufacturer} ${r.sourceNote} ${r.sizeDisplay}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sizeFilter, typeFilter, mfrFilter, query]);

  const filteredQty = filtered.reduce((acc, r) => acc + r.plannedQuantity, 0);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedRecords: BitPlanRecord[] = compareIds
    .map((id) => BIT_PLAN_RECORDS.find((r) => r.id === id))
    .filter((r): r is BitPlanRecord => Boolean(r));

  const resetFilters = () => {
    setSizeFilter('All');
    setTypeFilter('All');
    setMfrFilter('All');
    setQuery('');
  };

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Interactive Bit Selection &amp; Program Inventory
              </h2>
              <BitTagBadge category="SOURCE DATA" compact />
            </div>
            <p className="text-xs text-slate-400">
              Filter BUCS-151H planned drilling-program bit records by size, type, manufacturer, or model. All quantities represent &ldquo;{MODULE06_META.plannedQuantityLabel}&rdquo; — not warehouse stock levels.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition ${
                viewMode === 'table' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              Table View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition ${
                viewMode === 'cards' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              Photo Cards
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <label className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search model, IADC code, manufacturer..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </label>

          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value as BitSizeId | 'All')}
            aria-label="Filter by bit size"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="All">All Bit Sizes (5)</option>
            {BIT_SECTION_LIST.map((sec) => (
              <option key={sec.sizeId} value={sec.sizeId}>
                {sec.sizeDisplay} Hole Section
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as BitType | 'All')}
            aria-label="Filter by bit type"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="All">All Types (PDC &amp; Tricone)</option>
            <option value="PDC">PDC Only</option>
            <option value="Tricone">Tricone Only</option>
          </select>

          <select
            value={mfrFilter}
            onChange={(e) =>
              setMfrFilter(e.target.value as (typeof MANUFACTURER_OPTIONS)[number])
            }
            aria-label="Filter by manufacturer"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            {MANUFACTURER_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Manufacturers (4)' : m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Showing <strong className="text-white font-mono-tech">{filtered.length}</strong> of 9 source rows · Planned Quantity in Selection:{' '}
            <strong className="text-emerald-300 font-mono-tech">{filteredQty}</strong>{' '}
            {filteredQty === 1 ? 'bit' : 'bits'}
          </span>
          {(sizeFilter !== 'All' ||
            typeFilter !== 'All' ||
            mfrFilter !== 'All' ||
            query !== '') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-cyan-300 hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Side-by-side record comparison drawer */}
        {comparedRecords.length > 0 && (
          <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <ArrowLeftRight className="w-4 h-4" />
                <span>Comparing {comparedRecords.length}/2 Selected Source Records</span>
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Clear Comparison
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {comparedRecords.map((rec) => (
                <OriginalBitPhotoPanel
                  key={rec.id}
                  record={rec}
                  onOpenAnimation={onOpenAnimation}
                  compact
                />
              ))}
            </div>
          </div>
        )}

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Photo</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Bit Size</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Type</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Model</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">IADC</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Manufacturer</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    Planned Qty
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Source Note</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                      No BUCS-151H bit-plan records match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    const selectedForCompare = compareIds.includes(r.id);
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="px-3 py-2">
                          <div
                            className={`w-12 h-12 rounded-lg border border-slate-700 flex items-center justify-center p-1 ${
                              r.sourcePhotoBg === 'dark' ? 'bg-slate-950' : 'bg-white'
                            }`}
                          >
                            <img
                              src={r.photoPath}
                              alt={r.photoAlt}
                              className="max-h-10 max-w-full object-contain"
                            />
                          </div>
                        </td>
                        <td className="px-3 py-2 font-mono-tech font-bold text-white whitespace-nowrap">
                          {r.sizeDisplay}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              r.type === 'PDC'
                                ? 'bg-cyan-500/15 text-cyan-200 border-cyan-500/40'
                                : 'bg-amber-500/15 text-amber-200 border-amber-500/40'
                            }`}
                          >
                            {r.type}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-bold text-white whitespace-nowrap">
                          {r.model}
                        </td>
                        <td className="px-3 py-2 font-mono-tech text-slate-200 whitespace-nowrap">
                          {r.iadcCode}
                        </td>
                        <td className="px-3 py-2 text-slate-200 whitespace-nowrap">
                          {r.manufacturer}
                          {r.manufacturerSpellingDiscrepancy && (
                            <span
                              className="text-[10px] text-amber-300 ml-1"
                              title={`Original source spelling: "${r.sourceManufacturerSpelling}"`}
                            >
                              *
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono-tech font-extrabold text-emerald-300 whitespace-nowrap">
                          {r.plannedQuantity}
                        </td>
                        <td className="px-3 py-2 text-slate-300 min-w-[160px]">
                          {r.sourceNote}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleCompare(r.id)}
                              className={`px-2 py-1 rounded-md border text-[10.5px] font-semibold cursor-pointer transition ${
                                selectedForCompare
                                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                                  : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-white'
                              }`}
                            >
                              {selectedForCompare ? 'Selected' : 'Compare'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenAnimation(r.type)}
                              className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10.5px] font-semibold text-white cursor-pointer transition"
                            >
                              2D Anim
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((rec) => (
              <OriginalBitPhotoPanel
                key={rec.id}
                record={rec}
                onOpenAnimation={onOpenAnimation}
              />
            ))}
          </div>
        )}

        <p className="text-[11px] text-slate-400 leading-relaxed">
          <strong className="text-amber-300">* Note:</strong> {MODULE06_META.discrepancyNote}{' '}
          {MODULE06_META.photoReuseNote}
        </p>
      </section>
    </div>
  );
}
