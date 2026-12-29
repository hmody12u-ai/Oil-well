import type { Module02DataCategory } from '../../types/module02';

interface DataTagBadgeProps {
  category: Module02DataCategory;
  compact?: boolean;
}

const STYLES: Record<Module02DataCategory, string> = {
  'SOURCE INFORMATION': 'text-emerald-400',
  PLANNED: 'text-amber-400',
  SIMULATED: 'text-sky-400',
  CONCEPTUAL: 'text-violet-300',
};

export function DataTagText({ category, compact }: DataTagBadgeProps) {
  const label =
    compact && category === 'SOURCE INFORMATION' ? 'SOURCE' : category;
  return (
    <span className={`font-mono-tech text-[10px] font-bold tracking-wider uppercase ${STYLES[category]}`}>
      {label}
    </span>
  );
}
