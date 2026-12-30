/* Human Atlas — molecular–cellular–organ physiological coupling (educational only).

   Receptor–ligand binding kinetics (Kd, fractional occupancy theta) ->
   intracellular second-messenger (cAMP / Ca2+) amplification -> organ-level
   contractility and chronotropy response.  Units: nM, %, bpm.
 */
export const MCO = {
  ligand: 0, Kd: 10, theta: 0, cAMP: 1, Ca: 0.1, dt: 0.01,
  contractility: 1, HR: 70,
};

export function createMolecularCellularOrgan(opts = {}) {
  const P = Object.assign({}, MCO, opts);
  const S = { t: 0, theta: 0, cAMP: 1, Ca: 0.1, contractility: 1, HR: 70 };

  function step(dt = P.dt) {
    S.t += dt;
    /* receptor–ligand binding: theta = L / (Kd + L) */
    const theta = P.ligand / (P.Kd + P.ligand);
    S.theta += dt * (theta - S.theta) / 0.05;
    /* second messenger amplification (G-protein cascade gain ~4x) */
    S.cAMP += dt * (1 + 4 * S.theta - S.cAMP) / 0.2;
    S.Ca += dt * (0.1 + 0.5 * S.theta - S.Ca) / 0.1;
    /* organ-level response */
    S.contractility += dt * (1 + 0.6 * S.theta - S.contractility) / 0.3;
    S.HR += dt * (P.HR + 20 * S.theta - S.HR) / 1;
    return { occupancy: S.theta, cAMP: S.cAMP, calcium: S.Ca, contractility: S.contractility, heartRate: S.HR, t: S.t };
  }

  return { P, S, step, setLigand: (v) => { P.ligand = v; } };
}

export default { MCO, createMolecularCellularOrgan };
