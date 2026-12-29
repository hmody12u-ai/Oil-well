import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download, FileText } from 'lucide-react';
import {
  ATT2_CIRCULATION_UNITS,
  ATT2_FORMATION_SCENARIOS,
  ATT2_PROP_ORDER,
  ATT2_SOURCE_AUDIT_FLAGS,
  ATTACHMENT2_META,
} from '../../data/bucs151hAttachment2Data';
import { evaluatePropStatus } from '../../data/bucs151hAttachment2Validation';
import { computeMudCalculations } from './FluidPropertyAndCalcLab';
import type {
  Att2PropKey,
  Att2SectionProfile,
  Att2ValidationCheck,
} from '../../types/attachment2';

interface FormationFluidScenariosProps {
  profile: Att2SectionProfile;
  reducedMotion: boolean;
}

export const FormationFluidScenarios: React.FC<FormationFluidScenariosProps> = ({
  profile,
  reducedMotion,
}) => {
  const defaultScenario =
    ATT2_FORMATION_SCENARIOS.find((s) => s.sectionGroupId === profile.groupId)?.id ??
    ATT2_FORMATION_SCENARIOS[0].id;
  const [selectedId, setSelectedId] = useState<string>(defaultScenario);

  const scenario =
    ATT2_FORMATION_SCENARIOS.find((s) => s.id === selectedId) ?? ATT2_FORMATION_SCENARIOS[0];

  const formationColor =
    scenario.id === 'anhydrite-salt'
      ? '#cbd5e1'
      : scenario.id === 'lower-fars'
        ? '#f59e0b'
        : scenario.id === 'kirkuk'
          ? '#06b6d4'
          : scenario.id === 'sadi-tanuma'
            ? '#a78bfa'
            : scenario.id === 'mishrif'
              ? '#10b981'
              : '#eab308';

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
        <h3 className="text-sm font-bold text-white">
          Formation &amp; Fluid Interaction Scenarios (Conceptual 2D)
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Select a BUCS-151H formation zone to explore qualitative wellbore-fluid mechanisms described in Attachment II. No actual downhole events or gas readings are reported.
        </p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {ATT2_FORMATION_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                selectedId === sc.id
                  ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {sc.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Conceptual 2D Animated Formation Interaction Diagram */}
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <svg
            viewBox="0 0 380 250"
            className="w-full h-auto rounded-lg bg-[#090f1d] border border-slate-800"
            role="img"
            aria-label={`Conceptual 2D fluid interaction schematic for ${scenario.name}`}
          >
            {/* Left & Right Formation Blocks */}
            <rect x="0" y="0" width="132" height="250" fill={formationColor} opacity="0.22" />
            <rect x="248" y="0" width="132" height="250" fill={formationColor} opacity="0.22" />
            <line x1="132" y1="0" x2="132" y2="250" stroke={formationColor} strokeWidth="2.5" />
            <line x1="248" y1="0" x2="248" y2="250" stroke={formationColor} strokeWidth="2.5" />

            {/* Mud Column & Filter Cake */}
            <rect x="132" y="0" width="116" height="250" fill="#0ea5e9" opacity="0.16" />
            <rect x="132" y="0" width="5" height="250" fill="#fde68a" opacity="0.55" />
            <rect x="243" y="0" width="5" height="250" fill="#fde68a" opacity="0.55" />

            {/* Drill Pipe inside Wellbore */}
            <rect x="172" y="0" width="36" height="250" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="190" y="130" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace" transform="rotate(-90 190 130)">
              DRILL STRING
            </text>

            {/* Animated Scenario-Specific Arrows */}
            {(scenario.id === 'kirkuk' || scenario.id === 'lower-fars') && (
              <>
                <line x1="130" y1="80" x2="65" y2="80" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 5">
                  {!reducedMotion && <animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.1s" repeatCount="indefinite" />}
                </line>
                <line x1="250" y1="160" x2="315" y2="160" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 5">
                  {!reducedMotion && <animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.1s" repeatCount="indefinite" />}
                </line>
                <text x="66" y="70" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
                  Loss cue
                </text>
              </>
            )}

            {(scenario.id === 'anhydrite-salt' || scenario.id === 'upper-fars' || scenario.id === 'sadi-tanuma') && (
              <>
                <line x1="65" y1="100" x2="128" y2="100" stroke={formationColor} strokeWidth="3" strokeDasharray="6 5">
                  {!reducedMotion && <animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.3s" repeatCount="indefinite" />}
                </line>
                <line x1="315" y1="150" x2="252" y2="150" stroke={formationColor} strokeWidth="3" strokeDasharray="6 5">
                  {!reducedMotion && <animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.3s" repeatCount="indefinite" />}
                </line>
                <text x="66" y="90" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontFamily="monospace">
                  {scenario.id === 'anhydrite-salt' ? 'Creep cue' : 'Hydration/Stress'}
                </text>
              </>
            )}

            {scenario.id === 'mishrif' && (
              <>
                <rect x="120" y="20" width="10" height="210" fill="#10b981" opacity="0.35" />
                <rect x="250" y="20" width="10" height="210" fill="#10b981" opacity="0.35" />
                <text x="66" y="122" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
                  Pay Protection
                </text>
                <text x="314" y="122" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
                  Low-WL Cake
                </text>
              </>
            )}

            {/* Rising Annulus Return Stream */}
            <line x1="152" y1="244" x2="152" y2="8" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="8 8">
              {!reducedMotion && <animate attributeName="stroke-dashoffset" from="0" to="32" dur="1.4s" repeatCount="indefinite" />}
            </line>
            <line x1="228" y1="244" x2="228" y2="8" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="8 8">
              {!reducedMotion && <animate attributeName="stroke-dashoffset" from="0" to="32" dur="1.4s" repeatCount="indefinite" />}
            </line>

            <text x="190" y="238" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
              CONCEPTUAL ILLUSTRATION ONLY
            </text>
          </svg>
        </div>

        {/* Scenario Detail Card */}
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono-tech text-cyan-400">{scenario.sourceRef}</div>
              <h4 className="text-base font-bold text-white mt-0.5">{scenario.name}</h4>
              <div className="text-xs text-slate-400">{scenario.intervalHint}</div>
            </div>
            <span className="px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-200 text-[10.5px] font-semibold">
              {scenario.riskCategory}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-300">Fluid-Formation Interaction</div>
              <p className="text-slate-300 leading-relaxed">{scenario.fluidInteraction}</p>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-300">Educational Engineering Mechanism</div>
              <p className="text-slate-300 leading-relaxed">{scenario.educationalMechanism}</p>
            </div>
          </div>

          <div className="text-xs text-slate-300 bg-slate-950/40 border border-slate-800 rounded-lg px-3 py-2">
            <strong>Visual Cue:</strong> {scenario.simulatedVisualCue}
          </div>

          {scenario.gasAwarenessNote && (
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-amber-950/45 border border-amber-500/45 text-xs text-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{scenario.gasAwarenessNote}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface Attachment2FinalReportProps {
  profile: Att2SectionProfile;
  inputs: Record<Att2PropKey, string>;
  validationChecks: Att2ValidationCheck[];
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

export const Attachment2FinalReport: React.FC<Attachment2FinalReportProps> = ({
  profile,
  inputs,
  validationChecks,
}) => {
  const rows = useMemo(() => {
    return ATT2_PROP_ORDER.map((meta) => {
      const spec = profile.specs[meta.key];
      const entered = inputs[meta.key] ?? '';
      const status = evaluatePropStatus(entered, spec);
      return {
        property: meta.label,
        unit: meta.unit,
        sourceSpec: spec.rawSourceLabel,
        hypotheticalInput: entered.trim() === '' ? '—' : entered,
        status,
      };
    });
  }, [inputs, profile.specs]);

  const calcCards = useMemo(
    () =>
      computeMudCalculations(profile, inputs, {
        tvdM: Math.min(3850.7, profile.depthBaseM),
        holeIdIn: profile.holeSizeIn,
        pipeOdIn: profile.holeSizeIn <= 6.5 ? 3.5 : 5.0,
        pipeIdIn: profile.holeSizeIn <= 6.5 ? 2.764 : 4.276,
        sectionLengthM: Number(Math.max(100, profile.depthBaseM - profile.depthTopM).toFixed(1)),
        surfaceVolM3: profile.volumeEstimate.surfaceVolumeM3,
        fann600: 52,
        fann300: 36,
        annularFrictionPsig: profile.holeSizeIn <= 6.5 ? 240 : 120,
      }),
    [inputs, profile]
  );

  const exportJson = () => {
    const payload = {
      reportTitle: ATTACHMENT2_META.title,
      well: ATTACHMENT2_META.wellName,
      rig: ATTACHMENT2_META.rig,
      disclaimer: 'Educational simulation report only — no field measurements, recipes, or dosing rates.',
      selectedSection: profile.title,
      depthRange: profile.depthRangeLabel,
      fluidSystem: profile.fluidSystem,
      sourcePageRef: profile.sourcePageRef,
      comparisonTable: rows,
      calculations: calcCards,
      solidsControlNotes: profile.solidsControlNotes,
      formationObservations: ATT2_FORMATION_SCENARIOS.filter((f) => f.sectionGroupId === profile.groupId),
      validationWarnings: ATT2_SOURCE_AUDIT_FLAGS,
      automatedChecks: validationChecks,
      sourceReference: ATTACHMENT2_META.sourceDocument,
    };
    downloadFile(
      `BUCS-151H_AttachmentII_${profile.profileId}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const exportMarkdown = () => {
    const lines = [
      `# ${ATTACHMENT2_META.title}`,
      `**Well:** ${ATTACHMENT2_META.wellName} | **Field:** ${ATTACHMENT2_META.field} | **Rig:** ${ATTACHMENT2_META.rig}`,
      '',
      `> ${ATTACHMENT2_META.educationalBoundary}`,
      '',
      `## 1. Selected Section`,
      `- **Section:** ${profile.title}`,
      `- **Depth:** ${profile.depthRangeLabel}`,
      `- **Fluid System:** ${profile.fluidSystem}`,
      `- **Source Reference:** ${profile.sourcePageRef}`,
      '',
      `## 2–4. Original Specs, Hypothetical Inputs & Comparison`,
      '| Property | Unit | Source Spec | Hypothetical Input | Status |',
      '|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.property} | ${r.unit} | ${r.sourceSpec} | ${r.hypotheticalInput} | ${r.status} |`),
      '',
      `## 5. Calculation Results & Assumptions (Hypothetical / Educational)`,
      ...calcCards.map((c) => `- **${c.title}:** ${c.outputValue} — *${c.equation}* (${c.assumptions})`),
      '',
      `## 6. Simulated Equipment Observations`,
      ...profile.solidsControlNotes.map((eq) => `- **${eq.name}:** ${eq.statusText} (${eq.meshOrCut}) — ${eq.role}`),
      '',
      `## 7. Formation Interaction Observations`,
      ...ATT2_FORMATION_SCENARIOS.filter((f) => f.sectionGroupId === profile.groupId).map(
        (f) => `- **${f.name} (${f.riskCategory}):** ${f.educationalMechanism}`
      ),
      '',
      `## 8. Source Discrepancies & Validation Warnings`,
      ...ATT2_SOURCE_AUDIT_FLAGS.map((fl) => `- **${fl.location}:** ${fl.issue} — ${fl.handling}`),
      '',
      `## 9. Source Reference`,
      `- ${ATTACHMENT2_META.sourceDocument}`,
    ];
    downloadFile(`BUCS-151H_AttachmentII_${profile.profileId}.md`, lines.join('\n'), 'text/markdown');
  };

  const exportHtml = () => {
    const tr = (cells: string[]) => `<tr>${cells.map((c) => `<td style="border:1px solid #cbd5e1;padding:6px 8px;font-size:12px;">${c.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`).join('')}</tr>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>BUCS-151H Attachment II Report</title></head>
<body style="font-family:sans-serif;max-width:960px;margin:24px auto;color:#0f172a;line-height:1.5;">
<h1>${ATTACHMENT2_META.title}</h1>
<p><strong>Well:</strong> ${ATTACHMENT2_META.wellName} | <strong>Section:</strong> ${profile.title} | <strong>Fluid System:</strong> ${profile.fluidSystem}</p>
<p style="background:#fef3c7;border:1px solid #f59e0b;padding:10px;font-size:12px;">${ATTACHMENT2_META.educationalBoundary}</p>
<h2>Original Specifications vs. Hypothetical Inputs</h2>
<table style="border-collapse:collapse;width:100%;">
${tr(['Property', 'Unit', 'Original Spec', 'Hypothetical Input', 'Status'])}
${rows.map((r) => tr([r.property, r.unit, r.sourceSpec, r.hypotheticalInput, r.status])).join('')}
</table>
<h2>Calculations (Hypothetical / Educational)</h2>
<ul>${calcCards.map((c) => `<li><strong>${c.title}:</strong> ${c.outputValue} (${c.equation})</li>`).join('')}</ul>
<h2>Source Audit Flags</h2>
<ul>${ATT2_SOURCE_AUDIT_FLAGS.map((fl) => `<li><strong>${fl.location}:</strong> ${fl.issue}</li>`).join('')}</ul>
<p style="font-size:11px;color:#475569;margin-top:24px;">Source: ${ATTACHMENT2_META.sourceDocument}</p>
</body></html>`;
    downloadFile(`BUCS-151H_AttachmentII_${profile.profileId}.html`, html, 'text/html');
  };

  const sectionFormations = ATT2_FORMATION_SCENARIOS.filter(
    (f) => f.sectionGroupId === profile.groupId
  );

  return (
    <div className="space-y-4">
      {/* Header + Export Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Attachment II Final Engineering Comparison Report (9 Sections)
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Complete structured summary for <strong>{profile.title}</strong>. Clearly separates original source specs from hypothetical educational simulation values.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportJson} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button type="button" onClick={exportMarkdown} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
          <button type="button" onClick={exportHtml} className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>HTML</span>
          </button>
        </div>
      </div>

      {/* 1. Selected Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <div className="text-[10.5px] font-mono-tech text-slate-400">1. SELECTED SECTION</div>
          <div className="font-bold text-white mt-0.5">{profile.title}</div>
          <div className="text-slate-400">{profile.casingOrLinerNote}</div>
        </div>
        <div>
          <div className="text-[10.5px] font-mono-tech text-slate-400">FLUID SYSTEM</div>
          <div className="font-bold text-cyan-300 mt-0.5">{profile.fluidSystem}</div>
          <div className="text-slate-400">{profile.sourcePageRef}</div>
        </div>
        <div>
          <div className="text-[10.5px] font-mono-tech text-slate-400">SIMULATION BOUNDARY</div>
          <div className="text-amber-200 mt-0.5">Educational only · Zero dosing recipes · Zero field telemetry</div>
        </div>
      </div>

      {/* 2-4. Specs, Inputs & Comparison Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-bold text-white">
          2–4. Original Specifications, Hypothetical Inputs &amp; Property Comparison Table
        </div>
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-950/70 text-[11px] text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-3.5 py-2">Property</th>
              <th className="px-3.5 py-2">Unit</th>
              <th className="px-3.5 py-2">Original Spec</th>
              <th className="px-3.5 py-2">Hypothetical Input</th>
              <th className="px-3.5 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((r) => (
              <tr key={r.property}>
                <td className="px-3.5 py-2 text-white font-medium">{r.property}</td>
                <td className="px-3.5 py-2 font-mono-tech text-slate-400">{r.unit}</td>
                <td className="px-3.5 py-2 font-mono-tech text-cyan-200">{r.sourceSpec}</td>
                <td className="px-3.5 py-2 font-mono-tech text-white">{r.hypotheticalInput}</td>
                <td className="px-3.5 py-2 text-[11px] font-semibold text-slate-300">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 5. Calculation Results */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
        <div className="text-xs font-bold text-white">5. Calculation Results &amp; Assumptions (Hypothetical)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
          {calcCards.map((c) => (
            <div key={c.id} className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-200">{c.title}</span>
                <span className="font-mono-tech text-cyan-300 font-bold">{c.outputValue}</span>
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">{c.assumptions}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 6 & 7. Simulated Equipment + Formation Observations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
          <div className="font-bold text-white">6. Simulated Equipment Observations ({ATT2_CIRCULATION_UNITS.length} loop units)</div>
          <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
            {profile.solidsControlNotes.map((eq) => (
              <li key={eq.id}>
                <strong className="text-white">{eq.name}:</strong> {eq.statusText} ({eq.meshOrCut}).
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
          <div className="font-bold text-white">7. Formation Interaction Observations</div>
          {sectionFormations.length > 0 ? (
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              {sectionFormations.map((f) => (
                <li key={f.id}>
                  <strong className="text-white">{f.name}:</strong> {f.educationalMechanism}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">
              Shallow surface interval — focus on unconsolidated claystone/sandstone caving awareness and large-diameter hole cleaning.
            </p>
          )}
        </div>
      </div>

      {/* 8 & 9. Validation Warnings + Source References */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
        <div className="font-bold text-white">8. Source Discrepancies &amp; Validation Warnings</div>
        <div className="space-y-2">
          {ATT2_SOURCE_AUDIT_FLAGS.map((fl) => (
            <div key={fl.id} className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
              <div className="font-semibold text-amber-300">{fl.location} — {fl.issue}</div>
              <div className="text-slate-400 mt-0.5">{fl.handling}</div>
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
          <strong className="text-slate-200">9. Source Reference:</strong> {ATTACHMENT2_META.sourceDocument}
        </div>
      </div>
    </div>
  );
};
