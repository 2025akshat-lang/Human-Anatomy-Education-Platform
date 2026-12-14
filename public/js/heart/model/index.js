import { CONFIG } from './config.js';
import { createEngine } from './engine.js';
import { SCENARIOS } from './control/scenarios.js';
import { RHYTHM_MODES } from './rhythm/rhythm-controller.js';
import { pathologyNames } from './pathology/pathologies.js';
import { createTissueEcg } from './electrophysiology/tissue/ecg-bridge.js';

let engine = null;
let sex = 'male';
let settled = false;
let lastFrame = null;

function ensure() {
  if (!engine) engine = createEngine();
  if (!settled) {
    engine.settle(CONFIG.solver.settleCycles);
    settled = true;
  }
  return engine;
}

export const HeartSim = {
  state() {
    const e = ensure();
    // advance by the real time since the last frame (capped, so a hidden tab does not stall the page)
    const now = performance.now() / 1000;
    const seconds = lastFrame === null ? 0 : Math.min(now - lastFrame, 0.1);
    lastFrame = now;
    const n = Math.max(1, Math.round(seconds / CONFIG.solver.dt));
    for (let i = 0; i < n; i++) e.step(CONFIG.solver.dt);
    return e.snapshot();
  },

  show() { return this.state(); },

  advance(seconds) {
    const e = ensure();
    const n = Math.round(seconds / CONFIG.solver.dt);
    for (let i = 0; i < n; i++) e.step(CONFIG.solver.dt);
    return e.snapshot();
  },

  setScenario(name, settleSeconds) {
    const e = ensure();
    e.setScenario(name);
    const secs = settleSeconds === undefined ? 45 : settleSeconds;
    const n = Math.round(secs / CONFIG.solver.dt);
    for (let i = 0; i < n; i++) e.step(CONFIG.solver.dt);
    return e.snapshot();
  },

  setRhythm(mode, settleSeconds) {
    const e = ensure();
    e.setRhythm(mode);
    const secs = settleSeconds === undefined ? 25 : settleSeconds;
    const n = Math.round(secs / CONFIG.solver.dt);
    for (let i = 0; i < n; i++) e.step(CONFIG.solver.dt);
    return e.snapshot();
  },

  setPathology(name, settleSeconds) {
    const e = ensure();
    e.setPathology(name);
    const secs = settleSeconds === undefined ? 40 : settleSeconds;
    const n = Math.round(secs / CONFIG.solver.dt);
    for (let i = 0; i < n; i++) e.step(CONFIG.solver.dt);
    return e.snapshot();
  },

  /* Compute one beat on the reaction-diffusion solver and use its ECG from
     then on. This blocks for roughly a second -- call it from a loading state,
     not from the animation loop. */
  enableTissueEcg(options) {
    const source = createTissueEcg(options);
    ensure().setTissueEcg(source);
    return source;
  },

  disableTissueEcg() {
    ensure().setTissueEcg(null);
    return true;
  },

  tissueEcg() {
    const e = ensure();
    return e.snapshot().ecgSource === 'tissue';
  },

  rhythms() { return RHYTHM_MODES.slice(); },
  pathologies() { return pathologyNames(); },
  beatLog() { return ensure().beatLog(); },
  scenarios() { return Object.keys(SCENARIOS); },

  setAutonomicEnabled(v) { ensure().setAutonomicEnabled(v); },

  setSex(s) {
    const next = (s === 'female' || s === 'pregnancy') ? 'female' : 'male';
    if (next === sex && engine) return;
    sex = next;
    engine = null;
    settled = false;
    ensure();
  },

  bpm() { return CONFIG.rate[sex]; },

  cycle(hz) {
    const e = ensure();
    e.setAutonomicEnabled(false);
    const rate = hz || CONFIG.solver.sampleHz;
    const T = e.period();
    const n = Math.round(T * rate);
    const dt = T / n;
    const out = [];
    for (let i = 0; i < n; i++) {
      const steps = Math.max(1, Math.round(dt / CONFIG.solver.dt));
      for (let j = 0; j < steps; j++) e.step(CONFIG.solver.dt);
      out.push(e.snapshot());
    }
    e.setAutonomicEnabled(true);
    return out;
  },

  config: CONFIG
};

export default HeartSim;
