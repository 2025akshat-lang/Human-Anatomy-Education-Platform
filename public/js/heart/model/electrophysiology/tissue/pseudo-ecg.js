/* Pseudo-ECG from the propagating wavefront.

   This is the Gima-Shaw approximation. The extracellular potential at an
   electrode is proportional to the integral, over the tissue, of the
   transmembrane potential gradient projected onto the direction from each
   source element to the electrode:

       phi(x_e) = (a^2 sigma_i / 4 sigma_e) * sum  grad(Vm) . (x_e - x) / |x_e - x|^3

   It is not a full torso volume conductor solution -- that needs a
   boundary-element model over the body surface -- but it captures the shape of
   a QRS complex and, crucially, the shape CHANGES with the rhythm. A spiral
   wave produces a very different trace from a planar wave, and that is the
   point: the ECG is now a consequence of the propagation, not a fitted curve. */
export function pseudoEcg(tissue, electrodes, options) {
  const o = options || {};
  const constant = o.constant === undefined ? 1 : o.constant;
  const nx = tissue.nx, ny = tissue.ny, u = tissue.u, dx = tissue.dx;

  const out = new Float64Array(electrodes.length);

  for (let e = 0; e < electrodes.length; e++) {
    const ex = electrodes[e].x, ey = electrodes[e].y;
    let sum = 0;

    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const i = y * nx + x;
        /* central difference gradient of Vm */
        const gx = (u[i + 1] - u[i - 1]) / (2 * dx);
        const gy = (u[i + nx] - u[i - nx]) / (2 * dx);
        if (gx === 0 && gy === 0) continue;

        const rx = ex - x * dx;
        const ry = ey - y * dx;
        const r2 = rx * rx + ry * ry;
        if (r2 < 1e-9) continue;
        const invR3 = 1 / (r2 * Math.sqrt(r2));
        sum += (gx * rx + gy * ry) * invR3;
      }
    }
    out[e] = constant * sum;
  }
  return out;
}

/* Electrode layout for the six limb leads, in the same 2D frontal plane as the
   tissue sheet. Right arm left, left arm right, left leg below. */
export function limbElectrodes(tissue) {
  const w = tissue.nx * tissue.dx;
  const h = tissue.ny * tissue.dx;
  return {
    RA: { x: -w * 0.4, y: h * 0.5 },
    LA: { x: w * 1.4, y: h * 0.5 },
    LL: { x: w * 0.5, y: h * 1.9 }
  };
}

/* Lead I, II, III from electrode potentials, exactly as on a real ECG. */
export function limbLeads(phi) {
  const I = phi.LA - phi.RA;
  const II = phi.LL - phi.RA;
  const III = II - I;
  return { I, II, III };
}
