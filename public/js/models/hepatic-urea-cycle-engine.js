/* Human Atlas — hepatic urea cycle (educational only).
   CPS1 -> OTC -> ASS -> ASL -> ARG1 flux of ammonia detoxification. Units: mmol/L, s. */
export const UREA = { ammonia: 0.5, ornithine: 0.1, citrulline: 0.05, argininosuccinate: 0.01, arginine: 0.05, urea: 0, dt: 0.1 };
export function createUreaCycle(opts = {}) {
  const P = Object.assign({}, UREA, opts);
  const S = { ammonia: P.ammonia, ornithine: P.ornithine, citrulline: P.citrulline, argininosuccinate: P.argininosuccinate, arginine: P.arginine, urea: P.urea, t: 0 };
  function step(dt = P.dt) {
    const v1 = 0.2 * S.ammonia * S.ornithine;                      // CPS1
    const v2 = 0.3 * S.citrulline;                                  // ASS
    const v3 = 0.25 * S.argininosuccinate;                          // ASL
    const v4 = 0.2 * S.arginine;                                    // ARG1
    S.ammonia = Math.max(0, S.ammonia - dt * v1);
    S.ornithine = Math.max(0, S.ornithine + dt * (v4 - v1));
    S.citrulline = Math.max(0, S.citrulline + dt * (v1 - v2));
    S.argininosuccinate = Math.max(0, S.argininosuccinate + dt * (v2 - v3));
    S.arginine = Math.max(0, S.arginine + dt * (v3 - v4));
    S.urea += dt * v4;
    S.t += dt;
    return { ammonia: S.ammonia, citrulline: S.citrulline, arginine: S.arginine, urea: S.urea, t: S.t };
  }
  return { P, S, step };
}
export default { UREA, createUreaCycle };
