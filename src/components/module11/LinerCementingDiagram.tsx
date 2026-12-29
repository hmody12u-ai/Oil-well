import { useState } from 'react';
import { GitMerge } from 'lucide-react';
import { MODULE11_META } from '../../data/bucs151hModule11Data';
import type { M11AnimState } from '../../types/module11';
import { CementingAnimationControls } from './CementingAnimationControls';
import { M11TagBadge } from './M11TagBadge';

type LinerPart = 'host-casing' | 'liner-hanger' | 'liner-string' | 'cement-sheath' | 'open-hole';

const LINER_INFO: Record<LinerPart, { title: string; detail: string }> = {
  'host-casing': {
    title: 'Existing 9-5/8" Casing',
    detail: 'Previously installed and cemented host casing extending downward past the liner-lap zone.',
  },
  'liner-hanger': {
    title: '7" Liner Hanger (Source Ref ~2676 m)',
    detail: 'Anchoring slips and sealing element that mechanically suspend the 7" liner inside the 9-5/8" casing. Table 11-1 places Top of Cement at the liner hanger.',
  },
  'liner-string': {
    title: '7" Liner String',
    detail: 'Suspended steel tubular extending from the liner hanger lap down through the open-hole interval to the liner shoe.',
  },
  'cement-sheath': {
    title: 'Liner Annular Cement (Lead & Tail)',
    detail: 'Distinct Lead slurry (upper open-hole/lap zone) and Tail slurry (lower shoe zone) surrounding the liner. No liner setting pressures or volumes invented.',
  },
  'open-hole': {
    title: 'Open-Hole Interval',
    detail: 'Exposed deeper rock section drilled below the 9-5/8" casing shoe prior to running and cementing the 7" liner.',
  },
};

interface LinerCementingDiagramProps {
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
}

