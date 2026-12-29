import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  ATT6_FISHING_TOOLS,
  ATT6_H2S_SAFETY_ITEMS,
  ATT6_RIG_EQUIPMENT,
  ATT6_TOTAL_H2S_UNITS,
  ATTACHMENT6_META,
  runAttachment6Validation,
} from '../../data/bucs151hAttachment6Data';
import type { Att6ChecklistState, Att6TabId } from '../../types/attachment6';
import type { ReviewRecord } from '../../types/module01';
import { RigEquipment2D } from './RigEquipment2D';

const STORAGE_KEY = 'bucs151h_attachment6_equipment_v1';

function loadState(): Att6ChecklistState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { fishingReadyNos: [], h2sReadyCounts: {}, notes: '' };
    const parsed = JSON.parse(raw) as Partial<Att6ChecklistState>;
    return {
      fishingReadyNos: Array.isArray(parsed.fishingReadyNos) ? parsed.fishingReadyNos : [],
      h2sReadyCounts: parsed.h2sReadyCounts && typeof parsed.h2sReadyCounts === 'object' ? parsed.h2sReadyCounts : {},
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
    };
  } catch {
    return { fishingReadyNos: [], h2sReadyCounts: {}, notes: '' };
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface Attachment6ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToAttachment5: () => void;
  onGoToAttachment7: () => void;
  initialFishingCategory?: string;
}

const TABS: { id: Att6TabId; label: string }[] = [
  { id: 'rig', label: 'Rig Equipment 2D (p. 175)' },
  { id: 'fishing', label: 'Fishing Tools (43 · pp. 176–177)' },
  { id: 'h2s', label: 'H2S & Safety (13 · p. 177)' },
  { id: 'report', label: 'Validation & Export' },
];

