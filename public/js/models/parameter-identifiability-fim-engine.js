/* Human Atlas — parameter identifiability via the Fisher Information Matrix (educational only).

   Finite-difference Jacobian J of the model predictions with respect to three
   parameters, Fisher Information  F = J^T J, its eigenvalues (Jacobi) and the
   identifiability index  lambda_max / lambda_min  (plus the collinearity index).
 */
export const FIM = {
  p: [1.0, 1.5, 0.4],              // amplitude, decay, baseline
  truth: [1.2, 1.6, 0.5],
  times: [0.1, 0.25, 0.4, 0.6, 0.8, 1.0],
  relStep: 1e-4, lr: 0.05,
};

/* model prediction: y(t) = p0 * exp(-p1 t) + p2 */
export function modelAt(t, p) { return p[0] * Math.exp(-p[1] * t) + p[2]; }

function jacobiEigen3(A) {
  const a = A.map((r) => r.slice());
  for (let sweep = 0; sweep < 30; sweep++) {
    let off = 0;
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) off += a[p][q] * a[p][q];
    if (Math.sqrt(off) < 1e-14) break;
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < 3; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < 3; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
    }
  }
  return [a[0][0], a[1][1], a[2][2]].sort((x, y) => x - y);
}

export function createFIMIdentifiability(opts = {}) {
  const P = Object.assign({}, FIM, opts);
  const S0 = { t: 0, p0: P.p[0], p1: P.p[1], p2: P.p[2], lambdaMin: 0, lambdaMax: 0, identifiabilityIndex: 0, collinearity: 0, cost: 0 };
  let S = Object.assign({}, S0);
  let p = P.p.slice();
  const yData = P.times.map((t) => modelAt(t, P.truth));

  function reset() { S = Object.assign({}, S0); p = P.p.slice(); }

  function step(dt = 0.01) {
    /* residuals */
    const r = P.times.map((t, i) => yData[i] - modelAt(t, p));
    /* finite-difference Jacobian J (nData x 3) */
    const n = P.times.length;
    const J = Array.from({ length: n }, () => [0, 0, 0]);
    for (let j = 0; j < 3; j++) {
      const pp = p.slice();
      pp[j] += P.relStep * Math.max(1, Math.abs(p[j]));
      for (let i = 0; i < n; i++) J[i][j] = (modelAt(P.times[i], pp) - modelAt(P.times[i], p)) / (P.relStep * Math.max(1, Math.abs(p[j])));
    }
    /* Fisher information F = J^T J */
    const F = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      let s = 0;
      for (let i = 0; i < n; i++) s += J[i][a] * J[i][b];
      F[a][b] = s;
    }
    const eig = jacobiEigen3(F);
    const lmin = Math.max(eig[0], 1e-12), lmax = Math.max(eig[2], 1e-12);
    /* Gauss–Newton parameter update toward the data */
    const g = [0, 0, 0];
    for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) g[j] += J[i][j] * r[i];
    for (let j = 0; j < 3; j++) p[j] += P.lr * g[j] / (1 + lmax);
    for (let j = 0; j < 3; j++) if (!Number.isFinite(p[j])) p[j] = P.truth[j];
    const cost = r.reduce((s, v) => s + v * v, 0);
    S.p0 = p[0]; S.p1 = p[1]; S.p2 = p[2];
    S.lambdaMin = lmin; S.lambdaMax = lmax;
    S.identifiabilityIndex = lmax / lmin;
    S.collinearity = Math.sqrt(1 / Math.max(lmin, 1e-12));
    S.cost = cost; S.t += dt;
    return { param0: S.p0, param1: S.p1, param2: S.p2, lambdaMin: S.lambdaMin, lambdaMax: S.lambdaMax,
      identifiabilityIndex: S.identifiabilityIndex, collinearityIndex: S.collinearity, cost: S.cost, t: S.t };
  }

  return { P, S, step, reset };
}

export default { FIM, modelAt, createFIMIdentifiability };
