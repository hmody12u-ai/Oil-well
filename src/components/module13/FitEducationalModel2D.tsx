import { useEffect, useState } from 'react';
import { MODULE13_META } from '../../data/bucs151hModule13Data';
import type { M13AnimState } from '../../types/module13';
import { M13AnimationControls } from './M13AnimationControls';
import { M13TagBadge } from './M13TagBadge';

interface FitEducationalModel2DProps {
  reducedMotion: boolean;
}

type FormationResponse = 'intact' | 'higher-gradient';

export function FitEducationalModel2D({ reducedMotion }: FitEducationalModel2DProps) {
  const [response, setResponse] = useState<FormationResponse>('intact');
  const [anim, setAnim] = useState<M13AnimState>({
    running: !reducedMotion,
    speed: 1,
    timeSec: 0,
    progress: 0,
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
        progress: (p.progress + dt * p.speed * 0.16) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  const p = anim.timeSec < 0.05 ? 0.65 : anim.progress;
  const phase = p < 0.35 ? 'Applying Conceptual Load' : p < 0.78 ? 'Conceptual Observation Window' : 'Bleed-Back Concept';
  const loadLevel =
    p < 0.35 ? p / 0.35 : p < 0.78 ? 1 : Math.max(0, 1 - (p - 0.78) / 0.22);

  const curvePoint = (u: number) => {
    const cap = response === 'higher-gradient' ? 0.84 : 0.62;
    let yNorm = 0;
    if (u < 0.35) yNorm = (u / 0.35) * cap;
    else if (u < 0.78) yNorm = cap - (response === 'intact' ? 0 : 0.02);
    else yNorm = cap * (1 - (u - 0.78) / 0.22);
    return { x: 46 + u * 310, y: 176 - yNorm * 130 };
  };

  const curvePath = (() => {
    const pts: string[] = [];
    const maxStep = Math.max(1, Math.round(40 * p));
    for (let i = 0; i <= maxStep; i++) {
      const pt = curvePoint(i / 40);
      pts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const fullPath = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const pt = curvePoint(i / 40);
      pts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const activePt = curvePoint(p);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      {/* Permanent Educational Disclaimer Banner */}
      <div className="bg-amber-950/35 border border-amber-500/50 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono-tech font-bold text-amber-300">{MODULE13_META.fitDisclaimer}</span>
        <span className="text-amber-200/80 text-[11px]">
          No source FIT pressure targets, pumping rates, or test sequences are shown.
        </span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Formation Integrity Test (FIT) — Educational Cutaway Model</span>
            <M13TagBadge category="EDUCATIONAL CONCEPT" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Illustrates conceptually how engineers verify that rock just below a casing shoe can withstand anticipated pressure loads without creating fluid loss into the formation.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setResponse('intact')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer ${
              response === 'intact'
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Baseline Shoe Strength
          </button>
          <button
            type="button"
            onClick={() => setResponse('higher-gradient')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer ${
              response === 'higher-gradient'
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Stronger Rock Concept
          </button>
        </div>
      </div>

      <M13AnimationControls
        label="FIT Concept Playback"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((prev) => ({ ...prev, running: true }))}
        onPause={() => setAnim((prev) => ({ ...prev, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, timeSec: 0, progress: 0 })}
        onSpeed={(speed) => setAnim((prev) => ({ ...prev, speed }))}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {/* Animated Casing Shoe Cutaway */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2 overflow-hidden">
          <svg
            viewBox="0 0 420 270"
            className="w-full h-auto block"
            role="img"
            aria-label="Conceptual casing shoe formation integrity test cutaway"
          >
            <defs>
              <linearGradient id="fitMud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.3 + loadLevel * 0.45} />
                <stop offset="100%" stopColor="#0369a1" stopOpacity={0.5 + loadLevel * 0.4} />
              </linearGradient>
            </defs>

            {/* Formation strata */}
            <rect x="0" y="0" width="420" height="80" fill="#1f2937" />
            <rect x="0" y="80" width="420" height="82" fill="#292524" />
            <rect x="0" y="162" width="420" height="108" fill="#1e293b" />
            <text x="14" y="22" fill="#94a3b8" fontSize="9.5" fontWeight="600">Overburden Formation</text>
            <text x="14" y="102" fill="#a8a29e" fontSize="9.5" fontWeight="600">Casing Shoe Zone</text>
            <text x="14" y="186" fill="#cbd5e1" fontSize="9.5" fontWeight="600">Open Hole Below Shoe</text>

            {/* Annular Cement Sheath */}
            <rect x="164" y="0" width="16" height="158" fill="#94a3b8" fillOpacity="0.65" />
            <rect x="240" y="0" width="16" height="158" fill="#94a3b8" fillOpacity="0.65" />

            {/* Casing steel walls */}
            <rect x="180" y="0" width="8" height="160" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
            <rect x="232" y="0" width="8" height="160" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />

            {/* Shoe triangles */}
            <polygon points="180,152 188,152 188,166 178,160" fill="#fbbf24" />
            <polygon points="232,152 240,152 242,160 232,166" fill="#fbbf24" />

            {/* Wellbore fluid column */}
            <rect x="188" y="0" width="44" height="225" fill="url(#fitMud)" />
            <rect x="180" y="160" width="60" height="65" rx="6" fill="url(#fitMud)" stroke="#38bdf8" strokeOpacity="0.4" />

            {/* Animated radial stress rings at open hole */}
            {[0, 1, 2].map((i) => {
              const r = 22 + ((anim.timeSec * 16 + i * 16) % 44) * (0.4 + loadLevel * 0.6);
              const op = Math.max(0, (1 - r / 68) * (0.25 + loadLevel * 0.55));
              return (
                <ellipse
                  key={i}
                  cx="210"
                  cy="192"
                  rx={r + 14}
                  ry={r * 0.62}
                  fill="none"
                  stroke={response === 'higher-gradient' ? '#34d399' : '#38bdf8'}
                  strokeWidth="1.8"
                  strokeOpacity={op}
                />
              );
            })}

            {/* Pressure arrows inside shoe */}
            <g stroke="#bae6fd" strokeWidth="2" opacity={0.45 + loadLevel * 0.5}>
              <line x1="210" y1="30" x2="210" y2="145" strokeDasharray="6 4" />
              <line x1="194" y1="192" x2={182 - loadLevel * 14} y2="192" />
              <line x1="226" y1="192" x2={238 + loadLevel * 14} y2="192" />
            </g>

            {/* Annotations */}
            <text x="275" y="156" fill="#fde68a" fontSize="10" fontWeight="700">Casing Shoe (Concept)</text>
            <text x="275" y="196" fill="#7dd3fc" fontSize="9.5">Open-Hole Pocket</text>
            <text x="275" y="42" fill="#cbd5e1" fontSize="9.5">Cemented Annulus</text>

            <rect x="14" y="238" width="210" height="22" rx="6" fill="#0f172a" stroke="#334155" />
            <text x="24" y="253" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">
              Phase: {phase}
            </text>
          </svg>
        </div>

        {/* Normalized Conceptual Pressure Response Graph */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2 flex flex-col justify-between">
          <svg
            viewBox="0 0 390 216"
            className="w-full h-auto block"
            role="img"
            aria-label="Normalized conceptual FIT pressure response curve"
          >
            {[50, 92, 134, 176].map((y) => (
              <line key={y} x1="46" y1={y} x2="360" y2={y} stroke="#1e293b" strokeDasharray="4 4" />
            ))}
            <line x1="46" y1="24" x2="46" y2="176" stroke="#64748b" strokeWidth="1.5" />
            <line x1="46" y1="176" x2="364" y2="176" stroke="#64748b" strokeWidth="1.5" />

            {/* Conceptual Fracture Band */}
            <rect x="46" y="26" width="310" height="26" fill="#f43f5e" fillOpacity="0.14" />
            <text x="352" y="42" fill="#fda4af" fontSize="8.5" textAnchor="end" fontWeight="600">
              CONCEPTUAL ROCK LIMIT ZONE
            </text>

            <path
              d={fullPath}
              fill="none"
              stroke={response === 'higher-gradient' ? '#10b981' : '#38bdf8'}
              strokeOpacity="0.25"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <path
              d={curvePath}
              fill="none"
              stroke={response === 'higher-gradient' ? '#34d399' : '#38bdf8'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={activePt.x} cy={activePt.y} r="5.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />

            <text x="202" y="200" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
              Conceptual Test Cycle (Normalized — No Real Time)
            </text>
            <text
              x="16"
              y="102"
              fill="#94a3b8"
              fontSize="9.5"
              textAnchor="middle"
              transform="rotate(-90 16 102)"
            >
              Normalized Response
            </text>
          </svg>
          <div className="px-2 pb-1 text-[11px] text-slate-400">
            Educational takeaway: A formation integrity test checks whether rock below the shoe holds an intended design margin cleanly below the conceptual rock breakdown zone.
          </div>
        </div>
      </div>
    </div>
  );
}
