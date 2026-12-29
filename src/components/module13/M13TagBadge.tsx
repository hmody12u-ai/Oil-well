import type { M13TagCategory } from '../../types/module13';

interface M13TagBadgeProps {
  category: M13TagCategory;
  compact?: boolean;
}

const STYLES: Record<M13TagCategory, string> = {
  SOURCE: 'text-emerald-300',
  'EDUCATIONAL CONCEPT': 'text-sky-300',
  ILLUSTRATIVE: 'text-amber-300',
  'REQUIRES VERIFICATION': 'text-rose-300',
  UNSPECIFIED: 'text-slate-400',
};

export function M13TagBadge({ category, compact = false }: M13TagBadgeProps) {
  return (
    <span
      className={`font-mono-tech font-semibold tracking-wide whitespace-nowrap ${STYLES[category]} ${
        compact ? 'text-[9.5px]' : 'text-[10.5px]'
      }`}
    >
      · {category}
    </span>
  );
}
