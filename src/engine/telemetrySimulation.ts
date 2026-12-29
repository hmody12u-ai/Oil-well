import { SIMULATION_SCENARIOS } from '../data/bucs151hData';
import type {
  ScenarioId,
  SimulationScenario,
  SimulationSnapshot,
  SimulationStatus,
  TelemetrySample,
  TrendDirection,
} from '../types/module01';

const MAX_HISTORY_POINTS = 64;
const SAMPLE_INTERVAL_SEC = 0.5;

/**
 * Controlled educational simulation data model.
 * All outputs generated here are explicitly SIMULATED demonstration values
 * and never represent actual BUCS-151H field measurements.
 */
export class TelemetrySimulationEngine {
  status: SimulationStatus = 'running';
  elapsedSec = 0;
  speed = 1;
  scenarioId: ScenarioId = 'circulation';

  temperatureC = 37.5;
  pressurePsi = 620;
  flowGpm = 220;
  pitLevelPct = 74;
  trajectoryProgress = 0.14;

  tempTrend: TrendDirection = 'rising';
  pressureTrend: TrendDirection = 'rising';
  lastEventMessage = 'Initial demo start: Normal Mud Circulation scenario active (simulated warming).';

  history: TelemetrySample[] = [];
  private sampleAccumulator = 0;
  private pendingEventTag: string | undefined = 'Start: Normal';

  constructor() {
    this.seedInitialHistory();
  }

  getScenario(id: ScenarioId = this.scenarioId): SimulationScenario {
    return SIMULATION_SCENARIOS.find((s) => s.id === id) ?? SIMULATION_SCENARIOS[1];
  }

  private seedInitialHistory(): void {
    this.history = [];
    const points = 16;
    const scenario = this.getScenario('circulation');
    let temp = 35.0;
    let press = 420;
    let flow = 160;
    let pit = 75.5;
    for (let i = points; i >= 1; i--) {
      const t = Math.max(0, -i * SAMPLE_INTERVAL_SEC);
      temp += (scenario.targetTempC - temp) * 0.12;
      press += (scenario.targetPressurePsi - press) * 0.16;
      flow += (scenario.targetFlowGpm - flow) * 0.18;
      pit += (scenario.targetPitLevelPct - pit) * 0.14;
      this.history.push({
        timeSec: Number(t.toFixed(1)),
        temperatureC: Number(temp.toFixed(2)),
        pressurePsi: Number(press.toFixed(0)),
        flowGpm: Number(flow.toFixed(0)),
        pitLevelPct: Number(pit.toFixed(1)),
      });
    }
    this.temperatureC = temp;
    this.pressurePsi = press;
    this.flowGpm = flow;
    this.pitLevelPct = pit;
    this.elapsedSec = 0;
    this.sampleAccumulator = 0;
    this.pendingEventTag = 'Normal';
  }

  start(): void {
    if (this.status === 'idle') {
      this.pendingEventTag = 'Started';
      this.lastEventMessage = `Simulation started — ${this.getScenario().eventReason}`;
    }
    this.status = 'running';
  }

  pause(): void {
    if (this.status === 'running') {
      this.status = 'paused';
      this.lastEventMessage = 'Simulation paused by user — values held for inspection.';
    }
  }

  resume(): void {
    if (this.status === 'paused' || this.status === 'idle') {
      this.status = 'running';
      this.lastEventMessage = `Simulation resumed — ${this.getScenario().eventReason}`;
    }
  }

  reset(): void {
    this.scenarioId = 'baseline';
    this.speed = 1;
    this.status = 'running';
    this.temperatureC = 34.5;
    this.pressurePsi = 185;
    this.flowGpm = 110;
    this.pitLevelPct = 76;
    this.trajectoryProgress = 0;
    this.tempTrend = 'stable';
    this.pressureTrend = 'stable';
    this.elapsedSec = 0;
    this.sampleAccumulator = 0;
    this.pendingEventTag = 'Reset';
    this.lastEventMessage = 'Simulation reset to Baseline Surface Idle (simulated equilibrium).';
    this.history = [
      {
        timeSec: 0,
        temperatureC: 34.5,
        pressurePsi: 185,
        flowGpm: 110,
        pitLevelPct: 76,
        eventTag: 'Reset',
      },
    ];
  }

  setSpeed(speed: number): void {
    this.speed = speed;
    this.lastEventMessage = `Simulation speed adjusted to ${speed}x (${this.getScenario().shortLabel}).`;
  }

