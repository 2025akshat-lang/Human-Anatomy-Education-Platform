import { CONFIG } from '../config.js';

/* Wrap a value into [0, 1). Conduction events legitimately cross the cycle
   boundary: the P wave sits at 0.828 and the QRS at 1.020, which wraps to
   0.020. */
function wrap(x) {
  return ((x % 1) + 1) % 1;
}

/* The electrical conduction pathway, in cycle phase.

   SA node -> atrial myocardium -> AV node -> bundle of His -> bundle branches
   -> Purkinje fibres -> ventricular myocardium.

   The AV node delay is the physiologically important one: it holds the signal
   so the atria can finish emptying before the ventricles contract. Remove it
   and cardiac output collapses.

   The delays sum to 0.192 of a cycle, which at 72 bpm is the 160 ms PR
   interval. Because the times are fractions, the PR interval stays
   proportional when heart rate changes. */
export function conductionTimeline() {
  const c = CONFIG.conduction;
  const saFire = wrap(c.saFire);
  const atrialDone = wrap(saFire + c.atrialSpread);
  const avOut = wrap(atrialDone + c.avDelay);
  const hisOut = wrap(avOut + c.hisPurkinje);
  const ventStart = wrap(hisOut + c.purkinjeToMyocardium);

  return {
    saFire,
    atrialDone,
    avOut,
    hisOut,
    ventStart,
    prInterval: wrap(ventStart - saFire),
    qrsDuration: 0.108,
    qtInterval: 0.480
  };
}

/* Conduction velocity in each tissue, metres per second. Used to animate the
   wavefront: it visibly slows through the AV node, which is the whole point
   of showing it. */
export const CONDUCTION_VELOCITY = {
  atrialMyocardium: 0.8,
  avNode: 0.05,
  bundleOfHis: 1.5,
  purkinje: 3.0,
  ventricularMyocardium: 0.4
};

/* Progress of the depolarisation wavefront through each segment, 0..1.
   Measured from the SA node firing, wrapped, so it works across the cycle
   boundary. */
export function wavefrontProgress(phase) {
  const c = CONFIG.conduction;
  let since = phase - c.saFire;
  if (since < 0) since += 1;
  if (since >= 1) since -= 1;

  const a = c.atrialSpread;
  const av = a + c.avDelay;
  const his = av + c.hisPurkinje;
  const vent = his + c.purkinjeToMyocardium;
  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  return {
    saNode: since < vent ? 1 : 0,
    atria: clamp01(since / a),
    avNode: clamp01((since - a) / (av - a)),
    his: clamp01((since - av) / (his - av)),
    purkinje: clamp01((since - his) / (vent - his)),
    ventricles: since >= vent ? 1 : 0
  };
}
