/* Human Atlas — Monte Carlo photon transport in tissue (educational only).

   Educational 2D slab/voxel Monte Carlo: Beer–Lambert free-path sampling
   s = -ln(U) / mu_t, photoelectric absorption vs isotropic / Henyey–Greenstein
   scattering; records reflectance, transmittance and the depth energy
   deposition profile.  Physics transport demo only — zero radiotherapy use.
   Units: mm, 1/mm, J.
 */
export const RAD = {
  N: 5000,                 // photons
  width: 20, depth: 10,    // mm slab
  mu_a: 0.05,              // 1/mm absorption
  mu_s: 1.0,               // 1/mm scattering
  g: 0.8,                  // Henyey–Greenstein anisotropy
  nz: 40,                  // depth bins
  maxSteps: 200,
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function henyeyGreenstein(g, rng) {
  const xi = rng();
  const s = (1 - g * g) / (1 - g + 2 * g * xi);
  return Math.min(1, Math.max(-1, (1 + g * g - s * s) / (2 * g + 1e-12)));
}

export function createRadiationTransport(opts = {}) {
  const P = Object.assign({}, RAD, opts);
  const rng = mulberry32(P.seed);
  const mu_t = P.mu_a + P.mu_s;
  const albedo = P.mu_s / mu_t;
  const deposit = new Float64Array(P.nz);
  const dz = P.depth / P.nz;
  let reflected = 0, transmitted = 0;

  function run() {
    for (let p = 0; p < P.N; p++) {
      let x = 0, z = 0, w = 1;
      let dirZ = 1;
      for (let step = 0; step < P.maxSteps && w > 1e-4; step++) {
        const s = -Math.log(Math.max(rng(), 1e-12)) / mu_t;
        z += dirZ * s;
        /* absorption */
        w *= 1 - P.mu_a / mu_t;
        const bin = Math.min(P.nz - 1, Math.max(0, Math.floor(z / dz)));
        if (z >= 0 && z < P.depth) deposit[bin] += w * (P.mu_a / mu_t);
        if (z < 0) { reflected += w; break; }
        if (z > P.depth) { transmitted += w; break; }
        /* scatter */
        if (rng() < albedo) dirZ = henyeyGreenstein(P.g, rng);
      }
    }
    return { reflectance: reflected / P.N, transmittance: transmitted / P.N, deposit, dz };
  }

  return { P, deposit, run };
}

export default { RAD, mulberry32, henyeyGreenstein, createRadiationTransport };
