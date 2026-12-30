/* Headless validation for the last batch-12 chunk.
   Run: node scripts/validate-batch-12c.mjs */
import { createThrombosis } from '../public/js/models/thrombosis-formation-engine.js';
import { createBoneRemodelling } from '../public/js/models/bone-remodelling-engine.js';
import { createLymphatic3D } from '../public/js/models/lymphatic-3d-cfd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* thrombosis */
{
  const t = createThrombosis();
  t.step(3000);
  const pb = t.maxBound();
  check('Thrombosis: focal injury patch accumulates bound platelets P_b > 0', pb > 0, pb.toFixed(3));
  check('Thrombosis: growing porous clot (theta_T > 0) exists', t.clotArea() > 0, t.clotArea() + ' cells');
  const vIn = t.meanVelocityInClot();
  let s = 0, c = 0;
  for (let i = 0; i < t.u.length; i++) if (t.thetaT[i] < 0.05 && t.phi[i] > 0.5) { s += Math.hypot(t.u[i], t.v[i]); c++; }
  const vOut = s / Math.max(c, 1);
  check('Thrombosis: fluid velocity is locally reduced inside the clot', vIn < vOut, `${vIn.toExponential(2)} < ${vOut.toExponential(2)} m/s`);
}

/* bone remodelling */
{
  const loaded = createBoneRemodelling({ nx: 20, ny: 20, load: 3.0e5 });
  loaded.step(30);
  const disuse = createBoneRemodelling({ nx: 20, ny: 20, load: 0.05e5 });
  disuse.step(30);
  check('Bone: higher compressive load increases mean apparent density vs disuse',
    loaded.meanDensity() > disuse.meanDensity(), `${loaded.meanDensity().toFixed(3)} > ${disuse.meanDensity().toFixed(3)}`);
  const r = loaded.densityRange();
  check('Bone: density stays inside [rho_min, rho_max]', r.min >= 0.05 - 1e-6 && r.max <= 1.0 + 1e-6,
    `${r.min.toFixed(3)} .. ${r.max.toFixed(3)}`);
}

/* lymphatic 3D */
{
  const l = createLymphatic3D({ nx: 32, ny: 14, nz: 14, r0: 4, contractHz: 5 });
  l.step(3000);
  const q = l.netFlow();
  check('Lymphatic 3D: solver stays finite', Number.isFinite(q) && Number.isFinite(l.getDivergenceRMS()),
    `div ${l.getDivergenceRMS().toExponential(2)}`);
  check('Lymphatic 3D: net forward pumping flow is positive against adverse pressure', q > 0,
    q.toExponential(2) + ' uL/h');
}

let failed = 0;
console.log('Validation — batch 12 final chunk (thrombosis, bone remodelling, lymphatic 3D)');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
