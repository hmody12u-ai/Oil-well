import type { BitDataClass } from '../../types/module06';

interface BitTagBadgeProps {
  category: BitDataClass;
  compact?: boolean;
}

const STYLES: Record<BitDataClass, string> = {
  'SOURCE DATA': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'VERIFIED EXTERNAL REFERENCE': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'CONCEPTUAL VISUALIZATION': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
};

const SHORT_LABELS: Record<BitDataClass, string> = {
  'SOURCE DATA': 'SOURCE DATA',
  'VERIFIED EXTERNAL REFERENCE': 'EXTERNAL REF',
  'CONCEPTUAL VISUALIZATION': 'CONCEPTUAL 2D',
};

export function BitTagBadge({ category, compact = false }: BitTagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border font-mono-tech font-bold tracking-wide whitespace-nowrap ${
        compact ? 'text-[9.5px]' : 'text-[10.5px]'
      } ${STYLES[category]}`}
    >
      {compact ? SHORT_LABELS[category] : category}
    </span>
  );
}
