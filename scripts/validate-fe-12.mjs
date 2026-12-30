import * as core from "../public/js/biomech-core.js";
import * as bone from "../public/js/models/fe-bone-stress-engine.js";
import * as fem from "../public/js/models/fem-solver-engine.js";

const E1 = 1e9, E2 = 2e9, nu = 0.3;
const K1 = core.q4Stiffness(E1, nu, 1.0, false);
const K2 = core.q4Stiffness(E2, nu, 1.0, false);
const H8 = core.h8Stiffness(E1, nu, 1.0);

let maxSymErr = 0, maxScaleErr = 0;
for (let i = 0; i < 8; i++) {
  for (let j = 0; j < 8; j++) {
    maxSymErr = Math.max(maxSymErr, Math.abs(K1[i][j] - K1[j][i]) / E1);
    maxScaleErr = Math.max(maxScaleErr, Math.abs(K2[i][j] - 2 * K1[i][j]) / E2);
  }
}

const F_def = [1.12, 0.02, 0, 0.02, 0.95, 0, 0, 0, 0.94];
const F_bad = [1, 0, 0, 0, -0.5, 0, 0, 0, 1];
const nh = core.neoHookean(F_def, 1e6, 5e6);
const vm = core.vonMises(nh.sigma || nh);
const ps = core.principalStresses(nh.sigma || nh);

const bInst = bone.createFEBoneStress ? bone.createFEBoneStress() : Object.values(bone).find(v => typeof v === "function")();
const bSol = typeof bInst.solve === "function" ? bInst.solve() : null;
const fInst = Object.values(fem).find(v => typeof v === "function")();
const c8 = typeof fInst.solve1D === "function" ? fInst.solve1D(8) : null;
const c16 = typeof fInst.solve1D === "function" ? fInst.solve1D(16) : null;

console.log({
  q4Shape: `${K1.length}x${K1[0].length}`,
  h8Shape: `${H8.length}x${H8[0].length}`,
  maxSymErr: Number(maxSymErr.toExponential(2)),
  youngLinearScaleErr: Number(maxScaleErr.toExponential(2)),
  detGood: Number(core.det3(F_def).toFixed(4)),
  safeDetBad: core.safeDet(F_bad),
  vonMises: Number(vm.toExponential(3)),
  principalCount: ps.length,
  boneSolved: Boolean(bSol),
  fem1DCoarseVsFine: Boolean(c8 && c16)
});
