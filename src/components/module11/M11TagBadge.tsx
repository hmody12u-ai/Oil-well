import type { M11TagCategory } from '../../types/module11';

interface M11TagBadgeProps {
  category: M11TagCategory;
  compact?: boolean;
}

const STYLE_BY_TAG: Record<M11TagCategory, string> = {
  SOURCE: 'text-emerald-300',
  'SOURCE REFERENCE': 'text-cyan-300',
  'EDUCATIONAL CONCEPT': 'text-sky-300',
  'ANIMATED SCHEMATIC': 'text-indigo-300',
  'REQUIRES VERIFICATION': 'text-rose-300',
};

export function M11TagBadge({ category, compact = false }: M11TagBadgeProps) {
  return (
    <span
      className={`font-mono-tech font-semibold tracking-wide whitespace-nowrap ${STYLE_BY_TAG[category]} ${
        compact ? 'text-[9.5px]' : 'text-[10.5px]'
      }`}
    >
      · {category}
    </span>
  );
}
