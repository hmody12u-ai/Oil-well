import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Info } from 'lucide-react';
import { SOURCE_DOCUMENT } from '../data/bucs151hData';
import type { SimulationSnapshot } from '../types/module01';

interface SurfaceRigCanvasProps {
  snapshotRef: React.MutableRefObject<SimulationSnapshot>;
  reducedMotion: boolean;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  alpha: number;
}

interface RigComponentInfo {
  id: string;
  label: string;
  x: number;
  y: number;
  elbowX: number;
  lx: number;
  ly: number;
  side: 'left' | 'right';
  role: string;
}

const RIG_COMPONENTS: RigComponentInfo[] = [
  { id: 'crown', label: 'Crown Block', x: 470, y: 48, elbowX: 392, lx: 312, ly: 48, side: 'left', role: 'Stationary multi-sheave pulley assembly mounted atop the derrick carrying the steel drilling line.' },
  { id: 'derrick', label: 'Derrick (70DB)', x: 500, y: 112, elbowX: 562, lx: 626, ly: 98, side: 'right', role: 'Heavy steel lattice tower supporting hoisting loads for rig 70DB (BHDC-36).' },
  { id: 'travelling', label: 'Travelling Block', x: 470, y: 168, elbowX: 382, lx: 308, ly: 146, side: 'left', role: 'Moving pulley block suspended by fast lines to hoist and lower the drillstring.' },
  { id: 'standpipe', label: 'Standpipe', x: 534, y: 204, elbowX: 590, lx: 632, ly: 178, side: 'right', role: 'High-pressure vertical steel pipe carrying mud from the pump to the flexible rotary hose.' },
  { id: 'kelly', label: 'Kelly', x: 470, y: 248, elbowX: 384, lx: 308, ly: 224, side: 'left', role: 'Hexagonal drive pipe transmitting torque from the rotary table down the drillstring.' },
  { id: 'drawworks', label: 'Draw Works', x: 356, y: 290, elbowX: 306, lx: 228, ly: 256, side: 'left', role: 'Primary hoisting winch drum spooling steel wireline for vertical string movement.' },
  { id: 'spare', label: 'Spare Pipe', x: 215, y: 302, elbowX: 164, lx: 118, ly: 256, side: 'left', role: 'Racked spare drill pipe joints staged on the rig deck catwalk.' },
  { id: 'rotary', label: 'Rotary Table', x: 470, y: 312, elbowX: 392, lx: 266, ly: 312, side: 'left', role: 'Rig floor turntable aligned with the RKB datum (+10.7 m above Ground Level).' },
  { id: 'pump', label: 'Mud Pump', x: 646, y: 292, elbowX: 726, lx: 786, ly: 256, side: 'right', role: 'Reciprocating triplex pump driving high-pressure mud circulation through the rig loop.' },
  { id: 'shaker', label: 'Shale Shaker', x: 742, y: 360, elbowX: 814, lx: 854, ly: 332, side: 'right', role: 'Vibrating inclined screen separating drilled cuttings from returning drilling mud.' },
  { id: 'pit', label: 'Mud Pit', x: 800, y: 422, elbowX: 842, lx: 866, ly: 418, side: 'right', role: 'Transparent cutaway tank holding circulating mud volume with active level sensing.' },
  { id: 'bop', label: 'Blowout Preventers', x: 470, y: 374, elbowX: 382, lx: 296, ly: 392, side: 'left', role: 'Multi-ram well-control barrier stack installed directly below the rig floor.' },
  { id: 'casing', label: 'Casing Head', x: 470, y: 414, elbowX: 388, lx: 304, ly: 446, side: 'left', role: 'Forged steel wellhead spool anchoring surface casing strings into the pad cellar.' },
];

const V_W = 1000;
const V_H = 540;

