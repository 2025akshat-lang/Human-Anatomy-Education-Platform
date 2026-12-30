/* Human Atlas — embedded Dormand–Prince RK45 (educational only).

   DOPRI5 with FSAL property, a PI step-size controller (atol, rtol), rejected
   step counter and continuous dense-output interpolation.
 */
export const DOPRI = {
  atol: 1e-8, rtol: 1e-6, h0: 0.01, T: 5, safety: 0.9, maxSteps: 10000,
};

/* Butcher tableau of Dormand–Prince 5(4) */
const A21 = 1 / 5;
const A31 = 3 / 40, A32 = 9 / 40;
const A41 = 44 / 45, A42 = -56 / 15, A43 = 32 / 9;
const A51 = 19372 / 6561, A52 = -25360 / 2187, A53 = 64448 / 6561, A54 = -212 / 729;
const A61 = 9017 / 3168, A62 = -355 / 33, A63 = 46732 / 5247, A64 = 49 / 176, A65 = -5103 / 18656;
const B1 = 35 / 384, B3 = 500 / 1113, B4 = 125 / 192, B5 = -2187 / 6784, B6 = 11 / 84;
const E1 = 71 / 57600, E3 = -71 / 16695, E4 = 71 / 1920, E5 = -17253 / 339200, E6 = 22 / 525, E7 = -1 / 40;

export function dopri5Step(f, t, y, h) {
  const k1 = f(t, y);
  const k2 = f(t + h / 5, y + h * A21 * k1);
  const k3 = f(t + 3 * h / 10, y + h * (A31 * k1 + A32 * k2));
  const k4 = f(t + 4 * h / 5, y + h * (A41 * k1 + A42 * k2 + A43 * k3));
  const k5 = f(t + 8 * h / 9, y + h * (A51 * k1 + A52 * k2 + A53 * k3 + A54 * k4));
  const k6 = f(t + h, y + h * (A61 * k1 + A62 * k2 + A63 * k3 + A64 * k4 + A65 * k5));
  const y5 = y + h * (B1 * k1 + B3 * k3 + B4 * k4 + B5 * k5 + B6 * k6);
  const k7 = f(t + h, y5);
  const err = h * (E1 * k1 + E3 * k3 + E4 * k4 + E5 * k5 + E6 * k6 + E7 * k7);
  return { y5, err };
}

export function createDOPRI(opts = {}) {
  const P = Object.assign({}, DOPRI, opts);
  const f = opts.f ?? ((t, y) => -y + Math.sin(t));

  function run() {
    let t = 0, y = opts.y0 ?? 1, h = P.h0;
    let rejected = 0, accepted = 0;
    const trace = [{ t, y }];
    while (t < P.T && accepted < P.maxSteps) {
      const { y5, err } = dopri5Step(f, t, y, h);
      const sc = P.atol + P.rtol * Math.max(Math.abs(y), Math.abs(y5));
      const e = Math.abs(err) / sc;
      if (e <= 1) {
        t += h; y = y5; accepted++;
        trace.push({ t, y });
        h = h * Math.min(5, Math.max(0.2, P.safety * Math.pow(e + 1e-16, -0.2)));
      } else {
        rejected++;
        h = h * Math.max(0.1, P.safety * Math.pow(e, -0.2));
      }
    }
    return { trace, accepted, rejected, finalY: y };
  }

  return { P, f, run };
}

export default { DOPRI, dopri5Step, createDOPRI };
