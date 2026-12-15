import { CONFIG } from '../config.js';
import { activation } from './activation.js';
import { valveFlow } from './valve-flow.js';
import { chamberPressure } from './chamber-pressure.js';
import { calciumDerivative } from '../cellular/calcium.js';
import { crossbridgeDerivative } from '../cellular/crossbridge.js';

/* Chamber parameters with any pathological remodelling applied. */
function chamberConfig(name, mods) {
  const base = CONFIG.chamber[name];
  const m = mods && mods.chamber && mods.chamber[name];
  if (!m) return base;
  return {
    V0: base.V0 + (m.v0Shift || 0),
    Emin: base.Emin * (m.eminScale === undefined ? 1 : m.eminScale),
    Emax: base.Emax * (m.emaxScale === undefined ? 1 : m.emaxScale)
  };
}

function valveResistance(name, mods) {
  const base = CONFIG.valve[name];
  const mult = mods && mods.valveResistance && mods.valveResistance[name];
  return mult ? base * mult : base;
}

/* Regurgitant flow is bidirectional and does not care which way the pressure
   gradient points -- that is exactly what makes it a leak rather than a valve.
   Returns 0 when the valve is competent. */
function leakFlow(pUp, pDown, name, mods) {
  const r = mods && mods.valveLeak && mods.valveLeak[name];
  if (!r) return 0;
  return (pUp - pDown) / r;
}

export function chamberPressures(y, phase, mods) {
  const C = CONFIG;
  const contractility = mods && mods.contractility ? mods.contractility : 1;
  const timing = (mods && mods.timing) ? mods.timing : C.timing;

  const ea = timing.atrial ? activation(phase, timing.atrial) : 0;
  const ev = timing.ventricular ? activation((phase - C.emd + 1) % 1, timing.ventricular) : 0;

  const la = chamberConfig('la', mods);
  const lv = chamberConfig('lv', mods);
  const ra = chamberConfig('ra', mods);
  const rv = chamberConfig('rv', mods);

  return {
    ea, ev,
    P_la: chamberPressure(la, ea, y[0], 1),
    P_lv: chamberPressure(lv, ev, y[1], contractility),
    P_ra: chamberPressure(ra, ea, y[2], 1),
    P_rv: chamberPressure(rv, ev, y[3], contractility)
  };
}

export function flows(y, phase, mods) {
  const C = CONFIG;
  const cp = chamberPressures(y, phase, mods);
  const k = C.valveSharpness;

  /* forward flow through the valve, minus any regurgitant leak */
  const Q_mi = valveFlow(cp.P_la, cp.P_lv, valveResistance('mitral', mods), k)
             - leakFlow(cp.P_lv, cp.P_la, 'mitral', mods);
  const Q_ao = valveFlow(cp.P_lv, y[4], valveResistance('aortic', mods), k)
             - leakFlow(y[4], cp.P_lv, 'aortic', mods);
  const Q_tc = valveFlow(cp.P_ra, cp.P_rv, valveResistance('tricuspid', mods), k)
             - leakFlow(cp.P_rv, cp.P_ra, 'tricuspid', mods);
  const Q_po = valveFlow(cp.P_rv, y[6], valveResistance('pulmonary', mods), k)
             - leakFlow(y[6], cp.P_rv, 'pulmonary', mods);

  const rSys = C.resistance.systemic * (mods && mods.systemicResistance ? mods.systemicResistance : 1);
  const rVen = C.resistance.venous / (mods && mods.venousTone ? mods.venousTone : 1);

  const Q_sys = (y[4] - y[5]) / rSys;
  const Q_ven = (y[5] - cp.P_ra) / rVen;
  const Q_pul = (y[6] - y[7]) / C.resistance.pulmonary;
  const Q_pv = (y[7] - cp.P_la) / C.resistance.pulmonaryVenous;

  return { cp, Q_mi, Q_ao, Q_tc, Q_po, Q_sys, Q_ven, Q_pul, Q_pv, rSys, rVen };
}

export function derivatives(t, y, out, ctx) {
  const C = CONFIG;
  const T = ctx.T;
  const phase = (t - ctx.cycleStart) / T;
  const f = flows(y, phase, ctx.mods);

  out[0] = f.Q_pv - f.Q_mi;
  out[1] = f.Q_mi - f.Q_ao;
  out[2] = f.Q_ven - f.Q_tc;
  out[3] = f.Q_tc - f.Q_po;
  out[4] = (f.Q_ao - f.Q_sys) / C.compliance.aorta;
  out[5] = (f.Q_sys - f.Q_ven) / C.compliance.systemicVeins;
  out[6] = (f.Q_po - f.Q_pul) / C.compliance.pulmonaryArtery;
  out[7] = (f.Q_pul - f.Q_pv) / C.compliance.pulmonaryVeins;

  out[8] = calciumDerivative(y[8], f.cp.ev, C.calcium);
  out[9] = crossbridgeDerivative(y[9], y[8], C.crossbridge);
  return out;
}

export function bloodVolume(y) {
  const C = CONFIG;
  return y[0] + y[1] + y[2] + y[3]
       + C.compliance.aorta * y[4]
       + C.compliance.systemicVeins * y[5]
       + C.compliance.pulmonaryArtery * y[6]
       + C.compliance.pulmonaryVeins * y[7];
}
