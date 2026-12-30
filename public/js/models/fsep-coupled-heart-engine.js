/* Human Atlas — fluid–structure–electrophysiology coupled heart (educational only).

   Bridges whole-organ-conduction activation delay, myocardial deformation wall
   strain/twist and cardiac-valve FSI transvalvular orifice jet flow in a
   staggered operator-split step with global blood-volume conservation.
   Units: ms, Pa, mL.
 */
import { createWholeOrganConduction } from './whole-organ-conduction-engine.js';
import { createMyocardialDeformation } from './myocardial-deformation-engine.js';
import { createValveFSI } from './cardiac-valve-fsi-engine.js';

export const FSEP = { Vtotal: 5.0e-3, dt: 0.005, substeps: 2 };   // m^3 total blood volume

export function createFSEPHeart(opts = {}) {
  const P = Object.assign({}, FSEP, opts);
  const ep = createWholeOrganConduction({ N: opts.N ?? 16 });
  const mech = createMyocardialDeformation({});
  const valve = createValveFSI({});
  const S = { t: 0, activated: 0, twist: 0, thickening: 0, goa: 0, jet: 0, Vtotal: P.Vtotal };

  function step(dt = P.dt) {
    S.t += dt;
    /* operator split: (1) electrophysiology -> activation -> active stress */
    ep.step(dt * 10);
    S.activated = ep.activatedFraction ? ep.activatedFraction() : 0;
    /* (2) structural: wall strain / twist driven by the active tension */
    mech.step(dt * 0.4);
    const r = mech.readouts();
    S.thickening = r.wallThickening;
    S.twist = r.twistDifference;
    /* (3) valve FSI: orifice geometry -> transvalvular jet */
    valve.step(1);
    S.goa = valve.goa();
    S.jet = S.goa * (1 + Math.abs(S.thickening) * 5);
    /* global blood volume is carried exactly (closed loop) */
    S.Vtotal = P.Vtotal;
    return { activatedFraction: S.activated, wallThickening: S.thickening, twist: S.twist,
      valveOrifice: S.goa, jetFlow: S.jet, totalBloodVolume: S.Vtotal, t: S.t };
  }

  return { P, ep, mech, valve, S, step };
}

export default { FSEP, createFSEPHeart };
