import { BUCS151H_FORMATIONS } from '../../data/bucs151hWellModelData';
import type { M14DepthReference, M14FormationLayer } from '../../types/module14';
import { LithologyPatternsDefs } from './LithologyPatternsDefs';

interface GeologicalColumnPanelProps {
  depthRef: M14DepthReference;
  selectedFormationId: string | null;
  onSelectFormation: (f: M14FormationLayer) => void;
}

export function GeologicalColumnPanel({
  depthRef,
  selectedFormationId,
  onSelectFormation,
}: GeologicalColumnPanelProps) {
  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl flex flex-col overflow-hidden h-full">
      <div className="px-2.5 py-2 border-b border-slate-800 bg-slate-950/80">
        <div className="text-[11px] font-bold text-white tracking-wide flex items-center justify-between gap-1">
          <span>Geological Column</span>
          <span className="text-[9px] font-mono-tech text-amber-300 font-semibold">PREDICTED</span>
        </div>
        <div className="text-[9.5px] text-slate-400 leading-tight mt-0.5">
          Predicted tops (RTKB) — not measured actuals
        </div>
      </div>

      {/* Column Header */}
      <div className="grid grid-cols-[1fr_56px_34px] gap-1 px-2 py-1.5 text-[9.5px] font-mono-tech text-slate-400 border-b border-slate-800 bg-slate-950/50">
        <span>Formation</span>
        <span className="text-right">{depthRef} (m)</span>
        <span className="text-center">Lith.</span>
      </div>

      {/* Scrollable Stratigraphic Stack */}
      <div className="overflow-y-auto divide-y divide-slate-800/70 flex-1 max-h-[620px]">
        {BUCS151H_FORMATIONS.map((fm) => {
          const isSelected = selectedFormationId === fm.id;
          const depthVal =
            fm.id === 'upper-fars'
              ? '— —'
              : depthRef === 'TVD'
                ? fm.topTvdRtkb?.toFixed(2) ?? '—'
                : fm.topMdRtkb?.toFixed(2) ?? '—';

          return (
            <button
              key={fm.id}
              type="button"
              onClick={() => onSelectFormation(fm)}
              className={`w-full grid grid-cols-[1fr_56px_34px] gap-1 items-center px-2 py-1.5 text-left transition cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/20 ring-1 ring-inset ring-cyan-400/60'
                  : fm.isMainTarget
                    ? 'bg-amber-950/35 hover:bg-amber-900/35'
                    : fm.isReservoir
                      ? 'bg-emerald-950/25 hover:bg-emerald-900/25'
                      : 'hover:bg-slate-800/70'
              }`}
              title={`${fm.name}: ${fm.lithology} (TVD-RTKB ${fm.topTvdRtkb ?? 'blank'} m | MD-RTKB ${fm.topMdRtkb ?? 'blank'} m)`}
            >
              <div className="min-w-0">
                <div
                  className={`text-[10.5px] font-semibold leading-tight truncate ${
                    fm.isMainTarget
                      ? 'text-amber-300'
                      : fm.isTdMarker
                        ? 'text-amber-400 font-bold'
                        : fm.isReservoir
                          ? 'text-emerald-200'
                          : 'text-slate-100'
                  }`}
                >
                  {fm.name}
                </div>
                {fm.isMainTarget && (
                  <div className="text-[8.5px] font-mono-tech text-amber-400/90 leading-tight">
                    Main Pay · T1→T2
                  </div>
                )}
              </div>

              <span className="text-[9.5px] font-mono-tech text-right tabular-nums text-slate-300">
                {depthVal}
              </span>

              <svg
                viewBox="0 0 30 18"
                className="w-[30px] h-[18px] rounded-[2px] border border-slate-600/80 shrink-0 mx-auto"
                aria-hidden="true"
              >
                <LithologyPatternsDefs idPrefix={`col-${fm.id}`} />
                <rect width="30" height="18" fill={`url(#col-${fm.id}-pat-${fm.patternId})`} />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="px-2 py-1.5 bg-slate-950/80 border-t border-slate-800 text-[9px] text-slate-400 flex items-center justify-between">
        <span>{BUCS151H_FORMATIONS.length - 1} Formations + TD</span>
        <span className="font-mono-tech text-emerald-300">Click to inspect</span>
      </div>
    </div>
  );
}
