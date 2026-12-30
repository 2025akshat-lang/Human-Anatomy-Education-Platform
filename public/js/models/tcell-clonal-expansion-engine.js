/* Human Atlas — T-cell clonal expansion (educational only).
   Antigen-gated proliferation, IL-2 autocrine loop, contraction, memory. Units: cells, h. */
export const TCELL = { naive: 100, effector: 0, memory: 0, il2: 0, antigen: 0, dt: 0.05 };
export function createTcellExpansion(opts = {}) {
  const P = Object.assign({}, TCELL, opts);
  const S = { naive: P.naive, effector: P.effector, memory: P.memory, il2: P.il2, t: 0 };
  function step(dt = P.dt) {
    const act = P.antigen / (P.antigen + 0.5);
    S.il2 += dt * (0.2 * act * S.effector - 0.1 * S.il2);
    const prolif = 0.05 * act * S.effector * (1 + S.il2 * 0.2);
    S.effector += dt * (prolif - 0.02 * S.effector);
    S.naive = Math.max(0, S.naive - dt * 0.001 * act * S.naive);
    S.memory += dt * (0.005 * S.effector - 0.0005 * S.memory);
    S.t += dt;
    return { naive: S.naive, effector: S.effector, memory: S.memory, il2: S.il2, t: S.t };
  }
  return { P, S, step, setAntigen: (v) => { P.antigen = v; } };
}
export default { TCELL, createTcellExpansion };
