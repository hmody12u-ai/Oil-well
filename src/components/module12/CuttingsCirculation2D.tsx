import { useEffect, useRef, useState } from 'react';
import { M12_SAMPLING_INTERVALS, MODULE12_META } from '../../data/bucs151hModule12Data';
import type { M12AnimState, M12GeoIntervalId, M12ViewportState } from '../../types/module12';
import { M12AnimationControls } from './M12AnimationControls';
import { M12TagBadge } from './M12TagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
} from '../shared/OilfieldSvgDefs';

interface CuttingsCirculation2DProps {
  selectedIntervalId: M12GeoIntervalId;
  onSelectInterval: (id: M12GeoIntervalId) => void;
  reducedMotion: boolean;
}

const CUTTING_SEEDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  offset: i / 18,
  side: i % 2 === 0 ? -1 : 1,
  lane: ((i * 37) % 10) / 10,
  size: 3.4 + (i % 4) * 1.1,
  rotSeed: i * 52,
}));

export function CuttingsCirculation2D({
  selectedIntervalId,
  onSelectInterval,
  reducedMotion,
}: CuttingsCirculation2DProps) {
  const [anim, setAnim] = useState<M12AnimState>({
    running: !reducedMotion,
    speed: 1,
    progress: 0.25,
    timeSec: 0,
  });
  const [viewport, setViewport] = useState<M12ViewportState>({ zoom: 1, panX: 0, panY: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; px: number; py: number }>({
    active: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
  });

  useEffect(() => {
    if (reducedMotion) {
      setAnim((prev) => ({ ...prev, running: false }));
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!anim.running || reducedMotion) return;
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setAnim((prev) => {
        const t = prev.timeSec + dt * prev.speed;
        const p = (prev.progress + dt * prev.speed * 0.14) % 1;
        return { ...prev, timeSec: t, progress: p };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  const selectedInterval =
    M12_SAMPLING_INTERVALS.find((i) => i.id === selectedIntervalId) ?? M12_SAMPLING_INTERVALS[0];

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      px: viewport.panX,
      py: viewport.panY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setViewport((prev) => ({
      ...prev,
      panX: Math.max(-220, Math.min(220, dragRef.current.px + dx)),
      panY: Math.max(-180, Math.min(180, dragRef.current.py + dy)),
    }));
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const shakerVib = anim.running && !reducedMotion ? Math.sin(anim.timeSec * 38) * 1.8 : 0;
  const bitSpin = (anim.timeSec * 150) % 360;
  const bandTopY = 205 + selectedInterval.bandStartFrac * 355;
  const bandBotY = 205 + selectedInterval.bandEndFrac * 355;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Animated Cuttings Transport &amp; Surface Sampling Loop</span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Select a Table 12-1 geological interval below to highlight its zone, annular cuttings origin, and surface preservation requirement.
          </p>
        </div>
        <span className="text-[10.5px] font-mono-tech text-amber-300">
          {MODULE12_META.schematicDisclaimer}
        </span>
      </div>

      {/* Interval Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {M12_SAMPLING_INTERVALS.map((iv) => {
          const active = iv.id === selectedIntervalId;
          return (
            <button
              key={iv.id}
              type="button"
              onClick={() => onSelectInterval(iv.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                active
                  ? 'bg-slate-800 text-white border-cyan-400/70'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: iv.accentColor }}
              />
              <span>{iv.shortName}</span>
              <span className="font-mono-tech text-[9.5px] text-slate-300">({iv.samplingFrequency})</span>
            </button>
          );
        })}
      </div>

      <M12AnimationControls
        label="Cuttings Loop"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, progress: 0, timeSec: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
        onSeekProgress={(progress) => setAnim((p) => ({ ...p, progress, running: false }))}
        viewport={viewport}
        onZoomIn={() => setViewport((p) => ({ ...p, zoom: Math.min(2.2, Number((p.zoom + 0.2).toFixed(2))) }))}
        onZoomOut={() => setViewport((p) => ({ ...p, zoom: Math.max(0.75, Number((p.zoom - 0.2).toFixed(2))) }))}
        onResetView={() => setViewport({ zoom: 1, panX: 0, panY: 0 })}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        {/* Main SVG Stage */}
        <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <svg
            viewBox="0 0 920 585"
            className="w-full h-auto block select-none cursor-grab active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            role="img"
            aria-label="Animated 2D geological cuttings transport and mud logging surface collection schematic"
          >
            <OilfieldSvgDefs prefix="m12c" />
            <defs>
              <linearGradient id="m12SteelPipe" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="45%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <linearGradient id="m12MudDown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
            </defs>

            <g transform={`translate(${460 + viewport.panX}, ${292 + viewport.panY}) scale(${viewport.zoom}) translate(-460, -292)`}>
              {/* Atmospheric Dusk Sky, Desert Ridges & Gravel Pad */}
              <OilfieldBackdrop width={920} groundY={205} height={585} prefix="m12c" />

              {/* Subsurface Rock Formations mapped to Table 12-1 with distinct lithology patterns */}
              {M12_SAMPLING_INTERVALS.map((iv, idx) => {
                const y1 = 205 + iv.bandStartFrac * 355;
                const h = (iv.bandEndFrac - iv.bandStartFrac) * 355;
                const isSel = iv.id === selectedIntervalId;
                const pats = ['sand', 'shale', 'limestone', 'anhydrite', 'grainstone'];
                const pat = pats[idx % pats.length];
                return (
                  <g key={iv.id} onClick={() => onSelectInterval(iv.id)} className="cursor-pointer">
                    <rect x="0" y={y1} width="920" height={h} fill={iv.rockFill} />
                    <rect x="0" y={y1} width="920" height={h} fill={`url(#m12c-${pat})`} opacity="0.88" />
                    <line x1="0" y1={y1} x2="920" y2={y1} stroke={iv.rockStripe} strokeWidth={isSel ? 2.2 : 1.1} />
                    {isSel && (
                      <rect
                        x="0"
                        y={y1}
                        width="920"
                        height={h}
                        fill={iv.accentColor}
                        fillOpacity="0.16"
                      />
                    )}
                    {/* Left formation badge */}
                    <text
                      x="22"
                      y={y1 + h / 2 - 4}
                      fill={isSel ? '#ffffff' : '#f1f5f9'}
                      fontSize="11"
                      fontWeight={isSel ? '700' : '600'}
                      fontFamily="ui-sans-serif, system-ui"
                    >
                      {iv.shortName}
                    </text>
                    <text
                      x="22"
                      y={y1 + h / 2 + 11}
                      fill={isSel ? iv.accentColor : '#cbd5e1'}
                      fontSize="9.5"
                      fontFamily="ui-monospace, monospace"
                    >
                      {iv.samplingFrequency} · {iv.preservationStatus}
                    </text>
                  </g>
                );
              })}
              {/* Bottom rock bed */}
              <rect x="0" y="546" width="920" height="39" fill="#181512" />

              {/* Detailed K-Braced Steel Lattice Rig Derrick */}
              <LatticeDerrick
                cx={320}
                baseY={205}
                topY={32}
                baseHalfW={48}
                topHalfW={18}
                bays={4}
                deckY={178}
                prefix="m12c"
              />

              {/* BOP Stack */}
              <g transform="translate(306, 185)">
                <rect x="2" y="0" width="24" height="5" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
                <rect x="-2" y="5" width="32" height="6" rx="1" fill="#b91c1c" stroke="#fecaca" strokeWidth="0.6" />
                <rect x="4" y="11" width="20" height="9" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="0.6" />
              </g>

              {/* Flowline from Bell Nipple to Gas Trap & Shale Shaker */}
              <path d="M332 184 L552 162 L552 142" fill="none" stroke="#475569" strokeWidth="11" strokeLinejoin="round" />
              <path d="M332 184 L552 162 L552 142" fill="none" stroke="#0f766e" strokeWidth="6" strokeLinejoin="round" />

              {/* Gas Trap Cylinder */}
              <g transform="translate(534, 118)">
                <rect x="0" y="6" width="24" height="32" rx="4" fill="#334155" stroke="#cbd5e1" strokeWidth="1.2" />
                <rect x="7" y="0" width="10" height="6" fill="#f59e0b" />
                <path d="M12 0 L12 -18 L82 -18 L82 40" fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="5 3" />
                <text x="12" y="-23" fill="#fcd34d" fontSize="9.5" textAnchor="middle" fontFamily="ui-sans-serif">
                  Gas Trap
                </text>
              </g>

              {/* Vibrating Shale Shaker */}
              <g transform={`translate(566, ${138 + shakerVib})`}>
                <polygon points="0,42 14,16 92,16 92,42" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="12" y1="22" x2="88" y2="28" stroke="#22d3ee" strokeWidth="3" strokeDasharray="4 2" />
                <line x1="12" y1="28" x2="88" y2="34" stroke="#64748b" strokeWidth="2" />
                <rect x="2" y="42" width="88" height="22" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
                {/* Shaker screen cuttings pile */}
                <circle cx="88" cy="36" r="4.5" fill={selectedInterval.accentColor} opacity="0.9" />
                <circle cx="94" cy="40" r="3.2" fill="#cbd5e1" opacity="0.8" />
                <text x="48" y="10" fill="#e2e8f0" fontSize="10.5" fontWeight="700" textAnchor="middle">
                  Shale Shaker
                </text>
              </g>

              {/* Active Mud Pit + Return Pump */}
              <rect x="668" y="162" width="70" height="43" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
              <rect x="671" y="176" width="64" height="27" fill="#0284c7" fillOpacity="0.6" />
              <text x="703" y="156" fill="#cbd5e1" fontSize="9.5" textAnchor="middle">
                Mud Pit
              </text>

              {/* Mud Logging Unit Cabin */}
              <g transform="translate(46, 88)">
                <rect x="0" y="0" width="166" height="117" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
                <rect x="10" y="12" width="64" height="36" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                <text x="42" y="28" fill="#7dd3fc" fontSize="8" textAnchor="middle" fontFamily="ui-monospace">
                  NO LIVE
                </text>
                <text x="42" y="39" fill="#94a3b8" fontSize="7.5" textAnchor="middle" fontFamily="ui-monospace">
                  DATA
                </text>
                {/* Cabin door */}
                <rect x="122" y="26" width="32" height="90" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
                <circle cx="129" cy="70" r="2.2" fill="#cbd5e1" />
                {/* Sample table bench inside */}
                <rect x="12" y="64" width="96" height="6" fill="#64748b" />
                <rect x="16" y="56" width="14" height="8" rx="1" fill="#d97706" />
                <rect x="36" y="56" width="14" height="8" rx="1" fill="#10b981" />
                <rect x="56" y="56" width="14" height="8" rx="1" fill="#38bdf8" />
                <text x="83" y="-7" fill="#e2e8f0" fontSize="11" fontWeight="700" textAnchor="middle">
                  Mud Logging Unit
                </text>
                <text x="60" y="88" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
                  Lab &amp; Sample Bench
                </text>
              </g>
              {/* Sensor Cable from Cabin to Wellhead */}
              <path d="M212 135 L252 135 L252 184 L306 184" fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="5 3" opacity="0.8" />

              {/* Surface Sample Collection & Packaging Station (Right) */}
              <g transform="translate(756, 46)">
                <rect x="0" y="0" width="148" height="148" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
                <text x="74" y="18" fill="#e2e8f0" fontSize="10.5" fontWeight="700" textAnchor="middle">
                  Sample Station
                </text>
                {/* Unwashed Cloth Bag */}
                <g transform="translate(14, 30)">
                  <rect x="0" y="8" width="52" height="58" rx="6" fill="#78350f" stroke="#fbbf24" strokeWidth="1.3" />
                  <path d="M8 8 Q26 0 44 8" fill="none" stroke="#fcd34d" strokeWidth="2" />
                  <text x="26" y="31" fill="#fef3c7" fontSize="8.5" fontWeight="700" textAnchor="middle">
                    UNWASHED
                  </text>
                  <text x="26" y="44" fill="#fde68a" fontSize="8" textAnchor="middle" fontFamily="ui-monospace">
                    ≥ 500 g
                  </text>
                  <text x="26" y="56" fill="#fbbf24" fontSize="7" textAnchor="middle">
                    Cloth Bag
                  </text>
                </g>
                {/* Washed Envelope */}
                <g transform="translate(80, 30)">
                  <rect x="0" y="8" width="52" height="58" rx="3" fill="#064e3b" stroke="#34d399" strokeWidth="1.3" />
                  <path d="M0 8 L26 24 L52 8" fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <text x="26" y="35" fill="#d1fae5" fontSize="8.5" fontWeight="700" textAnchor="middle">
                    WASHED
                  </text>
                  <text x="26" y="47" fill="#a7f3d0" fontSize="8" textAnchor="middle" fontFamily="ui-monospace">
                    200 g
                  </text>
                  <text x="26" y="58" fill="#6ee7b7" fontSize="7" textAnchor="middle">
                    Envelope
                  </text>
                </g>
                <rect x="12" y="106" width="124" height="32" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                <text x="74" y="119" fill="#94a3b8" fontSize="8" textAnchor="middle">
                  Missan FOD Archive
                </text>
                <text x="74" y="131" fill={selectedInterval.preservationStatus === 'Preserved' ? '#6ee7b7' : '#fcd34d'} fontSize="8.5" fontWeight="700" textAnchor="middle">
                  {selectedInterval.preservationStatus.toUpperCase()}
                </text>
              </g>

              {/* Dashed transfer path from shaker to sample station */}
              <path
                d="M658 175 L736 175 L756 122"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.8"
                strokeDasharray="6 4"
                strokeDashoffset={-anim.timeSec * 36}
              />

              {/* Borehole Open-Hole + Upper Casing */}
              <rect x="276" y="205" width="88" height="340" fill="#09131c" stroke="#475569" strokeWidth="1.5" />
              {/* Highlighted annulus segment for selected interval */}
              <rect
                x="276"
                y={bandTopY}
                width="88"
                height={bandBotY - bandTopY}
                fill={selectedInterval.accentColor}
                fillOpacity="0.22"
                stroke={selectedInterval.accentColor}
                strokeWidth="1.4"
                strokeDasharray="5 3"
              />
              {/* Upper Casing Walls */}
              <rect x="276" y="205" width="8" height="106" fill="#94a3b8" />
              <rect x="356" y="205" width="8" height="106" fill="#94a3b8" />

              {/* Drillpipe Center String */}
              <rect x="311" y="55" width="18" height="476" fill="url(#m12SteelPipe)" stroke="#1e293b" strokeWidth="1" />
              <rect x="315" y="55" width="10" height="476" fill="url(#m12MudDown)" fillOpacity="0.65" />
              {/* Downward mud arrows inside drillpipe */}
              {[0, 1, 2, 3, 4].map((k) => {
                const y = 215 + ((k * 65 + anim.timeSec * 70) % 300);
                return (
                  <path
                    key={k}
                    d={`M320 ${y - 6} L320 ${y + 6} M317 ${y + 3} L320 ${y + 6} L323 ${y + 3}`}
                    stroke="#bae6fd"
                    strokeWidth="1.5"
                    fill="none"
                  />
                );
              })}

              {/* Drill Bit interacting with bottom rock */}
              <g transform={`translate(320, 535)`}>
                <rect x="-15" y="-6" width="30" height="10" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
                <polygon points="-19,4 19,4 14,16 -14,16" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.2" />
                <line
                  x1={-10 + Math.sin((bitSpin * Math.PI) / 180) * 6}
                  y1="5"
                  x2={-10 + Math.sin((bitSpin * Math.PI) / 180) * 6}
                  y2="15"
                  stroke="#fbbf24"
                  strokeWidth="2.4"
                />
                <line
                  x1={10 - Math.sin((bitSpin * Math.PI) / 180) * 6}
                  y1="5"
                  x2={10 - Math.sin((bitSpin * Math.PI) / 180) * 6}
                  y2="15"
                  stroke="#fbbf24"
                  strokeWidth="2.4"
                />
              </g>

              {/* Animated Cuttings Moving Upward Through Both Sides of Annulus */}
              {CUTTING_SEEDS.map((seed) => {
                const travel = (seed.offset + anim.progress) % 1;
                const y = 532 - travel * 336;
                const xBase = seed.side < 0 ? 291 + seed.lane * 14 : 335 + seed.lane * 14;
                const wobble = Math.sin(anim.timeSec * 4 + seed.id) * 2.2;
                const isFromSelected = y <= bandBotY && y >= bandTopY;
                const s = seed.size;
                const rot = (seed.rotSeed + anim.timeSec * 55) % 360;
                return (
                  <g
                    key={seed.id}
                    transform={`translate(${xBase + wobble}, ${y}) rotate(${rot})`}
                  >
                    <polygon
                      points={`${-s},0 ${-s * 0.4},${-s * 0.85} ${s * 0.7},${-s * 0.55} ${s},${s * 0.25} ${s * 0.2},${s * 0.9} ${-s * 0.75},${s * 0.5}`}
                      fill={isFromSelected ? selectedInterval.accentColor : '#d6d3d1'}
                      stroke="#0f172a"
                      strokeWidth="0.7"
                      opacity={isFromSelected ? 1 : 0.78}
                    />
                  </g>
                );
              })}

              {/* Leader callouts */}
              <g fontSize="10" fill="#cbd5e1" fontFamily="ui-sans-serif">
                <line x1="364" y1="538" x2="430" y2="538" stroke="#94a3b8" strokeWidth="1" />
                <text x="436" y="541" fontWeight="600">
                  Drill Bit &amp; Formation Contact
                </text>

                <line x1="364" y1="422" x2="430" y2="422" stroke="#94a3b8" strokeWidth="1" />
                <text x="436" y="425" fontWeight="600">
                  Annular Cuttings Return
                </text>

                <line x1="364" y1="258" x2="430" y2="258" stroke="#94a3b8" strokeWidth="1" />
                <text x="436" y="261" fontWeight="600">
                  Upper Casing String
                </text>

                <line x1="440" y1="173" x2="440" y2="146" stroke="#94a3b8" strokeWidth="1" />
                <text x="440" y="139" textAnchor="middle" fontWeight="600">
                  Flowline
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* Selected Interval Info Card */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div>
            <div className="text-[10px] font-mono-tech text-slate-400">SELECTED INTERVAL</div>
            <div className="text-sm font-bold text-white mt-0.5">{selectedInterval.name}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{selectedInterval.holeContext}</div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
              <div className="text-[10px] text-slate-400">Sampling Frequency</div>
              <div
                className="text-sm font-bold font-mono-tech mt-0.5"
                style={{ color: selectedInterval.accentColor }}
              >
                {selectedInterval.samplingFrequency}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
              <div className="text-[10px] text-slate-400">Source Preservation</div>
              <div className="text-xs font-bold text-slate-100 mt-0.5">
                {selectedInterval.preservationStatus}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
              <div className="text-[10px] text-slate-400">Sample Weights (Table 12-1)</div>
              <div className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                Unwashed: <span className="font-mono-tech text-amber-300">≥ 500 g</span>
                <br />
                Washed: <span className="font-mono-tech text-emerald-300">200 g</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-300 leading-relaxed border-t border-slate-800 pt-2.5">
            {selectedInterval.educationalNote}
          </p>
          <p className="text-[10px] text-slate-500 font-mono-tech leading-relaxed">
            Source: &ldquo;{selectedInterval.sourceWording}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
