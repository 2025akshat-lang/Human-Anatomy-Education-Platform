/* Human Atlas — cellular metabolic flux simulation (educational only).

   Central carbon network: S matrix (18 metabolites x 20 reactions) covering
   glycolysis, pentose phosphate pathway, PDH, lactate fermentation, TCA cycle,
   oxidative phosphorylation and ATP maintenance.
   Two analyses:
     1. constraint-based FBA (S v = 0, v_min <= v <= v_max) via a two-phase
        revised simplex that maximises ATP yield
     2. dynamic kinetic ODE d[M]/dt = S v([M])
 */

export const METABOLITES = ['G6P', 'F6P', 'FBP', 'GAP', 'PEP', 'PYR', 'LAC', 'AcCoA', 'CIT', 'aKG',
  'SUC', 'OAA', 'ATP', 'ADP', 'NAD', 'NADH', 'NADPH', 'GSH'];

export const REACTIONS = ['HK', 'PGI', 'PFK', 'ALD', 'GAPDH', 'PYK', 'LDH', 'PDH', 'CS', 'ICDH',
  'aKGDH', 'SDH', 'MDH', 'OXPHOS', 'ATPase', 'PPP1', 'PPP2', 'GSH_red', 'ACO', 'FUM', 'LAC_ex'];

/* build the stoichiometric matrix (m x r), rows = metabolites, cols = reactions */
export function buildStoichiometry() {
  const M = METABOLITES.length, R = REACTIONS.length;
  const S = new Float64Array(M * R);
  const idx = (name) => METABOLITES.indexOf(name);
  const add = (met, rx, coef) => { const i = idx(met); const j = REACTIONS.indexOf(rx); if (i >= 0 && j >= 0) S[i * R + j] += coef; };

  /* glycolysis */
  add('G6P', 'HK', 1); add('ATP', 'HK', -1); add('ADP', 'HK', 1);
  add('G6P', 'PGI', -1); add('F6P', 'PGI', 1);
  add('F6P', 'PFK', -1); add('FBP', 'PFK', 1); add('ATP', 'PFK', -1); add('ADP', 'PFK', 1);
  add('FBP', 'ALD', -1); add('GAP', 'ALD', 2);
  add('GAP', 'GAPDH', -1); add('NAD', 'GAPDH', -1); add('NADH', 'GAPDH', 1); add('PEP', 'GAPDH', 1);
  add('ATP', 'GAPDH', 1); add('ADP', 'GAPDH', -1);
  add('PEP', 'PYK', -1); add('PYR', 'PYK', 1); add('ATP', 'PYK', 1); add('ADP', 'PYK', -1);
  /* lactate fermentation */
  add('PYR', 'LDH', -1); add('LAC', 'LDH', 1); add('NADH', 'LDH', -1); add('NAD', 'LDH', 1);
  /* PDH + TCA */
  add('PYR', 'PDH', -1); add('AcCoA', 'PDH', 1); add('NAD', 'PDH', -1); add('NADH', 'PDH', 1);
  add('AcCoA', 'CS', -1); add('OAA', 'CS', -1); add('CIT', 'CS', 1);
  add('CIT', 'ACO', -1); add('CIT', 'ACO', 1); /* aconitase: CIT -> isocitrate (no net change in this reduced set) */
  add('CIT', 'ICDH', -1); add('aKG', 'ICDH', 1); add('NAD', 'ICDH', -1); add('NADH', 'ICDH', 1);
  add('aKG', 'aKGDH', -1); add('SUC', 'aKGDH', 1); add('NAD', 'aKGDH', -1); add('NADH', 'aKGDH', 1);
  add('SUC', 'SDH', -1); add('OAA', 'SDH', 1); add('NAD', 'SDH', -1); add('NADH', 'SDH', 1);
  add('SUC', 'FUM', -1); add('SUC', 'FUM', 1);
  add('OAA', 'MDH', -1); add('OAA', 'MDH', 1);
  /* oxidative phosphorylation: NADH + O2 -> ATP (lumped) */
  add('NADH', 'OXPHOS', -1); add('NAD', 'OXPHOS', 1); add('ATP', 'OXPHOS', 2.5); add('ADP', 'OXPHOS', -2.5);
  /* ATP maintenance */
  add('ATP', 'ATPase', -1); add('ADP', 'ATPase', 1);
  /* pentose phosphate */
  add('G6P', 'PPP1', -1); add('NADPH', 'PPP1', 2); add('GSH', 'GSH_red', 1); add('NADPH', 'GSH_red', -1);
  add('G6P', 'PPP2', -1); add('GAP', 'PPP2', 1); add('NADPH', 'PPP2', 1);
  /* lactate export (secretion) — the only sink that lets anaerobic glycolysis run */
  add('LAC', 'LAC_ex', -1);
  return S;
}

/* ---- two-phase simplex (dense tableau), max c^T x, A x = b, x >= 0 --------
   slackRows[i] === true means row i is a <= constraint that gets a real slack
   variable (cost 0); other rows get an artificial variable for phase 1. */
