import { useEffect, useState } from 'react';
import { MODULE12_META } from '../../data/bucs151hModule12Data';
import type { M12AnimState } from '../../types/module12';
import { M12AnimationControls } from './M12AnimationControls';
import { M12TagBadge } from './M12TagBadge';

interface MwdLwdComparison2DProps {
  reducedMotion: boolean;
}

export function MwdLwdComparison2D({ reducedMotion }: MwdLwdComparison2DProps) {
  const [focus, setFocus] = useState<'all' | 'mwd' | 'lwd' | 'wireline'>('all');
  const [anim, setAnim] = useState<M12AnimState>({
    running: !reducedMotion,
    speed: 1,
    progress: 0.2,
    timeSec: 0,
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

  const pulseX = 460 - ((anim.timeSec * 90) % 300);
  const wave = (anim.timeSec * 1.6) % 1;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>MWD, LWD &amp; Wireline Acquisition Comparison</span>
            <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Conceptual tool positions and acquisition roles inside BUCS-151H&apos;s deviated and horizontal intervals. No simulated real-time curves or telemetry values are generated.
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {([
            ['all', 'Compare All'],
            ['mwd', 'MWD'],
            ['lwd', 'LWD'],
            ['wireline', 'Wireline'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFocus(id)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition ${
                focus === id
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <M12AnimationControls
        label="Conceptual Telemetry & Sensors"
        anim={anim}
        reducedMotion={reducedMotion}
        onPlayResume={() => setAnim((p) => ({ ...p, running: true }))}
        onPause={() => setAnim((p) => ({ ...p, running: false }))}
        onReset={() => setAnim({ running: !reducedMotion, speed: 1, progress: 0, timeSec: 0 })}
        onSpeed={(speed) => setAnim((p) => ({ ...p, speed }))}
      />

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <svg
          viewBox="0 0 880 340"
          className="w-full h-auto block"
          role="img"
          aria-label="Comparison schematic of MWD, LWD, and Wireline tool strings"
        >
          <defs>
            <linearGradient id="m12Collar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>

          {/* Horizontal Drilling BHA Track (MWD + LWD) */}
          <g opacity={focus === 'wireline' ? 0.25 : 1}>
            <rect x="20" y="20" width="840" height="145" rx="10" fill="#182230" stroke="#334155" strokeWidth="1.4" />
            <text x="38" y="42" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
              While Drilling BHA String — MWD &amp; LWD Concept (Horizontal / High-Angle Sections)
            </text>
            {/* Open-hole rock envelope */}
            <rect x="44" y="64" width="792" height="72" rx="8" fill="#09131c" stroke="#475569" strokeWidth="1" />

            {/* Mud-pulse telemetry conceptual markers moving left (uphole) */}
            <circle cx={pulseX} cy="100" r="6" fill="#f97316" fillOpacity="0.85" />
            <circle cx={((pulseX + 120) % 300) + 160} cy="100" r="4" fill="#fb923c" fillOpacity="0.65" />

            {/* Heavy Drillpipe */}
            <rect x="64" y="86" width="180" height="28" fill="url(#m12Collar)" stroke="#1e293b" />
            <text x="154" y="104" fill="#0f172a" fontSize="9.5" fontWeight="700" textAnchor="middle">
              Drillpipe (To Surface)
            </text>

            {/* MWD Collar */}
            <g opacity={focus === 'lwd' ? 0.35 : 1}>
              <rect
                x="244"
                y="82"
                width="206"
                height="36"
                rx="3"
                fill="#7c2d12"
                stroke={focus === 'mwd' ? '#fb923c' : '#ea580c'}
                strokeWidth={focus === 'mwd' ? 2.5 : 1.4}
              />
              <rect x="274" y="90" width="54" height="20" rx="2" fill="#f97316" fillOpacity="0.8" />
              <rect x="342" y="92" width="46" height="16" rx="2" fill="#fbbf24" fillOpacity="0.7" />
              <text x="347" y="75" fill="#fdba74" fontSize="10" fontWeight="700" textAnchor="middle">
                MWD · Directional Sensors
              </text>
              <text x="347" y="150" fill="#cbd5e1" fontSize="9" textAnchor="middle">
                Inclination · Azimuth · Toolface Concept
              </text>
            </g>

            {/* LWD Collar with animated sensing halo */}
            <g opacity={focus === 'mwd' ? 0.35 : 1}>
              <ellipse
                cx="575"
                cy="100"
                rx={42 + wave * 34}
                ry={22 + wave * 18}
                fill="none"
                stroke="#eab308"
                strokeWidth="1.5"
                opacity={1 - wave}
              />
              <rect
                x="450"
                y="80"
                width="250"
                height="40"
                rx="3"
                fill="#422006"
                stroke={focus === 'lwd' ? '#fde047' : '#eab308'}
                strokeWidth={focus === 'lwd' ? 2.5 : 1.4}
              />
              <rect x="478" y="88" width="54" height="24" rx="2" fill="#10b981" fillOpacity="0.85" />
              <text x="505" y="103" fill="#052e16" fontSize="8.5" fontWeight="800" textAnchor="middle">GR</text>
              <rect x="548" y="88" width="76" height="24" rx="2" fill="#eab308" fillOpacity="0.85" />
              <text x="586" y="103" fill="#422006" fontSize="8.5" fontWeight="800" textAnchor="middle">RES</text>
              <rect x="636" y="90" width="50" height="20" rx="2" fill="#38bdf8" fillOpacity="0.7" />
              <text x="661" y="103" fill="#082f49" fontSize="7.5" fontWeight="800" textAnchor="middle">CNC/DT</text>
              <text x="575" y="74" fill="#fde047" fontSize="10" fontWeight="700" textAnchor="middle">
                LWD · Formation Evaluation Sensors
              </text>
              <text x="575" y="150" fill="#cbd5e1" fontSize="9" textAnchor="middle">
                GR / Resistivity + Trip Log CNC or DT (8-1/2&quot; Dev &amp; 6&quot; Horiz)
              </text>
            </g>

            {/* Drill Bit */}
            <polygon points="700,82 734,82 746,100 734,118 700,118" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.4" />
            <text x="772" y="104" fill="#94a3b8" fontSize="9.5" fontWeight="600">Bit</text>
          </g>

          {/* Wireline Conveyance Track */}
          <g opacity={focus === 'mwd' || focus === 'lwd' ? 0.25 : 1}>
            <rect x="20" y="182" width="840" height="136" rx="10" fill="#131f2e" stroke={focus === 'wireline' ? '#38bdf8' : '#334155'} strokeWidth={focus === 'wireline' ? 2.2 : 1.4} />
            <text x="38" y="204" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
              Wireline Logging Run — Separate Pass After Drilling (Vertical / Low-Angle &amp; Cased-Hole)
            </text>
            <rect x="44" y="224" width="792" height="68" rx="8" fill="#09131c" stroke="#475569" strokeWidth="1" />

            {/* Moving wireline tool string */}
            <g transform={`translate(${120 + (Math.sin(anim.progress * Math.PI * 2) * 0.5 + 0.5) * 320}, 244)`}>
              <line x1="-260" y1="14" x2="0" y2="14" stroke="#cbd5e1" strokeWidth="2.4" strokeDasharray="4 2" />
              <rect x="0" y="3" width="68" height="22" rx="3" fill="#0e7490" stroke="#67e8f9" strokeWidth="1" />
              <text x="34" y="17" fill="#ecfeff" fontSize="8" fontWeight="700" textAnchor="middle">GR / SP</text>
              <rect x="72" y="3" width="68" height="22" rx="3" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1" />
              <text x="106" y="17" fill="#e0f2fe" fontSize="8" fontWeight="700" textAnchor="middle">CAL / SONIC</text>
              <rect x="144" y="3" width="74" height="22" rx="3" fill="#4338ca" stroke="#a5b4fc" strokeWidth="1" />
              <text x="181" y="17" fill="#e0e7ff" fontSize="8" fontWeight="700" textAnchor="middle">DLL / MSFL</text>
              <rect x="222" y="3" width="68" height="22" rx="3" fill="#b45309" stroke="#fcd34d" strokeWidth="1" />
              <text x="256" y="17" fill="#fef3c7" fontSize="8" fontWeight="700" textAnchor="middle">DEN / CNC</text>
              <ellipse
                cx="145"
                cy="14"
                rx={44 + wave * 36}
                ry={18 + wave * 12}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.2"
                opacity={1 - wave}
              />
            </g>

            <text x="440" y="308" fill="#cbd5e1" fontSize="9.5" textAnchor="middle">
              Used in 12-1/4&quot; OH, 8-1/2&quot; OH Vertical (≤ 45°), and Cased-Hole Runs (13-3/8&quot;, 9-5/8&quot;, 7&quot;) · PCL Option Where Required
            </text>
          </g>
        </svg>
      </div>

      <div className="bg-slate-950 border border-rose-500/35 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 leading-relaxed">
        <strong className="text-rose-300">Table 12-2 Source Note (PCL Tool):</strong>{' '}
        {MODULE12_META.table12_2Note}
      </div>
    </div>
  );
}
