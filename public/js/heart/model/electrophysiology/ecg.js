import { dipole } from './dipole.js';

/* A 12-lead ECG derived from the cardiac dipole.

   The six limb leads are exact. Lead I and Lead II are projections of the
   dipole onto the 0 deg and 60 deg axes; the rest follow from Einthoven's law
   (III = II - I) and Goldberger's augmented-lead relations:

       aVR = -(I + II) / 2
       aVL =  I - II / 2
       aVF =  II - I / 2

   Those relations are what make Einthoven's triangle self-consistent, so
   II = I + III always holds exactly in this output.

   The precordial leads V1-V6 are NOT included. They need a torso volume
   conductor model (a boundary-element solution over the body surface), not a
   single-dipole projection. Faking them would produce a trace that looks
   plausible and is wrong. */
export function ecgLimbLeads(phase, features) {
  const d = dipole(phase, features);
  const cos60 = 0.5, sin60 = 0.8660254037844386;

  const I  = d.x;
  const II = d.x * cos60 + d.y * sin60;
  const III = II - I;
  const aVR = -(I + II) / 2;
  const aVL = I - II / 2;
  const aVF = II - I / 2;

  return { I, II, III, aVR, aVL, aVF };
}

export function ecgLeadII(phase, features) {
  return ecgLimbLeads(phase, features).II;
}
