import type { FrictionDataClass } from '../../types/module04';

interface FrictionTagBadgeProps {
  category: FrictionDataClass;
  compact?: boolean;
}

const STYLE_MAP: Record<FrictionDataClass, string> = {
  'SOURCE DATA': 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
  'DERIVED DATA': 'text-sky-300 border-sky-500/40 bg-sky-950/60',
  'SIMULATED ESTIMATE': 'text-fuchsia-300 border-fuchsia-500/45 bg-fuchsia-950/60',
  'CONCEPTUAL VISUALIZATION': 'text-violet-300 border-violet-500/40 bg-violet-950/60',
};

const SHORT_LABEL: Record<FrictionDataClass, string> = {
  'SOURCE DATA': 'SOURCE',
  'DERIVED DATA': 'DERIVED',
  'SIMULATED ESTIMATE': 'SIMULATED',
  'CONCEPTUAL VISUALIZATION': 'CONCEPTUAL',
};

export function FrictionTagBadge({ category, compact = false }: FrictionTagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold tracking-wide whitespace-nowrap ${STYLE_MAP[category]}`}
    >
      {compact ? SHORT_LABEL[category] : category}
    </span>
  );
}
