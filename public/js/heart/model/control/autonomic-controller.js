import { CONFIG } from '../config.js';
import { baroreceptorFiring, autonomicEffects } from './baroreflex.js';
import { respiratoryHeartRateFactor } from './respiratory.js';

/* The closed loop.

   Every cardiac cycle the controller:
     1. reads the mean aortic pressure the circulation actually produced
     2. converts it to a baroreceptor firing rate
     3. relaxes sympathetic and parasympathetic tone toward their targets
     4. turns those tones into multipliers on heart rate, contractility,
        systemic resistance and venous tone

   Those multipliers go back into the next cycle. Nothing about heart rate is
   scripted -- it is the equilibrium the loop settles at.

   Tone is relaxed with the exact first-order solution
       x += (x_inf - x) * (1 - exp(-dt/tau))
   rather than an Euler step, because one update per beat is a coarse step and
   Euler would overshoot at short cycle lengths. */
export function createAutonomicController() {
  const a = CONFIG.autonomic;

  let sympathetic = a.restingSympathetic;
  let parasympathetic = a.restingParasympathetic;
  let setpoint = CONFIG.baroreflex.set;
  let centralCommand = 0;
  let peripheralResistance = 1;
  let enabled = true;

  function update(meanAorticPressure, cycleSeconds, timeSeconds) {
    if (!enabled) {
      return {
        heartRate: CONFIG.rate.male,
        contractility: 1, systemicResistance: 1, venousTone: 1,
        sympathetic, parasympathetic
      };
    }

    const firing = baroreceptorFiring(meanAorticPressure, setpoint);

    let sInf = 1 - firing + centralCommand;
    sInf = Math.min(1, Math.max(0, sInf));
    const pInf = firing;

    const dt = cycleSeconds;
    sympathetic += (sInf - sympathetic) * (1 - Math.exp(-dt / CONFIG.baroreflex.tauSymp));
    parasympathetic += (pInf - parasympathetic) * (1 - Math.exp(-dt / CONFIG.baroreflex.tauPara));

    const eff = autonomicEffects(sympathetic, parasympathetic);

    const hr = CONFIG.rate.male * eff.heartRate * respiratoryHeartRateFactor(timeSeconds);
    const clamped = Math.min(a.maxHeartRate, Math.max(a.minHeartRate, hr));

    return {
      heartRate: clamped,
      contractility: eff.contractility,
      systemicResistance: eff.systemicResistance * peripheralResistance,
      venousTone: eff.venousTone,
      sympathetic,
      parasympathetic,
      baroreceptorFiring: firing
    };
  }

  function setScenario(scenario) {
    setpoint = scenario.baroreflexSetpoint;
    centralCommand = scenario.centralCommand;
    peripheralResistance = scenario.peripheralResistance;
  }

  function setEnabled(v) { enabled = !!v; }

  function state() {
    return { sympathetic, parasympathetic, setpoint, centralCommand, peripheralResistance, enabled };
  }

  function reset() {
    sympathetic = a.restingSympathetic;
    parasympathetic = a.restingParasympathetic;
  }

  return { update, setScenario, setEnabled, state, reset };
}
