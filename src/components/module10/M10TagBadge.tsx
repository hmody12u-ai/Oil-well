import type { M10TagCategory } from '../../types/module10';

interface M10TagBadgeProps {
  category: M10TagCategory;
  compact?: boolean;
}

const STYLE_MAP: Record<M10TagCategory, string> = {
  'SOURCE STRUCTURE': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'OMITTED FOR SAFETY': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  'EDUCATIONAL CONCEPT': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'CONCEPTUAL VISUALIZATION': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  'REQUIRES VERIFICATION': 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

export function M10TagBadge({ category, compact = false }: M10TagBadgeProps) {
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