export function simplex(A, b, c, slackRows) {
  const m = b.length, n = c.length;
  const isSlack = slackRows || new Array(m).fill(false);
  const nSlack = isSlack.filter(Boolean).length;
  const nArt = m - nSlack;
  const cols = n + nSlack + nArt;
  const T = [];
  const basis = new Array(m).fill(-1);
  let slackCol = n, artCol = n + nSlack;

  for (let i = 0; i < m; i++) {
    const row = new Array(cols + 1).fill(0);
    let sgn = 1, rhs = b[i];
    if (rhs < 0) { sgn = -1; rhs = -rhs; }
    for (let j = 0; j < n; j++) row[j] = A[i][j] * sgn;
    if (isSlack[i]) { row[slackCol] = 1; basis[i] = slackCol; slackCol++; }
    else { row[artCol] = 1; basis[i] = artCol; artCol++; }
    row[cols] = rhs;
    T.push(row);
  }

  const pivot = (tab, bas, cost) => {
    for (let it = 0; it < 20000; it++) {
      let enter = -1;
      for (let j = 0; j < cols; j++) {
        let rc = cost[j];
        for (let i = 0; i < m; i++) rc -= cost[bas[i]] * tab[i][j];
        if (rc > 1e-9) { enter = j; break; }       /* Bland's rule */
      }
      if (enter < 0) break;
      let leave = -1, bestRatio = Infinity;
      for (let i = 0; i < m; i++) {
        if (tab[i][enter] > 1e-10) {
          const ratio = tab[i][cols] / tab[i][enter];
          if (ratio < bestRatio - 1e-12) { bestRatio = ratio; leave = i; }
        }
      }
      if (leave < 0) break;
      const pv = tab[leave][enter];
      for (let j = 0; j <= cols; j++) tab[leave][j] /= pv;
      for (let i = 0; i < m; i++) {
        if (i === leave) continue;
        const f = tab[i][enter];
        if (Math.abs(f) > 1e-14) for (let j = 0; j <= cols; j++) tab[i][j] -= f * tab[leave][j];
      }
      bas[leave] = enter;
    }
  };

  /* phase 1: minimise the sum of artificial variables (cost -1) */
  const cost1 = new Array(cols).fill(0);
  for (let j = n + nSlack; j < cols; j++) cost1[j] = -1;
  pivot(T, basis, cost1);
  let infeasible = 0;
  for (let i = 0; i < m; i++) if (basis[i] >= n + nSlack) infeasible += T[i][cols];
  if (infeasible > 1e-6) return { x: new Array(n).fill(0), obj: 0, infeasible: true };

  /* drive any artificial still in the basis out (it sits at zero) */
  for (let i = 0; i < m; i++) {
    if (basis[i] < n + nSlack) continue;
    let col = -1;
    for (let j = 0; j < n + nSlack; j++) if (Math.abs(T[i][j]) > 1e-9) { col = j; break; }
    if (col < 0) continue;
    const pv = T[i][col];
    for (let j = 0; j <= cols; j++) T[i][j] /= pv;
    for (let r = 0; r < m; r++) {
      if (r === i) continue;
      const f = T[r][col];
      if (Math.abs(f) > 1e-14) for (let j = 0; j <= cols; j++) T[r][j] -= f * T[i][j];
    }
    basis[i] = col;
  }

  /* phase 2: original cost, artificials priced out (cost 0, never enter because
     their reduced cost is <= 0 once the basis is feasible) */
  const cost2 = new Array(cols).fill(0);
  for (let j = 0; j < n; j++) cost2[j] = c[j];
  for (let j = n + nSlack; j < cols; j++) cost2[j] = -1e6;   /* keep artificials out */
  pivot(T, basis, cost2);

  const x = new Array(n).fill(0);
  for (let i = 0; i < m; i++) if (basis[i] < n) x[basis[i]] = Math.max(0, T[i][cols]);
  let obj = 0;
  for (let j = 0; j < n; j++) obj += c[j] * x[j];
  return { x, obj, infeasible: false };
}

/* FBA: maximise ATP yield with flux bounds */
export function fba(S, opts = {}) {
  const M = METABOLITES.length, R = REACTIONS.length;
  const vmin = opts.vmin || new Array(R).fill(-1000), vmax = opts.vmax || new Array(R).fill(1000);
  const c = new Array(R).fill(0);
  c[REACTIONS.indexOf('ATPase')] = 1;          // maximise ATP maintenance flux

  /* shift variables: v = vmin + x, x >= 0, x <= vmax - vmin */
  const A = [], b = [];
  for (let i = 0; i < M; i++) {
    const row = new Array(R).fill(0);
    let rhs = 0;
    for (let j = 0; j < R; j++) { row[j] = S[i * R + j]; rhs -= S[i * R + j] * vmin[j]; }
    A.push(row); b.push(rhs);
  }
  for (let j = 0; j < R; j++) {
    const row = new Array(R).fill(0); row[j] = 1;
    A.push(row); b.push(vmax[j] - vmin[j]);
  }
  const slackRows = new Array(A.length).fill(false);
  for (let i = M; i < A.length; i++) slackRows[i] = true;
  const { x } = simplex(A, b, c, slackRows);
  const v = x.map((xi, j) => vmin[j] + xi);
  /* residual */
  let resid = 0;
  for (let i = 0; i < M; i++) {
    let s = 0; for (let j = 0; j < R; j++) s += S[i * R + j] * v[j];
    resid = Math.max(resid, Math.abs(s));
  }
  return { v, residual: resid };
}

/* Dynamic kinetic flux ODE: dM/dt = S v(M), simple reversible mass action */
export function kineticStep(M, dt, S, k = 0.05) {
  const R = REACTIONS.length, m = METABOLITES.length;
  const v = new Array(R).fill(0);
  for (let j = 0; j < R; j++) {
    let flux = 0;
    for (let i = 0; i < m; i++) flux += S[i * R + j] * M[i];
    v[j] = k * flux;
  }
  const out = M.slice();
  for (let i = 0; i < m; i++) {
    let d = 0; for (let j = 0; j < R; j++) d += S[i * R + j] * v[j];
    out[i] = Math.max(1e-12, M[i] + dt * d);
    if (!Number.isFinite(out[i])) out[i] = 1e-12;
  }
  return out;
}

export default { METABOLITES, REACTIONS, buildStoichiometry, simplex, fba, kineticStep };
