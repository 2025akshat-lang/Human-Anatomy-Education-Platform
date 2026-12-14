/* The core constitutive law of the model:

       P(t) = E(t) * (V(t) - V0)

   where E(t) = Emin + (Emax - Emin) * e(t) is the time-varying elastance.
   V0 is the unstressed volume -- the volume at which the chamber would exert
   zero pressure.

   `contractility` scales Emax only, which is how the sympathetic nervous
   system raises stroke volume without changing the passive filling curve. */
export function chamberPressure(cfg, e, volume, contractility) {
  const scale = contractility === undefined ? 1 : contractility;
  const emax = cfg.Emax * scale;
  const E = cfg.Emin + (emax - cfg.Emin) * e;
  return E * (volume - cfg.V0);
}

export function elastance(cfg, e, contractility) {
  const scale = contractility === undefined ? 1 : contractility;
  return cfg.Emin + (cfg.Emax * scale - cfg.Emin) * e;
}
