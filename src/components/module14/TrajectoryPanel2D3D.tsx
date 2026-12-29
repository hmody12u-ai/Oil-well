import { useEffect, useRef, useState } from 'react';
import { Box, Compass, RotateCcw } from 'lucide-react';
import {
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
} from '../../data/bucs151hWellModelData';

interface TrajectoryPanel2D3DProps {
  activeBitMd: number;
  mode: 'vsect' | 'plan' | '3d';
  onModeChange: (mode: 'vsect' | 'plan' | '3d') => void;
  onSelectTarget: (targetId: 't1' | 't2') => void;
}

export function TrajectoryPanel2D3D({
  activeBitMd,
  mode,
  onModeChange,
  onSelectTarget,
}: TrajectoryPanel2D3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState(-0.62);
  const [pitch, setPitch] = useState(0.36);
  const [zoom3d, setZoom3d] = useState(1.0);
  const dragRef = useRef<{ active: boolean; x: number; y: number; yaw: number; pitch: number }>({
    active: false,
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  });

  // Render interactive zero-dependency 3D orbit projection of real Table 4-3 trajectory!
  useEffect(() => {
    if (mode !== '3d') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#070e1c');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // Center wellhead-to-TD bounding box
    const cxEw = 450;
    const cxNs = 95;
    const cxTvd = 1950;
    const scale = 0.044 * zoom3d;

    const project = (ew: number, ns: number, tvd: number) => {
      const x0 = (ew - cxEw) * 2.1;
      const y0 = (ns - cxNs) * 2.1;
      const z0 = -(tvd - cxTvd);

      const x1 = x0 * cosY - y0 * sinY;
      const y1 = x0 * sinY + y0 * cosY;
      const z1 = z0;

      const y2 = y1 * cosP - z1 * sinP;
      const z2 = y1 * sinP + z1 * cosP;

      const fov = 5600;
      const p = fov / Math.max(800, fov + y2);
      return {
        sx: w / 2 + x1 * scale * p * 1.15,
        sy: h / 2 - z2 * scale * p * 1.1,
      };
    };

    // Draw 3D grid box (surface TVD=0 and reservoir TVD=3850.7)
    const drawPlane = (tvdVal: number, stroke: string, fill?: string) => {
      const p1 = project(0, -150, tvdVal);
      const p2 = project(1050, -150, tvdVal);
      const p3 = project(1050, 320, tvdVal);
      const p4 = project(0, 320, tvdVal);
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.lineTo(p3.sx, p3.sy);
      ctx.lineTo(p4.sx, p4.sy);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    drawPlane(0, 'rgba(148,163,184,0.35)', 'rgba(30,41,59,0.22)');
    drawPlane(2826, 'rgba(56,189,248,0.22)');
    drawPlane(3850.7, 'rgba(245,158,11,0.42)', 'rgba(180,83,9,0.12)');

    // Vertical reference axis posts
    for (const [ex, ny] of [[0, -150], [1050, -150], [1050, 320], [0, 320]]) {
      const top = project(ex, ny, 0);
      const bot = project(ex, ny, 3850.7);
      ctx.beginPath();
      ctx.moveTo(top.sx, top.sy);
      ctx.lineTo(bot.sx, bot.sy);
      ctx.strokeStyle = 'rgba(100,116,139,0.22)';
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw trajectory path colored by phase
    const stations = BUCS151H_TRAJECTORY_STATIONS;
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stations[i];
      const b = stations[i + 1];
      const pa = project(a.ew, a.ns, a.tvd);
      const pb = project(b.ew, b.ns, b.tvd);
      ctx.beginPath();
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
      ctx.strokeStyle =
        b.phase === 'Vertical'
          ? '#e2e8f0'
          : b.phase === 'Horizontal'
            ? '#fbbf24'
            : '#38bdf8';
      ctx.lineWidth = b.md <= activeBitMd ? 3.2 : 1.5;
      ctx.stroke();
    }

    // Markers: Surface WH, KOP, T1, T2
    const drawDot = (ew: number, ns: number, tvd: number, color: string, label: string) => {
      const pt = project(ew, ns, tvd);
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = color;
      ctx.fillText(label, pt.sx + 6, pt.sy - 4);
    };

    drawDot(0, 0, 0, '#94a3b8', 'WH');
    drawDot(0, 0, 3350, '#38bdf8', 'KOP');
    drawDot(557, 135, 3844.7, '#f87171', 'T1');
    drawDot(913, 190, 3850.7, '#4ade80', 'T2');

    ctx.font = '10px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Drag to rotate · TVD 0 → 3850.7 m', 10, h - 10);
  }, [mode, yaw, pitch, zoom3d, activeBitMd]);

  // 2D Vertical Section SVG coordinate mapping
  const vx = (vs: number) => 42 + (vs / 1000) * 238;
  const vy = (tvd: number) => 18 + (tvd / 4150) * 146;

  // 2D Plan View SVG coordinate mapping
  const px = (ew: number) => 38 + (ew / 980) * 240;
  const py = (ns: number) => 152 - (ns / 240) * 124;

  const vsectPath = (filterFn: (s: (typeof BUCS151H_TRAJECTORY_STATIONS)[number]) => boolean) => {
    const pts = BUCS151H_TRAJECTORY_STATIONS.filter(filterFn);
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${vx(p.vsect).toFixed(1)} ${vy(p.tvd).toFixed(1)}`).join(' ');
  };

  const planPath = BUCS151H_TRAJECTORY_STATIONS.map(
    (p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.ew).toFixed(1)} ${py(p.ns).toFixed(1)}`
  ).join(' ');

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
      <div className="px-3 py-2 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-white flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-cyan-300" />
          <span>Trajectory View</span>
        </div>
        <div className="flex rounded-md overflow-hidden border border-slate-700 text-[9.5px] font-semibold">
          {([
            ['vsect', 'VSect'],
            ['plan', 'Plan'],
            ['3d', '3D'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onModeChange(id)}
              className={`px-2 py-0.5 cursor-pointer transition flex items-center gap-1 ${
                mode === id ? 'bg-cyan-500/25 text-cyan-200' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {id === '3d' && <Box className="w-2.5 h-2.5" />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {mode === 'vsect' && (
        <div className="p-2 bg-slate-950">
          <svg viewBox="0 0 296 188" className="w-full h-auto block" role="img" aria-label="BUCS-151H Vertical Section trajectory plot">
            {/* Grid */}
            {[0, 1000, 2000, 3000, 4000].map((t) => (
              <g key={t}>
                <line x1="42" y1={vy(t)} x2="280" y2={vy(t)} stroke="#1e293b" strokeWidth="1" />
                <text x="37" y={vy(t) + 3} fontSize="8" fill="#64748b" textAnchor="end" fontFamily="monospace">
                  {t}
                </text>
              </g>
            ))}
            {[0, 250, 500, 750, 1000].map((v) => (
              <g key={v}>
                <line x1={vx(v)} y1="18" x2={vx(v)} y2="164" stroke="#1e293b" strokeWidth="1" />
                <text x={vx(v)} y="174" fontSize="8" fill="#64748b" textAnchor="middle" fontFamily="monospace">
                  {v}
                </text>
              </g>
            ))}
            <line x1="42" y1="18" x2="42" y2="164" stroke="#475569" strokeWidth="1.2" />
            <line x1="42" y1="164" x2="280" y2="164" stroke="#475569" strokeWidth="1.2" />

            {/* Vertical / Build / Horizontal paths (exact Table 4-3) */}
            <path d={vsectPath((s) => s.md <= 3350)} fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
            <path d={vsectPath((s) => s.md >= 3350 && s.md <= 4203.59)} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
            <path d={vsectPath((s) => s.md >= 4203.59)} fill="none" stroke="#fbbf24" strokeWidth="2.8" />

            {/* KOP, T1, T2 */}
            <circle cx={vx(0)} cy={vy(3350)} r="3.2" fill="#38bdf8" />
            <text x={vx(0) + 6} y={vy(3350) - 2} fontSize="7.5" fill="#7dd3fc" fontFamily="monospace">KOP</text>

            <g onClick={() => onSelectTarget('t1')} className="cursor-pointer">
              <circle cx={vx(572.82)} cy={vy(3844.7)} r="4" fill="#f87171" stroke="#0f172a" strokeWidth="1" />
              <text x={vx(572.82)} y={vy(3844.7) - 7} fontSize="8" fill="#fca5a5" textAnchor="middle" fontWeight="700">T1</text>
            </g>

            <g onClick={() => onSelectTarget('t2')} className="cursor-pointer">
              <circle cx={vx(932.56)} cy={vy(3850.7)} r="4" fill="#4ade80" stroke="#0f172a" strokeWidth="1" />
              <text x={vx(932.56)} y={vy(3850.7) - 7} fontSize="8" fill="#86efac" textAnchor="middle" fontWeight="700">T2</text>
            </g>

            {/* Legend */}
            <g transform="translate(185, 22)" fontSize="7.5" fill="#cbd5e1">
              <rect width="91" height="44" rx="4" fill="#0f172a" fillOpacity="0.9" stroke="#334155" />
              <circle cx="10" cy="11" r="2.8" fill="#e2e8f0" />
              <text x="17" y="14">Vertical (0–3350m)</text>
              <circle cx="10" cy="23" r="2.8" fill="#38bdf8" />
              <text x="17" y="26">Build (3.5°/30m)</text>
              <circle cx="10" cy="35" r="2.8" fill="#fbbf24" />
              <text x="17" y="38">Lateral (360.27m)</text>
            </g>

            <text x="160" y="185" fontSize="8" fill="#94a3b8" textAnchor="middle">
              Horizontal Displacement / VSect (m)
            </text>
            <text x="11" y="92" fontSize="8" fill="#94a3b8" textAnchor="middle" transform="rotate(-90 11 92)">
              TVD (m)
            </text>
          </svg>
        </div>
      )}

      {mode === 'plan' && (
        <div className="p-2 bg-slate-950">
          <svg viewBox="0 0 296 188" className="w-full h-auto block" role="img" aria-label="BUCS-151H horizontal plan view in WGS-84 UTM Zone 38N">
            {[0, 300, 600, 900].map((e) => (
              <g key={e}>
                <line x1={px(e)} y1="22" x2={px(e)} y2="152" stroke="#1e293b" />
                <text x={px(e)} y="164" fontSize="8" fill="#64748b" textAnchor="middle" fontFamily="monospace">
                  {e}
                </text>
              </g>
            ))}
            {[0, 100, 200].map((n) => (
              <g key={n}>
                <line x1="38" y1={py(n)} x2="278" y2={py(n)} stroke="#1e293b" />
                <text x="33" y={py(n) + 3} fontSize="8" fill="#64748b" textAnchor="end" fontFamily="monospace">
                  {n}
                </text>
              </g>
            ))}
            <line x1="38" y1="22" x2="38" y2="152" stroke="#475569" strokeWidth="1.2" />
            <line x1="38" y1="152" x2="278" y2="152" stroke="#475569" strokeWidth="1.2" />

            <path d={planPath} fill="none" stroke="#38bdf8" strokeWidth="2.4" />
            <line x1={px(0)} y1={py(0)} x2={px(913)} y2={py(190)} stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />

            <circle cx={px(0)} cy={py(0)} r="3.6" fill="#e2e8f0" />
            <text x={px(0) + 5} y={py(0) - 5} fontSize="7.5" fill="#cbd5e1" fontFamily="monospace">WH</text>

            <circle cx={px(557)} cy={py(135)} r="4" fill="#f87171" className="cursor-pointer" onClick={() => onSelectTarget('t1')} />
            <text x={px(557)} y={py(135) - 7} fontSize="8" fill="#fca5a5" textAnchor="middle" fontWeight="700">T1 (76.1°→81.2°)</text>

            <circle cx={px(913)} cy={py(190)} r="4" fill="#4ade80" className="cursor-pointer" onClick={() => onSelectTarget('t2')} />
            <text x={px(913) - 6} y={py(190) - 8} fontSize="8" fill="#86efac" textAnchor="end" fontWeight="700">T2</text>

            <text x="158" y="178" fontSize="8" fill="#94a3b8" textAnchor="middle">
              E/W Offset (m) · WGS-84 UTM Zone 38N
            </text>
            <text x="11" y="90" fontSize="8" fill="#94a3b8" textAnchor="middle" transform="rotate(-90 11 90)">
              N/S (m)
            </text>
            <text x="275" y="34" fontSize="7.5" fill="#38bdf8" textAnchor="end" fontFamily="monospace">
              Closure Azi: {BUCS151H_SURFACE_DATUM.closureAzimuthDeg}°
            </text>
          </svg>
        </div>
      )}

      {mode === '3d' && (
        <div className="relative bg-slate-950 p-1.5 space-y-1">
          <canvas
            ref={canvasRef}
            width={300}
            height={196}
            className="w-full h-auto rounded-lg border border-slate-800 cursor-grab active:cursor-grabbing block"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              dragRef.current = { active: true, x: e.clientX, y: e.clientY, yaw, pitch };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.x;
              const dy = e.clientY - dragRef.current.y;
              setYaw(dragRef.current.yaw + dx * 0.01);
              setPitch(Math.max(-1.1, Math.min(1.2, dragRef.current.pitch + dy * 0.008)));
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
          />
          <div className="flex items-center justify-between px-1 text-[9.5px] text-slate-400">
            <label className="flex items-center gap-1.5">
              <span>Zoom</span>
              <input
                type="range"
                min={0.65}
                max={1.8}
                step={0.05}
                value={zoom3d}
                onChange={(e) => setZoom3d(Number(e.target.value))}
                className="w-16 accent-cyan-400"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setYaw(-0.62);
                setPitch(0.36);
                setZoom3d(1.0);
              }}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Reset View</span>
            </button>
          </div>
        </div>
      )}

      {/* T1 / T2 Coordinates Footer */}
      <div className="px-2.5 py-1.5 bg-slate-950/70 border-t border-slate-800 grid grid-cols-2 gap-1.5 text-[9px] font-mono-tech">
        {BUCS151H_TARGETS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectTarget(t.id as 't1' | 't2')}
            className="text-left hover:bg-slate-800/80 rounded px-1.5 py-1 cursor-pointer transition"
          >
            <span className={t.id === 't1' ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
              {t.code}:
            </span>{' '}
            <span className="text-slate-300">X {t.xM}</span>
            <div className="text-slate-400">Y {t.yM} · TVD {t.tvdM} m</div>
          </button>
        ))}
      </div>
    </div>
  );
}
