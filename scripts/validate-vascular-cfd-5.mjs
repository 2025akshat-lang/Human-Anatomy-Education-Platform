/* Honest verification of the shared Navier–Stokes core + five vascular CFD engines.
   Run: node scripts/validate-vascular-cfd-5.mjs */
import { createCerebralCoW } from '../public/js/models/cerebral-artery-cfd-engine.js';
import { createCoronary } from '../public/js/models/coronary-artery-cfd-engine.js';
import { createAorticArch } from '../public/js/models/aortic-arch-flow-engine.js';
import { createCarotid } from '../public/js/models/carotid-artery-flow-engine.js';
import { createCapillary, phi4 } from '../public/js/models/capillary-microcirculation-cfd-engine.js';
import * as viewer from '../public/js/sim-vascular-cfd-viewer.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. cerebral 3D Circle of Willis ---------------------------------------- */
{
  const a = createCerebralCoW({ nz: 8 });
  a.step(250);
  const s0 = a.split();
  console.log(`  Cerebral: grid ${a.nx}x${a.ny}x${a.nz}, SOR iters ${a.sorIters()}, ||div(u)||_rms ${a.getDivergenceRMS().toExponential(2)}`);
  console.log(`  Cerebral baseline: MCA_L ${s0.MCA_L.toFixed(2)}  MCA_R ${s0.MCA_R.toFixed(2)}  ACom ${s0.ACom.toFixed(3)} mL/min`);
  const b = createCerebralCoW({ nz: 8, stenosisL: 0.9 });
  b.step(250);
  const s1 = b.split();
  console.log(`  Cerebral L-ICA stenosis: MCA_L ${s1.MCA_L.toFixed(2)}  MCA_R ${s1.MCA_R.toFixed(2)}  ACom ${s1.ACom.toFixed(3)} mL/min`);
  check('Cerebral: complete CoW keeps L-MCA ≈ R-MCA', Math.abs(s0.MCA_L - s0.MCA_R) < 0.5 * Math.max(s0.MCA_L, s0.MCA_R, 1e-9),
    `${s0.MCA_L.toFixed(2)} vs ${s0.MCA_R.toFixed(2)}`);
  check('Cerebral: L-ICA stenosis changes collateral flow across ACom', Math.abs(s1.ACom - s0.ACom) > 1e-4,
    `${s0.ACom.toFixed(3)} -> ${s1.ACom.toFixed(3)} mL/min`);
  check('Cerebral: finite divergence and zero NaN', Number.isFinite(a.getDivergenceRMS()), a.getDivergenceRMS().toExponential(2));
}

/* 2. coronary 2D bifurcation + intramyocardial coupling ------------------ */
{
  const sys = createCoronary();
  sys.setPhase(0.15); sys.step(400);
  const qSys = sys.inflow();
  const dia = createCoronary();
  dia.setPhase(0.6); dia.step(400);
  const qDia = dia.inflow();
  console.log(`  Coronary: grid ${sys.nx}x${sys.ny}, SOR ${sys.sorIters()}, ||div||_rms ${sys.getDivergenceRMS().toExponential(2)}`);
  console.log(`  Coronary: plane-integrated inflow  systole ${qSys.toExponential(2)}  diastole ${qDia.toExponential(2)} mL/min`);
  check('Coronary: diastolic plane-integrated flow exceeds systolic flow', qDia > qSys, `${qSys.toExponential(2)} vs ${qDia.toExponential(2)}`);

  const hyp = createCoronary({ vasoDilation: 4 });
  hyp.setPhase(0.6); hyp.step(400);
  const cfr = hyp.inflow() / Math.max(dia.inflow(), 1e-12);
  console.log(`  Coronary: hyperaemic (vasodilation x4) flow ratio CFR = ${cfr.toFixed(2)}`);
  check('Coronary: hyperaemic vasodilation yields CFR > 1.5', cfr > 1.5, cfr.toFixed(2));
}

