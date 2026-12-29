import React, { useState } from 'react';
import { AlertTriangle, Info, Radio } from 'lucide-react';
import {
  ATT4_SENSORS,
  ATT4_SOURCE_H2S_SPEC,
  ATTACHMENT4_META,
} from '../../data/bucs151hAttachment4Data';
import type { Att4DaqSnapshot, Att4SensorId } from '../../types/attachment4';
import { LatticeDerrick, OilfieldBackdrop, OilfieldSvgDefs } from '../shared/OilfieldSvgDefs';

interface MudLoggingUnit2DProps {
  snap: Att4DaqSnapshot;
  isRunning: boolean;
  reducedMotion: boolean;
}

export const MudLoggingUnit2D: React.FC<MudLoggingUnit2DProps> = ({
  snap,
  isRunning,
  reducedMotion,
}) => {
  const [selectedSensor, setSelectedSensor] = useState<Att4SensorId>('daq-cabin');
  const animate = isRunning && !reducedMotion;

  const sensorInfo =
    ATT4_SENSORS.find((s) => s.id === selectedSensor) ?? ATT4_SENSORS[0];
  const isSel = (id: Att4SensorId) => selectedSensor === id;
  const strokeFor = (id: Att4SensorId, base: string) => (isSel(id) ? '#fbbf24' : base);
  const swFor = (id: Att4SensorId) => (isSel(id) ? 3 : 1.5);

  const h2sColor =
    snap.h2sPpm > ATT4_SOURCE_H2S_SPEC.dangerousOverPpm
      ? '#f43f5e'
      : snap.h2sPpm >= ATT4_SOURCE_H2S_SPEC.tlvAlarmPpm
        ? '#f59e0b'
        : snap.h2sPpm > 0
          ? '#eab308'
          : '#10b981';

  const gasColor = snap.gasThresholdExceeded ? '#f43f5e' : '#38bdf8';

  return (
    <div className="space-y-4">
      {/* Live Synchronized KPI Header */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">Depth / ROP</div>
          <div className="text-sm font-bold font-mono-tech text-white">
            {snap.depthMdM.toFixed(1)} m <span className="text-[10.5px] text-cyan-300">({snap.ropMhr.toFixed(1)})</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">Hook Load / WOB</div>
          <div className="text-sm font-bold font-mono-tech text-white">
            {snap.hookLoadKn.toFixed(0)} <span className="text-[10.5px] text-slate-400">/ {snap.wobKn.toFixed(0)} kN</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">SPP / SPM</div>
          <div className="text-sm font-bold font-mono-tech text-white">
            {snap.sppMpa.toFixed(1)} MPa <span className="text-[10.5px] text-slate-400">({snap.spm})</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">PVT Δ / Flow-Out</div>
          <div className={`text-sm font-bold font-mono-tech ${Math.abs(snap.pvtDeltaM3) >= 1 ? 'text-rose-300' : 'text-emerald-300'}`}>
            {snap.pvtDeltaM3 >= 0 ? `+${snap.pvtDeltaM3.toFixed(1)}` : snap.pvtDeltaM3.toFixed(1)} m³ · {snap.flowOutPct.toFixed(0)}%
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">Total Gas (Thr {snap.gasThresholdPct}%)</div>
          <div className={`text-sm font-bold font-mono-tech ${snap.gasThresholdExceeded ? 'text-rose-300' : 'text-cyan-300'}`}>
            {snap.totalGasPct.toFixed(2)}%
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[10px] text-slate-400">H₂S (×4, 0–1000 ppm)</div>
          <div className="text-sm font-bold font-mono-tech" style={{ color: h2sColor }}>
            {snap.h2sPpm.toFixed(0)} ppm
          </div>
        </div>
      </div>

      {/* Main 2D Mud Logging Unit & Rig Sensor Layout SVG */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div>
              <h3 className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                <span>2D Mud Logging Unit &amp; Rig Sensor Network (14 Wired Sensors)</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {ATTACHMENT4_META.unitReference} Click any rig sensor or cabin unit to inspect live telemetry &amp; source spec.
              </p>
            </div>
            <span className="text-[10px] font-mono-tech text-amber-300">TRAINING SIMULATION</span>
          </div>

          <svg
            viewBox="0 0 920 490"
            className="w-full h-auto rounded-lg bg-[#080e1c] border border-slate-800"
            role="img"
            aria-label="Interactive 2D mud logging unit and rig sensor layout"
          >
            <OilfieldSvgDefs prefix="att4" />
            <OilfieldBackdrop width={920} groundY={390} height={490} prefix="att4" />
            {/* Layered cellar & shallow formation strata */}
            <rect x="0" y="390" width="920" height="44" fill="#6b4f32" fillOpacity="0.45" />
            <rect x="0" y="390" width="920" height="44" fill="url(#att4-sand)" />
            <rect x="0" y="434" width="920" height="56" fill="#334155" fillOpacity="0.55" />
            <rect x="0" y="434" width="920" height="56" fill="url(#att4-shale)" />
            <text x="16" y="408" fill="#fde68a" fillOpacity="0.72" fontSize="9" fontFamily="monospace">
              CELLAR &amp; CONDUCTOR ZONE
            </text>

            {/* === SIGNAL & GAS SAMPLE UMBILICAL CABLES TO CABIN === */}
            <path d="M 190 120 L 660 120 L 660 160" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 5" opacity="0.85">
              {animate && <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.4s" repeatCount="indefinite" />}
            </path>
            <path d="M 380 345 L 590 345 L 590 250 L 630 250" fill="none" stroke={gasColor} strokeWidth="2.8" strokeDasharray="6 5" opacity="0.9">
              {animate && <animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.1s" repeatCount="indefinite" />}
            </path>
            <path d="M 210 300 L 590 300" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="4 4" opacity="0.75">
              {animate && <animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.6s" repeatCount="indefinite" />}
            </path>

            {/* === K-BRACED 70DB RIG DERRICK STRUCTURE === */}
            <LatticeDerrick cx={190} baseY={390} topY={80} baseHalfW={50} topHalfW={16} bays={6} deckY={346} prefix="att4" />
            {/* Animated Top Drive & Drillpipe */}
            <rect x="179" y="160" width="22" height="22" rx="3" fill="url(#att4-amber-metal)" stroke="#0f172a" strokeWidth="1" />
            <line x1="190" y1="182" x2="190" y2="395" stroke="#e2e8f0" strokeWidth="3" />

            {/* === 1. HOOK LOAD SENSOR === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('hookload')}>
              <rect x="44" y="250" width="90" height="40" rx="5" fill="#111827" stroke={strokeFor('hookload', '#38bdf8')} strokeWidth={swFor('hookload')} />
              <text x="89" y="267" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Hook Load</text>
              <text x="89" y="281" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">{snap.hookLoadKn.toFixed(0)} kN</text>
            </g>

            {/* === 2. DEPTH / ROP ENCODER === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('rop-depth')}>
              <rect x="130" y="38" width="120" height="36" rx="5" fill="#111827" stroke={strokeFor('rop-depth', '#22d3ee')} strokeWidth={swFor('rop-depth')} />
              <text x="190" y="53" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Depth / ROP</text>
              <text x="190" y="66" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">{snap.ropMhr.toFixed(1)} m/hr</text>
            </g>

            {/* === 3. TORQUE SENSOR === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('torque')}>
              <rect x="236" y="138" width="92" height="38" rx="5" fill="#111827" stroke={strokeFor('torque', '#f59e0b')} strokeWidth={swFor('torque')} />
              <text x="282" y="154" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Torque</text>
              <text x="282" y="168" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontFamily="monospace">{snap.torqueKnm.toFixed(1)} kN·m</text>
            </g>

            {/* === 4. RPM SENSOR === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('rpm')}>
              <rect x="236" y="186" width="92" height="38" rx="5" fill="#111827" stroke={strokeFor('rpm', '#a78bfa')} strokeWidth={swFor('rpm')} />
              <text x="282" y="202" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">RPM</text>
              <text x="282" y="216" textAnchor="middle" fill="#c4b5fd" fontSize="8.5" fontFamily="monospace">{snap.rpm.toFixed(0)} rpm</text>
            </g>

            {/* === 5. SPP TRANSDUCER === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('spp')}>
              <rect x="44" y="190" width="90" height="40" rx="5" fill="#111827" stroke={strokeFor('spp', '#38bdf8')} strokeWidth={swFor('spp')} />
              <text x="89" y="207" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">SPP Sensor</text>
              <text x="89" y="221" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">{snap.sppMpa.toFixed(1)} MPa</text>
            </g>

            {/* === 6. CASING PRESSURE / BOP === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('casing-p')}>
              <rect x="136" y="398" width="108" height="42" rx="5" fill="#111827" stroke={strokeFor('casing-p', '#94a3b8')} strokeWidth={swFor('casing-p')} />
              <text x="190" y="415" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">BOP / Casing P</text>
              <text x="190" y="429" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">{snap.casingPressMpa.toFixed(2)} MPa</text>
            </g>

            {/* === 7. PUMP STROKES (SPM) === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('spm-flow')}>
              <rect x="44" y="302" width="90" height="40" rx="5" fill="#111827" stroke={strokeFor('spm-flow', '#10b981')} strokeWidth={swFor('spm-flow')} />
              <text x="89" y="319" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Mud Pumps</text>
              <text x="89" y="333" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontFamily="monospace">{snap.spm} SPM</text>
            </g>

            {/* === 8. ULTRASONIC FLOW-OUT === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('flow-out')}>
              <rect x="310" y="330" width="110" height="44" rx="5" fill="#111827" stroke={strokeFor('flow-out', '#22d3ee')} strokeWidth={swFor('flow-out')} />
              <text x="365" y="348" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Flow-Out (US)</text>
              <text x="365" y="363" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">{snap.flowOutPct.toFixed(0)} %</text>
            </g>

            {/* === 9. GAS TRAP / DEGASSER === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('gas-trap')}>
              <rect x="434" y="328" width="106" height="46" rx="5" fill="#111827" stroke={strokeFor('gas-trap', gasColor)} strokeWidth={swFor('gas-trap')} />
              <text x="487" y="347" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">Gas Trap</text>
              <text x="487" y="362" textAnchor="middle" fill={gasColor} fontSize="8.5" fontFamily="monospace">TG {snap.totalGasPct.toFixed(2)}%</text>
            </g>

            {/* === 10. PVT TANKS (Cutaway Metallic Fluid Pits) === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('pvt-pit')}>
              <rect x="355" y="218" width="120" height="58" rx="5" fill="url(#att4-steel-v)" stroke={strokeFor('pvt-pit', Math.abs(snap.pvtDeltaM3) >= 1 ? '#f43f5e' : '#10b981')} strokeWidth={swFor('pvt-pit')} />
              <rect x="361" y="242" width="108" height="28" rx="2" fill="#042f2e" />
              <rect x="361" y="250" width="108" height="20" rx="2" fill="url(#att4-teal-mud)" opacity="0.82" />
              <text x="415" y="235" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">PVT Active Pits</text>
              <text x="415" y="252" textAnchor="middle" fill="#ecfeff" fontSize="8.5" fontWeight="700" fontFamily="monospace">Vol: {snap.pitVolM3.toFixed(1)} m³</text>
              <text x="415" y="266" textAnchor="middle" fill={Math.abs(snap.pvtDeltaM3) >= 1 ? '#fecdd3' : '#e2e8f0'} fontSize="8.5" fontFamily="monospace">
                Δ: {snap.pvtDeltaM3 >= 0 ? `+${snap.pvtDeltaM3.toFixed(1)}` : snap.pvtDeltaM3.toFixed(1)} m³
              </text>
            </g>

            {/* === 11. MW / TEMP / CONDUCTIVITY === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('mw-temp-cond')}>
              <rect x="490" y="218" width="110" height="58" rx="5" fill="url(#att4-steel-v)" stroke={strokeFor('mw-temp-cond', '#38bdf8')} strokeWidth={swFor('mw-temp-cond')} />
              <text x="545" y="235" textAnchor="middle" fill="#ffffff" fontSize="8.8" fontWeight="700">MW / T / Cond</text>
              <text x="545" y="250" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace">{snap.mwInGcm3.toFixed(2)}/{snap.mwOutGcm3.toFixed(2)}</text>
              <text x="545" y="264" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">{snap.tempOutC.toFixed(1)}°C · {snap.condOutMsCm.toFixed(0)}mS</text>
            </g>

            {/* === 12. 4x H2S ELECTRO-DIFFUSION SENSORS === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('h2s-sensors')}>
              <circle cx="190" cy="330" r="9" fill={h2sColor} opacity="0.95" stroke={strokeFor('h2s-sensors', '#ffffff')} strokeWidth={swFor('h2s-sensors')} />
              <text x="190" y="333" textAnchor="middle" fill="#0f172a" fontSize="7" fontWeight="800">H1</text>
              <circle cx="365" cy="316" r="9" fill={h2sColor} opacity="0.95" stroke={strokeFor('h2s-sensors', '#ffffff')} strokeWidth={swFor('h2s-sensors')} />
              <text x="365" y="319" textAnchor="middle" fill="#0f172a" fontSize="7" fontWeight="800">H2</text>
              <circle cx="256" cy="419" r="9" fill={h2sColor} opacity="0.95" stroke={strokeFor('h2s-sensors', '#ffffff')} strokeWidth={swFor('h2s-sensors')} />
              <text x="256" y="422" textAnchor="middle" fill="#0f172a" fontSize="7" fontWeight="800">H3</text>
              <circle cx="487" cy="314" r="9" fill={h2sColor} opacity="0.95" stroke={strokeFor('h2s-sensors', '#ffffff')} strokeWidth={swFor('h2s-sensors')} />
              <text x="487" y="317" textAnchor="middle" fill="#0f172a" fontSize="7" fontWeight="800">H4</text>
              <text x="350" y="426" fill={h2sColor} fontSize="9.5" fontFamily="monospace" fontWeight="700">
                4× H₂S Sensors (0–1000 ppm): {snap.h2sPpm} ppm
              </text>
            </g>

            {/* === 13 & 14. INDUSTRIAL MUD LOGGING UNIT CABIN (DML-DATALOG REF.) === */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('daq-cabin')}>
              {/* Roof AC & Sat Antenna */}
              <rect x="656" y="148" width="46" height="12" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
              <line x1="854" y1="160" x2="854" y2="132" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="854" cy="130" r="3" fill="#38bdf8" filter="url(#att4-glow)" />
              {/* Skid & Steel Container Body */}
              <rect x="626" y="362" width="266" height="10" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <rect
                x="630"
                y="160"
                width="258"
                height="202"
                rx="8"
                fill="url(#att4-steel-v)"
                stroke={strokeFor('daq-cabin', '#06b6d4')}
                strokeWidth={swFor('daq-cabin')}
              />
              <rect x="640" y="170" width="238" height="24" rx="4" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.45" />
              <text x="759" y="186" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">
                MUD LOGGING UNIT CABIN
              </text>
              <text x="759" y="206" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">
                DAQ · Database · Backup · Monitors
              </text>

              {/* Live miniature screen inside cabin */}
              <rect x="646" y="216" width="114" height="62" rx="4" fill="#020617" stroke="#334155" />
              <text x="654" y="232" fill="#38bdf8" fontSize="8" fontFamily="monospace">TG: {snap.totalGasPct.toFixed(2)}%</text>
              <text x="654" y="245" fill="#10b981" fontSize="8" fontFamily="monospace">dc: {snap.dcExponent.toFixed(2)}</text>
              <text x="654" y="258" fill="#fbbf24" fontSize="8" fontFamily="monospace">ROP: {snap.ropMhr.toFixed(1)}</text>
              <text x="654" y="271" fill={h2sColor} fontSize="8" fontFamily="monospace">H₂S: {snap.h2sPpm} ppm</text>

              {/* H2S Alarm Tower */}
              <rect x="772" y="216" width="100" height="62" rx="4" fill="#020617" stroke={h2sColor} />
              <text x="822" y="232" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">H₂S STATUS</text>
              <text x="822" y="248" textAnchor="middle" fill={h2sColor} fontSize="8.5" fontWeight="700" fontFamily="monospace">
                {snap.h2sPpm > 25 ? 'DANGER' : snap.h2sPpm >= 15 ? 'TLV' : snap.h2sPpm > 0 ? 'REMINDER' : 'CLEAR'}
              </text>
              <text x="822" y="264" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">
                &lt;10 / 15 / &gt;25 ppm
              </text>
            </g>

            {/* Double-Suite Gas Chromatograph Inside Cabin */}
            <g className="cursor-pointer" onClick={() => setSelectedSensor('chromatograph')}>
              <rect
                x="646"
                y="290"
                width="226"
                height="58"
                rx="6"
                fill="#111827"
                stroke={strokeFor('chromatograph', '#a78bfa')}
                strokeWidth={swFor('chromatograph')}
              />
              <text x="759" y="308" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700">
                Chromatograph (Double Suite)
              </text>
              <text x="759" y="323" textAnchor="middle" fill="#c4b5fd" fontSize="8.5" fontFamily="monospace">
                C1:{snap.c1Pct.toFixed(2)} C2:{snap.c2Pct.toFixed(2)} C3:{snap.c3Pct.toFixed(2)}
              </text>
              <text x="759" y="337" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
                Cal: Pre-job · Every Trip · Every Tour Shift
              </text>
            </g>

            {/* Legend */}
            <text x="16" y="468" fill="#64748b" fontSize="9" fontFamily="monospace">
              BLUE LINE: Signal Cables · CYAN/RED LINE: Gas Sample Line · H1–H4: Electro-diffusion H₂S Sensors
            </text>
          </svg>
        </div>

        {/* Sensor Inspector Panel */}
        <div className="xl:col-span-4 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-mono-tech text-cyan-400">{sensorInfo.sourceRef}</div>
                <h4 className="text-sm font-bold text-white mt-0.5">{sensorInfo.name}</h4>
                <div className="text-xs text-slate-400">{sensorInfo.location}</div>
              </div>
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            </div>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
                <div className="text-[10.5px] text-slate-400">Measured Variable</div>
                <div className="font-semibold text-amber-300">{sensorInfo.measuredVar}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Purpose</div>
                <p className="text-slate-200 leading-relaxed">{sensorInfo.purpose}</p>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Calibration &amp; Maintenance</div>
                <p className="text-slate-300 leading-relaxed">{sensorInfo.maintenanceNote}</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-950/35 border border-amber-500/35 rounded-xl p-3 text-[11px] text-amber-100 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Source H₂S Note:</strong> {ATTACHMENT4_META.h2sSourceDisclaimer}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] font-semibold text-slate-300 mb-2">All 14 Wired Sensors</div>
            <div className="grid grid-cols-2 gap-1.5">
              {ATT4_SENSORS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSensor(s.id)}
                  className={`px-2 py-1.5 rounded text-left text-[10.5px] border truncate cursor-pointer ${
                    selectedSensor === s.id
                      ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {s.name.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
