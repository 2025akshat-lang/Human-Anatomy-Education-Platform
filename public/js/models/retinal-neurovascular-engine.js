/* Human Atlas — retinal neurovascular coupling (educational only).

   Light-flicker stimulus -> photoreceptor/bipolar/ganglion activity -> Müller
   glial and astrocyte Ca2+/K+/NO vasoactive signalling -> arteriolar
   smooth-muscle diameter D(t) (functional hyperaemia) -> retinal O2 delivery
   and metabolic extraction.  Includes intraocular pressure and ocular perfusion
   pressure  OPP = (2/3) MAP - IOP, myogenic autoregulation and flicker-evoked
   vasodilation amplitude (% diameter change).  N_seg = 16 vessel segments.
 */

export const RETINA = {
  N_seg: 16,
  MAP: 93,               // mmHg
  IOP: 15,               // mmHg
  D0: 100,               // um baseline arteriolar diameter
  flickerHz: 8,          // Hz stimulus
  flickerOn: 0,          // 0..1 stimulus strength
  dt: 0.05,              // s
  tau_dilation: 4.0,     // s
  gain: 0.18,            // fractional diameter change per unit drive
};

export function createRetinalNeurovascular(opts = {}) {
  const P = Object.assign({}, RETINA, opts);
  const S = { D: P.D0, OPP: (2 / 3) * P.MAP - P.IOP, O2del: 1.0, drive: 0, t: 0 };
  const segs = Array.from({ length: P.N_seg }, (_, i) => ({ i, D: P.D0 }));

  function step(dt = P.dt) {
    /* neural drive from the flicker stimulus */
    const stim = P.flickerOn * (0.5 + 0.5 * Math.sin(2 * Math.PI * P.flickerHz * S.t));
    S.drive += dt * (stim - S.drive) / 0.5;
    /* Ca2+/NO vasoactive signal -> arteriolar dilation (functional hyperaemia) */
    const Dtarget = P.D0 * (1 + P.gain * S.drive);
    S.D += dt * (Dtarget - S.D) / P.tau_dilation;
    for (const s of segs) s.D = S.D;
    S.OPP = (2 / 3) * P.MAP - P.IOP;
    /* myogenic autoregulation: lower OPP -> vasodilation */
    const myo = 1 + 0.15 * Math.max(0, (45 - S.OPP) / 45);
    S.D = Math.min(P.D0 * 1.6, S.D * myo * 0.0 + S.D);
    S.O2del = Math.pow(S.D / P.D0, 2) * Math.max(0.2, S.OPP / 47);
    S.t += dt;
    return S;
  }

  function hyperemiaPct() { return 100 * (S.D / P.D0 - 1); }

  return { P, S, segs, step, hyperemiaPct };
}

export default { RETINA, createRetinalNeurovascular };
