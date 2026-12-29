import { useState } from 'react';
import { M12_MONITORING_CHANNELS } from '../../data/bucs151hModule12Data';
import type { M12MonitoringChannel } from '../../types/module12';
import { M12TagBadge } from './M12TagBadge';

function ConceptStrip({ kind }: { kind: M12MonitoringChannel['waveformKind'] }) {
  if (kind === 'dual-line') {
    return (
      <svg viewBox="0 0 180 40" className="w-full h-10 bg-slate-900 rounded border border-slate-800">
        <line x1="8" y1="15" x2="172" y2="15" stroke="#06b6d4" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1="8" y1="26" x2="172" y2="26" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="6 3" />
        <text x="12" y="12" fill="#67e8f9" fontSize="7" fontFamily="ui-monospace">CONCEPT BASELINE</text>
      </svg>
    );
  }
  if (kind === 'bar') {
    return (
      <svg viewBox="0 0 180 40" className="w-full h-10 bg-slate-900 rounded border border-slate-800">
        {[18, 22, 20, 21, 22, 20, 21, 19, 22, 21].map((h, i) => (
          <rect key={i} x={10 + i * 16} y={36 - h} width="10" height={h} rx="1" fill="#38bdf8" fillOpacity="0.45" />
        ))}
        <text x="12" y="11" fill="#7dd3fc" fontSize="7" fontFamily="ui-monospace">NO LIVE STREAM</text>
      </svg>
    );
  }
  if (kind === 'spike') {
    return (
      <svg viewBox="0 0 180 40" className="w-full h-10 bg-slate-900 rounded border border-slate-800">
        <path
          d="M8 31 L56 31 L66 13 L74 31 L118 31 L126 19 L136 31 L172 31"
          fill="none"
          stroke="#10b981"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
        <text x="12" y="11" fill="#6ee7b7" fontSize="7" fontFamily="ui-monospace">ILLUSTRATIVE SHAPE</text>
      </svg>
    );
  }
  if (kind === 'step') {
    return (
      <svg viewBox="0 0 180 40" className="w-full h-10 bg-slate-900 rounded border border-slate-800">
        <path d="M8 28 L52 28 L52 20 L108 20 L108 16 L172 16" fill="none" stroke="#818cf8" strokeWidth="1.8" strokeDasharray="4 2" />
        <text x="12" y="11" fill="#a5b4fc" fontSize="7" fontFamily="ui-monospace">QUALITATIVE GUIDE</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 40" className="w-full h-10 bg-slate-900 rounded border border-slate-800">
      <path d="M8 24 Q30 16 52 24 T96 24 T140 24 T172 22" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" />
      <text x="12" y="11" fill="#fcd34d" fontSize="7" fontFamily="ui-monospace">NO LIVE SENSOR</text>
    </svg>
  );
}

const GROUPS = ['All', 'Mud Properties', 'Flow & Volume', 'Gas Monitoring', 'Drilling & Formation'] as const;

export function MudLoggingMonitorPanel() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');

  const items =
    group === 'All'
      ? M12_MONITORING_CHANNELS
      : M12_MONITORING_CHANNELS.filter((c) => c.group === group);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Mud Logging Surface Monitoring Channels</span>
            <M12TagBadge category="NO LIVE DATA CONNECTED" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Educational catalog of surface channels tracked by mud logging units. All strips show conceptual shapes only — no live measurements, historical records, or well-control advice are generated.
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                group === g
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((ch) => (
          <div key={ch.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-white">{ch.name}</div>
                <div className="text-[10px] text-slate-500">{ch.group}</div>
              </div>
              <span
                className={`text-[9.5px] font-mono-tech font-semibold whitespace-nowrap ${
                  ch.stateLabel === 'Source Requirement'
                    ? 'text-cyan-300'
                    : ch.stateLabel === 'Educational Illustration'
                      ? 'text-emerald-300'
                      : 'text-slate-400'
                }`}
              >
                {ch.stateLabel}
              </span>
            </div>

            <ConceptStrip kind={ch.waveformKind} />

            <div className="text-[11px] text-slate-300 leading-relaxed">{ch.meaning}</div>
            <div className="text-[10.5px] text-slate-400 border-t border-slate-800/80 pt-1.5 leading-relaxed">
              <strong className="text-slate-300">Purpose:</strong> {ch.whyMonitored}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
