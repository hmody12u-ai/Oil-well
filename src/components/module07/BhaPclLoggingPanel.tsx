import { AlertTriangle, ScanSearch } from 'lucide-react';
import {
  BHA_CONFIGURATIONS,
  MODULE07_META,
  PCL_CONFIG_IDS,
} from '../../data/bucs151hModule07Data';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaPclLoggingPanelProps {
  onSelectConfig: (id: string) => void;
}

export function BhaPclLoggingPanel({ onSelectConfig }: BhaPclLoggingPanelProps) {
  const pclConfigs = BHA_CONFIGURATIONS.filter((c) => PCL_CONFIG_IDS.includes(c.id));

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ScanSearch className="w-4 h-4 text-teal-300" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            7.6 PCL Logging Configurations
          </h2>
          <BhaTagBadge category="SOURCE DATA" compact />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Source footnote states: <strong className="text-emerald-200">&ldquo;Trip Logging shall be displaced by PCL according to tool status.&rdquo;</strong> Both configurations are displayed separately and labeled <strong className="text-amber-300">&ldquo;PCL Logging if applicable.&rdquo;</strong> No logging tool measurements or operational procedures are invented.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {pclConfigs.map((cfg) => (
          <article
            key={cfg.id}
            className="bg-slate-900 border border-teal-500/40 rounded-2xl p-4 space-y-3 flex flex-col"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-teal-300">
                  {cfg.code} — {cfg.holeSizeDisplay} Hole
                </h3>
                <p className="text-[11px] text-amber-300 font-semibold">{cfg.sourceNote}</p>
              </div>
              <BhaTagBadge category="NEEDS VERIFICATION" compact />
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono-tech text-xs text-emerald-200">
              {cfg.rawSourceString}
            </div>

            {/* Clean vertical schematic list (bottom to top) */}
            <div className="space-y-1.5 flex-1">
              {[...cfg.sequence].reverse().map((s, revIdx) => {
                const posFromBottom = cfg.sequence.length - revIdx;
                return (
                  <div
                    key={s.id}
                    className={`rounded-lg border px-3 py-2 flex items-center justify-between text-xs ${
                      s.kind === 'pcl'
                        ? 'bg-teal-950/50 border-teal-500/50 text-teal-100'
                        : 'bg-slate-950 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-[10px] text-slate-400">
                        #{posFromBottom}
                      </span>
                      <span className="font-bold">{s.rawLabel}</span>
                    </div>
                    <span className="font-mono-tech text-[11px] text-emerald-300">
                      {s.quantityLabel ?? 'To surface'}
                    </span>
                  </div>
                );
              })}
            </div>

            {cfg.needsVerificationNote && (
              <div className="bg-amber-950/40 border border-amber-500/35 rounded-lg p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{cfg.needsVerificationNote}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onSelectConfig(cfg.id)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white cursor-pointer transition"
            >
              Open {cfg.id} in 2D Schematic
            </button>
          </article>
        ))}
      </div>

      <p className="text-[11px] text-slate-500 italic">
        {MODULE07_META.schematicDisclaimer} {MODULE07_META.educationalDisclaimer}
      </p>
    </div>
  );
}
