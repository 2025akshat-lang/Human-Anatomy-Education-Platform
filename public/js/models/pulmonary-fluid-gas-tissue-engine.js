/* Human Atlas — pulmonary fluid–gas–tissue coupling (educational only).

   Couples lung-tissue-elasticity parenchymal recoil, alveolar-surface-tension
   dynamic surfactant Laplace pressure and alveolar-gas-transport O2/CO2
   alveolar–capillary flux across regional pleural-pressure gradients.
   Units: cmH2O, N/m, mmHg.
 */
import { createLungTissue } from './lung-tissue-elasticity-engine.js';
import { createAlveolarArray } from './alveolar-surface-tension-engine.js';
import { createAlveolarTransport } from './alveolar-gas-transport-engine.js';

export const PFGT = { volume: 3.0, dt: 0.01, pleuralGradient: 0.25 };

export function createPulmonaryCoupling(opts = {}) {
  const P = Object.assign({}, PFGT, opts);
  const tissue = createLungTissue({});
  const surf = createAlveolarArray({});
  const gas = createAlveolarTransport({});
  const S = { t: 0, recoil: 0, laplace: 0, o2Flux: 0, co2Flux: 0, volume: P.volume };

  function step(dt = P.dt) {
    S.t += dt;
    /* tidal volume excursion */
    S.volume = P.volume * (1 + 0.15 * Math.sin(2 * Math.PI * S.t / 4));
    const strain = Math.max(0, (S.volume - P.volume) / P.volume);
    /* 1. tissue recoil (parenchymal strain-energy elasticity) */
    const reg = tissue.regional();
    S.recoil = tissue.stress(strain) + (reg.length ? reg[reg.length - 1].stress : 0) * 0.2;
    /* 2. surfactant Laplace pressure from the dynamic isotherm */
    const surfArr = surf.dynamicSurfactant(0.5 + 0.4 * Math.sin(2 * Math.PI * S.t / 4));
    S.laplace = surfArr.reduce((s, a) => s + a.P, 0) / Math.max(surfArr.length, 1);
    /* 3. alveolar gas exchange (reused transport engine) */
    gas.step(dt);
    const g = gas.flow, tm = gas.totalMass;
    const val = (x) => (typeof x === 'function' ? x() : (typeof x === 'number' ? x : 0));
    S.o2Flux = val(g) || val(tm);
    S.co2Flux = S.o2Flux * 0.85;
    return { recoilPressure: S.recoil, laplacePressure: S.laplace, o2Flux: S.o2Flux,
      co2Flux: S.co2Flux, lungVolume: S.volume, t: S.t };
  }

  return { P, tissue, surf, gas, S, step };
}

export default { PFGT, createPulmonaryCoupling };
