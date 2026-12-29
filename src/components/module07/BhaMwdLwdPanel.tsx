import { RadioTower } from 'lucide-react';
import {
  BHA_CONFIGURATIONS,
  MWD_LWD_CONFIG_IDS,
} from '../../data/bucs151hModule07Data';
import type { BhaAnimState } from '../../types/module07';
import { BhaTagBadge } from './BhaTagBadge';

interface BhaMwdLwdPanelProps {
  anim: BhaAnimState;
  reducedMotion: boolean;
  onSelectConfig: (id: string) => void;
}

const TERMS = [
  {
    abbr: 'MWD Sub',
    title: 'Measurement-While-Drilling Sub',
    color: 'border-cyan-500/40 text-cyan-300',
    desc: 'Dedicated interface sub appearing in Configuration 8.5-C immediately below the 6-1/2" NMDC (MWD).',
  },
  {
    abbr: 'NMDC (MWD)',
    title: 'Non-Magnetic Drill Collar Housing MWD',
    color: 'border-sky-500/40 text-sky-300',
    desc: 'Low-magnetic collar providing shielding so directional MWD sensors are isolated from surrounding steel drill collars.',
  },
  {
    abbr: 'LWD (MWD, GR & Re)',
    title: 'Logging While Drilling (Gamma Ray & Resistivity)',
    color: 'border-purple-500/40 text-purple-300',
    desc: 'Integrated formation-evaluation collar carrying MWD directional, Gamma Ray (GR), and Resistivity (Re) tools in 8.5-D, 8.5-E, 6-B, and 6-C.',
  },
  {
    abbr: 'NMDP',
    title: 'Non-Magnetic Drill Pipe',
    color: 'border-blue-500/40 text-blue-300',
    desc: 'Non-magnetic spacing pipe positioned directly above MWD/LWD collars to extend magnetic separation from upper steel pipe.',
  },
];

export function BhaMwdLwdPanel({
  anim,
  reducedMotion,
  onSelectConfig,
}: BhaMwdLwdPanelProps) {
  const configs = BHA_CONFIGURATIONS.filter((c) => MWD_LWD_CONFIG_IDS.includes(c.id));
  const glow = reducedMotion ? 0.8 : 0.45 + Math.sin(anim.timeSec * 3.8) * 0.4;

  return (
    <div className="space-y-4">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <RadioTower className="w-4 h-4 text-purple-300" />
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            7.5 MWD and LWD Components — Placement &amp; Concepts
          </h2>
          <BhaTagBadge category="CONCEPTUAL VISUALIZATION" compact />
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Illustrates <strong className="text-white">where</strong> MWD, LWD, MWD-Sub, and NMDP tools appear in the planned BUCS-151H assemblies. This is strictly an educational component-placement view — <strong className="text-amber-300">no live telemetry, fake gamma-ray curves, fake resistivity logs, or invented sensor readings are generated.</strong>
        </p>
      </section>

      {/* Term Guide Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TERMS.map((t) => (
          <div
            key={t.abbr}
            className={`bg-slate-900 border ${t.color.split(' ')[0]} rounded-2xl p-3.5 space-y-1.5`}
          >
            <div className={`font-mono-tech text-xs font-extrabold ${t.color.split(' ')[1]}`}>
              {t.abbr}
            </div>
            <div className="text-xs font-bold text-white leading-snug">{t.title}</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{t.desc}</p>
          </div>
        ))}
      </div>

      {/* Horizontal Placement Comparison Across All 5 MWD/LWD Assemblies */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">
            Near-Bit Measurement Zone Placement (Bottom → Above NMDP)
          </h3>
          <BhaTagBadge category="SOURCE DATA" compact />
        </div>

        <div className="space-y-3">
          {configs.map((cfg) => {
            const nearBitSlice = cfg.sequence.slice(0, 6);
            return (
              <div
                key={cfg.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white">
                    {cfg.code} ({cfg.holeSizeDisplay}) — {cfg.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectConfig(cfg.id)}
                    className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10.5px] font-semibold text-cyan-200 cursor-pointer"
                  >
                    Open Full 2D Schematic
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {nearBitSlice.map((s, idx) => {
                    const isM =
                      s.kind === 'mwd_sub' ||
                      s.kind === 'mwd' ||
                      s.kind === 'lwd' ||
                      s.kind === 'nmdp';
                    return (
                      <div key={s.id} className="flex items-center gap-1.5">
                        <div
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono-tech ${
                            isM
                              ? 'bg-purple-500/20 border-purple-400 text-purple-100 font-bold'
                              : 'bg-slate-900 border-slate-700 text-slate-300'
                          }`}
                          style={isM ? { opacity: 0.78 + glow * 0.22 } : undefined}
                        >
                          <span className="text-[9px] text-slate-400 mr-1">#{idx + 1}</span>
                          {s.rawLabel}
                        </div>
                        {idx < nearBitSlice.length - 1 && (
                          <span className="text-slate-600 text-xs">→</span>
                        )}
                      </div>
                    );
                  })}
                  <span className="text-[10.5px] text-slate-500 ml-1">… toward surface</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
