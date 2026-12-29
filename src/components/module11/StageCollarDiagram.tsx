import { useState } from 'react';
import { GitFork } from 'lucide-react';
import { MODULE11_META } from '../../data/bucs151hModule11Data';
import type { M11AnimState } from '../../types/module11';
import { CementingAnimationControls } from './CementingAnimationControls';
import { M11TagBadge } from './M11TagBadge';

const STAGE_STEPS = [
  { id: 0, label: 'Run Casing & DV', progress: 0.05 },
  { id: 1, label: 'Stage 1 Cementing', progress: 0.32 },
  { id: 2, label: 'Open DV Ports', progress: 0.56 },
  { id: 3, label: 'Stage 2 Cementing', progress: 0.8 },
  { id: 4, label: 'Close & Isolate', progress: 1.0 },
];

interface StageCollarDiagramProps {
  anim: M11AnimState;
  reducedMotion: boolean;
  onPlayResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeed: (speed: number) => void;
  onSeekProgress: (progress: number) => void;
}

export function StageCollarDiagram({
  anim,
  reducedMotion,
  onPlayResume,
  onPause,
  onReset,
  onSpeed,
  onSeekProgress,
}: StageCollarDiagramProps) {
  const [selectedCallout, setSelectedCallout] = useState<'dv' | 'basket' | 'stage1' | 'stage2'>('dv');
  const p = anim.progress;
  const t = reducedMotion ? 0 : anim.timeSec;

  const stage1Rise = Math.max(0, Math.min(1, (p - 0.1) / 0.34));
  const bombDropped = p >= 0.44;
  const portsOpen = p >= 0.54 && p < 0.94;
  const stage2Rise = Math.max(0, Math.min(1, (p - 0.58) / 0.32));
  const closedPlug = p >= 0.92;

  const dvY = 192;
  const shoeY = 420;
  const s1Top = shoeY - stage1Rise * (shoeY - (dvY + 34));
  const s2Top = dvY - stage2Rise * (dvY - 46);

  const infoMap = {
    dv: {
      title: 'DV Stage Collar (Source Ref ~1900 m)',
      body: 'Mid-string ported sleeve dividing the 9-5/8" casing cementing job into two independent annular columns — Stage 1 below the collar and Stage 2 above.',
    },
    basket: {
      title: 'Cementing Basket',
      body: 'Inverted umbrella-style support mounted below the DV stage collar to help support the weight of upper Stage 2 slurry above weaker intervals.',
    },
    stage1: {
      title: 'First-Stage Cement Column',
      body: 'Cement exits the float shoe and ascends the lower annulus up to the DV stage collar return zone (Table 11-1: 1st stage slurry return to stage collar).',
    },
    stage2: {
      title: 'Second-Stage Cement Column',
      body: 'After the opening bomb seats conceptually and opens radial DV ports, Stage 2 slurry exits sideways into the upper annulus up to surface.',
    },
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <GitFork className="w-4 h-4 text-amber-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                11.7 Two-Stage Cementing — 9-5/8&quot; Casing &amp; DV Stage Collar
              </h2>
              <M11TagBadge category="SOURCE REFERENCE" compact />
            </div>
            <p className="text-xs text-slate-400">
              Dedicated animated cutaway showing Stage 1 (shoe to collar), conceptual DV port opening, Stage 2 (collar to surface), and closing plug. Zero pressure setpoints shown.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-amber-300">
            DV Ref: ~1900 m (BUCS-151H)
          </span>
        </div>

        <CementingAnimationControls
          label="Two-Stage Demo"
          anim={anim}
          reducedMotion={reducedMotion}
          onPlayResume={onPlayResume}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
          onSeekProgress={onSeekProgress}
          steps={STAGE_STEPS}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-4 bg-[#060c18] border-b lg:border-b-0 lg:border-r border-slate-800">
          <svg
            viewBox="0 0 740 470"
            className="w-full h-auto rounded-xl border border-slate-800 bg-[#08101f]"
            role="img"
            aria-label="Animated two-stage cementing schematic with DV stage collar"
          >
            <defs>
              <linearGradient id="m11DvSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="m11DvBrass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="50%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>

            {/* Surrounding formation */}
            <rect x="190" y="34" width="210" height="404" rx="14" fill="#1e293b" stroke="#78716c" strokeWidth="2.5" />
            {/* Base drilling mud in annulus */}
            <rect x="198" y="42" width="194" height="388" rx="10" fill="#5c4632" />

            {/* Stage 1 Annular Cement (Shoe -> DV Collar) */}
            {stage1Rise > 0.01 && (
              <g onClick={() => setSelectedCallout('stage1')} className="cursor-pointer">
                <rect x="198" y={s1Top} width="194" height={shoeY - s1Top + 10} rx="6" fill="#0891b2" opacity="0.92" />
                {p < 0.48 && (
                  <line x1="216" y1={shoeY} x2="216" y2={s1Top} stroke="#e0f2fe" strokeWidth="2.5" strokeDasharray="8 8" strokeDashoffset={t * 48} />
                )}
              </g>
            )}

            {/* Stage 2 Annular Cement (DV Collar -> Surface) */}
            {stage2Rise > 0.01 && (
              <g onClick={() => setSelectedCallout('stage2')} className="cursor-pointer">
                <rect x="198" y={s2Top} width="194" height={dvY - s2Top + 12} fill="#f59e0b" opacity="0.88" />
                {p < 0.92 && (
                  <line x1="374" y1={dvY} x2="374" y2={s2Top} stroke="#fffbeb" strokeWidth="2.5" strokeDasharray="8 8" strokeDashoffset={t * 48} />
                )}
              </g>
            )}

            {/* 9-5/8" Casing Bore & Steel Walls */}
            <rect x="258" y="32" width="74" height="386" fill="#1f2937" />
            <rect x="248" y="32" width="10" height="386" fill="url(#m11DvSteel)" />
            <rect x="332" y="32" width="10" height="386" fill="url(#m11DvSteel)" />

            {/* Cementing Basket below DV Collar */}
            <g onClick={() => setSelectedCallout('basket')} className="cursor-pointer">
              <polygon points="248,256 202,226 218,220 248,242" fill="url(#m11DvBrass)" stroke="#451a03" strokeWidth="1" />
              <polygon points="342,256 388,226 372,220 342,242" fill="url(#m11DvBrass)" stroke="#451a03" strokeWidth="1" />
            </g>

            {/* DV Stage Collar Assembly */}
            <g onClick={() => setSelectedCallout('dv')} className="cursor-pointer">
              <rect x="242" y={dvY} width="106" height="34" rx="3" fill="url(#m11DvBrass)" stroke="#38bdf8" strokeWidth={selectedCallout === 'dv' ? 2.4 : 1} />
              <rect x="258" y={dvY + 2} width="74" height="30" fill="#0f172a" />
              {/* Side Ports */}
              <rect x="242" y={dvY + 11} width="16" height="12" fill={portsOpen ? '#fbbf24' : '#334155'} />
              <rect x="332" y={dvY + 11} width="16" height="12" fill={portsOpen ? '#fbbf24' : '#334155'} />
              {portsOpen && (
                <>
                  <path d={`M 250 ${dvY + 17} L 204 ${dvY + 17} L 204 ${dvY - 12}`} fill="none" stroke="#fef3c7" strokeWidth="3.5" strokeDasharray="7 6" strokeDashoffset={-(t * 58)} />
                  <path d={`M 340 ${dvY + 17} L 386 ${dvY + 17} L 386 ${dvY - 12}`} fill="none" stroke="#fef3c7" strokeWidth="3.5" strokeDasharray="7 6" strokeDashoffset={-(t * 58)} />
                </>
              )}
              <text x="295" y={dvY + 21} textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                DV {portsOpen ? 'OPEN' : closedPlug ? 'CLOSED' : 'SET'}
              </text>
            </g>

            {/* Stage 1 Plug Seated Above Float Collar */}
            {stage1Rise > 0.35 && (
              <rect x="260" y="366" width="70" height="14" rx="2" fill="#0f766e" stroke="#99f6e4" strokeWidth="1" />
            )}

            {/* Opening Bomb Conceptual Drop */}
            {bombDropped && (
              <polygon
                points="295,222 303,204 287,204"
                fill="#e2e8f0"
                stroke="#334155"
                strokeWidth="1"
              />
            )}

            {/* Closing Plug Seated at DV Collar */}
            {closedPlug && (
              <rect x="260" y={dvY - 12} width="70" height="16" rx="2" fill="#18181b" stroke="#fbbf24" strokeWidth="1.2" />
            )}

            {/* Float Collar & Float Shoe */}
            <rect x="245" y="384" width="100" height="16" rx="2" fill="url(#m11DvBrass)" stroke="#451a03" strokeWidth="1" />
            <path d="M 248 412 L 342 412 L 332 428 Q 295 436 258 428 Z" fill="url(#m11DvBrass)" stroke="#451a03" strokeWidth="1.2" />

            {/* Right Leader Labels */}
            <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill="#e2e8f0">
              <line x1="392" y1="120" x2="452" y2="120" stroke="#fbbf24" strokeWidth="1.4" />
              <text x="460" y="124" fill="#fde68a">Stage 2 Slurry (To Surface)</text>

              <line x1="348" y1={dvY + 17} x2="452" y2={dvY + 17} stroke="#38bdf8" strokeWidth="1.4" />
              <text x="460" y={dvY + 21} fill="#7dd3fc">DV Stage Collar (~1900 m)</text>

              <line x1="380" y1="234" x2="452" y2="256" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="460" y="260">Cementing Basket</text>

              <line x1="392" y1="330" x2="452" y2="330" stroke="#22d3ee" strokeWidth="1.4" />
              <text x="460" y="334" fill="#67e8f9">Stage 1 Slurry (To Collar)</text>

              <line x1="346" y1="392" x2="452" y2="392" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="460" y="396">Float Collar &amp; Float Shoe</text>

              <text x="295" y="458" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {MODULE11_META.schematicDisclaimer}
              </text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 p-4 bg-slate-900 flex flex-col gap-3 text-xs">
          <div className="grid grid-cols-2 gap-1.5">
            {(['dv', 'basket', 'stage1', 'stage2'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedCallout(k)}
                className={`px-2.5 py-2 rounded-lg border text-left font-semibold cursor-pointer transition ${
                  selectedCallout === k
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {k === 'dv' ? 'DV Collar' : k === 'basket' ? 'Basket' : k === 'stage1' ? 'Stage 1' : 'Stage 2'}
              </button>
            ))}
          </div>

          <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-3.5 space-y-1.5 flex-1">
            <h3 className="text-sm font-extrabold text-amber-300">{infoMap[selectedCallout].title}</h3>
            <p className="text-slate-300 leading-relaxed">{infoMap[selectedCallout].body}</p>
          </div>

          <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-3 text-[11px] text-rose-100 leading-relaxed">
            <strong>Source Verification Flag:</strong> Table 11-1 prints <span className="font-mono-tech">2.35 g/cm³</span> identically for Lead and Tail slurries in both Stage 1 and Stage 2. Preserved verbatim without alteration.
          </div>
        </div>
      </div>
    </section>
  );
}
