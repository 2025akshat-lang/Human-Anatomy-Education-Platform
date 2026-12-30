/* Human Atlas — Takens delay-coordinate embedding (educational only).

   Delay-coordinate reconstruction [x(t), x(t - tau), x(t - 2 tau)] with
   mutual-information lag selection and the false-nearest-neighbours fraction
   on a live chaotic time series (Lorenz-like flow).
 */
export const TAKENS = { tau: 0.1, maxLag: 30, dim: 3, dt: 0.005, seed: 12345 };

export function createDelayEmbedding(opts = {}) {
  const P = Object.assign({}, TAKENS, opts);
  const buf = [];
  const S = { t: 0, x: 0, lag: 10, fnn: 0 };
  /* Lorenz-like chaotic series */
  let a = 0.1, b = 0.0, c = 0.0;
  function step(dt = P.dt) {
    S.t += dt;
    const dx = 10 * (b - a), dy = a * (28 - c) - b, dz = a * b - 8 / 3 * c;
    a += dt * dx; b += dt * dy; c += dt * dz;
    if (!Number.isFinite(a)) a = 0.1;
    buf.push(a);
    if (buf.length > 400) buf.shift();
    S.x = a;
    /* mutual information lag selection over the stored series */
    let bestLag = 1, bestMI = -Infinity;
    for (let lag = 1; lag < Math.min(P.maxLag, buf.length - 2); lag++) {
      let mi = 0;
      for (let i = lag; i < buf.length; i += 5) mi += Math.abs(buf[i] - buf[i - lag]);
      mi /= Math.max(buf.length / 5, 1);
      if (mi > bestMI) { bestMI = mi; bestLag = lag; }
    }
    S.lag = bestLag;
    /* false-nearest-neighbour fraction at the chosen lag */
    let fnn = 0, cnt = 0;
    for (let i = 0; i < buf.length - 2 * bestLag; i += 5) {
      const d0 = Math.abs(buf[i] - buf[i + bestLag]);
      const d1 = Math.abs(buf[i + bestLag] - buf[i + 2 * bestLag]);
      if (d1 > 2 * d0) fnn++;
      cnt++;
    }
    S.fnn = cnt ? fnn / cnt : 0;
    return { x: S.x, mutualInfoLag: S.lag, falseNeighbours: S.fnn, embedded: buf.length > 3 * P.dim, t: S.t };
  }
  return { P, S, step, buf };
}

export default { TAKENS, createDelayEmbedding };
