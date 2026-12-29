import { useEffect, useState } from 'react';
import { MODULE12_META } from '../../data/bucs151hModule12Data';
import type { M12AnimState } from '../../types/module12';
import { M12AnimationControls } from './M12AnimationControls';
import { M12TagBadge } from './M12TagBadge';

interface FluorescenceLab2DProps {
  reducedMotion: boolean;
}

export function FluorescenceLab2D({ reducedMotion }: FluorescenceLab2DProps) {
  const [lampOn, setLampOn] = useState(true);
  const [sampleMode, setSampleMode] = useState<'compare' | 'no-response' | 'indicated'>('compare');
  const [anim, setAnim] = useState<M12AnimState>({
    running: !reducedMotion,
    speed: 1,
    progress: 0.3,
    timeSec: 0,
  });

  useEffect(() => {
    if (reducedMotion) setAnim((p) => ({ ...p, running: false }));
  }, [reducedMotion]);

  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setAnim((p) => ({
        ...p,
        timeSec: p.timeSec + dt * p.speed,
        progress: (p.progress + dt * p.speed * 0.2) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  const sweepX = 180 + (Math.sin(anim.timeSec * 1.4) * 0.5 + 0.5) * 440;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Fluorescence Inspection Concept Chamber</span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visual comparison between cuttings with and without an illustrative fluorescence response. No actual BUCS-151H oil-show observations are represented.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLampOn((v) => !v)}
            className={`px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition ${
              lampOn
                ? 'bg-violet-600/25 border-violet-400/60 text-violet-200'
                : 'bg-slate-950 border-slate-700 text-slate-400'
            }`}
          >
            UV Lamp: {lampOn ? 'ON' : 'OFF'}
          </button>
          {(['compare', 'no-response', 'indicated'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSampleMode(mode)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                sampleMode === mode
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode === 'compare'
                ? 'Side-by-Side'
                : mode === 'no-response'
                  ? 'No Response'
                  : 'Illustrative Glow'}
            </button>
          ))}
        </div>
      </div>

      <M12AnimationControls
        label="UV Inspection Sweep"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, progress: 0, timeSec: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
      />

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <svg
          viewBox="0 0 800 320"
          className="w-full h-auto block"
          role="img"
          aria-label="Conceptual UV fluorescence logging chamber comparing representative rock cuttings"
        >
          <defs>
            <linearGradient id="uvCone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.04" />
            </linearGradient>
            <radialGradient id="glowGold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glowCyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#34d399" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Dark Viewing Hood Housing */}
          <rect x="44" y="24" width="712" height="272" rx="14" fill="#090d16" stroke="#334155" strokeWidth="2.5" />
          <rect x="64" y="42" width="672" height="236" rx="8" fill={lampOn ? '#120d26' : '#0f172a'} stroke="#475569" strokeWidth="1" />

          {/* Lamp Rail & UV Lamp Housing */}
          <rect x="110" y="50" width="580" height="8" rx="4" fill="#334155" />
          <g transform={`translate(${lampOn ? sweepX - 50 : 350}, 46)`}>
            <rect x="0" y="0" width="100" height="22" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.4" />
            <rect x="12" y="16" width="76" height="5" rx="2" fill={lampOn ? '#a78bfa' : '#475569'} />
          </g>

          {/* UV Cone */}
          {lampOn && (
            <polygon
              points={`${sweepX - 38},68 ${sweepX + 38},68 ${sweepX + 145},246 ${sweepX - 145},246`}
              fill="url(#uvCone)"
            />
          )}

          {/* Left Tray: No Fluorescence Response */}
          {(sampleMode === 'compare' || sampleMode === 'no-response') && (
            <g transform={`translate(${sampleMode === 'no-response' ? 270 : 128}, 168)`}>
              <rect x="0" y="0" width="230" height="78" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.8" />
              <rect x="10" y="10" width="210" height="58" rx="4" fill="#0f172a" stroke="#334155" />
              {[
                { x: 46, y: 38, s: 13 },
                { x: 88, y: 42, s: 11 },
                { x: 130, y: 34, s: 14 },
                { x: 174, y: 43, s: 12 },
              ].map((c, i) => (
                <polygon
                  key={i}
                  points={`${c.x - c.s},${c.y} ${c.x - 4},${c.y - c.s * 0.75} ${c.x + c.s * 0.7},${c.y - 6} ${c.x + c.s},${c.y + 4} ${c.x + 2},${c.y + c.s * 0.7} ${c.x - c.s * 0.7},${c.y + 6}`}
                  fill={lampOn ? '#4b5563' : '#78716c'}
                  stroke="#1f2937"
                  strokeWidth="1.2"
                />
              ))}
              <text x="115" y="-10" fill="#cbd5e1" fontSize="11.5" fontWeight="700" textAnchor="middle">
                Non-Fluorescent Control (Illustrative)
              </text>
              <text x="115" y="96" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
                No indicated luminous emission under inspection
              </text>
            </g>
          )}

          {/* Right Tray: Illustrative Fluorescence Response */}
          {(sampleMode === 'compare' || sampleMode === 'indicated') && (
            <g transform={`translate(${sampleMode === 'indicated' ? 270 : 442}, 168)`}>
              <rect x="0" y="0" width="230" height="78" rx="6" fill="#1e293b" stroke={lampOn ? '#fbbf24' : '#64748b'} strokeWidth="1.8" />
              <rect x="10" y="10" width="210" height="58" rx="4" fill="#0f172a" stroke="#334155" />
              {lampOn && (
                <>
                  <circle cx="52" cy="39" r="34" fill="url(#glowGold)" />
                  <circle cx="132" cy="36" r="36" fill="url(#glowCyan)" />
                  <circle cx="180" cy="43" r="30" fill="url(#glowGold)" />
                </>
              )}
              {[
                { x: 52, y: 39, s: 13, glow: '#fde047' },
                { x: 92, y: 44, s: 11, glow: '#78716c' },
                { x: 132, y: 36, s: 14, glow: '#6ee7b7' },
                { x: 180, y: 43, s: 12, glow: '#fbbf24' },
              ].map((c, i) => (
                <polygon
                  key={i}
                  points={`${c.x - c.s},${c.y} ${c.x - 4},${c.y - c.s * 0.75} ${c.x + c.s * 0.7},${c.y - 6} ${c.x + c.s},${c.y + 4} ${c.x + 2},${c.y + c.s * 0.7} ${c.x - c.s * 0.7},${c.y + 6}`}
                  fill={lampOn ? c.glow : '#78716c'}
                  stroke="#1f2937"
                  strokeWidth="1.2"
                />
              ))}
              <text x="115" y="-10" fill="#fde68a" fontSize="11.5" fontWeight="700" textAnchor="middle">
                Illustrative Fluorescence Response
              </text>
              <text x="115" y="96" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
                Conceptual glow only — not actual BUCS-151H samples
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-bold text-cyan-300">Table 12-1 Source Requirement</div>
          <p className="text-slate-300 leading-relaxed">
            {MODULE12_META.fluoroLoggingSummary.sourceRequirement}
          </p>
        </div>
        <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-bold text-amber-300">Safety &amp; Data Scope Notice</div>
          <p className="text-slate-300 leading-relaxed">
            {MODULE12_META.fluoroLoggingSummary.safetyDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
