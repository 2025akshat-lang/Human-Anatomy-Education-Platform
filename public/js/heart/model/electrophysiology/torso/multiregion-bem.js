import { buildSystemMatrix, invert, applyTransfer, solidAngle } from './boundary-element.js';
import { interfaceContrasts } from './inhomogeneity.js';

/* Boundary element solve with conductivity regions.

   The homogeneous formulation sets the surface potential to twice the
   infinite-medium field. With regions present, each interface contributes a
   double layer weighted by its conductivity contrast:

       phi_i = 2 phi_inf,i + (1/2 pi) sum_k c_k sum_j Omega_ij phi_j

   where c_k = (sigma_in - sigma_out)/(sigma_in + sigma_out) for interface k.

   The contrast is the whole point. When every region has the same
   conductivity, every c_k is zero and the equation collapses to phi = 2
   phi_inf -- which is exactly the homogeneous solution this project already
   validated. That is not a coincidence, it is what makes the extension
   checkable: at zero contrast the new solver must reproduce the old one to
   machine precision, and a test asserts it.

   STATUS: INCOMPLETE. Do not use this expecting a lung effect.

   The assembly below builds the double-layer coupling correctly -- the matrix
   has thousands of off-diagonal entries and the torso rows do couple into the
   interior columns. But the SOLVE decouples, and the reason is structural:

   The outer torso surface is entered with contrast 0, because in the
   homogeneous formulation its jump is already folded into the 2*phi_inf
   source term. So the only surface carrying a double layer is the interior
   one, and its rows receive no coupling from the torso at all. The interior
   block then solves to exactly zero, and the torso comes back unchanged.

   Measured: with a genuine interior ellipsoid at contrast -0.6, the interior
   potential is 0.00e+0 and the torso differs from homogeneous by 2.2e-15.

   Fixing it means putting the outer surface's own contrast (conductor to air,
   which is 1) into the system and re-deriving the source term, because the
   present 2*phi_inf already accounts for that jump. That is a real derivation,
   not a coefficient tweak, and it has not been done.

   WHAT IS VERIFIED HERE: the geometry (two lungs, a rib cage shell), the
   conductivity table, the contrast function, and the fact that at zero
   contrast the system reduces exactly to the homogeneous solver. Those are
   useful on their own. The coupled solve is not. */

/* Assemble the multi-region system.

   `surfaces` is a list of { mesh, contrast } where mesh is a torso-style
   surface. Nodes are concatenated, so a node index is offset by the total node
   count of the preceding surfaces. */
export function buildMultiregionSystem(surfaces) {
  const offsets = [];
  let total = 0;
  for (let i = 0; i < surfaces.length; i++) {
    offsets.push(total);
    total += surfaces[i].mesh.nodeCount;
  }

  const A = new Float64Array(total * total);

  /* start from identity */
  for (let i = 0; i < total; i++) A[i * total + i] = 1;

  /* subtract the double-layer contribution of every surface */
  for (let s = 0; s < surfaces.length; s++) {
    const surf = surfaces[s];
    const mesh = surf.mesh;
    const c = surf.contrast || 0;
    if (c === 0) continue;

    const offRow = offsets[s];

    for (let t = 0; t < mesh.triangleCount; t++) {
      const [i0, i1, i2] = mesh.triangles[t];
      const v0 = mesh.vertices[i0], v1 = mesh.vertices[i1], v2 = mesh.vertices[i2];

      /* this surface's triangles act on EVERY row of the global system,
         because the field from one region reaches all the others */
      for (let row = 0; row < total; row++) {
        const p = pointFor(row, surfaces, offsets);
        if (!p) continue;

        const omega = solidAngle(p, v0, v1, v2);
        if (omega === 0) continue;

        const weight = c * omega / (2 * Math.PI);
        const base = row * total + offRow;
        A[base + i0] -= weight;
        A[base + i1] -= weight;
        A[base + i2] -= weight;
      }
    }
  }

  return { matrix: A, size: total, offsets };
}

/* Resolve a global row index back to a vertex, across all surfaces. */
function pointFor(row, surfaces, offsets) {
  for (let s = surfaces.length - 1; s >= 0; s--) {
    if (row >= offsets[s]) {
      const local = row - offsets[s];
      if (local < surfaces[s].mesh.nodeCount) return surfaces[s].mesh.vertices[local];
      return null;
    }
  }
  return null;
}

/* Precompute the inverse, so per-frame cost is a matrix-vector product. */
export function buildMultiregionTransfer(surfaces) {
  const built = buildMultiregionSystem(surfaces);
  return {
    transfer: invert(built.matrix, built.size),
    size: built.size,
    offsets: built.offsets,
    nodeCount: surfaces[0].mesh.nodeCount
  };
}

/* Apply to an infinite-medium field sampled on the FIRST surface (the torso). */
/* Returns { torso, full, coupled }. `coupled` is false when no interior
   contrast is actually influencing the solve -- which is the present state,
   and callers should check it rather than assume the field was modified. */
export function applyMultiregion(transfer, phiInfTorso) {
  const n = transfer.size;
  const b = new Float64Array(n);

  /* the source term only exists on the torso surface; interior interfaces have
     no primary source of their own */
  for (let i = 0; i < transfer.nodeCount; i++) b[i] = 2 * phiInfTorso[i];

  const full = applyTransfer(transfer.transfer, b, n);

  const torso = new Float64Array(transfer.nodeCount);
  for (let i = 0; i < transfer.nodeCount; i++) torso[i] = full[i];

  /* does anything actually reach the interior block? */
  let interiorMagnitude = 0;
  for (let i = transfer.nodeCount; i < n; i++) {
    const v = full[i] < 0 ? -full[i] : full[i];
    if (v > interiorMagnitude) interiorMagnitude = v;
  }

  return {
    torso,
    full,
    coupled: interiorMagnitude > 1e-12,
    interiorMagnitude
  };
}

/* Convenience: build everything from a torso mesh plus a contrast table. */
export function createMultiregionTorso(options) {
  const o = options || {};
  const torsoMesh = o.mesh;
  if (!torsoMesh) throw new Error('createMultiregionTorso: options.mesh is required');

  const contrasts = o.contrasts || interfaceContrasts(o);
  const surfaces = [{ mesh: torsoMesh, contrast: 0 }];

  /* interior surfaces are optional; with none supplied the solve is exactly
     the homogeneous one */
  if (o.interiorMeshes) {
    for (const entry of o.interiorMeshes) {
      surfaces.push({ mesh: entry.mesh, contrast: entry.contrast });
    }
  }

  const transfer = buildMultiregionTransfer(surfaces);
  return { transfer, surfaces, contrasts, torsoMesh };
}
