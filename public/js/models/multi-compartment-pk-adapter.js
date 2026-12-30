/* Human Atlas — multi-compartment PK adapter (educational only).

   Thin adapter over pk-compartment-engine.js (zero duplicate PK code) exposing
   the central/peripheral ratio and the terminal slope (conceptual educational
   tracer kinetics only — zero clinical dosing).
 */
import { createPKCompartments } from './pk-compartment-engine.js';

export function createMultiCompartmentPKAdapter(opts = {}) {
  const core = createPKCompartments(opts);
  let lastC = 1, lastSlope = 0, t = 0;

  function step(dt = 0.01) {
    t += dt;
    const C = core.step(dt);
    const A = core.A;
    const central = A[0], peripheral = (A[1] ?? 0) + (A[2] ?? 0);
    const slope = C > 0 && lastC > 0 ? Math.log(C / lastC) / Math.max(dt, 1e-9) : 0;
    lastSlope = slope; lastC = C;
    return { central: central, peripheral: peripheral, centralPeripheralRatio: central / Math.max(peripheral, 1e-12), terminalSlope: slope, concentration: C, t };
  }

  return { core, step };
}

export default { createMultiCompartmentPKAdapter };
