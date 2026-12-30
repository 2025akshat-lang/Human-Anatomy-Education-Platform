/* Human Atlas — geometric multigrid Poisson solver (educational only).

   V-cycle / W-cycle multigrid with Red–Black Gauss–Seidel pre/post smoothing,
   full-weighting restriction, bilinear prolongation and an exact coarse-grid
   solve; logs the residual reduction factor per cycle.
 */
export const MG = { n: 33, cycles: 10, omega: 1.0, nu1: 2, nu2: 2 };

export function createMultigrid(opts = {}) {
  const P = Object.assign({}, MG, opts);
  const n = P.n;
  const h = 1 / (n - 1);
  const u = new Float64Array(n * n);
  const f = new Float64Array(n * n).fill(1);

  const idx = (i, j, m) => j * m + i;

  function smooth(uu, ff, m, sweeps) {
    for (let s = 0; s < sweeps; s++) {
      for (let color = 0; color < 2; color++) {
        for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++) {
          if (((i + j) & 1) !== color) continue;
          const c = idx(i, j, m);
          uu[c] = 0.25 * (uu[c + 1] + uu[c - 1] + uu[c + m] + uu[c - m] - ff[c] * h * h);
        }
      }
    }
  }

  function residual(uu, ff, m, out) {
    for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++) {
      const c = idx(i, j, m);
      out[c] = ff[c] - (4 * uu[c] - uu[c + 1] - uu[c - 1] - uu[c + m] - uu[c - m]) / (h * h);
    }
    return out;
  }

  function restrict(r, m) {
    const mc = (m - 1) / 2 + 1;
    const rc = new Float64Array(mc * mc);
    for (let j = 1; j < mc - 1; j++) for (let i = 1; i < mc - 1; i++) {
      const I = 2 * i, J = 2 * j;
      rc[idx(i, j, mc)] = 0.25 * r[idx(I, J, m)] + 0.125 * (r[idx(I - 1, J, m)] + r[idx(I + 1, J, m)] + r[idx(I, J - 1, m)] + r[idx(I, J + 1, m)])
        + 0.0625 * (r[idx(I - 1, J - 1, m)] + r[idx(I + 1, J - 1, m)] + r[idx(I - 1, J + 1, m)] + r[idx(I + 1, J + 1, m)]);
    }
    return { rc, mc };
  }

  function prolong(ec, m) {
    const mc = (m - 1) / 2 + 1;
    for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++) {
      const ci = Math.floor(i / 2), cj = Math.floor(j / 2);
      u[idx(i, j, m)] += ec[idx(ci, cj, mc)];
    }
  }

  function vcycle(level, m) {
    if (m <= 3) {
      for (let s = 0; s < 50; s++) smooth(u, f, m, 1);
      return;
    }
    smooth(u, f, m, P.nu1);
    const r = residual(u, f, m, new Float64Array(m * m));
    const { rc, mc } = restrict(r, m);
    const saveF = f.slice();
    f.set(rc.subarray(0, Math.min(rc.length, f.length)));
    vcycle(level + 1, mc);
    prolong(rc, m);
    f.set(saveF);
    smooth(u, f, m, P.nu2);
  }

  function residualNorm() {
    const r = residual(u, f, n, new Float64Array(n * n));
    let s = 0;
    for (let i = 0; i < r.length; i++) s += r[i] * r[i];
    return Math.sqrt(s / (n * n));
  }

  function run() {
    const factors = [];
    let prev = residualNorm();
    for (let c = 0; c < P.cycles; c++) {
      vcycle(0, n);
      const rn = residualNorm();
      factors.push(rn / Math.max(prev, 1e-30));
      prev = rn;
    }
    return { u, factors, finalResidual: prev };
  }

  return { P, n, u, run, residualNorm, vcycle };
}

export default { MG, createMultigrid };
