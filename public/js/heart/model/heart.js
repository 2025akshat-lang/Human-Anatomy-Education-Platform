/* The single entry point.

   Everything below this file is a module with one concern. This file is the
   only thing a caller needs to know about. It does not re-implement anything:
   it wires, caches the expensive builds, and names the capabilities.

       import { Heart } from '/js/heart/model/heart.js';

       const s = Heart.sim.state();      // lumped haemodynamics, per frame
       Heart.sim.setScenario('exercise');
       Heart.sim.setPathology('aorticStenosis');
       Heart.sim.setRhythm('afib');

       Heart.twelveLead(s);              // all twelve leads, from the torso
       Heart.tissue3d();                 // a 3D ventricle, ready to step
       Heart.frames('tissue-frames');    // replay an exported fibrillation

   The three heavy things -- the torso transfer matrix, the tissue grids, the
   PDE ECG -- are built lazily on first use and cached, because each one costs
   between a third of a second and a few seconds. Nothing is built at import
   time, so importing this file is free. */
import { HeartSim } from './index.js';
import { createHeartView, resolveByName } from './render/heart-view.js';
import { buildAtlasNodes, bindingReport } from './render/atlas-binding.js';
import { createEcgTrace } from './render/ecg-trace.js';
import { buildTissuePoints, colourFromFrame, colourFromTissue, applyToGeometry, createTissuePlayer } from './render/tissue-view.js';
import { chamberScales } from './render/chamber-deformation.js';
import { valveStates } from './render/valve-motion.js';
import { pressureColour, bloodColour, activationColour } from './render/colour-mapping.js';
import { createTissue, planarProtocol, spiralSeed, measureConductionVelocity } from './electrophysiology/tissue/monodomain.js';
import { createTissue3D, planarProtocol3D, scrollSeed, measureVelocity3D } from './electrophysiology/tissue/monodomain3d.js';
import { pseudoEcg, limbElectrodes, limbLeads } from './electrophysiology/tissue/pseudo-ecg.js';
import { pseudoEcg3D, limbElectrodes3D } from './electrophysiology/tissue/pseudo-ecg3d.js';
import { createTorsoEcg, PRECORDIAL_POSITIONS } from './electrophysiology/torso/torso-ecg.js';
import { buildTorsoMesh } from './electrophysiology/torso/torso-mesh.js';
import { createTissueEcg } from './electrophysiology/tissue/ecg-bridge.js';
import { CONFIG } from './config.js';

/* ---------- lazily built, cached ---------- */

let _torso = null;
let _torso3d = null;

function torso() {
  if (!_torso) _torso = createTorsoEcg({ lat: 16, lon: 32 });
  return _torso;
}

/* A single cardiac dipole from the current activation state, offset to where a
   heart actually sits in the chest. This is what connects the lumped model to
   the torso conductor. */
function dipoleFrom(snapshot) {
  const e = snapshot ? snapshot.e_v : 0;
  const angle = 60 * Math.PI / 180;
  return [{
    x: 4, y: 3, z: 0,
    mx: Math.cos(angle) * e,
    my: 0,
    mz: Math.sin(angle) * e
  }];
}

function twelveLead(snapshot) {
  const s = snapshot || HeartSim.state();
  return torso().leads(dipoleFrom(s));
}

/* ---------- the public object ---------- */

