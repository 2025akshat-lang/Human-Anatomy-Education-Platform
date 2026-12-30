/* Human Atlas — whole-body multicompartment physiological model (educational only).

   10-compartment closed-loop PBPK / mass-transport network conserving total
   blood volume and total solute mass exactly:
     arterial blood, venous blood, brain, heart, lungs, liver, gut, kidneys,
     skeletal muscle, adipose/skin.
   Perfusion-limited compartments:
     V_k dC_k/dt = Q_k (C_art - C_k / Kp_k) - CL_k C_k
   with exercise redistributing cardiac output toward skeletal muscle while
   cerebral flow stays autoregulated.  Volumes in L, flows in L/min, time in s.
 */

export const WB = {
  V_art: 1.5, V_ven: 3.5,                        // L
  V: { brain: 1.4, heart: 0.3, lungs: 1.0, liver: 1.8, gut: 1.2, kidneys: 0.3, muscle: 30.0, adipose: 15.0 },
  /* resting blood flow (L/min) */
  Q: { brain: 0.70, heart: 0.25, lungs: 5.0, liver: 1.45, gut: 1.00, kidneys: 1.20, muscle: 1.00, adipose: 0.50 },
  Kp: { brain: 1, heart: 1, lungs: 1, liver: 1, gut: 1, kidneys: 1, muscle: 1, adipose: 1 },
  CL: { brain: 0, heart: 0, lungs: 0, liver: 0, gut: 0, kidneys: 0, muscle: 0, adipose: 0 },
  dt: 0.05,          // s
};

export const COMPARTMENTS = ['brain', 'heart', 'lungs', 'liver', 'gut', 'kidneys', 'muscle', 'adipose'];

export function createWholeBody(opts = {}) {
  const P = Object.assign({}, WB, opts);
  const dt = opts.dt ?? P.dt;
  const names = COMPARTMENTS;

  const C = { art: 1.0, ven: 0.0 };       // arterial / venous blood concentration
  const Ck = {};                          // tissue concentrations
  for (const k of names) Ck[k] = 0;

  const Q = Object.assign({}, P.Q);
  const Kp = Object.assign({}, P.Kp);
  const CL = Object.assign({}, P.CL);
  let exercise = 0;

  /* exercise: shift cardiac output toward muscle; brain flow autoregulated */
  function setExercise(level) {
    exercise = Math.max(0, Math.min(1, level));
    Q.muscle = P.Q.muscle + 4.5 * exercise;
    Q.gut = P.Q.gut * (1 - 0.45 * exercise);
    Q.kidneys = P.Q.kidneys * (1 - 0.40 * exercise);
    Q.adipose = P.Q.adipose * (1 + 0.6 * exercise);
    Q.heart = P.Q.heart * (1 + 1.2 * exercise);
    Q.brain = P.Q.brain;                              // autoregulated
    Q.liver = P.Q.liver * (1 + 0.15 * exercise);
    /* cardiac output is the sum of the tissue flows (lungs carry the same) */
    let tot = 0;
    for (const k of names) if (k !== 'lungs') tot += Q[k];
    Q.lungs = tot;
  }

  /* the lungs sit in series with the whole cardiac output; the other tissues
     are perfused in parallel, so sum(Q_k over tissues) = Q_lungs = Q_tot */
  const TISSUES = names.filter((k) => k !== 'lungs');

  function totalFlow() {
    let tot = 0;
    for (const k of TISSUES) tot += Q[k];
    return tot;
  }

  function step() {
    const Qtot = totalFlow();
    const dCk = {};
    let venousReturn = 0;
    for (const k of TISSUES) {
      const cOut = Ck[k] / Kp[k];
      dCk[k] = (Q[k] * (C.art - cOut) - CL[k] * Ck[k]) / P.V[k];
      venousReturn += Q[k] * cOut;
    }
    /* lungs: in series, receive mixed venous blood and oxygenate it */
    const lungOut = Ck.lungs / Kp.lungs;
    dCk.lungs = (Qtot * (C.ven - lungOut) - CL.lungs * Ck.lungs) / P.V.lungs;

    const dArt = (Qtot * (lungOut - C.art)) / P.V_art;
    const dVen = (venousReturn - Qtot * C.ven) / P.V_ven;

    C.art = Math.max(0, C.art + dt * dArt);
    C.ven = Math.max(0, C.ven + dt * dVen);
    for (const k of names) Ck[k] = Math.max(0, Ck[k] + dt * dCk[k]);
    for (const k of names) if (!Number.isFinite(Ck[k])) Ck[k] = 0;
    if (!Number.isFinite(C.art)) C.art = 0;
    if (!Number.isFinite(C.ven)) C.ven = 0;
    return dt;
  }

  /* total body tracer mass (blood + tissue) */
  function totalMass() {
    let m = P.V_art * C.art + P.V_ven * C.ven;
    for (const k of names) m += P.V[k] * Ck[k];
    return m;
  }

  function fractionFlow() {
    const Qtot = totalFlow();
    const out = {};
    for (const k of names) out[k] = Q[k] / Qtot;
    return out;
  }

  function setClearance(spec) { for (const k in spec) CL[k] = spec[k]; }

  return { P, C, Ck, Q, Kp, CL, names, step, setExercise, totalMass, fractionFlow, setClearance, dt };
}

export default { WB, COMPARTMENTS, createWholeBody };
