/* Human Atlas — implicit time integrators (educational only).

   Backward Euler and Crank–Nicolson (theta = 0.5) with Newton inner iterations,
   demonstrating unconditional A-stability on a stiff decay mode (lambda dt << -1).
 */
export const IMPLICIT = { lambda: -100, dt: 0.1, theta: 0.5, steps: 20, newtonTol: 1e-12 };

export function implicitStep(y, dt, f, dfdy, theta = 0.5) {
  /* solve y_{n+1} = y_n + dt [theta f(y_{n+1}) + (1-theta) f(y_n)] by Newton */
  const f0 = f(y);
  let yn = y;
  for (let it = 0; it < 30; it++) {
    const g = yn - y - dt * (theta * f(yn) + (1 - theta) * f0);
    const dg = 1 - dt * theta * dfdy(yn);
    const stepv = g / dg;
    yn -= stepv;
    if (Math.abs(stepv) < 1e-13) break;
  }
  return yn;
}

export function createImplicitTime(opts = {}) {
  const P = Object.assign({}, IMPLICIT, opts);
  const f = (y) => P.lambda * y;
  const df = () => P.lambda;

  function run(theta = P.theta) {
    let y = 1;
    const trace = [y];
    for (let s = 0; s < P.steps; s++) {
      y = implicitStep(y, P.dt, f, df, theta);
      trace.push(y);
      if (!Number.isFinite(y)) break;
    }
    return { trace, stable: trace.every((v) => Number.isFinite(v)) };
  }

  /* amplification factor R(z) for the linear test problem */
  function amplification(theta = P.theta) {
    const z = P.lambda * P.dt;
    return 1 / (1 - theta * z) + ((1 - theta) * z) / (1 - theta * z);
  }

  return { P, run, amplification, implicitStep };
}

export default { IMPLICIT, implicitStep, createImplicitTime };
