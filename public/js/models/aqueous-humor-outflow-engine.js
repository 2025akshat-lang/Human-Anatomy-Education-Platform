/* Human Atlas — aqueous humour outflow and IOP (educational only).
   Goldmann equation: IOP = P_ev + F_in / (C_trab + C_uv).  Units: mmHg, uL/min, uL/min/mmHg. */
export const AQH = { Fin: 2.5, C_trab: 0.28, C_uv: 0.05, P_ev: 9.0, P0: 15.5 };
export function createAqueousOutflow(opts = {}) {
  const P = Object.assign({}, AQH, opts);
  const S = { iop: P.P0, t: 0 };
  function step(dt = 1) {
    const target = P.P_ev + P.Fin / (P.C_trab + P.C_uv);
    S.iop += dt * (target - S.iop) / 60;
    if (!Number.isFinite(S.iop)) S.iop = P.P0;
    S.t += dt;
    return { iop: S.iop, outflow: P.C_trab * (S.iop - P.P_ev), uveo: P.C_uv * (S.iop - P.P_ev), t: S.t };
  }
  return { P, S, step };
}
export default { AQH, createAqueousOutflow };
