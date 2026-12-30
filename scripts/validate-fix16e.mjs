/* Validation for fix-pass 2e: item 6 (valve full opening with a circular GOA). */
import { createValveFSI } from '../public/js/models/cardiac-valve-fsi-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

const v = createValveFSI({ tol: 1e-4 });
let peakGOA = 0, minGap = Infinity;
for (let k = 0; k < 3000; k++) {
  v.step();
  const g = v.goa();
  if (g > peakGOA) peakGOA = g;
  if (v.minGap() < minGap) minGap = v.minGap();
}
console.log(`  Valve: N_L ${v.NL} per leaflet, peak GOA ${peakGOA.toExponential(2)} m^2, min tip gap ${minGap.toExponential(2)} m, avg sub-iterations ${v.avgSubIter().toFixed(2)}`);
check('Valve: peak GOA reaches 1.5e-4 to 3.5e-4 m^2', peakGOA >= 1.5e-4 && peakGOA <= 3.5e-4, peakGOA.toExponential(2) + ' m^2');
check('Valve: N_L = 24 nodes per leaflet', v.NL === 24, String(v.NL));
check('Valve: zero centreline crossing (min tip gap >= 0)', minGap >= 0, minGap.toExponential(2) + ' m');
check('Valve: independent upper/lower leaflet arrays', v.upX !== v.loX && v.upY !== v.loY, 'independent');
const ds = v.deltaSumCheck();
check('Valve: Peskin delta normalisation ≈ 1', Math.abs(ds - 1) < 1e-3, ds.toFixed(4));
/* GOA is the circular orifice from the tip gap */
const gap = v.minGap();
check('Valve: GOA = pi (gap/2)^2', Math.abs(v.goa() - Math.PI * Math.pow(gap / 2, 2)) < 1e-12, 'circular orifice');

let failed = 0;
for (const r of results) { if (!r.ok) failed++; console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`); }
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
