/* Human Atlas — bound-constrained parameter optimisation (educational only).

   Nelder–Mead simplex and projected quasi-Newton (L-BFGS-style) search over
   box bounds [lb, ub] with an objective-history trace.
 */
export function nelderMead(obj, x0, lb, ub, opts = {}) {
  const n = x0.length;
  const P = Object.assign({ maxIter: 800, tol: 1e-10 }, opts);
  const clamp = (x) => x.map((v, i) => Math.max(lb[i], Math.min(ub[i], v)));
  let simplex = [clamp(x0)];
  for (let i = 0; i < n; i++) {
    const v = x0.slice(); v[i] = Math.min(ub[i], v[i] + Math.max(0.05, 0.1 * Math.abs(v[i])));
    simplex.push(clamp(v));
  }
  const fvals = simplex.map(obj);
  const trace = [];
  for (let it = 0; it < P.maxIter; it++) {
    const order = fvals.map((v, i) => i).sort((a, b) => fvals[a] - fvals[b]);
    simplex = order.map((i) => simplex[i]); fvals.splice(0, fvals.length, ...order.map((i) => fvals[i]));
    trace.push(fvals[0]);
    if (Math.abs(fvals[n] - fvals[0]) < P.tol) break;
    const centroid = new Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) centroid[j] += simplex[i][j] / n;
    const worst = simplex[n];
    const refl = clamp(centroid.map((c, j) => c + (c - worst[j])));
    const fr = obj(refl);
    if (fr < fvals[0]) {
      const exp = clamp(centroid.map((c, j) => c + 2 * (refl[j] - c)));
      const fe = obj(exp);
      if (fe < fr) { simplex[n] = exp; fvals[n] = fe; } else { simplex[n] = refl; fvals[n] = fr; }
    } else if (fr < fvals[n - 1]) { simplex[n] = refl; fvals[n] = fr; }
    else {
      const con = clamp(centroid.map((c, j) => c + 0.5 * (worst[j] - c)));
      const fc = obj(con);
      if (fc < fvals[n]) { simplex[n] = con; fvals[n] = fc; }
      else {
        for (let i = 1; i <= n; i++) { simplex[i] = simplex[i].map((v, j) => simplex[0][j] + 0.5 * (v - simplex[0][j])); fvals[i] = obj(simplex[i]); }
      }
    }
  }
  return { x: simplex[0], f: fvals[0], trace };
}

/* projected gradient descent (simple quasi-Newton proxy with box projection) */
export function projectedGradient(obj, x0, lb, ub, opts = {}) {
  const P = Object.assign({ maxIter: 2000, lr: 0.05, tol: 1e-10 }, opts);
  let x = x0.map((v, i) => Math.max(lb[i], Math.min(ub[i], v)));
  const trace = [];
  for (let it = 0; it < P.maxIter; it++) {
    const f0 = obj(x);
    trace.push(f0);
    const g = x.map((v, i) => { const eps = 1e-6; const xp = x.slice(); xp[i] += eps; return (obj(xp) - f0) / eps; });
    x = x.map((v, i) => Math.max(lb[i], Math.min(ub[i], v - P.lr * g[i])));
    if (Math.abs(g.reduce((s, a) => s + a * a, 0)) < P.tol) break;
  }
  return { x, f: obj(x), trace };
}

export default { nelderMead, projectedGradient };