export const Heart = {
  /* the lumped circulation */
  sim: HeartSim,

  /* twelve leads through the torso conductor */
  twelveLead,
  torso,

  /* tissue grids, built on demand */
  tissue2d: (o) => createTissue(o || { nx: 64, ny: 64 }),
  tissue3d: (o) => createTissue3D(o || { nx: 28, ny: 28, nz: 28 }),

  /* protocols */
  planar2d: planarProtocol,
  spiral2d: spiralSeed,
  planar3d: planarProtocol3D,
  scroll3d: scrollSeed,
  velocity2d: measureConductionVelocity,
  velocity3d: measureVelocity3D,

  /* ECG sources */
  pdeEcg: (o) => createTissueEcg(o || {}),
  pseudoEcg,
  pseudoEcg3D,
  limbLeads,

  /* rendering */
  view: createHeartView,
  resolveByName,
  atlasNodes: buildAtlasNodes,
  atlasReport: bindingReport,
  ecgTrace: createEcgTrace,
  tissuePoints: buildTissuePoints,
  colourFrame: colourFromFrame,
  colourTissue: colourFromTissue,
  applyGeometry: applyToGeometry,
  player: createTissuePlayer,
  chamberScales,
  valveStates,
  colours: { pressureColour, bloodColour, activationColour },

  /* geometry */
  torsoMesh: buildTorsoMesh,
  precordialPositions: PRECORDIAL_POSITIONS,
  config: CONFIG,

  /* what is in here */
  describe() {
    return {
      simulation: [
        'haemodynamics: 4 chambers, valves, systemic and pulmonary loops',
        'autonomic control: baroreflex, respiratory coupling, four scenarios',
        'rhythms: sinus, AFib, three grades of AV block, PVC',
        'pathology: six lesions as parameter patches'
      ],
      electrical: [
        'lumped ECG: limb leads from the cardiac dipole',
        'tissue 2D: monodomain reaction-diffusion, spirals',
        'tissue 3D: ventricle shell, scroll waves',
        'torso: boundary element, all twelve leads',
        'pde ECG: reaction-diffusion trace replayed into the loop'
      ],
      rendering: [
        'heart view: chambers, valves, colours, conduction glow',
        'atlas binding: the human-atlas-3d.html scene',
        'tissue view: point cloud, frame replay',
        'ecg trace: scrolling strip'
      ],
      limits: [
        'precordial morphology is approximate: ellipsoid torso, single dipole',
        'tissue is a homogeneous monodomain, not bidomain',
        'LV peak pressure overshoots because there is no series resistance'
      ]
    };
  },

  /* Fast invariants. Runs in well under a second and is the quickest way to
     tell whether an install is intact after someone edits a parameter. */
  selfTest() {
    const results = [];
    const check = (name, ok, detail) => results.push({ name, ok, detail });

    /* blood volume must be conserved */
    const vols = [];
    for (let i = 0; i < 12; i++) vols.push(HeartSim.advance(0.05).bloodVolume_mL);
    const spread = Math.max(...vols) - Math.min(...vols);
    check('blood volume conserved', spread < 1e-6, spread.toExponential(2) + ' mL');

    /* the torso doubling test */
    const t = torso();
    let mean = 0;
    const ones = new Float64Array(t.nodeCount).fill(1);
    const doubled = new Float64Array(t.nodeCount);
    for (let i = 0; i < t.nodeCount; i++) {
      let sum = 0;
      for (let j = 0; j < t.nodeCount; j++) sum += t.transfer[i * t.nodeCount + j] * ones[j];
      doubled[i] = sum;
      mean += sum;
    }
    mean /= t.nodeCount;
    check('torso doubles a constant field', Math.abs(mean - 2) < 1e-9, mean.toFixed(6));

    /* Einthoven on the twelve-lead output */
    const L = twelveLead();
    check('Einthoven holds', Math.abs(L.II - (L.I + L.III)) < 1e-12,
      Math.abs(L.II - (L.I + L.III)).toExponential(2));

    /* a planar wave must conduct at a physiological speed */
    const grid = createTissue({ nx: 48, ny: 48 });
    planarProtocol(grid, 2);
    const cv = measureConductionVelocity(grid, 24, 5, 42);
    check('conduction velocity in range', cv > 30 && cv < 85, cv ? cv.toFixed(1) + ' cm/s' : 'no wave');

    /* twelve leads must all be finite */
    const keys = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
    check('twelve leads finite', keys.every(k => Number.isFinite(L[k])), keys.length + ' leads');

    const failed = results.filter(r => !r.ok);
    return { pass: results.length - failed.length, fail: failed.length, results, ok: failed.length === 0 };
  }
};

export default Heart;
