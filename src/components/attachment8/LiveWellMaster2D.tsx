import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_FORMATIONS,
  BUCS151H_HOLE_SECTIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
  findFormationByMd,
  interpolateStationByMd,
} from '../../data/bucs151hWellModelData';
import { ATT6_FISHING_TOOLS, ATT6_TOTAL_H2S_UNITS } from '../../data/bucs151hAttachment6Data';
import { readAllLifecycleSnapshots } from '../attachment7/StuckWirelineIntegration';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import { readAtt7WorkflowSummary } from './Attachment8DataBridge';

interface WellPhaseDef {
  id: number;
  code: string;
  title: string;
  mode: 'drilling' | 'cementing' | 'logging' | 'complete';
  startMd: number;
  endMd: number;
  holeSize: string;
  casingNote: string;
  cementNote: string;
  appendixId: string;
  appendixLabel: string;
  color: string;
}

const WELL_PHASES: WellPhaseDef[] = [
  {
    id: 0,
    code: 'P1',
    title: '26" Surface Hole & 20" Casing',
    mode: 'drilling',
    startMd: 0,
    endMd: 121.0,
    holeSize: '26" (660.4 mm)',
    casingNote: '20" 94 ppf K55 BTC @ 120 m',
    cementNote: 'Inner-string to GL (Att. III)',
    appendixId: 'attachment3',
    appendixLabel: 'Att. III Cement',
    color: '#94a3b8',
  },
  {
    id: 1,
    code: 'P2',
    title: '16" Intermediate & 13-3/8" Casing',
    mode: 'drilling',
    startMd: 121.0,
    endMd: 2178.7,
    holeSize: '16" (406.4 mm)',
    casingNote: '13-3/8" 68 ppf N-80 BTC @ 2177.7 m',
    cementNote: 'Single-stage to GL',
    appendixId: 'attachment2',
    appendixLabel: 'Att. II Fluids',
    color: '#10b981',
  },
  {
    id: 2,
    code: 'P3',
    title: '12-1/4" Hole & 9-5/8" Casing (2-Stage)',
    mode: 'cementing',
    startMd: 2178.7,
    endMd: 2826.5,
    holeSize: '12-1/4" (311.15 mm)',
    casingNote: '9-5/8" 4-section @ 2826.3 m',
    cementNote: '2-Stage w/ DV Collar @ 1900 m',
    appendixId: 'attachment3',
    appendixLabel: 'Att. III Cement',
    color: '#38bdf8',
  },
  {
    id: 3,
    code: 'P4',
    title: '8-1/2" Directional Build (KOP → T1)',
    mode: 'drilling',
    startMd: 2826.5,
    endMd: 4203.59,
    holeSize: '8-1/2" (215.9 mm)',
    casingNote: 'Build @ 3.5°/30m from KOP 3350 m',
    cementNote: 'Preparing for 7" Liner run',
    appendixId: 'attachment4',
    appendixLabel: 'Att. IV Mud Log',
    color: '#2dd4bf',
  },
  {
    id: 4,
    code: 'P5',
    title: '7" Production Liner & Cementing',
    mode: 'cementing',
    startMd: 4203.59,
    endMd: 4203.59,
    holeSize: '8-1/2" Cased to 4201 m',
    casingNote: '7" 29 ppf VM95 13CRSS (2676–4201 m)',
    cementNote: '150.3 m overlap inside 9-5/8"',
    appendixId: 'attachment3',
    appendixLabel: 'Att. III Cement',
    color: '#14b8a6',
  },
  {
    id: 5,
    code: 'P6',
    title: '6" Horizontal Lateral (Mishrif MB21)',
    mode: 'drilling',
    startMd: 4203.59,
    endMd: 4563.87,
    holeSize: '6" (152.4 mm) Open-Hole',
    casingNote: 'Uncemented reservoir lateral (360.27 m)',
    cementNote: 'Target T1 → T2 / Final TD',
    appendixId: 'attachment4',
    appendixLabel: 'Att. IV Mud Log',
    color: '#f59e0b',
  },
  {
    id: 6,
    code: 'P7',
    title: 'Wireline Logging & Stuck-Pipe Check',
    mode: 'logging',
    startMd: 4563.87,
    endMd: 4563.87,
    holeSize: 'Full Borehole Survey',
    casingNote: 'Att. V Tool String Run (RIH / POOH)',
    cementNote: 'CBL/VDL & MB21 Petrophysics',
    appendixId: 'attachment5',
    appendixLabel: 'Att. V Wireline',
    color: '#a78bfa',
  },
  {
    id: 7,
    code: 'P8',
    title: 'Completed Producer · Handover View',
    mode: 'complete',
    startMd: 4563.87,
    endMd: 4563.87,
    holeSize: 'TD 4563.87 m MD / 3850.7 m TVD',
    casingNote: 'All 4 Strings + 6" Lateral Built',
    cementNote: 'Final BUCS-151H Digital Twin',
    appendixId: 'attachment6',
    appendixLabel: 'Att. VI Equipment',
    color: '#34d399',
  },
];

type InspectItem =
  | { kind: 'rig' }
  | { kind: 'mudSystem' }
  | { kind: 'cementUnit' }
  | { kind: 'wirelineUnit' }
  | { kind: 'bop' }
  | { kind: 'formation'; id: string }
  | { kind: 'casing'; id: string }
  | { kind: 'hole'; id: string }
  | { kind: 'target'; id: string };

interface LiveWellMaster2DProps {
  reducedMotion: boolean;
  onSwitchModule: (moduleId: string) => void;
}

function patternForLithology(patternId: string | undefined, isMainTarget?: boolean): string {
  if (isMainTarget) return 'url(#patGrainstone)';
  switch (patternId) {
    case 'clay_sand':
      return 'url(#patSandClay)';
    case 'anhydrite_shale':
      return 'url(#patAnhydrite)';
    case 'compact_ls':
    case 'ls_packstone':
      return 'url(#patLimestone)';
    case 'grainstone':
      return 'url(#patGrainstone)';
    default:
      return 'url(#patShaleMarl)';
  }
}

