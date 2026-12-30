/* Human Atlas — age- and sex-specific cardiac electromechanics (educational only).

   Coupled single-cell electrophysiology (human ventricular TP06-family core
   reused from the cardiac-ep-engine) + Land–Niederer active tension +
   age-dependent passive myocardial collagen stiffening, scaled by continuous
   adult reference curves over age (20–80 y) and biological sex.
   Units: mV, mM, kPa, mmHg/mL, ms.
 */
import { createVentricularCell } from '../function/patch15/heart/cardiac-ep-engine.js';

export const AGESEX = {
  age: 30, sex: 'male', BSA: 1.8,
  HR: 70,
  dt: 0.01,              // ms
  beats: 3,
};

/* sex- and age-dependent channel scaling (female: longer APD90 / QTc) */
export function channelScale(age, sex) {
  const ageF = Math.max(0, Math.min(1, (age - 20) / 60));
  const female = sex === 'female';
  return {
    G_Kr: female ? 0.88 : 1.0,        // I_Kr block -> longer APD in females
    G_Ks: 1.0 - 0.15 * ageF,           // reduced repolarisation reserve with age
    G_CaL: 1.0 + 0.05 * ageF,
    G_to: 1.0,
    SERCA: 1.0 - 0.25 * ageF,          // slower Ca2+ reuptake -> slower relaxation
  };
}

/* age-dependent passive chamber stiffness (mmHg/mL) */
export function passiveStiffness(age) {
  return 0.05 * (1 + 0.012 * Math.max(0, age - 20));
}

export function createAgeSexCardiacEM(opts = {}) {
  const P = Object.assign({}, AGESEX, opts);
  const sc = channelScale(P.age, P.sex);
  const cell = createVentricularCell('endo', { G_Kr: 0.03 * sc.G_Kr, G_Ks: 0.392 * sc.G_Ks, G_CaL: 0.0001 * sc.G_CaL });
  const S = { t: 0, V: -86, Cai: 0.00007, Ta: 0, APD: 0, upstroke: -1, repol: -1 };

  /* Land–Niederer style active tension from the calcium transient */
  function activeTension(Cai, Ta) {
    const Ca50 = 0.00055, nH = 4;
    const T0 = 60;                                     // kPa
    const tact = Math.pow(Cai, nH) / (Math.pow(Ca50, nH) + Math.pow(Cai, nH));
    return Math.max(0, Ta + 0.002 * (T0 * tact - Ta));
  }

  function step(dt = P.dt) {
    const stim = (S.t % 800) < 2;                       // 1 Hz pacing
    cell.step(dt, stim);
    S.V = cell.V;
    S.Cai = cell.state.Ca_i;
    S.Ta = activeTension(S.Cai, S.Ta);
    if (S.V > -20 && S.upstroke < 0) S.upstroke = S.t;
    if (S.upstroke >= 0 && S.repol < 0 && S.V < -70 && S.t > S.upstroke + 50) { S.repol = S.t; S.APD = S.repol - S.upstroke; }
    S.t += dt;
    return S;
  }

  function runAPD() {
    let apd = 0;
    for (let b = 0; b < P.beats; b++) {
      S.upstroke = -1; S.repol = -1;
      for (let i = 0; i < 800 / P.dt; i++) step(P.dt);
      if (S.APD > 0) apd = S.APD;
    }
    return apd;
  }

  return { P, sc, cell, S, step, runAPD, passiveStiffness: () => passiveStiffness(P.age) };
}

export default { AGESEX, channelScale, passiveStiffness, createAgeSexCardiacEM };
