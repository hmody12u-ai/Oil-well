import { useEffect, useState } from 'react';
import { M13_MANIFOLD_NODES, MODULE13_META } from '../../data/bucs151hModule13Data';
import type { M13AnimState } from '../../types/module13';
import { M13AnimationControls } from './M13AnimationControls';
import { M13TagBadge } from './M13TagBadge';

interface ChokeKillManifold2DProps {
  reducedMotion: boolean;
}

export function ChokeKillManifold2D({ reducedMotion }: ChokeKillManifold2DProps) {
  const [selectedId, setSelectedId] = useState<string>(M13_MANIFOLD_NODES[4].id);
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
        progress: (p.progress + dt * p.speed * 0.25) % 1,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.running, reducedMotion]);

  const selected = M13_MANIFOLD_NODES.find((n) => n.id === selectedId) ?? M13_MANIFOLD_NODES[0];
  const dashOffset = -anim.timeSec * 38;
  const gaugeAngle = -45 + Math.sin(anim.timeSec * 1.1) * 18;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>70 MPa Choke &amp; Kill Manifold — Conceptual Explorer</span>
            <M13TagBadge category="ILLUSTRATIVE" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visual learning model only — no valve opening sequences, operating configurations, or well-control procedures are provided.
          </p>
        </div>
        <span className="text-[10.5px] font-mono-tech text-amber-300">{MODULE13_META.gaugeDisclaimer}</span>
      </div>

      <M13AnimationControls
        label="Conceptual Flow Paths"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, timeSec: 0, progress: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        <div className="xl:col-span-3 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <svg
            viewBox="0 0 900 400"
            className="w-full h-auto block"
            role="img"
            aria-label="Conceptual 70 MPa choke and kill manifold schematic"
          >
            {/* Dashed zones */}
            <rect x="34" y="42" width="246" height="270" rx="10" fill="#0f172a" stroke="#f59e0b" strokeDasharray="5 4" strokeOpacity="0.5" />
            <text x="157" y="64" fill="#fcd34d" fontSize="11" fontWeight="700" textAnchor="middle">70 MPa Kill Manifold</text>

            <rect x="504" y="42" width="290" height="296" rx="10" fill="#0f172a" stroke="#06b6d4" strokeDasharray="5 4" strokeOpacity="0.5" />
            <text x="649" y="64" fill="#67e8f9" fontSize="11" fontWeight="700" textAnchor="middle">70 MPa Choke Manifold</text>

            {/* Kill Line Path (amber) */}
            <path d="M150 86 L150 290 M96 215 L370 215" fill="none" stroke="#f59e0b" strokeWidth="6" strokeOpacity="0.45" />
            <path
              d="M150 96 L150 215 L370 215"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.4"
              strokeDasharray="8 6"
              strokeDashoffset={dashOffset}
            />

            {/* Choke Line Path (cyan) */}
            <path d="M412 215 L770 215 M615 112 L725 112 L725 322 L750 322 M615 112 L615 288 L725 288" fill="none" stroke="#06b6d4" strokeWidth="6" strokeOpacity="0.4" />
            <path
              d="M412 215 L615 215 L615 112 L725 112 L725 215 L780 215"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.4"
              strokeDasharray="8 6"
              strokeDashoffset={dashOffset}
            />

            {/* Degassing & Shale Shaker Lines (emerald) */}
            <path d="M788 272 L862 272 M788 352 L862 352" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="6 4" strokeDashoffset={dashOffset} />

            {/* Wellhead BOP Center Silhouette */}
            <g transform="translate(362, 128)" className="cursor-pointer" onClick={() => setSelectedId('spool-link')}>
              <rect x="10" y="0" width="38" height="24" rx="4" fill="#ef4444" stroke="#0f172a" />
              <rect x="-4" y="28" width="66" height="24" rx="3" fill="#dc2626" stroke="#0f172a" />
              <rect x="12" y="58" width="34" height="54" fill="#991b1b" stroke="#0f172a" />
              <text x="29" y="132" fill="#e2e8f0" fontSize="9.5" fontWeight="700" textAnchor="middle">Wellhead</text>
              <text x="29" y="144" fill="#94a3b8" fontSize="8" textAnchor="middle">1#, 2#, 3#, 4#</text>
            </g>

            {/* Poor Boy / Mud-Gas Separator Vessel */}
            <g transform="translate(748, 260)" className="cursor-pointer" onClick={() => setSelectedId('poor-boy')}>
              <rect x="0" y="0" width="40" height="106" rx="18" fill="#1e293b" stroke="#10b981" strokeWidth="2.2" />
              <text x="20" y="50" fill="#a7f3d0" fontSize="8" fontWeight="700" textAnchor="middle">Poor</text>
              <text x="20" y="62" fill="#a7f3d0" fontSize="8" fontWeight="700" textAnchor="middle">Boy</text>
            </g>
            <text x="860" y="266" fill="#6ee7b7" fontSize="9" textAnchor="end">To Shale Shaker</text>
            <text x="860" y="346" fill="#6ee7b7" fontSize="9" textAnchor="end">Degassing Line</text>

            {/* Illustrative Pressure Gauge */}
            <g transform="translate(615, 252)" className="cursor-pointer" onClick={() => setSelectedId('choke-gauge')}>
              <circle cx="0" cy="0" r="22" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <line
                x1="0"
                y1="0"
                x2={Math.sin((gaugeAngle * Math.PI) / 180) * 14}
                y2={-Math.cos((gaugeAngle * Math.PI) / 180) * 14}
                stroke="#f59e0b"
                strokeWidth="2.2"
              />
              <circle cx="0" cy="0" r="3" fill="#fbbf24" />
              <text x="0" y="36" fill="#fde68a" fontSize="7.5" fontWeight="700" textAnchor="middle">
                ILLUSTRATIVE GAUGE
              </text>
            </g>

            {/* Interactive Selectable Node Markers */}
            {M13_MANIFOLD_NODES.map((node) => {
              const active = node.id === selectedId;
              const fill =
                node.pathGroup === 'Kill Line'
                  ? '#f59e0b'
                  : node.pathGroup === 'Choke Line'
                    ? '#06b6d4'
                    : node.pathGroup === 'Return / Degassing'
                      ? '#10b981'
                      : '#ef4444';
              return (
                <g key={node.id} onClick={() => setSelectedId(node.id)} className="cursor-pointer">
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={active ? 12 : 8.5}
                    fill={fill}
                    stroke="#f8fafc"
                    strokeWidth={active ? 2.5 : 1.2}
                    opacity={active ? 1 : 0.85}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Details & Legend */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs">
          <div>
            <div className="text-[10px] font-mono-tech text-cyan-300">{selected.pathGroup} · {selected.kind}</div>
            <h4 className="text-sm font-bold text-white mt-0.5">{selected.label}</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{selected.description}</p>
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1.5 text-[11px]">
            <div className="font-mono-tech text-[10px] text-slate-400">COLOR LEGEND</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500" /> Kill Line (Conceptual)</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-cyan-500" /> Choke Line (Conceptual)</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Separator / Degassing</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500" /> Wellhead BOP Interface</div>
          </div>
        </div>
      </div>
    </div>
  );
}
