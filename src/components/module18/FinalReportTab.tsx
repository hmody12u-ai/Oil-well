import React, { useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import { BUCS151H_CASING_SECTIONS, BUCS151H_SURFACE_DATUM } from '../../data/bucs151hWellModelData';
import { MODULE15_META } from '../../data/bucs151hModule15Data';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';

export const FinalReportTab: React.FC = () => {
  const { params, results, decisions } = useWellLifecycle();
  const [copied, setCopied] = useState(false);

  const lastFc = results.forecast[results.forecast.length - 1];

  const reportSections = [
    {
      num: '01',
      title: 'Well Identification & Datum',
      prov: 'BUCS-151H SOURCE DATA',
      lines: [
        `Well: ${BUCS151H_SURFACE_DATUM.wellName} | Field: ${BUCS151H_SURFACE_DATUM.field} | Pad: ${BUCS151H_SURFACE_DATUM.pad}`,
        `Rig: ${BUCS151H_SURFACE_DATUM.rig} | Profile: ${BUCS151H_SURFACE_DATUM.profile}`,
        `Surface Coordinates: X = ${BUCS151H_SURFACE_DATUM.wellheadX} m, Y = ${BUCS151H_SURFACE_DATUM.wellheadY} m (${BUCS151H_SURFACE_DATUM.crs})`,
        `Elevations: GL ${BUCS151H_SURFACE_DATUM.glElevationM} m | RKB-GL ${BUCS151H_SURFACE_DATUM.rkbToGlM} m | RTKB ${BUCS151H_SURFACE_DATUM.rtkbElevationM} m`,
      ],
    },
    {
      num: '02',
      title: 'Geological Summary',
      prov: 'BUCS-151H SOURCE DATA',
      lines: [
        `Target Pay Zone: Mishrif MB21 Grainstone (Top ${params.mb21TopTvdM.toFixed(1)} m TVD-RTKB)`,
        `South Dome MB21 OWC: ${params.owcSouthDomeTvdssM} m TVDSS (Edge-water structural reservoir, wide transition zone)`,
        `Subsea TD: ${results.tdTvdssM} m TVDSS → OWC Standoff: ${results.owcStandoffM.toFixed(1)} m above contact`,
        `Key Overburden Hazards: Lower Fars MB1 fragile anhydrite, MB3/MB4 communication, Mishrif H₂S (0.6%–2.5%)`,
      ],
    },
    {
      num: '03',
      title: 'Drilling Trajectory',
      prov: 'BUCS-151H SOURCE DATA',
      lines: [
        `KOP: ${BUCS151H_SURFACE_DATUM.kopMdM} m MD / ${BUCS151H_SURFACE_DATUM.kopTvdM} m TVD`,
        `Landing T1: 4,203.59 m MD / 3,844.70 m TVD | Final Target T2 / TD: ${params.tdMdM.toFixed(2)} m MD / ${params.tdTvdM.toFixed(2)} m TVD`,
        `Max Inclination: ${BUCS151H_SURFACE_DATUM.maxIncDeg}° | Horizontal Azimuth: ${BUCS151H_SURFACE_DATUM.horizontalAzimuthDeg}°`,
        `Lateral Length: ${params.lateralLengthM.toFixed(2)} m | Total Displacement: ${BUCS151H_SURFACE_DATUM.totalDisplacementM} m`,
      ],
    },
    {
      num: '04',
      title: 'Drilling Progress & Time Plan',
      prov: 'BUCS-151H SOURCE DATA',
      lines: [
        `Estimated Total Duration (Table 15-1 printed): ${MODULE15_META.estimatedTotalDaysSource.toFixed(1)} days`,
        `Sum of All 33 Operations: ${MODULE15_META.calculatedTotalHours.toLocaleString()} hours = ${MODULE15_META.calculatedTotalDaysFromHours.toFixed(1)} days (Row 2 offset audited)`,
        `Actual Field Execution Time: Pending / Not Available in drilling program`,
      ],
    },
    {
      num: '05',
      title: 'Casing & Cementing Summary',
      prov: 'BUCS-151H SOURCE + CALCULATED',
      lines: [
        ...BUCS151H_CASING_SECTIONS.filter((c) => c.id !== 'csg-9-58-s2' && c.id !== 'csg-9-58-s3' && c.id !== 'csg-9-58-s4').map(
          (c) => `${c.sectionLabel}: Hole ${c.holeSizeIn}, OD ${c.odIn}, Shoe/Bottom ${c.bottomMdM} m MD, Grade ${c.grade}`
        ),
        `7" Liner Annular Cement Check (${params.cementExcessPct}% excess): ${results.annularCementCheckM3} m³ slurry`,
      ],
    },
    {
      num: '06',
      title: 'Drilling Fluid & Pressure Performance',
      prov: 'CALCULATED + SOURCE MW',
      lines: [
        `Active 6" Hole Mud Weight: ${params.activeMudWeightGcm3.toFixed(2)} g/cm³ (Sec. 13.5.4 reference)`,
        `Static Hydrostatic Pressure @ TD: ${results.mudHydrostaticMpa} MPa (${results.mudHydrostaticPsig} psig)`,
        `Overbalance vs Current P_res (${params.currentPressurePsig} psig): ${results.overbalancePsig >= 0 ? '+' : ''}${results.overbalancePsig} psig`,
      ],
    },
    {
      num: '07',
      title: 'Well Integrity & Control Evaluation',
      prov: 'BUCS-151H SOURCE DATA',
      lines: [
        `BOP Stacks: 21-1/4" 14 MPa (2nd Spud) · 13-5/8" 35 MPa Annular / 70 MPa Rams (3rd–5th Spud)`,
        `MAASP Cap Rule (Sec. 17.1.5): ≤ min(equipment WP, 80% casing burst, formation fracture pressure)`,
        `Kick Tolerance: 12-1/4" max 10.55 m³ · 8-1/2" max 7.92 m³ · 6" max > 4 m³ (13.5.2 absent in PDF)`,
        `Operational Barrier Certificates: Strictly Pending Verification (no fake certs generated)`,
      ],
    },
    {
      num: '08',
      title: 'Logging & Formation Evaluation',
      prov: 'ILLUSTRATIVE ASSUMPTION',
      lines: [
        `Planned Acquisition: Table 12-1 Mud Logging (>200 m TVD) & Table 12-2 Wireline/LWD Suite`,
        `Evaluated Inputs (Illustrative): k_h = ${params.permeabilityMd} mD, k_v/k_h = ${params.kvKhRatio}, h = ${params.netPayThicknessM} m, φ = ${(params.porosityFrac * 100).toFixed(1)}%, S_w = ${(params.waterSaturationFrac * 100).toFixed(0)}%`,
        `Estimated Reservoir Temp: ${results.reservoirTempC} °C | Local Drainage OOIP: ${results.estimatedOoipMMstb} MMstb`,
      ],
    },
    {
      num: '09',
      title: 'Completion Configuration',
      prov: 'ILLUSTRATIVE ASSUMPTION',
      lines: [
        `Completion Type: ${params.completionType} across ${params.finalHoleDiameterIn}" × ${params.lateralLengthM.toFixed(1)} m MB21 lateral`,
        `Production Tubing: ${params.tubingOdIn}" OD / ${params.tubingIdIn}" ID | Packer @ ${params.packerDepthMdM} m MD inside 7" liner`,
        `Surface Setting: WHP ${params.wellheadPressurePsig} psig | Choke ${params.chokeSize64th}/64" | Lift: ${params.artificialLift.toUpperCase()}`,
      ],
    },
    {
      num: '10',
      title: 'Simulated Production Results (NOT Field Data)',
      prov: 'ILLUSTRATIVE ASSUMPTION',
      lines: [
        `Initial Operating Point: ${results.operatingPoint.qOilStbd.toLocaleString()} STB/d oil, ${results.operatingPoint.qWaterStbd.toLocaleString()} BWPD water, ${results.operatingPoint.qGasMmscfd.toFixed(2)} MMscf/d gas`,
        `Flowing Bottomhole Pressure (Pwf): ${results.operatingPoint.pwfPsig} psig | Drawdown: ${results.operatingPoint.drawdownPsig} psig | J_H: ${results.operatingPoint.productivityIndexStbdPsi} STB/d/psi`,
        `60-Month Cumulative (Model): Oil ${lastFc.cumOilMMstb.toFixed(2)} MMstb · Water ${lastFc.cumWaterMMstb.toFixed(2)} MMstb · Gas ${lastFc.cumGasBscf.toFixed(2)} Bscf`,
      ],
    },
    {
      num: '11',
      title: 'Operational Problems & Engineering Decisions',
      prov: 'SOURCE + USER LOG',
      lines: decisions.map((d) => `[${d.category}] ${d.issue} → ${d.decision}`),
    },
    {
      num: '12',
      title: 'Assumptions, Provenance & Data Sources',
      prov: 'AUDIT DECLARATION',
      lines: [
        `Primary Source: (BHDC-36) BUCS-151H (bs217h) Well Drilling Program-FINAL.pdf (Modules 01–17)`,
        `No BUCS-162D data is mixed into this well model or report.`,
        `Actual field drilling records, wireline logs, completion certificates, and well test production rates are NOT included in the source PDF and remain flagged as pending or illustrative.`,
      ],
    },
  ];

  const toMarkdown = () =>
    [
      `# BUCS-151H — Complete Lifecycle Engineering Report (Modules 01–18)`,
      `Generated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      ``,
      ...reportSections.flatMap((s) => [
        `## ${s.num}. ${s.title} (${s.prov})`,
        ...s.lines.map((l) => `- ${l}`),
        ``,
      ]),
    ].join('\n');

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(toMarkdown());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Safe fallback
    }
  };

  const handleExportJson = () => {
    const payload = {
      well: 'BUCS-151H',
      generatedAt: new Date().toISOString(),
      sharedParameters: params,
      calculatedResults: {
        tdTvdssM: results.tdTvdssM,
        owcStandoffM: results.owcStandoffM,
        mudHydrostaticPsig: results.mudHydrostaticPsig,
        overbalancePsig: results.overbalancePsig,
        annularCementCheckM3: results.annularCementCheckM3,
        estimatedOoipMMstb: results.estimatedOoipMMstb,
        operatingPoint: results.operatingPoint,
        fiveYearCumulative: {
          oilMMstb: lastFc.cumOilMMstb,
          waterMMstb: lastFc.cumWaterMMstb,
          gasBscf: lastFc.cumGasBscf,
        },
      },
      decisions,
      disclaimer:
        'Illustrative simulated production & completion outputs are NOT actual BUCS-151H field measurements.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BUCS-151H_Final_Engineering_Report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportHtml = () => {
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>BUCS-151H Final Engineering Report</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}h1{border-bottom:2px solid #0284c7;padding-bottom:.5rem}h2{margin-top:1.5rem;color:#0369a1;font-size:1.05rem}.tag{font-size:.7rem;background:#e0f2fe;color:#0369a1;padding:2px 6px;border-radius:4px;margin-left:8px;font-family:monospace}ul{margin:.4rem 0 0 1.2rem;padding:0}li{margin:.25rem 0;font-size:.9rem}.note{background:#fef3c7;border:1px solid #f59e0b;padding:.75rem;border-radius:6px;font-size:.85rem;margin:1rem 0}</style></head><body>
<h1>BUCS-151H — Complete Lifecycle Engineering Report</h1>
<div class="note"><strong>Notice:</strong> Drilling/PVT/casing/time-plan items come from the BUCS-151H Well Drilling Program. Completion, petrophysical, and production outputs are <strong>illustrative model predictions</strong> and not actual field results.</div>
${reportSections.map((s) => `<h2>${esc(s.num)}. ${esc(s.title)}<span class="tag">${esc(s.prov)}</span></h2><ul>${s.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`).join('')}
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BUCS-151H_Final_Engineering_Report.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <span>BUCS-151H Final Engineering Report (12 Sections)</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Live snapshot synchronized with your current Shared Well Database edits, completion settings, decision log, and production forecast.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied MD' : 'Copy Markdown'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExportHtml}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export HTML Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {reportSections.map((s) => (
          <section
            key={s.num}
            className="rounded-xl border border-slate-800 bg-slate-900/85 p-4 space-y-2 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
              <h4 className="font-bold text-white">
                <span className="font-mono-tech text-cyan-400 mr-2">{s.num}.</span>
                {s.title}
              </h4>
              <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded border border-slate-700 bg-slate-950 text-slate-300">
                {s.prov}
              </span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
              {s.lines.map((line, i) => (
                <li key={i}>· {line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
