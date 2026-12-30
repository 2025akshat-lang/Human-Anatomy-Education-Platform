import arrhythmia, { AP_MODEL, apStep, createCardiacTissue } from './cardiac-arrhythmia-engine.js';
import caOsc, { CA, createCardiacCa } from './cardiac-ca-oscillation-engine.js';
import reentry, { REENTRY, createReentryRing, createDualPathway } from './cardiac-reentry-engine.js';
import spiral, { createSpiral } from './cardiac-spiral-engine.js';
import vfWave, { VF, createVF } from './vf-wave-engine.js';
import defib, { DEFIB, createDefibrillation, defibrillationCurve } from './defibrillation-engine.js';

export const PATCH15_CONSTANTS = { AP_MODEL, CA, REENTRY, VF, DEFIB };

export function createPatch15CardiacSuite(opts = {}) {
  return {
    tissue: createCardiacTissue(opts.tissue),
    calcium: createCardiacCa(opts.calcium),
    reentryRing: createReentryRing(opts.reentryRing),
    dualPathway: createDualPathway(opts.dualPathway),
    spiral: createSpiral(opts.spiral),
    vf: createVF(opts.vf),
    defibrillation: createDefibrillation(opts.defibrillation),
  };
}

export { apStep, defibrillationCurve, arrhythmia, caOsc, reentry, spiral, vfWave, defib };

if (typeof window !== "undefined") window.Patch15Cardiac = { PATCH15_CONSTANTS, createPatch15CardiacSuite, apStep, defibrillationCurve };
