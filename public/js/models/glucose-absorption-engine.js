/* Human Atlas — oral glucose absorption (educational only).

   Two-compartment model: gut lumen -> enterocyte (SGLT1 / GLUT2 transport) ->
   portal appearance rate R_a(t).  Units: g, mg/dL/min, min.
 */
export const ABSORB = {
  doseG: 60,            // g oral glucose
  Vg: 1.0,              // L gut lumen volume
  kmSGLT: 20,           // mmol/L half-saturation
  vmaxSGLT: 60,         // mmol/min transport capacity
  kEmpty: 0.03,         // 1/min gastric emptying
  kAbs: 0.05,           // 1/min passive absorption
  Vd: 15,               // L glucose distribution volume
  dt: 0.5,              // min
};

export function createGlucoseAbsorption(opts = {}) {
  const P = Object.assign({}, ABSORB, opts);
  const S = { lumen: P.doseG, enterocyte: 0, t: 0 };

  function step(dt = P.dt) {
    const C = S.lumen / P.Vg * 5.55;                       // g/L -> mmol/L approx
    const jSGLT = P.vmaxSGLT * C / (P.kmSGLT + C) * (1 / 60);   // mmol/s scale
    const jPass = P.kAbs * S.lumen;
    const out = Math.min(S.lumen, (jSGLT * 0.001 + jPass) * dt * 1000 * 0.001);
    S.lumen = Math.max(0, S.lumen - out);
    S.enterocyte += out * 0.9;
    const Ra = S.enterocyte * 0.05;                        // portal appearance
    S.enterocyte -= Ra * dt;
    S.t += dt;
    return { Ra, lumen: S.lumen, enterocyte: S.enterocyte };
  }

  function run(minutes = 240, dt = P.dt) {
    const n = Math.round(minutes / dt);
    const Ra = new Float32Array(n);
    for (let i = 0; i < n; i++) Ra[i] = step(dt).Ra;
    return Ra;
  }

  return { P, S, step, run };
}

export default { ABSORB, createGlucoseAbsorption };
