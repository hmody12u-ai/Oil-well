import type { HseRiskRecord } from '../../types/module16';

interface RiskMatrixPanelProps {
  risks: HseRiskRecord[];
  selectedCell: { likelihood: number; severity: number } | null;
  onSelectCell: (cell: { likelihood: number; severity: number } | null) => void;
  useResidual?: boolean;
}

const LIKELIHOOD_LABELS = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Very Likely'];
const SEVERITY_LABELS = ['Minor', 'Low', 'Medium', 'High', 'Very High'];

function cellColor(score: number): string {
  if (score >= 16) return 'bg-rose-600/80 border-rose-400/70 text-white';
  if (score >= 10) return 'bg-orange-500/80 border-orange-300/70 text-slate-950';
  if (score >= 5) return 'bg-amber-400/80 border-amber-200/70 text-slate-950';
  return 'bg-emerald-600/75 border-emerald-400/70 text-white';
}

export function RiskMatrixPanel({
  risks,
  selectedCell,
  onSelectCell,
  useResidual = false,
}: RiskMatrixPanelProps) {
  const counts = new Map<string, number>();
  for (const r of risks) {
    const l = useResidual ? r.residualLikelihood : r.likelihood;
    const s = useResidual ? r.residualSeverity : r.severity;
    const key = `${l}-${s}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[10.5px] text-slate-400">
        <span>{useResidual ? 'Residual Risk (Post-Controls)' : 'Initial Risk (5×5 ALARP Matrix)'}</span>
        {selectedCell && (
          <button
            type="button"
            onClick={() => onSelectCell(null)}
            className="text-cyan-300 hover:underline cursor-pointer"
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-[56px_repeat(5,minmax(0,1fr))] gap-1 text-[10px]">
        {[5, 4, 3, 2, 1].map((sev) => (
          <div key={sev} className="contents">
            <div className="flex items-center justify-end pr-1.5 text-[9.5px] text-slate-400 font-medium leading-tight text-right">
              {SEVERITY_LABELS[sev - 1]}
            </div>
            {[1, 2, 3, 4, 5].map((lik) => {
              const score = lik * sev;
              const count = counts.get(`${lik}-${sev}`) ?? 0;
              const isSelected =
                selectedCell?.likelihood === lik && selectedCell?.severity === sev;
              return (
                <button
                  key={`${lik}-${sev}`}
                  type="button"
                  onClick={() =>
                    onSelectCell(
                      isSelected ? null : { likelihood: lik, severity: sev }
                    )
                  }
                  className={`h-9 rounded-md border flex flex-col items-center justify-center font-mono-tech font-bold transition cursor-pointer ${cellColor(score)} ${
                    isSelected ? 'ring-2 ring-white scale-[1.03]' : 'opacity-90 hover:opacity-100'
                  }`}
                  title={`Likelihood ${lik} (${LIKELIHOOD_LABELS[lik - 1]}) × Severity ${sev} (${SEVERITY_LABELS[sev - 1]}) = ${score} · ${count} hazard(s)`}
                >
                  <span className="text-[10px] leading-none">{score}</span>
                  {count > 0 && (
                    <span className="text-[8.5px] leading-none mt-0.5 px-1 rounded bg-slate-950/65 text-white">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
        <div />
        {LIKELIHOOD_LABELS.map((lbl) => (
          <div key={lbl} className="text-[8.5px] text-slate-400 text-center pt-0.5 truncate">
            {lbl}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-slate-400 pt-1 border-t border-slate-800/80">
        <span>1–4 Low · 5–9 Medium</span>
        <span>10–15 High · 16–25 Critical</span>
      </div>
    </div>
  );
}
