import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  Droplets,
  FileText,
  Filter,
  FlaskConical,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  ATT2_PROFILES,
  ATT2_PROP_ORDER,
  ATT2_SECTION_GROUPS,
  ATT2_SOURCE_AUDIT_FLAGS,
  ATTACHMENT2_META,
} from '../../data/bucs151hAttachment2Data';
import { runAttachment2Validation } from '../../data/bucs151hAttachment2Validation';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type {
  Att2Mode,
  Att2ProfileId,
  Att2PropKey,
  Att2SectionGroupId,
  Att2TabId,
} from '../../types/attachment2';
import type { ReviewRecord } from '../../types/module01';
import { MudCirculationSystem2D } from './MudCirculationSystem2D';
import { SolidsControlSim2D } from './SolidsControlSim2D';
import { MudCalculationsLab, MudPropertyLab } from './FluidPropertyAndCalcLab';
import {
  Attachment2FinalReport,
  FormationFluidScenarios,
} from './FormationInteractionAndReport';

const STORAGE_KEY = 'bucs151h_attachment2_fluid_v1';

interface PersistedAtt2State {
  mode: Att2Mode;
  activeGroupId: Att2SectionGroupId;
  activeProfileId: Att2ProfileId;
  inputsByProfile: Record<Att2ProfileId, Record<Att2PropKey, string>>;
}

function buildDefaultInputs(): Record<Att2ProfileId, Record<Att2PropKey, string>> {
  return {
    '26-0-121': { ...ATT2_PROFILES['26-0-121'].defaultSimulatedInputs },
    '16-121-1250': { ...ATT2_PROFILES['16-121-1250'].defaultSimulatedInputs },
    '16-1250-2178': { ...ATT2_PROFILES['16-1250-2178'].defaultSimulatedInputs },
    '1225-2178-2826': { ...ATT2_PROFILES['1225-2178-2826'].defaultSimulatedInputs },
    '850-2826-4203': { ...ATT2_PROFILES['850-2826-4203'].defaultSimulatedInputs },
    '6-4203-4563': { ...ATT2_PROFILES['6-4203-4563'].defaultSimulatedInputs },
  };
}

function loadState(): PersistedAtt2State {
  const defaults: PersistedAtt2State = {
    mode: 'comparison',
    activeGroupId: 'sec-6',
    activeProfileId: '6-4203-4563',
    inputsByProfile: buildDefaultInputs(),
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedAtt2State>;
    const mergedInputs = buildDefaultInputs();
    if (parsed.inputsByProfile) {
      (Object.keys(mergedInputs) as Att2ProfileId[]).forEach((pid) => {
        if (parsed.inputsByProfile?.[pid]) {
          mergedInputs[pid] = { ...mergedInputs[pid], ...parsed.inputsByProfile[pid] };
        }
      });
    }
    return {
      mode: parsed.mode === 'original' || parsed.mode === 'simulation' || parsed.mode === 'comparison' ? parsed.mode : defaults.mode,
      activeGroupId: parsed.activeGroupId && ATT2_SECTION_GROUPS.some((g) => g.id === parsed.activeGroupId) ? parsed.activeGroupId : defaults.activeGroupId,
      activeProfileId: parsed.activeProfileId && parsed.activeProfileId in ATT2_PROFILES ? parsed.activeProfileId : defaults.activeProfileId,
      inputsByProfile: mergedInputs,
    };
  } catch {
    return defaults;
  }
}

interface Attachment2ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule18: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const TABS: { id: Att2TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview & Specs', icon: Layers },
  { id: 'circulation', label: '2D Circulation', icon: Activity },
  { id: 'properties', label: 'Property Lab', icon: FlaskConical },
  { id: 'solids', label: 'Solids Control', icon: Filter },
  { id: 'calculations', label: 'Calcs & Formations', icon: Calculator },
  { id: 'report', label: 'Final Report', icon: FileText },
];

