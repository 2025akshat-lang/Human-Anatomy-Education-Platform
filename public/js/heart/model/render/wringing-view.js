/* Applying the wringing to a mesh.

   The mechanics module produces, for one activation value, a rotation for each
   shell through the wall and a wall thickening. This module turns that into a
   vertex deformation: each vertex is rotated about the long axis by an amount
   that interpolates between the basal and apical rotation, and its radius is
   scaled by the thickening.

   Two rules make this safe to call every frame:

     1. The deformation is always computed FROM the captured rest positions,
        never applied cumulatively. A cumulative twist would wind the mesh up
        until it tore itself apart.
     2. The caller's buffer is written in place, so no allocation happens per
        frame.

   Which axis is "long" depends on the model. The atlas builds the heart with
   y vertical, so that is the default; pass `axis` to change it. */

function axisIndices(axis) {
  if (axis === 'x') return { along: 0, u: 1, v: 2 };
  if (axis === 'z') return { along: 2, u: 0, v: 1 };
  return { along: 1, u: 0, v: 2 };
}

/* Capture the rest positions and the extent along the long axis. */
export function captureRest(mesh, options) {
  const o = options || {};
  const axis = o.axis || 'y';
  const idx = axisIndices(axis);

  const attr = mesh && mesh.attributes && mesh.attributes.position;
  if (!attr || !attr.array) {
    throw new Error('captureRest: mesh.attributes.position.array is required');
  }

  const rest = Float32Array.from(attr.array);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < rest.length; i += 3) {
    const a = rest[i + idx.along];
    if (a < lo) lo = a;
    if (a > hi) hi = a;
  }
  if (!isFinite(lo) || !isFinite(hi) || hi - lo < 1e-9) {
    lo = 0; hi = 1;
  }

  return { rest, lo, hi, axis, idx, count: rest.length / 3 };
}

/* Write the deformed positions into `out`.

   `frame` is a contractionFrame from mechanics/fibre-contraction.js:
     base      rotation at the base
     apex      rotation at the apex
     shells[].thickening
   A single thickening is used for the whole mesh, taken from the outer shell,
   because the variation through the wall is under 1 % and a per-shell radius
   change would need the mesh to be split by depth. */
export function writeWringing(captured, frame, out, options) {
  const o = options || {};
  const gain = o.gain === undefined ? 1 : o.gain;
  const { rest, lo, hi, idx } = captured;
  const span = hi - lo || 1;

  const baseRot = (frame.base || 0) * gain;
  const apexRot = (frame.apex || 0) * gain;

  const shells = frame.shells || [];
  const thickening = shells.length
    ? shells[0].thickening * gain
    : 0;

  /* centre of the cross-section, so the twist is about the long axis and not
     about the world origin */
  let cu = 0, cv = 0, n = 0;
  for (let i = 0; i < rest.length; i += 3) {
    cu += rest[i + idx.u];
    cv += rest[i + idx.v];
    n++;
  }
  cu /= (n || 1);
  cv /= (n || 1);

  const radiusScale = 1 + thickening;

  for (let i = 0; i < rest.length; i += 3) {
    const along = rest[i + idx.along];
    const t = (along - lo) / span;

    const angle = baseRot + (apexRot - baseRot) * t;
    const ca = Math.cos(angle), sa = Math.sin(angle);

    const du = rest[i + idx.u] - cu;
    const dv = rest[i + idx.v] - cv;

    out[i + idx.along] = along;
    out[i + idx.u] = cu + (du * ca - dv * sa) * radiusScale;
    out[i + idx.v] = cv + (du * sa + dv * ca) * radiusScale;
  }

  return out;
}

/* A reusable deformer for one mesh. Call update() once per frame. */
export function createWringingDeformer(mesh, options) {
  const captured = captureRest(mesh, options);
  const target = mesh.attributes.position.array;

  function update(frame) {
    writeWringing(captured, frame, target, options);
    if (mesh.attributes.position.needsUpdate !== undefined) {
      mesh.attributes.position.needsUpdate = true;
    }
    return target;
  }

  function reset() {
    for (let i = 0; i < captured.rest.length; i++) target[i] = captured.rest[i];
    if (mesh.attributes.position.needsUpdate !== undefined) {
      mesh.attributes.position.needsUpdate = true;
    }
    return target;
  }

  return { update, reset, captured, vertexCount: captured.count };
}

/* Convenience: the deformation for a plain position array, for tests and for
   callers that do not have a mesh object. */
export function deformPositions(positions, frame, options) {
  const o = options || {};
  const fake = { attributes: { position: { array: positions } } };
  const captured = captureRest(fake, o);
  const out = new Float32Array(positions.length);
  return writeWringing(captured, frame, out, o);
}
