/* Human Atlas — cardiac APD restitution bifurcation map (educational only).

   APD_{n+1} = f(DI_n), DI_n = BCL - APD_n; sweeping the basic cycle length
   traces the 1:1 rhythm -> 2:2 alternans -> 2:1 block route.
   Units: ms.
 */
export const CBF = {
  BCL: 400, apdMin: 120, apdMax: 320, tau: 60,
  nBeats: 200, dt: 1,
};

export function restitutionF(di, P = CBF) {
  const d = Math.max(0, di);
  return P.apdMin + (P.apdMax - P.apdMin) * (1 - Math.exp(-d / P.tau));
}

export function createCardiacBifurcation(opts = {}) {
  const P = Object.assign({}, CBF, opts);
  const S = { t: 0, apd: 200, alternans: 0, block: 0, bcl: P.BCL };
  let prevApd = 200;

  function step(dt = P.dt) {
    S.t += dt;
    const di = P.BCL - S.apd;
    if (di <= 0) { S.block = 1; S.apd = 200; return { apd: S.apd, di: 0, alternans: 0, block: 1, bcl: P.BCL, t: S.t }; }
    S.block = 0;
    const apdNew = restitutionF(di, P);
    S.alternans = Math.abs(apdNew - S.apd) > 10 ? 1 : 0;
    prevApd = S.apd; S.apd = apdNew;
    return { apd: S.apd, di, alternans: S.alternans, block: S.block, bcl: P.BCL, t: S.t };
  }

  return { P, S, step, setBCL: (b) => { P.BCL = b; }, restitutionF };
}

export default { CBF, restitutionF, createCardiacBifurcation };
