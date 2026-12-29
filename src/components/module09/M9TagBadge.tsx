import type { M9TagCategory } from '../../types/module09';

interface M9TagBadgeProps {
  category: M9TagCategory;
  compact?: boolean;
}

const STYLE_MAP: Record<M9TagCategory, string> = {
  'SOURCE DATA': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'PLANNED CALCULATION': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'CONCEPTUAL VISUALIZATION': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  'SOURCE NOTE': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
};

export function M9TagBadge({ category, compact = false }: M9TagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border font-mono-tech font-semibold whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[9.5px]' : 'px-2 py-0.5 text-[10px]'
      } ${STYLE_MAP[category]}`}
    >
      {category}
    </span>
  );
}