export const LiveWellMaster2D: React.FC<LiveWellMaster2DProps> = ({
  reducedMotion,
  onSwitchModule,
}) => {
  const { params } = useWellLifecycle();
  const snapshot = useMemo(() => readAllLifecycleSnapshots(), []);
  const wf7 = useMemo(() => readAtt7WorkflowSummary(), []);
  const formationsNoTd = useMemo(() => BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker), []);

  const [drilledMd, setDrilledMd] = useState<number>(BUCS151H_SURFACE_DATUM.plannedTdMdM);
  const [phaseIdx, setPhaseIdx] = useState<number>(7);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(2);
  const [animTick, setAnimTick] = useState<number>(0);
  const [wirelineMd, setWirelineMd] = useState<number>(3620);
  const [showFormations, setShowFormations] = useState<boolean>(true);
  const [showCement, setShowCement] = useState<boolean>(true);
  const [showFlow, setShowFlow] = useState<boolean>(true);
  const [showTargets, setShowTargets] = useState<boolean>(true);
  const [zoomReservoir, setZoomReservoir] = useState<boolean>(false);
  const [inspect, setInspect] = useState<InspectItem>({ kind: 'target', id: 't2' });

  const wlDirRef = useRef<1 | -1>(1);
  const hasOpenStuckEvent = wf7.eventSummary.trim().length > 0 && wf7.finalStatus !== 'RESOLVED_SIM';

  useEffect(() => {
    if (reducedMotion && !isPlaying) return;
    const id = window.setInterval(() => {
      setAnimTick((t) => (t + 1) % 3600);

      if (isPlaying) {
        if (phaseIdx === 6) {
          setWirelineMd((prev) => {
            const step = 34 * speed;
            let next = prev + step * wlDirRef.current;
            if (next >= 4520) {
              next = 4520;
              wlDirRef.current = -1;
            } else if (next <= 2680) {
              wlDirRef.current = 1;
              setPhaseIdx(7);
              setIsPlaying(false);
              return 2680;
            }
            return next;
          });
        } else if (phaseIdx === 4) {
          setDrilledMd(4203.59);
          setPhaseIdx(5);
        } else if (phaseIdx === 7) {
          setIsPlaying(false);
        } else {
          setDrilledMd((prev) => {
            const step = (prev < 121 ? 6 : prev < 2826 ? 38 : 26) * speed;
            const next = Math.min(BUCS151H_SURFACE_DATUM.plannedTdMdM, prev + step);
            if (next >= 4563.87) {
              setPhaseIdx(6);
              setWirelineMd(2750);
              wlDirRef.current = 1;
            } else if (next >= 4203.59) {
              setPhaseIdx(5);
            } else if (next >= 2826.5) {
              setPhaseIdx(3);
            } else if (next >= 2178.7) {
              setPhaseIdx(2);
            } else if (next >= 121.0) {
              setPhaseIdx(1);
            } else {
              setPhaseIdx(0);
            }
            return next;
          });
        }
      }
    }, 60);
    return () => window.clearInterval(id);
  }, [isPlaying, phaseIdx, reducedMotion, speed]);

  const activePhase = WELL_PHASES[phaseIdx] ?? WELL_PHASES[7];
  const currentStation = useMemo(() => interpolateStationByMd(drilledMd), [drilledMd]);
  const currentFormation = useMemo(() => findFormationByMd(drilledMd), [drilledMd]);
  const wirelineStation = useMemo(() => interpolateStationByMd(wirelineMd), [wirelineMd]);

  const activeMw = params.activeMudWeightGcm3;
  const hydrostaticBar = 0.0981 * activeMw * currentStation.tvd;
  const hydrostaticPsig = hydrostaticBar * 14.5038;
  const progressPct = Math.min(100, (drilledMd / BUCS151H_SURFACE_DATUM.plannedTdMdM) * 100);

  const hasCsg20 = drilledMd >= 120 || phaseIdx >= 1;
  const hasCsg13 = drilledMd >= 2177.7 || phaseIdx >= 2;
  const hasCsg958 = drilledMd >= 2826.3 || phaseIdx >= 3;
  const hasLiner7 = phaseIdx >= 4 || drilledMd > 4204;
  const hasOpenLat = drilledMd > 4203.59;

  const selectPhase = (idx: number) => {
    const clamped = Math.max(0, Math.min(WELL_PHASES.length - 1, idx));
    setPhaseIdx(clamped);
    setDrilledMd(WELL_PHASES[clamped].endMd);
    setIsPlaying(false);
    if (clamped === 6) {
      setWirelineMd(3620);
      wlDirRef.current = 1;
    }
  };

  const handleReplayFromSpud = () => {
    setDrilledMd(0);
    setPhaseIdx(0);
    setWirelineMd(2700);
    wlDirRef.current = 1;
    setZoomReservoir(false);
    setIsPlaying(true);
  };

  const handleScrubMd = (val: number) => {
    setIsPlaying(false);
    setDrilledMd(val);
    if (val >= 4563.87) setPhaseIdx(7);
    else if (val >= 4203.59) setPhaseIdx(5);
    else if (val >= 2826.5) setPhaseIdx(3);
    else if (val >= 2178.7) setPhaseIdx(2);
    else if (val >= 121) setPhaseIdx(1);
    else setPhaseIdx(0);
  };

  // --- High-Resolution CAD Canvas Geometry ---
  const svgW = 1120;
  const svgH = 700;
  const surfaceY = 232;
  const padL = 138;
  const padR = 54;
  const padB = 46;
  const plotW = svgW - padL - padR;

  const tvdMin = zoomReservoir ? 3270 : 0;
  const tvdMax = zoomReservoir ? 3935 : 4050;
  const vsectMin = zoomReservoir ? -20 : 0;
  const vsectMax = zoomReservoir ? 1020 : 1040;
  const plotTopY = zoomReservoir ? 48 : surfaceY;
  const plotH = svgH - plotTopY - padB;

  const mapX = (vs: number) => {
    const t = (Math.max(vsectMin, vs) - vsectMin) / (vsectMax - vsectMin);
    return padL + (zoomReservoir ? 30 : 122) + t * (plotW - (zoomReservoir ? 56 : 152));
  };
  const mapY = (tvd: number) => {
    const t = (Math.max(tvdMin, Math.min(tvdMax, tvd)) - tvdMin) / (tvdMax - tvdMin);
    return plotTopY + t * plotH;
  };

  const buildPath = (startMd: number, endMd: number, samples = 42) => {
    if (endMd <= startMd) return '';
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const md = startMd + ((endMd - startMd) * i) / samples;
      const st = interpolateStationByMd(md);
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(st.vsect).toFixed(1)} ${mapY(st.tvd).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Builds a smooth layered concentric casing pipe (outer steel rim + steel body + inner wellbore bore)
  const renderLayeredCasing = (
    startMd: number,
    endMd: number,
    outerW: number,
    steelColor: string,
    innerColor: string,
    casingId: string,
    showShoe = true
  ) => {
    const d = buildPath(startMd, endMd, endMd > 3000 ? 34 : 12);
    if (!d) return null;
    const shoeSt = interpolateStationByMd(endMd);
    const sx = mapX(shoeSt.vsect);
    const sy = mapY(shoeSt.tvd);
    const prevSt = interpolateStationByMd(Math.max(startMd, endMd - 18));
    const angleDeg = (Math.atan2(mapY(shoeSt.tvd) - mapY(prevSt.tvd), mapX(shoeSt.vsect) - mapX(prevSt.vsect)) * 180) / Math.PI - 90;
    return (
      <g
        className="cursor-pointer"
        onClick={() => setInspect({ kind: 'casing', id: casingId })}
      >
        {/* Outer shadow rim */}
        <path d={d} fill="none" stroke="#020617" strokeWidth={outerW + 3.2} strokeLinecap="butt" />
        {/* Steel pipe wall */}
        <path d={d} fill="none" stroke={steelColor} strokeWidth={outerW} strokeLinecap="butt" />
        {/* Specular highlight edge */}
        <path d={d} fill="none" stroke="#f8fafc" strokeOpacity="0.28" strokeWidth={outerW - 1.6} strokeLinecap="butt" />
        {/* Central mud bore */}
        <path d={d} fill="none" stroke={innerColor} strokeWidth={Math.max(2.6, outerW - 5.2)} strokeLinecap="butt" />
        {/* Steel Casing Shoe Triangles */}
        {showShoe && (
          <g transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
            <polygon points={`${-outerW / 2 - 2.5},0 ${-outerW / 2 + 2.5},0 ${-outerW / 2 - 2.5},-6.5`} fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.6" />
            <polygon points={`${outerW / 2 + 2.5},0 ${outerW / 2 - 2.5},0 ${outerW / 2 + 2.5},-6.5`} fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.6" />
          </g>
        )}
      </g>
    );
  };

  const plannedFullPath = useMemo(() => {
    return BUCS151H_TRAJECTORY_STATIONS.filter((st) => (zoomReservoir ? st.md >= 3200 : true))
      .map((st, i) => `${i === 0 ? 'M' : 'L'} ${mapX(st.vsect).toFixed(1)} ${mapY(st.tvd).toFixed(1)}`)
      .join(' ');
  }, [zoomReservoir]);

  const activeDrilledPath = useMemo(
    () => buildPath(zoomReservoir ? 3200 : 0, drilledMd, 48),
    [drilledMd, zoomReservoir]
  );

  // Subtle physical animations
  const topDriveOffset = isPlaying && activePhase.mode === 'drilling' ? Math.sin(animTick * 0.1) * 20 : Math.sin(animTick * 0.04) * 3;
  const flowDashOffset = -(animTick * (isPlaying ? 3.5 : 1.5));
  const shakerShake = activePhase.mode === 'drilling' || isPlaying ? Math.sin(animTick * 1.4) * 0.9 : 0;
  const waveShift = Math.sin(animTick * 0.12) * 3;
  const rigX = mapX(0);
  const bitX = mapX(currentStation.vsect);
  const bitY = mapY(currentStation.tvd);
  const dvSt = interpolateStationByMd(BUCS151H_SURFACE_DATUM.dvCollarMdM);
  const lhSt = interpolateStationByMd(BUCS151H_SURFACE_DATUM.linerHangerMdM);
  const kopSt = interpolateStationByMd(BUCS151H_SURFACE_DATUM.kopMdM);
  const depthTicks = zoomReservoir
    ? [3350, 3500, 3650, 3750, 3850.7]
    : [0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 3850.7];

  const inspectPanel = useMemo(() => {
    if (inspect.kind === 'rig') {
      return {
        tag: 'SURFACE RIG',
        title: `Rig ${BUCS151H_SURFACE_DATUM.rig} · Pad ${BUCS151H_SURFACE_DATUM.pad}`,
        rows: [
          ['Well Name', BUCS151H_SURFACE_DATUM.wellName],
          ['Field', BUCS151H_SURFACE_DATUM.field],
          ['RTKB / GL', `${BUCS151H_SURFACE_DATUM.rtkbElevationM} m / ${BUCS151H_SURFACE_DATUM.glElevationM} m`],
          ['RKB–GL Height', `${BUCS151H_SURFACE_DATUM.rkbToGlM} m`],
          ['UTM (38N)', `E ${BUCS151H_SURFACE_DATUM.wellheadX} / N ${BUCS151H_SURFACE_DATUM.wellheadY}`],
        ],
        note: 'Top-drive rotary rig with monkeyboard, drawworks, doghouse, and standpipe manifold executing BUCS-151H to 4563.87 m MD.',
        jumpId: 'attachment6',
        jumpLabel: 'Open Att. VI Rig Specs',
      };
    }
    if (inspect.kind === 'mudSystem') {
      return {
        tag: snapshot.att2Saved ? 'ATT. II SAVED' : 'PROGRAM DEFAULT',
        title: 'Active Mud Tanks, Shakers & Degasser',
        rows: [
          ['Active Profile', snapshot.mudProfile],
          ['Att. II MW', snapshot.mudMw],
          ['Model Active MW', `${activeMw.toFixed(2)} g/cm³`],
          ['Calc. Hydrostatic', `${hydrostaticBar.toFixed(1)} bar (${hydrostaticPsig.toFixed(0)} psi)`],
          ['Mud Logging', snapshot.att4Saved ? `Saved (${snapshot.mudLogGas})` : 'Pending'],
        ],
        note: 'Returns flow from the BOP bell nipple across dual vibrating shale shakers where cuttings & gas are analyzed (Att. IV).',
        jumpId: 'attachment2',
        jumpLabel: 'Open Att. II Fluids',
      };
    }
    if (inspect.kind === 'cementUnit') {
      return {
        tag: snapshot.att3Saved ? 'ATT. III SAVED' : 'DESIGN BASIS',
        title: 'Cementing Pumper Truck & Bulk Silo',
        rows: [
          ['Active Job', snapshot.cementJob],
          ['Density', snapshot.cementDens],
          ['DV Collar', `${BUCS151H_SURFACE_DATUM.dvCollarMdM} m MD (9-5/8" 2-stage)`],
          ['7" Liner Overlap', `${BUCS151H_SURFACE_DATUM.linerHangerMdM}–${BUCS151H_SURFACE_DATUM.linerShoeMdM} m MD`],
        ],
        note: 'High-pressure triplex pump unit mixing lead & tail slurries; CBL/VDL & CBMT verification required per Table 12-2.',
        jumpId: 'attachment3',
        jumpLabel: 'Open Att. III Cementing',
      };
    }
    if (inspect.kind === 'wirelineUnit') {
      return {
        tag: snapshot.att5Saved ? 'ATT. V ACTIVE' : 'ATT. V READY',
        title: 'Wireline Logging Truck & Winch Drum',
        rows: [
          ['Tools Ready', `${snapshot.wlToolsReady}/${snapshot.wlToolsTotal}`],
          ['Calibrations', `${snapshot.wlCalCount} records`],
          ['Curve Rows', `${snapshot.wlCurvesCount} rows`],
          ['Cable Depth', `${wirelineMd.toFixed(1)} m MD`],
          ['Source Loaded', snapshot.wlSourceLoaded ? 'YES (Nuclear)' : 'NO'],
        ],
        note: 'Armored logging cable runs over rigged-up lower & crown sheaves for open/cased-hole formation and cement bond logging.',
        jumpId: 'attachment5',
        jumpLabel: 'Open Att. V Wireline',
      };
    }
    if (inspect.kind === 'bop') {
      return {
        tag: 'WELL CONTROL',
        title: 'BOP Stack, Cellar & H2S Safety',
        rows: [
          ['H2S Units Ready', `${snapshot.h2sReadyUnits}/${ATT6_TOTAL_H2S_UNITS} units`],
          ['Fishing Tools Ready', `${snapshot.fishReadyCount}/${ATT6_FISHING_TOOLS.length} items`],
          ['Att. VII Open Event', hasOpenStuckEvent ? 'YES — FLAGGED' : 'None open'],
          ['Current Pr (Model)', `${params.currentPressurePsig} psig`],
        ],
        note: 'Annular + double-ram preventer stack seated in reinforced cellar pit protecting wellhead against kicks and sour gas.',
        jumpId: hasOpenStuckEvent ? 'attachment7' : 'attachment6',
        jumpLabel: hasOpenStuckEvent ? 'Inspect Att. VII Flag' : 'Open Att. VI Safety',
      };
    }
    if (inspect.kind === 'formation') {
      const f = formationsNoTd.find((x) => x.id === inspect.id) ?? formationsNoTd[0];
      return {
        tag: f.isMainTarget ? 'PRIMARY PAY (PREDICTED)' : 'PREDICTED TOP',
        title: f.name,
        rows: [
          ['Group / Era', `${f.group} · ${f.era}`],
          ['Top MD / TVD', `${f.topMdRtkb ?? '—'} m / ${f.topTvdRtkb ?? '—'} m`],
          ['Base MD / TVD', `${f.baseMdRtkb ?? '—'} m / ${f.baseTvdRtkb ?? '—'} m`],
          ['Lithology', f.lithology],
        ],
        note: f.notes ?? 'Predicted formation top from BUCS-151H Table 3-2.',
        jumpId: 'attachment4',
        jumpLabel: 'Open Att. IV Mud Log',
      };
    }
    if (inspect.kind === 'casing') {
      const c = BUCS151H_CASING_SECTIONS.find((x) => x.id === inspect.id) ?? BUCS151H_CASING_SECTIONS[0];
      return {
        tag: 'CASING STRING',
        title: c.sectionLabel,
        rows: [
          ['OD in Hole', `${c.odIn} (${c.odMm} mm) in ${c.holeSizeIn}`],
          ['MD Interval', `${c.topMdM}–${c.bottomMdM} m`],
          ['Weight / Grade', `${c.weightPpf} ppf · ${c.grade} · ${c.connection}`],
          ['Internal ID', `${c.idMm} mm (${c.idIn} in)`],
          ['Cementing', c.cementMethod],
        ],
        note: c.notes ?? 'Source specification from BUCS-151H Section 5.',
        jumpId: 'attachment3',
        jumpLabel: 'Open Att. III Cement',
      };
    }
    if (inspect.kind === 'hole') {
      const h = BUCS151H_HOLE_SECTIONS.find((x) => x.id === inspect.id) ?? BUCS151H_HOLE_SECTIONS[0];
      return {
        tag: 'HOLE SECTION',
        title: h.label,
        rows: [
          ['Diameter', `${h.holeDiameterIn} (${h.holeDiameterMm} mm)`],
          ['MD Interval', `${h.plannedStartMdM}–${h.plannedEndMdM} m`],
          ['Cemented', h.cementedIntervalText],
          ['Open-Hole', h.openHoleIntervalText],
        ],
        note: h.notes ?? 'Planned hole architecture from BUCS-151H Section 5.',
        jumpId: 'module14',
        jumpLabel: 'Open Ch. 14 Architecture',
      };
    }
    const t = BUCS151H_TARGETS.find((x) => x.id === inspect.id) ?? BUCS151H_TARGETS[1];
    return {
      tag: 'RESERVOIR TARGET',
      title: `${t.code} — ${t.label}`,
      rows: [
        ['Formation', t.formation],
        ['MD / TVD', `${t.mdM} m / ${t.tvdM} m`],
        ['Inclination / Azi', `${t.incDeg}° / ${t.aziDeg}°`],
        ['Vertical Section', `${t.vsectM} m`],
        ['UTM (E / N)', `${t.xM} / ${t.yM}`],
      ],
      note: 'Final target coordinates from BUCS-151H Table 4-3 inside Mishrif MB21 grainstone reservoir.',
      jumpId: 'module18',
      jumpLabel: 'Open Mod. 18 Lifecycle',
    };
  }, [activeMw, formationsNoTd, hasOpenStuckEvent, hydrostaticBar, hydrostaticPsig, inspect, params.currentPressurePsig, snapshot, wirelineMd]);

  return (
    <div className="space-y-4">
      {/* Playable Drilling Playback Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReplayFromSpud}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Drill from 0 m
            </button>
            <button
              type="button"
              onClick={() => {
                if (phaseIdx === 7 && drilledMd >= 4563.87) handleReplayFromSpud();
                else setIsPlaying((v) => !v);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-400/60 text-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => selectPhase(phaseIdx - 1)}
              disabled={phaseIdx === 0}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
              title="Previous Phase"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => selectPhase(phaseIdx + 1)}
              disabled={phaseIdx === WELL_PHASES.length - 1}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
              title="Next Phase"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="flex items-center bg-slate-950 border border-slate-700 rounded-lg overflow-hidden text-[11px] font-bold">
              {([1, 2, 4] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-1 cursor-pointer ${
                    speed === s ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setZoomReservoir((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1 cursor-pointer ${
                zoomReservoir
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {zoomReservoir ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              {zoomReservoir ? 'Full Well' : 'Zoom Reservoir'}
            </button>
            <button type="button" onClick={() => setShowFormations((v) => !v)} className={`px-2 py-1 rounded border cursor-pointer ${showFormations ? 'bg-amber-500/20 border-amber-500/45 text-amber-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>Geology</button>
            <button type="button" onClick={() => setShowCement((v) => !v)} className={`px-2 py-1 rounded border cursor-pointer ${showCement ? 'bg-cyan-500/20 border-cyan-500/45 text-cyan-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>Cement</button>
            <button type="button" onClick={() => setShowFlow((v) => !v)} className={`px-2 py-1 rounded border cursor-pointer ${showFlow ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>Flow</button>
            <button type="button" onClick={() => setShowTargets((v) => !v)} className={`px-2 py-1 rounded border cursor-pointer ${showTargets ? 'bg-sky-500/20 border-sky-500/45 text-sky-200' : 'bg-slate-950 border-slate-700 text-slate-400'}`}>Targets</button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-mono-tech text-slate-400 shrink-0">0 m</span>
            <input
              type="range"
              min={0}
              max={BUCS151H_SURFACE_DATUM.plannedTdMdM}
              step={1}
              value={drilledMd}
              onChange={(e) => handleScrubMd(Number(e.target.value))}
              className="flex-1 accent-amber-500 cursor-pointer"
            />
            <span className="text-[10.5px] font-mono-tech text-amber-300 shrink-0 font-bold">
              {drilledMd.toFixed(1)} / {BUCS151H_SURFACE_DATUM.plannedTdMdM} m MD ({progressPct.toFixed(0)}%)
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WELL_PHASES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPhase(idx)}
                className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-semibold transition cursor-pointer ${
                  phaseIdx === idx
                    ? 'bg-emerald-500/20 border-emerald-400 text-white'
                    : 'bg-slate-950/75 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-mono-tech mr-1" style={{ color: p.color }}>{p.code}</span>
                {p.title.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Engineering Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1"><Activity className="w-3 h-3 text-amber-400" />Current MD</div>
          <div className="text-sm font-bold text-amber-300 font-mono-tech mt-0.5">{drilledMd.toFixed(1)} m</div>
          <div className="text-[10px] text-slate-400">TVD {currentStation.tvd.toFixed(1)} m</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1"><Compass className="w-3 h-3 text-sky-400" />Inc / Azi</div>
          <div className="text-sm font-bold text-white font-mono-tech mt-0.5">{currentStation.inc.toFixed(1)}° / {currentStation.azi.toFixed(1)}°</div>
          <div className="text-[10px] text-slate-400">VS {currentStation.vsect.toFixed(1)} m</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1"><Layers className="w-3 h-3 text-emerald-400" />Formation</div>
          <div className="text-sm font-bold text-emerald-300 truncate mt-0.5">{currentFormation.shortName}</div>
          <div className="text-[10px] text-slate-400 truncate">{currentFormation.status}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1"><Gauge className="w-3 h-3 text-cyan-400" />Hydrostatic</div>
          <div className="text-sm font-bold text-cyan-300 font-mono-tech mt-0.5">{hydrostaticBar.toFixed(1)} bar</div>
          <div className="text-[10px] text-slate-400">{hydrostaticPsig.toFixed(0)} psi · MW {activeMw.toFixed(2)}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1"><Droplets className="w-3 h-3 text-teal-400" />Active Phase</div>
          <div className="text-xs font-bold text-white truncate mt-0.5">{activePhase.code} · {activePhase.holeSize}</div>
          <div className="text-[10px] text-slate-400 truncate">{activePhase.casingNote}</div>
        </div>
        <div className={`border rounded-xl p-2.5 ${hasOpenStuckEvent ? 'bg-rose-950/35 border-rose-500/50' : 'bg-slate-900 border-slate-800'}`}>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <ShieldAlert className={`w-3 h-3 ${hasOpenStuckEvent ? 'text-rose-400' : 'text-emerald-400'}`} />
            Well Integrity
          </div>
          <div className={`text-xs font-bold mt-0.5 ${hasOpenStuckEvent ? 'text-rose-200' : 'text-emerald-300'}`}>
            {hasOpenStuckEvent ? 'EXCEPTION FLAGGED' : 'NO OPEN STUCK'}
          </div>
          <div className="text-[10px] text-slate-400">H2S Ready: {snapshot.h2sReadyUnits}/{ATT6_TOTAL_H2S_UNITS}</div>
        </div>
      </div>

      {/* Main High-Detail 2D Rig + Geology + Wellbore Cutaway Canvas */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3 bg-slate-900 border border-slate-700/80 rounded-2xl p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-xs font-bold text-white">
              BUCS-151H High-Detail 2D Engineering Cutaway ({zoomReservoir ? 'Mishrif MB21 Reservoir Lateral Zoom' : 'Pad bs217h Surface Rig → 4563.87 m MD'})
            </div>
            <span className="text-[10.5px] font-mono-tech text-slate-400">
              Click any rig unit, tank, BOP, formation, casing, or target
            </span>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto shadow-inner">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto min-w-[820px] select-none">
              <defs>
                {/* Atmospheric Iraqi Oilfield Dusk Sky */}
                <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#071222" />
                  <stop offset="52%" stopColor="#122740" />
                  <stop offset="86%" stopColor="#1e364f" />
                  <stop offset="100%" stopColor="#32404f" />
                </linearGradient>
                <radialGradient id="horizonGlow" cx="72%" cy="92%" r="48%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="padEarth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="35%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="steelBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#64748b" />
                  <stop offset="50%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="tankLiquid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity="0.92" />
                </linearGradient>
                <linearGradient id="cementBody" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="55%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#64748b" />
                </linearGradient>
                <linearGradient id="mb21ReservoirGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#b45309" stopOpacity="0.65" />
                  <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.78" />
                  <stop offset="100%" stopColor="#92400e" stopOpacity="0.7" />
                </linearGradient>
                <filter id="amberGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Real Geological Lithology Patterns */}
                <pattern id="patSandClay" width="24" height="14" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="4" x2="24" y2="4" stroke="#d6b478" strokeWidth="0.6" strokeOpacity="0.28" strokeDasharray="6 3" />
                  <line x1="0" y1="10" x2="24" y2="10" stroke="#a68049" strokeWidth="0.6" strokeOpacity="0.3" strokeDasharray="4 4" />
                  <circle cx="5" cy="7" r="0.8" fill="#f3d9a4" fillOpacity="0.36" />
                  <circle cx="15" cy="2" r="0.7" fill="#f3d9a4" fillOpacity="0.32" />
                  <circle cx="20" cy="12" r="0.8" fill="#e5be7e" fillOpacity="0.34" />
                </pattern>
                <pattern id="patAnhydrite" width="18" height="12" patternUnits="userSpaceOnUse">
                  <path d="M 0 6 L 4 2 L 9 6 L 13 2 L 18 6" fill="none" stroke="#cbd5e1" strokeWidth="0.6" strokeOpacity="0.28" />
                  <line x1="0" y1="10" x2="18" y2="10" stroke="#94a3b8" strokeWidth="0.5" strokeOpacity="0.22" strokeDasharray="3 3" />
                </pattern>
                <pattern id="patLimestone" width="28" height="14" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="7" x2="28" y2="7" stroke="#e2e8f0" strokeWidth="0.55" strokeOpacity="0.26" />
                  <line x1="0" y1="14" x2="28" y2="14" stroke="#e2e8f0" strokeWidth="0.55" strokeOpacity="0.26" />
                  <line x1="7" y1="0" x2="7" y2="7" stroke="#e2e8f0" strokeWidth="0.55" strokeOpacity="0.24" />
                  <line x1="21" y1="0" x2="21" y2="7" stroke="#e2e8f0" strokeWidth="0.55" strokeOpacity="0.24" />
                  <line x1="14" y1="7" x2="14" y2="14" stroke="#e2e8f0" strokeWidth="0.55" strokeOpacity="0.24" />
                </pattern>
                <pattern id="patShaleMarl" width="20" height="10" patternUnits="userSpaceOnUse">
                  <line x1="1" y1="3" x2="7" y2="3" stroke="#cbd5e1" strokeWidth="0.7" strokeOpacity="0.28" />
                  <line x1="11" y1="3" x2="18" y2="3" stroke="#cbd5e1" strokeWidth="0.7" strokeOpacity="0.22" />
                  <line x1="5" y1="8" x2="13" y2="8" stroke="#94a3b8" strokeWidth="0.7" strokeOpacity="0.28" />
                </pattern>
                <pattern id="patGrainstone" width="14" height="10" patternUnits="userSpaceOnUse">
                  <circle cx="3" cy="3" r="1.3" fill="#fef08a" fillOpacity="0.45" />
                  <circle cx="9" cy="2.5" r="1.1" fill="#fde047" fillOpacity="0.4" />
                  <circle cx="6" cy="7.5" r="1.4" fill="#fbbf24" fillOpacity="0.5" />
                  <circle cx="12" cy="7" r="1.0" fill="#fef08a" fillOpacity="0.38" />
                </pattern>
                <pattern id="cmtTexture" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="#e2e8f0" strokeWidth="1.6" strokeOpacity="0.5" />
                  <circle cx="3.5" cy="3.5" r="0.7" fill="#475569" fillOpacity="0.55" />
                </pattern>
              </defs>

              {/* ================= SURFACE OILFIELD SCENE (Full View) ================= */}
              {!zoomReservoir && (
                <g>
                  {/* Atmospheric Sky & Warm Horizon */}
                  <rect x="0" y="0" width={svgW} height={surfaceY} fill="url(#duskSky)" />
                  <rect x="0" y="0" width={svgW} height={surfaceY} fill="url(#horizonGlow)" />

                  {/* Subtle technical blueprint grid in sky */}
                  {[40, 88, 136, 184].map((gy) => (
                    <line key={gy} x1="0" y1={gy} x2={svgW} y2={gy} stroke="#38bdf8" strokeOpacity="0.04" strokeWidth="1" />
                  ))}

                  {/* Distant Buzurgan Desert Ridges */}
                  <path
                    d={`M 0 ${surfaceY - 12} Q 180 ${surfaceY - 46} 380 ${surfaceY - 22} T 760 ${surfaceY - 38} T ${svgW} ${surfaceY - 18} L ${svgW} ${surfaceY} L 0 ${surfaceY} Z`}
                    fill="#1e293b"
                    fillOpacity="0.52"
                  />
                  <path
                    d={`M 0 ${surfaceY - 6} Q 260 ${surfaceY - 24} 540 ${surfaceY - 10} T ${svgW} ${surfaceY - 14} L ${svgW} ${surfaceY} L 0 ${surfaceY} Z`}
                    fill="#0f172a"
                    fillOpacity="0.6"
                  />

                  {/* Subtle distant H2S Windsock Pole on far right */}
                  <g>
                    <line x1="1044" y1={surfaceY - 4} x2="1044" y2={surfaceY - 58} stroke="#94a3b8" strokeWidth="1.6" />
                    <polygon
                      points={`1044,${surfaceY - 57} ${1066 + Math.sin(animTick * 0.16) * 3},${surfaceY - 53} ${1065 + Math.sin(animTick * 0.16) * 3},${surfaceY - 46} 1044,${surfaceY - 47}`}
                      fill="#f97316"
                      stroke="#7c2d12"
                      strokeWidth="0.6"
                    />
                    <text x="1044" y={surfaceY - 63} textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">H2S WIND</text>
                  </g>

                  {/* Engineered Gravel Pad & Foundation Mat */}
                  <rect x="0" y={surfaceY - 6} width={svgW} height="12" fill="url(#padEarth)" />
                  <line x1="0" y1={surfaceY - 6} x2={svgW} y2={surfaceY - 6} stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="1" />
                  {/* Ground shadows under surface assets */}
                  <ellipse cx="105" cy={surfaceY - 3} rx="86" ry="4" fill="#020617" fillOpacity="0.65" />
                  <ellipse cx={rigX} cy={surfaceY - 3} rx="80" ry="4.5" fill="#020617" fillOpacity="0.72" />
                  <ellipse cx="486" cy={surfaceY - 3} rx="78" ry="4" fill="#020617" fillOpacity="0.65" />
                  <ellipse cx="645" cy={surfaceY - 3} rx="64" ry="4" fill="#020617" fillOpacity="0.65" />

                  {/* === LEFT: Detailed Multi-Bay Mud Tanks, Degasser & Dual Shale Shakers === */}
                  <g className="cursor-pointer" onClick={() => setInspect({ kind: 'mudSystem' })}>
                    {/* Vacuum Degasser Tower */}
                    <rect x="18" y={surfaceY - 76} width="18" height="70" rx="6" fill="url(#steelBody)" stroke="#475569" strokeWidth="1.2" />
                    <line x1="27" y1={surfaceY - 76} x2="27" y2={surfaceY - 96} stroke="#94a3b8" strokeWidth="2.5" />
                    <path d={`M 27 ${surfaceY - 96} L 12 ${surfaceY - 96}`} stroke="#94a3b8" strokeWidth="2" />

                    {/* Active Mud Pit Tank (2 baffled compartments w/ cutaway fluid windows) */}
                    <rect x="42" y={surfaceY - 50} width="96" height="44" rx="2" fill="url(#steelBody)" stroke="#14b8a6" strokeWidth="1.4" />
                    {/* Ribbed steel stiffeners */}
                    {[62, 82, 102, 122].map((rx) => (
                      <line key={rx} x1={rx} y1={surfaceY - 50} x2={rx} y2={surfaceY - 6} stroke="#0f172a" strokeOpacity="0.45" strokeWidth="1.2" />
                    ))}
                    {/* Cutaway fluid windows with wavy mud level */}
                    <rect x="47" y={surfaceY - 40} width="40" height="28" rx="2" fill="#042f2e" stroke="#2dd4bf" strokeWidth="0.9" />
                    <path
                      d={`M 47 ${surfaceY - 26 + waveShift * 0.4} Q 57 ${surfaceY - 29} 67 ${surfaceY - 26 - waveShift * 0.4} T 87 ${surfaceY - 26} L 87 ${surfaceY - 12} L 47 ${surfaceY - 12} Z`}
                      fill="url(#tankLiquid)"
                    />
                    <rect x="93" y={surfaceY - 40} width="40" height="28" rx="2" fill="#042f2e" stroke="#2dd4bf" strokeWidth="0.9" />
                    <path
                      d={`M 93 ${surfaceY - 24 - waveShift * 0.4} Q 103 ${surfaceY - 27} 113 ${surfaceY - 24 + waveShift * 0.4} T 133 ${surfaceY - 24} L 133 ${surfaceY - 12} L 93 ${surfaceY - 12} Z`}
                      fill="url(#tankLiquid)"
                    />
                    {/* Top catwalk safety handrails */}
                    <line x1="42" y1={surfaceY - 58} x2="138" y2={surfaceY - 58} stroke="#facc15" strokeWidth="1.2" />
                    {[44, 68, 90, 114, 136].map((hx) => (
                      <line key={hx} x1={hx} y1={surfaceY - 58} x2={hx} y2={surfaceY - 50} stroke="#facc15" strokeWidth="0.9" />
                    ))}
                    {/* Agitator Motors */}
                    <rect x="61" y={surfaceY - 57} width="12" height="7" rx="1" fill="#0ea5e9" stroke="#0f172a" strokeWidth="0.7" />
                    <rect x="107" y={surfaceY - 57} width="12" height="7" rx="1" fill="#0ea5e9" stroke="#0f172a" strokeWidth="0.7" />

                    {/* Dual Vibrating Shale Shaker Skid */}
                    <rect x="142" y={surfaceY - 38} width="44" height="32" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
                    <g transform={`translate(0,${shakerShake.toFixed(2)})`}>
                      <polygon points={`145,${surfaceY - 32} 182,${surfaceY - 22} 182,${surfaceY - 18} 145,${surfaceY - 28}`} fill="#38bdf8" fillOpacity="0.65" stroke="#e0f2fe" strokeWidth="0.7" />
                      <polygon points={`145,${surfaceY - 24} 182,${surfaceY - 14} 182,${surfaceY - 11} 145,${surfaceY - 21}`} fill="#94a3b8" stroke="#e2e8f0" strokeWidth="0.6" />
                    </g>
                    {/* Cuttings discharge mound */}
                    <polygon points={`138,${surfaceY - 6} 145,${surfaceY - 13} 152,${surfaceY - 6}`} fill="#78716c" />

                    {/* Return Flowline from Wellhead Bell Nipple to Shakers */}
                    <path
                      d={`M ${rigX - 18} ${surfaceY - 26} L 186 ${surfaceY - 26}`}
                      fill="none"
                      stroke="#334155"
                      strokeWidth="5"
                    />
                    <path
                      d={`M ${rigX - 18} ${surfaceY - 26} L 186 ${surfaceY - 26}`}
                      fill="none"
                      stroke={showFlow ? '#2dd4bf' : '#64748b'}
                      strokeWidth="2.4"
                      strokeDasharray={showFlow ? '6 5' : undefined}
                      strokeDashoffset={showFlow ? -flowDashOffset : 0}
                    />
                    {/* Labels */}
                    <text x="90" y={surfaceY - 67} textAnchor="middle" fill="#5eead4" fontSize="9.5" fontWeight={700}>
                      Mud System & Shakers
                    </text>
                    <text x="90" y={surfaceY - 16} textAnchor="middle" fill="#ecfeff" fontSize="8" fontFamily="monospace" fontWeight={700}>
                      MW {activeMw.toFixed(2)} g/cm³
                    </text>
                  </g>

                  {/* === CENTER: High-Detail 70DB (BHDC-36) Drilling Rig Derrick === */}
                  <g className="cursor-pointer" onClick={() => setInspect({ kind: 'rig' })}>
                    {/* Reinforced Concrete Well Cellar beneath BOP */}
                    <rect x={rigX - 28} y={surfaceY - 6} width="56" height="16" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />

                    {/* Steel Substructure & Cross Beams */}
                    <rect x={rigX - 66} y={surfaceY - 38} width="132" height="32" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                    <path
                      d={`M ${rigX - 66} ${surfaceY - 38} L ${rigX - 38} ${surfaceY - 6} M ${rigX - 38} ${surfaceY - 38} L ${rigX - 66} ${surfaceY - 6} M ${rigX + 38} ${surfaceY - 38} L ${rigX + 66} ${surfaceY - 6} M ${rigX + 66} ${surfaceY - 38} L ${rigX + 38} ${surfaceY - 6}`}
                      stroke="#475569"
                      strokeWidth="1.6"
                    />
                    {/* Rig Floor Deck & Yellow Safety Handrails */}
                    <rect x={rigX - 70} y={surfaceY - 41} width="140" height="5" rx="1" fill="#f59e0b" stroke="#78350f" strokeWidth="0.7" />
                    <line x1={rigX - 70} y1={surfaceY - 50} x2={rigX + 70} y2={surfaceY - 50} stroke="#facc15" strokeWidth="1.1" />
                    {[-70, -52, -34, 34, 52, 70].map((dx) => (
                      <line key={dx} x1={rigX + dx} y1={surfaceY - 50} x2={rigX + dx} y2={surfaceY - 41} stroke="#facc15" strokeWidth="0.9" />
                    ))}

                    {/* Driller's Doghouse Cabin (Left of mast) */}
                    <rect x={rigX - 64} y={surfaceY - 62} width="26" height="21" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                    <rect x={rigX - 60} y={surfaceY - 57} width="8" height="7" rx="1" fill="#fbbf24" fillOpacity="0.85" />
                    <rect x={rigX - 49} y={surfaceY - 57} width="8" height="7" rx="1" fill="#38bdf8" fillOpacity="0.7" />

                    {/* Drawworks House (Right of mast) */}
                    <rect x={rigX + 36} y={surfaceY - 58} width="28" height="17" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1.1" />
                    <circle cx={rigX + 50} cy={surfaceY - 50} r="5" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />

                    {/* Stairway off rig floor */}
                    <line x1={rigX - 70} y1={surfaceY - 40} x2={rigX - 88} y2={surfaceY - 6} stroke="#94a3b8" strokeWidth="1.8" />
                    <line x1={rigX - 66} y1={surfaceY - 40} x2={rigX - 84} y2={surfaceY - 6} stroke="#facc15" strokeWidth="0.9" />

                    {/* Tall Multi-Bay Steel Lattice Derrick Mast (K-Braced!) */}
                    <polygon
                      points={`${rigX - 34},${surfaceY - 41} ${rigX + 34},${surfaceY - 41} ${rigX + 11},${surfaceY - 196} ${rigX - 11},${surfaceY - 196}`}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="2.5"
                    />
                    {[62, 86, 110, 134, 158, 180].map((h, i) => {
                      const t = (h - 41) / 155;
                      const hw = 34 - 23 * t;
                      const nextH = i < 5 ? [62, 86, 110, 134, 158, 180][i + 1] : 196;
                      const nt = (nextH - 41) / 155;
                      const nhw = 34 - 23 * nt;
                      return (
                        <g key={h}>
                          <line x1={rigX - hw} y1={surfaceY - h} x2={rigX + hw} y2={surfaceY - h} stroke="#94a3b8" strokeWidth="1.2" />
                          <line x1={rigX - hw} y1={surfaceY - h} x2={rigX + nhw} y2={surfaceY - nextH} stroke="#64748b" strokeWidth="0.95" />
                          <line x1={rigX + hw} y1={surfaceY - h} x2={rigX - nhw} y2={surfaceY - nextH} stroke="#64748b" strokeWidth="0.95" />
                        </g>
                      );
                    })}

                    {/* Stacked Drillpipe Stands inside Mast */}
                    {[3, 6, 9, 12].map((off) => (
                      <line key={off} x1={rigX + off + 4} y1={surfaceY - 41} x2={rigX + off - 1} y2={surfaceY - 134} stroke="#d97706" strokeOpacity="0.6" strokeWidth="1.2" />
                    ))}

                    {/* Monkeyboard / Racking Platform */}
                    <rect x={rigX - 27} y={surfaceY - 136} width="54" height="4" fill="#f59e0b" stroke="#0f172a" strokeWidth="0.6" />
                    <line x1={rigX - 27} y1={surfaceY - 143} x2={rigX + 27} y2={surfaceY - 143} stroke="#facc15" strokeWidth="0.8" />

                    {/* Crown Block & Aviation Beacon Light */}
                    <rect x={rigX - 15} y={surfaceY - 206} width="30" height="10" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
                    <circle cx={rigX} cy={surfaceY - 210} r="3" fill={animTick % 20 < 10 ? '#ef4444' : '#7f1d1d'} filter="url(#amberGlow)" />

                    {/* Standpipe & Graceful Curved Rotary Kelly Hose */}
                    <line x1={rigX - 26} y1={surfaceY - 41} x2={rigX - 22} y2={surfaceY - 118} stroke="#38bdf8" strokeWidth="2.2" />
                    <path
                      d={`M ${rigX - 22} ${surfaceY - 118} Q ${rigX - 22} ${surfaceY - 144 + topDriveOffset * 0.4} ${rigX - 6} ${surfaceY - 112 + topDriveOffset}`}
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="2.4"
                    />

                    {/* Multi-Sheave Drilling Lines */}
                    {[-5, -2, 2, 5].map((lx) => (
                      <line key={lx} x1={rigX + lx} y1={surfaceY - 196} x2={rigX + lx} y2={surfaceY - 118 + topDriveOffset} stroke="#cbd5e1" strokeWidth="0.9" />
                    ))}

                    {/* Detailed Top Drive System (TDS) */}
                    <g transform={`translate(${rigX},${surfaceY - 118 + topDriveOffset})`}>
                      {/* Traveling Block */}
                      <rect x="-8" y="-10" width="16" height="12" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="0.9" />
                      {/* Yellow Top Drive Motor Housing */}
                      <rect x="-11" y="2" width="22" height="22" rx="3" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />
                      <rect x="-7" y="6" width="14" height="8" rx="1" fill="#1e293b" />
                      {/* Elevator Bails / Pipe Handler */}
                      <line x1="-5" y1="24" x2="-3" y2="33" stroke="#e2e8f0" strokeWidth="1.5" />
                      <line x1="5" y1="24" x2="3" y2="33" stroke="#e2e8f0" strokeWidth="1.5" />
                    </g>

                    {/* Active Rotating Drillpipe entering Rotary Table */}
                    <line x1={rigX} y1={surfaceY - 84 + topDriveOffset} x2={rigX} y2={surfaceY + 6} stroke="#f8fafc" strokeWidth="3.2" />
                    <line x1={rigX} y1={surfaceY - 84 + topDriveOffset} x2={rigX} y2={surfaceY + 6} stroke="#64748b" strokeWidth="1" strokeDasharray="3 5" strokeDashoffset={flowDashOffset} />

                    {/* Clean Rig Title */}
                    <text x={rigX} y={surfaceY - 218} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight={700}>
                      Rig {BUCS151H_SURFACE_DATUM.rig} · RTKB {BUCS151H_SURFACE_DATUM.rtkbElevationM} m
                    </text>
                  </g>

                  {/* === BOP Stack & Wellhead in Cellar === */}
                  <g className="cursor-pointer" onClick={() => setInspect({ kind: 'bop' })}>
                    <rect x={rigX - 15} y={surfaceY - 36} width="30" height="8" rx="2" fill="#0284c7" stroke="#e0f2fe" strokeWidth="0.9" />
                    <rect x={rigX - 18} y={surfaceY - 28} width="36" height="9" rx="1" fill={hasOpenStuckEvent ? '#be123c' : '#334155'} stroke="#cbd5e1" strokeWidth="0.9" />
                    <rect x={rigX - 18} y={surfaceY - 19} width="36" height="9" rx="1" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.9" />
                    {/* Ram Valve Stems */}
                    <line x1={rigX - 24} y1={surfaceY - 23} x2={rigX - 18} y2={surfaceY - 23} stroke="#ef4444" strokeWidth="3" />
                    <line x1={rigX + 18} y1={surfaceY - 23} x2={rigX + 24} y2={surfaceY - 23} stroke="#ef4444" strokeWidth="3" />
                    <line x1={rigX - 24} y1={surfaceY - 14} x2={rigX - 18} y2={surfaceY - 14} stroke="#f59e0b" strokeWidth="3" />
                    <line x1={rigX + 18} y1={surfaceY - 14} x2={rigX + 24} y2={surfaceY - 14} stroke="#f59e0b" strokeWidth="3" />
                    <circle cx={rigX} cy={surfaceY - 23} r="2.8" fill={hasOpenStuckEvent ? '#fb7185' : '#34d399'} />
                  </g>

                  {/* === RIGHT: Realistic High-Pressure Cementing Pumper Truck & Bulk Silo === */}
                  <g className="cursor-pointer" onClick={() => setInspect({ kind: 'cementUnit' })}>
                    {/* Vertical Bulk Cement Silo behind truck */}
                    <rect x="404" y={surfaceY - 90} width="26" height="58" rx="6" fill="url(#steelBody)" stroke="#94a3b8" strokeWidth="1" />
                    <polygon points={`404,${surfaceY - 32} 430,${surfaceY - 32} 422,${surfaceY - 18} 412,${surfaceY - 18}`} fill="#475569" stroke="#94a3b8" strokeWidth="0.8" />
                    <line x1="412" y1={surfaceY - 18} x2="408" y2={surfaceY - 6} stroke="#64748b" strokeWidth="1.5" />
                    <line x1="422" y1={surfaceY - 18} x2="426" y2={surfaceY - 6} stroke="#64748b" strokeWidth="1.5" />

                    {/* Truck Flatbed Chassis */}
                    <rect x="430" y={surfaceY - 18} width="108" height="7" rx="1" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                    {/* Displacement Twin Tanks */}
                    <rect x="434" y={surfaceY - 40} width="26" height="22" rx="3" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
                    <rect x="462" y={surfaceY - 40} width="26" height="22" rx="3" fill="#0369a1" stroke="#bae6fd" strokeWidth="1" />
                    {/* Triplex HP Pump Manifold */}
                    <rect x="491" y={surfaceY - 34} width="18" height="16" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="0.9" />
                    <line x1="496" y1={surfaceY - 38} x2="496" y2={surfaceY - 34} stroke="#38bdf8" strokeWidth="2.5" />
                    <line x1="504" y1={surfaceY - 38} x2="504" y2={surfaceY - 34} stroke="#38bdf8" strokeWidth="2.5" />
                    {/* Truck Cab w/ Windshield */}
                    <path d={`M 512 ${surfaceY - 40} L 532 ${surfaceY - 40} L 539 ${surfaceY - 26} L 539 ${surfaceY - 18} L 512 ${surfaceY - 18} Z`} fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1" />
                    <polygon points={`521,${surfaceY - 37} 531,${surfaceY - 37} 536,${surfaceY - 27} 521,${surfaceY - 27}`} fill="#0f172a" />
                    <circle cx="517" cy={surfaceY - 42} r="2" fill="#fbbf24" />
                    {/* Dual Rear + Front Rubber Tires */}
                    {[444, 460, 526].map((wx) => (
                      <g key={wx}>
                        <circle cx={wx} cy={surfaceY - 10} r="6.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
                        <circle cx={wx} cy={surfaceY - 10} r="2.5" fill="#94a3b8" />
                      </g>
                    ))}
                    {/* High-Pressure Iron Treating Line to Wellhead */}
                    <path
                      d={`M 430 ${surfaceY - 22} L ${rigX + 24} ${surfaceY - 22}`}
                      fill="none"
                      stroke="#334155"
                      strokeWidth="4.2"
                    />
                    <path
                      d={`M 430 ${surfaceY - 22} L ${rigX + 24} ${surfaceY - 22}`}
                      fill="none"
                      stroke={phaseIdx === 2 || phaseIdx === 4 ? '#38bdf8' : '#64748b'}
                      strokeWidth="2.2"
                      strokeDasharray="6 5"
                      strokeDashoffset={phaseIdx === 2 || phaseIdx === 4 ? flowDashOffset : 0}
                    />
                    <text x="478" y={surfaceY - 52} textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight={700}>
                      Cementing Truck (Att. III)
                    </text>
                  </g>

                  {/* === FAR RIGHT: Detailed Wireline Logging Truck (Att. V) === */}
                  <g className="cursor-pointer" onClick={() => setInspect({ kind: 'wirelineUnit' })}>
                    {/* Main Logging Cabin Body */}
                    <rect
                      x="582"
                      y={surfaceY - 52}
                      width="94"
                      height="36"
                      rx="3"
                      fill={phaseIdx === 6 ? '#3b0764' : '#1e1b4b'}
                      stroke={phaseIdx === 6 ? '#d8b4fe' : '#818cf8'}
                      strokeWidth={phaseIdx === 6 ? 2 : 1.3}
                    />
                    {/* Operator Console Window (Lit screen glow!) */}
                    <rect x="634" y={surfaceY - 46} width="32" height="16" rx="2" fill="#0f172a" stroke="#a5b4fc" strokeWidth="0.9" />
                    <path d={`M 637 ${surfaceY - 38} L 642 ${surfaceY - 42} L 647 ${surfaceY - 35} L 653 ${surfaceY - 40} L 663 ${surfaceY - 36}`} fill="none" stroke="#34d399" strokeWidth="1.2" />
                    {/* Cutaway Hydraulic Winch Drum wrapped in metallic cable */}
                    <rect x="590" y={surfaceY - 46} width="36" height="24" rx="2" fill="#0f172a" stroke="#c4b5fd" strokeWidth="1" />
                    <circle cx="608" cy={surfaceY - 34} r="9" fill="#475569" stroke="#e9d5ff" strokeWidth="1.4" />
                    <circle cx="608" cy={surfaceY - 34} r="4" fill="#1e1b4b" stroke="#c4b5fd" strokeWidth="1" />
                    {/* Roof AC Unit & Truck Front Cab */}
                    <rect x="626" y={surfaceY - 57} width="20" height="5" rx="1" fill="#94a3b8" />
                    <path d={`M 676 ${surfaceY - 42} L 696 ${surfaceY - 42} L 703 ${surfaceY - 26} L 703 ${surfaceY - 16} L 676 ${surfaceY - 16} Z`} fill="#4f46e5" stroke="#c7d2fe" strokeWidth="1" />
                    <polygon points={`683,${surfaceY - 39} 694,${surfaceY - 39} 699,${surfaceY - 28} 683,${surfaceY - 28}`} fill="#0f172a" />
                    {[598, 616, 688].map((wx) => (
                      <g key={wx}>
                        <circle cx={wx} cy={surfaceY - 10} r="6.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
                        <circle cx={wx} cy={surfaceY - 10} r="2.5" fill="#94a3b8" />
                      </g>
                    ))}
                    <text x="642" y={surfaceY - 64} textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight={700}>
                      Wireline Unit (Att. V)
                    </text>
                    {/* Live Armored Cable Rig-Up to Derrick Sheave in P7 */}
                    {phaseIdx === 6 && (
                      <g>
                        <path
                          d={`M 608 ${surfaceY - 43} L ${rigX + 18} ${surfaceY - 52} L ${rigX} ${surfaceY - 188}`}
                          fill="none"
                          stroke="#e9d5ff"
                          strokeWidth="1.7"
                        />
                        <circle cx={rigX + 18} cy={surfaceY - 52} r="4" fill="#c4b5fd" stroke="#0f172a" strokeWidth="1" />
                      </g>
                    )}
                  </g>

                  {/* Executive Live Telemetry Plate in Upper Right Sky */}
                  <g>
                    <rect x="740" y="18" width="336" height="96" rx="10" fill="#09111f" fillOpacity="0.9" stroke="#334155" strokeWidth="1.2" />
                    <rect x="740" y="18" width="5" height="96" rx="2" fill={activePhase.color} />
                    <text x="756" y="39" fill="#34d399" fontSize="9.5" fontWeight={700} fontFamily="monospace">
                      BUCS-151H · BUZURGAN SOUTH DOME · PAD bs217h
                    </text>
                    <text x="756" y="61" fill="#ffffff" fontSize="13.5" fontWeight={700}>
                      {activePhase.code}: {activePhase.title}
                    </text>
                    <text x="756" y="81" fill="#cbd5e1" fontSize="10.5">
                      {activePhase.casingNote} · {activePhase.cementNote}
                    </text>
                    <text x="756" y="100" fill="#fbbf24" fontSize="9.8" fontFamily="monospace">
                      TD 4563.87 m MD / 3850.70 m TVD · Horizontal 360.27 m
                    </text>
                  </g>

                  <text x="16" y={surfaceY + 14} fill="#94a3b8" fontSize="9" fontFamily="monospace">
                    GL {BUCS151H_SURFACE_DATUM.glElevationM} m
                  </text>
                </g>
              )}

              {/* ================= SUBSURFACE GEOLOGICAL CUTAWAY ================= */}
              <rect x={padL} y={plotTopY} width={plotW} height={plotH} fill="#0b1120" />

              {/* Real Lithology-Textured Formation Layers */}
              {showFormations &&
                formationsNoTd.map((f) => {
                  const top = f.topTvdRtkb ?? 0;
                  const base = f.baseTvdRtkb ?? 3850.7;
                  if (base < tvdMin || top > tvdMax) return null;
                  const y1 = mapY(top);
                  const y2 = mapY(base);
                  const h = Math.max(3, y2 - y1);
                  const isSel = inspect.kind === 'formation' && inspect.id === f.id;
                  return (
                    <g
                      key={f.id}
                      className="cursor-pointer"
                      onClick={() => setInspect({ kind: 'formation', id: f.id })}
                    >
                      {/* Base geological rock color */}
                      <rect
                        x={padL}
                        y={y1}
                        width={plotW}
                        height={h}
                        fill={f.isMainTarget ? 'url(#mb21ReservoirGrad)' : f.color}
                        fillOpacity={f.isMainTarget ? 1 : isSel ? 0.42 : 0.25}
                      />
                      {/* Lithological texture overlay */}
                      <rect
                        x={padL}
                        y={y1}
                        width={plotW}
                        height={h}
                        fill={patternForLithology(f.patternId, f.isMainTarget)}
                        stroke={isSel ? '#38bdf8' : f.isMainTarget ? '#fbbf24' : f.accentBorder}
                        strokeWidth={isSel || f.isMainTarget ? 1.6 : 0.5}
                      />
                      {(h >= 12 || f.isMainTarget) && (
                        <text
                          x={padL + 8}
                          y={f.isMainTarget ? y1 + Math.max(9.5, h / 2 + 3) : y1 + Math.min(h / 2 + 3, h - 2)}
                          fill={f.isMainTarget ? '#fef08a' : '#e2e8f0'}
                          fontSize={f.isMainTarget ? '9.8' : '8.8'}
                          fontWeight={f.isMainTarget ? 700 : 500}
                        >
                          {f.isMainTarget
                            ? 'Mishrif MB21 PAY ZONE · Grainstone (3844.7–3850.7 m TVD)'
                            : f.shortName}
                        </text>
                      )}
                    </g>
                  );
                })}

              {/* Depth Axis Gridlines & Engineering Ruler */}
              {depthTicks.map((tvd) => {
                const y = mapY(tvd);
                return (
                  <g key={tvd}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#475569" strokeOpacity="0.45" strokeDasharray="3 6" strokeWidth="0.7" />
                    <line x1={padL - 5} y1={y} x2={padL} y2={y} stroke="#94a3b8" strokeWidth="1" />
                    <text x={padL - 9} y={y + 3} textAnchor="end" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                      {tvd === 3850.7 ? '3850.7' : tvd} m
                    </text>
                  </g>
                );
              })}

              {/* Planned Trajectory Reference Line */}
              <path
                d={plannedFullPath}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="4 5"
                strokeOpacity="0.4"
                pointerEvents="none"
              />

              {/* Textured Annular Cement Sheaths */}
              {showCement && (
                <g>
                  {hasCsg20 && !zoomReservoir && (
                    <path d={buildPath(0, 120, 4)} fill="none" stroke="url(#cmtTexture)" strokeWidth="38" />
                  )}
                  {hasCsg13 && !zoomReservoir && (
                    <>
                      <path d={buildPath(0, 2177.7, 10)} fill="none" stroke="url(#cementBody)" strokeOpacity="0.42" strokeWidth="29" />
                      <path d={buildPath(0, 2177.7, 10)} fill="none" stroke="url(#cmtTexture)" strokeWidth="29" />
                    </>
                  )}
                  {hasCsg958 && !zoomReservoir && (
                    <>
                      <path d={buildPath(0, 2826.3, 12)} fill="none" stroke="url(#cementBody)" strokeOpacity="0.45" strokeWidth="22" />
                      <path d={buildPath(0, 2826.3, 12)} fill="none" stroke="url(#cmtTexture)" strokeWidth="22" />
                    </>
                  )}
                  {hasLiner7 && (
                    <>
                      <path d={buildPath(zoomReservoir ? 3200 : 2676, 4201, 30)} fill="none" stroke="url(#cementBody)" strokeOpacity="0.48" strokeWidth={zoomReservoir ? 26 : 16} />
                      <path d={buildPath(zoomReservoir ? 3200 : 2676, 4201, 30)} fill="none" stroke="url(#cmtTexture)" strokeWidth={zoomReservoir ? 26 : 16} />
                    </>
                  )}
                </g>
              )}

              {/* Active Excavated Borehole Cavity */}
              {drilledMd > (zoomReservoir ? 3200 : 0) && (
                <path
                  d={activeDrilledPath}
                  fill="none"
                  stroke="#020617"
                  strokeWidth={zoomReservoir ? 16 : 10.5}
                  strokeLinecap="round"
                />
              )}

              {/* Concentric Multi-Layer Metallic Casing Strings + Shoes */}
              {hasCsg20 && !zoomReservoir && renderLayeredCasing(0, 120, 26, '#94a3b8', '#0f172a', 'csg-20')}
              {hasCsg13 && !zoomReservoir && renderLayeredCasing(0, 2177.7, 18.5, '#10b981', '#0f172a', 'csg-13-38')}
              {hasCsg958 && !zoomReservoir && renderLayeredCasing(0, 2826.3, 12.5, '#38bdf8', '#0f172a', 'csg-9-58-shoe')}
              {hasLiner7 && renderLayeredCasing(zoomReservoir ? 3200 : 2676, 4201, zoomReservoir ? 14.5 : 8.5, '#2dd4bf', '#0f172a', 'csg-7-liner')}

              {/* Slotted / Open-Hole 6" Horizontal Reservoir Lateral */}
              {hasOpenLat && (
                <g className="cursor-pointer" onClick={() => setInspect({ kind: 'hole', id: 'hole-6' })}>
                  <path
                    d={buildPath(4201, Math.min(4563.87, drilledMd), 24)}
                    fill="none"
                    stroke="#020617"
                    strokeWidth={zoomReservoir ? 14 : 9}
                  />
                  <path
                    d={buildPath(4201, Math.min(4563.87, drilledMd), 24)}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={zoomReservoir ? 10 : 6.2}
                    strokeDasharray="6 3"
                  />
                </g>
              )}

              {/* Animated Drillstring, Mud Flow & PDC Bit Assembly */}
              {showFlow && activePhase.mode === 'drilling' && drilledMd > 5 && (
                <g pointerEvents="none">
                  <path
                    d={activeDrilledPath}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth={zoomReservoir ? 3.2 : 2.1}
                  />
                  <path
                    d={activeDrilledPath}
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth={zoomReservoir ? 2 : 1.4}
                    strokeDasharray="5 7"
                    strokeDashoffset={flowDashOffset}
                  />
                  {/* Drill Bit / BHA Head */}
                  <circle cx={bitX} cy={bitY} r={zoomReservoir ? 11 : 7.5} fill="#f59e0b" fillOpacity="0.3" stroke="#fde047" strokeWidth="1.2" />
                  <polygon
                    points={`${bitX - 5},${bitY - 4} ${bitX + 5},${bitY - 4} ${bitX + 3},${bitY + 5} ${bitX - 3},${bitY + 5}`}
                    fill="#fbbf24"
                    stroke="#78350f"
                    strokeWidth="0.9"
                    transform={`rotate(${(animTick * 12) % 360},${bitX},${bitY})`}
                  />
                </g>
              )}

              {/* Cement Slurry Pulse Animation */}
              {showFlow && activePhase.mode === 'cementing' && (
                <path
                  d={buildPath(zoomReservoir ? 3200 : 0, Math.min(drilledMd, phaseIdx === 4 ? 4201 : 2826.3), 30)}
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth={zoomReservoir ? 4.5 : 3}
                  strokeDasharray="8 6"
                  strokeDashoffset={flowDashOffset}
                  pointerEvents="none"
                />
              )}

              {/* Golden Reservoir Hydrocarbon Influx Arrows when Completed */}
              {showFlow && activePhase.mode === 'complete' && (
                <g pointerEvents="none">
                  <path
                    d={buildPath(4203.59, 4563.87, 22)}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth={zoomReservoir ? 4.2 : 2.6}
                    strokeDasharray="6 6"
                    strokeDashoffset={-flowDashOffset}
                    filter="url(#amberGlow)"
                  />
                  {[4260, 4340, 4420, 4500].map((md) => {
                    const st = interpolateStationByMd(md);
                    const px = mapX(st.vsect);
                    const py = mapY(st.tvd);
                    return (
                      <g key={md} opacity={0.65 + 0.35 * Math.sin(animTick * 0.25 + md)}>
                        <line x1={px} y1={py + 18} x2={px} y2={py + 7} stroke="#fbbf24" strokeWidth="1.4" />
                        <line x1={px} y1={py - 18} x2={px} y2={py - 7} stroke="#fbbf24" strokeWidth="1.4" />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Detailed Multi-Sub Wireline Logging Tool String (Phase P7) */}
              {phaseIdx === 6 && (
                <g pointerEvents="none">
                  <path
                    d={buildPath(zoomReservoir ? 3200 : 0, wirelineMd, 34)}
                    fill="none"
                    stroke="#e9d5ff"
                    strokeWidth="1.9"
                  />
                  <g transform={`translate(${mapX(wirelineStation.vsect)},${mapY(wirelineStation.tvd)})`}>
                    <rect x="-4" y="-16" width="8" height="32" rx="3" fill="#a78bfa" stroke="#ffffff" strokeWidth="1" />
                    <rect x="-5.5" y="-5" width="11" height="8" rx="1" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.6" />
                    <line x1="-6" y1="10" x2="6" y2="10" stroke="#e9d5ff" strokeWidth="1.2" />
                    <text x="14" y="4" fill="#e9d5ff" fontSize="9.5" fontWeight={700} fontFamily="monospace">
                      WL Tool @ {wirelineMd.toFixed(0)} m
                    </text>
                  </g>
                </g>
              )}

              {/* Clean Engineering Callout Leader Lines */}
              {!zoomReservoir && (
                <g>
                  <g>
                    <line x1={mapX(dvSt.vsect) + 8} y1={mapY(dvSt.tvd)} x2={mapX(dvSt.vsect) + 46} y2={mapY(dvSt.tvd)} stroke="#38bdf8" strokeWidth="1" />
                    <rect x={mapX(dvSt.vsect) - 8} y={mapY(dvSt.tvd) - 4} width="16" height="8" rx="1" fill="#0284c7" stroke="#e0f2fe" strokeWidth="0.8" />
                    <text x={mapX(dvSt.vsect) + 52} y={mapY(dvSt.tvd) + 3} fill="#bae6fd" fontSize="9.2" fontWeight={600}>
                      DV Stage Collar @ 1900 m
                    </text>
                  </g>
                  <g>
                    <line x1={mapX(lhSt.vsect) + 8} y1={mapY(lhSt.tvd)} x2={mapX(lhSt.vsect) + 46} y2={mapY(lhSt.tvd)} stroke="#2dd4bf" strokeWidth="1" />
                    <rect x={mapX(lhSt.vsect) - 7} y={mapY(lhSt.tvd) - 5} width="14" height="10" rx="1" fill="#0d9488" stroke="#ccfbf1" strokeWidth="0.8" />
                    <text x={mapX(lhSt.vsect) + 52} y={mapY(lhSt.tvd) + 3} fill="#99f6e4" fontSize="9.2" fontWeight={600}>
                      7" Liner Hanger + Packer @ 2676 m
                    </text>
                  </g>
                </g>
              )}

              <g>
                <line x1={mapX(kopSt.vsect) + 5} y1={mapY(kopSt.tvd)} x2={mapX(kopSt.vsect) + 34} y2={mapY(kopSt.tvd)} stroke="#f8fafc" strokeWidth="0.9" />
                <circle cx={mapX(kopSt.vsect)} cy={mapY(kopSt.tvd)} r="4.5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
                <text x={mapX(kopSt.vsect) + 38} y={mapY(kopSt.tvd) + 3} fill="#f8fafc" fontSize="9.5" fontWeight={700}>
                  KOP 3350 m
                </text>
              </g>

              {/* T1 / T2 Target Bullseyes */}
              {showTargets &&
                BUCS151H_TARGETS.map((t) => {
                  const x = mapX(t.vsectM);
                  const y = mapY(t.tvdM);
                  return (
                    <g key={t.id} className="cursor-pointer" onClick={() => setInspect({ kind: 'target', id: t.id })}>
                      <circle cx={x} cy={y} r={zoomReservoir ? 10 : 7.5} fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                      <circle cx={x} cy={y} r={zoomReservoir ? 4.5 : 3.2} fill="#fef08a" />
                      <text x={x - (t.code === 'T2' ? 22 : 10)} y={y - 14} textAnchor="middle" fill="#fef08a" fontSize="10" fontWeight={700}>
                        {t.code} ({t.mdM} m)
                      </text>
                    </g>
                  );
                })}

              {/* Horizontal Section Axis */}
              {[0, 200, 400, 600, 800, 932.56].map((vs) => (
                <text key={vs} x={mapX(vs)} y={svgH - 22} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                  {Math.round(vs)} m
                </text>
              ))}
              <text x={padL + plotW / 2} y={svgH - 6} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight={700}>
                Horizontal Departure / Vertical Section (m)
              </text>
              <text x={padL - 9} y={plotTopY - 9} textAnchor="end" fill="#e2e8f0" fontSize="9.5" fontWeight={700}>
                TVD (RTKB)
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10.5px] text-slate-300">
            <div className="flex flex-wrap gap-3">
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-slate-400 inline-block" />20" Csg (120 m)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-emerald-500 inline-block" />13-3/8" Csg (2177.7 m)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-sky-400 inline-block" />9-5/8" Csg (2826.3 m)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-teal-400 inline-block" />7" Liner (2676–4201 m)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-amber-500 inline-block" />6" Lateral (MB21)</span>
            </div>
            <span className="text-slate-400 font-mono-tech">BUCS-151H Actual Planned Survey & Lithology</span>
          </div>
        </div>

        {/* Right Side Dock: Live Component Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold uppercase tracking-wider">
                {inspectPanel.tag}
              </span>
              <span className="text-[10px] text-slate-500">Live Inspector</span>
            </div>
            <h4 className="text-sm font-bold text-white leading-snug">{inspectPanel.title}</h4>
            <dl className="space-y-1.5 text-xs">
              {inspectPanel.rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 border-b border-slate-800/80 pb-1">
                  <dt className="text-slate-400 shrink-0">{k}</dt>
                  <dd className="text-slate-100 font-mono-tech text-right">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[11px] text-slate-300 bg-slate-950/75 border border-slate-800 rounded-xl p-2.5 leading-relaxed">
              {inspectPanel.note}
            </p>
            <button
              type="button"
              onClick={() => onSwitchModule(inspectPanel.jumpId)}
              className="w-full py-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/45 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{inspectPanel.jumpLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              Quick Inspect Systems
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
              <button type="button" onClick={() => setInspect({ kind: 'rig' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer text-left">Rig 70DB</button>
              <button type="button" onClick={() => setInspect({ kind: 'mudSystem' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-200 cursor-pointer text-left">Mud Tanks</button>
              <button type="button" onClick={() => setInspect({ kind: 'cementUnit' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-200 cursor-pointer text-left">Cement Truck</button>
              <button type="button" onClick={() => setInspect({ kind: 'wirelineUnit' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-violet-200 cursor-pointer text-left">Wireline Truck</button>
              <button type="button" onClick={() => setInspect({ kind: 'bop' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-200 cursor-pointer text-left">BOP / H2S</button>
              <button type="button" onClick={() => setInspect({ kind: 'casing', id: 'csg-7-liner' })} className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 cursor-pointer text-left">7" Liner</button>
              <button type="button" onClick={() => setInspect({ kind: 'formation', id: 'mishrif-mb21' })} className="px-2 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 cursor-pointer text-left">MB21 Pay</button>
              <button type="button" onClick={() => setInspect({ kind: 'target', id: 't2' })} className="px-2 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 cursor-pointer text-left">T2 / TD</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
