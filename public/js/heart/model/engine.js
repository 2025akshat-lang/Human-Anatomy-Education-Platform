import { CONFIG, STATE_SIZE, IDX } from './config.js';
import { derivatives, flows, bloodVolume } from './physics/haemodynamics.js';
import { rk4Step } from './physics/rk4.js';
import { conductionTimeline, wavefrontProgress } from './electrophysiology/conduction.js';
import { ecgLimbLeads, ecgLeadII } from './electrophysiology/ecg.js';
import { saNodePotential } from './electrophysiology/sa-node.js';
import { sarcomereLength, tension } from './cellular/sarcomere.js';
import { coronaryFlow } from './coronary/coronary-flow.js';
import { intrathoracicPressure } from './control/respiratory.js';
import { detectSoundEvents } from './sound/heart-sounds.js';
import { createAutonomicController } from './control/autonomic-controller.js';
import { createRhythmController } from './rhythm/rhythm-controller.js';
import { getScenario } from './control/scenarios.js';
import { getPathology } from './pathology/pathologies.js';

export function createEngine() {
  let T = 60 / CONFIG.rate.male;
  let t = 0;
  let cycleStart = 0;
  let y = new Float64Array(CONFIG.initial);
  let prevFlows = null;

  const controller = createAutonomicController();
  const rhythm = createRhythmController();
  let scenario = getScenario('rest');
  let pathology = getPathology('none');
  let mods = { contractility: 1, systemicResistance: 1, venousTone: 1 };
  let autonomic = null;
  let beat = null;
  let beatLog = [];
  let tissueEcg = null;

  let paoSum = 0, paoCount = 0;
  const ctx = { T, cycleStart, mods };

  const deriv = (tt, yy, out) => derivatives(tt, yy, out, ctx);

  function initialise(scale) {
    const s = scale === undefined ? 1 : scale;
    y = new Float64Array(CONFIG.initial);
    if (s !== 1) {
      for (let i = 0; i < 8; i++) y[i] *= s;
    }
    t = 0; cycleStart = 0;
    T = 60 / CONFIG.rate.male;
    prevFlows = null;
    beat = null;
    beatLog = [];
    paoSum = 0; paoCount = 0;
    mods = { contractility: 1, systemicResistance: 1, venousTone: 1 };
  }

  function beginBeat(meanPao) {
    const eff = controller.update(meanPao, T, t);
    autonomic = eff;

    const plan = rhythm.nextBeat(eff.heartRate);
    beat = plan;

    T = plan.rr;
    mods = {
      contractility: eff.contractility * plan.contractilityScale * pathology.contractilityScale,
      systemicResistance: eff.systemicResistance,
      venousTone: eff.venousTone,
      timing: plan.timing,
      valveResistance: pathology.valveResistance,
      valveLeak: pathology.valveLeak,
      chamber: pathology.chamber
    };
    cycleStart = t;

    beatLog.push({
      index: beatLog.length,
      rr: plan.rr,
      label: plan.label,
      ventricularActive: plan.ventricularActive,
      atrialActive: plan.atrialActive
    });
    if (beatLog.length > 200) beatLog.shift();
  }

  function step(dt) {
    if (!beat) beginBeat(y[IDX.P_ao]);

    ctx.T = T; ctx.cycleStart = cycleStart; ctx.mods = mods;
    rk4Step(t, y, dt, STATE_SIZE, deriv);
    t += dt;

    paoSum += y[IDX.P_ao];
    paoCount++;

    if (t - cycleStart >= T) {
      const meanPao = paoSum / paoCount;
      paoSum = 0; paoCount = 0;
      beginBeat(meanPao);
    }
  }

  function settle(cycles) {
    for (let c = 0; c < cycles; c++) {
      const n = Math.max(1, Math.round(T / CONFIG.solver.dt));
      for (let i = 0; i < n; i++) step(CONFIG.solver.dt);
    }
  }

  function setScenario(name) {
    scenario = getScenario(name);
    controller.setScenario(scenario);
    controller.reset();
    initialise(scenario.bloodVolumeScale);
  }

  function setRhythm(mode) {
    rhythm.setMode(mode);
    initialise(1);
  }

  function setPathology(name) {
    pathology = getPathology(name);
    initialise(1);
  }

  function setAutonomicEnabled(v) { controller.setEnabled(v); }

  /* Swap the ECG source. Passing null restores the fitted dipole. */
  function setTissueEcg(source) { tissueEcg = source || null; }

  function snapshot() {
    const tc = t - cycleStart;
    const phase = tc / T;
    const f = flows(y, phase, mods);
    const cp = f.cp;
    const sl = sarcomereLength(y[IDX.V_lv]);
    const sounds = prevFlows ? detectSoundEvents(prevFlows, f, tc) : [];
    prevFlows = f;

    const features = {
      pPhases: beat ? beat.pPhases : undefined,
      fWave: beat ? beat.fWave : false
    };

    const conduction = conductionTimeline();
    if (beat) {
      if (!beat.pPhases || beat.pPhases.length === 0) {
        conduction.prInterval = null;
      } else if (beat.timing.ventricular) {
        const pOn = beat.pPhases[0];
        const vOn = beat.timing.ventricular.on;
        conduction.prInterval = ((vOn - pOn) % 1 + 1) % 1;
      } else {
        conduction.prInterval = null;
      }
    }

    let murmur = null;
    if (pathology.murmur) {
      const inSystole = phase > 0.02 && phase < 0.42;
      const inDiastole = phase > 0.42 && phase < 0.95;
      const active = (pathology.murmur.phase === 'systolic' && inSystole)
                  || (pathology.murmur.phase === 'diastolic' && inDiastole);
      if (active) {
        murmur = {
          phase: pathology.murmur.phase,
          character: pathology.murmur.character,
          cause: pathology.murmur.cause
        };
      }
    }

    /* ECG source: the PDE trace when one is attached, the fitted dipole
       otherwise. The flag travels with the snapshot so the view can label
       which one it is showing. */
    const ecg = tissueEcg ? tissueEcg.at(phase) : ecgLimbLeads(phase, features);

    return {
      t, tc, phase, T,
      heartRate: 60 / T,
      phaseName: phaseName(phase),
      rhythm: beat ? beat.label : 'Sinus rhythm',
      rhythmMode: rhythm.mode(),
      ventricularActive: beat ? beat.ventricularActive : true,
      atrialActive: beat ? beat.atrialActive : true,
      pathology: pathology.label,
      murmur,

      P_la: cp.P_la, P_lv: cp.P_lv, P_ra: cp.P_ra, P_rv: cp.P_rv,
      P_ao: y[4], P_pa: y[6], P_sv: y[5], P_pv: y[7],
      V_la: y[0], V_lv: y[1], V_ra: y[2], V_rv: y[3],
      Q_mi: f.Q_mi, Q_ao: f.Q_ao, Q_tc: f.Q_tc, Q_po: f.Q_po,
      Q_sys: f.Q_sys,

      e_a: cp.ea, e_v: cp.ev,
      saNode_mV: saNodePotential(phase),
      ecg,
      ecgLeadII: ecg.II,
      ecgSource: tissueEcg ? 'tissue' : 'dipole',
      conduction,
      wavefront: wavefrontProgress(phase),

      Ca: y[IDX.Ca],
      crossbridge: y[IDX.xb],
      sarcomere_um: sl,
      tension_kPa: tension(y[IDX.xb], sl),

      coronaryLeft: coronaryFlow(y[4], cp.P_lv, 'left'),
      coronaryRight: coronaryFlow(y[4], cp.P_rv, 'right'),

      intrathoracic_mmHg: intrathoracicPressure(t),

      autonomic: autonomic
        ? {
            sympathetic: autonomic.sympathetic,
            parasympathetic: autonomic.parasympathetic,
            baroreceptorFiring: autonomic.baroreceptorFiring,
            contractility: autonomic.contractility,
            systemicResistance: autonomic.systemicResistance
          }
        : null,

      valves: {
        mitral: f.Q_mi > 0.5,
        tricuspid: f.Q_tc > 0.5,
        aortic: f.Q_ao > 0.5,
        pulmonary: f.Q_po > 0.5
      },
      sounds,
      bloodVolume_mL: bloodVolume(y),
      scenario: scenario.label
    };
  }

  function phaseName(phase) {
    if (phase < 0.021) return 'Isovolumetric contraction';
    if (phase < 0.300) return 'Ejection';
    if (phase < 0.504) return 'Isovolumetric relaxation';
    if (phase < 0.864) return 'Filling';
    if (phase < 1.000) return 'Atrial systole';
    return 'Isovolumetric contraction';
  }

  function reset() {
    setScenario('rest');
    initialise(1);
  }

  return {
    step, settle, snapshot, setScenario, setRhythm, setPathology,
    setAutonomicEnabled, setTissueEcg, reset,
    beatLog: () => beatLog,
    state: () => y, time: () => t, period: () => T
  };
}
