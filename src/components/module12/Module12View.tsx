import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Droplets,
  Eye,
  FileCheck2,
  Layers,
  Radio,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  M12_LOGGING_TOOLS,
  M12_REFERENCE_PLATES,
  M12_SAMPLING_INTERVALS,
  M12_WIRELINE_ROWS,
  MODULE12_META,
} from '../../data/bucs151hModule12Data';
import { runModule12DataValidation } from '../../data/bucs151hModule12Validation';
import type { ReviewRecord } from '../../types/module01';
import type {
  M12GeoIntervalId,
  M12HoleFilterId,
  M12ReferencePlate,
  M12SectionId,
  M12ToolId,
} from '../../types/module12';
import { CuttingsCirculation2D } from './CuttingsCirculation2D';
import { DataAcquisitionSimulator2D } from './DataAcquisitionSimulator2D';
import { DataQualityPanel } from './DataQualityPanel';
import { FluorescenceLab2D } from './FluorescenceLab2D';
import { LoggingToolEncyclopedia } from './LoggingToolEncyclopedia';
import { M12TagBadge } from './M12TagBadge';
import { MudLoggingMonitorPanel } from './MudLoggingMonitorPanel';
import { MwdLwdComparison2D } from './MwdLwdComparison2D';
import { OpenCasedHoleLogging2D } from './OpenCasedHoleLogging2D';

interface Module12ViewProps {
  review: ReviewRecord;
  reducedMotion: boolean;
  onMarkReviewed: () => void;
  onClearReview: () => void;
  onGoToModule11: () => void;
  onGoToModule13: () => void;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
}

const NAV_ITEMS: Array<{
  id: M12SectionId;
  code: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', code: '12.1', label: 'Data Acquisition Overview', icon: Layers },
  { id: 'mud-logging', code: '12.2', label: 'Mud Logging Program', icon: Database },
  { id: 'cuttings', code: '12.3', label: 'Cuttings & Geological Analysis', icon: Droplets },
  { id: 'fluorescence', code: '12.4', label: 'Fluorescence Logging', icon: Sparkles },
  { id: 'monitoring', code: '12.5', label: 'Mud Logging Data Monitoring', icon: Activity },
  { id: 'wireline-program', code: '12.6', label: 'Wireline Logging Program', icon: Compass },
  { id: 'open-hole', code: '12.7', label: 'Open-Hole Logging', icon: Eye },
  { id: 'cased-hole', code: '12.8', label: 'Cased-Hole Logging', icon: ShieldCheck },
  { id: 'mwd-lwd', code: '12.9', label: 'LWD & MWD Acquisition', icon: Radio },
  { id: 'tools', code: '12.10', label: 'Logging Tool Encyclopedia', icon: Wrench },
  { id: 'simulator', code: '12.11', label: '2D Acquisition Simulator', icon: Activity },
  { id: 'data-quality', code: '12.12', label: 'Data Quality & Interpretation', icon: ShieldCheck },
  { id: 'source-notes', code: '12.13', label: 'Source Notes & Limitations', icon: FileCheck2 },
];

