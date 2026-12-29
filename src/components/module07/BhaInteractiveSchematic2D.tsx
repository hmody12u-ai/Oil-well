import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  FastForward,
  ListOrdered,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  BHA_ENCYCLOPEDIA,
  BHA_HOLE_SIZES,
  MODULE07_META,
} from '../../data/bucs151hModule07Data';
import type {
  BhaAnimState,
  BhaComponentKind,
  BhaConfiguration,
  BhaSequenceItem,
} from '../../types/module07';
import { BhaComponentGlyph } from './BhaComponentGlyph';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaInteractiveSchematic2DProps {
  config: BhaConfiguration;
  anim: BhaAnimState;
  reducedMotion: boolean;
  selectedItemId: string | null;
  onSelectItem: (item: BhaSequenceItem) => void;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (spd: number) => void;
}

const SPEEDS = [
  { label: 'Slow', value: 0.5 },
  { label: 'Normal', value: 1 },
  { label: 'Fast', value: 2 },
];

const KIND_COLOR: Record<BhaComponentKind, string> = {
  pdc_bit: '#22d3ee',
  tricone_bit: '#f59e0b',
  bit_sub: '#94a3b8',
  dc: '#64748b',
  nmdc: '#38bdf8',
  stab: '#818cf8',
  motor: '#f97316',
  rss: '#10b981',
  fv: '#eab308',
  float_sub: '#ca8a04',
  mwd_sub: '#06b6d4',
  mwd: '#0ea5e9',
  lwd: '#a855f7',
  nmdp: '#60a5fa',
  hwdp: '#cbd5e1',
  dp: '#64748b',
  jar: '#ef4444',
  fj: '#f87171',
  agitator: '#ec4899',
  pcl: '#14b8a6',
  xo: '#fbbf24',
};

function getSchematicHeight(kind: BhaComponentKind): number {
  switch (kind) {
    case 'pdc_bit':
    case 'tricone_bit':
    case 'pcl':
      return 52;
    case 'motor':
    case 'rss':
    case 'lwd':
    case 'mwd':
      return 50;
    case 'dc':
    case 'nmdc':
    case 'hwdp':
    case 'dp':
    case 'nmdp':
      return 44;
    case 'stab':
    case 'jar':
    case 'fj':
    case 'agitator':
      return 40;
    default:
      return 32;
  }
}

