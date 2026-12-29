import type { M12TagCategory } from '../../types/module12';

interface M12TagBadgeProps {
  category: M12TagCategory;
  compact?: boolean;
}

const STYLE_BY_TAG: Record<M12TagCategory, string> = {
  SOURCE: 'text-emerald-300',
  'SOURCE REQUIREMENT': 'text-cyan-300',
  'EDUCATIONAL ILLUSTRATION': 'text-sky-300',
  'NO LIVE DATA CONNECTED': 'text-slate-400',
  'PLANNED LOGGING REQUIREMENT': 'text-indigo-300',
  'ACTUAL MEASUREMENT': 'text-amber-300',
  'INTERPRETED RESULT': 'text-violet-300',
  'REQUIRES VERIFICATION': 'text-rose-300',
};

export function M12TagBadge({ category, compact = false }: M12TagBadgeProps) {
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