  setScenario(id: ScenarioId): void {
    this.scenarioId = id;
    const scenario = this.getScenario(id);
    this.pendingEventTag = scenario.shortLabel;
    this.lastEventMessage = scenario.eventReason;
    if (this.status === 'idle') {
      this.status = 'running';
    }
  }

  update(rawDt: number): void {
    if (this.status !== 'running') return;
    const dt = Math.min(0.05, rawDt) * this.speed;
    this.elapsedSec += dt;

    const scenario = this.getScenario();

    // Gentle deterministic harmonic oscillation around scenario target (never random jitter)
    const harmonic = Math.sin(this.elapsedSec * 0.9) * 0.35 + Math.cos(this.elapsedSec * 0.37) * 0.2;
    const tempTarget = scenario.targetTempC + harmonic;
    const pressTarget = scenario.targetPressurePsi + Math.sin(this.elapsedSec * 1.45) * (scenario.id === 'high_rate' ? 42 : 18);
    const flowTarget = scenario.targetFlowGpm + Math.sin(this.elapsedSec * 1.2) * 8;
    const pitTarget = scenario.targetPitLevelPct + Math.cos(this.elapsedSec * 0.65) * 1.3;

    const prevTemp = this.temperatureC;
    const prevPress = this.pressurePsi;

    const tempAlpha = 1 - Math.exp(-scenario.tempResponseRate * 2.2 * dt);
    const pressAlpha = 1 - Math.exp(-0.85 * dt);
    const flowAlpha = 1 - Math.exp(-1.1 * dt);
    const pitAlpha = 1 - Math.exp(-0.45 * dt);

    this.temperatureC += (tempTarget - this.temperatureC) * tempAlpha;
    this.pressurePsi += (pressTarget - this.pressurePsi) * pressAlpha;
    this.flowGpm += (flowTarget - this.flowGpm) * flowAlpha;
    this.pitLevelPct += (pitTarget - this.pitLevelPct) * pitAlpha;

    const tempDeltaRate = (this.temperatureC - prevTemp) / Math.max(0.001, dt);
    if (tempDeltaRate > 0.35) this.tempTrend = 'rising';
    else if (tempDeltaRate < -0.35) this.tempTrend = 'falling';
    else this.tempTrend = 'stable';

    const pressDeltaRate = (this.pressurePsi - prevPress) / Math.max(0.001, dt);
    if (pressDeltaRate > 12) this.pressureTrend = 'rising';
    else if (pressDeltaRate < -12) this.pressureTrend = 'falling';
    else this.pressureTrend = 'stable';

    // Illustrative well profile progression (cycles smoothly without implying live drilling)
    const progressRate = 0.042 * scenario.pumpSpeedFactor;
    this.trajectoryProgress = (this.trajectoryProgress + progressRate * dt) % 1;

    this.sampleAccumulator += dt;
    if (this.sampleAccumulator >= SAMPLE_INTERVAL_SEC) {
      this.sampleAccumulator = 0;
      this.history.push({
        timeSec: Number(this.elapsedSec.toFixed(1)),
        temperatureC: Number(this.temperatureC.toFixed(2)),
        pressurePsi: Number(this.pressurePsi.toFixed(0)),
        flowGpm: Number(this.flowGpm.toFixed(0)),
        pitLevelPct: Number(this.pitLevelPct.toFixed(1)),
        eventTag: this.pendingEventTag,
      });
      this.pendingEventTag = undefined;
      if (this.history.length > MAX_HISTORY_POINTS) {
        this.history.shift();
      }
    }
  }

  getSnapshot(): SimulationSnapshot {
    let systemStatusLabel: SimulationSnapshot['systemStatusLabel'] = 'Nominal';
    if (this.status === 'idle') systemStatusLabel = 'Idle';
    else if (this.scenarioId === 'high_rate' || this.temperatureC >= 58) systemStatusLabel = 'Elevated';
    else if (this.scenarioId === 'cooling') systemStatusLabel = 'Cooling';

    return {
      status: this.status,
      elapsedSec: this.elapsedSec,
      speed: this.speed,
      scenarioId: this.scenarioId,
      temperatureC: this.temperatureC,
      tempTrend: this.tempTrend,
      pressurePsi: this.pressurePsi,
      pressureTrend: this.pressureTrend,
      flowGpm: this.flowGpm,
      pitLevelPct: this.pitLevelPct,
      trajectoryProgress: this.trajectoryProgress,
      lastEventMessage: this.lastEventMessage,
      systemStatusLabel,
      history: this.history.slice(),
    };
  }
}
