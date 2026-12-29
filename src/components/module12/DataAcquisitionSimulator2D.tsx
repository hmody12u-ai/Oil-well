import { useEffect, useRef, useState } from 'react';
import {
  M12_LOGGING_TOOLS,
  M12_SAMPLING_INTERVALS,
  M12_WIRELINE_ROWS,
  MODULE12_META,
} from '../../data/bucs151hModule12Data';
import type {
  M12AnimState,
  M12GeoIntervalId,
  M12HoleFilterId,
  M12HoleType,
  M12LoggingMethod,
  M12ToolId,
  M12ViewportState,
} from '../../types/module12';
import { M12AnimationControls } from './M12AnimationControls';
import { M12TagBadge } from './M12TagBadge';
import {
  LatticeDerrick,
  OilfieldBackdrop,
  OilfieldSvgDefs,
  WirelineTruckGraphic,
} from '../shared/OilfieldSvgDefs';

interface DataAcquisitionSimulator2DProps {
  selectedIntervalId: M12GeoIntervalId;
  onSelectInterval: (id: M12GeoIntervalId) => void;
  selectedToolId: M12ToolId;
  onSelectTool: (id: M12ToolId) => void;
  reducedMotion: boolean;
}

/**
 * Piecewise path tracing BUCS-151H schematic:
 * Surface (x=175,y=90) -> Vertical (x=175,y=300) -> Build curve (<=45 deg to horiz) -> Horizontal to T2 (x=820,y=455)
 */
function sampleWellPath(t: number): { x: number; y: number; angleDeg: number } {
  const s = Math.max(0, Math.min(1, t));
  if (s <= 0.42) {
    const u = s / 0.42;
    return { x: 175, y: 120 + u * 185, angleDeg: 90 };
  }
  if (s <= 0.68) {
    const u = (s - 0.42) / 0.26;
    const rad = u * (Math.PI / 2);
    const x = 175 + (1 - Math.cos(rad)) * 150;
    const y = 305 + Math.sin(rad) * 150;
    return { x, y, angleDeg: 90 - u * 90 };
  }
  const u = (s - 0.68) / 0.32;
  return { x: 325 + u * 485, y: 455, angleDeg: 0 };
}