export function BhaInteractiveSchematic2D({
  config,
  anim,
  reducedMotion,
  selectedItemId,
  onSelectItem,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: BhaInteractiveSchematic2DProps) {
  const [tourActive, setTourActive] = useState(false);

  // Reset selected item when configuration changes
  useEffect(() => {
    setTourActive(false);
  }, [config.id]);

  // Sequence-exploration auto-tour cycling through components bottom -> top
  useEffect(() => {
    if (!tourActive || !anim.running) return;
    const ms = Math.max(650, Math.round(1600 / anim.speed));
    const id = window.setInterval(() => {
      const idx = config.sequence.findIndex((s) => s.id === selectedItemId);
      const nextIdx = idx < 0 ? 0 : (idx + 1) % config.sequence.length;
      onSelectItem(config.sequence[nextIdx]);
    }, ms);
    return () => window.clearInterval(id);
  }, [tourActive, anim.running, anim.speed, config.sequence, selectedItemId, onSelectItem]);

  const hole = BHA_HOLE_SIZES[config.holeSizeId];
  const selectedItem =
    config.sequence.find((s) => s.id === selectedItemId) ?? config.sequence[0];
  const selectedIdx = Math.max(
    0,
    config.sequence.findIndex((s) => s.id === selectedItem.id)
  );
  const encEntry = BHA_ENCYCLOPEDIA.find((e) => e.kind === selectedItem.kind);

  // Build vertical geometry bottom-to-top, then render top-to-bottom visually (bit at bottom!)
  const topPad = 48;
  const bottomPad = 56;
  const orderedTopDown = [...config.sequence].reverse();

  let cursorY = topPad;
  const layout = orderedTopDown.map((item) => {
    const h = getSchematicHeight(item.kind);
    const y = cursorY;
    cursorY += h + 6;
    return { item, y, h, cy: y + h / 2 };
  });
  const totalHeight = cursorY + bottomPad;

  // Live animation offsets
  const tripOffsetY = reducedMotion
    ? 0
    : Math.sin(anim.timeSec * 0.9) * 10;
  const flowDashOffset = reducedMotion ? 0 : -anim.timeSec * 36;
  const pulseGlow = reducedMotion ? 0.8 : 0.55 + Math.sin(anim.timeSec * 4.5) * 0.35;
  const agitatorJitter =
    reducedMotion || !config.hasAgitator ? 0 : Math.sin(anim.timeSec * 22) * 1.6;
  const rssPadToggle = reducedMotion ? true : Math.sin(anim.timeSec * 3.5) > 0;

  const stepComponent = (delta: number) => {
    const nextIdx =
      (selectedIdx + delta + config.sequence.length) % config.sequence.length;
    onSelectItem(config.sequence[nextIdx]);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      {/* Header + Live Animation Mode Badges */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-sm sm:text-base font-extrabold ${hole.accentTextClass}`}>
                {config.code} — {config.title}
              </h3>
              <BhaTagBadge category="SOURCE DATA" compact />
              <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
            </div>
            <p className="text-[11px] text-slate-400">
              Hole Size: <strong className="text-white">{config.holeSizeDisplay}</strong> · Bit / Tool:{' '}
              <strong className="text-white">{config.bitType}</strong> · Source Note:{' '}
              <strong className="text-emerald-300">{config.sourceNote}</strong> ·{' '}
              <span className="text-amber-300 italic">{MODULE07_META.schematicDisclaimer}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tech">
            {config.hasMotor && (
              <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40">
                MOTOR ANIMATION
              </span>
            )}
            {config.hasRss && (
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                RSS STEERING
              </span>
            )}
            {config.hasAgitator && (
              <span className="px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/40">
                AGITATOR OPTION
              </span>
            )}
          </div>
        </div>

        {/* Working Playback & Sequence-Exploration Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {anim.running ? (
              <button
                type="button"
                onClick={onPause}
                className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
              >
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlayResume}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
              >
                <Play className="w-3 h-3" />
                <span>{anim.timeSec > 0 ? 'Resume' : 'Play'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTourActive(false);
                onReset();
              }}
              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <div className="flex items-center gap-1 pl-1.5 border-l border-slate-800">
              <FastForward className="w-3 h-3 text-slate-400" />
              {SPEEDS.map((spd) => (
                <button
                  key={spd.label}
                  type="button"
                  onClick={() => onSpeed(spd.value)}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer transition ${
                    anim.speed === spd.value
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {spd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepComponent(-1)}
              className="p-1.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
              title="Previous component (toward bit)"
              aria-label="Previous component toward bit"
            >
              <SkipBack className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setTourActive((v) => !v)}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition ${
                tourActive
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <ListOrdered className="w-3 h-3" />
              <span>{tourActive ? 'Stop Tour' : 'Sequence Tour'}</span>
            </button>
            <button
              type="button"
              onClick={() => stepComponent(1)}
              className="p-1.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
              title="Next component (toward surface)"
              aria-label="Next component toward surface"
            >
              <SkipForward className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Scrollable 2D SVG Wellbore Assembly + Selected Component Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Scrollable Vertical BHA Schematic */}
        <div className="lg:col-span-7 bg-[#090d16] border-b lg:border-b-0 lg:border-r border-slate-800 max-h-[660px] overflow-y-auto p-3">
          <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-300 px-2 pb-1.5 sticky top-0 bg-[#090d16]/95 z-10 border-b border-slate-800/80 mb-1.5">
            <span>↑ Toward Surface (Top)</span>
            <span className="text-amber-300">{MODULE07_META.schematicDisclaimer}</span>
            <span>Bit / Bottom ↓</span>
          </div>

          <svg
            viewBox={`0 0 560 ${totalHeight}`}
            className="w-full h-auto rounded-xl border border-slate-800/80"
            role="img"
            aria-label={`Animated 2D vertical schematic for ${config.code} ${config.title}`}
          >
            <defs>
              {/* Wellbore cavity & ambient lighting */}
              <linearGradient id="wellboreWallBg" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#261f18" />
                <stop offset="14%" stopColor="#14100d" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="86%" stopColor="#14100d" />
                <stop offset="100%" stopColor="#261f18" />
              </linearGradient>

              <linearGradient id="rockWallEdgeL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5c4732" />
                <stop offset="60%" stopColor="#8d6e4c" />
                <stop offset="100%" stopColor="#d4b48c" />
              </linearGradient>

              <linearGradient id="rockWallEdgeR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d4b48c" />
                <stop offset="40%" stopColor="#8d6e4c" />
                <stop offset="100%" stopColor="#5c4732" />
              </linearGradient>

              {/* Brushed steel cylindrical gradients */}
              <linearGradient id="steelPipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="22%" stopColor="#94a3b8" />
                <stop offset="42%" stopColor="#f1f5f9" />
                <stop offset="60%" stopColor="#94a3b8" />
                <stop offset="85%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              <linearGradient id="steelCollarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="20%" stopColor="#64748b" />
                <stop offset="38%" stopColor="#e2e8f0" />
                <stop offset="56%" stopColor="#cbd5e1" />
                <stop offset="80%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="blueMetalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#082f49" />
                <stop offset="24%" stopColor="#0284c7" />
                <stop offset="45%" stopColor="#7dd3fc" />
                <stop offset="68%" stopColor="#0369a1" />
                <stop offset="100%" stopColor="#082f49" />
              </linearGradient>

              <linearGradient id="indigoStabGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="28%" stopColor="#4f46e5" />
                <stop offset="50%" stopColor="#a5b4fc" />
                <stop offset="76%" stopColor="#3730a3" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>

              <linearGradient id="orangeMotorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#431407" />
                <stop offset="26%" stopColor="#ea580c" />
                <stop offset="46%" stopColor="#fdba74" />
                <stop offset="72%" stopColor="#c2410c" />
                <stop offset="100%" stopColor="#431407" />
              </linearGradient>

              <linearGradient id="emeraldRssGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#022c22" />
                <stop offset="25%" stopColor="#059669" />
                <stop offset="48%" stopColor="#6ee7b7" />
                <stop offset="72%" stopColor="#047857" />
                <stop offset="100%" stopColor="#022c22" />
              </linearGradient>

              <linearGradient id="purpleLwdGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2e1065" />
                <stop offset="26%" stopColor="#7c3aed" />
                <stop offset="48%" stopColor="#d8b4fe" />
                <stop offset="72%" stopColor="#6d28d9" />
                <stop offset="100%" stopColor="#2e1065" />
              </linearGradient>

              <linearGradient id="redJarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#450a0a" />
                <stop offset="25%" stopColor="#dc2626" />
                <stop offset="46%" stopColor="#fca5a5" />
                <stop offset="72%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#450a0a" />
              </linearGradient>

              <linearGradient id="goldBitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="26%" stopColor="#d97706" />
                <stop offset="48%" stopColor="#fde68a" />
                <stop offset="74%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>

              <linearGradient id="tealPclGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#042f2e" />
                <stop offset="25%" stopColor="#0d9488" />
                <stop offset="48%" stopColor="#5eead4" />
                <stop offset="75%" stopColor="#0f766e" />
                <stop offset="100%" stopColor="#042f2e" />
              </linearGradient>

              <linearGradient id="pinkAgitatorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#500724" />
                <stop offset="26%" stopColor="#db2777" />
                <stop offset="48%" stopColor="#f9a8d4" />
                <stop offset="72%" stopColor="#be185d" />
                <stop offset="100%" stopColor="#500724" />
              </linearGradient>

              <linearGradient id="brassXoGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#451a03" />
                <stop offset="28%" stopColor="#ca8a04" />
                <stop offset="50%" stopColor="#fef08a" />
                <stop offset="75%" stopColor="#a16207" />
                <stop offset="100%" stopColor="#422006" />
              </linearGradient>

              <radialGradient id="bitContactGlow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.55" />
                <stop offset="75%" stopColor="#b45309" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="calloutPanelGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#172540" />
                <stop offset="100%" stopColor="#0b1324" />
              </linearGradient>

              <linearGradient id="rightSideBackdrop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#141821" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#090e1a" />
              </linearGradient>
            </defs>

            {/* Full Earthy Background */}
            <rect x="0" y="0" width="560" height={totalHeight} fill="url(#rightSideBackdrop)" />

            {/* Left & Right Layered Geological Sedimentary Rock Strata surrounding Wellbore */}
            {Array.from({ length: Math.ceil(totalHeight / 26) }).map((_, i) => {
              const strataPalette = [
                '#6e5239',
                '#4a3c31',
                '#8a6b48',
                '#383430',
                '#7a5c3c',
                '#57493d',
                '#6b6256',
                '#4e3e2f',
                '#9a7850',
                '#3c332b',
              ];
              const sy = i * 26;
              const col = strataPalette[i % strataPalette.length];
              const wave = (i % 2 === 0 ? 1 : -1) * 2;
              return (
                <g key={`strata-${i}`}>
                  {/* Left formation bed */}
                  <path
                    d={`M0 ${sy} L82 ${sy + wave} L82 ${sy + 27} L0 ${sy + 27} Z`}
                    fill={col}
                  />
                  <line
                    x1="0"
                    y1={sy + 12}
                    x2="80"
                    y2={sy + 12 + wave}
                    stroke="#d6b992"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                  <line
                    x1="6"
                    y1={sy + 20}
                    x2="78"
                    y2={sy + 20 - wave * 0.5}
                    stroke="#1c1917"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  {/* Right formation wall backing */}
                  <path
                    d={`M202 ${sy + wave} L260 ${sy} L260 ${sy + 27} L202 ${sy + 27} Z`}
                    fill={col}
                  />
                  <line
                    x1="204"
                    y1={sy + 13}
                    x2="258"
                    y2={sy + 13 - wave}
                    stroke="#d6b992"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                  {/* Subtle mineral speckles */}
                  <circle cx={14 + (i * 19) % 58} cy={sy + 8 + (i % 3) * 5} r="1.3" fill="#e7d3b7" opacity="0.22" />
                  <circle cx={214 + (i * 17) % 36} cy={sy + 7 + (i % 4) * 4} r="1.2" fill="#e7d3b7" opacity="0.2" />
                </g>
              );
            })}

            {/* Right-side darkened technical slate overlay for clean callouts */}
            <rect x="242" y="0" width="318" height={totalHeight} fill="#080f1d" fillOpacity="0.88" />
            <line x1="242" y1="0" x2="242" y2={totalHeight} stroke="#334155" strokeWidth="1" />

            {/* Rig-floor top steel surface cap */}
            <rect x="0" y="0" width="242" height="14" fill="#1e293b" />
            <rect x="74" y="0" width="136" height="14" fill="#334155" stroke="#64748b" strokeWidth="1" />
            <rect x="112" y="2" width="60" height="10" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.8" />

            {/* Central Open Wellbore Cavity */}
            <rect x="82" y="14" width="120" height={totalHeight - 36} fill="url(#wellboreWallBg)" />

            {/* Textured inner borehole rock wall rims */}
            <rect x="76" y="14" width="8" height={totalHeight - 36} fill="url(#rockWallEdgeL)" opacity="0.92" />
            <rect x="200" y="14" width="8" height={totalHeight - 36} fill="url(#rockWallEdgeR)" opacity="0.92" />

            {/* Subtle jagged rock face roughness along both walls */}
            <polyline
              points={Array.from({ length: Math.floor((totalHeight - 36) / 14) + 1 })
                .map((_, i) => `${82 + (i % 3 === 0 ? 2 : i % 2 === 0 ? -1 : 1)},${14 + i * 14}`)
                .join(' ')}
              fill="none"
              stroke="#e5c8a1"
              strokeWidth="1.2"
              opacity="0.45"
            />
            <polyline
              points={Array.from({ length: Math.floor((totalHeight - 36) / 14) + 1 })
                .map((_, i) => `${202 + (i % 3 === 0 ? -2 : i % 2 === 0 ? 1 : -1)},${14 + i * 14}`)
                .join(' ')}
              fill="none"
              stroke="#e5c8a1"
              strokeWidth="1.2"
              opacity="0.45"
            />

            {/* Animated Annular Return Fluid Streamlines */}
            <line
              x1="93"
              y1={totalHeight - 34}
              x2="93"
              y2="24"
              stroke={hole.accentHex}
              strokeWidth="1.8"
              strokeDasharray="8 12"
              strokeDashoffset={flowDashOffset}
              opacity="0.52"
            />
            <line
              x1="191"
              y1={totalHeight - 34}
              x2="191"
              y2="24"
              stroke={hole.accentHex}
              strokeWidth="1.8"
              strokeDasharray="8 12"
              strokeDashoffset={flowDashOffset}
              opacity="0.52"
            />

            {/* Subtle rising conceptual cuttings in annulus */}
            {[0, 1, 2, 3, 4, 5].map((ci) => {
              const frac = reducedMotion
                ? (ci * 0.16 + 0.1) % 1
                : ((anim.timeSec * 0.11 * anim.speed + ci * 0.17) % 1);
              const cyPos = totalHeight - 40 - frac * (totalHeight - 84);
              const cxPos = ci % 2 === 0 ? 90 + (ci % 3) * 3 : 187 + (ci % 3) * 3;
              return (
                <circle
                  key={`cut-${ci}`}
                  cx={cxPos}
                  cy={cyPos}
                  r={1.6 + (ci % 2) * 0.8}
                  fill="#d6b48c"
                  opacity={0.4 + (1 - frac) * 0.35}
                />
              );
            })}

            {/* Bottomhole rock bed & glowing contact under bit */}
            <path
              d={`M0 ${totalHeight - 34} L82 ${totalHeight - 28} L106 ${totalHeight - 20} L142 ${totalHeight - 17} L176 ${totalHeight - 20} L202 ${totalHeight - 28} L242 ${totalHeight - 34} L242 ${totalHeight} L0 ${totalHeight} Z`}
              fill="#2e241b"
              stroke="#6b5239"
              strokeWidth="1.2"
            />
            <ellipse
              cx="142"
              cy={totalHeight - 24}
              rx="42"
              ry="16"
              fill="url(#bitContactGlow)"
              opacity={reducedMotion ? 0.65 : 0.45 + pulseGlow * 0.45}
            />
            <text
              x="142"
              y={totalHeight - 7}
              textAnchor="middle"
              fill="#fde68a"
              fontSize="8"
              fontFamily="monospace"
              opacity="0.9"
            >
              Bottomhole · {config.holeSizeDisplay} Hole
            </text>

            {/* Top hole-size caption */}
            <rect x="86" y="18" width="112" height="16" rx="4" fill="#0f172a" fillOpacity="0.88" stroke="#334155" strokeWidth="0.8" />
            <text x="142" y="29" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
              ▲ To Surface · {config.holeSizeDisplay}
            </text>

            {/* Animated Moving BHA String Group */}
            <g transform={`translate(0, ${tripOffsetY})`}>
              {/* Central metallic drill-string core */}
              <rect
                x="133"
                y={topPad - 2}
                width="18"
                height={cursorY - topPad - 8}
                fill="url(#steelPipeGrad)"
                stroke="#1e293b"
                strokeWidth="0.8"
              />
              {/* Internal downward fluid pulse */}
              <line
                x1="142"
                y1={topPad}
                x2="142"
                y2={cursorY - 12}
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="6 10"
                strokeDashoffset={-flowDashOffset}
                opacity="0.6"
              />

              {layout.map(({ item, y, h, cy }) => {
                const isSel = item.id === selectedItem.id;
                const color = KIND_COLOR[item.kind];
                const posFromBottom = config.sequence.findIndex((s) => s.id === item.id) + 1;
                const isMotorOrRss = item.kind === 'motor' || item.kind === 'rss';
                const isMeasure = item.kind === 'mwd' || item.kind === 'lwd' || item.kind === 'mwd_sub';
                const yShift = item.kind === 'agitator' ? agitatorJitter : 0;

                return (
                  <g
                    key={item.id}
                    transform={`translate(0, ${yShift})`}
                    className="cursor-pointer"
                    onClick={() => onSelectItem(item)}
                  >
                    {/* Selection highlight band */}
                    {isSel && (
                      <rect
                        x="84"
                        y={y - 3}
                        width="468"
                        height={h + 6}
                        rx="9"
                        fill={`${color}1c`}
                        stroke={color}
                        strokeWidth="1.4"
                        opacity={0.78 + pulseGlow * 0.22}
                      />
                    )}

                    {/* Component Body Shapes with Metallic Shading */}
                    {item.kind === 'pdc_bit' && (
                      <g>
                        {/* Threaded steel shank */}
                        <rect x="125" y={y} width="34" height="14" rx="2" fill="url(#steelCollarGrad)" stroke={isSel ? '#ffffff' : '#64748b'} strokeWidth="1" />
                        <line x1="125" y1={y + 4} x2="159" y2={y + 4} stroke="#334155" strokeWidth="1" />
                        <line x1="125" y1={y + 9} x2="159" y2={y + 9} stroke="#334155" strokeWidth="1" />
                        {/* Gold PDC crown & blades */}
                        <path
                          d={`M110 ${y + 14} L174 ${y + 14} L180 ${y + 34} L167 ${y + h} L117 ${y + h} L104 ${y + 34} Z`}
                          fill="url(#goldBitGrad)"
                          stroke={isSel ? '#ffffff' : '#fde68a'}
                          strokeWidth={isSel ? 2 : 1.3}
                        />
                        <path d={`M124 ${y + 15} L121 ${y + h - 1}`} stroke="#78350f" strokeWidth="2.4" opacity="0.65" />
                        <path d={`M142 ${y + 15} L142 ${y + h - 1}`} stroke="#fef08a" strokeWidth="1.8" opacity="0.5" />
                        <path d={`M160 ${y + 15} L163 ${y + h - 1}`} stroke="#78350f" strokeWidth="2.4" opacity="0.65" />
                        {/* Dark diamond PDC cutters */}
                        {[114, 126, 138, 149, 161, 170].map((cx, cIdx) => (
                          <circle
                            key={cx}
                            cx={cx}
                            cy={y + (cIdx === 0 || cIdx === 5 ? h - 13 : h - 5)}
                            r="3.8"
                            fill="#18181b"
                            stroke="#d4d4d8"
                            strokeWidth="0.9"
                          />
                        ))}
                      </g>
                    )}

                    {item.kind === 'tricone_bit' && (
                      <g>
                        <rect x="125" y={y} width="34" height="12" rx="2" fill="url(#steelCollarGrad)" stroke={isSel ? '#ffffff' : '#94a3b8'} />
                        <path
                          d={`M112 ${y + 12} L172 ${y + 12} L178 ${y + 29} L106 ${y + 29} Z`}
                          fill="url(#blueMetalGrad)"
                          stroke={isSel ? '#ffffff' : '#93c5fd'}
                          strokeWidth="1.3"
                        />
                        <polygon points={`104,${y + 29} 130,${y + 29} 122,${y + h} 105,${y + h - 6}`} fill="url(#blueMetalGrad)" stroke="#bae6fd" strokeWidth="1" />
                        <polygon points={`180,${y + 29} 154,${y + 29} 162,${y + h} 179,${y + h - 6}`} fill="url(#blueMetalGrad)" stroke="#bae6fd" strokeWidth="1" />
                        <polygon points={`131,${y + 29} 153,${y + 29} 142,${y + h + 2}`} fill="url(#blueMetalGrad)" stroke="#fde68a" strokeWidth="1.2" />
                        {/* Roller teeth dots */}
                        {[113, 122, 138, 146, 162, 171].map((tx) => (
                          <circle key={tx} cx={tx} cy={y + h - 8} r="2.2" fill="#e0f2fe" />
                        ))}
                      </g>
                    )}

                    {item.kind === 'pcl' && (
                      <g>
                        <rect x="118" y={y} width="48" height={h} rx="8" fill="url(#tealPclGrad)" stroke={isSel ? '#fff' : '#5eead4'} strokeWidth={isSel ? 2.2 : 1.5} />
                        {[y + 14, y + 26, y + 38].map((py) => (
                          <circle key={py} cx="142" cy={py} r="4.2" fill="#99f6e4" stroke="#042f2e" strokeWidth="1" opacity={pulseGlow} />
                        ))}
                      </g>
                    )}

                    {item.kind === 'stab' && (
                      <g>
                        <rect x="124" y={y} width="36" height={h} rx="2" fill="url(#steelCollarGrad)" stroke="#cbd5e1" strokeWidth="1.1" />
                        {/* Spiral contoured stabilizer blades */}
                        <path d={`M124 ${y + 6} L89 ${y + 12} L89 ${y + h - 12} L124 ${y + h - 6} Z`} fill="url(#blueMetalGrad)" stroke={isSel ? '#ffffff' : '#bae6fd'} strokeWidth="1.2" />
                        <path d={`M160 ${y + 6} L195 ${y + 12} L195 ${y + h - 12} L160 ${y + h - 6} Z`} fill="url(#blueMetalGrad)" stroke={isSel ? '#ffffff' : '#bae6fd'} strokeWidth="1.2" />
                        <line x1="126" y1={y + 8} x2="158" y2={y + h - 8} stroke="#7dd3fc" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
                        <line x1="158" y1={y + 8} x2="126" y2={y + h - 8} stroke="#0c4a6e" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
                      </g>
                    )}

                    {item.kind === 'motor' && (
                      <g>
                        <path
                          d={`M120 ${y} L164 ${y} L164 ${y + 24} L158 ${y + h} L116 ${y + h - 2} L120 ${y + 24} Z`}
                          fill="url(#orangeMotorGrad)"
                          stroke={isSel ? '#fff' : '#fdba74'}
                          strokeWidth={isSel ? 2.2 : 1.5}
                        />
                        <path
                          d={`M127 ${y + 10} Q153 ${y + 18} 127 ${y + 26} Q153 ${y + 34} 127 ${y + 42}`}
                          fill="none"
                          stroke="#ffedd5"
                          strokeWidth="1.8"
                          strokeDasharray="6 4"
                          strokeDashoffset={flowDashOffset * 0.6}
                        />
                        <circle cx="164" cy={y + 24} r="3.5" fill="#fb923c" stroke="#fff7ed" strokeWidth="0.8" opacity={pulseGlow} />
                      </g>
                    )}

                    {item.kind === 'rss' && (
                      <g>
                        <rect x="120" y={y} width="44" height={h} rx="4" fill="url(#emeraldRssGrad)" stroke={isSel ? '#fff' : '#6ee7b7'} strokeWidth={isSel ? 2.2 : 1.5} />
                        <rect
                          x={rssPadToggle ? 94 : 101}
                          y={y + 14}
                          width="22"
                          height="22"
                          rx="3"
                          fill="url(#steelCollarGrad)"
                          stroke="#6ee7b7"
                          strokeWidth="1"
                          opacity={rssPadToggle ? 1 : 0.45}
                        />
                        <rect
                          x={rssPadToggle ? 161 : 168}
                          y={y + 14}
                          width="22"
                          height="22"
                          rx="3"
                          fill="url(#steelCollarGrad)"
                          stroke="#6ee7b7"
                          strokeWidth="1"
                          opacity={rssPadToggle ? 0.45 : 1}
                        />
                        <circle cx="142" cy={cy} r="6" fill="#022c22" stroke="#6ee7b7" strokeWidth="1.4" />
                      </g>
                    )}

                    {isMeasure && (
                      <g>
                        <rect
                          x="119"
                          y={y}
                          width="46"
                          height={h}
                          rx="4"
                          fill={item.kind === 'lwd' ? 'url(#purpleLwdGrad)' : 'url(#blueMetalGrad)'}
                          stroke={isSel ? '#fff' : item.kind === 'lwd' ? '#d8b4fe' : '#7dd3fc'}
                          strokeWidth={isSel ? 2.2 : 1.4}
                        />
                        {/* Machined tool joints */}
                        <rect x="117" y={y} width="50" height="5" rx="1" fill="url(#steelCollarGrad)" />
                        <rect x="117" y={y + h - 5} width="50" height="5" rx="1" fill="url(#steelCollarGrad)" />
                        {/* Sensor bands */}
                        <rect x="126" y={y + 10} width="32" height="6" rx="2" fill={item.kind === 'lwd' ? '#f0abfc' : '#38bdf8'} opacity={pulseGlow} />
                        <rect x="126" y={y + 21} width="32" height="6" rx="2" fill="#e0f2fe" opacity={0.45 + pulseGlow * 0.45} />
                        {h >= 46 && (
                          <rect x="126" y={y + 32} width="32" height="6" rx="2" fill="#c084fc" opacity={pulseGlow} />
                        )}
                      </g>
                    )}

                    {item.kind === 'dc' && (
                      <g>
                        <rect x="118" y={y} width="48" height={h} rx="2" fill="url(#steelCollarGrad)" stroke={isSel ? '#fff' : '#94a3b8'} strokeWidth={isSel ? 2 : 1.2} />
                        <line x1="118" y1={y + 8} x2="166" y2={y + 8} stroke="#334155" strokeWidth="1.2" />
                        <line x1="118" y1={y + h - 8} x2="166" y2={y + h - 8} stroke="#334155" strokeWidth="1.2" />
                      </g>
                    )}

                    {item.kind === 'nmdc' && (
                      <g>
                        <rect x="118" y={y} width="48" height={h} rx="2" fill="url(#blueMetalGrad)" stroke={isSel ? '#fff' : '#7dd3fc'} strokeWidth={isSel ? 2 : 1.4} />
                        <line x1="119" y1={y + 12} x2="165" y2={y + 6} stroke="#e0f2fe" strokeWidth="1.3" opacity="0.65" />
                        <line x1="119" y1={y + 26} x2="165" y2={y + 20} stroke="#e0f2fe" strokeWidth="1.3" opacity="0.65" />
                        <line x1="119" y1={y + 40} x2="165" y2={y + 34} stroke="#e0f2fe" strokeWidth="1.3" opacity="0.65" />
                      </g>
                    )}

                    {item.kind === 'nmdp' && (
                      <g>
                        <rect x="128" y={y} width="28" height={h} rx="2" fill="url(#blueMetalGrad)" stroke={isSel ? '#fff' : '#93c5fd'} strokeWidth="1.4" />
                        <line x1="129" y1={y + 16} x2="155" y2={y + 10} stroke="#dbeafe" strokeWidth="1.2" />
                        <line x1="129" y1={y + 30} x2="155" y2={y + 24} stroke="#dbeafe" strokeWidth="1.2" />
                      </g>
                    )}

                    {item.kind === 'hwdp' && (
                      <g>
                        <rect x="128" y={y} width="28" height={h} fill="url(#steelPipeGrad)" stroke="#cbd5e1" strokeWidth="1" />
                        <rect x="122" y={y + 13} width="40" height={h - 26} rx="2" fill="url(#steelCollarGrad)" stroke={isSel ? '#fff' : '#e2e8f0'} strokeWidth="1.2" />
                      </g>
                    )}

                    {item.kind === 'dp' && (
                      <g>
                        <rect x="131" y={y} width="22" height={h} fill="url(#steelPipeGrad)" stroke={isSel ? '#fff' : '#64748b'} strokeWidth="1" />
                        <rect x="124" y={y} width="36" height="7" rx="1.5" fill="url(#steelCollarGrad)" stroke="#475569" strokeWidth="0.8" />
                        <rect x="124" y={y + h - 7} width="36" height="7" rx="1.5" fill="url(#steelCollarGrad)" stroke="#475569" strokeWidth="0.8" />
                      </g>
                    )}

                    {(item.kind === 'jar' || item.kind === 'fj') && (
                      <g>
                        <rect x="120" y={y} width="44" height={h} rx="3" fill="url(#redJarGrad)" stroke={isSel ? '#fff' : '#fca5a5'} strokeWidth={isSel ? 2.2 : 1.4} />
                        <rect x="116" y={y + 10} width="52" height="6" rx="1" fill="url(#steelCollarGrad)" stroke="#ef4444" strokeWidth="0.8" />
                        <line x1="124" y1={y + h - 12} x2="160" y2={y + h - 12} stroke="#fee2e2" strokeWidth="1.8" />
                      </g>
                    )}

                    {item.kind === 'agitator' && (
                      <g>
                        <rect x="120" y={y} width="44" height={h} rx="3" fill="url(#pinkAgitatorGrad)" stroke={isSel ? '#fff' : '#f9a8d4'} strokeWidth={isSel ? 2.2 : 1.4} />
                        <polyline points={`108,${y + 12} 114,${cy} 108,${y + h - 12}`} fill="none" stroke="#f472b6" strokeWidth="1.8" opacity={pulseGlow} />
                        <polyline points={`176,${y + 12} 170,${cy} 176,${y + h - 12}`} fill="none" stroke="#f472b6" strokeWidth="1.8" opacity={pulseGlow} />
                      </g>
                    )}

                    {(item.kind === 'fv' || item.kind === 'float_sub' || item.kind === 'bit_sub') && (
                      <g>
                        <rect x="123" y={y} width="38" height={h} rx="3" fill="url(#steelCollarGrad)" stroke={isSel ? '#fff' : color} strokeWidth="1.5" />
                        {item.kind !== 'bit_sub' && (
                          <polygon points={`134,${cy + 5} 150,${cy + 5} 142,${cy - 6}`} fill="#eab308" stroke="#fef9c3" strokeWidth="0.8" />
                        )}
                      </g>
                    )}

                    {item.kind === 'xo' && (
                      <polygon
                        points={`123,${y} 161,${y} 153,${y + h} 131,${y + h}`}
                        fill="url(#brassXoGrad)"
                        stroke={isSel ? '#fff' : '#fef08a'}
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Left sequence index medallion */}
                    <circle cx="38" cy={cy} r="11" fill={isSel ? color : '#0f172a'} stroke={color} strokeWidth="1.5" />
                    <text
                      x="38"
                      y={cy + 3.5}
                      textAnchor="middle"
                      fill={isSel ? '#020617' : '#f1f5f9'}
                      fontSize="9.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {posFromBottom}
                    </text>

                    {/* Crisp white-accented leader line with anchor dot on the tool */}
                    <line
                      x1="176"
                      y1={cy}
                      x2="254"
                      y2={cy}
                      stroke={isSel ? '#ffffff' : '#cbd5e1'}
                      strokeWidth={isSel ? 2.2 : 1.4}
                      strokeOpacity={isSel ? 1 : 0.72}
                    />
                    <circle cx="176" cy={cy} r="3.2" fill="#ffffff" stroke={color} strokeWidth="1.3" />
                    <circle cx="254" cy={cy} r="2.2" fill={isSel ? color : '#cbd5e1'} />

                    {/* Navy Callout Badge */}
                    <rect
                      x="258"
                      y={cy - 17}
                      width="286"
                      height="34"
                      rx="9"
                      fill="url(#calloutPanelGrad)"
                      stroke={isSel ? color : '#475569'}
                      strokeWidth={isSel ? 1.8 : 1.1}
                    />
                    <text
                      x="270"
                      y={cy - 2}
                      fill={isSel ? '#ffffff' : '#e2e8f0'}
                      fontSize="11.5"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {item.rawLabel}
                    </text>
                    <text
                      x="270"
                      y={cy + 11.5}
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      Size: {item.sizeDisplay}
                      {item.quantityLabel ? ` · Qty ${item.quantityLabel}` : ''}
                      {isMotorOrRss ? ' · Steering' : ''}
                    </text>

                    {/* Verify marker */}
                    {item.needsVerification && (
                      <text x="480" y={cy + 3.5} textAnchor="end" fill="#fbbf24" fontSize="11.5" fontWeight="bold">
                        !
                      </text>
                    )}

                    {/* Quantity Badge inside right side of callout */}
                    {item.quantityLabel && (
                      <g>
                        <rect
                          x="486"
                          y={cy - 10}
                          width="48"
                          height="20"
                          rx="5"
                          fill={isSel ? `${color}35` : '#0f172a'}
                          stroke={color}
                          strokeWidth="1.1"
                        />
                        <text
                          x="510"
                          y={cy + 3.5}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {item.quantityLabel}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Side: Selected Component Detail Panel + Full Source Sequence String */}
        <div className="lg:col-span-5 p-4 flex flex-col gap-3 bg-slate-900">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-start gap-3">
              <BhaComponentGlyph kind={selectedItem.kind} size={62} />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    Position #{selectedIdx + 1} of {config.sequence.length}
                  </span>
                  {selectedItem.needsVerification ? (
                    <BhaTagBadge category="NEEDS VERIFICATION" compact />
                  ) : (
                    <BhaTagBadge category="SOURCE DATA" compact />
                  )}
                </div>
                <h4 className="text-sm font-extrabold text-white leading-snug">
                  {selectedItem.rawLabel}
                </h4>
                <div className="text-[11px] text-slate-400">
                  {encEntry?.fullName ?? selectedItem.rawLabel}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <div className="text-[10px] text-slate-400">Source-Listed Size</div>
                <div className="font-mono-tech font-bold text-white">{selectedItem.sizeDisplay}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <div className="text-[10px] text-slate-400">Source Quantity</div>
                <div className="font-mono-tech font-bold text-emerald-300">
                  {selectedItem.quantityLabel ?? 'Not listed'}
                </div>
              </div>
            </div>

            {encEntry && (
              <div className="space-y-1.5 text-xs">
                <div className="text-[10.5px] font-semibold text-sky-300">
                  General Engineering Purpose
                </div>
                <p className="text-slate-300 leading-relaxed">{encEntry.purpose}</p>
                <div className="text-[10.5px] text-slate-400 italic">
                  {encEntry.expansionStatusNote}
                </div>
              </div>
            )}

            {selectedItem.detailNote && (
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-[11px] text-slate-300">
                {selectedItem.detailNote}
              </div>
            )}

            {selectedItem.needsVerification && selectedItem.verificationNote && (
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-lg px-2.5 py-2 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{selectedItem.verificationNote}</span>
              </div>
            )}
          </div>

          {/* Complete Raw Source String */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-200">
                Complete Source Sequence (Bottom → Top)
              </span>
              <BhaTagBadge category="SOURCE DATA" compact />
            </div>
            <p className="font-mono-tech text-[11px] text-emerald-200 leading-relaxed break-words">
              {config.rawSourceString}
            </p>
            <div className="flex flex-wrap gap-1 pt-1">
              {config.sequence.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectItem(s)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono-tech border transition cursor-pointer ${
                    s.id === selectedItem.id
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {i + 1}. {s.rawLabel}
                  {s.quantityLabel ? ` ${s.quantityLabel}` : ''}
                </button>
              ))}
            </div>
          </div>

          {config.needsVerificationNote && (
            <div className="bg-amber-950/35 border border-amber-500/35 rounded-xl p-3 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Source Verification Note:</strong> {config.needsVerificationNote}
              </span>
            </div>
          )}

          <p className="text-[10.5px] text-slate-500 italic leading-relaxed">
            {MODULE07_META.schematicDisclaimer} Click any component in the animated 2D schematic or sequence chips above to inspect its role and source details.
          </p>
        </div>
      </div>
    </section>
  );
}
