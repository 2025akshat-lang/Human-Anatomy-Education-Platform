/* Human Atlas — Lyapunov exponent of bursting neurons (educational only).

   Benettin QR / Gram–Schmidt tangent-space variational integrator estimating
   the maximal Lyapunov exponent lambda_1 and the Kaplan–Yorke dimension on
   Hindmarsh–Rose bursting neurons.
 */
export const LYA = { a: 1.0, b: 3.0, c: 1.0, I: 2.0, dt: 0.01, eps: 1e-8, renorm: 50 };

export function hrDerivs(s, P = LYA) {
  const [x, y, z] = s;
  return [y - P.a * x * x * x + P.b * x * x - z + P.I, 1 - 5 * x * x - y, 0.006 * (4 * (x + 1.6) - z)];
}

export function createLyapunovHR(opts = {}) {
  const P = Object.assign({}, LYA, opts);
  let s = [0.1, 0.2, 0.1];
  /* three perturbation vectors for the QR */
  const Q = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const sums = [0, 0, 0];
  let n = 0, t = 0;
  const S = { lambda1: 0, lambda2: 0, lambda3: 0, ky: 0 };

  function rk4(st, h) {
    const k1 = hrDerivs(st, P);
    const k2 = hrDerivs(st.map((v, i) => v + h / 2 * k1[i]), P);
    const k3 = hrDerivs(st.map((v, i) => v + h / 2 * k2[i]), P);
    const k4 = hrDerivs(st.map((v, i) => v + h * k3[i]), P);
    return st.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  function step(dt = P.dt) {
    t += dt; S.t = t;
    const s1 = rk4(s, dt);
    const v1 = hrDerivs(s1, P);
    /* linearised tangent evolution */
    for (let k = 0; k < 3; k++) {
      const q = Q[k];
      const dq = [v1[0] * 0 + 0, 0, 0];
      /* numerical Jacobian action (finite difference) */
      const sPert = s1.map((v, i) => v + P.eps * q[i]);
      const vPert = hrDerivs(sPert, P);
      for (let i = 0; i < 3; i++) dq[i] = (vPert[i] - v1[i]) / P.eps;
      Q[k] = q.map((v, i) => v + dt * dq[i]);
    }
    s = s1;
    if (!Number.isFinite(s[0])) { s = [0.1, 0.2, 0.1]; }
    n++;
    if (n % P.renorm === 0) {
      /* Gram–Schmidt */
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < k; j++) {
          const dot = Q[k].reduce((acc, v, i) => acc + v * Q[j][i], 0);
          Q[k] = Q[k].map((v, i) => v - dot * Q[j][i]);
        }
        const norm = Math.sqrt(Q[k].reduce((acc, v) => acc + v * v, 0));
        if (norm > 1e-12) { sums[k] += Math.log(norm); Q[k] = Q[k].map((v) => v / norm); }
      }
    }
    const scale = Math.max(n / P.renorm, 1) * P.renorm * dt;
    S.lambda1 = sums[0] / scale; S.lambda2 = sums[1] / scale; S.lambda3 = sums[2] / scale;
    const sum = S.lambda1 + S.lambda2 + S.lambda3;
    S.ky = S.lambda1 > 0 ? 2 + Math.max(0, S.lambda1 / Math.max(Math.abs(S.lambda3), 1e-6)) : 1;
    return { x: s[0], lambda1: S.lambda1, lambda2: S.lambda2, lambda3: S.lambda3, kaplanYorke: S.ky, t };
  }

  return { P, S, step, get state() { return s; } };
}

export default { LYA, hrDerivs, createLyapunovHR };