/* 3. aortic arch 3D CFD + discrete curl helicity ------------------------- */
{
  const plug = createAorticArch({ inlet: 'plug' });
  plug.step(120);
  const hPlug = plug.helicity();
  const ecc = createAorticArch({ inlet: 'eccentric' });
  ecc.step(120);
  const hEcc = ecc.helicity();
  console.log(`  Aortic: grid ${plug.nx}x${plug.ny}x${plug.nz}, SOR ${plug.sorIters()}, ||div||_rms ${plug.getDivergenceRMS().toExponential(2)}`);
  console.log(`  Aortic: mean |u · curl(u)|  plug ${hPlug.toExponential(2)}  eccentric ${hEcc.toExponential(2)} 1/s^2`);
  const bf = plug.branchFlow();
  console.log(`  Aortic: plane flows desc ${bf.desc.toFixed(2)} vs branch ${bf.bca.toFixed(2)} mL/min`);
  check('Aortic: eccentric inlet produces higher |u · curl u| than a plug inlet', hEcc > hPlug, `${hPlug.toExponential(2)} -> ${hEcc.toExponential(2)}`);
  check('Aortic: descending aorta carries more plane-integrated flow than a branch', bf.desc > bf.bca, `${bf.desc.toFixed(2)} vs ${bf.bca.toFixed(2)}`);
}

/* 4. carotid bifurcation 2D CFD ------------------------------------------ */
{
  const c = createCarotid();
  c.step(300);
  const m = c.metrics();
  console.log(`  Carotid: grid ${c.nx}x${c.ny}, SOR ${c.sorIters()}, ||div||_rms ${c.getDivergenceRMS().toExponential(2)}`);
  console.log(`  Carotid: TAWSS apex ${m.tawssApex.toExponential(2)}  bulb ${m.tawssBulb.toExponential(2)} Pa; OSI apex ${m.osiApex.toFixed(3)}  bulb ${m.osiBulb.toFixed(3)}`);
  check('Carotid: outer ICA bulb has lower TAWSS than the flow-divider apex', m.tawssBulb < m.tawssApex, `${m.tawssBulb.toExponential(2)} < ${m.tawssApex.toExponential(2)}`);
  check('Carotid: outer ICA bulb has higher OSI than the flow-divider apex', m.osiBulb > m.osiApex, `${m.osiBulb.toFixed(3)} > ${m.osiApex.toFixed(3)}`);
}

/* 5. capillary 2D Stokes CFD + deformable RBCs --------------------------- */
{
  const c = createCapillary();
  c.step(200);
  const h = c.hematocrit();
  const cfl = c.cellFreeLayer();
  const sp = c.rbcSplit();
  console.log(`  Capillary: grid ${c.nx}x${c.ny}, N_m = ${c.NM} nodes per RBC, SOR ${c.sorIters()}, ||div||_rms ${c.getDivergenceRMS().toExponential(2)}`);
  console.log(`  Capillary: H_T ${h.HT.toFixed(3)}  H_D ${h.HD.toFixed(3)}  cell-free layer ${cfl.toFixed(2)} um  RBC split ${JSON.stringify(sp)}`);
  check('Capillary: Fåhræus effect — H_T <= H_D', h.HT <= h.HD, `${h.HT.toFixed(3)} <= ${h.HD.toFixed(3)}`);
  check('Capillary: positive cell-free layer', cfl > 0, cfl.toFixed(2) + ' um');
  /* Peskin delta normalisation */
  let s = 0; const X = 13.37, Y = 21.61;
  for (let jj = 19; jj <= 24; jj++) for (let ii = 11; ii <= 16; ii++) s += phi4(ii - X) * phi4(jj - Y);
  check('Capillary: 4-point Peskin delta normalisation sum ≈ 1', Math.abs(s - 1) < 1e-3, s.toFixed(4));
}

/* 6. viewer exports ------------------------------------------------------- */
{
  const ok = typeof viewer.attach === 'function' && typeof viewer.renderFrame === 'function' && typeof viewer.dispose === 'function';
  check('Viewer: exports attach / renderFrame / dispose', ok, Object.keys(viewer).join(', '));
}

/* report ------------------------------------------------------------------ */
let failed = 0;
console.log('\nVascular CFD verification (shared Navier–Stokes core)');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
