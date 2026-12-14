/* Cytoplasmic calcium transient.

       d[Ca]/dt = release * e(t) - uptake * ([Ca] - rest)

   Calcium enters through L-type channels during the plateau and triggers a
   much larger release from the sarcoplasmic reticulum (calcium-induced
   calcium release, CICR). The release term here folds both into one drive
   proportional to activation; the uptake term is SERCA pumping it back.

   Units are micromolar, normalised so rest = 0.1 uM and systole peaks near
   1.0 uM. */
export function calciumDerivative(ca, activationVentricular, params) {
  return params.release * activationVentricular
       - params.uptake * (ca - params.rest);
}

/* Steady-state calcium for a held activation level -- useful for tests. */
export function calciumSteadyState(activationVentricular, params) {
  return params.rest + (params.release / params.uptake) * activationVentricular;
}
