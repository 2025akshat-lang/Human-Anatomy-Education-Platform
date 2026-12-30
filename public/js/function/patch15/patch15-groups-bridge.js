import { createPatch15Engine, PATCH15_MODULES } from './patch15-all-bridge.js';

export const PATCH15_GROUPS = {
  "cardiac": [
    "cardiac-arrhythmia",
    "cardiac-ca-oscillation",
    "cardiac-reentry",
    "cardiac-spiral",
    "defibrillation",
    "vf-wave"
  ],
  "vascular": [
    "baroreceptor",
    "blood-pressure",
    "raas"
  ],
  "respiratory": [
    "oxygen-hb",
    "pulmonary-gas-exchange",
    "respiratory-rhythm"
  ],
  "endocrine": [
    "glucose-insulin",
    "hormonal-circadian",
    "hpa-axis"
  ],
  "neural": [
    "connectome",
    "hh-network",
    "jansen-rit",
    "kuramoto",
    "morris-lecar",
    "neural-field",
    "nonlinear-eeg",
    "wilson-cowan"
  ],
  "cellular": [
    "enzyme-network",
    "excitable-tissue-rd",
    "fhn-rd",
    "intracellular-ca-wave",
    "metabolic-flux",
    "multiscale-grn"
  ]
};

export function getPatch15GroupKeys(group) {
  if (group === "all" || group === undefined) return Object.keys(PATCH15_MODULES);
  return PATCH15_GROUPS[group] || [];
}

export function createPatch15Group(group, optsMap = {}) {
  const out = {};
  for (const k of getPatch15GroupKeys(group)) {
    out[k] = createPatch15Engine(k, optsMap[k] || {});
  }
  return out;
}

if (typeof window !== "undefined") {
  window.Patch15Groups = { PATCH15_GROUPS, getPatch15GroupKeys, createPatch15Group };
}
