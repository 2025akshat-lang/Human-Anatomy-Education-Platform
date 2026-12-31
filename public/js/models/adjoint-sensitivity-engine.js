/* Human Atlas — adjoint sensitivity analysis (educational only).

   For  dy/dt = -p0 y + p1 sin(t),  y(0) = 1  with objective  J = y(T)^2,
   the forward trajectory is stored in a ring buffer and the adjoint equation
       d(lambda)/dt = -lambda * df/dy,   lambda(T) = 2 y(T)
   is integrated backwards to give the parameter gradient
       dJ/dp_j = integral lambda * df/dp_j dt
   which is compared against a finite-difference gradient.
 */
export const ADJ = { p: [0.8, 1.2], T: 1.0, dt: 0.02, buffer: 64, fdStep: 1e-5 };

export function createAdjointSensitivity(opts = {}) {
  const P = Object.assign({}, ADJ, opts);
  const S0 = { t: 0, y: 1.0, adjoint: 0, dJdp0: 0, dJdp1: 0, objective: 1.0, fdGrad0: 0, fdGrad1: 0 };
  let S = Object.assign({}, S0);
  let p = P.p.slice();
  let buf = [];

  function reset() { S = Object.assign({}, S0); p = P.p.slice(); buf = []; }

  /* forward model */
  function f(y, t, pp) { return -pp[0] * y + pp[1] * Math.sin(t); }

  function forwardTrajectory(pp, t0 = 0, y0 = 1.0) {
    let y = y0, t = t0;
    const n = P.buffer;
    for (let i = 0; i < n; i++) { y += P.dt * f(y, t, pp); t += P.dt; }
    return y;
  }

  /* finite-difference gradient over the SAME window as the adjoint sweep */
  function fdGradient(t0, y0) {
    const base = forwardTrajectory(p, t0, y0);
    const g = [0, 0];
    for (let j = 0; j < 2; j++) {
      const pp = p.slice(); pp[j] += P.fdStep;
      g[j] = (Math.pow(forwardTrajectory(pp, t0, y0), 2) - base * base) / P.fdStep;
    }
    return g;
  }

  function step(dt = 0.01) {
    /* one forward step */
    S.t += dt;
    S.y += dt * f(S.y, S.t, p);
    buf.push({ t: S.t, y: S.y });
    if (buf.length > P.buffer) buf.shift();
    /* when the buffer is full, run the backward adjoint sweep over it */
    if (buf.length >= P.buffer) {
      const n = buf.length;
      let lam = 2 * buf[n - 1].y;                    // dJ/dy(T)
      let g0 = 0, g1 = 0;
      for (let i = n - 1; i > 0; i--) {
        const t = buf[i].t;
        /* discrete adjoint of the Euler step: lambda_i = lambda_{i+1} (1 - dt p0) */
        g0 += lam * (-buf[i].y) * P.dt;              // df/dp0 = -y
        g1 += lam * Math.sin(t) * P.dt;              // df/dp1 = sin(t)
        lam *= (1 - P.dt * p[0]);
        if (!Number.isFinite(lam)) lam = 0;
      }
      S.adjoint = lam;
      S.dJdp0 = g0; S.dJdp1 = g1;
      S.objective = Math.pow(buf[n - 1].y, 2);
      const g = fdGradient(buf[0].t, buf[0].y);
      S.fdGrad0 = g[0]; S.fdGrad1 = g[1];
      buf = [];
    }
    if (!Number.isFinite(S.y)) { reset(); }
    return { y: S.y, adjoint: S.adjoint, dJdp0: S.dJdp0, dJdp1: S.dJdp1, objective: S.objective,
      fdGrad0: S.fdGrad0, fdGrad1: S.fdGrad1, t: S.t };
  }

  return { P, S, step, reset };
}

export default { ADJ, createAdjointSensitivity };
