import { CONFIG } from '../config.js';

/* Per-beat activation windows. Copied from config so a beat can override them
   without ever mutating the shared parameter set. */
const NORMAL_ATRIAL = { on: 0.864, duration: 0.156, wOn: 0.018, wOff: 0.018 };
const NORMAL_VENTRICULAR = { on: 0.020, duration: 0.362, wOn: 0.024, wOff: 0.029 };

function wrap(x) {
  return ((x % 1) + 1) % 1;
}

function cloneWindow(w, onOverride) {
  return {
    on: onOverride === undefined ? w.on : wrap(onOverride),
    duration: w.duration,
    wOn: w.wOn,
    wOff: w.wOff
  };
}

/* The rhythm controller decides, one beat at a time:
     - how long the beat lasts (RR interval)
     - whether the atria contract
     - whether the ventricles contract
     - where the P wave sits, and whether there is one at all
     - how strong the contraction is

   It replaces the assumption that every beat is identical. */
export function createRhythmController() {
  let mode = 'sinus';
  let beatIndex = 0;
  let wenckebachStep = 0;
  let pvcCounter = 0;
  let driftPhase = 0.0;

  /* Deterministic LCG. A simulation that changes every run cannot be tested,
     so the "irregularity" of AFib is reproducible. */
  let seed = 20260101;
  function random() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  function setMode(m) {
    mode = m;
    beatIndex = 0;
    wenckebachStep = 0;
    pvcCounter = 0;
    driftPhase = 0.0;
    seed = 20260101;
  }

  /* targetHeartRate comes from the autonomic loop. In sinus rhythm it is
     obeyed; in every other mode the rhythm overrides it, which is the whole
     point -- a diseased conduction system does not listen to the baroreflex. */
  function nextBeat(targetHeartRate) {
    beatIndex++;

    if (mode === 'afib') {
      /* Atrial fibrillation: the atria quiver instead of contracting, so there
         is no P wave and no atrial kick. The AV node is bombarded irregularly,
         which is what makes the ventricular response irregularly irregular. */
      const rr = 0.55 + random() * 0.45;
      return {
        rr,
        timing: { atrial: null, ventricular: cloneWindow(NORMAL_VENTRICULAR) },
        pPhases: [],
        fWave: true,
        contractilityScale: 0.94,
        label: 'Atrial fibrillation',
        atrialActive: false,
        ventricularActive: true
      };
    }

    if (mode === 'avBlockFirstDegree') {
      /* Every P wave is conducted, but slowly: PR > 200 ms. */
      const rr = 60 / targetHeartRate;
      const atrialOn = wrap(NORMAL_ATRIAL.on - 0.12);
      return {
        rr,
        timing: {
          atrial: cloneWindow(NORMAL_ATRIAL, atrialOn),
          ventricular: cloneWindow(NORMAL_VENTRICULAR)
        },
        pPhases: [wrap(atrialOn - CONFIG.conduction.atrialSpread)],
        fWave: false,
        contractilityScale: 1,
        label: 'First-degree AV block',
        atrialActive: true,
        ventricularActive: true
      };
    }

    if (mode === 'avBlockWenckebach') {
      /* Second degree, Mobitz I: the PR interval lengthens beat after beat
         until one P wave is not conducted at all and a QRS is dropped. */
      const rr = 60 / targetHeartRate;
      wenckebachStep = (wenckebachStep + 1) % 4;

      if (wenckebachStep === 0) {
        return {
          rr,
          timing: { atrial: cloneWindow(NORMAL_ATRIAL), ventricular: null },
          pPhases: [wrap(NORMAL_ATRIAL.on - CONFIG.conduction.atrialSpread)],
          fWave: false,
          contractilityScale: 0,
          label: 'Wenckebach: dropped beat',
          atrialActive: true,
          ventricularActive: false
        };
      }

      const extra = 0.045 * wenckebachStep;
      const atrialOn = wrap(NORMAL_ATRIAL.on - extra);
      return {
        rr,
        timing: {
          atrial: cloneWindow(NORMAL_ATRIAL, atrialOn),
          ventricular: cloneWindow(NORMAL_VENTRICULAR)
        },
        pPhases: [wrap(atrialOn - CONFIG.conduction.atrialSpread)],
        fWave: false,
        contractilityScale: 1,
        label: 'Wenckebach: PR ' + Math.round((0.192 + extra) * rr * 1000) + ' ms',
        atrialActive: true,
        ventricularActive: true
      };
    }

    if (mode === 'avBlockComplete') {
      /* Third degree: atria and ventricles are completely dissociated. The
         atria march at their own rate, the ventricles escape at a slow
         idioventricular rate, and the two drift in and out of phase. */
      const ventricularRate = 40;
      const rr = 60 / ventricularRate;
      const atrialIntervalPhase = (60 / 75) / rr;

      driftPhase = wrap(driftPhase + atrialIntervalPhase);
      const pPhases = [];
      let p = driftPhase;
      for (let i = 0; i < 2; i++) {
        if (p < 0.94) pPhases.push(wrap(p));
        p = wrap(p + atrialIntervalPhase);
      }

      return {
        rr,
        timing: {
          atrial: { on: wrap(driftPhase - CONFIG.conduction.atrialSpread), duration: 0.156, wOn: 0.018, wOff: 0.018 },
          ventricular: cloneWindow(NORMAL_VENTRICULAR)
        },
        pPhases,
        fWave: false,
        contractilityScale: 0.85,
        label: 'Complete heart block',
        atrialActive: true,
        ventricularActive: true
      };
    }

    if (mode === 'pvc') {
      /* Premature ventricular contractions: every fifth beat fires from an
         ectopic focus in the ventricle before the SA node is ready. No P wave,
         and a compensatory pause follows. */
      pvcCounter = (pvcCounter + 1) % 5;

      if (pvcCounter === 0) {
        const rr = 0.42;
        return {
          rr,
          timing: { atrial: null, ventricular: cloneWindow(NORMAL_VENTRICULAR, 0.0) },
          pPhases: [],
          fWave: false,
          contractilityScale: 0.75,
          label: 'Premature ventricular contraction',
          atrialActive: false,
          ventricularActive: true
        };
      }

      const compensatory = pvcCounter === 1 ? 1.45 : 1.0;
      const rr = (60 / targetHeartRate) * compensatory;
      return {
        rr,
        timing: {
          atrial: cloneWindow(NORMAL_ATRIAL),
          ventricular: cloneWindow(NORMAL_VENTRICULAR)
        },
        pPhases: [wrap(NORMAL_ATRIAL.on - CONFIG.conduction.atrialSpread)],
        fWave: false,
        contractilityScale: 1,
        label: 'Sinus beat',
        atrialActive: true,
        ventricularActive: true
      };
    }

    // sinus rhythm
    const rr = 60 / targetHeartRate;
    return {
      rr,
      timing: {
        atrial: cloneWindow(NORMAL_ATRIAL),
        ventricular: cloneWindow(NORMAL_VENTRICULAR)
      },
      pPhases: [wrap(NORMAL_ATRIAL.on - CONFIG.conduction.atrialSpread)],
      fWave: false,
      contractilityScale: 1,
      label: 'Sinus rhythm',
      atrialActive: true,
      ventricularActive: true
    };
  }

  return {
    nextBeat,
    setMode,
    mode: () => mode,
    beats: () => beatIndex
  };
}

export const RHYTHM_MODES = [
  'sinus',
  'afib',
  'avBlockFirstDegree',
  'avBlockWenckebach',
  'avBlockComplete',
  'pvc'
];
