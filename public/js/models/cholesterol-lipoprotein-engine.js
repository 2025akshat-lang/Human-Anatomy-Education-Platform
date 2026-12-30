/* Human Atlas — cholesterol lipoprotein transport (educational only).
   VLDL -> IDL -> LDL receptor clearance vs HDL reverse transport. Units: mg/dL. */
export const LIPO = { vldl: 30, idl: 15, ldl: 100, hdl: 50, kConvert: 0.05, kClear: 0.03, dt: 0.1 };
export function createLipoproteins(opts = {}) {
  const P = Object.assign({}, LIPO, opts);
  const S = { vldl: P.vldl, idl: P.idl, ldl: P.ldl, hdl: P.hdl, t: 0 };
  function step(dt = P.dt) {
    const v2i = P.kConvert * S.vldl;
    const i2l = P.kConvert * S.idl;
    const clear = P.kClear * S.ldl;
    S.vldl = Math.max(0, S.vldl + dt * (10 - v2i));
    S.idl = Math.max(0, S.idl + dt * (v2i - i2l));
    S.ldl = Math.max(0, S.ldl + dt * (i2l - clear));
    S.hdl += dt * (0.02 * S.ldl - 0.01 * S.hdl);
    S.t += dt;
    return { vldl: S.vldl, idl: S.idl, ldl: S.ldl, hdl: S.hdl, t: S.t };
  }
  return { P, S, step };
}
export default { LIPO, createLipoproteins };
