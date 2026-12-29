import type { HydraulicDataClass } from '../../types/module05';

interface HydraulicTagBadgeProps {
  category: HydraulicDataClass;
  compact?: boolean;
}

const STYLE_MAP: Record<HydraulicDataClass, string> = {
  'SOURCE DATA': 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
  'DERIVED DATA': 'text-sky-300 border-sky-500/40 bg-sky-950/60',
  'CONCEPTUAL VISUALIZATION': 'text-violet-300 border-violet-500/40 bg-violet-950/60',
};

const SHORT_LABEL: Record<HydraulicDataClass, string> = {
  'SOURCE DATA': 'SOURCE',
  'DERIVED DATA': 'DERIVED',
  'CONCEPTUAL VISUALIZATION': 'CONCEPTUAL',
};

export function HydraulicTagBadge({ category, compact = false }: HydraulicTagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold tracking-wide whitespace-nowrap ${STYLE_MAP[category]}`}
    >
      {compact ? SHORT_LABEL[category] : category}
    </span>
  );
}
