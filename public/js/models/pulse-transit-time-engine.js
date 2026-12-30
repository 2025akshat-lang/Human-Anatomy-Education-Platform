/* Human Atlas — ECG-to-PPG pulse transit time (educational only).

   Synchronised ECG R-peak to distal PPG foot detector over a viscoelastic
   arterial segment:  PTT = L / PWV(P)  with the Bramwell–Hill tube law
   PWV = sqrt( (A / rho) dP/dA ) = sqrt( E h / (2 rho R) ).
   Units: m, s, m/s, Pa.
 */
export const PTT = {
  length: 0.60,          // m arterial path (aorta -> finger)
  rho: 1060,             // kg/m^3
  E: 4.0e5,              // Pa wall elastic modulus
  h: 1.5e-3,             // m wall thickness
  R: 2.2e-3,             // m lumen radius
  MAP: 93,               // mmHg
  MAP0: 93,              // mmHg reference pressure for the pressure-dependent stiffness
  beta: 0.02,            // 1/mmHg pressure stiffening
  dt: 0.005,             // s
};

export function pwvAt(P, p = PTT) {
  const stiff = Math.exp(p.beta * (P - p.MAP0));
  const Eeff = p.E * stiff;
  return Math.sqrt(Eeff * p.h / (2 * p.rho * p.R));
}

export function pulseTransitTime(P = PTT.MAP, p = PTT) {
  return p.length / pwvAt(P, p);
}

export function createPTT(opts = {}) {
  const P = Object.assign({}, PTT, opts);
  /* detect the PPG foot (max upstroke) and the ECG R peak in two buffers */
  function detect(ecg, ppg, dt = P.dt) {
    let rIdx = 0, rVal = -Infinity;
    for (let i = 0; i < ecg.length; i++) if (ecg[i] > rVal) { rVal = ecg[i]; rIdx = i; }
    let fIdx = 1, fVal = -Infinity;
    for (let i = 1; i < ppg.length; i++) {
      const d = ppg[i] - ppg[i - 1];
      if (d > fVal) { fVal = d; fIdx = i; }
    }
    return { ptt: (fIdx - rIdx) * dt, rIdx, fIdx };
  }
  return { P, pwv: (Pm = P.MAP) => pwvAt(Pm, P), ptt: (Pm = P.MAP) => pulseTransitTime(Pm, P), detect };
}

export default { PTT, pwvAt, pulseTransitTime, createPTT };
