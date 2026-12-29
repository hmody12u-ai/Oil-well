import { useEffect, useRef, useState } from 'react';
import { ELEVATION_VALUES, TOTAL_DEPTH_VALUES, WELL_TARGETS } from '../data/bucs151hData';
import type { SimulationSnapshot } from '../types/module01';

interface WellProfileCanvasProps {
  snapshotRef: React.MutableRefObject<SimulationSnapshot>;
  reducedMotion: boolean;
}

interface TrajectoryNode {
  id: string;
  label: string;
  x: number;
  y: number;
  status: 'SOURCE INFORMATION' | 'PLANNED';
  detail: string;
}

const V_W = 960;
const V_H = 460;

const NODES: TrajectoryNode[] = [
  {
    id: 'surface',
    label: 'Wellhead / RKB Datum',
    x: 205,
    y: 96,
    status: 'SOURCE INFORMATION',
    detail: `RTKB ${ELEVATION_VALUES.rtkb} m · GL ${ELEVATION_VALUES.gl} m · RKB-GL ${ELEVATION_VALUES.rkbGl} m`,
  },
  {
    id: 't1',
    label: 'TARGET 1 (Landing)',
    x: 505,
    y: 332,
    status: 'PLANNED',
    detail: `Mishrif MB21 · TVD ${WELL_TARGETS[0].plannedTvd} m · MD ${WELL_TARGETS[0].plannedMd} m · X ${WELL_TARGETS[0].plannedX} m · Y ${WELL_TARGETS[0].plannedY} m`,
  },
  {
    id: 't2',
    label: 'TARGET 2 (TD)',
    x: 812,
    y: 348,
    status: 'PLANNED',
    detail: `Mishrif MB21 · TVD ${WELL_TARGETS[1].plannedTvd} m · MD ${WELL_TARGETS[1].plannedMd} m · Horiz. ${TOTAL_DEPTH_VALUES.plannedHorizontalLength} m`,
  },
];

function getTrajectoryPoint(t: number): { x: number; y: number; angle: number } {
  if (t <= 0.4) {
    const u = t / 0.4;
    return { x: 205, y: 96 + u * (232 - 96), angle: Math.PI / 2 };
  }
  if (t <= 0.7) {
    const u = (t - 0.4) / 0.3;
    const p0 = { x: 205, y: 232 };
    const p1 = { x: 205, y: 318 };
    const p2 = { x: 356, y: 326 };
    const p3 = { x: 505, y: 332 };
    const inv = 1 - u;
    const x = inv ** 3 * p0.x + 3 * inv ** 2 * u * p1.x + 3 * inv * u ** 2 * p2.x + u ** 3 * p3.x;
    const y = inv ** 3 * p0.y + 3 * inv ** 2 * u * p1.y + 3 * inv * u ** 2 * p2.y + u ** 3 * p3.y;
    const dx =
      3 * inv ** 2 * (p1.x - p0.x) + 6 * inv * u * (p2.x - p1.x) + 3 * u ** 2 * (p3.x - p2.x);
    const dy =
      3 * inv ** 2 * (p1.y - p0.y) + 6 * inv * u * (p2.y - p1.y) + 3 * u ** 2 * (p3.y - p2.y);
    return { x, y, angle: Math.atan2(dy, dx) };
  }
  const u = (t - 0.7) / 0.3;
  return {
    x: 505 + u * (812 - 505),
    y: 332 + u * (348 - 332),
    angle: Math.atan2(348 - 332, 812 - 505),
  };
}