export function LinerCementingDiagram({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
}: LinerCementingDiagramProps) {
  const [selected, setSelected] = useState<LinerPart>('liner-hanger');
  const p = anim.progress;
  const t = reducedMotion ? 0 : anim.timeSec;

  const rise = Math.max(0.06, Math.min(1, p * 1.15));
  const shoeY = 416;
  const hangerY = 178;
  const annTop = shoeY - rise * (shoeY - hangerY);
  const tailTop = shoeY - Math.max(0, rise - 0.55) / 0.45 * 78;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <GitMerge className="w-4 h-4 text-sky-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                11.8 Liner Cementing System — 7&quot; Liner &amp; Hanger
              </h2>
              <M11TagBadge category="SOURCE REFERENCE" compact />
            </div>
            <p className="text-xs text-slate-400">
              Cross-section illustrating the 7&quot; liner hung inside existing 9-5/8&quot; casing with animated cement placement up to the liner hanger lap.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-sky-300">
            Hanger Ref: ~2676 m (BUCS-151H)
          </span>
        </div>

        <CementingAnimationControls
          label="Liner Placement"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-4 bg-[#060c18] border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 740 465"
            className="w-full h-auto rounded-xl border border-slate-800 bg-[#08101f]"
            role="img"
            aria-label="Animated 7 inch liner cementing cross section showing liner hanger and cement sheath"
          >
            <defs>
              <linearGradient id="m11LinSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="m11LinBrass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="50%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>

            {/* Open Hole Formation below 9-5/8" shoe */}
            <g onClick={() => setSelected('open-hole')} className="cursor-pointer">
              <rect x="0" y="218" width="740" height="222" fill="#2d343d" />
              <line x1="0" y1="218" x2="740" y2="218" stroke="#94a3b8" strokeWidth="1" strokeDasharray="6 4" opacity="0.45" />
              <rect x="208" y="218" width="174" height="212" rx="10" fill="#111827" stroke={selected === 'open-hole' ? '#38bdf8' : '#78716c'} strokeWidth="2.5" />
            </g>

            {/* Upper existing 9-5/8" Host Casing */}
            <g onClick={() => setSelected('host-casing')} className="cursor-pointer">
              <rect x="208" y="26" width="174" height="196" fill="#0f172a" />
              <rect x="208" y="26" width="14" height="196" fill="url(#m11LinSteel)" stroke={selected === 'host-casing' ? '#38bdf8' : '#0f172a'} strokeWidth="1.5" />
              <rect x="368" y="26" width="14" height="196" fill="url(#m11LinSteel)" stroke={selected === 'host-casing' ? '#38bdf8' : '#0f172a'} strokeWidth="1.5" />
            </g>

            {/* Base mud in liner annulus */}
            <rect x="224" y="182" width="142" height="240" fill="#5c4632" opacity="0.7" />

            {/* Rising Annular Cement Sheath (Lead + Tail) */}
            <g onClick={() => setSelected('cement-sheath')} className="cursor-pointer">
              <rect x="216" y={annTop} width="158" height={shoeY - annTop + 8} rx="4" fill="#0891b2" opacity="0.9" />
              {rise > 0.55 && (
                <rect x="216" y={tailTop} width="158" height={shoeY - tailTop + 8} rx="4" fill="#f59e0b" opacity="0.92" />
              )}
              <line x1="234" y1={shoeY} x2="234" y2={annTop} stroke="#e0f2fe" strokeWidth="2.6" strokeDasharray="8 8" strokeDashoffset={t * 48} />
              <line x1="356" y1={shoeY} x2="356" y2={annTop} stroke="#e0f2fe" strokeWidth="2.6" strokeDasharray="8 8" strokeDashoffset={t * 48} />
            </g>

            {/* 7" Liner String */}
            <g onClick={() => setSelected('liner-string')} className="cursor-pointer">
              <rect x="262" y="176" width="66" height="236" fill="#0f172a" />
              <rect x="252" y="176" width="10" height="236" fill="url(#m11LinSteel)" stroke={selected === 'liner-string' ? '#38bdf8' : '#0f172a'} strokeWidth="1.4" />
              <rect x="328" y="176" width="10" height="236" fill="url(#m11LinSteel)" stroke={selected === 'liner-string' ? '#38bdf8' : '#0f172a'} strokeWidth="1.4" />
              <line x1="295" y1="26" x2="295" y2="404" stroke="#67e8f9" strokeWidth="2.8" strokeDasharray="10 10" strokeDashoffset={-(t * 58)} opacity="0.7" />
              {/* Liner Shoe */}
              <path d="M 252 406 L 338 406 L 328 422 Q 295 430 262 422 Z" fill="url(#m11LinBrass)" stroke="#451a03" strokeWidth="1.2" />
            </g>

            {/* Liner Hanger Anchor Slips & Packer Lap */}
            <g onClick={() => setSelected('liner-hanger')} className="cursor-pointer">
              <polygon points="222,174 252,182 252,198 222,190" fill="url(#m11LinBrass)" stroke={selected === 'liner-hanger' ? '#38bdf8' : '#451a03'} strokeWidth="1.5" />
              <polygon points="368,174 338,182 338,198 368,190" fill="url(#m11LinBrass)" stroke={selected === 'liner-hanger' ? '#38bdf8' : '#451a03'} strokeWidth="1.5" />
              <rect x="222" y="198" width="30" height="14" rx="2" fill="#10b981" />
              <rect x="338" y="198" width="30" height="14" rx="2" fill="#10b981" />
            </g>

            {/* Right Leader Labels */}
            <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#e2e8f0">
              <line x1="382" y1="92" x2="444" y2="92" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="452" y="96">Existing 9-5/8&quot; Casing</text>

              <line x1="368" y1="188" x2="444" y2="188" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="452" y="192" fill="#7dd3fc">Liner Hanger (~2676 m)</text>

              <line x1="338" y1="286" x2="444" y2="286" stroke="#22d3ee" strokeWidth="1.3" />
              <text x="452" y="290" fill="#67e8f9">7&quot; Liner &amp; Lead Slurry</text>

              <line x1="374" y1="368" x2="444" y2="368" stroke="#fbbf24" strokeWidth="1.3" />
              <text x="452" y="372" fill="#fde68a">Tail Slurry (Shoe Zone)</text>

              <text x="295" y="452" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {MODULE11_META.schematicDisclaimer}
              </text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 p-4 bg-slate-900 flex flex-col gap-3 text-xs">
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(LINER_INFO) as LinerPart[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelected(k)}
                className={`px-2.5 py-2 rounded-lg border text-left font-semibold cursor-pointer transition ${
                  selected === k
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {LINER_INFO[k].title.split(' (')[0]}
              </button>
            ))}
          </div>

          <div className="bg-slate-950 border border-sky-500/35 rounded-xl p-3.5 space-y-1.5 flex-1">
            <h3 className="text-sm font-extrabold text-sky-300">{LINER_INFO[selected].title}</h3>
            <p className="text-slate-300 leading-relaxed">{LINER_INFO[selected].detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
