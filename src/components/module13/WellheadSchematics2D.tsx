import { useEffect, useRef, useState } from 'react';
import { M13_SCHEMATIC_CONFIGS } from '../../data/bucs151hModule13Data';
import type { M13AnimState, M13SchematicConfigId, M13ViewportState } from '../../types/module13';
import { M13AnimationControls } from './M13AnimationControls';
import { M13TagBadge } from './M13TagBadge';

interface WellheadSchematics2DProps {
  configId: M13SchematicConfigId;
  onSelectConfig: (id: M13SchematicConfigId) => void;
  reducedMotion: boolean;
}

export function WellheadSchematics2D({
  configId,
  onSelectConfig,
  reducedMotion,
}: WellheadSchematics2DProps) {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [anim, setAnim] = useState<M13AnimState>({
    running: !reducedMotion,
    speed: 1,
    timeSec: 0,
    progress: 0,
  });
  const [viewport, setViewport] = useState<M13ViewportState>({ zoom: 1, panX: 0, panY: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; px: number; py: number }>({
    active: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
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

  const config = M13_SCHEMATIC_CONFIGS.find((c) => c.id === configId) ?? M13_SCHEMATIC_CONFIGS[0];
  const pulseIdx = Math.floor(anim.timeSec * 0.9) % Math.max(1, config.components.length);
  const glowOpacity = 0.35 + Math.sin(anim.timeSec * 3.5) * 0.25;

  const isFirst = configId === 'first-spud';
  const isSecond = configId === 'second-spud';
  const isThird = configId === 'third-spud';
  const isFourthOrFifth = configId === 'fourth-spud' || configId === 'fifth-spud';
  const isCompletion = configId === 'completion';

  const handleSelectPart = (name: string) => {
    setSelectedPart(name);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Wellhead Development Schematics — Configurations A through F</span>
            <M13TagBadge category="SOURCE" compact />
            <M13TagBadge category="ILLUSTRATIVE" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch between spudding stages to trace how the casing strings, casing head, tubing spool, and BOP stack evolve. Tap any component to inspect it.
          </p>
        </div>
      </div>

      {/* Configuration Selector Bar */}
      <div className="flex flex-wrap gap-1.5">
        {M13_SCHEMATIC_CONFIGS.map((cfg) => (
          <button
            key={cfg.id}
            type="button"
            onClick={() => {
              onSelectConfig(cfg.id);
              setSelectedPart(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
              cfg.id === configId
                ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cfg.shortLabel}
          </button>
        ))}
      </div>

      <M13AnimationControls
        label="Wellhead Assembly"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, timeSec: 0, progress: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
        viewport={viewport}
        onZoomIn={() => setViewport((p) => ({ ...p, zoom: Math.min(2.2, Number((p.zoom + 0.2).toFixed(2))) }))}
        onZoomOut={() => setViewport((p) => ({ ...p, zoom: Math.max(0.75, Number((p.zoom - 0.2).toFixed(2))) }))}
        onFitToScreen={() => setViewport({ zoom: 1, panX: 0, panY: 0 })}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <svg
            viewBox="0 0 820 560"
            className="w-full h-auto block select-none cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              dragRef.current = { active: true, x: e.clientX, y: e.clientY, px: viewport.panX, py: viewport.panY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              setViewport((p) => ({
                ...p,
                panX: Math.max(-200, Math.min(200, dragRef.current.px + (e.clientX - dragRef.current.x))),
                panY: Math.max(-180, Math.min(180, dragRef.current.py + (e.clientY - dragRef.current.y))),
              }));
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerLeave={() => {
              dragRef.current.active = false;
            }}
            role="img"
            aria-label={config.title}
          >
            <defs>
              <linearGradient id="m13RedBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#991b1b" />
                <stop offset="45%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>
              <linearGradient id="m13SteelFlange" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <pattern id="m13Concrete" width="12" height="12" patternUnits="userSpaceOnUse">
                <rect width="12" height="12" fill="#334155" />
                <circle cx="3" cy="4" r="1" fill="#64748b" />
                <circle cx="9" cy="9" r="1" fill="#1e293b" />
              </pattern>
            </defs>

            <g transform={`translate(${410 + viewport.panX}, ${280 + viewport.panY}) scale(${viewport.zoom}) translate(-410, -280)`}>
              {/* RKB Reference Beam */}
              {!isCompletion && (
                <>
                  <rect x="130" y="28" width="560" height="8" fill="#cbd5e1" stroke="#334155" />
                  <text x="410" y="20" fill="#f8fafc" fontSize="13" fontWeight="800" textAnchor="middle">
                    RKB
                  </text>
                  {/* Vertical 10.7 m Dimension Line */}
                  <line x1="148" y1="36" x2="148" y2="394" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="140" y1="36" x2="156" y2="36" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="140" y1="394" x2="156" y2="394" stroke="#38bdf8" strokeWidth="1.5" />
                  <rect x="116" y="196" width="62" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.9" />
                  <text x="147" y="211" fill="#7dd3fc" fontSize="10.5" fontWeight="700" textAnchor="middle" fontFamily="ui-monospace">
                    10.7 m
                  </text>
                </>
              )}

              {/* Ground Level & Cellar Excavation */}
              <rect x="90" y="394" width="175" height="10" fill="url(#m13Concrete)" stroke="#94a3b8" strokeWidth="0.8" />
              <rect x="555" y="394" width="175" height="10" fill="url(#m13Concrete)" stroke="#94a3b8" strokeWidth="0.8" />
              <rect x="255" y="394" width="10" height="114" fill="url(#m13Concrete)" stroke="#94a3b8" strokeWidth="0.8" />
              <rect x="555" y="394" width="10" height="114" fill="url(#m13Concrete)" stroke="#94a3b8" strokeWidth="0.8" />
              <rect x="255" y="500" width="310" height="10" fill="url(#m13Concrete)" stroke="#94a3b8" strokeWidth="0.8" />
              <text x="180" y="388" fill="#cbd5e1" fontSize="10.5" fontWeight="700" textAnchor="middle">
                Ground Level
              </text>
              <text x="305" y="492" fill="#94a3b8" fontSize="10.5" fontWeight="700">
                Cellar
              </text>

              {/* Centerline Datum */}
              <line x1="410" y1="36" x2="410" y2="546" stroke="#64748b" strokeWidth="1.2" strokeDasharray="8 4 2 4" />

              {/* Animated Focus Scan Band */}
              {!isFirst && anim.running && !reducedMotion && (
                <rect
                  x="310"
                  y={80 + anim.progress * 360}
                  width="200"
                  height="16"
                  fill="#22d3ee"
                  fillOpacity="0.12"
                />
              )}

              {/* Casing Strings (Nested Realistic Concentric Steel) */}
              {!isFirst && (
                <g className="cursor-pointer" onClick={() => handleSelectPart('20" Casing')}>
                  <rect x="358" y="454" width="104" height="82" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
                  <line x1="462" y1="490" x2="578" y2="490" stroke="#94a3b8" strokeWidth="1" />
                  <text x="584" y="493" fill="#e2e8f0" fontSize="10" fontWeight="700">20&quot; casing</text>
                </g>
              )}
              {(isThird || isFourthOrFifth || isCompletion) && (
                <g className="cursor-pointer" onClick={() => handleSelectPart('13-3/8" Casing')}>
                  <rect x="374" y="454" width="72" height="88" fill="#94a3b8" stroke="#1e293b" strokeWidth="1" />
                  <line x1="446" y1="514" x2="578" y2="514" stroke="#cbd5e1" strokeWidth="1" />
                  <text x="584" y="517" fill="#7dd3fc" fontSize="10" fontWeight="700">13-3/8&quot; casing</text>
                </g>
              )}
              {(isFourthOrFifth || isCompletion) && (
                <g className="cursor-pointer" onClick={() => handleSelectPart('9-5/8" Casing')}>
                  <rect x="388" y="454" width="44" height="94" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
                  <line x1="432" y1="536" x2="578" y2="536" stroke="#fde68a" strokeWidth="1" />
                  <text x="584" y="539" fill="#fde68a" fontSize="10" fontWeight="700">9-5/8&quot; casing</text>
                </g>
              )}

              {/* CONFIGURATION B — SECOND SPUDDING (21-1/4" 14 MPa) */}
              {isSecond && (
                <g>
                  {/* 21-1/4" Casing Head */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('21-1/4" Casing Head (14 MPa)')}>
                    <rect x="356" y="380" width="108" height="74" rx="3" fill="url(#m13RedBody)" stroke={selectedPart?.includes('Casing Head') ? '#22d3ee' : '#0f172a'} strokeWidth="1.5" />
                    <text x="410" y="420" fill="#fff" fontSize="9.5" fontWeight="700" textAnchor="middle">21-1/4&quot; Casing Head</text>
                    <text x="410" y="433" fill="#fecaca" fontSize="8" textAnchor="middle">14 MPa · BB</text>
                  </g>
                  {/* Drilling Spool */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Drilling Spool (14 MPa)')}>
                    <rect x="366" y="328" width="88" height="50" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <rect x="318" y="344" width="184" height="18" fill="#dc2626" stroke="#0f172a" />
                    <rect x="350" y="322" width="120" height="8" fill="url(#m13SteelFlange)" />
                    <text x="410" y="356" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">Drilling Spool</text>
                  </g>
                  {/* Double Ram (Blind + Pipe) */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Blind Ram Preventer (14 MPa)')}>
                    <rect x="262" y="274" width="296" height="44" rx="4" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <text x="410" y="299" fill="#fff" fontSize="9.5" fontWeight="700" textAnchor="middle">21-1/4&quot; Blind Ram (14 MPa)</text>
                  </g>
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Pipe Ram Preventer')}>
                    <rect x="262" y="226" width="296" height="44" rx="4" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <text x="410" y="251" fill="#fff" fontSize="9.5" fontWeight="700" textAnchor="middle">21-1/4&quot; Pipe Ram (5-1/2&quot;)</text>
                  </g>
                  {/* Annular BOP */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('21-1/4" Annular BOP (14 MPa)')}>
                    <path d="M342 132 L478 132 Q498 174 480 218 L340 218 Q322 174 342 132 Z" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.5" />
                    <text x="410" y="172" fill="#fff" fontSize="10" fontWeight="700" textAnchor="middle">21-1/4&quot; × 14 MPa</text>
                    <text x="410" y="186" fill="#fecaca" fontSize="9" textAnchor="middle">Annular Preventer</text>
                  </g>
                  {/* Bell Nipple */}
                  <polygon points="366,68 454,68 438,132 382,132" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.2" />
                </g>
              )}

              {/* CONFIGURATIONS C, D, E (13-5/8" BOP STACK) */}
              {(isThird || isFourthOrFifth) && (
                <g>
                  {/* 13-5/8" Wellhead */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('13-5/8" Wellhead (35 MPa)')}>
                    <rect x="364" y="388" width="92" height="66" rx="3" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.4" />
                    <text x="410" y="420" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">13-5/8&quot; × 35 MPa</text>
                    <text x="410" y="432" fill="#fecaca" fontSize="8" textAnchor="middle">Wellhead</text>
                  </g>

                  {/* Adapter Flange (3rd) OR Tubing Head + Variable Flange (4th & 5th) */}
                  {isThird ? (
                    <g className="cursor-pointer" onClick={() => handleSelectPart('Adapter Flange (10M × 5M)')}>
                      <rect x="362" y="352" width="96" height="32" rx="2" fill="url(#m13SteelFlange)" stroke="#0f172a" strokeWidth="1.2" />
                      <text x="410" y="371" fill="#0f172a" fontSize="8.5" fontWeight="800" textAnchor="middle">Adapter Flange</text>
                    </g>
                  ) : (
                    <>
                      <g className="cursor-pointer" onClick={() => handleSelectPart('11" Tubing Head (35 MPa)')}>
                        <rect x="372" y="346" width="76" height="38" rx="3" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                        <rect x="322" y="358" width="176" height="12" fill="#dc2626" stroke="#0f172a" />
                        <text x="410" y="368" fill="#fff" fontSize="8" fontWeight="700" textAnchor="middle">11&quot; Tubing Head</text>
                      </g>
                      <g className="cursor-pointer" onClick={() => handleSelectPart('Variable Flange (13-5/8" 10M × 11" 5M)')}>
                        <polygon points="366,320 454,320 444,344 376,344" fill="url(#m13SteelFlange)" stroke="#0f172a" strokeWidth="1.2" />
                        <text x="410" y="335" fill="#0f172a" fontSize="7.5" fontWeight="800" textAnchor="middle">Variable Flange</text>
                      </g>
                    </>
                  )}

                  {/* Lower Single Pipe Ram BOP (70 MPa) */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Lower Pipe Ram BOP (70 MPa)')}>
                    <rect x="278" y="276" width="264" height="38" rx="4" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <text x="410" y="299" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">13-5/8&quot; 70 MPa Pipe Ram</text>
                  </g>

                  {/* Drilling Spool (70 MPa) */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Drilling Spool (70 MPa)')}>
                    <rect x="368" y="232" width="84" height="40" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <rect x="304" y="244" width="212" height="15" fill="#b91c1c" stroke="#0f172a" />
                    <text x="410" y="255" fill="#fff" fontSize="8.5" fontWeight="700" textAnchor="middle">Drilling Spool</text>
                  </g>

                  {/* Double Ram (Shear + Pipe) */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Upper Pipe Ram BOP (70 MPa)')}>
                    <rect x="282" y="192" width="256" height="36" rx="4" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <text x="410" y="214" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">13-5/8&quot; 70 MPa Pipe Ram</text>
                  </g>
                  <g className="cursor-pointer" onClick={() => handleSelectPart('Shear Ram BOP (70 MPa)')}>
                    <rect x="282" y="152" width="256" height="36" rx="4" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.2" />
                    <text x="410" y="174" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">13-5/8&quot; 70 MPa Shear Ram</text>
                  </g>

                  {/* 13-5/8" Annular BOP */}
                  <g className="cursor-pointer" onClick={() => handleSelectPart('13-5/8" Annular BOP (35 MPa)')}>
                    <path d="M352 96 L468 96 Q486 124 470 148 L350 148 Q334 124 352 96 Z" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.4" />
                    <text x="410" y="122" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">13-5/8&quot; 35 MPa Annular</text>
                  </g>
                  <polygon points="374,56 446,56 434,96 386,96" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.1" />
                </g>
              )}

              {/* CONFIGURATION F — COMPLETION WELLHEAD (No BOP, No Invented X-mas Tree) */}
              {isCompletion && (
                <g>
                  <g className="cursor-pointer" onClick={() => handleSelectPart('13-5/8" Wellhead (35 MPa)')}>
                    <rect x="364" y="384" width="92" height="70" rx="3" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.4" />
                    <text x="410" y="420" fill="#fff" fontSize="9.5" fontWeight="700" textAnchor="middle">13-5/8&quot; × 35 MPa</text>
                    <text x="410" y="434" fill="#fecaca" fontSize="8.5" textAnchor="middle">Wellhead</text>
                  </g>
                  <g className="cursor-pointer" onClick={() => handleSelectPart('11" Tubing Head (35 MPa)')}>
                    <rect x="372" y="330" width="76" height="50" rx="3" fill="url(#m13RedBody)" stroke="#0f172a" strokeWidth="1.4" />
                    <rect x="316" y="348" width="188" height="14" fill="#dc2626" stroke="#0f172a" />
                    <text x="410" y="358" fill="#fff" fontSize="8.5" fontWeight="700" textAnchor="middle">11&quot; Tubing Head</text>
                  </g>
                  <rect x="330" y="268" width="160" height="44" rx="8" fill="#0f172a" stroke="#f59e0b" strokeDasharray="5 4" />
                  <text x="410" y="287" fill="#fcd34d" fontSize="9" fontWeight="700" textAnchor="middle">
                    X-mas Tree Installation
                  </text>
                  <text x="410" y="301" fill="#94a3b8" fontSize="8" textAnchor="middle">
                    Per Separate Completion Program
                  </text>
                </g>
              )}

              {/* Subtle animated indicator dot showing active sequential component */}
              <circle
                cx="228"
                cy={150 + (pulseIdx / Math.max(1, config.components.length)) * 280}
                r="5"
                fill="#22d3ee"
                opacity={glowOpacity}
              />
            </g>
          </svg>
        </div>

        {/* Details Sidebar */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs">
          <div>
            <div className="text-[10px] font-mono-tech text-cyan-300">{config.label}</div>
            <h4 className="text-sm font-bold text-white mt-0.5">{config.title}</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{config.summary}</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
            <div className="text-[10px] text-slate-400">Reference Geometry</div>
            <div className="text-[11px] text-slate-200">{config.rkbToGroundNote}</div>
            <div className="text-[10.5px] text-slate-400">{config.cellarNote}</div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-mono-tech text-slate-400">COMPONENT SEQUENCE</div>
            <ul className="space-y-1">
              {config.components.map((part, idx) => {
                const isActive = selectedPart === part || (!selectedPart && idx === pulseIdx);
                return (
                  <li key={part}>
                    <button
                      type="button"
                      onClick={() => handleSelectPart(part)}
                      className={`w-full text-left px-2 py-1 rounded text-[10.5px] transition cursor-pointer ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
                          : 'text-slate-400 hover:bg-slate-900 border border-transparent'
                      }`}
                    >
                      {idx + 1}. {part}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {config.sourceNote && (
            <div className="bg-amber-950/30 border border-amber-500/35 rounded-lg p-2.5 text-[10.5px] text-amber-200 leading-relaxed">
              {config.sourceNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
