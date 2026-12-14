/* Exact solve of the bidomain elliptic equation.

   The bidomain model needs, every timestep,

       div( (Di + De) grad phi_e ) = - div( Di grad Vm )

   with a no-flux boundary. Discretised on the same stencil as the monodomain
   solver this is a symmetric positive semi-definite system: positive definite
   on the subspace orthogonal to constants, singular along the constant mode
   because a uniform potential produces no flux anywhere.

   Jacobi relaxation, used earlier, only reduces the residual slowly -- the
   error's smooth components barely move -- so the field lagged the wavefront
   exactly when it had to move fastest, and conduction was under-predicted at
   small lambda.

   This solves it properly with conjugate gradient and a Jacobi
   preconditioner. CG converges in at most n iterations in exact arithmetic and
   in practice in tens, because the preconditioner removes the diagonal scale.

   The constant mode is handled by projecting the mean out of the iterate every
   step. That is the standard treatment for a pure-Neumann problem, and it is
   also what keeps the residual orthogonal to the null space so CG stays valid.
*/

/* Matrix-free operator: given a conductance lookup, apply the discrete
   divergence. `conductances(i)` must return the six face conductances as an
   array of { j, g } pairs, skipping faces that are outside the tissue. */
export function makeOperator(n, conductances) {
  const cache = new Array(n);

  function faces(i) {
    if (!cache[i]) cache[i] = conductances(i);
    return cache[i];
  }

  /* y = A x, where A is the negative Laplacian with tensor conductances:
         (Ax)_i = sum_f g_f (x_j - x_i)
     This is the operator whose solution is the potential field. */
  function apply(x, y) {
    for (let i = 0; i < n; i++) {
      const f = faces(i);
      let sum = 0;
      for (let k = 0; k < f.length; k++) sum += f[k].g * (x[f[k].j] - x[i]);
      y[i] = sum;
    }
    return y;
  }

  function diagonal() {
    const d = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const f = faces(i);
      let sum = 0;
      for (let k = 0; k < f.length; k++) sum += f[k].g;
      d[i] = sum > 0 ? sum : 1;
    }
    return d;
  }

  return { apply, diagonal, faces, n };
}

function dot(a, b, n) {
  let s = 0;
  for (let i = 0; i < n; i++) s += a[i] * b[i];
  return s;
}

function maxAbs(a, n) {
  let m = 0;
  for (let i = 0; i < n; i++) {
    const v = a[i] < 0 ? -a[i] : a[i];
    if (v > m) m = v;
  }
  return m;
}

function removeMean(a, n) {
  let s = 0;
  for (let i = 0; i < n; i++) s += a[i];
  const m = s / n;
  for (let i = 0; i < n; i++) a[i] -= m;
  return a;
}

/* Solve A x = b for x, in place into `out`.

   Returns the number of iterations used and the final relative residual, so a
   caller can tell whether the tolerance was actually met rather than assuming
   it. */
export function solveCG(operator, b, out, options) {
  const o = options || {};
  const n = operator.n;
  const tol = o.tolerance === undefined ? 1e-9 : o.tolerance;
  const maxIterations = o.maxIterations === undefined ? 400 : o.maxIterations;

  const x = out || new Float64Array(n);
  const r = new Float64Array(n);
  const z = new Float64Array(n);
  const p = new Float64Array(n);
  const ap = new Float64Array(n);
  const diag = operator.diagonal();

  for (let i = 0; i < n; i++) x[i] = 0;

  operator.apply(x, r);
  for (let i = 0; i < n; i++) r[i] = b[i] - r[i];
  removeMean(r, n);

  const bNorm = maxAbs(b, n) || 1;
  let residual = maxAbs(r, n) / bNorm;
  if (residual < tol) return { iterations: 0, residual, converged: true, solution: x };

  for (let i = 0; i < n; i++) z[i] = r[i] / diag[i];
  for (let i = 0; i < n; i++) p[i] = z[i];

  let rz = dot(r, z, n);
  let iterations = 0;

  for (let k = 0; k < maxIterations; k++) {
    operator.apply(p, ap);
    const pAp = dot(p, ap, n);
    if (pAp === 0) break;

    const alpha = rz / pAp;
    for (let i = 0; i < n; i++) x[i] += alpha * p[i];
    for (let i = 0; i < n; i++) r[i] -= alpha * ap[i];

    /* keep the iterate and the residual in the zero-mean subspace */
    removeMean(x, n);
    removeMean(r, n);

    residual = maxAbs(r, n) / bNorm;
    iterations = k + 1;
    if (residual < tol) break;

    for (let i = 0; i < n; i++) z[i] = r[i] / diag[i];
    const rzNew = dot(r, z, n);
    const beta = rzNew / rz;
    rz = rzNew;

    for (let i = 0; i < n; i++) p[i] = z[i] + beta * p[i];
  }

  return { iterations, residual, converged: residual < tol, solution: x };
}

/* A small standalone helper for tests and for callers that just want a Poisson
   solve on a box with unit conductivity. */
export function solvePoissonBox(nx, ny, nz, source, options) {
  const n = nx * ny * nz;
  const nxy = nx * ny;
  const mask = new Uint8Array(n).fill(1);

  const operator = makeOperator(n, (i) => {
    const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / nxy);
    const f = [];
    if (x > 0) f.push({ j: i - 1, g: 1 });
    if (x < nx - 1) f.push({ j: i + 1, g: 1 });
    if (y > 0) f.push({ j: i - nx, g: 1 });
    if (y < ny - 1) f.push({ j: i + nx, g: 1 });
    if (z > 0) f.push({ j: i - nxy, g: 1 });
    if (z < nz - 1) f.push({ j: i + nxy, g: 1 });
    return f;
  });

  return solveCG(operator, source, null, options);
}
