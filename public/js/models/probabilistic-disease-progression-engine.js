/* Human Atlas — probabilistic disease progression (educational only).

   Educational multistate continuous-time Markov illness-state graph
   (healthy -> subclinical -> symptomatic -> recovered/absorbing): state
   occupancy curves and transition-rate sensitivity.  Abstract textbook
   state-transition demo, zero individual prognosis.
 */
export const DISEASE = {
  states: ['healthy', 'subclinical', 'symptomatic', 'recovered'],
  rates: { healthy_to_sub: 0.02, sub_to_sym: 0.05, sym_to_rec: 0.1, healthy_to_rec: 0 },
  T: 100, dt: 0.05,
};

export function diseaseQ(rates = DISEASE.rates) {
  const Q = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  Q[0][1] = rates.healthy_to_sub;
  Q[0][3] = rates.healthy_to_rec || 0;
  Q[1][2] = rates.sub_to_sym;
  Q[2][3] = rates.sym_to_rec;
  for (let i = 0; i < 4; i++) { let s = 0; for (let j = 0; j < 4; j++) if (j !== i) s += Q[i][j]; Q[i][i] = -s; }
  return Q;
}

export function createDiseaseProgression(opts = {}) {
  const P = Object.assign({}, DISEASE, opts);
  const Q = diseaseQ(P.rates);

  function occupancy(p0 = [1, 0, 0, 0]) {
    const n = Math.round(P.T / P.dt);
    const out = [];
    let p = Float64Array.from(p0);
    for (let s = 0; s < n; s++) {
      const dp = new Float64Array(4);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dp[j] += p[i] * Q[i][j];
      for (let j = 0; j < 4; j++) p[j] = Math.max(0, p[j] + P.dt * dp[j]);
      const tot = p.reduce((a, b) => a + b, 0) || 1;
      for (let j = 0; j < 4; j++) p[j] /= tot;
      out.push({ t: s * P.dt, p: Array.from(p) });
    }
    return out;
  }

  function sensitivity(key, from, to, n = 10) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = from + (to - from) * i / (n - 1);
      const rates = Object.assign({}, P.rates, { [key]: v });
      const Qk = diseaseQ(rates);
      let p = [1, 0, 0, 0];
      const steps = Math.round(P.T / P.dt);
      for (let s = 0; s < steps; s++) {
        const dp = [0, 0, 0, 0];
        for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) dp[b] += p[a] * Qk[a][b];
        for (let b = 0; b < 4; b++) p[b] = Math.max(0, p[b] + P.dt * dp[b]);
      }
      out.push({ value: v, symptomatic: p[2], recovered: p[3] });
    }
    return out;
  }

  return { P, Q, occupancy, sensitivity };
}

export default { DISEASE, diseaseQ, createDiseaseProgression };