export function WellProfileCanvas({ snapshotRef, reducedMotion }: WellProfileCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeNode, setActiveNode] = useState<TrajectoryNode | null>(NODES[1]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = V_W;
    let viewH = V_H;
    let scale = 1;
    let offX = 0;
    let offY = 0;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = Math.min(viewW / V_W, viewH / V_H);
      offX = (viewW - V_W * scale) * 0.5;
      offY = (viewH - V_H * scale) * 0.5;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    let rafId = 0;
    let lastTs = 0;
    let pulsePhase = 0;
    let isHidden = document.hidden;
    const onVis = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const draw = (dt: number) => {
      const snap = snapshotRef.current;
      if (snap.status === 'running' && !reducedMotion && !isHidden) {
        pulsePhase = (pulsePhase + dt * 0.24 * snap.speed) % 1;
      }

      ctx.clearRect(0, 0, viewW, viewH);
      ctx.save();
      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      // 1. Vibrant Sky Strip
      const sky = ctx.createLinearGradient(0, 0, 0, 102);
      sky.addColorStop(0, '#0f2947');
      sky.addColorStop(0.65, '#25608c');
      sky.addColorStop(1, '#b88c65');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, V_W, 102);

      // Drifting clouds
      const cx1 = ((pulsePhase * 480) % (V_W + 180)) - 90;
      const cx2 = ((pulsePhase * 320 + 460) % (V_W + 180)) - 90;
      for (const [cx, cy, s] of [
        [cx1, 40, 0.9],
        [cx2, 56, 0.72],
      ]) {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.22)';
        ctx.beginPath();
        ctx.arc(cx - 18 * s, cy, 12 * s, 0, Math.PI * 2);
        ctx.arc(cx, cy - 6 * s, 16 * s, 0, Math.PI * 2);
        ctx.arc(cx + 20 * s, cy, 13 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Horizon dune ridge
      ctx.fillStyle = '#735942';
      ctx.beginPath();
      ctx.moveTo(0, 102);
      ctx.quadraticCurveTo(280, 82, 540, 96);
      ctx.quadraticCurveTo(780, 80, V_W, 98);
      ctx.lineTo(V_W, 102);
      ctx.closePath();
      ctx.fill();

      // 2. Textured Subsurface Geological Formations
      const strata = [
        { y: 102, h: 66, c1: '#856648', c2: '#5f4630', label: 'Surface / Overburden', tag: 'Illustrative', pattern: 'sand' },
        { y: 168, h: 72, c1: '#494e59', c2: '#343842', label: 'Intermediate Shale', tag: 'Illustrative', pattern: 'shale' },
        { y: 240, h: 62, c1: '#2b4759', c2: '#1f3644', label: 'Seal / Transition Zone', tag: 'Illustrative', pattern: 'shale' },
        { y: 302, h: 86, c1: '#8f6218', c2: '#593b0b', label: 'Mishrif MB21 Reservoir', tag: 'Planned Target', pattern: 'limestone' },
        { y: 388, h: 72, c1: '#1d2636', c2: '#0f172a', label: 'Underlying Carbonate', tag: 'Illustrative', pattern: 'none' },
      ];

      for (const st of strata) {
        const sg = ctx.createLinearGradient(0, st.y, 0, st.y + st.h);
        sg.addColorStop(0, st.c1);
        sg.addColorStop(1, st.c2);
        ctx.fillStyle = sg;
        ctx.fillRect(0, st.y, V_W, st.h);

        // Subtle rock texture pattern
        if (st.pattern === 'shale') {
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.1)';
          ctx.lineWidth = 1;
          for (let ly = st.y + 14; ly < st.y + st.h; ly += 12) {
            ctx.beginPath();
            ctx.moveTo(120, ly);
            ctx.lineTo(V_W, ly);
            ctx.stroke();
          }
        } else if (st.pattern === 'limestone') {
          // Crisp porous limestone brick pattern
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
          ctx.lineWidth = 1;
          for (let ly = st.y; ly < st.y + st.h; ly += 22) {
            ctx.beginPath();
            ctx.moveTo(120, ly);
            ctx.lineTo(V_W, ly);
            ctx.stroke();
            const rowOffset = ((ly - st.y) / 22) % 2 === 0 ? 0 : 28;
            for (let lx = 140 + rowOffset; lx < V_W; lx += 56) {
              ctx.beginPath();
              ctx.moveTo(lx, ly);
              ctx.lineTo(lx, Math.min(st.y + st.h, ly + 22));
              ctx.stroke();
            }
          }
        }

        // Layer border
        ctx.strokeStyle = st.pattern === 'limestone' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(226, 232, 240, 0.2)';
        ctx.lineWidth = st.pattern === 'limestone' ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(0, st.y);
        ctx.lineTo(V_W, st.y);
        ctx.stroke();

        // Crisp left-margin strata label badge
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = st.pattern === 'limestone' ? '#fef08a' : 'rgba(241, 245, 249, 0.8)';
        ctx.fillText(st.label, 14, st.y + 18);
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillStyle = st.pattern === 'limestone' ? '#fcd34d' : 'rgba(203, 213, 225, 0.58)';
        ctx.fillText(st.tag.toUpperCase(), 14, st.y + 31);
      }

      // Ground Level bevel highlight
      ctx.fillStyle = '#e5c9a3';
      ctx.fillRect(0, 100, V_W, 3.5);

      // 3. TVD Vertical Depth Ruler Panel
      ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.fillRect(114, 96, 18, 304);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(132, 96);
      ctx.lineTo(132, 400);
      ctx.stroke();

      const depthTicks = [
        { y: 96, label: '0 m RKB', color: '#e2e8f0' },
        { y: 232, label: 'KOP', color: '#7dd3fc' },
        { y: 332, label: '3844.7 m', color: '#fde047' },
        { y: 350, label: '3850.7 m', color: '#fb923c' },
      ];
      for (const dtick of depthTicks) {
        ctx.strokeStyle = dtick.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(124, dtick.y);
        ctx.lineTo(132, dtick.y);
        ctx.stroke();

        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = dtick.color;
        ctx.textAlign = 'right';
        ctx.fillText(dtick.label, 120, dtick.y + 3);
      }

      // Subtle Horizontal Datum Guide Lines to Targets
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(132, 332);
      ctx.lineTo(505, 332);
      ctx.moveTo(132, 348);
      ctx.lineTo(812, 348);
      ctx.stroke();
      ctx.setLineDash([]);

      // 4. Mini Rig 70DB Silhouette at Well Pad bs217h
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(184, 96, 42, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(192, 86, 26, 10);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(195, 86);
      ctx.lineTo(202, 42);
      ctx.lineTo(208, 42);
      ctx.lineTo(215, 86);
      ctx.moveTo(198, 70);
      ctx.lineTo(212, 70);
      ctx.moveTo(200, 56);
      ctx.lineTo(210, 56);
      ctx.stroke();
      // Badge above mini rig
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(142, 16, 128, 20, 5);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.fillText('PAD bs217h · RIG 70DB', 206, 29.5);

      // 5. Dual-Layered Planned Wellbore Trajectory
      const tracePath = () => {
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const pt = getTrajectoryPoint(i / 90);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
      };

      ctx.lineCap = 'round';
      // Outer rock shadow halo
      tracePath();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 18;
      ctx.stroke();

      // Cement/casing sleeve glow
      tracePath();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.lineWidth = 13;
      ctx.stroke();

      // Sharp metallic wellbore walls
      tracePath();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7;
      ctx.stroke();

      tracePath();
      ctx.strokeStyle = '#0c192c';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Animated Directional Flow Chevrons
      const chevCount = 9;
      for (let c = 0; c < chevCount; c++) {
        const u = (c / chevCount + pulsePhase) % 1;
        const pt = getTrajectoryPoint(u);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(4, 0);
        ctx.lineTo(-4, 4);
        ctx.stroke();
        ctx.restore();
      }

      // Highlighted Horizontal Lateral Segment (T1 -> T2)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(505, 332);
      ctx.lineTo(812, 348);
      ctx.stroke();

      // Moving Illustrative Progress Marker
      const progPt = getTrajectoryPoint(snap.trajectoryProgress);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.32)';
      ctx.beginPath();
      ctx.arc(progPt.x, progPt.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(progPt.x, progPt.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6. Clean Horizontal Length Dimension Bracket (T1 -> T2)
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(505, 384);
      ctx.lineTo(812, 384);
      ctx.moveTo(505, 374);
      ctx.lineTo(505, 392);
      ctx.moveTo(812, 374);
      ctx.lineTo(812, 392);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(536, 392, 244, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText(`Horizontal Length: ${TOTAL_DEPTH_VALUES.plannedHorizontalLength} m`, 658, 408);

      // 7. Crisp Diamond Target Markers + Floating Callout Cards
      for (const node of NODES) {
        const isSelected = activeNode?.id === node.id;
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = node.id === 'surface' ? '#38bdf8' : '#f59e0b';
        ctx.strokeStyle = isSelected ? '#ffffff' : '#0f172a';
        ctx.lineWidth = isSelected ? 2.8 : 2;
        const sz = isSelected ? 11 : 8;
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();

        if (node.id === 't1' || node.id === 't2') {
          const isT1 = node.id === 't1';
          const boxW = 148;
          const boxH = 44;
          const bx = isT1 ? node.x - boxW / 2 : node.x - boxW + 22;
          const by = node.y - 68;

          ctx.strokeStyle = isSelected ? '#fef08a' : '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y - 10);
          ctx.lineTo(node.x, by + boxH);
          ctx.stroke();

          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = isSelected ? '#fde047' : 'rgba(245, 158, 11, 0.7)';
          ctx.lineWidth = isSelected ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.roundRect(bx, by, boxW, boxH, 7);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#fde047';
          ctx.fillText(isT1 ? 'TARGET 1 · MB21' : 'TARGET 2 · TD', bx + 10, by + 16);
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(
            isT1
              ? `MD ${WELL_TARGETS[0].plannedMd} m`
              : `MD ${WELL_TARGETS[1].plannedMd} m`,
            bx + 10,
            by + 33
          );
        }
      }

      // 8. Total MD & Duration Summary Corner Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(V_W - 266, 16, 248, 42, 8);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`PLANNED TD: ${TOTAL_DEPTH_VALUES.plannedMd} m MD`, V_W - 252, 34);
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(`CYCLE: ${Math.round(snap.trajectoryProgress * 100)}% (ILLUSTRATIVE ONLY)`, V_W - 252, 49);

      ctx.restore();
    };

    const loop = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw(dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [snapshotRef, reducedMotion, activeNode]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-white text-sm">
            2D Well Profile Overview (BUCS-151H)
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tech text-amber-400">PLANNED</span>
          <span aria-hidden="true">·</span>
          <span>Geological Cross-Section Schematic (Not Surveyed Scale)</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActiveNode(n)}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                activeNode?.id === n.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {n.id === 'surface' ? 'Surface' : n.id === 't1' ? 'Target 1' : 'Target 2'}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrapperRef} className="relative w-full h-[320px] sm:h-[390px] bg-[#0b1829]">
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
          aria-label="Animated 2D geological cross-section showing vertical-to-horizontal BUCS-151H trajectory"
        />
      </div>

      {activeNode && (
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-amber-400">{activeNode.label}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono-tech text-slate-200">{activeNode.detail}</span>
          </div>
          <span className="font-mono-tech text-[11px] text-cyan-400">{activeNode.status}</span>
        </div>
      )}
    </div>
  );
}
