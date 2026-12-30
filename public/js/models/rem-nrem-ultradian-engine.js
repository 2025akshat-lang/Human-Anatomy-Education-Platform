/* Human Atlas — REM/NREM ultradian flip-flop (educational only).
   Aminergic–cholinergic brainstem sleep-cycle oscillator. Units: min. */
export const SLEEP_OSC = { aminergic: 1, cholinergic: 0, dt: 0.1 };
export function createSleepFlipFlop(opts = {}) {
  const P = Object.assign({}, SLEEP_OSC, opts);
  const S = { aminergic: P.aminergic, cholinergic: P.cholinergic, t: 0 };
  function step(dt = P.dt) {
    const aTarget = 1 / (1 + Math.exp((S.cholinergic - 0.5) * 10));
    const cTarget = 1 / (1 + Math.exp((S.aminergic - 0.5) * 10));
    S.aminergic += dt * (aTarget - S.aminergic) / 2;
    S.cholinergic += dt * (cTarget - S.cholinergic) / 2;
    S.t += dt;
    return { aminergic: S.aminergic, cholinergic: S.cholinergic, state: S.cholinergic > 0.5 ? 'REM' : 'NREM', t: S.t };
  }
  return { P, S, step };
}
export default { SLEEP_OSC, createSleepFlipFlop };
