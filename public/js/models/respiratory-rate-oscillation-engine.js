/* Human Atlas — respiratory rhythm oscillator (educational only).

   Nonlinear phase–amplitude breathing oscillator modulated by metabolic CO2
   drive, with a slow periodic envelope that reproduces regular breathing or a
   waxing–waning (Cheyne–Stokes-like) pattern.  Units: s, Hz, mmHg.
 */
export const RRO = {
  baseHz: 0.25,          // breaths/s (15/min)
  CO2: 40,               // mmHg PaCO2
  CO2set: 40,            // mmHg set-point
  gain: 0.02,            // Hz per mmHg CO2 drive
  envelopeHz: 0.012,     // slow waxing–waning frequency
  envelopeDepth: 0.0,    // 0 = regular, 0.6 = strong waxing–waning
  dt: 0.01,              // s
};

export function createRespiratoryOscillator(opts = {}) {
  const P = Object.assign({}, RRO, opts);
  const S = { phase: 0, t: 0, drive: 0 };

  function step(dt = P.dt) {
    const drive = P.gain * (P.CO2 - P.CO2set);
    const env = 1 + P.envelopeDepth * Math.sin(2 * Math.PI * P.envelopeHz * S.t);
    const freq = Math.max(0.02, P.baseHz * (1 + drive) * env);
    S.phase += 2 * Math.PI * freq * dt;
    S.t += dt;
    S.drive = drive;
    return { phase: S.phase, freq, env };
  }

  function trace(seconds = 60, dt = P.dt) {
    const n = Math.round(seconds / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const r = step(dt); out[i] = Math.max(0, Math.sin(r.phase)) * r.env; }
    return out;
  }

  return { P, S, step, trace, setCO2: (v) => { P.CO2 = v; } };
}

export default { RRO, createRespiratoryOscillator };