export function SurfaceRigCanvas({ snapshotRef, reducedMotion }: SurfaceRigCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedPart, setSelectedPart] = useState<RigComponentInfo | null>(null);
  const [showRefImage, setShowRefImage] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clouds: Cloud[] = [
      { x: 110, y: 66, scale: 1.05, speed: 9.5, alpha: 0.24 },
      { x: 370, y: 46, scale: 0.85, speed: 7.0, alpha: 0.18 },
      { x: 690, y: 78, scale: 1.2, speed: 11.5, alpha: 0.2 },
      { x: 910, y: 50, scale: 0.78, speed: 8.2, alpha: 0.16 },
    ];

    const dust: DustMote[] = Array.from({ length: 28 }, (_, idx) => ({
      x: (idx * 89) % V_W,
      y: 255 + ((idx * 29) % 92),
      r: 1.0 + (idx % 3) * 0.65,
      vx: 11 + (idx % 5) * 4.5,
      alpha: 0.14 + (idx % 4) * 0.06,
    }));

    // Deterministic pebbles & strata ticks for crisp geological texture
    const pebbles = Array.from({ length: 65 }, (_, i) => ({
      x: (i * 173 + 23) % V_W,
      y: 356 + ((i * 53) % 58),
      rx: 2 + (i % 4) * 1.1,
      ry: 1.2 + (i % 3) * 0.55,
      alpha: 0.16 + (i % 3) * 0.08,
    }));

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
    let simPhase = 0;
    let envTime = 0;
    let isHidden = document.hidden;
    const onVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const drawCloud = (x: number, y: number, sc: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
      ctx.beginPath();
      ctx.arc(-28, 6, 14, 0, Math.PI * 2);
      ctx.arc(-8, -4, 21, 0, Math.PI * 2);
      ctx.arc(16, -1, 18, 0, Math.PI * 2);
      ctx.arc(34, 7, 12, 0, Math.PI * 2);
      ctx.fill();
      // Soft flat underside shadow
      ctx.fillStyle = `rgba(148, 163, 184, ${alpha * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(3, 12, 42, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawPipeRun = (
      pts: Array<{ x: number; y: number }>,
      outerColor: string,
      innerColor: string,
      highlightColor: string,
      width: number
    ) => {
      const trace = () => {
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      trace();
      ctx.strokeStyle = '#090e1a';
      ctx.lineWidth = width + 4;
      ctx.stroke();

      trace();
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = width + 1;
      ctx.stroke();

      trace();
      ctx.strokeStyle = innerColor;
      ctx.lineWidth = Math.max(2, width - 3.5);
      ctx.stroke();

      trace();
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const drawFlowPulses = (
      pts: Array<{ x: number; y: number }>,
      color: string,
      glow: string,
      phaseOffset: number,
      count: number,
      radius = 3.2
    ) => {
      const segLens: number[] = [];
      let totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen <= 0) return;

      for (let d = 0; d < count; d++) {
        const u = ((d / count + phaseOffset) % 1 + 1) % 1;
        let dist = u * totalLen;
        let segIdx = 0;
        while (segIdx < segLens.length - 1 && dist > segLens[segIdx]) {
          dist -= segLens[segIdx];
          segIdx++;
        }
        const t = segLens[segIdx] > 0 ? dist / segLens[segIdx] : 0;
        const p0 = pts[segIdx];
        const p1 = pts[segIdx + 1];
        const x = p0.x + (p1.x - p0.x) * t;
        const y = p0.y + (p1.y - p0.y) * t;

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawArrowBadge = (x: number, y: number, angle: number, bg: string, fg: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(4.5, 0);
      ctx.lineTo(-3, -4);
      ctx.lineTo(-1.4, 0);
      ctx.lineTo(-3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawFlange = (x: number, y: number, horizontal: boolean) => {
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      if (horizontal) {
        ctx.fillRect(x - 6, y - 3, 12, 6);
        ctx.strokeRect(x - 6, y - 3, 12, 6);
      } else {
        ctx.fillRect(x - 3, y - 6, 6, 12);
        ctx.strokeRect(x - 3, y - 6, 6, 12);
      }
    };

    const drawScene = (dt: number) => {
      const snap = snapshotRef.current;
      const active = snap.status === 'running' && !reducedMotion && !isHidden;
      const flowFactor = snap.flowGpm / 420;
      const speed = active ? snap.speed : 0;

      envTime += dt * (reducedMotion ? 0 : 0.7);
      simPhase += dt * speed * Math.max(0.2, flowFactor);

      ctx.clearRect(0, 0, viewW, viewH);
      ctx.save();
      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      // -------------------------------------------------------------
      // 1. VIVID DAYLIGHT-TO-AMBER ENGINEERING SKY (BUZURGAN FIELD)
      // -------------------------------------------------------------
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 352);
      skyGrad.addColorStop(0, '#0f2947');
      skyGrad.addColorStop(0.5, '#1d4d78');
      skyGrad.addColorStop(0.84, '#36759c');
      skyGrad.addColorStop(1, '#c89b6e');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, V_W, 352);

      // Warm Glowing Sun with subtle breathing halo
      const sunX = 148 + Math.sin(envTime * 0.06) * 28;
      const sunY = 98 + Math.cos(envTime * 0.06) * 8;
      const sunHalo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 125);
      sunHalo.addColorStop(0, 'rgba(255, 247, 205, 0.92)');
      sunHalo.addColorStop(0.2, 'rgba(253, 224, 71, 0.45)');
      sunHalo.addColorStop(0.55, 'rgba(251, 146, 60, 0.16)');
      sunHalo.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 125, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layer fluffy drifting clouds
      for (const c of clouds) {
        if (!reducedMotion && !isHidden) {
          c.x += c.speed * dt * (0.45 + snap.speed * 0.25);
          if (c.x > V_W + 90) c.x = -90;
        }
        drawCloud(c.x, c.y, c.scale, c.alpha);
      }

      // Far & near desert horizon dunes (layered depth)
      ctx.fillStyle = '#6c5848';
      ctx.beginPath();
      ctx.moveTo(0, 352);
      ctx.bezierCurveTo(180, 298, 340, 314, 520, 326);
      ctx.bezierCurveTo(700, 338, 840, 296, V_W, 320);
      ctx.lineTo(V_W, 352);
      ctx.closePath();
      ctx.fill();

      // Distant subtle tank farm silhouette on horizon (Buzurgan industrial context)
      ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
      ctx.fillRect(822, 318, 36, 22);
      ctx.fillRect(866, 312, 48, 28);
      ctx.fillRect(928, 284, 4, 56); // subtle flare stack
      // Soft animated flare flame
      const flSize = 4 + Math.sin(envTime * 9) * 1.4;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.78)';
      ctx.beginPath();
      ctx.arc(930, 282, flSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8b6e52';
      ctx.beginPath();
      ctx.moveTo(0, 352);
      ctx.bezierCurveTo(220, 330, 420, 344, 660, 336);
      ctx.bezierCurveTo(820, 330, 920, 342, V_W, 334);
      ctx.lineTo(V_W, 352);
      ctx.closePath();
      ctx.fill();

      // Subtle atmospheric golden dust motes
      for (const dm of dust) {
        if (!reducedMotion && !isHidden) {
          dm.x += dm.vx * dt;
          if (dm.x > V_W + 10) dm.x = -10;
        }
        ctx.fillStyle = `rgba(254, 240, 138, ${dm.alpha})`;
        ctx.beginPath();
        ctx.arc(dm.x, dm.y + Math.sin(envTime * 1.5 + dm.x * 0.03) * 2.5, dm.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // -------------------------------------------------------------
      // 2. RICH SUBSURFACE GEOLOGICAL CROSS-SECTION
      // -------------------------------------------------------------
      // Layer 1: Desert Sandstone / Soil
      const soilGrad = ctx.createLinearGradient(0, 352, 0, 418);
      soilGrad.addColorStop(0, '#9c7853');
      soilGrad.addColorStop(1, '#6f5236');
      ctx.fillStyle = soilGrad;
      ctx.fillRect(0, 352, V_W, 66);

      // Textured pebbles
      for (const p of pebbles) {
        ctx.fillStyle = `rgba(245, 222, 179, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 2: Compacted Shale / Marl
      const shaleGrad = ctx.createLinearGradient(0, 418, 0, 474);
      shaleGrad.addColorStop(0, '#4f4a45');
      shaleGrad.addColorStop(1, '#343230');
      ctx.fillStyle = shaleGrad;
      ctx.fillRect(0, 418, V_W, 56);

      // Horizontal shale bedding lines
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.14)';
      ctx.lineWidth = 1;
      for (let sy = 426; sy < 474; sy += 9) {
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(V_W, sy);
        ctx.stroke();
      }

      // Layer 3: Deep Carbonate Base
      const deepGrad = ctx.createLinearGradient(0, 474, 0, V_H);
      deepGrad.addColorStop(0, '#272c38');
      deepGrad.addColorStop(1, '#121824');
      ctx.fillStyle = deepGrad;
      ctx.fillRect(0, 474, V_W, V_H - 474);

      // Crisp Ground Level bevel highlight
      ctx.fillStyle = '#d4b48c';
      ctx.fillRect(0, 350, V_W, 4);

      // Concrete Well Pad & Cellar Box around wellhead
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.fillRect(108, 348, 725, 10);
      ctx.strokeRect(108, 348, 725, 10);

      // Cellar cavity around BOP / Casing Head
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.fillRect(426, 350, 88, 66);
      ctx.strokeRect(426, 350, 88, 66);

      // Yellow/black safety stripes on pad edges
      ctx.fillStyle = '#eab308';
      ctx.fillRect(108, 348, 18, 10);
      ctx.fillRect(815, 348, 18, 10);

      // Elevation Datum Callouts on Left Margin
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.beginPath();
      ctx.moveTo(16, 314);
      ctx.lineTo(138, 314);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.6)';
      ctx.beginPath();
      ctx.moveTo(16, 352);
      ctx.lineTo(104, 352);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('RTKB 32.7 m', 18, 307);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('GL 22.0 m', 18, 345);
      ctx.restore();

      // -------------------------------------------------------------
      // 3. HEAVY RIG SUBSTRUCTURE, STAIRWAY & YELLOW HANDRAILS
      // -------------------------------------------------------------
      // Substructure dark shadow depth
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(156, 316, 540, 32);

      // Steel Support Legs (box I-beams)
      const legsX = [160, 234, 310, 386, 426, 514, 578, 636, 694];
      for (const lx of legsX) {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.fillRect(lx - 4, 316, 8, 34);
        ctx.strokeRect(lx - 4, 316, 8, 34);
      }

      // Cross Bracing inside bays
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < legsX.length - 1; i++) {
        if (legsX[i] === 426) continue; // Keep cellar center clear for BOP
        ctx.beginPath();
        ctx.moveTo(legsX[i] + 3, 318);
        ctx.lineTo(legsX[i + 1] - 3, 348);
        ctx.moveTo(legsX[i + 1] - 3, 318);
        ctx.lineTo(legsX[i] + 3, 348);
        ctx.stroke();
      }

      // Industrial Stairway (left side) with safety handrail
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(116, 349);
      ctx.lineTo(156, 312);
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(116, 333);
      ctx.lineTo(156, 296);
      ctx.moveTo(116, 333);
      ctx.lineTo(116, 349);
      ctx.moveTo(136, 315);
      ctx.lineTo(136, 331);
      ctx.stroke();
      for (let s = 1; s < 6; s++) {
        const sx = 116 + (40 * s) / 6;
        const sy = 349 - (37 * s) / 6;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy);
        ctx.lineTo(sx + 5, sy);
        ctx.stroke();
      }

      // Rig Floor Deck Beam + Safety Yellow Handrails
      const deckGrad = ctx.createLinearGradient(0, 308, 0, 318);
      deckGrad.addColorStop(0, '#64748b');
      deckGrad.addColorStop(0.5, '#334155');
      deckGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = deckGrad;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.fillRect(150, 308, 554, 10);
      ctx.strokeRect(150, 308, 554, 10);

      // Deck Handrails (Yellow industrial trim)
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(156, 295);
      ctx.lineTo(298, 295);
      ctx.moveTo(526, 295);
      ctx.lineTo(698, 295);
      for (const rx of [156, 198, 240, 298, 526, 566, 698]) {
        ctx.moveTo(rx, 295);
        ctx.lineTo(rx, 308);
      }
      ctx.stroke();

      // -------------------------------------------------------------
      // 4. DERRICK LATTICE TOWER & CROWN BLOCK (BLUE & WHITE STEEL)
      // -------------------------------------------------------------
      const derrickGrad = ctx.createLinearGradient(426, 0, 514, 0);
      derrickGrad.addColorStop(0, '#1d4ed8');
      derrickGrad.addColorStop(0.5, '#60a5fa');
      derrickGrad.addColorStop(1, '#1e40af');

      // Internal lattice X-bracing behind main legs
      const levels = 7;
      for (let i = 0; i < levels; i++) {
        const t0 = i / levels;
        const t1 = (i + 1) / levels;
        const y0 = 308 - t0 * 252;
        const y1 = 308 - t1 * 252;
        const xl0 = 428 + t0 * 28;
        const xr0 = 512 - t0 * 28;
        const xl1 = 428 + t1 * 28;
        const xr1 = 512 - t1 * 28;

        ctx.strokeStyle = i % 2 === 0 ? '#e2e8f0' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xl1, y1);
        ctx.lineTo(xr1, y1);
        ctx.moveTo(xl0, y0);
        ctx.lineTo(xr1, y1);
        ctx.moveTo(xr0, y0);
        ctx.lineTo(xl1, y1);
        ctx.stroke();
      }

      // Main Derrick A-Frame Box Legs
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(428, 308);
      ctx.lineTo(456, 56);
      ctx.moveTo(512, 308);
      ctx.lineTo(484, 56);
      ctx.stroke();
      ctx.strokeStyle = derrickGrad;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(428, 308);
      ctx.lineTo(456, 56);
      ctx.moveTo(512, 308);
      ctx.lineTo(484, 56);
      ctx.stroke();

      // Monkey Board (racking platform halfway up derrick)
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.fillRect(424, 152, 24, 6);
      ctx.strokeRect(424, 152, 24, 6);

      // Crown Block Heavy Housing + Golden Sheaves + Warning Beacon
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(446, 40, 48, 16, 4);
      ctx.fill();
      ctx.stroke();
      for (const shx of [458, 470, 482]) {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(shx, 48, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Subtle pulsing aviation warning beacon
      const beaconPulse = Math.sin(envTime * 5) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(244, 63, 94, ${0.4 + beaconPulse * 0.6})`;
      ctx.beginPath();
      ctx.arc(470, 34, 4 + beaconPulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(470, 34, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // -------------------------------------------------------------
      // 5. DRILLER'S CABIN, SPARE PIPE RACK, DRAW WORKS & ROTARY TABLE
      // -------------------------------------------------------------
      // Spare Pipe Rack (shaded cylindrical steel joints on saw-horses)
      ctx.fillStyle = '#334155';
      ctx.fillRect(178, 300, 6, 8);
      ctx.fillRect(256, 300, 6, 8);
      for (let p = 0; p < 3; p++) {
        const py = 286 + p * 5;
        const pGrad = ctx.createLinearGradient(0, py, 0, py + 4.5);
        pGrad.addColorStop(0, '#e2e8f0');
        pGrad.addColorStop(0.5, '#64748b');
        pGrad.addColorStop(1, '#334155');
        ctx.fillStyle = pGrad;
        ctx.fillRect(166, py, 112, 4.5);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(164, py, 3, 4.5);
        ctx.fillRect(276, py, 3, 4.5);
      }

      // Draw Works Winch Unit + Rotating Spoked Drum
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(302, 276, 70, 32, 4);
      ctx.fill();
      ctx.stroke();
      // Small glowing window on driller console side
      ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.fillRect(310, 283, 18, 12);
      ctx.strokeStyle = '#0f172a';
      ctx.strokeRect(310, 283, 18, 12);

      ctx.save();
      ctx.translate(352, 290);
      ctx.rotate(simPhase * 1.35);
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.2;
      for (let sp = 0; sp < 4; sp++) {
        const a = (sp * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -12, Math.sin(a) * -12);
        ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
        ctx.stroke();
      }
      ctx.restore();

      // Rotary Works Gearbox
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(390, 292, 42, 16, 3);
      ctx.fill();
      ctx.stroke();

      // Heavy Orange Rotary Table Housing
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(446, 300, 48, 12, 3);
      ctx.fill();
      ctx.stroke();
      // Rotating gear notch ticks
      const rotOff = ((simPhase * 22) % 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(452 + rotOff, 303, 4, 6);
      ctx.fillRect(468 + (rotOff > 12 ? -12 : rotOff), 303, 4, 6);

      // -------------------------------------------------------------
      // 6. TRAVELLING BLOCK, SWIVEL, STEEL LINES & KELLY
      // -------------------------------------------------------------
      const blockY = 166 + Math.sin(simPhase * 0.9) * (active ? 22 : 0);

      // Fast line & wireline sheaves
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(352, 276);
      ctx.lineTo(458, 48);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(462, 54);
      ctx.lineTo(462, blockY - 16);
      ctx.moveTo(470, 54);
      ctx.lineTo(470, blockY - 16);
      ctx.moveTo(478, 54);
      ctx.lineTo(478, blockY - 16);
      ctx.stroke();

      // Sculpted Travelling Block Body (vibrant magenta/rose industrial finish)
      const tbGrad = ctx.createLinearGradient(455, 0, 485, 0);
      tbGrad.addColorStop(0, '#9d174d');
      tbGrad.addColorStop(0.5, '#ec4899');
      tbGrad.addColorStop(1, '#831843');
      ctx.fillStyle = tbGrad;
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(455, blockY - 18, 30, 34, 6);
      ctx.fill();
      ctx.stroke();
      // Hook & Swivel Gooseneck
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.roundRect(464, blockY + 16, 12, 16, 3);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      // Gleaming Metallic Hex Kelly Bar
      const kellyGrad = ctx.createLinearGradient(466, 0, 474, 0);
      kellyGrad.addColorStop(0, '#0284c7');
      kellyGrad.addColorStop(0.5, '#bae6fd');
      kellyGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = kellyGrad;
      ctx.fillRect(465.5, blockY + 32, 9, 466 - (blockY + 32));

      // -------------------------------------------------------------
      // 7. BLOWOUT PREVENTERS (BOP), CASING HEAD & WELLBORE CUTAWAY
      // -------------------------------------------------------------
      // Cemented Wellbore Sheath
      ctx.fillStyle = '#64748b';
      ctx.fillRect(444, 416, 52, 94);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(452, 416, 36, 88);

      // Annulus warm fluid + inner drillstring cyan
      ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
      ctx.fillRect(454, 416, 11, 84);
      ctx.fillRect(475, 416, 11, 84);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.62)';
      ctx.fillRect(466, 416, 8, 84);

      // Rotating PDC Drill Bit at bottom
      ctx.save();
      ctx.translate(470, 502);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(10, -4);
      ctx.lineTo(6, 7);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Authentic Multi-Tier BOP Stack (Olive green industrial body + ram actuators)
      ctx.fillStyle = '#3f6212';
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 1.5;
      // Lower & upper ram blocks
      ctx.fillRect(436, 366, 68, 12);
      ctx.strokeRect(436, 366, 68, 12);
      ctx.fillRect(436, 382, 68, 12);
      ctx.strokeRect(436, 382, 68, 12);
      // Center annular body
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(450, 354, 40, 44);
      ctx.strokeRect(450, 354, 40, 44);
      // Flanges
      drawFlange(470, 354, true);
      drawFlange(470, 398, true);

      // Forged Casing Head Spool
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.fillRect(446, 400, 48, 16);
      ctx.strokeRect(446, 400, 48, 16);
      drawFlange(470, 416, true);

      // -------------------------------------------------------------
      // 8. TRANSPARENT ACTIVE MUD PIT (ANIMATED LEVEL + WAVES + BUBBLES)
      // -------------------------------------------------------------
      const pitX = 682;
      const pitY = 382;
      const pitW = 140;
      const pitH = 68;

      ctx.fillStyle = '#0c1524';
      ctx.beginPath();
      ctx.roundRect(pitX, pitY, pitW, pitH, 6);
      ctx.fill();

      const levelFrac = Math.max(0.2, Math.min(0.92, snap.pitLevelPct / 100));
      const fluidTop = pitY + pitH * (1 - levelFrac);

      const pitGrad = ctx.createLinearGradient(0, fluidTop, 0, pitY + pitH);
      pitGrad.addColorStop(0, '#38bdf8');
      pitGrad.addColorStop(0.25, '#0284c7');
      pitGrad.addColorStop(1, '#0c4a6e');
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pitX + 2, pitY + 2, pitW - 4, pitH - 4, 4);
      ctx.clip();

      ctx.fillStyle = pitGrad;
      ctx.beginPath();
      ctx.moveTo(pitX, fluidTop);
      for (let sx = 0; sx <= pitW; sx += 10) {
        const wave = Math.sin(sx * 0.065 + simPhase * 2.5) * (active ? 2.6 : 0.4);
        ctx.lineTo(pitX + sx, fluidTop + wave);
      }
      ctx.lineTo(pitX + pitW, pitY + pitH);
      ctx.lineTo(pitX, pitY + pitH);
      ctx.closePath();
      ctx.fill();

      // Surface foam specular line
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let sx = 0; sx <= pitW; sx += 10) {
        const wave = Math.sin(sx * 0.065 + simPhase * 2.5) * (active ? 2.6 : 0.4);
        if (sx === 0) ctx.moveTo(pitX + sx, fluidTop + wave);
        else ctx.lineTo(pitX + sx, fluidTop + wave);
      }
      ctx.stroke();

      // Tiny rising circulation bubbles inside transparent tank
      for (let b = 0; b < 8; b++) {
        const bx = pitX + 14 + b * 16;
        const by = pitY + pitH - 8 - ((simPhase * 18 + b * 13) % Math.max(8, pitH * levelFrac - 8));
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Tank Steel Frame & Level Ticks
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(pitX, pitY, pitW, pitH, 6);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      for (const frac of [0.25, 0.5, 0.75]) {
        const ty = pitY + pitH * frac;
        ctx.beginPath();
        ctx.moveTo(pitX + 4, ty);
        ctx.lineTo(pitX + 12, ty);
        ctx.stroke();
      }
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#f0f9ff';
      ctx.textAlign = 'center';
      ctx.fillText(`PIT LEVEL ${snap.pitLevelPct.toFixed(1)}%`, pitX + pitW * 0.5, pitY + pitH - 10);

      // -------------------------------------------------------------
      // 9. ELEVATED VIBRATING SHALE SHAKER ON SPRINGS
      // -------------------------------------------------------------
      const shakeAmp = active ? Math.min(2.6, snap.flowGpm / 290) : 0;
      const sxOff = Math.sin(simPhase * 16) * shakeAmp;
      const syOff = Math.cos(simPhase * 16) * shakeAmp * 0.75;
      // Springs sitting on top of mud pit rim
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      for (const spx of [702, 746]) {
        ctx.beginPath();
        ctx.moveTo(spx, 382);
        ctx.lineTo(spx - 3, 376);
        ctx.lineTo(spx + 3, 371);
        ctx.lineTo(spx, 366);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(686 + sxOff, 344 + syOff);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, 0, 74, 24, 4);
      ctx.fill();
      ctx.stroke();
      // Inclined screen mesh
      ctx.strokeStyle = '#e2e8f0';
      ctx.setLineDash([4, 2.5]);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, 15);
      ctx.lineTo(68, 7);
      ctx.stroke();
      ctx.setLineDash([]);
      // Animated cuttings pebbles hopping down slope
      for (let k = 0; k < 5; k++) {
        const u = ((k / 5 + simPhase * 0.7) % 1);
        const px = 68 - u * 56;
        const py = 5 + u * 8 - Math.abs(Math.sin(u * Math.PI * 3)) * 2.5;
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // -------------------------------------------------------------
      // 10. HEAVY TRIPLEX MUD PUMP (CUTAWAY RECIPROCATING PISTON)
      // -------------------------------------------------------------
      const pumpX = 598;
      const pumpY = 266;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pumpX, pumpY, 82, 42, 7);
      ctx.fill();
      ctx.stroke();

      // Orange industrial motor top cap
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.roundRect(pumpX + 46, pumpY - 8, 30, 9, 3);
      ctx.fill();
      ctx.stroke();

      // Glass cutaway fluid chamber
      ctx.fillStyle = '#0c4a6e';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(pumpX + 10, pumpY + 9, 54, 24);
      ctx.strokeRect(pumpX + 10, pumpY + 9, 54, 24);

      const pistonX = pumpX + 16 + (Math.sin(simPhase * 4.2) * 0.5 + 0.5) * (active ? 22 : 10);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(pistonX, pumpY + 11, 10, 20);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(pistonX + 10, pumpY + 18, 28, 6);

      // Mini pressure dial mounted on pump discharge
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pumpX + 14, pumpY - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const needleAng = -Math.PI * 0.8 + Math.min(1, snap.pressurePsi / 3000) * Math.PI * 1.4;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pumpX + 14, pumpY - 6);
      ctx.lineTo(pumpX + 14 + Math.cos(needleAng) * 5.5, pumpY - 6 + Math.sin(needleAng) * 5.5);
      ctx.stroke();

      // -------------------------------------------------------------
      // 11. METALLIC CIRCULATION PIPING & GLOWING FLUID PULSES
      // -------------------------------------------------------------
      const standpipePath = [
        { x: 598, y: 287 },
        { x: 534, y: 287 },
        { x: 534, y: 152 },
        { x: 504, y: 142 },
        { x: 478, y: blockY + 18 },
      ];
      const downstringPath = [
        { x: 470, y: blockY + 32 },
        { x: 470, y: 496 },
      ];
      const returnPath = [
        { x: 480, y: 494 },
        { x: 480, y: 332 },
        { x: 722, y: 332 },
        { x: 722, y: 348 },
      ];
      const suctionPath = [
        { x: 794, y: 382 },
        { x: 794, y: 300 },
        { x: 680, y: 300 },
      ];

      drawPipeRun(standpipePath, '#0e7490', '#0c2a3a', 'rgba(186, 230, 253, 0.5)', 9);
      drawPipeRun(returnPath, '#b45309', '#2b1808', 'rgba(253, 230, 138, 0.45)', 9);
      drawPipeRun(suctionPath, '#0369a1', '#082032', 'rgba(125, 211, 252, 0.4)', 7.5);

      // Bolted pipe flanges at corners
      drawFlange(534, 287, false);
      drawFlange(722, 332, false);
      drawFlange(794, 300, false);

      const flowPhase = simPhase * 0.45;
      drawFlowPulses(standpipePath, '#7dd3fc', 'rgba(56, 189, 248, 0.3)', flowPhase, 9, 3.0);
      drawFlowPulses(downstringPath, '#bae6fd', 'rgba(56, 189, 248, 0.28)', flowPhase * 1.35, 7, 2.3);
      drawFlowPulses(returnPath, '#fcd34d', 'rgba(245, 158, 11, 0.3)', flowPhase, 10, 3.0);
      drawFlowPulses(suctionPath, '#38bdf8', 'rgba(14, 165, 233, 0.28)', flowPhase, 7, 2.6);

      // High-contrast Directional Arrow Badges
      drawArrowBadge(566, 287, Math.PI, '#0284c7', '#ffffff');
      drawArrowBadge(534, 222, -Math.PI / 2, '#0284c7', '#ffffff');
      drawArrowBadge(470, 454, Math.PI / 2, '#0284c7', '#ffffff');
      drawArrowBadge(480, 454, -Math.PI / 2, '#d97706', '#ffffff');
      drawArrowBadge(606, 332, 0, '#d97706', '#ffffff');
      drawArrowBadge(742, 300, Math.PI, '#0369a1', '#ffffff');

      // -------------------------------------------------------------
      // 12. CRISP CAD-STYLE ORTHOGONAL LABEL BADGES
      // -------------------------------------------------------------
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      for (const comp of RIG_COMPONENTS) {
        const isSelected = selectedPart?.id === comp.id;

        // Orthogonal bent leader line
        ctx.strokeStyle = isSelected ? '#fbbf24' : 'rgba(241, 245, 249, 0.65)';
        ctx.lineWidth = isSelected ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(comp.x, comp.y);
        ctx.lineTo(comp.elbowX, comp.ly);
        ctx.lineTo(comp.lx, comp.ly);
        ctx.stroke();

        // Anchor dot on equipment
        ctx.fillStyle = isSelected ? '#fbbf24' : '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(comp.x, comp.y, isSelected ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Clean pill badge label
        const textW = ctx.measureText(comp.label).width;
        const bw = textW + 14;
        const bh = 20;
        const bx = comp.side === 'left' ? comp.lx - bw - 2 : comp.lx + 2;
        const by = comp.ly - bh / 2;

        ctx.fillStyle = isSelected ? 'rgba(245, 158, 11, 0.95)' : 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = isSelected ? '#fef3c7' : 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isSelected ? '#0f172a' : '#f8fafc';
        ctx.textAlign = 'center';
        ctx.fillText(comp.label, bx + bw / 2, by + 13.5);
      }

      // Live Simulated Telemetry Corner Overlay
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(16, 14, 240, 48, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`SIMULATED FLOW: ${snap.flowGpm.toFixed(0)} GPM`, 28, 33);
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(`BUCS-151H · RIG 70DB · ${snap.status.toUpperCase()}`, 28, 50);

      ctx.restore();
    };

    const loop = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      drawScene(dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [snapshotRef, reducedMotion, selectedPart]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / V_W, rect.height / V_H);
    const offX = (rect.width - V_W * scale) * 0.5;
    const offY = (rect.height - V_H * scale) * 0.5;
    const vx = (e.clientX - rect.left - offX) / scale;
    const vy = (e.clientY - rect.top - offY) / scale;

    let closest: RigComponentInfo | null = null;
    let bestDist = 48;
    for (const comp of RIG_COMPONENTS) {
      const labelCenterX = comp.side === 'left' ? comp.lx - 42 : comp.lx + 42;
      const d = Math.min(Math.hypot(vx - comp.x, vy - comp.y), Math.hypot(vx - labelCenterX, vy - comp.ly));
      if (d < bestDist) {
        bestDist = d;
        closest = comp;
      }
    }
    setSelectedPart(closest);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white text-sm">
              Animated Surface Rig &amp; Circulation Schematic
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech text-cyan-400">SIMULATED</span>
            <span aria-hidden="true">·</span>
            <span>Rig 70DB (BHDC-36)</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Enhanced 2D cutaway illustration showing mud circulation loop. Click any component badge to inspect its role.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRefImage((v) => !v)}
          className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          {showRefImage ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showRefImage ? 'Hide Reference Image' : 'Compare Attached Reference'}</span>
        </button>
      </div>

      <div ref={wrapperRef} className="relative w-full h-[380px] sm:h-[460px] lg:h-[510px] bg-[#0c1a2e]">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="block w-full h-full cursor-pointer"
          aria-label="Animated 2D cutaway illustration of Rig 70DB mud circulation system"
        />

        {selectedPart && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm bg-slate-950/94 border border-amber-500/70 rounded-xl px-3.5 py-2.5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                {selectedPart.label}
              </span>
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{selectedPart.role}</p>
          </div>
        )}
      </div>

      {showRefImage && (
        <div className="border-t border-slate-800 p-4 bg-slate-950/60">
          <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">
              Attached Reference Diagram (Original Upload)
            </span>
            <span>Static reference image</span>
          </div>
          <img
            src={SOURCE_DOCUMENT.rigReferenceImage}
            alt="Attached 2D drilling rig reference schematic showing crown block, derrick, mud pump, shale shaker, mud pit, BOP, and casing head"
            referrerPolicy="no-referrer"
            className="w-full max-w-2xl mx-auto rounded-lg border border-slate-800 bg-white"
          />
        </div>
      )}

      <div className="px-4 py-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 bg-slate-950/40">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            Clean Mud Downflow (Pump → Standpipe → String)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            Return Mud Upflow (Annulus → Shaker → Mud Pit)
          </span>
        </div>
        <span>Educational illustration — not live field instrumentation</span>
      </div>
    </div>
  );
}
