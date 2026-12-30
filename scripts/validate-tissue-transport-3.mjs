/* Headless validation for the three continuum transport engines.
   Run: node scripts/validate-tissue-transport-3.mjs */
import { createInterstitial } from '../public/js/models/interstitial-fluid-engine.js';
import { createTranscapillary } from '../public/js/models/transcapillary-exchange-engine.js';
import { createBioheat } from '../public/js/models/bioheat-mass-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. interstitial fluid transport ------------------------------------------ */
{
  const a = createInterstitial();
  a.solveSteady();
  const mb = a.massBalance();
  check('Interstitial: global mass balance error < 1e-5', mb.error < 1e-5, mb.error.toExponential(2));

  const levels = [2e-5, 1e-5, 1e-6, 0];
  const means = levels.map((L) => { const m = createInterstitial({ L_pL: L }); m.solveSteady(60); return m.meanPressure(); });
  let mono = true;
  for (let i = 1; i < means.length; i++) if (!(means[i] > means[i - 1])) mono = false;
  check('Interstitial: impairing lymphatic drainage raises mean IFP monotonically', mono,
    means.map((v) => v.toExponential(2)).join(' -> '));

  const t = createInterstitial();
  t.solveSteady();
  for (let k = 0; k < 20; k++) t.tracerStep(0.05);
  check('Interstitial: tracer concentrations stay >= 0', t.minConcentration() >= 0, t.minConcentration().toExponential(2));
}

/* 2. transcapillary exchange ------------------------------------------------ */
{
  const t = createTranscapillary();
  const c = t.profile('classical');
  const art = c.Jv[0], ven = c.Jv[c.Jv.length - 1];
  check('Transcapillary: classical Starling filters at the arteriolar end (J_v > 0)', art > 0, art.toFixed(3));
  check('Transcapillary: classical Starling absorbs at the venular end (J_v < 0)', ven < 0, ven.toFixed(3));

  const g = t.profile('glycocalyx');
  const gmin = Math.min(...g.Jv);
  check('Transcapillary: revised glycocalyx model has no sustained absorption (J_v >= 0)', gmin >= -1e-9,
    `min J_v ${gmin.toFixed(4)}, total ${g.total.toFixed(3)}`);

  const t2 = createTranscapillary({ sigma: 0.6 });
  const low = t2.netFiltration('classical'), high = t.netFiltration('classical');
  check('Transcapillary: reducing sigma increases net filtration', low > high, `${high.toFixed(3)} -> ${low.toFixed(3)}`);
}

/* 3. bioheat and mass transfer ---------------------------------------------- */
{
  const b = createBioheat();
  b.runToSteady(900);
  const core = b.coreC(), skin = b.skinC();
  check('Bioheat: resting core held at 37.0 C', Math.abs(core - 37.0) < 0.1, core.toFixed(2));
  check('Bioheat: resting skin is cooler than core (31–35 C)', skin >= 31 && skin <= 35, skin.toFixed(2));

  const dry = createBioheat({ T_amb: 311.15, RH: 0.3 }); dry.runToSteady(900);
  const humid = createBioheat({ T_amb: 311.15, RH: 0.9 }); humid.runToSteady(900);
  check('Bioheat: raising RH from 30% to 90% at 38 C reduces evaporative heat loss',
    humid.evaporation() < dry.evaporation(), `${dry.evaporation().toFixed(1)} -> ${humid.evaporation().toFixed(1)} W/m2`);
  check('Bioheat: raising RH at 38 C raises the equilibrium skin temperature',
    humid.skinC() > dry.skinC(), `${dry.skinC().toFixed(2)} -> ${humid.skinC().toFixed(2)} C`);
}

/* report -------------------------------------------------------------------- */
let failed = 0;
console.log('Validation — interstitial fluid transport, transcapillary exchange, bioheat & mass transfer');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
