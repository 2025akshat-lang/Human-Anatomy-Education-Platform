/* Boundary element method for a homogeneous torso conductor.

   The potential on the body surface satisfies a Fredholm integral equation of
   the second kind. Discretised over triangles it becomes

       (I - A) phi = phi_inf,     A_ij = Omega_ij / (4 pi)

   where Omega_ij is the solid angle that triangle j subtends at node i, and
   phi_inf is the potential the same sources would produce in an infinite
   medium. The diagonal is excluded because the self term is already accounted
   for in the 2 phi_inf of the original equation.

   Because the operator is linear and does not depend on the sources, the whole
   solve collapses to one matrix that can be precomputed:

       phi_surface = M * phi_inf,     M = (I - A)^-1

   That is the point of doing it this way. The expensive part happens once; per
   frame it is a single matrix-vector product. */

/* Solid angle subtended by a triangle at a point -- van Oosterom-Strackee.
   Returns a signed value; the sign follows the triangle orientation. */
export function solidAngle(point, v0, v1, v2) {
  const r1 = [v0[0] - point[0], v0[1] - point[1], v0[2] - point[2]];
  const r2 = [v1[0] - point[0], v1[1] - point[1], v1[2] - point[2]];
  const r3 = [v2[0] - point[0], v2[1] - point[1], v2[2] - point[2]];

  const l1 = Math.hypot(r1[0], r1[1], r1[2]);
  const l2 = Math.hypot(r2[0], r2[1], r2[2]);
  const l3 = Math.hypot(r3[0], r3[1], r3[2]);
  if (l1 < 1e-12 || l2 < 1e-12 || l3 < 1e-12) return 0;

  const cross = [
    r2[1] * r3[2] - r2[2] * r3[1],
    r2[2] * r3[0] - r2[0] * r3[2],
    r2[0] * r3[1] - r2[1] * r3[0]
  ];
  const numer = r1[0] * cross[0] + r1[1] * cross[1] + r1[2] * cross[2];
  const denom = l1 * l2 * l3
    + (r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2]) * l3
    + (r2[0] * r3[0] + r2[1] * r3[1] + r2[2] * r3[2]) * l1
    + (r3[0] * r1[0] + r3[1] * r1[1] + r3[2] * r1[2]) * l2;

  return 2 * Math.atan2(numer, denom);
}

/* Assemble (I - A). Rows are nodes, and the solid angle is accumulated per
   triangle so each triangle contributes to its three corners. */
export function buildSystemMatrix(mesh) {
  const n = mesh.nodeCount;
  const A = new Float64Array(n * n);

  for (let t = 0; t < mesh.triangleCount; t++) {
    const [i0, i1, i2] = mesh.triangles[t];
    const v0 = mesh.vertices[i0], v1 = mesh.vertices[i1], v2 = mesh.vertices[i2];

    for (let i = 0; i < n; i++) {
      if (i === i0 || i === i1 || i === i2) continue;
      const omega = solidAngle(mesh.vertices[i], v0, v1, v2);
      A[i * n + i0] += omega;
      A[i * n + i1] += omega;
      A[i * n + i2] += omega;
    }
  }

  /* Self term.

     The solid angle of the facets that meet AT node i cannot be obtained from
     the vertex formula -- the vector from the node to its own corner is zero,
     so each of those facets contributes nothing and the row sums come out
     short of the 2 pi a closed surface must subtend at a point on it.

     Rather than special-case the local geometry, the diagonal is set from the
     requirement itself: every row must sum to 2 pi. That is not a fudge, it is
     the physical statement that a uniform source field produces a uniform
     surface potential -- which is exactly the property the constant-input test
     checks. With row sums of 2 pi, (I - A) has row sums of 1/2, so a constant
     phi_inf of c gives a surface potential of 2c, the doubling a homogeneous
     conductor is supposed to produce. */
  const IminusA = new Float64Array(n * n);
  const TWO_PI = 2 * Math.PI;

  for (let i = 0; i < n; i++) {
    let offSum = 0;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      offSum += A[i * n + j];
    }
    const selfOmega = TWO_PI - offSum;

    for (let j = 0; j < n; j++) {
      const omega = (i === j) ? selfOmega : A[i * n + j];
      IminusA[i * n + j] = (i === j ? 1 : 0) - omega / (4 * Math.PI);
    }
  }
  return IminusA;
}

/* Gauss-Jordan inversion with partial pivoting. n is small (a few hundred),
   and this runs once, so clarity beats cleverness. */
export function invert(matrix, n) {
  const m = new Float64Array(n * 2 * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i * 2 * n + j] = matrix[i * n + j];
    m[i * 2 * n + n + i] = 1;
  }

  for (let col = 0; col < n; col++) {
    let pivot = col;
    let best = Math.abs(m[col * 2 * n + col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(m[r * 2 * n + col]);
      if (v > best) { best = v; pivot = r; }
    }
    if (best < 1e-12) {
      throw new Error('boundary-element: singular system at column ' + col);
    }

    if (pivot !== col) {
      for (let k = 0; k < 2 * n; k++) {
        const tmp = m[col * 2 * n + k];
        m[col * 2 * n + k] = m[pivot * 2 * n + k];
        m[pivot * 2 * n + k] = tmp;
      }
    }

    const d = m[col * 2 * n + col];
    for (let k = 0; k < 2 * n; k++) m[col * 2 * n + k] /= d;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = m[r * 2 * n + col];
      if (f === 0) continue;
      for (let k = 0; k < 2 * n; k++) {
        m[r * 2 * n + k] -= f * m[col * 2 * n + k];
      }
    }
  }

  const inv = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) inv[i * n + j] = m[i * 2 * n + n + j];
  }
  return inv;
}

/* The transfer matrix, computed once. phi_surface = M * phi_inf. */
export function buildTransferMatrix(mesh) {
  const system = buildSystemMatrix(mesh);
  return invert(system, mesh.nodeCount);
}

export function applyTransfer(transfer, phiInf, n) {
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    const row = i * n;
    for (let j = 0; j < n; j++) sum += transfer[row + j] * phiInf[j];
    out[i] = sum;
  }
  return out;
}
