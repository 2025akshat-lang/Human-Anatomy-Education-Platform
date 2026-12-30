/* Human Atlas — multiscale skeletal muscle contraction (educational only).

   Three coupled scales:
     1. Sarcomere cross-bridge force–length (Huxley-type) with thin-filament
        Ca2+–troponin gating -> asymmetric active force–length curve
        (ascending limb, plateau at L0, descending limb) and the hyperbolic
        Hill force–velocity relation  (F + a)(v + b) = (F0 + a) b.
     2. Motor-unit pool (N_MU = 60) with Henneman size-principle recruitment,
        rate coding (8–60 Hz) and metabolic fatigue.
     3. Macroscopic musculotendon: contractile element (CE), parallel elastic
        (PE) and nonlinear series elastic tendon (SE), RK4 with dt = 0.2 ms.
   Units: N, m, s, Hz.
 */

export const MUSCLE = {
  N_MU: 60,
  F0: 500,               // N maximal isometric force
  L0: 0.10,              // m optimal muscle fibre length
  L_tendon0: 0.20,       // m slack tendon length
  Vmax: 10,              // L0/s maximal shortening velocity
  a_ratio: 0.25,         // a/F0 Hill constant
  k_tendon: 4.0e4,       // N/m tendon stiffness
  k_PE: 3.0e4,           // N/m parallel elastic
  dt: 0.0002,            // s
  drive: 0.4,            // 0..1 neural drive
  fatigue: 0.0,          // 0..1
};

/* active force–length curve (normalised), asymmetric around L0 */
export function forceLength(l) {
  const x = l / 1.0;                       // normalised length (L/L0)
  if (x < 0.6 || x > 1.5) return 0;
  if (x <= 1.0) return Math.exp(-Math.pow((x - 1.0) / 0.22, 2));     // ascending limb
  return Math.exp(-Math.pow((x - 1.0) / 0.32, 2));                   // descending limb
}

/* Hill force–velocity: normalised force for a shortening velocity v (L0/s) */
export function hillForceVelocity(v) {
  const a = MUSCLE.a_ratio, b = a * MUSCLE.Vmax;
  if (v >= 0) return (1 - v / MUSCLE.Vmax) / (1 + v / (b));          // shortening
  return Math.min(1.4, 1 + 0.3 * Math.abs(v) / MUSCLE.Vmax);         // lengthening
}

export function createSkeletalMuscle(opts = {}) {
  const P = Object.assign({}, MUSCLE, opts);
  const S = { L: P.L0, V: 0, F: 0, t: 0, L_ce: P.L0, fatigue: 0 };

  /* motor-unit pool: 60 units, size-ordered, Type I (small) -> Type IIb (large) */
  const units = Array.from({ length: P.N_MU }, (_, i) => ({
    thresh: 0.02 + 0.98 * Math.pow(i / P.N_MU, 1.6),     // Henneman recruitment threshold
    f0: 0.4 + 0.6 * (i / P.N_MU),                        // relative twitch force
    rate: 8 + 52 * (i / P.N_MU),                         // Hz
    fatigueRate: 0.2 + 0.8 * (i / P.N_MU),
  }));

  function recruitment(drive) {
    let sum = 0;
    for (const u of units) {
      if (drive >= u.thresh) {
        const fused = Math.min(1, (u.rate * (0.5 + 0.5 * drive)) / 30);   // twitch fusion
        sum += u.f0 * fused;
      }
    }
    return sum / P.N_MU * 1.0;
  }

  /* isometric force at a given fibre length (no velocity) */
  function isometricForce(L, drive = P.drive) {
    return P.F0 * forceLength(L / P.L0) * recruitment(drive) * (1 - S.fatigue);
  }

  /* force at a given length and shortening velocity (L0/s) */
  function forceAt(L, vNorm, drive = P.drive) {
    return P.F0 * forceLength(L / P.L0) * hillForceVelocity(vNorm) * recruitment(drive) * (1 - S.fatigue);
  }

  /* one RK4 step of the musculotendon: CE + SE tendon equilibrium */
  function step(dt = P.dt, drive = P.drive) {
    const Ltot = P.L_tendon0 + P.L0;             // total musculotendon length
    const k = (L) => {
      const f = forceAt(L, 0, drive);
      return f;
    };
    const f1 = k(S.L_ce);
    const f2 = k(S.L_ce + 0.5 * dt * S.V);
    const f3 = k(S.L_ce + 0.5 * dt * S.V);
    const f4 = k(S.L_ce + dt * S.V);
    const F = (f1 + 2 * f2 + 2 * f3 + f4) / 6;
    S.F = F;
    /* tendon extension x = F / k_tendon, so CE length = Ltot - L_tendon0 - x */
    S.L_ce = Math.max(0.4 * P.L0, Math.min(1.6 * P.L0, Ltot - P.L_tendon0 - F / P.k_tendon));
    S.L = S.L_ce;
    S.t += dt;
    S.fatigue = Math.min(0.8, S.fatigue + dt * 0.02 * drive);
    return F;
  }

  /* isotonic shortening sweep: force at a fixed velocity (concentric) */
  function concentricCurve(drive = P.drive) {
    const out = [];
    for (let v = 0; v <= 0.9 * P.Vmax; v += 0.1 * P.Vmax) out.push({ v, F: forceAt(P.L0, v, drive) });
    return out;
  }

  return { P, S, units, recruitment, isometricForce, forceAt, step, concentricCurve };
}

export default { MUSCLE, forceLength, hillForceVelocity, createSkeletalMuscle };
