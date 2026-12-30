/* Human Atlas — blood coagulation–flow coupling (educational only).

   Couples coagulation-3d-rd thrombin/fibrin kinetics with the
   thrombosis-formation Carman–Kozeny porous clot flow diversion and the
   high-shear washout / embolisation threshold.  Units: nM, Pa, s^-1.
 */
import { createCoagulation } from './coagulation-3d-rd-engine.js';
import { createThrombosis } from './thrombosis-formation-engine.js';

export const CFC = { shearThreshold: 5000, kKozeny: 1e-12, dt: 0.01 };

export function createCoagulationFlowCoupling(opts = {}) {
  const P = Object.assign({}, CFC, opts);
  const coag = createCoagulation({ nx: 16, ny: 16, nz: 4 });
  const throm = createThrombosis({ nx: 16, ny: 16 });
  const S = { t: 0, thrombin: 0, fibrin: 0, clotFraction: 0, shear: 0, permeability: 0, washout: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    /* 1. coagulation kinetics (thrombin / fibrin) */
    const c = coag.step(dt);
    S.thrombin = c?.thrombin ?? (coag.IIa ? coag.IIa[0] : 0);
    S.fibrin = c?.fibrin ?? (coag.Fn ? coag.Fn[0] : 0);
    /* 2. thrombosis porous clot (Carman–Kozeny) */
    const th = throm.step(dt);
    S.clotFraction = th?.thetaT ?? (throm.thetaT ? throm.thetaT[0] : 0);
    /* shear may be a per-cell array: use its mean as the scalar readout */
    const sh = throm.shear;
    if (sh && typeof sh.length === 'number') {
      let sum = 0;
      for (let i = 0; i < sh.length; i++) sum += sh[i] || 0;
      S.shear = sum / Math.max(sh.length, 1);
    } else S.shear = typeof sh === 'number' ? sh : 0;
    /* permeability from the clot porosity (Carman–Kozeny) */
    const phi = Math.max(0.05, Math.min(0.99, 1 - S.clotFraction));
    S.permeability = P.kKozeny * Math.pow(phi, 3) / Math.pow(1 - phi, 2);
    /* high-shear washout / embolisation */
    S.washout = S.shear > P.shearThreshold ? 1 : 0;
    return { thrombin: S.thrombin, fibrin: S.fibrin, clotFraction: S.clotFraction,
      permeability: S.permeability, shear: S.shear, washout: S.washout, t: S.t };
  }

  return { P, coag, throm, S, step };
}

export default { CFC, createCoagulationFlowCoupling };
