import * as m0 from '../../../staging/patch15/public/js/models/baroreceptor-engine.js';
import * as m1 from '../../../staging/patch15/public/js/models/blood-pressure-engine.js';
import * as m2 from '../../../staging/patch15/public/js/models/cardiac-arrhythmia-engine.js';
import * as m3 from '../../../staging/patch15/public/js/models/cardiac-ca-oscillation-engine.js';
import * as m4 from '../../../staging/patch15/public/js/models/cardiac-reentry-engine.js';
import * as m5 from '../../../staging/patch15/public/js/models/cardiac-spiral-engine.js';
import * as m6 from '../../../staging/patch15/public/js/models/connectome-engine.js';
import * as m7 from '../../../staging/patch15/public/js/models/defibrillation-engine.js';
import * as m8 from '../../../staging/patch15/public/js/models/enzyme-network-engine.js';
import * as m9 from '../../../staging/patch15/public/js/models/excitable-tissue-rd-engine.js';
import * as m10 from '../../../staging/patch15/public/js/models/fhn-rd-engine.js';
import * as m11 from '../../../staging/patch15/public/js/models/glucose-insulin-engine.js';
import * as m12 from '../../../staging/patch15/public/js/models/hh-network-engine.js';
import * as m13 from '../../../staging/patch15/public/js/models/hormonal-circadian-engine.js';
import * as m14 from '../../../staging/patch15/public/js/models/hpa-axis-engine.js';
import * as m15 from '../../../staging/patch15/public/js/models/intracellular-ca-wave-engine.js';
import * as m16 from '../../../staging/patch15/public/js/models/jansen-rit-engine.js';
import * as m17 from '../../../staging/patch15/public/js/models/kuramoto-engine.js';
import * as m18 from '../../../staging/patch15/public/js/models/metabolic-flux-engine.js';
import * as m19 from '../../../staging/patch15/public/js/models/morris-lecar-engine.js';
import * as m20 from '../../../staging/patch15/public/js/models/multiscale-grn-engine.js';
import * as m21 from '../../../staging/patch15/public/js/models/neural-field-engine.js';
import * as m22 from '../../../staging/patch15/public/js/models/nonlinear-eeg-engine.js';
import * as m23 from '../../../staging/patch15/public/js/models/oxygen-hb-engine.js';
import * as m24 from '../../../staging/patch15/public/js/models/pulmonary-gas-exchange-engine.js';
import * as m25 from '../../../staging/patch15/public/js/models/raas-engine.js';
import * as m26 from '../../../staging/patch15/public/js/models/respiratory-rhythm-engine.js';
import * as m27 from '../../../staging/patch15/public/js/models/vf-wave-engine.js';
import * as m28 from '../../../staging/patch15/public/js/models/wilson-cowan-engine.js';

export const PATCH15_MODULES = {
  "baroreceptor": m0,
  "blood-pressure": m1,
  "cardiac-arrhythmia": m2,
  "cardiac-ca-oscillation": m3,
  "cardiac-reentry": m4,
  "cardiac-spiral": m5,
  "connectome": m6,
  "defibrillation": m7,
  "enzyme-network": m8,
  "excitable-tissue-rd": m9,
  "fhn-rd": m10,
  "glucose-insulin": m11,
  "hh-network": m12,
  "hormonal-circadian": m13,
  "hpa-axis": m14,
  "intracellular-ca-wave": m15,
  "jansen-rit": m16,
  "kuramoto": m17,
  "metabolic-flux": m18,
  "morris-lecar": m19,
  "multiscale-grn": m20,
  "neural-field": m21,
  "nonlinear-eeg": m22,
  "oxygen-hb": m23,
  "pulmonary-gas-exchange": m24,
  "raas": m25,
  "respiratory-rhythm": m26,
  "vf-wave": m27,
  "wilson-cowan": m28
};

export function listPatch15Engines() {
  return Object.keys(PATCH15_MODULES);
}

export function createPatch15Engine(key, opts = {}) {
  const mod = PATCH15_MODULES[key];
  if (mod === undefined) return null;
  const fnName = Object.keys(mod).find(k => k.startsWith("create") && typeof mod[k] === "function");
  if (fnName) return mod[fnName](opts);
  if (mod.default && typeof mod.default === "object") {
    const dFn = Object.keys(mod.default).find(k => k.startsWith("create") && typeof mod.default[k] === "function");
    if (dFn) return mod.default[dFn](opts);
  }
  return mod;
}

if (typeof window !== "undefined") {
  window.Patch15All = { PATCH15_MODULES, listPatch15Engines, createPatch15Engine };
}
