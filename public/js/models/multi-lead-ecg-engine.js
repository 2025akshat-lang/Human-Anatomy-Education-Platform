/* Human Atlas — 12-lead ECG from a 3D Frank vectorcardiogram (educational only).

   The Frank orthogonal dipole d(t) = [d_x, d_y, d_z] is projected through the
   Dower lead-vector matrix onto the 12 standard leads.  aVR / aVL / aVF are
   then derived from I, II, III so the Einthoven (II = I + III) and Goldberger
   (aVR + aVL + aVF = 0) algebraic identities hold exactly.
   Units: mV.
 */
export const DOWER = {
  /* rows: x, y, z coefficients for leads I, II, III, V1..V6 */
  I: [0.632, 0.0, 0.0],
  II: [0.235, 1.0, 0.0],
  III: [-0.397, 1.0, 0.0],
  V1: [-0.515, 0.157, -0.917],
  V2: [0.044, 0.164, -1.387],
  V3: [0.882, 0.098, -1.277],
  V4: [1.213, 0.127, -0.601],
  V5: [1.125, 0.127, -0.086],
  V6: [0.831, 0.076, 0.230],
};

export function leadsFromDipole(dx, dy, dz, M = DOWER) {
  const dot = (row) => row[0] * dx + row[1] * dy + row[2] * dz;
  const I = dot(M.I), II = dot(M.II), III = dot(M.III);
  return {
    I, II, III,
    aVR: -(I + II) / 2, aVL: (I - III) / 2, aVF: (II + III) / 2,
    V1: dot(M.V1), V2: dot(M.V2), V3: dot(M.V3),
    V4: dot(M.V4), V5: dot(M.V5), V6: dot(M.V6),
  };
}

/* dipole from the McSharry ECG signal (z) and its phase (x, y) */
export function dipoleFromPhase(x, y, z) {
  return { dx: x * z * 0.1, dy: y * z * 0.1, dz: z };
}

export function createMultiLeadECG(opts = {}) {
  const n = opts.samples ?? 500;
  const buffer = new Float32Array(n * 12);
  const names = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  let idx = 0;

  function push(d) {
    const L = leadsFromDipole(d.dx, d.dy, d.dz);
    const row = idx % n;
    for (let k = 0; k < 12; k++) buffer[row * 12 + k] = L[names[k]];
    idx++;
    return L;
  }

  function identities(L) {
    return {
      einthovenError: Math.abs(L.II - (L.I + L.III)),
      goldbergerError: Math.abs(L.aVR + L.aVL + L.aVF),
    };
  }

  return { n, buffer, names, push, identities };
}

export default { DOWER, leadsFromDipole, dipoleFromPhase, createMultiLeadECG };
