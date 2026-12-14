import { gaussianWrapped } from '../math/gaussian.js';
import { CONFIG } from '../config.js';

const DEG = Math.PI / 180;

/* The cardiac dipole: the net electrical vector of the whole heart at one
   instant, as a 2D vector in the frontal plane.

   `features` describes the current beat:
     pPhases  array of cycle phases where a P wave sits (empty in AFib, two or
              more when the atria and ventricles are dissociated)
     fWave    true in atrial fibrillation -- coarse fibrillatory waves replace
              the organised P wave

   Returns {x, y} in mV. */
export function dipole(phase, features) {
  const c = CONFIG.conduction;
  const f = features || {};
  const pPhases = f.pPhases || [c.saFire];

  const raw = c.saFire + c.atrialSpread + c.avDelay + c.hisPurkinje + c.purkinjeToMyocardium;
  const ventStart = ((raw % 1) + 1) % 1;

  let magP = 0;
  for (let i = 0; i < pPhases.length; i++) {
    magP += 0.15 * gaussianWrapped(phase, pPhases[i], 0.0168, 1);
  }

  /* Fibrillatory waves: small, irregular, roughly 5-6 per second. Not a real
     propagation model -- a coarse stand-in so the trace does not look
     falsely clean during AFib. */
  let fWaveMag = 0;
  if (f.fWave) {
    fWaveMag = 0.035 * (Math.sin(2 * Math.PI * 5.3 * phase + 1.7)
                      + 0.6 * Math.sin(2 * Math.PI * 8.9 * phase + 0.4));
  }

  const magR = 1.00 * gaussianWrapped(phase, ventStart + 0.0024, 0.0096, 1);
  const magQ = -0.08 * gaussianWrapped(phase, ventStart - 0.0120, 0.0084, 1);
  const magS = -0.22 * gaussianWrapped(phase, ventStart + 0.0216, 0.0108, 1);
  const magT = 0.30 * gaussianWrapped(phase, ventStart + 0.2640, 0.0420, 1);

  const waves = [
    { m: magP, a: 60 * DEG },
    { m: fWaveMag, a: 40 * DEG },
    { m: magQ, a: 60 * DEG },
    { m: magR, a: 60 * DEG },
    { m: magS, a: 60 * DEG },
    { m: magT, a: 45 * DEG }
  ];

  let x = 0, y = 0;
  for (let i = 0; i < waves.length; i++) {
    x += waves[i].m * Math.cos(waves[i].a);
    y += waves[i].m * Math.sin(waves[i].a);
  }
  return { x, y };
}
