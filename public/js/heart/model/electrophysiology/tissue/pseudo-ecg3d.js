/* Pseudo-ECG from a 3D wavefront.

   Same Gima-Shaw approximation as the 2D version, now with a genuine 3D
   gradient and a genuine 3D distance. This is the reason the morphology
   improves: a curved activation front seen from an electrode does not produce
   the symmetric biphasic complex that a flat 2D wavefront does, so the trace
   starts to look like a real QRS rather than a positive-then-negative pair. */
export function pseudoEcg3D(tissue, electrodes, options) {
  const o = options || {};
  const constant = o.constant === undefined ? 1 : o.constant;
  const nx = tissue.nx, ny = tissue.ny, nz = tissue.nz;
  const nxy = nx * ny, dx = tissue.dx;
  const u = tissue.u, mask = tissue.mask;

  const out = new Float64Array(electrodes.length);

  for (let e = 0; e < electrodes.length; e++) {
    const ex = electrodes[e].x, ey = electrodes[e].y, ez = electrodes[e].z;
    let sum = 0;

    for (let z = 1; z < nz - 1; z++) {
      for (let y = 1; y < ny - 1; y++) {
        for (let x = 1; x < nx - 1; x++) {
          const i = z * nxy + y * nx + x;
          if (!mask[i]) continue;

          const gx = (u[i + 1] - u[i - 1]) / (2 * dx);
          const gy = (u[i + nx] - u[i - nx]) / (2 * dx);
          const gz = (u[i + nxy] - u[i - nxy]) / (2 * dx);
          if (gx === 0 && gy === 0 && gz === 0) continue;

          const rx = ex - x * dx;
          const ry = ey - y * dx;
          const rz = ez - z * dx;
          const r2 = rx * rx + ry * ry + rz * rz;
          if (r2 < 1e-9) continue;
          const invR3 = 1 / (r2 * Math.sqrt(r2));
          sum += (gx * rx + gy * ry + gz * rz) * invR3;
        }
      }
    }
    out[e] = constant * sum;
  }
  return out;
}

/* Limb electrodes placed around the 3D mesh, in the frontal plane, with the
   same RA / LA / LL convention as the 2D version. */
export function limbElectrodes3D(tissue) {
  const w = tissue.nx * tissue.dx;
  const h = tissue.ny * tissue.dx;
  const d = tissue.nz * tissue.dx;
  return {
    RA: { x: -w * 0.5, y: h * 0.5, z: d * 0.5 },
    LA: { x: w * 1.5, y: h * 0.5, z: d * 0.5 },
    LL: { x: w * 0.5, y: -h * 0.7, z: d * 0.5 }
  };
}

export function limbLeads(phi) {
  const I = phi.LA - phi.RA;
  const II = phi.LL - phi.RA;
  const III = II - I;
  return { I, II, III };
}
