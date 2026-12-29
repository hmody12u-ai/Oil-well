// Museum-grade SVG geological lithology & engineering material pattern definitions
// Each BUCS-151H formation maps to a visually distinguishable petroleum-geology texture.

export function LithologyPatternsDefs({ idPrefix = 'm14' }: { idPrefix?: string }) {
  const pid = (name: string) => `${idPrefix}-pat-${name}`;
  return (
    <defs>
      {/* Upper Fars: yellow-ochre clay, sand stipple, lower shale dashes */}
      <pattern id={pid('clay_sand')} width="28" height="22" patternUnits="userSpaceOnUse">
        <rect width="28" height="22" fill="#9c7c46" />
        <line x1="0" y1="6" x2="28" y2="6" stroke="#785c2d" strokeWidth="0.9" strokeDasharray="6 4" />
        <line x1="0" y1="16" x2="28" y2="16" stroke="#664b21" strokeWidth="0.9" strokeDasharray="5 5" />
        <circle cx="5" cy="3" r="1" fill="#e5c185" />
        <circle cx="14" cy="11" r="1.1" fill="#f0d5a4" />
        <circle cx="22" cy="4" r="0.9" fill="#e5c185" />
        <circle cx="9" cy="19" r="1" fill="#f0d5a4" />
        <circle cx="24" cy="14" r="0.9" fill="#d9b272" />
      </pattern>

      {/* Lower Fars MB5: anhydrite & shale */}
      <pattern id={pid('anhydrite_shale')} width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#6f5c85" />
        <path d="M0 8 L24 8" stroke="#4c3c5e" strokeWidth="1" />
        <path d="M12 0 L12 8 M0 8 L0 16 M24 8 L24 16" stroke="#b9a6cf" strokeWidth="0.8" />
        <line x1="3" y1="12" x2="10" y2="12" stroke="#d5c6e6" strokeWidth="1" />
        <line x1="15" y1="4" x2="21" y2="4" stroke="#d5c6e6" strokeWidth="0.9" strokeDasharray="2 2" />
      </pattern>

      {/* Lower Fars MB4: anhydrite, shale & salt */}
      <pattern id={pid('anhydrite_shale_salt')} width="24" height="18" patternUnits="userSpaceOnUse">
        <rect width="24" height="18" fill="#65507c" />
        <path d="M0 9 H24" stroke="#3f2f52" strokeWidth="1" />
        <path d="M3 3 L7 7 M7 3 L3 7" stroke="#f5d0fe" strokeWidth="0.9" />
        <line x1="12" y1="5" x2="21" y2="5" stroke="#c4b5fd" strokeWidth="0.9" />
        <path d="M15 11 L19 15 M19 11 L15 15" stroke="#f5d0fe" strokeWidth="0.9" />
        <line x1="2" y1="14" x2="10" y2="14" stroke="#a78bfa" strokeWidth="1" />
      </pattern>

      {/* Lower Fars MB3: thick anhydrite with salt, shale & rare limestone */}
      <pattern id={pid('anhydrite_thick')} width="28" height="18" patternUnits="userSpaceOnUse">
        <rect width="28" height="18" fill="#57446e" />
        <path d="M0 5 Q7 2 14 5 T28 5" fill="none" stroke="#c4b5fd" strokeWidth="0.9" />
        <path d="M0 13 Q7 10 14 13 T28 13" fill="none" stroke="#ddd6fe" strokeWidth="0.9" />
        <rect x="3" y="7" width="6" height="3" fill="none" stroke="#93c5fd" strokeWidth="0.6" />
        <path d="M19 7 L22 10 M22 7 L19 10" stroke="#f9a8d4" strokeWidth="0.85" />
      </pattern>

      {/* Lower Fars MB2: massive salt (halite crystal grid) */}
      <pattern id={pid('salt_massive')} width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="#be84a4" />
        <path d="M0 0 L16 16 M16 0 L0 16" stroke="#f9d8ea" strokeWidth="0.7" strokeOpacity="0.65" />
        <rect x="5" y="5" width="6" height="6" fill="none" stroke="#fff1f7" strokeWidth="0.7" strokeOpacity="0.7" />
      </pattern>

      {/* Lower Fars MB1: anhydrite with thin shale & shaly dolomite */}
      <pattern id={pid('anhydrite_dolomite')} width="26" height="16" patternUnits="userSpaceOnUse">
        <rect width="26" height="16" fill="#7c6d94" />
        <line x1="0" y1="8" x2="26" y2="8" stroke="#4a3e5e" strokeWidth="0.9" />
        <line x1="9" y1="0" x2="5" y2="8" stroke="#e2d9f3" strokeWidth="0.8" />
        <line x1="22" y1="8" x2="18" y2="16" stroke="#e2d9f3" strokeWidth="0.8" />
        <line x1="12" y1="12" x2="18" y2="12" stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="3 2" />
      </pattern>

      {/* Jeribe-Euphrate: massive dolomite, locally limestone & anhydrite */}
      <pattern id={pid('dolomite_mix')} width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#3a6e6c" />
        <line x1="0" y1="8" x2="24" y2="8" stroke="#1f4241" strokeWidth="0.9" />
        <line x1="8" y1="0" x2="4" y2="8" stroke="#99f6e4" strokeWidth="0.9" />
        <line x1="20" y1="0" x2="16" y2="8" stroke="#99f6e4" strokeWidth="0.9" />
        <line x1="14" y1="8" x2="10" y2="16" stroke="#99f6e4" strokeWidth="0.9" />
        <line x1="2" y1="12" x2="6" y2="12" stroke="#fde68a" strokeWidth="0.7" />
      </pattern>

      {/* Upper Kirkuk: dolomite, sandstone, limestone & mudstone */}
      <pattern id={pid('dolomite_sand_ls')} width="26" height="18" patternUnits="userSpaceOnUse">
        <rect width="26" height="18" fill="#34665e" />
        <line x1="0" y1="9" x2="26" y2="9" stroke="#1f403b" strokeWidth="0.9" />
        <line x1="9" y1="0" x2="5" y2="9" stroke="#5eead4" strokeWidth="0.8" />
        <line x1="18" y1="9" x2="18" y2="18" stroke="#a7f3d0" strokeWidth="0.8" />
        <circle cx="15" cy="4" r="0.95" fill="#fde68a" />
        <circle cx="21" cy="6" r="0.85" fill="#fde68a" />
        <circle cx="6" cy="14" r="0.95" fill="#fcd34d" />
      </pattern>

      {/* Middle-Lower Kirkuk: shale & limestone */}
      <pattern id={pid('shale_ls')} width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#4f5f6e" />
        <line x1="0" y1="8" x2="24" y2="8" stroke="#2c3742" strokeWidth="1" />
        <line x1="2" y1="4" x2="10" y2="4" stroke="#cbd5e1" strokeWidth="0.9" />
        <line x1="14" y1="4" x2="22" y2="4" stroke="#cbd5e1" strokeWidth="0.9" />
        <line x1="12" y1="8" x2="12" y2="16" stroke="#93c5fd" strokeWidth="0.85" />
      </pattern>

      {/* Jaddala: argillaceous limestone, marl, shale & chert */}
      <pattern id={pid('arg_ls_marl_chert')} width="28" height="18" patternUnits="userSpaceOnUse">
        <rect width="28" height="18" fill="#435a78" />
        <line x1="0" y1="9" x2="28" y2="9" stroke="#26354a" strokeWidth="0.9" />
        <line x1="14" y1="0" x2="14" y2="9" stroke="#93c5fd" strokeWidth="0.8" />
        <ellipse cx="7" cy="14" rx="3.2" ry="1.8" fill="#1e293b" stroke="#bae6fd" strokeWidth="0.6" />
        <line x1="14" y1="13" x2="24" y2="13" stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="3 2" />
      </pattern>

      {/* Aaliji: clean limestone brickwork */}
      <pattern id={pid('limestone')} width="22" height="14" patternUnits="userSpaceOnUse">
        <rect width="22" height="14" fill="#3f6c8a" />
        <line x1="0" y1="7" x2="22" y2="7" stroke="#1e3c52" strokeWidth="0.9" />
        <line x1="11" y1="0" x2="11" y2="7" stroke="#bae6fd" strokeWidth="0.85" />
        <line x1="0" y1="7" x2="0" y2="14" stroke="#bae6fd" strokeWidth="0.85" />
      </pattern>

      {/* Shiranish: argillaceous limestone */}
      <pattern id={pid('arg_ls')} width="24" height="14" patternUnits="userSpaceOnUse">
        <rect width="24" height="14" fill="#35587a" />
        <line x1="0" y1="7" x2="24" y2="7" stroke="#1b3045" strokeWidth="0.9" />
        <line x1="12" y1="0" x2="12" y2="7" stroke="#93c5fd" strokeWidth="0.8" />
        <line x1="3" y1="10.5" x2="9" y2="10.5" stroke="#cbd5e1" strokeWidth="0.8" />
        <line x1="15" y1="10.5" x2="21" y2="10.5" stroke="#cbd5e1" strokeWidth="0.8" />
      </pattern>

      {/* Hartha: chalky & argillaceous limestone */}
      <pattern id={pid('chalky_arg_ls')} width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#3c6f80" />
        <line x1="0" y1="8" x2="24" y2="8" stroke="#1e3e4a" strokeWidth="0.8" />
        <line x1="12" y1="0" x2="12" y2="8" stroke="#a5f3fc" strokeWidth="0.7" />
        <circle cx="5" cy="4" r="0.85" fill="#e0f2fe" />
        <circle cx="17" cy="12" r="0.85" fill="#e0f2fe" />
        <line x1="4" y1="12" x2="9" y2="12" stroke="#bae6fd" strokeWidth="0.7" />
      </pattern>

      {/* Sadi: argillaceous limestone & marl with thin shale */}
      <pattern id={pid('arg_ls_marl_shale')} width="26" height="16" patternUnits="userSpaceOnUse">
        <rect width="26" height="16" fill="#315e78" />
        <path d="M0 8 Q6.5 6 13 8 T26 8" fill="none" stroke="#1a3445" strokeWidth="0.9" />
        <line x1="13" y1="0" x2="13" y2="8" stroke="#7dd3fc" strokeWidth="0.8" />
        <line x1="3" y1="12" x2="10" y2="12" stroke="#cbd5e1" strokeWidth="0.9" />
        <line x1="16" y1="12" x2="23" y2="12" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2 2" />
      </pattern>

      {/* Tanuma: shale, limestone & marl */}
      <pattern id={pid('shale_ls_marl')} width="24" height="14" patternUnits="userSpaceOnUse">
        <rect width="24" height="14" fill="#424d5c" />
        <line x1="1" y1="4" x2="8" y2="4" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="12" y1="4" x2="22" y2="4" stroke="#94a3b8" strokeWidth="0.9" />
        <line x1="0" y1="8" x2="24" y2="8" stroke="#1f2730" strokeWidth="0.9" />
        <line x1="7" y1="8" x2="7" y2="14" stroke="#7dd3fc" strokeWidth="0.75" />
      </pattern>

      {/* Khasib & Mishrif MA: compact limestone */}
      <pattern id={pid('compact_ls')} width="18" height="12" patternUnits="userSpaceOnUse">
        <rect width="18" height="12" fill="#2e606e" />
        <line x1="0" y1="6" x2="18" y2="6" stroke="#183842" strokeWidth="0.8" />
        <line x1="9" y1="0" x2="9" y2="6" stroke="#67e8f9" strokeWidth="0.75" strokeOpacity="0.8" />
        <line x1="0" y1="6" x2="0" y2="12" stroke="#67e8f9" strokeWidth="0.75" strokeOpacity="0.8" />
      </pattern>

      {/* Mishrif MB11 & MB12: compact limestone with thin packstone interbeds */}
      <pattern id={pid('ls_packstone')} width="22" height="14" patternUnits="userSpaceOnUse">
        <rect width="22" height="14" fill="#325c42" />
        <line x1="0" y1="7" x2="22" y2="7" stroke="#1c3626" strokeWidth="0.85" />
        <line x1="11" y1="0" x2="11" y2="7" stroke="#86efac" strokeWidth="0.75" />
        <ellipse cx="6" cy="10.5" rx="2.4" ry="1.3" fill="none" stroke="#a7f3d0" strokeWidth="0.75" />
        <ellipse cx="16" cy="10.5" rx="2.4" ry="1.3" fill="none" stroke="#fcd34d" strokeWidth="0.7" />
      </pattern>

      {/* Mishrif MB21: mainly grainstone — glowing hydrocarbon reservoir pay zone */}
      <pattern id={pid('grainstone')} width="20" height="16" patternUnits="userSpaceOnUse">
        <rect width="20" height="16" fill="#7c4710" />
        <circle cx="4" cy="4" r="2" fill="#b45309" stroke="#fcd34d" strokeWidth="0.7" />
        <circle cx="13" cy="5" r="2.2" fill="#d97706" stroke="#fde68a" strokeWidth="0.7" />
        <circle cx="8" cy="12" r="2.1" fill="#b45309" stroke="#fcd34d" strokeWidth="0.7" />
        <circle cx="17" cy="12" r="1.6" fill="#f59e0b" stroke="#fef3c7" strokeWidth="0.6" />
        <path d="M0 9 Q10 6 20 9" fill="none" stroke="#fbbf24" strokeWidth="0.65" strokeOpacity="0.4" />
      </pattern>

      {/* Engineering Portland Cement Sheath Pattern */}
      <pattern id={`${idPrefix}-cement`} width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="#cbd5e1" fillOpacity="0.88" />
        <circle cx="2" cy="3" r="0.8" fill="#475569" />
        <circle cx="7" cy="2" r="0.65" fill="#64748b" />
        <circle cx="5" cy="7" r="0.85" fill="#334155" />
        <circle cx="9" cy="8" r="0.6" fill="#64748b" />
      </pattern>

      {/* Reservoir glow gradient */}
      <linearGradient id={`${idPrefix}-res-glow`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.18" />
        <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.18" />
      </linearGradient>

      <linearGradient id={`${idPrefix}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0f172a" />
        <stop offset="65%" stopColor="#17253a" />
        <stop offset="100%" stopColor="#263850" />
      </linearGradient>
    </defs>
  );
}
