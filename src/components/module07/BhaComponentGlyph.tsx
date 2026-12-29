import type { BhaComponentKind } from '../../types/module07';

interface BhaComponentGlyphProps {
  kind: BhaComponentKind;
  size?: number;
}

/** Crisp standalone 2D SVG engineering glyph used inside the BHA Component Encyclopedia. */
export function BhaComponentGlyph({ kind, size = 64 }: BhaComponentGlyphProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0"
      role="img"
      aria-label={`${kind} technical illustration`}
    >
      <rect x="2" y="2" width="60" height="60" rx="10" fill="#070d19" stroke="#1e293b" strokeWidth="1.5" />

      {kind === 'pdc_bit' && (
        <g>
          <rect x="24" y="8" width="16" height="14" rx="2" fill="#475569" stroke="#94a3b8" />
          <path d="M18 22 L46 22 L50 40 L44 52 L20 52 L14 40 Z" fill="#0284c7" stroke="#67e8f9" strokeWidth="1.5" />
          <circle cx="22" cy="46" r="3" fill="#e879f9" />
          <circle cx="32" cy="50" r="3" fill="#e879f9" />
          <circle cx="42" cy="46" r="3" fill="#e879f9" />
          <line x1="32" y1="22" x2="32" y2="48" stroke="#bae6fd" strokeWidth="1.2" strokeDasharray="3 2" />
        </g>
      )}

      {kind === 'tricone_bit' && (
        <g>
          <rect x="24" y="8" width="16" height="13" rx="2" fill="#475569" stroke="#94a3b8" />
          <path d="M19 21 L45 21 L49 36 L15 36 Z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.4" />
          <polygon points="14,36 28,36 22,52 14,48" fill="#0284c7" stroke="#fbbf24" strokeWidth="1.3" />
          <polygon points="50,36 36,36 42,52 50,48" fill="#0284c7" stroke="#fbbf24" strokeWidth="1.3" />
          <polygon points="27,36 37,36 32,54" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.2" />
        </g>
      )}

      {(kind === 'bit_sub' || kind === 'float_sub') && (
        <g>
          <rect x="22" y="14" width="20" height="36" rx="3" fill="#334155" stroke={kind === 'float_sub' ? '#eab308' : '#94a3b8'} strokeWidth="1.8" />
          <line x1="22" y1="22" x2="42" y2="22" stroke="#64748b" strokeWidth="1.5" />
          <line x1="22" y1="42" x2="42" y2="42" stroke="#64748b" strokeWidth="1.5" />
          {kind === 'float_sub' && <polygon points="27,34 37,34 32,26" fill="#eab308" />}
        </g>
      )}

      {kind === 'fv' && (
        <g>
          <rect x="20" y="18" width="24" height="28" rx="4" fill="#422006" stroke="#eab308" strokeWidth="1.8" />
          <polygon points="26,38 38,38 32,24" fill="#facc15" />
          <line x1="24" y1="24" x2="40" y2="24" stroke="#fef08a" strokeWidth="1.6" />
        </g>
      )}

      {kind === 'dc' && (
        <g>
          <rect x="19" y="8" width="26" height="48" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="19" y1="16" x2="45" y2="16" stroke="#1e293b" strokeWidth="2" />
          <line x1="19" y1="48" x2="45" y2="48" stroke="#1e293b" strokeWidth="2" />
          <rect x="25" y="18" width="14" height="28" fill="#334155" />
        </g>
      )}

      {kind === 'nmdc' && (
        <g>
          <rect x="19" y="8" width="26" height="48" rx="2" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.8" />
          {[16, 26, 36, 46].map((y) => (
            <line key={y} x1="20" y1={y} x2="44" y2={y - 5} stroke="#7dd3fc" strokeWidth="1.5" opacity="0.7" />
          ))}
        </g>
      )}

      {kind === 'stab' && (
        <g>
          <rect x="25" y="8" width="14" height="48" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
          <path d="M25 20 L13 24 L13 40 L25 44 Z" fill="#6366f1" stroke="#c7d2fe" strokeWidth="1.4" />
          <path d="M39 20 L51 24 L51 40 L39 44 Z" fill="#6366f1" stroke="#c7d2fe" strokeWidth="1.4" />
        </g>
      )}

      {kind === 'motor' && (
        <g>
          <path d="M22 10 L42 10 L42 29 L38 54 L20 52 L22 29 Z" fill="#9a3412" stroke="#fb923c" strokeWidth="1.8" />
          <path d="M25 20 Q39 26 25 32 Q39 38 25 44" fill="none" stroke="#fed7aa" strokeWidth="1.8" />
          <circle cx="43" cy="29" r="3" fill="#f97316" />
        </g>
      )}

      {kind === 'rss' && (
        <g>
          <rect x="21" y="10" width="22" height="44" rx="3" fill="#064e3b" stroke="#10b981" strokeWidth="1.8" />
          <rect x="13" y="24" width="7" height="16" rx="1.5" fill="#34d399" />
          <rect x="44" y="24" width="7" height="16" rx="1.5" fill="#34d399" />
          <circle cx="32" cy="32" r="5" fill="#052e16" stroke="#6ee7b7" strokeWidth="1.5" />
        </g>
      )}

      {(kind === 'mwd_sub' || kind === 'mwd') && (
        <g>
          <rect x="20" y="9" width="24" height="46" rx="3" fill="#083344" stroke="#22d3ee" strokeWidth="1.8" />
          <circle cx="32" cy="26" r="5" fill="none" stroke="#67e8f9" strokeWidth="1.6" />
          <circle cx="32" cy="26" r="2" fill="#22d3ee" />
          <path d="M24 39 Q32 34 40 39" fill="none" stroke="#67e8f9" strokeWidth="1.6" />
          <path d="M24 44 Q32 39 40 44" fill="none" stroke="#67e8f9" strokeWidth="1.2" opacity="0.7" />
        </g>
      )}

      {kind === 'lwd' && (
        <g>
          <rect x="20" y="8" width="24" height="48" rx="3" fill="#3b0764" stroke="#c084fc" strokeWidth="1.8" />
          <rect x="24" y="16" width="16" height="6" rx="1.5" fill="#a855f7" />
          <rect x="24" y="27" width="16" height="6" rx="1.5" fill="#38bdf8" />
          <rect x="24" y="38" width="16" height="6" rx="1.5" fill="#e879f9" />
        </g>
      )}

      {kind === 'nmdp' && (
        <g>
          <rect x="25" y="8" width="14" height="48" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.6" />
          <line x1="25" y1="22" x2="39" y2="16" stroke="#bfdbfe" strokeWidth="1.3" />
          <line x1="25" y1="34" x2="39" y2="28" stroke="#bfdbfe" strokeWidth="1.3" />
          <line x1="25" y1="46" x2="39" y2="40" stroke="#bfdbfe" strokeWidth="1.3" />
        </g>
      )}

      {kind === 'hwdp' && (
        <g>
          <rect x="26" y="8" width="12" height="48" fill="#475569" stroke="#e2e8f0" strokeWidth="1.4" />
          <rect x="22" y="25" width="20" height="14" rx="2" fill="#64748b" stroke="#f1f5f9" strokeWidth="1.3" />
          <rect x="23" y="8" width="18" height="6" rx="1" fill="#64748b" />
          <rect x="23" y="50" width="18" height="6" rx="1" fill="#64748b" />
        </g>
      )}

      {kind === 'dp' && (
        <g>
          <rect x="27" y="8" width="10" height="48" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="24" y="8" width="16" height="6" rx="1" fill="#64748b" />
          <rect x="24" y="50" width="16" height="6" rx="1" fill="#64748b" />
        </g>
      )}

      {(kind === 'jar' || kind === 'fj') && (
        <g>
          <rect x="21" y="8" width="22" height="48" rx="3" fill="#450a0a" stroke="#f87171" strokeWidth="1.8" />
          <rect x="19" y="22" width="26" height="6" fill="#ef4444" />
          <polygon points="32,33 38,40 34,40 34,48 30,48 30,40 26,40" fill="#fca5a5" />
        </g>
      )}

      {kind === 'agitator' && (
        <g>
          <rect x="22" y="10" width="20" height="44" rx="3" fill="#500724" stroke="#ec4899" strokeWidth="1.8" />
          <polyline points="14,26 18,32 14,38" fill="none" stroke="#f472b6" strokeWidth="1.8" />
          <polyline points="50,26 46,32 50,38" fill="none" stroke="#f472b6" strokeWidth="1.8" />
          <line x1="25" y1="24" x2="39" y2="24" stroke="#fbcfe8" strokeWidth="1.6" />
          <line x1="25" y1="32" x2="39" y2="32" stroke="#fbcfe8" strokeWidth="1.6" />
          <line x1="25" y1="40" x2="39" y2="40" stroke="#fbcfe8" strokeWidth="1.6" />
        </g>
      )}

      {kind === 'pcl' && (
        <g>
          <rect x="22" y="10" width="20" height="44" rx="5" fill="#042f2e" stroke="#14b8a6" strokeWidth="1.8" />
          <circle cx="32" cy="21" r="3" fill="#2dd4bf" />
          <circle cx="32" cy="32" r="3" fill="#5eead4" />
          <circle cx="32" cy="43" r="3" fill="#2dd4bf" />
          <line x1="20" y1="21" x2="14" y2="21" stroke="#5eead4" strokeWidth="1.4" />
          <line x1="44" y1="32" x2="50" y2="32" stroke="#5eead4" strokeWidth="1.4" />
        </g>
      )}

      {kind === 'xo' && (
        <g>
          <polygon points="18,14 46,14 40,50 24,50" fill="#78350f" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="21" y1="25" x2="43" y2="25" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="23" y1="38" x2="41" y2="38" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="3 2" />
        </g>
      )}
    </svg>
  );
}
