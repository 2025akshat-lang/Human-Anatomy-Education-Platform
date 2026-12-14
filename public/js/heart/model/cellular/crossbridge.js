/* Cross-bridge cycling, as a two-state Hill model.

       dx/dt = kOn * [Ca] * (1 - x) - kOff * x

   x is the fraction of available myosin heads currently bound to actin. A
   bound head performs the power stroke and pulls the thin filament. ATP is
   what releases it, which is why the detachment rate kOff is the
   ATP-dependent step.

   Force is proportional to x, which is why the force-calcium relation is
   sigmoidal in practice even though the individual binding step is not. */
export function crossbridgeDerivative(x, ca, params) {
  return params.kOn * ca * (1 - x) - params.kOff * x;
}

export function crossbridgeSteadyState(ca, params) {
  const a = params.kOn * ca;
  return a / (a + params.kOff);
}