export const Attachment6View: React.FC<Attachment6ViewProps> = ({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToAttachment5,
  onGoToAttachment7,
  initialFishingCategory,
}) => {
  const [activeTab, setActiveTab] = useState<Att6TabId>(initialFishingCategory ? 'fishing' : 'rig');
  const [state, setState] = useState<Att6ChecklistState>(() => loadState());
  const [hookloadMt, setHookloadMt] = useState(195);
  const [torqueKnm, setTorqueKnm] = useState(38);
  const [activePitM3, setActivePitM3] = useState(360);
  const [pumpsOnline, setPumpsOnline] = useState(2);

  const [holeFilter, setHoleFilter] = useState<string>('ALL');
  const [catFilter, setCatFilter] = useState<string>(initialFishingCategory || 'ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Safe fallback
    }
  }, [state]);

  const checks = useMemo(() => runAttachment6Validation(), []);
  const passedCount = checks.filter((c) => c.passed).length;

  const categories = useMemo(() => Array.from(new Set(ATT6_FISHING_TOOLS.map((t) => t.category))), []);

  const filteredFishing = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ATT6_FISHING_TOOLS.filter((t) => {
      if (holeFilter !== 'ALL' && !t.compatibleHoles.includes(holeFilter)) return false;
      if (catFilter !== 'ALL' && t.category !== catFilter) return false;
      if (q && !`${t.name} ${t.type} ${t.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [holeFilter, catFilter, search]);

  const totalH2sReady = useMemo(
    () => ATT6_H2S_SAFETY_ITEMS.reduce((sum, item) => sum + Math.min(item.quantity, state.h2sReadyCounts[item.no] ?? 0), 0),
    [state.h2sReadyCounts]
  );

  const toggleFishingReady = (no: number) => {
    setState((prev) => ({
      ...prev,
      fishingReadyNos: prev.fishingReadyNos.includes(no)
        ? prev.fishingReadyNos.filter((x) => x !== no)
        : [...prev.fishingReadyNos, no],
    }));
  };

  const setH2sReady = (no: number, val: number, max: number) => {
    const clamped = Math.max(0, Math.min(max, Number.isFinite(val) ? val : 0));
    setState((prev) => ({
      ...prev,
      h2sReadyCounts: { ...prev.h2sReadyCounts, [no]: clamped },
    }));
  };

  const handleExportMd = () => {
    const md = [
      `# ${ATTACHMENT6_META.title}`,
      `- **Well:** ${ATTACHMENT6_META.wellName} (${ATTACHMENT6_META.field})`,
      `- **Rig:** ${ATTACHMENT6_META.rig}`,
      `- **Source:** ${ATTACHMENT6_META.sourceDocument}`,
      ``,
      `> ${ATTACHMENT6_META.safetyDisclaimer}`,
      ``,
      `## Rig Main Equipment (p. 175)`,
      ...ATT6_RIG_EQUIPMENT.map((r) => `- **${r.label}:** ${r.value}`),
      ``,
      `## Fishing Tools Readiness (${state.fishingReadyNos.length} / ${ATT6_FISHING_TOOLS.length})`,
      ...ATT6_FISHING_TOOLS.map((t) => `- [${state.fishingReadyNos.includes(t.no) ? 'READY' : 'PENDING'}] #${t.no} ${t.name} — ${t.type} (${t.sourcePageRef})`),
      ``,
      `## H2S & Protective Equipment Readiness (${totalH2sReady} / ${ATT6_TOTAL_H2S_UNITS} units)`,
      ...ATT6_H2S_SAFETY_ITEMS.map((h) => `- #${h.no} ${h.name} (${h.type}): ${state.h2sReadyCounts[h.no] ?? 0} / ${h.quantity} ready`),
    ].join('\n');
    downloadFile('BUCS-151H_Attachment_VI_Equipment_Report.md', md, 'text/markdown');
  };

  return (
    <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 space-y-4">
      {/* Header Disclaimer */}
      <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl px-4 py-3 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0 text-[11.5px] text-amber-100 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>{ATTACHMENT6_META.title}:</strong> {ATTACHMENT6_META.safetyDisclaimer}
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportMd}
          className="px-3 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 hover:bg-cyan-600/30 text-[11px] font-semibold text-cyan-200 flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Report .md</span>
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'rig' && (
        <div className="space-y-4">
          {/* Interactive Simulation Sliders */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[10.5px] text-slate-400 font-mono-tech">Hookload: {hookloadMt} MT / 450 MT</span>
              <input type="range" min={20} max={490} value={hookloadMt} onChange={(e) => setHookloadMt(Number(e.target.value))} className="w-full accent-cyan-400 cursor-pointer" />
            </label>
            <label className="space-y-1">
              <span className="text-[10.5px] text-slate-400 font-mono-tech">TDS Torque: {torqueKnm} kN·m (56 / 90)</span>
              <input type="range" min={0} max={98} value={torqueKnm} onChange={(e) => setTorqueKnm(Number(e.target.value))} className="w-full accent-amber-400 cursor-pointer" />
            </label>
            <label className="space-y-1">
              <span className="text-[10.5px] text-slate-400 font-mono-tech">Active Pit Vol: {activePitM3} / 480 m³</span>
              <input type="range" min={40} max={480} value={activePitM3} onChange={(e) => setActivePitM3(Number(e.target.value))} className="w-full accent-emerald-400 cursor-pointer" />
            </label>
            <div className="space-y-1">
              <span className="text-[10.5px] text-slate-400 font-mono-tech">F-1600HL Pumps Online: {pumpsOnline} / 3</span>
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((n) => (
                  <button key={n} type="button" onClick={() => setPumpsOnline(n)} className={`flex-1 py-1 rounded border text-[11px] font-bold cursor-pointer ${pumpsOnline === n ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <RigEquipment2D
            hookloadMt={hookloadMt}
            torqueKnm={torqueKnm}
            activePitM3={activePitM3}
            pumpsOnline={pumpsOnline}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      {activeTab === 'fishing' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search 43 fishing items..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs w-52"
                />
              </div>
              <select value={holeFilter} onChange={(e) => setHoleFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs">
                <option value="ALL">All Hole Sizes</option>
                {['16"', '12-1/4"', '8-1/2"', '6"'].map((h) => (
                  <option key={h} value={h}>{h} Hole</option>
                ))}
              </select>
              <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs">
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="text-[11px] font-mono-tech text-emerald-300">
              <Wrench className="w-3.5 h-3.5 inline mr-1" />
              Ready: {state.fishingReadyNos.length} / {ATT6_FISHING_TOOLS.length}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-950 text-slate-400 font-mono-tech text-[10.5px]">
                <tr>
                  <th className="px-3 py-2.5">Ready</th>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Equipment Name</th>
                  <th className="px-3 py-2.5">Source Type / Specification</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">BUCS-151H Holes</th>
                  <th className="px-3 py-2.5">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredFishing.map((t) => {
                  const ready = state.fishingReadyNos.includes(t.no);
                  return (
                    <tr key={t.no} className={ready ? 'bg-emerald-950/15' : 'hover:bg-slate-800/40'}>
                      <td className="px-3 py-2">
                        <input type="checkbox" checked={ready} onChange={() => toggleFishingReady(t.no)} className="accent-emerald-400 cursor-pointer" />
                      </td>
                      <td className="px-3 py-2 font-mono-tech text-slate-400">{t.no}</td>
                      <td className="px-3 py-2 font-semibold text-white">{t.name}</td>
                      <td className="px-3 py-2 font-mono-tech text-cyan-200">{t.type}</td>
                      <td className="px-3 py-2 text-slate-300">{t.category}</td>
                      <td className="px-3 py-2 font-mono-tech text-amber-200">{t.compatibleHoles.join(', ')}</td>
                      <td className="px-3 py-2 font-mono-tech text-slate-500">{t.sourcePageRef}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'h2s' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {(['Rig Floor', 'Mud Pits / Shakers', 'Living / Escape', 'Site-Wide'] as const).map((zone) => {
              const items = ATT6_H2S_SAFETY_ITEMS.filter((i) => i.zone === zone);
              const qty = items.reduce((s, i) => s + i.quantity, 0);
              const rdy = items.reduce((s, i) => s + Math.min(i.quantity, state.h2sReadyCounts[i.no] ?? 0), 0);
              return (
                <div key={zone} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1">
                  <div className="text-[10.5px] text-slate-400 font-semibold">{zone}</div>
                  <div className="text-lg font-bold font-mono-tech text-white">{rdy} <span className="text-xs text-slate-400">/ {qty} units</span></div>
                  <div className="text-[10px] text-cyan-300">{items.length} equipment types</div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                H2S Detection System &amp; Protective Equipment (p. 177)
              </span>
              <span className="font-mono-tech text-emerald-300">Total Verified Ready: {totalH2sReady} / {ATT6_TOTAL_H2S_UNITS}</span>
            </div>
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-950 text-slate-400 font-mono-tech text-[10.5px]">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Equipment Name</th>
                  <th className="px-3 py-2">Source Model / Type</th>
                  <th className="px-3 py-2">Zone</th>
                  <th className="px-3 py-2">Source Qty</th>
                  <th className="px-3 py-2">User Ready Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {ATT6_H2S_SAFETY_ITEMS.map((item) => {
                  const rdy = state.h2sReadyCounts[item.no] ?? 0;
                  return (
                    <tr key={item.no} className={rdy >= item.quantity ? 'bg-emerald-950/15' : 'hover:bg-slate-800/40'}>
                      <td className="px-3 py-2 font-mono-tech text-slate-400">{item.no}</td>
                      <td className="px-3 py-2 font-semibold text-white">{item.name}</td>
                      <td className="px-3 py-2 font-mono-tech text-cyan-200">{item.type}</td>
                      <td className="px-3 py-2 text-slate-300">{item.zone}</td>
                      <td className="px-3 py-2 font-mono-tech text-amber-300 font-bold">{item.quantity}</td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          max={item.quantity}
                          value={rdy}
                          onChange={(e) => setH2sReady(item.no, Number(e.target.value), item.quantity)}
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'report' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Attachment VI Source Validation Matrix
              </h4>
              <span className="text-xs font-mono-tech text-emerald-300 font-bold">{passedCount} / {checks.length} PASS</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {checks.map((c) => (
                <div key={c.id} className={`p-2.5 rounded-lg border text-[11px] ${c.passed ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100' : 'bg-rose-950/35 border-rose-500/45 text-rose-100'}`}>
                  <div className="font-semibold">{c.label}</div>
                  <div className="text-[10px] text-slate-300 mt-0.5">{c.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-400" />
              Readiness Notes (saved locally)
            </div>
            <textarea
              rows={3}
              value={state.notes}
              onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Record pre-spud equipment verification notes or inspection reminders..."
              className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
            />
            <div className="flex gap-2">
              <button type="button" onClick={handleExportMd} className="px-3 py-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/45 text-xs font-semibold text-cyan-200 cursor-pointer">
                Download Markdown Report
              </button>
              <button type="button" onClick={() => downloadFile('BUCS-151H_Att6_Data.json', JSON.stringify({ meta: ATTACHMENT6_META, state, rig: ATT6_RIG_EQUIPMENT, fishing: ATT6_FISHING_TOOLS, h2s: ATT6_H2S_SAFETY_ITEMS }, null, 2), 'application/json')} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer">
                Download JSON Dataset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onGoToAttachment5} className="px-3.5 py-2 rounded-lg border border-cyan-500/50 bg-cyan-600/15 hover:bg-cyan-600/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
          <span>Back: Att. V (Wireline)</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkReviewed}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              review.reviewed ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{review.reviewed ? 'ATT. VI REVIEWED' : 'MARK ATT. VI REVIEWED'}</span>
          </button>
          {review.reviewed && (
            <button type="button" onClick={onClearReview} className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer">
              Clear
            </button>
          )}
        </div>

        <button type="button" onClick={onGoToAttachment7} className="px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <span>Next: Att. VII (Complexes)</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>
    </main>
  );
};