export function Module12View({
  review,
  reducedMotion,
  onMarkReviewed,
  onClearReview,
  onGoToModule11,
  onGoToModule13,
  mobileNavOpen,
  onCloseMobileNav,
}: Module12ViewProps) {
  const [section, setSection] = useState<M12SectionId>('overview');
  const [selectedIntervalId, setSelectedIntervalId] = useState<M12GeoIntervalId>('lower-fars-mb1');
  const [selectedToolId, setSelectedToolId] = useState<M12ToolId>('gr');
  const [holeFilter, setHoleFilter] = useState<M12HoleFilterId>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'OH' | 'CH'>('all');
  const [lightboxPlate, setLightboxPlate] = useState<M12ReferencePlate | null>(null);

  const checks = useMemo(() => runModule12DataValidation(), []);
  const passedCount = checks.filter((c) => c.passed).length;

  const filteredWirelineRows = M12_WIRELINE_ROWS.filter((r) => {
    const hOk = holeFilter === 'all' || r.holeSizeFilter === holeFilter;
    const tOk = typeFilter === 'all' || r.holeCategory === typeFilter;
    return hOk && tOk;
  });

  const selectNav = (id: M12SectionId) => {
    setSection(id);
    onCloseMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderTable12_1 = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Table 12-1 — Proposed Mud Logging Program</span>
            <M12TagBadge category="SOURCE REQUIREMENT" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{MODULE12_META.mudLoggingIntro}</p>
        </div>
        <span className="text-[11px] font-mono-tech text-cyan-300 bg-cyan-950/40 border border-cyan-500/35 px-2.5 py-1 rounded-lg">
          Start: {MODULE12_META.mudLoggingStartCriterion}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10.5px]">
              <th className="py-2 pr-3">Interval / Item</th>
              <th className="py-2 px-3">Hole Context</th>
              <th className="py-2 px-3">Sampling / Requirement</th>
              <th className="py-2 px-3">Preservation</th>
              <th className="py-2 pl-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            <tr>
              <td className="py-2.5 pr-3 font-bold text-white">Mud Logging</td>
              <td className="py-2.5 px-3 text-slate-400">Well depth start criterion</td>
              <td className="py-2.5 px-3 font-mono-tech text-cyan-300">&gt; TVD 200 m</td>
              <td className="py-2.5 px-3 text-slate-400">Continuous monitoring</td>
              <td className="py-2.5 pl-3 text-slate-500">—</td>
            </tr>
            {M12_SAMPLING_INTERVALS.map((iv) => (
              <tr
                key={iv.id}
                className={iv.id === selectedIntervalId ? 'bg-slate-800/50' : 'hover:bg-slate-950/60'}
              >
                <td className="py-2.5 pr-3 font-bold text-white">{iv.name}</td>
                <td className="py-2.5 px-3 text-slate-300">{iv.holeContext}</td>
                <td className="py-2.5 px-3 font-mono-tech font-semibold" style={{ color: iv.accentColor }}>
                  {iv.samplingFrequency}
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`font-mono-tech text-[10.5px] font-semibold ${
                      iv.preservationStatus === 'Preserved' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {iv.preservationStatus}
                  </span>
                </td>
                <td className="py-2.5 pl-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIntervalId(iv.id);
                      setSection('cuttings');
                    }}
                    className="text-[10.5px] font-semibold text-cyan-300 hover:text-cyan-200 underline cursor-pointer whitespace-nowrap"
                  >
                    Highlight
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Source Requirements: Weights, Fluoro-logging & Missan FOD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-bold text-amber-300">Sample Weight Requirements</div>
          <p className="text-slate-300 leading-relaxed">
            Unwashed cutting samples: <strong>{MODULE12_META.sampleWeights.unwashed}</strong>.
            <br />
            Washed cutting samples: <strong>{MODULE12_META.sampleWeights.washed}</strong>.
          </p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-bold text-emerald-300">{MODULE12_META.missanFodRequirement.label}</div>
          <ul className="text-slate-300 list-disc pl-4 space-y-0.5 leading-relaxed">
            {MODULE12_META.missanFodRequirement.sets.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="text-[10px] text-slate-500">{MODULE12_META.missanFodRequirement.sourceNoteSpelling}</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-bold text-violet-300">Fluoro-Logging Requirement</div>
          <p className="text-slate-300 leading-relaxed">
            {MODULE12_META.fluoroLoggingSummary.sourceRequirement}
          </p>
        </div>
      </div>
    </div>
  );

  const renderTable12_2 = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>Table 12-2 — Proposed Wireline Logging Program</span>
            <M12TagBadge category="PLANNED LOGGING REQUIREMENT" compact />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            All open-hole (OH) and cased-hole (CH) intervals remain strictly separate. Ambiguous source notation is flagged verbatim.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'OH', 'CH'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition ${
                typeFilter === t
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t === 'all' ? 'All OH/CH' : t === 'OH' ? 'Open-Hole Only' : 'Cased-Hole Only'}
            </button>
          ))}
          <select
            value={holeFilter}
            onChange={(e) => setHoleFilter(e.target.value as M12HoleFilterId)}
            aria-label="Filter Table 12-2 by hole size"
            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[10.5px] text-white"
          >
            <option value="all">All Sizes</option>
            <option value="16-in">Item 1 (16&quot; / 13-3/8&quot;)</option>
            <option value="12-1-4-in">Item 2 (12-1/4&quot; / 9-5/8&quot;)</option>
            <option value="8-1-2-in">Item 3 (8-1/2&quot; / 7&quot;)</option>
            <option value="6-in">Item 4 (6&quot; Horizontal)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-700 text-slate-300 font-mono-tech text-[10.5px]">
              <th className="py-2 pr-2">No.</th>
              <th className="py-2 px-3">Interval</th>
              <th className="py-2 px-3">Depth (m)</th>
              <th className="py-2 px-3">Logging Items &amp; Source Conditions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredWirelineRows.map((row) => (
              <tr key={row.id} className="align-top hover:bg-slate-950/60">
                <td className="py-3 pr-2 font-mono-tech font-bold text-slate-400">{row.itemNo}</td>
                <td className="py-3 px-3">
                  <div className="font-bold text-white whitespace-nowrap">{row.holeSizeLabel}</div>
                  <div
                    className={`text-[10px] font-mono-tech mt-0.5 ${
                      row.holeCategory === 'OH' ? 'text-sky-300' : 'text-teal-300'
                    }`}
                  >
                    {row.holeCategory === 'OH' ? 'OPEN HOLE' : 'CASED HOLE'}
                  </div>
                </td>
                <td className="py-3 px-3 font-mono-tech text-slate-200 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span>{row.sourceDepthNotation}</span>
                    {row.depthFlagNote && (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    )}
                  </div>
                  {row.depthFlagNote && (
                    <div className="text-[10px] text-rose-300 max-w-[200px] whitespace-normal mt-1 leading-snug">
                      REQUIRES VERIFICATION
                    </div>
                  )}
                </td>
                <td className="py-3 px-3 space-y-1.5 max-w-[540px]">
                  <div className="font-semibold text-white">{row.loggingItemsSummary}</div>
                  <ul className="text-[11px] text-slate-300 list-disc pl-4 space-y-0.5 leading-relaxed">
                    {row.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  {row.depthFlagNote && (
                    <div className="text-[10.5px] text-rose-300 bg-rose-950/30 border border-rose-500/40 rounded-lg px-2.5 py-1.5">
                      {row.depthFlagNote}
                    </div>
                  )}
                  {row.pclOptionNote && (
                    <div className="text-[10.5px] text-amber-300">{row.pclOptionNote}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-950 border border-amber-500/35 rounded-xl px-3.5 py-2.5 text-xs text-slate-300">
        <strong className="text-amber-300">Source Note (Table 12-2):</strong>{' '}
        {MODULE12_META.table12_2Note}
      </div>
    </div>
  );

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
            Module 12 Sections
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectNav(item.id)}
                className={`w-full px-3 py-2 rounded-lg text-left text-[11.5px] font-semibold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-tech text-[10px] text-slate-400 shrink-0">{item.code}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800 space-y-1.5 px-1 text-[10.5px]">
          <div className="font-semibold text-slate-300">Source Audit</div>
          <p className="font-mono-tech text-slate-400 break-all leading-relaxed">
            {MODULE12_META.sourceDocumentName}
          </p>
          <div className="flex items-center justify-between text-slate-400 pt-1">
            <span>Validation:</span>
            <span className={passedCount === checks.length ? 'text-emerald-400 font-mono-tech font-bold' : 'text-rose-400 font-mono-tech font-bold'}>
              {passedCount}/{checks.length} PASS
            </span>
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobileNav}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden cursor-pointer"
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 space-y-4">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Well / Profile</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">BUCS-151H</div>
            <div className="text-[10px] text-cyan-300">{MODULE12_META.wellProfile}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Mud Logging Start</div>
            <div className="text-sm font-bold font-mono-tech text-emerald-300 mt-0.5">&gt; TVD 200 m</div>
            <div className="text-[10px] text-slate-400">Table 12-1</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Sampling Intervals</div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">5 Distinct</div>
            <div className="text-[10px] text-slate-400">0.5 m to 5 m</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Bag Weights</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">≥500g / 200g</div>
            <div className="text-[10px] text-slate-400">Unwashed / Washed</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Wireline / LWD Rows</div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">4 OH · 3 CH</div>
            <div className="text-[10px] text-slate-400">Table 12-2</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
            <div className="text-[10px] text-slate-400">Logging Tools</div>
            <div className="text-sm font-bold font-mono-tech text-indigo-300 mt-0.5">
              {M12_LOGGING_TOOLS.length} Tools
            </div>
            <div className="text-[10px] text-slate-400">Encyclopedia</div>
          </div>
        </section>

        {/* Active Section */}
        {section === 'overview' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-white">
                  12.1 Data Acquisition Overview — BUCS-151H
                </h2>
                <M12TagBadge category="SOURCE REQUIREMENT" compact />
                <M12TagBadge category="NO LIVE DATA CONNECTED" compact />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                {MODULE12_META.educationalNotice}
              </p>
            </div>
            <DataAcquisitionSimulator2D
              selectedIntervalId={selectedIntervalId}
              onSelectInterval={setSelectedIntervalId}
              selectedToolId={selectedToolId}
              onSelectTool={setSelectedToolId}
              reducedMotion={reducedMotion}
            />
            {renderTable12_1()}
            {renderTable12_2()}
          </div>
        )}

        {section === 'mud-logging' && (
          <div className="space-y-4">
            {renderTable12_1()}
            <CuttingsCirculation2D
              selectedIntervalId={selectedIntervalId}
              onSelectInterval={setSelectedIntervalId}
              reducedMotion={reducedMotion}
            />
          </div>
        )}

        {section === 'cuttings' && (
          <CuttingsCirculation2D
            selectedIntervalId={selectedIntervalId}
            onSelectInterval={setSelectedIntervalId}
            reducedMotion={reducedMotion}
          />
        )}

        {section === 'fluorescence' && <FluorescenceLab2D reducedMotion={reducedMotion} />}

        {section === 'monitoring' && <MudLoggingMonitorPanel />}

        {section === 'wireline-program' && (
          <div className="space-y-4">
            {renderTable12_2()}
            <OpenCasedHoleLogging2D mode="both" reducedMotion={reducedMotion} />
          </div>
        )}

        {section === 'open-hole' && (
          <OpenCasedHoleLogging2D mode="open-hole" reducedMotion={reducedMotion} />
        )}

        {section === 'cased-hole' && (
          <OpenCasedHoleLogging2D mode="cased-hole" reducedMotion={reducedMotion} />
        )}

        {section === 'mwd-lwd' && <MwdLwdComparison2D reducedMotion={reducedMotion} />}

        {section === 'tools' && (
          <LoggingToolEncyclopedia
            selectedToolId={selectedToolId}
            onSelectTool={setSelectedToolId}
          />
        )}

        {section === 'simulator' && (
          <DataAcquisitionSimulator2D
            selectedIntervalId={selectedIntervalId}
            onSelectInterval={setSelectedIntervalId}
            selectedToolId={selectedToolId}
            onSelectTool={setSelectedToolId}
            reducedMotion={reducedMotion}
          />
        )}

        {section === 'data-quality' && <DataQualityPanel />}

        {section === 'source-notes' && (
          <div className="space-y-4">
            {/* Manual Verification Flags */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">
                12.13 Source Notes, Audit &amp; Engineering Limitations
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {MODULE12_META.manualVerificationItems.map((item) => (
                  <div
                    key={item.item}
                    className={`bg-slate-950 border rounded-xl p-3 space-y-1 ${
                      item.status === 'REQUIRES VERIFICATION'
                        ? 'border-rose-500/45'
                        : 'border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-white">{item.item}</span>
                      <M12TagBadge category={item.status} compact />
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* User-Provided Educational Reference Plates */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                  <span>Educational Reference Plates (Click to Enlarge)</span>
                  <M12TagBadge category="EDUCATIONAL ILLUSTRATION" compact />
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Attached external visual references for educational context only — not extracted from the BUCS-151H source document Section 12.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {M12_REFERENCE_PLATES.map((plate) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setLightboxPlate(plate)}
                    className="text-left bg-slate-950 border border-slate-800 hover:border-cyan-400/60 rounded-xl overflow-hidden transition cursor-pointer"
                  >
                    <img
                      src={plate.src}
                      alt={plate.title}
                      className="w-full h-48 object-cover bg-slate-900"
                    />
                    <div className="p-3 space-y-1">
                      <div className="text-[10px] font-mono-tech text-cyan-300">{plate.category}</div>
                      <div className="text-xs font-bold text-white">{plate.title}</div>
                      <p className="text-[10.5px] text-slate-400 leading-relaxed">{plate.description}</p>
                      <p className="text-[10px] text-slate-500">{plate.attribution}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Automated Validation Matrix */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Automated Data Validation Matrix</h3>
                <span className="font-mono-tech text-xs font-bold text-emerald-400">
                  {passedCount}/{checks.length} PASSED
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {checks.map((ck) => (
                  <div
                    key={ck.name}
                    className={`bg-slate-950 border rounded-lg px-3 py-2 flex items-start justify-between gap-2 ${
                      ck.passed ? 'border-emerald-500/30' : 'border-rose-500/50'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{ck.name}</div>
                      <div className="text-[10.5px] text-slate-400 mt-0.5">{ck.detail}</div>
                    </div>
                    <span
                      className={`font-mono-tech text-[10px] font-bold shrink-0 ${
                        ck.passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {ck.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Review & Navigation Footer */}
        <footer className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToModule11}
            className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back: Module 11</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {review.reviewed ? (
              <>
                <span className="text-xs font-mono-tech text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Module 12 Reviewed (Edu)
                </span>
                <button
                  type="button"
                  onClick={onClearReview}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 cursor-pointer"
                >
                  Clear Review
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onMarkReviewed}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Module 12 Reviewed</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onGoToModule13}
            className="px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <span>Next: Module 13</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </main>

      {/* Reference Plate Lightbox */}
      {lightboxPlate && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxPlate(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <div>
                <div className="text-xs font-bold text-white">{lightboxPlate.title}</div>
                <div className="text-[10.5px] text-slate-400">{lightboxPlate.attribution}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPlate(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                aria-label="Close reference image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxPlate.src}
              alt={lightboxPlate.title}
              className="w-full max-h-[75vh] object-contain bg-slate-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}
