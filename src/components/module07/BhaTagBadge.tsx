import type { BhaDataClass } from '../../types/module07';

interface BhaTagBadgeProps {
  category: BhaDataClass;
  compact?: boolean;
}

const STYLES: Record<BhaDataClass, string> = {
  'SOURCE DATA': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'VERIFIED EXTERNAL REFERENCE': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'CONCEPTUAL VISUALIZATION': 'bg-cyan-500/15 text-cyan-200 border-cyan-500/40',
  'NEEDS VERIFICATION': 'bg-amber-500/15 text-amber-300 border-amber-500/50',
};

const SHORT: Record<BhaDataClass, string> = {
  'SOURCE DATA': 'SOURCE DATA',
  'VERIFIED EXTERNAL REFERENCE': 'EXTERNAL REF',
  'CONCEPTUAL VISUALIZATION': 'CONCEPTUAL 2D',
  'NEEDS VERIFICATION': 'VERIFY SOURCE',
};

export function BhaTagBadge({ category, compact = false }: BhaTagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border font-mono-tech font-bold tracking-wide whitespace-nowrap ${
        compact ? 'text-[9.5px]' : 'text-[10.5px]'
      } ${STYLES[category]}`}
    >
      {compact ? SHORT[category] : category}
    </span>
  );
}
