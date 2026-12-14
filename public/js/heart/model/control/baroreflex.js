import { CONFIG } from '../config.js';

/* Arterial baroreceptor firing rate.

   An INCREASING sigmoid in pressure. These are stretch receptors in the
   carotid sinus and aortic arch: the higher the pressure, the more they
   stretch and the faster they fire. They saturate at high pressure and fall
   silent when pressure drops.

   The sign matters more than anything else in this file. Invert it and the
   reflex becomes positive feedback -- sympathetic tone rises, which raises
   resistance, which raises pressure, which raises sympathetic tone again, and
   the circulation runs away into hypertension. That is exactly what happened
   the first time this module was written.

   `setpoint` is the pressure at which firing is half-maximal, which is also
   the operating point of the whole reflex. */
export function baroreceptorFiring(P_ao, setpoint) {
  const b = CONFIG.baroreflex;
  const set = setpoint === undefined ? b.set : setpoint;
  return b.max / (1 + Math.exp(-b.k * (P_ao - set)));
}

/* Efferent sympathetic and parasympathetic tone, as first-order lags.

       ds/dt = (s_inf - s) / tau

   Sympathetic tau is ~5 s, parasympathetic ~1.5 s. That asymmetry is why heart
   rate speeds up fast on exertion but returns to rest slowly. */
export function autonomicDerivative(sympathetic, parasympathetic, P_ao, setpoint, centralCommand) {
  const b = CONFIG.baroreflex;
  const firing = baroreceptorFiring(P_ao, setpoint);
  const cmd = centralCommand === undefined ? 0 : centralCommand;

  let sInf = 1 - firing + cmd;
  sInf = Math.min(1, Math.max(0, sInf));

  return {
    sInf,
    pInf: firing,
    ds: (sInf - sympathetic) / b.tauSymp,
    dp: (firing - parasympathetic) / b.tauPara
  };
}

/* Parameter multipliers the autonomic system applies to the circulation,
   expressed RELATIVE to the resting tone. At rest this returns exactly 1 for
   every channel, so switching the controller on does not move the baseline
   haemodynamics. */
export function autonomicEffects(sympathetic, parasympathetic) {
  const a = CONFIG.autonomic;
  const s = sympathetic - a.restingSympathetic;
  const p = parasympathetic - a.restingParasympathetic;

  return {
    heartRate: 1 + a.hrSympatheticGain * s - a.hrParasympatheticGain * p,
    contractility: 1 + a.contractilityGain * s,
    systemicResistance: 1 + a.resistanceGain * s,
    venousTone: 1 + a.venousToneGain * s
  };
}
