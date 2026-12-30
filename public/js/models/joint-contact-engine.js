/* Human Atlas — articular joint contact mechanics (educational only).

   Elastic-foundation / penalty Hertzian contact solver between curved
   articular surfaces: peak contact pressure, contact patch area and
   pressure-centroid migration.  Units: Pa, m^2, N.
 */
export const CONTACT = {
  radius1: 0.025, radius2: 0.030,   // m articulating radii
  E: 1e9, nu: 0.3,                  // subchondral stiffness
  load: 2000,                       // N joint load
  tilt: 0.0,                        // rad surface tilt (shifts the centroid)
  gridN: 64,
};

export function createJointContact(opts = {}) {
  const P = Object.assign({}, CONTACT, opts);
  const R = 1 / (1 / P.radius1 + 1 / P.radius2);           // effective radius
  const Estar = P.E / (1 - P.nu * P.nu);
  /* Hertzian: a = (3 F R / (4 E*))^(1/3), p_max = 3 F / (2 pi a^2) */
  const a = Math.cbrt(3 * P.load * R / (4 * Estar));
  const pMax = 3 * P.load / (2 * Math.PI * a * a);
  const area = Math.PI * a * a;

  /* elastic-foundation grid for the pressure map and centroid */
  const n = P.gridN;
  const p = new Float32Array(n * n);
  let sx = 0, sy = 0, sw = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i - n / 2) / (n / 2) * a * 1.5, y = (j - n / 2) / (n / 2) * a * 1.5;
    const r = Math.hypot(x - P.tilt * a, y);
    const val = r < a ? pMax * Math.sqrt(Math.max(0, 1 - (r / a) ** 2)) : 0;
    p[j * n + i] = val;
    sx += val * x; sy += val * y; sw += val;
  }
  return { P, a, pMax, area, pressureMap: p, gridN: n,
    centroid: { x: sw ? sx / sw : 0, y: sw ? sy / sw : 0 },
    meanPressure: P.load / area };
}

export default { CONTACT, createJointContact };
