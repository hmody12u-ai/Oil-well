import { useMemo, useState } from 'react';
import { Layers, ShieldAlert, Wrench } from 'lucide-react';
import { WC_BOP_COMPONENTS } from '../../data/bucs151hModule17Data';

interface BopCrossSection2DProps {
  timeSec: number;
  defaultStack?: 'deep' | '2nd';
  compact?: boolean;
}

type SimBopMode = 'circulating' | 'annular-closed' | 'ram-closed';

export function BopCrossSection2D({
  timeSec,
  defaultStack = 'deep',
  compact = false,
}: BopCrossSection2DProps) {
  const [stack, setStack] = useState<'2nd' | 'deep'>(defaultStack);
  const [mode, setMode] = useState<SimBopMode>('circulating');
  const [selectedId, setSelectedId] = useState<string>('bop-annular');
  const [showFlow, setShowFlow] = useState(true);

  const selected = useMemo(
    () => WC_BOP_COMPONENTS.find((c) => c.id === selectedId) ?? WC_BOP_COMPONENTS[1],
    [selectedId]
  );

  const flowDash = -(timeSec * 38);
  const gasDash = -(timeSec * 52);
  const isAnnularClosed = mode === 'annular-closed';
  const isRamClosed = mode === 'ram-closed';
  const isShutIn = mode !== 'circulating';

  // Stroke styling helper
  const selStroke = (id: string, base: string) => (selectedId === id ? '#38bdf8' : base);
  const selW = (id: string, base = 1.6) => (selectedId === id ? 2.8 : base);

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
      {/* Header Toolbar */}
      <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-white tracking-tight">
            Interactive 2D BOP Stack Cross-Section
          </span>
          <span className="text-[10px] font-mono-tech text-amber-300">
            Educational Cutaway · Not Live Control
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Stack selector */}
          <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-[10.5px]">
            <button
              type="button"
              onClick={() => setStack('2nd')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer whitespace-nowrap transition ${
                stack === '2nd' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              2nd Spud (21-1/4" · 14 MPa)
            </button>
            <button
              type="button"
              onClick={() => setStack('deep')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer whitespace-nowrap transition ${
                stack === 'deep' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              3rd–5th (13-5/8" · 35/70 MPa)
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Operating Mode Strip */}
      <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center gap-2 text-[10.5px]">
        <span className="text-slate-400 font-medium">Educational State:</span>
        {(
          [
            { id: 'circulating', label: 'Normal Circulation' },
            { id: 'annular-closed', label: 'Annular Closed (Edu)' },
            { id: 'ram-closed', label: 'Pipe Ram Closed + Choke (Edu)' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer whitespace-nowrap transition ${
              mode === m.id
                ? m.id === 'circulating'
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                  : 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}

        <label className="ml-auto flex items-center gap-1.5 text-slate-300 cursor-pointer whitespace-nowrap">
          <input
            type="checkbox"
            checked={showFlow}
            onChange={(e) => setShowFlow(e.target.checked)}
            className="accent-cyan-400"
          />
          <span>Show Fluid Flow</span>
        </label>
      </div>

      {/* Main Cutaway SVG */}
      <div className="bg-[#0d131d] overflow-x-auto">
        <svg
          viewBox="0 0 920 530"
          className="w-full h-auto block min-w-[640px]"
          role="img"
          aria-label="Interactive 2D cross-sectional blowout preventer stack showing annular preventer, ram preventers, drilling spool, kill and choke lines, wellhead, casings, and animated drilling fluid circulation"
        >
          <defs>
            <linearGradient id="bop-steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="28%" stopColor="#64748b" />
              <stop offset="72%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="bop-red-steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="32%" stopColor="#dc2626" />
              <stop offset="70%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
            <linearGradient id="bop-bore-dark" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <pattern id="bop-cement-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="8" fill="#475569" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
            </pattern>
            <pattern id="bop-rock" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#2c241c" />
              <path d="M0 8 L16 8" stroke="#46382b" strokeWidth="1" />
              <circle cx="5" cy="4" r="0.8" fill="#5c4836" />
              <circle cx="12" cy="12" r="0.9" fill="#5c4836" />
            </pattern>
          </defs>

          {/* Subsurface background below ground line (y=368) */}
          <rect x="0" y="368" width="920" height="162" fill="url(#bop-rock)" />
          <line x1="0" y1="368" x2="920" y2="368" stroke="#a8a29e" strokeWidth="2" />
          <text x="20" y="361" fontSize="9" fill="#d6d3d1" fontFamily="monospace" fontWeight="700">
            GROUND LEVEL (GL) · RKB TO GL = 10.7 m
          </text>

          {/* Cellar concrete box */}
          <path d="M 332 368 L 332 418 L 588 418 L 588 368" fill="#1e293b" stroke="#64748b" strokeWidth="2.5" />
          <text x="342" y="408" fontSize="8" fill="#94a3b8" fontFamily="monospace">
            CELLAR
          </text>

          {/* Subsurface Casing Strings & Cement Sheaths */}
          <g pointerEvents="none">
            {/* 20" Surface Casing & cement */}
            <rect x="378" y="418" width="18" height="112" fill="url(#bop-cement-hatch)" />
            <rect x="524" y="418" width="18" height="112" fill="url(#bop-cement-hatch)" />
            <rect x="396" y="412" width="6" height="118" fill="#94a3b8" />
            <rect x="518" y="412" width="6" height="118" fill="#94a3b8" />
            <text x="548" y="446" fontSize="8.5" fill="#cbd5e1" fontFamily="monospace">
              20" Surface Casing
            </text>

            {/* 13-3/8" & 9-5/8" casings on deep stack */}
            {stack === 'deep' && (
              <>
                <rect x="410" y="412" width="5" height="118" fill="#38bdf8" />
                <rect x="505" y="412" width="5" height="118" fill="#38bdf8" />
                <text x="548" y="468" fontSize="8.5" fill="#7dd3fc" fontFamily="monospace">
                  13-3/8" Casing (2,177.7 m)
                </text>
                <rect x="424" y="412" width="4.5" height="118" fill="#fbbf24" />
                <rect x="491.5" y="412" width="4.5" height="118" fill="#fbbf24" />
                <text x="548" y="490" fontSize="8.5" fill="#fde68a" fontFamily="monospace">
                  9-5/8" Interm. Casing
                </text>
              </>
            )}

            {/* Open bore interior */}
            <rect x="428.5" y="24" width="63" height="506" fill="url(#bop-bore-dark)" />
          </g>

          {/* Animated Annulus & Drill String Fluid Flow */}
          {showFlow && (
            <g pointerEvents="none" fill="none" strokeLinecap="round">
              {/* Downward flow inside Drill Pipe */}
              <line x1="460" y1="18" x2="460" y2="520" stroke="#0284c7" strokeWidth="14" strokeOpacity="0.28" />
              <line
                x1="460"
                y1="18"
                x2="460"
                y2="520"
                stroke="#38bdf8"
                strokeWidth="2.4"
                strokeDasharray="8 8"
                strokeDashoffset={isShutIn ? 0 : flowDash}
                opacity={isShutIn ? 0.35 : 0.95}
              />

              {/* Upward Annulus flow */}
              <line
                x1="440"
                y1="520"
                x2="440"
                y2={isRamClosed ? 268 : isAnnularClosed ? 116 : 62}
                stroke={isShutIn ? '#f59e0b' : '#22c55e'}
                strokeWidth="2.2"
                strokeDasharray="7 8"
                strokeDashoffset={isShutIn ? -gasDash * 0.4 : -flowDash}
              />
              <line
                x1="480"
                y1="520"
                x2="480"
                y2={isRamClosed ? 268 : isAnnularClosed ? 116 : 62}
                stroke={isShutIn ? '#f59e0b' : '#22c55e'}
                strokeWidth="2.2"
                strokeDasharray="7 8"
                strokeDashoffset={isShutIn ? -gasDash * 0.4 : -flowDash}
              />

              {/* Return out Bell Nipple when circulating */}
              {mode === 'circulating' && (
                <path
                  d="M 488 54 L 660 54"
                  stroke="#22c55e"
                  strokeWidth="2.5"
                  strokeDasharray="7 7"
                  strokeDashoffset={flowDash}
                />
              )}

              {/* Diverted return through Choke Line & Mud-Gas Separator when Ram Closed */}
              {isRamClosed && (
                <path
                  d="M 500 250 L 700 250 L 700 296 L 780 296 L 780 342"
                  stroke="#f97316"
                  strokeWidth="2.8"
                  strokeDasharray="8 6"
                  strokeDashoffset={gasDash}
                />
              )}
            </g>
          )}

          {/* Central Drill Pipe (5" / 5-1/2") */}
          <g pointerEvents="none">
            <rect x="449" y="10" width="22" height="520" fill="#64748b" stroke="#e2e8f0" strokeWidth="1" />
            <rect x="453" y="10" width="14" height="520" fill="#0c4a6e" />
            {/* Tool joint collar */}
            <rect x="446" y="42" width="28" height="16" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
          </g>

          {/* 1. BELL NIPPLE & FLOWLINE RETURN */}
          <g onClick={() => setSelectedId('bell-nipple')} className="cursor-pointer">
            <rect x="412" y="34" width="96" height="40" rx="3" fill="url(#bop-steel)" fillOpacity="0.88" stroke={selStroke('bell-nipple', '#94a3b8')} strokeWidth={selW('bell-nipple')} />
            <rect x="508" y="42" width="148" height="24" rx="3" fill="#334155" stroke={selStroke('bell-nipple', '#94a3b8')} strokeWidth={selW('bell-nipple', 1.3)} />
            <text x="582" y="57" fontSize="8" fill="#e2e8f0" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              FLOWLINE TO SHAKERS
            </text>
            <text x="398" y="57" fontSize="8" fill="#cbd5e1" fontFamily="monospace" textAnchor="end">
              BELL NIPPLE
            </text>
          </g>

          {/* 2. ANNULAR BOP */}
          <g onClick={() => setSelectedId('bop-annular')} className="cursor-pointer">
            {/* Outer spherical housing */}
            <path
              d="M 386 80 L 534 80 L 548 112 L 534 148 L 386 148 L 372 112 Z"
              fill="url(#bop-red-steel)"
              stroke={selStroke('bop-annular', '#fca5a5')}
              strokeWidth={selW('bop-annular')}
            />
            {/* Elastomeric Packing Elements (Animate inward when Annular Closed!) */}
            <rect
              x={isAnnularClosed ? 426 : 396}
              y="98"
              width={isAnnularClosed ? 23 : 28}
              height="30"
              rx="6"
              fill="#111827"
              stroke={isAnnularClosed ? '#fbbf24' : '#94a3b8'}
              strokeWidth="1.5"
              style={{ transition: 'x 220ms cubic-bezier(0.16,1,0.3,1), width 220ms ease' }}
            />
            <rect
              x={isAnnularClosed ? 471 : 496}
              y="98"
              width={isAnnularClosed ? 23 : 28}
              height="30"
              rx="6"
              fill="#111827"
              stroke={isAnnularClosed ? '#fbbf24' : '#94a3b8'}
              strokeWidth="1.5"
              style={{ transition: 'x 220ms cubic-bezier(0.16,1,0.3,1), width 220ms ease' }}
            />
            <text x="360" y="110" fontSize="8.5" fill="#fecaca" fontFamily="monospace" textAnchor="end" fontWeight="700">
              ANNULAR BOP
            </text>
            <text x="360" y="123" fontSize="7.4" fill="#94a3b8" fontFamily="monospace" textAnchor="end">
              {stack === '2nd' ? '21-1/4" · 14 MPa' : '13-5/8" · 35 MPa'}
            </text>
            <text x="558" y="114" fontSize="7.6" fill={isAnnularClosed ? '#fde047' : '#86efac'} fontFamily="monospace" fontWeight="700">
              {isAnnularClosed ? '● PACKING CLOSED (EDU)' : '○ OPEN'}
            </text>
          </g>

          {/* 3. DOUBLE RAM BOP (UPPER) */}
          <g onClick={() => setSelectedId('bop-double-ram')} className="cursor-pointer">
            <rect x="380" y="156" width="160" height="72" rx="4" fill="url(#bop-red-steel)" stroke={selStroke('bop-double-ram', '#fca5a5')} strokeWidth={selW('bop-double-ram')} />
            {/* Side hydraulic cylinders */}
            <rect x="328" y="164" width="52" height="22" rx="3" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="540" y="164" width="52" height="22" rx="3" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="328" y="198" width="52" height="22" rx="3" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="540" y="198" width="52" height="22" rx="3" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.2" />

            {/* Upper Cavity (Shear Ram or Pipe Ram) */}
            <rect x="394" y="166" width="32" height="18" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
            <rect x="494" y="166" width="32" height="18" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />

            {/* Lower Cavity (Pipe Ram — animates closed around Drill Pipe when Ram Closed!) */}
            <rect
              x={isRamClosed ? 419 : 394}
              y="200"
              width="30"
              height="18"
              rx="2"
              fill={isRamClosed ? '#fbbf24' : '#e2e8f0'}
              stroke="#0f172a"
              strokeWidth="1.2"
              style={{ transition: 'x 220ms cubic-bezier(0.16,1,0.3,1)' }}
            />
            <rect
              x={isRamClosed ? 471 : 496}
              y="200"
              width="30"
              height="18"
              rx="2"
              fill={isRamClosed ? '#fbbf24' : '#e2e8f0'}
              stroke="#0f172a"
              strokeWidth="1.2"
              style={{ transition: 'x 220ms cubic-bezier(0.16,1,0.3,1)' }}
            />

            <text x="318" y="179" fontSize="7.4" fill="#e2e8f0" fontFamily="monospace" textAnchor="end">
              {stack === '2nd' ? 'BLIND RAM' : 'SHEAR RAM'}
            </text>
            <text x="318" y="212" fontSize="7.4" fill="#fde68a" fontFamily="monospace" textAnchor="end" fontWeight="700">
              PIPE RAM {isRamClosed ? '(CLOSED)' : ''}
            </text>
            <text x="602" y="192" fontSize="7.8" fill="#fecaca" fontFamily="monospace" fontWeight="700">
              {stack === '2nd' ? '14 MPa DOUBLE RAM' : '70 MPa DOUBLE RAM'}
            </text>
          </g>

          {/* 4. DRILLING SPOOL */}
          <g onClick={() => setSelectedId('bop-spool')} className="cursor-pointer">
            <rect x="406" y="236" width="108" height="34" rx="2" fill="url(#bop-steel)" stroke={selStroke('bop-spool', '#fbbf24')} strokeWidth={selW('bop-spool')} />
            <text x="460" y="256" fontSize="7.8" fill="#fef3c7" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              SPOOL ({stack === '2nd' ? '14 MPa' : '70 MPa'})
            </text>
          </g>

          {/* 5. KILL LINE (LEFT SIDE OUTLET) */}
          <g onClick={() => setSelectedId('bop-kill-line')} className="cursor-pointer">
            <rect x="132" y="246" width="274" height="14" fill="#1e3a5f" stroke={selStroke('bop-kill-line', '#38bdf8')} strokeWidth={selW('bop-kill-line', 1.4)} />
            {/* Gate Valves & Check Valve */}
            <polygon points="296,240 314,253 296,266" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
            <polygon points="332,240 314,253 332,266" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
            {/* Check Valve symbol */}
            <rect x="218" y="238" width="28" height="30" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
            <polygon points="225,246 240,253 225,260" fill="#38bdf8" />
            {/* Kill Manifold block */}
            <rect x="34" y="224" width="98" height="58" rx="4" fill="#0f2540" stroke={selStroke('bop-kill-line', '#60a5fa')} strokeWidth={selW('bop-kill-line', 1.4)} />
            <text x="83" y="248" fontSize="7.8" fill="#e0f2fe" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              KILL MANIFOLD
            </text>
            <text x="83" y="263" fontSize="6.8" fill="#7dd3fc" fontFamily="monospace" textAnchor="middle">
              {stack === 'deep' ? '70 MPa Source' : '14 MPa Line'}
            </text>
            <text x="268" y="233" fontSize="7.2" fill="#7dd3fc" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              KILL LINE (CHECK VALVE →)
            </text>
          </g>

          {/* 6. CHOKE LINE, HCR & MANIFOLD + POOR BOY SEPARATOR (RIGHT) */}
          <g onClick={() => setSelectedId('bop-choke-line')} className="cursor-pointer">
            <rect x="514" y="246" width="188" height="14" fill="#431407" stroke={selStroke('bop-choke-line', '#fb923c')} strokeWidth={selW('bop-choke-line', 1.4)} />
            {/* HCR remote hydraulic valve */}
            <rect x="548" y="234" width="38" height="36" rx="4" fill={isRamClosed ? '#16a34a' : '#7f1d1d'} stroke="#fef3c7" strokeWidth="1.2" />
            <text x="567" y="255" fontSize="7.4" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="800">
              HCR
            </text>
            <text x="567" y="226" fontSize="6.7" fill={isRamClosed ? '#86efac' : '#fca5a5'} fontFamily="monospace" textAnchor="middle" fontWeight="700">
              {isRamClosed ? 'OPEN (EDU)' : 'CLOSED'}
            </text>
            {/* Choke Manifold */}
            <rect x="702" y="218" width="108" height="66" rx="4" fill="#3b1d0a" stroke={selStroke('bop-choke-line', '#fb923c')} strokeWidth={selW('bop-choke-line', 1.4)} />
            <text x="756" y="243" fontSize="7.6" fill="#ffedd5" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              CHOKE MANIFOLD
            </text>
            <text x="756" y="258" fontSize="6.5" fill="#fdba74" fontFamily="monospace" textAnchor="middle">
              J1 / J4 / J12 Symbols
            </text>
            <text x="756" y="272" fontSize="6.2" fill="#f59e0b" fontFamily="monospace" textAnchor="middle">
              GAUGE: EDU ONLY
            </text>
            {/* Poor Boy Mud-Gas Separator */}
            <rect x="758" y="294" width="44" height="62" rx="14" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
            <text x="780" y="321" fontSize="6" fill="#f8fafc" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              MUD-GAS
            </text>
            <text x="780" y="331" fontSize="6" fill="#cbd5e1" fontFamily="monospace" textAnchor="middle">
              SEP.
            </text>
            <line x1="802" y1="306" x2="880" y2="306" stroke="#ef4444" strokeWidth="2.4" strokeDasharray="4 3" />
            <text x="844" y="299" fontSize="6.6" fill="#fca5a5" fontFamily="monospace" textAnchor="middle">
              FLARE LINE
            </text>
          </g>

          {/* 7. LOWER SINGLE RAM (DEEP STACK ONLY) */}
          {stack === 'deep' && (
            <g onClick={() => setSelectedId('bop-single-ram')} className="cursor-pointer">
              <rect x="380" y="278" width="160" height="38" rx="4" fill="url(#bop-red-steel)" stroke={selStroke('bop-single-ram', '#fca5a5')} strokeWidth={selW('bop-single-ram')} />
              <rect x="336" y="286" width="44" height="20" rx="2" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.1" />
              <rect x="540" y="286" width="44" height="20" rx="2" fill="url(#bop-steel)" stroke="#94a3b8" strokeWidth="1.1" />
              <rect x="394" y="288" width="32" height="16" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
              <rect x="494" y="288" width="32" height="16" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
              <text x="326" y="300" fontSize="7.4" fill="#fecaca" fontFamily="monospace" textAnchor="end" fontWeight="700">
                SINGLE PIPE RAM (70 MPa)
              </text>
            </g>
          )}

          {/* 8. ADAPTER / VARIABLE FLANGE (DEEP STACK) */}
          {stack === 'deep' && (
            <g onClick={() => setSelectedId('bop-flange')} className="cursor-pointer">
              <rect x="394" y="322" width="132" height="20" rx="2" fill="#64748b" stroke={selStroke('bop-flange', '#e2e8f0')} strokeWidth={selW('bop-flange', 1.3)} />
              <text x="460" y="335" fontSize="6.9" fill="#0f172a" fontFamily="monospace" textAnchor="middle" fontWeight="800">
                ADAPTER / VAR. FLANGE (10M×5M)
              </text>
            </g>
          )}

          {/* 9. WELLHEAD ASSEMBLY (CASING HEAD / TUBING SPOOL) */}
          <g onClick={() => setSelectedId('bop-wellhead')} className="cursor-pointer">
            <rect
              x="386"
              y={stack === 'deep' ? 348 : 284}
              width="148"
              height={stack === 'deep' ? 66 : 128}
              rx="4"
              fill="#0f3d56"
              stroke={selStroke('bop-wellhead', '#22d3ee')}
              strokeWidth={selW('bop-wellhead', 1.8)}
            />
            <text
              x="460"
              y={stack === 'deep' ? 378 : 344}
              fontSize="8.2"
              fill="#cffafe"
              fontFamily="monospace"
              textAnchor="middle"
              fontWeight="700"
            >
              {stack === '2nd' ? '21-1/4" CASING HEAD' : '11" TUBING / 13-5/8" HEAD'}
            </text>
            <text
              x="460"
              y={stack === 'deep' ? 393 : 360}
              fontSize="7.2"
              fill="#67e8f9"
              fontFamily="monospace"
              textAnchor="middle"
            >
              {stack === '2nd' ? '14 MPa · BB Class' : '35 MPa · BB/DD & FF-NL'}
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Component Quick Selector Chips */}
      <div className="px-3.5 py-2 bg-slate-950 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto">
        {WC_BOP_COMPONENTS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedId(c.id)}
            className={`px-2.5 py-1 rounded-md text-[10.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition border ${
              selected.id === c.id
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {c.shortLabel}
          </button>
        ))}
      </div>

      {/* Engineering Detail Inspector */}
      <div className={`p-4 bg-slate-950/85 border-t border-slate-800 grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-3'} gap-4 text-xs`}>
        <div className="space-y-1.5">
          <div className="font-bold text-white text-sm">{selected.label}</div>
          <div className="font-mono-tech text-[10.5px] text-cyan-300">
            {stack === '2nd' ? selected.pressure2nd : selected.pressureDeep}
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">{selected.mechanicalFunction}</p>
          <div className="text-[10px] text-slate-400 font-mono-tech">
            {selected.sourceRef} · {selected.provenance}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-white flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-amber-300" />
            <span>Connections &amp; Inspection</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{selected.connectionArrangement}</p>
          <p className="text-[11px] text-slate-400 leading-snug">· {selected.inspectionFocus}</p>
        </div>

        <div className={`space-y-1.5 ${compact ? 'md:col-span-2' : ''}`}>
          <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Maintenance Awareness</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{selected.maintenanceNote}</p>
          <p className="text-[10px] text-slate-500 leading-snug">
            Educational visualization only — never use as a live valve actuation checklist.
          </p>
        </div>
      </div>
    </div>
  );
}
