/* Coupling a distributed cardiac source to the torso conductor.

   Every torso result so far used a single current dipole standing in for the
   whole heart. That is the largest remaining simplification: a real heart at
   any instant is a sheet of current sources spread through the wall, and the
   pattern of those sources is what makes the twelve leads differ from one
   another.

   Here the source is the bidomain's extracellular potential field. The current
   leaving each cell is proportional to the gradient of that field, so each
   tissue cell contributes a small dipole

       m = -sigma_e * grad(phi_e) * cellVolume

   and the torso sees the sum. Nothing about the lead pattern is imposed; it
   falls out of where the wavefront happens to be.

   Units are arbitrary throughout -- the output is normalised for comparison,
   not calibrated to millivolts. */

export const DEFAULT_PLACEMENT = {
  /* where the cardiac grid sits inside the torso, in cm */
  centre: [4, 3, 0],
  /* grid units to cm: a 16^3 grid at 0.025 cm per cell is 0.4 cm across,
     which is far too small for a torso. This factor sets the physical size of
     the source region. */
  scale: 2.2,
  /* cells whose gradient is below this fraction of the maximum are dropped,
     which keeps the source list small without changing the pattern */
  threshold: 0.02
};

/* Build the list of current dipoles from a bidomain state. */
export function distributedSources(bidomain, options) {
  const o = Object.assign({}, DEFAULT_PLACEMENT, options || {});
  const nx = bidomain.nx, ny = bidomain.ny, nz = bidomain.nz;
  const nxy = nx * ny;
  const phi = bidomain.phiE;
  const dx = bidomain.dx;

  const cx = (nx - 1) / 2, cy = (ny - 1) / 2, cz = (nz - 1) / 2;
  const [ox, oy, oz] = o.centre;

  /* first pass: find the largest gradient so the threshold is relative */
  let maxGrad = 0;
  for (let z = 1; z < nz - 1; z++) {
    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const i = z * nxy + y * nx + x;
        const gx = (phi[i + 1] - phi[i - 1]) / (2 * dx);
        const gy = (phi[i + nx] - phi[i - nx]) / (2 * dx);
        const gz = (phi[i + nxy] - phi[i - nxy]) / (2 * dx);
        const g = Math.hypot(gx, gy, gz);
        if (g > maxGrad) maxGrad = g;
      }
    }
  }

  if (maxGrad === 0) return { sources: [], maxGrad: 0, kept: 0, total: 0 };

  const cellVolume = dx * dx * dx;
  const sources = [];
  let total = 0;

  for (let z = 1; z < nz - 1; z++) {
    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const i = z * nxy + y * nx + x;
        const gx = (phi[i + 1] - phi[i - 1]) / (2 * dx);
        const gy = (phi[i + nx] - phi[i - nx]) / (2 * dx);
        const gz = (phi[i + nxy] - phi[i - nxy]) / (2 * dx);
        const g = Math.hypot(gx, gy, gz);
        if (g === 0) continue;
        total++;
        if (g < o.threshold * maxGrad) continue;

        sources.push({
          x: ox + (x - cx) * o.scale,
          y: oy + (y - cy) * o.scale,
          z: oz + (z - cz) * o.scale,
          mx: -gx * cellVolume,
          my: -gy * cellVolume,
          mz: -gz * cellVolume
        });
      }
    }
  }

  return { sources, maxGrad, kept: sources.length, total };
}

/* Twelve leads from the distributed source.

   `torso` is a createTorsoEcg() result. Its leads() already does the infinite
   medium field plus the boundary element transfer, so this only has to supply
   the right source list. */
export function twelveLeadsFromBidomain(bidomain, torso, options) {
  const built = distributedSources(bidomain, options);
  if (built.sources.length === 0) {
    const zero = {};
    ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']
      .forEach(k => { zero[k] = 0; });
    return { leads: zero, sourceCount: 0, maxGrad: 0 };
  }
  return {
    leads: torso.leads(built.sources),
    sourceCount: built.sources.length,
    maxGrad: built.maxGrad
  };
}

/* A single dipole with the same net moment, for comparison. This is what the
   torso was being fed before, and the difference between the two is the point
   of the whole exercise. */
export function equivalentSingleDipole(bidomain, options) {
  const built = distributedSources(bidomain, options);
  if (built.sources.length === 0) return null;

  let mx = 0, my = 0, mz = 0, x = 0, y = 0, z = 0;
  for (const s of built.sources) {
    mx += s.mx; my += s.my; mz += s.mz;
    x += s.x; y += s.y; z += s.z;
  }
  const n = built.sources.length;
  return { x: x / n, y: y / n, z: z / n, mx, my, mz };
}

/* Normalised comparison between the distributed source and the single dipole
   that replaces it. The numbers are arbitrary units, so only the ratio and
   the pattern matter. */
export function compareSources(bidomain, torso, options) {
  const distributed = twelveLeadsFromBidomain(bidomain, torso, options);
  const single = equivalentSingleDipole(bidomain, options);
  const singleLeads = single ? torso.leads([single]) : null;

  if (!singleLeads) {
    return { distributed: distributed.leads, single: null, difference: null };
  }

  const keys = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

  function normalise(leads) {
    const scale = Math.max(...keys.map(k => Math.abs(leads[k]))) || 1;
    const out = {};
    keys.forEach(k => { out[k] = leads[k] / scale; });
    return out;
  }

  const a = normalise(distributed.leads);
  const b = normalise(singleLeads);

  let diff = 0;
  keys.forEach(k => { diff = Math.max(diff, Math.abs(a[k] - b[k])); });

  return {
    distributed: a,
    single: b,
    difference: diff,
    sourceCount: distributed.sourceCount
  };
}
