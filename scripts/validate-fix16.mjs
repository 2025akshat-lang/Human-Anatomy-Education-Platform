/* Validation for fix-pass 2 (item 1: coronary pressure-driven inlet + signed flux). */
import { createCoronary } from '../public/js/models/coronary-artery-cfd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

const sys = createCoronary(); sys.setPhase(0.15); sys.step(400);
const dia = createCoronary(); dia.setPhase(0.60); dia.step(400);
const qS = sys.signedFlux(), qD = dia.signedFlux();
console.log(`  Coronary signed axial flux: systole ${qS.toFixed(2)} mL/min, diastole ${qD.toFixed(2)} mL/min`);
check('Coronary: signed diastolic flux > systolic flux (60 bpm)', qD > qS, `${qD.toFixed(2)} > ${qS.toFixed(2)} mL/min`);
check('Coronary: systolic flux is retrograde (negative, signed — not |Q|)', qS < 0, qS.toFixed(2));

const base = createCoronary(); base.setPhase(0.6); base.step(400);
const hyp = createCoronary({ vasoDilation: 4 }); hyp.setPhase(0.6); hyp.step(400);
const cfr = hyp.signedFlux() / Math.max(base.signedFlux(), 1e-12);
console.log(`  Coronary CFR (vasodilation x4) = ${cfr.toFixed(2)}`);
check('Coronary: hyperemic vasodilation yields CFR > 1.5', cfr > 1.5, cfr.toFixed(2));

let failed = 0;
for (const r of results) { if (!r.ok) failed++; console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`); }
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
