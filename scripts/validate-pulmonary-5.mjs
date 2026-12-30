/* Headless validation for the five pulmonary engines (batch 14).
   Run: node scripts/validate-pulmonary-5.mjs */
import { createPulmonaryArtery } from '../public/js/models/pulmonary-artery-flow-engine.js';
import { createAlveolarTransport } from '../public/js/models/alveolar-gas-transport-engine.js';
import { createAirwayTurbulence } from '../public/js/models/airway-turbulence-engine.js';
import { createBronchialTree } from '../public/js/models/bronchial-resistance-engine.js';
import { createNasalAirflow } from '../public/js/models/nasal-airflow-cfd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. pulmonary artery pulse wave ------------------------------------------ */
{
  const base = createPulmonaryArtery();
  const m0 = base.meanPressure();
  const pwv = base.pwv();
  check('Pulmonary artery: healthy mPAP in 10-20 mmHg', m0 >= 10 && m0 <= 20, m0.toFixed(1));
  check('Pulmonary artery: resting PWV < 4.5 m/s', pwv < 4.5, pwv.toFixed(2) + ' m/s');
  const a = createPulmonaryArtery({ R_pvr: 4.0e6 }).meanPressure();
  const b = createPulmonaryArtery({ R_pvr: 8.0e6 }).meanPressure();
  check('Pulmonary artery: doubling R_pvr raises mPAP monotonically', a > m0 && b > a,
    `${m0.toFixed(1)} -> ${a.toFixed(1)} -> ${b.toFixed(1)} mmHg`);
}

/* 2. alveolar gas transport ------------------------------------------------ */
{
  const he = createAlveolarTransport({ gas: 'He' });
  const sf6 = createAlveolarTransport({ gas: 'SF6' });
  const fHe = he.diffusionFront(), fSF6 = sf6.diffusionFront();
  check('Alveolar: higher-diffusivity He forms a more proximal diffusion front than SF6', fHe < fSF6,
    `He ${fHe.toFixed(3)} < SF6 ${fSF6.toFixed(3)}`);

  const closed = createAlveolarTransport({ gas: 'He', Q_tot: 0 });
  const m0 = closed.totalMass();
  for (let k = 0; k < 500; k++) closed.step();
  const drift = Math.abs(closed.totalMass() - m0) / m0;
  check('Alveolar: tracer mass balance closes within < 1e-5 relative error', drift < 1e-5, drift.toExponential(2));
}

/* 3. airway turbulence ----------------------------------------------------- */
{
  const lo = createAirwayTurbulence({ Uin: 1.0 }); lo.step(60);
  const hi = createAirwayTurbulence({ Uin: 6.0 }); hi.step(60);
  check('Airway: higher inspiratory flow raises peak Reynolds number', hi.getPeakRe() > lo.getPeakRe(),
    `${lo.getPeakRe().toFixed(0)} -> ${hi.getPeakRe().toFixed(0)}`);
  check('Airway: higher flow raises the Smagorinsky eddy viscosity', hi.getMeanNut() > lo.getMeanNut(),
    `${lo.getMeanNut().toExponential(2)} -> ${hi.getMeanNut().toExponential(2)} m^2/s`);
  const a = createAirwayTurbulence();
  check('Airway: 10 um particles have a strictly higher Stokes number than 1 um',
    a.stokes(10e-6) > a.stokes(1e-6), `${a.stokes(1e-6).toExponential(2)} < ${a.stokes(10e-6).toExponential(2)}`);
}

/* 4. bronchial resistance -------------------------------------------------- */
{
  const t = createBronchialTree();
  const small = t.resistanceFraction(12);
  check('Bronchial: small airways (z >= 12) contribute < 25% of total R_aw', small < 0.25, (small * 100).toFixed(1) + '%');
  const zPeak = t.peakGeneration();
  check('Bronchial: peak resistance sits in generations 2-8', zPeak >= 2 && zPeak <= 8, 'z = ' + zPeak);
  const heliox = createBronchialTree({ rho: 0.18, Q_tot: 3.0 / 60000 });
  const air = createBronchialTree({ Q_tot: 3.0 / 60000 });
  check('Bronchial: lower-density heliox reduces high-flow pressure drop', heliox.totalResistance().dP < air.totalResistance().dP,
    `${air.totalResistance().dP.toFixed(3)} -> ${heliox.totalResistance().dP.toFixed(3)} Pa`);
}

/* 5. nasal airflow --------------------------------------------------------- */
{
  const n = createNasalAirflow({ Uin: 0.2 });
  n.step(800);
  const o = n.outletConditions();
  let finite = Number.isFinite(o.T) && Number.isFinite(o.RH);
  check('Nasal: solver stays finite over 800 steps', finite, `outlet ${o.T_C.toFixed(1)} C, RH ${(o.RH * 100).toFixed(0)}%`);
}

let failed = 0;
console.log('Validation — pulmonary artery, alveolar gas transport, airway turbulence, bronchial resistance, nasal CFD');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