export const Attachment2View: React.FC<Attachment2ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule18,
  mobileNavOpen,
  onCloseMobileNav,
}) => {
  const { params } = useWellLifecycle();
  const [state, setState] = useState<PersistedAtt2State>(() => loadState());
  const [activeTab, setActiveTab] = useState<Att2TabId>('overview');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Safe fallback
    }
  }, [state]);

  const validationChecks = useMemo(() => runAttachment2Validation(), []);
  const passedChecks = validationChecks.filter((c) => c.passed).length;

  const activeGroup =
    ATT2_SECTION_GROUPS.find((g) => g.id === state.activeGroupId) ?? ATT2_SECTION_GROUPS[4];
  const profile = ATT2_PROFILES[state.activeProfileId];
  const currentInputs = state.inputsByProfile[state.activeProfileId];

  const effectiveMw =
    state.mode === 'original'
      ? ((profile.specs.mw.min ?? 1.2) + (profile.specs.mw.max ?? 1.2)) / 2
      : Number(currentInputs.mw) || ((profile.specs.mw.min ?? 1.2) + (profile.specs.mw.max ?? 1.2)) / 2;
  const effectiveYp = Number(currentInputs.yp) || 10;
  const effectivePv = Number(currentInputs.pv) || 16;

  const selectGroup = (groupId: Att2SectionGroupId) => {
    const grp = ATT2_SECTION_GROUPS.find((g) => g.id === groupId);
    if (!grp) return;
    setState((prev) => ({
      ...prev,
      activeGroupId: groupId,
      activeProfileId: grp.defaultProfileId,
    }));
  };

  const selectProfile = (pid: Att2ProfileId) => {
    setState((prev) => ({ ...prev, activeProfileId: pid }));
  };

  const setMode = (mode: Att2Mode) => {
    setState((prev) => ({ ...prev, mode }));
  };

  const handleChangeInput = (key: Att2PropKey, val: string) => {
    setState((prev) => ({
      ...prev,
      inputsByProfile: {
        ...prev.inputsByProfile,
        [prev.activeProfileId]: {
          ...prev.inputsByProfile[prev.activeProfileId],
          [key]: val,
        },
      },
    }));
  };

  const handleResetInputs = () => {
    setState((prev) => ({
      ...prev,
      inputsByProfile: {
        ...prev.inputsByProfile,
        [prev.activeProfileId]: { ...ATT2_PROFILES[prev.activeProfileId].defaultSimulatedInputs },
      },
    }));
  };

  const handleTabSelect = (id: Att2TabId) => {
    setActiveTab(id);
    onCloseMobileNav();
  };

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
      {/* Left Navigation Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 pt-20' : 'hidden lg:flex'
        } lg:sticky lg:top-[104px] lg:h-[calc(100vh-104px)] w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between p-3 overflow-y-auto`}
      >
        <div className="space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
            Attachment II Workspace
          </div>
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabSelect(t.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2 px-1 text-[10.5px]">
          <div className="font-semibold text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Data Integrity</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Validation Checks:</span>
            <span className="font-mono-tech text-emerald-300">
              {passedChecks}/{validationChecks.length}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Shared Well TD:</span>
            <span className="font-mono-tech text-white">{params.tdMdM.toFixed(2)} m</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Part 18 MW Sync:</span>
            <span className="font-mono-tech text-amber-300">{params.activeMudWeightGcm3.toFixed(2)} g/cm³</span>
          </div>
          <div className="pt-2 text-slate-500 leading-relaxed">
            Zero chemical recipes, dosing rates, or field telemetry.
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* Title & Persistent 3-Mode Switcher */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
                <h2 className="text-base font-extrabold text-white tracking-tight">
                  {ATTACHMENT2_META.title}
                </h2>
              </div>
              <p className="text-xs text-slate-400">{ATTACHMENT2_META.subtitle}</p>
            </div>

            {/* 3 Separate Simulation Modes */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {(
                [
                  { id: 'original', label: 'Original Program' },
                  { id: 'simulation', label: 'Learning Simulation' },
                  { id: 'comparison', label: 'Comparison' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    state.mode === m.id
                      ? 'bg-cyan-600/25 text-cyan-200 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Well Section Selector + Split 16" Sub-Selector */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {ATT2_SECTION_GROUPS.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => selectGroup(grp.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                    state.activeGroupId === grp.id
                      ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {grp.label} <span className="text-[10.5px] opacity-75">({grp.depthLabel})</span>
                </button>
              ))}
            </div>

            {activeGroup.profileIds.length > 1 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 whitespace-nowrap">16&quot; Depth Range:</span>
                {activeGroup.profileIds.map((pid) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => selectProfile(pid)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer whitespace-nowrap ${
                      state.activeProfileId === pid
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pid === '16-121-1250' ? '121–1250 m' : '1250–2178.7 m'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Active Tab View */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Educational Safety Boundary */}
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-950/35 border border-amber-500/35 text-xs text-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{ATTACHMENT2_META.educationalBoundary}</p>
            </div>

            {/* Key Section KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="text-[10.5px] text-slate-400">Fluid System</div>
                <div className="text-xs font-bold text-cyan-300 mt-1 leading-snug">
                  {profile.fluidSystem}
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="text-[10.5px] text-slate-400">Source MW Range</div>
                <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                  {profile.specs.mw.rawSourceLabel}
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="text-[10.5px] text-slate-400">Marsh Funnel Visc.</div>
                <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                  {profile.specs.marshVisc.rawSourceLabel}
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="text-[10.5px] text-slate-400">Est. Final Volume (Sec. 2.1)</div>
                <div className="text-base font-bold font-mono-tech text-white mt-0.5">
                  {profile.volumeEstimate.finalVolumeM3.toFixed(2)} m³
                </div>
              </div>
            </div>

            {/* Section Specs Summary & Challenges */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-white">
                    Original Attachment II Property Table — {profile.shortLabel}
                  </h3>
                  <span className="text-[10px] font-mono-tech text-slate-400">{profile.sourcePageRef}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-[11px] text-slate-400">
                      <tr>
                        <th className="py-1.5 pr-3">Property</th>
                        <th className="py-1.5 pr-3">Source Spec</th>
                        <th className="py-1.5">Unit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {ATT2_PROP_ORDER.map((meta) => (
                        <tr key={meta.key}>
                          <td className="py-1.5 pr-3 text-slate-200">{meta.label}</td>
                          <td className="py-1.5 pr-3 font-mono-tech text-cyan-200">
                            {profile.specs[meta.key].rawSourceLabel}
                          </td>
                          <td className="py-1.5 font-mono-tech text-slate-400">{meta.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="xl:col-span-5 space-y-3">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                  <div className="font-bold text-white">Section Challenges &amp; Study Topics</div>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside leading-relaxed">
                    {profile.challenges.map((ch) => (
                      <li key={ch}>{ch}</li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Recognized Product Names (Identification Only — No Dosing)
                    </div>
                    <div className="text-[11px] text-cyan-200 font-mono-tech">
                      {profile.recognizedProductNames.join(' · ')}
                    </div>
                  </div>
                </div>

                {/* Sec. 2.1 Estimated Volume Summary */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                  <div className="font-bold text-white">
                    Estimated Fluid Volume (Attachment II Sec. 2.1)
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono-tech text-[11px]">
                    <span className="text-slate-400">Bit Size (printed):</span>
                    <span className="text-white text-right">{profile.volumeEstimate.bitSizeMm.toFixed(2)} mm</span>
                    <span className="text-slate-400">Interval TD (printed):</span>
                    <span className="text-white text-right">{profile.volumeEstimate.intervalTdM.toFixed(2)} m</span>
                    <span className="text-slate-400">Surface Volume:</span>
                    <span className="text-white text-right">{profile.volumeEstimate.surfaceVolumeM3.toFixed(2)} m³</span>
                    <span className="text-slate-400">Last Casing Vol:</span>
                    <span className="text-white text-right">{profile.volumeEstimate.lastCasingVolumeM3.toFixed(2)} m³</span>
                    <span className="text-slate-400">Open Hole Vol:</span>
                    <span className="text-white text-right">{profile.volumeEstimate.openHoleVolumeM3.toFixed(2)} m³</span>
                    <span className="text-slate-400">Est. Consume:</span>
                    <span className="text-white text-right">{profile.volumeEstimate.estimatedConsumeM3.toFixed(2)} m³</span>
                  </div>
                  {profile.volumeEstimate.anomalyNote && (
                    <div className="text-[10.5px] text-amber-300 bg-amber-950/40 border border-amber-500/35 rounded p-2">
                      {profile.volumeEstimate.anomalyNote}
                    </div>
                  )}
                </div>

                {/* Source Flags */}
                {profile.sourceFlags.length > 0 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5 text-xs">
                    <div className="font-bold text-amber-300">Section Source Audit Notes</div>
                    <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside leading-relaxed">
                      {profile.sourceFlags.map((fl) => (
                        <li key={fl}>{fl}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Automated Validation & Audit Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-white">
                  Automated Source Integrity &amp; Safety Matrix ({passedChecks}/{validationChecks.length} Passed)
                </h3>
                <span className="text-[10.5px] font-mono-tech text-slate-400">
                  {ATT2_SOURCE_AUDIT_FLAGS.length} documented PDF discrepancies/omissions
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">
                {validationChecks.map((ck) => (
                  <div
                    key={ck.id}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] ${
                      ck.passed
                        ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100'
                        : 'bg-rose-950/35 border-rose-500/45 text-rose-100'
                    }`}
                  >
                    <div className="font-semibold">{ck.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{ck.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'circulation' && (
          <MudCirculationSystem2D
            profile={profile}
            mode={state.mode}
            effectiveMw={effectiveMw}
            effectiveYp={effectiveYp}
            effectivePv={effectivePv}
            reducedMotion={reducedMotion}
          />
        )}

        {activeTab === 'properties' && (
          <MudPropertyLab
            profile={profile}
            mode={state.mode}
            inputs={currentInputs}
            onChangeInput={handleChangeInput}
            onResetInputs={handleResetInputs}
          />
        )}

        {activeTab === 'solids' && (
          <SolidsControlSim2D profile={profile} reducedMotion={reducedMotion} />
        )}

        {activeTab === 'calculations' && (
          <div className="space-y-6">
            <MudCalculationsLab profile={profile} inputs={currentInputs} />
            <FormationFluidScenarios profile={profile} reducedMotion={reducedMotion} />
          </div>
        )}

        {activeTab === 'report' && (
          <Attachment2FinalReport
            profile={profile}
            inputs={currentInputs}
            validationChecks={validationChecks}
          />
        )}

        {/* Footer Navigation & Review Control */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule18}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Part 18 (First Oil)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={review.reviewed ? onClearReview : onMarkReviewed}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                review.reviewed
                  ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{review.reviewed ? 'ATT. II REVIEWED (CLEAR)' : 'MARK ATT. II REVIEWED'}</span>
            </button>
          </div>

          <div className="text-[11px] font-mono-tech text-slate-400 whitespace-nowrap">
            Attachment II Complete · BUCS-151H
          </div>
        </footer>
      </main>
    </div>
  );
};
