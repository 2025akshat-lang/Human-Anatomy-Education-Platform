/* Human Atlas — bone calcium exchange pools (educational only).
   Fast exchangeable surface pool vs slow osteoclastic turnover pool. Units: mg. */
export const BONE_CA = { surface: 500, slow: 100000, exchange: 0.1, resorption: 0.0001, dt: 0.1 };
export function createBoneCalciumExchange(opts = {}) {
  const P = Object.assign({}, BONE_CA, opts);
  const S = { surface: P.surface, slow: P.slow, t: 0 };
  function step(dt = P.dt) {
    const flux = P.exchange * (1000 - S.surface) * 0.01 + P.resorption * S.slow * 0.01;
    S.surface += dt * flux * 0.1;
    S.slow -= dt * flux * 0.001;
    S.t += dt;
    return { surfacePool: S.surface, slowPool: S.slow, flux, t: S.t };
  }
  return { P, S, step };
}
export default { BONE_CA, createBoneCalciumExchange };
