/* Human Atlas — randomised intracellular transport (educational only).

   1D/2D motor-protein run-and-tumble transport: Markov switching between
   anterograde kinesin drift (+v_k), retrograde dynein drift (-v_d) and
   cytosolic passive diffusion (D_cyt).  Units: um, um/s, 1/s.
 */
export const TRANSPORT = {
  N: 200,
  vKinesin: 0.8,          // um/s
  vDynein: 0.6,           // um/s
  D_cyt: 0.5,             // um^2/s
  kSwitch: 0.5,           // 1/s state switching rate
  kDetach: 0.2,           // 1/s detachment to the cytosol
  kAttach: 0.3,           // 1/s re-attachment
  L: 20,                  // um axon length
  dt: 0.05,               // s
  T: 100,                 // s
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gauss(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* states: 0 = kinesin (anterograde), 1 = dynein (retrograde), 2 = cytosolic */
export function createMotorTransport(opts = {}) {
  const P = Object.assign({}, TRANSPORT, opts);
  const rng = mulberry32(P.seed);
  const x = new Float32Array(P.N), state = new Uint8Array(P.N);
  for (let i = 0; i < P.N; i++) { x[i] = rng() * P.L; state[i] = Math.floor(rng() * 3); }
  let t = 0;

  function step(dt = P.dt) {
    const sdt = Math.sqrt(dt);
    for (let i = 0; i < P.N; i++) {
      if (state[i] === 0) {
        x[i] += P.vKinesin * dt;
        if (rng() < P.kSwitch * dt) state[i] = 1;
        else if (rng() < P.kDetach * dt) state[i] = 2;
      } else if (state[i] === 1) {
        x[i] -= P.vDynein * dt;
        if (rng() < P.kSwitch * dt) state[i] = 0;
        else if (rng() < P.kDetach * dt) state[i] = 2;
      } else {
        x[i] += Math.sqrt(2 * P.D_cyt * dt) * gauss(rng);
        if (rng() < P.kAttach * dt) state[i] = rng() < 0.5 ? 0 : 1;
      }
      if (x[i] < 0) x[i] = -x[i];
      if (x[i] > P.L) x[i] = 2 * P.L - x[i];
    }
    t += dt;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    let m = 0;
    for (let i = 0; i < P.N; i++) m += x[i];
    return { meanPosition: m / P.N, x, state };
  }

  return { P, x, state, step, run };
}

export default { TRANSPORT, mulberry32, gauss, createMotorTransport };
