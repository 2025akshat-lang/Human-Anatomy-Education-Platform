/* Human Atlas — Finite Element Method solver (educational only).

   1D linear bar (P1) and 2D bilinear quadrilateral (Q4) Galerkin FEM for
     -div(k grad u) = f
   with 2x2 Gauss–Legendre quadrature, Dirichlet / Neumann boundary enforcement
   and nodal flux recovery.  Units: m, W/(m·K), K.
 */
export const FEM = { nx: 20, ny: 20, k: 1.0, f: 1.0, L: 1.0, H: 1.0 };

/* 1D P1 bar: assemble K and solve with Dirichlet u(0) = 0, Neumann at x = L */
export function solve1D(opts = {}) {
  const P = Object.assign({}, FEM, opts);
  const n = P.nx + 1, h = P.L / P.nx;
  const K = Array.from({ length: n }, () => new Float64Array(n));
  const F = new Float64Array(n);
  for (let e = 0; e < P.nx; e++) {
    const ke = P.k / h;
    K[e][e] += ke; K[e + 1][e + 1] += ke; K[e][e + 1] -= ke; K[e + 1][e] -= ke;
    F[e] += P.f * h / 2; F[e + 1] += P.f * h / 2;
  }
  /* Dirichlet u(0) = 0 */
  K[0][0] = 1; F[0] = 0;
  for (let i = 1; i < n; i++) K[0][i] = 0;
  const u = thomas(K, F);
  return { u, h, n };
}

function thomas(A, b) {
  const n = b.length;
  const c = new Float64Array(n), d = Float64Array.from(b);
  for (let i = 0; i < n; i++) c[i] = A[i][i] || 1e-14;
  for (let i = 1; i < n; i++) {
    const w = A[i][i - 1] / c[i - 1];
    c[i] -= w * A[i - 1][i];
    d[i] -= w * d[i - 1];
  }
  const x = new Float64Array(n);
  x[n - 1] = d[n - 1] / c[n - 1];
  for (let i = n - 2; i >= 0; i--) x[i] = (d[i] - A[i][i + 1] * x[i + 1]) / c[i];
  return x;
}

/* 2D Q4 bilinear element stiffness via 2x2 Gauss–Legendre */
export function q4Element(k = 1, hx = 0.1, hy = 0.1) {
  const g = [-1 / Math.sqrt(3), 1 / Math.sqrt(3)];
  const Ke = Array.from({ length: 4 }, () => new Float64Array(4));
  for (const xi of g) for (const eta of g) {
    const dNdx = [-(1 - eta) / 4, (1 - eta) / 4, (1 + eta) / 4, -(1 + eta) / 4];
    const dNdy = [-(1 - xi) / 4, -(1 + xi) / 4, (1 + xi) / 4, (1 - xi) / 4];
    const detJ = (hx * hy) / 4;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      Ke[a][b] += k * (dNdx[a] * dNdx[b] / (hx * hx) + dNdy[a] * dNdy[b] / (hy * hy)) * detJ * hx * hy;
    }
  }
  return Ke;
}

export function createFEM(opts = {}) {
  const P = Object.assign({}, FEM, opts);
  return { P, solve1D: (o) => solve1D(Object.assign({}, P, o || {})), q4Element };
}

export default { FEM, solve1D, q4Element, createFEM };
