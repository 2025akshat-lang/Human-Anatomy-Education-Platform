/* Human Atlas — synthetic ECG waveform (educational only).

   McSharry–Clifford–Azar (2003) 3D coupled dynamical model: a limit cycle
   (x^2 + y^2 = 1) with Gaussian angular attractors for the P, Q, R, S and T
   waves plus a respiratory baseline wander.
     dx/dt = alpha x - omega y
     dy/dt = alpha y + omega x
     dz/dt = -sum_i a_i dtheta_i exp(-dtheta_i^2 / (2 b_i^2)) - (z - z0(t))
   Units: mV, s, rad.
 */
export const ECG = {
  HR: 70,                    // beats/min
  alpha: 1.0,                // s^-1
  respHz: 0.25,              // breaths/s
  respAmp: 0.05,             // mV baseline wander
  /* Gaussian attractor parameters: a (mV), b (rad), theta (rad) */
  waves: [
    { name: 'P', a: 1.2, b: 0.25, theta: -Math.PI / 3 },
    { name: 'Q', a: -5.0, b: 0.10, theta: -Math.PI / 12 },
    { name: 'R', a: 30.0, b: 0.10, theta: 0 },
    { name: 'S', a: -7.5, b: 0.10, theta: Math.PI / 12 },
    { name: 'T', a: 0.75, b: 0.40, theta: Math.PI / 2 },
  ],
  dt: 0.002,                 // s
};

export function createEcgWaveform(opts = {}) {
  const P = Object.assign({}, ECG, opts);
  const omega = 2 * Math.PI * P.HR / 60;
  const S = { x: 1, y: 0, z: 0, t: 0 };

  function step(dt = P.dt) {
    const { x, y } = S;
    const r2 = x * x + y * y;
    const alpha = P.alpha * (1 - Math.sqrt(Math.max(r2, 1e-12)));
    const theta = Math.atan2(y, x);
    let dz = 0;
    for (const w of P.waves) {
      let d = theta - w.theta;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      dz += w.a * d * Math.exp(-(d * d) / (2 * w.b * w.b));
    }
    const z0 = P.respAmp * Math.sin(2 * Math.PI * P.respHz * S.t);
    const dx = alpha * x - omega * y;
    const dy = alpha * y + omega * x;
    const dzdt = -dz - (S.z - z0);
    S.x += dt * dx; S.y += dt * dy; S.z += dt * dzdt;
    if (!Number.isFinite(S.z)) S.z = 0;
    S.t += dt;
    return S.z;
  }

  function beat(dt = P.dt) {
    const n = Math.round((60 / P.HR) / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step(dt);
    return out;
  }

  return { P, S, step, beat, hr: () => P.HR, setHR: (hr) => { P.HR = hr; } };
}

export default { ECG, createEcgWaveform };
