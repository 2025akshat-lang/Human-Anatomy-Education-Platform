import { CONFIG } from '../config.js';

/* Coronary perfusion -- the detail almost every teaching model gets wrong.

   The left coronary artery is squeezed shut during systole, when ventricular
   wall tension exceeds the aortic pressure that feeds it. So left coronary
   flow happens mostly in DIASTOLE. Right coronary flow is less affected
   because right ventricular pressure is low.

   drivingPressure = aortic pressure - intramyocardial pressure, and the
   intramyocardial pressure is a fraction of ventricular pressure. */
export function coronaryFlow(P_ao, P_lv, side) {
  const C = CONFIG;
  const k = side === 'right' ? 0.35 : C.coronary.intramyocardial;
  const P_im = k * Math.max(0, P_lv);
  const dp = P_ao - P_im;
  if (dp <= 0) return 0;
  const r = side === 'right' ? C.coronary.resistance * 1.8 : C.coronary.resistance;
  return dp / r;
}

/* Fraction of the cardiac cycle during which each coronary bed is perfused.
   Reported in the UI as a teaching point. */
export const CORONARY_PERFUSION_PHASE = {
  left: 'diastole',
  right: 'systole and diastole'
};