export function DataAcquisitionSimulator2D({
  selectedIntervalId,
  onSelectInterval,
  selectedToolId,
  onSelectTool,
  reducedMotion,
}: DataAcquisitionSimulator2DProps) {
  const [holeSize, setHoleSize] = useState<M12HoleFilterId>('8-1-2-in');
  const [holeType, setHoleType] = useState<M12HoleType>('open-hole');
  const [method, setMethod] = useState<M12LoggingMethod>('wireline');
  const [anim, setAnim] = useState<M12AnimState>({
    running: !reducedMotion,
    speed: 1,
    progress: 0.36,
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
        progress: (p.progress + dt * p.speed * 0.085) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  const interval =
    M12_SAMPLING_INTERVALS.find((i) => i.id === selectedIntervalId) ?? M12_SAMPLING_INTERVALS[0];
  const tool = M12_LOGGING_TOOLS.find((t) => t.id === selectedToolId) ?? M12_LOGGING_TOOLS[0];
  const matchingRows = M12_WIRELINE_ROWS.filter((r) => {
    const holeMatch = holeSize === 'all' || r.holeSizeFilter === holeSize;
    const typeMatch = (holeType === 'open-hole' ? 'OH' : 'CH') === r.holeCategory;
    return holeMatch && typeMatch;
  });

  // Compute animated probe location clamped to method capability
  const maxFrac =
    method === 'wireline' ? 0.56 : method === 'lwd-mwd' ? 0.98 : method === 'pcl' ? 0.95 : 0.92;
  const minFrac = method === 'lwd-mwd' ? 0.42 : 0.08;
  const osc = Math.sin(anim.progress * Math.PI * 2) * 0.5 + 0.5;
  const probeFrac = minFrac + osc * (maxFrac - minFrac);
  const pos = sampleWellPath(probeFrac);
  const wave = (anim.timeSec * 1.4) % 1;

  const simSteps = [
    { id: 0, label: 'Surface Tie-In', progress: 0.04 },
    { id: 1, label: 'Vertical Section', progress: 0.2 },
    { id: 2, label: 'Deviation (≥50 m overlap)', progress: 0.35 },
    { id: 3, label: 'Landing Point', progress: 0.46 },
    { id: 4, label: 'Horizontal T2', progress: 0.5 },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>BUCS-151H Interactive 2D Data Acquisition Simulator</span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
            <M12TagBadge category="NO LIVE DATA CONNECTED" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {MODULE12_META.schematicDisclaimer}
          </p>
        </div>
      </div>

      {/* Unified Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
        <label className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1">
          <span className="text-[10px] font-mono-tech text-slate-400 block">Geological Interval</span>
          <select
            value={selectedIntervalId}
            onChange={(e) => onSelectInterval(e.target.value as M12GeoIntervalId)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            {M12_SAMPLING_INTERVALS.map((iv) => (
              <option key={iv.id} value={iv.id}>
                {iv.shortName} ({iv.samplingFrequency})
              </option>
            ))}
          </select>
        </label>

        <label className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1">
          <span className="text-[10px] font-mono-tech text-slate-400 block">Hole Size</span>
          <select
            value={holeSize}
            onChange={(e) => setHoleSize(e.target.value as M12HoleFilterId)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            <option value="all">All Hole Sections</option>
            <option value="16-in">16&quot; / 13-3/8&quot;</option>
            <option value="12-1-4-in">12-1/4&quot; / 9-5/8&quot;</option>
            <option value="8-1-2-in">8-1/2&quot; / 7&quot;</option>
            <option value="6-in">6&quot; Horizontal</option>
          </select>
        </label>

        <label className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1">
          <span className="text-[10px] font-mono-tech text-slate-400 block">Open / Cased Hole</span>
          <select
            value={holeType}
            onChange={(e) => setHoleType(e.target.value as M12HoleType)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            <option value="open-hole">Open Hole (OH)</option>
            <option value="cased-hole">Cased Hole (CH)</option>
          </select>
        </label>

        <label className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1">
          <span className="text-[10px] font-mono-tech text-slate-400 block">Logging Method</span>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as M12LoggingMethod)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            <option value="wireline">Wireline Logging</option>
            <option value="lwd-mwd">MWD / LWD (While Drilling)</option>
            <option value="pcl">PCL Conveyance Option</option>
            <option value="cuttings">Mud Logging Cuttings</option>
          </select>
        </label>

        <label className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 space-y-1">
          <span className="text-[10px] font-mono-tech text-slate-400 block">Logging Tool</span>
          <select
            value={selectedToolId}
            onChange={(e) => onSelectTool(e.target.value as M12ToolId)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            {M12_LOGGING_TOOLS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.abbreviation} — {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <M12AnimationControls
        label="Acquisition Simulator"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, progress: 0, timeSec: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
        onSeekProgress={(progress) => setAnim((p) => ({ ...p, progress, running: false }))}
        steps={simSteps}
        viewport={viewport}
        onZoomIn={() => setViewport((p) => ({ ...p, zoom: Math.min(2.2, Number((p.zoom + 0.2).toFixed(2))) }))}
        onZoomOut={() => setViewport((p) => ({ ...p, zoom: Math.max(0.75, Number((p.zoom - 0.2).toFixed(2))) }))}
        onResetView={() => setViewport({ zoom: 1, panX: 0, panY: 0 })}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        {/* Main Full-Trajectory 2D Wellbore Canvas */}
        <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <svg
            viewBox="0 0 900 540"
            className="w-full h-auto block select-none cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              dragRef.current = { active: true, x: e.clientX, y: e.clientY, px: viewport.panX, py: viewport.panY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              setViewport((p) => ({
                ...p,
                panX: Math.max(-220, Math.min(220, dragRef.current.px + (e.clientX - dragRef.current.x))),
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
            aria-label="BUCS-151H interactive deviated-to-horizontal data acquisition simulator"
          >
            <OilfieldSvgDefs prefix="m12d" />
            <g transform={`translate(${450 + viewport.panX}, ${270 + viewport.panY}) scale(${viewport.zoom}) translate(-450, -270)`}>
              {/* Atmospheric Dusk Sky, Distant Desert Ridges & Gravel Pad */}
              <OilfieldBackdrop width={900} groundY={118} height={540} prefix="m12d" />

              {/* Textured Geological Rock Formations */}
              {[
                { y: 118, h: 90, fill: '#5d462e', pat: 'sand', name: 'Upper Alluvium / Sand' },
                { y: 208, h: 92, fill: '#3c434d', pat: 'shale', name: 'Reactive Shale Cap' },
                { y: 300, h: 86, fill: '#4f4a43', pat: 'limestone', name: 'Carbonate Sequence' },
                { y: 386, h: 154, fill: 'url(#m12d-pay-zone)', pat: 'grainstone', name: 'Mishrif Reservoir' },
              ].map((b) => (
                <g key={b.name}>
                  <rect x="0" y={b.y} width="900" height={b.h} fill={b.fill} />
                  <rect x="0" y={b.y} width="900" height={b.h} fill={`url(#m12d-${b.pat})`} />
                  <line x1="0" y1={b.y} x2="900" y2={b.y} stroke={b.y === 386 ? '#fbbf24' : '#0f172a'} strokeWidth="1.2" opacity="0.72" />
                </g>
              ))}
              {/* Highlight band for selected Table 12-1 interval */}
              <rect
                x="0"
                y={118 + interval.bandStartFrac * 380}
                width="900"
                height={(interval.bandEndFrac - interval.bandStartFrac) * 380}
                fill={interval.accentColor}
                fillOpacity="0.16"
                stroke={interval.accentColor}
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />

              {/* Detailed K-Braced Lattice Derrick & Wireline Truck / Mud Logging Unit */}
              <g>
                <LatticeDerrick
                  cx={175}
                  baseY={118}
                  topY={26}
                  baseHalfW={26}
                  topHalfW={10}
                  bays={4}
                  deckY={104}
                  prefix="m12d"
                />
                <rect x="162" y="106" width="26" height="6" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="0.6" />
                <WirelineTruckGraphic
                  x={10}
                  groundY={118}
                  width={126}
                  tensionLabel={method === 'cuttings' ? 'MUD LOGGING' : 'WL UNIT'}
                  speedLabel="NO LIVE DATA"
                  accentColor={method === 'cuttings' ? '#10b981' : '#38bdf8'}
                  animateWinch={anim.running && !reducedMotion && method === 'wireline'}
                  prefix="m12d"
                />
                <line x1="132" y1="90" x2="175" y2="90" stroke={method === 'cuttings' ? '#10b981' : '#38bdf8'} strokeWidth="2" strokeDasharray="4 3" />
              </g>

              {/* Wellbore Path Envelope (Outer Formation Wall) */}
              <path
                d="M175 118 L175 305 A150 150 0 0 0 325 455 L825 455"
                fill="none"
                stroke="#64748b"
                strokeWidth="46"
                strokeLinecap="round"
              />
              {/* Casing walls shown when Cased Hole selected */}
              {holeType === 'cased-hole' && (
                <path
                  d="M175 118 L175 305 A150 150 0 0 0 325 455 L825 455"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="38"
                  strokeLinecap="round"
                  strokeOpacity="0.58"
                />
              )}
              <path
                d="M175 118 L175 305 A150 150 0 0 0 325 455 L825 455"
                fill="none"
                stroke="#071324"
                strokeWidth="27"
                strokeLinecap="round"
              />

              {/* Landing Point & Target 2 Markers */}
              <circle cx="325" cy="455" r="5" fill="#f59e0b" />
              <text x="325" y="492" fill="#fcd34d" fontSize="10" fontWeight="700" textAnchor="middle">
                Landing Point
              </text>
              <circle cx="815" cy="455" r="5.5" fill="#10b981" />
              <text x="815" y="492" fill="#6ee7b7" fontSize="10" fontWeight="700" textAnchor="middle">
                Target 2 (T2)
              </text>

              {/* >= 50 m vertical overlap bracket */}
              <line x1="212" y1="255" x2="212" y2="305" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="220" y="284" fill="#7dd3fc" fontSize="9.5" fontWeight="600">
                ≥ 50 m overlap (8-1/2&quot; trip log)
              </text>

              {/* Label strip along trajectory */}
              <text x="210" y="160" fill="#cbd5e1" fontSize="9.5">Vertical Section (≤ 45° wireline)</text>
              <text x="580" y="416" fill="#cbd5e1" fontSize="10" textAnchor="middle" fontWeight="600">
                6&quot; Horizontal Reservoir Interval · LWD / Trip Log / PCL
              </text>

              {/* Moving Cuttings OR Animated Tool Probe */}
              {method === 'cuttings' ? (
                Array.from({ length: 14 }, (_, i) => {
                  const cp = (1 - ((i / 14 + anim.progress) % 1));
                  const pt = sampleWellPath(cp);
                  return (
                    <circle
                      key={i}
                      cx={pt.x + Math.sin(i * 2.3) * 5}
                      cy={pt.y + Math.cos(i * 1.7) * 5}
                      r={4.2}
                      fill={interval.accentColor}
                      stroke="#0f172a"
                      strokeWidth="0.9"
                    />
                  );
                })
              ) : (
                <>
                  {/* Wireline cable / drillpipe behind tool */}
                  <path
                    d="M175 118 L175 305 A150 150 0 0 0 325 455 L825 455"
                    fill="none"
                    stroke={method === 'wireline' ? '#cbd5e1' : method === 'pcl' ? '#fb7185' : '#eab308'}
                    strokeWidth={method === 'wireline' ? '2.2' : '5'}
                    strokeDasharray={method === 'wireline' ? '4 2' : undefined}
                    pathLength={100}
                    strokeDashoffset={100 - probeFrac * 100}
                    opacity="0.7"
                  />
                  {/* Conceptual pulsing measurement halo */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={18 + wave * 34}
                    fill="none"
                    stroke={tool.accentColor}
                    strokeWidth="1.8"
                    opacity={1 - wave}
                  />
                  <g transform={`translate(${pos.x}, ${pos.y}) rotate(${-pos.angleDeg})`}>
                    <rect
                      x="-20"
                      y="-8"
                      width="40"
                      height="16"
                      rx="4"
                      fill={tool.accentColor}
                      stroke="#0f172a"
                      strokeWidth="1.4"
                    />
                    <text x="0" y="3" fill="#0f172a" fontSize="7.2" fontWeight="800" textAnchor="middle">
                      {tool.abbreviation.slice(0, 6)}
                    </text>
                  </g>
                </>
              )}

              {/* Compact Legend Bar */}
              <g transform="translate(520, 22)">
                <rect x="0" y="0" width="356" height="62" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
                <text x="14" y="18" fill="#e2e8f0" fontSize="10" fontWeight="700">ACTIVE CONFIGURATION</text>
                <text x="14" y="34" fill="#7dd3fc" fontSize="9" fontFamily="ui-monospace">
                  Mode: {method.toUpperCase()} · {holeType.toUpperCase()}
                </text>
                <text x="14" y="49" fill="#cbd5e1" fontSize="9" fontFamily="ui-monospace">
                  Tool: {tool.abbreviation} · Interval: {interval.shortName}
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* Synchronized Inspector Side Panel */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs">
          <div>
            <div className="text-[10px] font-mono-tech text-slate-400">ACTIVE TOOL</div>
            <div className="text-sm font-bold text-white mt-0.5">{tool.name}</div>
            <div className="text-[10.5px] font-mono-tech mt-0.5" style={{ color: tool.accentColor }}>
              {tool.abbreviation} · {tool.context}
            </div>
            <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">{tool.measurementConcept}</p>
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1.5">
            <div className="text-[10px] font-mono-tech text-slate-400">MATCHING TABLE 12-2 ROWS</div>
            {matchingRows.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                No {holeType === 'open-hole' ? 'open-hole' : 'cased-hole'} entry matches this filter combination in Table 12-2.
              </p>
            ) : (
              matchingRows.map((row) => (
                <div key={row.id} className="bg-slate-900 border border-slate-800 rounded-lg p-2 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-white text-[11px]">{row.holeSizeLabel}</span>
                    <span className="font-mono-tech text-[9.5px] text-amber-300">{row.sourceDepthNotation}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-300">{row.loggingItemsSummary}</div>
                  {row.depthFlagNote && (
                    <div className="text-[10px] text-rose-300">{row.depthFlagNote}</div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-800 pt-2.5">
            <div className="text-[10px] font-mono-tech text-slate-400">TABLE 12-1 SAMPLING</div>
            <div className="text-[11px] text-slate-200 mt-0.5 font-semibold">
              {interval.shortName}: <span style={{ color: interval.accentColor }}>{interval.samplingFrequency}</span>
            </div>
            <div className="text-[10.5px] text-slate-400">{interval.preservationStatus}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
