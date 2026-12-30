/* Human Atlas — ligament damage mechanics (educational only).

   Mullins softening plus the Simo–Ju strain-driven internal damage threshold
       Xi(t) = max_{s <= t} Psi_0(s)
   capturing the irreversible loading–unloading loop shift.  Units: Pa, J/m^3.
 */
export const LIG_DMG = { E: 2.0e8, maxStrain: 0.10, steps: 100, strainRate: 0.001 };

export function createLigamentDamage(opts = {}) {
  const P = Object.assign({}, LIG_DMG, opts);
  const S = { t: 0, strain: 0, Xi: 0, damage: 0 };
  const psi0 = (e) => 0.5 * P.E * e * e;                 // undamaged strain energy
  function step(dt = 0.01) {
    S.t += dt;
    S.strain += P.strainRate;
    if (S.strain > P.maxStrain) S.strain = 0;             // unload back to zero
    const psi = psi0(Math.max(0, S.strain));
    S.Xi = Math.max(S.Xi, psi);                           // internal damage threshold
    S.damage = S.Xi > 0 ? Math.min(0.9, 1 - Math.sqrt(psi0(Math.max(0, S.strain)) / Math.max(S.Xi, 1e-12))) : 0;
    const stress = P.E * Math.max(0, S.strain) * (1 - S.damage);
    return { strain: S.strain, stress, damageThreshold: S.Xi, damage: S.damage, t: S.t };
  }
  return { P, S, step };
}

export default { LIG_DMG, createLigamentDamage };
