/* Human Atlas — renal filtration–transport–electrochemical model (educational only).

   Couples coupled-renal-filtration (GFR, P_gc, TGF) with transepithelial
   Nernst–Planck Na+, K+, Cl- transport and the lumen-negative transepithelial
   voltage V_te across proximal tubule, thick ascending limb and collecting
   duct.  Units: mL/min, mmol/L, mV.
 */
import { createCoupledRenal } from './coupled-renal-filtration-engine.js';

export const RFE = {
  Na: 140, K: 4.0, Cl: 104, Vte: -10,     // mV lumen-negative
  permeability: { PT: 0.9, TAL: 0.5, CD: 0.2 },
  dt: 0.01,
};

/* Goldman–Hodgkin–Katz style Nernst–Planck flux for one ion species */
export function nernstPlanckFlux(concLumen, concCell, Vte, permeab, z = 1, T = 310) {
  const F = 96485, R = 8.314;
  const u = z * F * Vte * 1e-3 / (R * T);
  if (Math.abs(u) < 1e-9) return permeab * (concLumen - concCell);
  return permeab * u * (concLumen - concCell * Math.exp(-u)) / (1 - Math.exp(-u));
}

export function createRenalElectrochem(opts = {}) {
  const P = Object.assign({}, RFE, opts);
  const renal = createCoupledRenal({});
  const S = { t: 0, GFR: 120, Na: P.Na, K: P.K, Cl: P.Cl, Vte: P.Vte, naFlux: 0, kFlux: 0, clFlux: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const r = typeof renal.step === 'function' ? renal.step(dt) : renal.S;
    S.GFR = r?.GFR ?? renal.S?.GFR ?? 120;
    /* segment fluxes (PT dominant) */
    S.naFlux = nernstPlanckFlux(S.Na, 15, S.Vte, P.permeability.PT, 1);
    S.kFlux = nernstPlanckFlux(S.K, 140, S.Vte, P.permeability.TAL, 1);
    S.clFlux = nernstPlanckFlux(S.Cl, 20, S.Vte, P.permeability.CD, -1);
    /* mass balance: reabsorption removes solute from the lumen */
    S.Na = Math.max(10, S.Na - dt * S.naFlux * 0.05);
    S.K = Math.max(1, S.K - dt * S.kFlux * 0.02);
    S.Cl = Math.max(10, S.Cl - dt * S.clFlux * 0.05);
    /* the transepithelial voltage relaxes with the net charge flux */
    S.Vte += dt * (-S.Vte - 0.2 * (S.naFlux + S.kFlux - S.clFlux)) / 0.5;
    S.Vte = Math.max(-40, Math.min(5, S.Vte));
    return { GFR: S.GFR, Na: S.Na, K: S.K, Cl: S.Cl, Vte: S.Vte, naFlux: S.naFlux, kFlux: S.kFlux, clFlux: S.clFlux, t: S.t };
  }

  return { P, renal, S, step, nernstPlanckFlux };
}

export default { RFE, nernstPlanckFlux, createRenalElectrochem };
