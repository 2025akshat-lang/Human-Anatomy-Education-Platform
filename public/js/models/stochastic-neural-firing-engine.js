/* Human Atlas — noisy leaky integrate-and-fire ensemble (educational only).

   Conductance-noise LIF driven by Ornstein–Uhlenbeck synaptic bombardment
       tau_s dI = -(I - mu) dt + sigma sqrt(2 tau_s) dW
   reporting the ISI histogram, CV_ISI and Fano factor.  Units: mV, ms, Hz.
 */
export const LIF = {
  V_rest: -70, V_th: -55, V_reset: -75, // mV
  tau_m: 20,                            // ms membrane time constant
  R_in: 10,                             // MOhm
  mu: 1.2, sigma: 0.5, tau_s: 5,        // OU synaptic current (nA, nA, ms)
  dt: 0.1,                              // ms
  T: 20000,                             // ms simulated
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

export function createLIFEnsemble(opts = {}) {
  const P = Object.assign({}, LIF, opts);
  const rng = mulberry32(P.seed);
  const n = P.nNeurons ?? 200;
  const V = new Float32Array(n).fill(P.V_rest), I = new Float32Array(n).fill(P.mu);
  const lastSpike = new Float32Array(n).fill(-1);
  const isi = [];
  let t = 0;

  function run() {
    const steps = Math.round(P.T / P.dt);
    const sdt = Math.sqrt(P.dt);
    for (let s = 0; s < steps; s++) {
      for (let k = 0; k < n; k++) {
        I[k] += (P.mu - I[k]) * P.dt / P.tau_s + P.sigma * Math.sqrt(2 * P.tau_s) * sdt * gauss(rng) / P.tau_s;
        V[k] += (-(V[k] - P.V_rest) + P.R_in * I[k] * 10) * P.dt / P.tau_m;
        if (V[k] >= P.V_th) {
          if (lastSpike[k] >= 0) isi.push(t - lastSpike[k]);
          lastSpike[k] = t;
          V[k] = P.V_reset;
        }
      }
      t += P.dt;
    }
    return isi;
  }

  function stats(isiArr) {
    if (isiArr.length < 2) return { meanISI: 0, CV: 0, fano: 0, count: isiArr.length };
    let m = 0;
    for (const v of isiArr) m += v;
    m /= isiArr.length;
    let va = 0;
    for (const v of isiArr) va += (v - m) ** 2;
    va /= isiArr.length;
    return { meanISI: m, CV: Math.sqrt(va) / m, fano: va / m, count: isiArr.length };
  }

  return { P, V, I, run, stats };
}

export default { LIF, mulberry32, gauss, createLIFEnsemble };
