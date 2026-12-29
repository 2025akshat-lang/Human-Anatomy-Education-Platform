import arrhythmia, { AP_MODEL, apStep, createCardiacTissue } from '../../../staging/patch15/public/js/models/cardiac-arrhythmia-engine.js';
import caOsc, { CA, createCardiacCa } from '../../../staging/patch15/public/js/models/cardiac-ca-oscillation-engine.js';
import reentry, { REENTRY, createReentryRing, createDualPathway } from '../../../staging/patch15/public/js/models/cardiac-reentry-engine.js';
import spiral, { createSpiral } from '../../../staging/patch15/public/js/models/cardiac-spiral-engine.js';
import vfWave, { VF, createVF } from '../../../staging/patch15/public/js/models/vf-wave-engine.js';
import defib, { DEFIB, createDefibrillation, defibrillationCurve } from '../../../staging/patch15/public/js/models/defibrillation-engine.js';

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
