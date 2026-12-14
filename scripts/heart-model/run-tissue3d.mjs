#!/usr/bin/env node
/* Run the 3D ventricle model on your laptop.

     node tools/run-tissue3d.mjs              planar wave
     node tools/run-tissue3d.mjs --scroll     scroll wave (fibrillation)
     node tools/run-tissue3d.mjs --grid 32    smaller cube

   No dependencies. Pure CPU. */
import { createTissue3D, planarProtocol3D, scrollSeed, measureVelocity3D } from '../../public/js/heart/model/electrophysiology/tissue/monodomain3d.js';
import { pseudoEcg3D, limbElectrodes3D, limbLeads } from '../../public/js/heart/model/electrophysiology/tissue/pseudo-ecg3d.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const grid = parseInt(arg('--grid', '32'), 10);
const scroll = args.includes('--scroll');

const tissue = createTissue3D({ nx: grid, ny: grid, nz: grid });
console.log('ventricle ' + grid + '^3, ' + tissue.tissueCells + ' tissue cells');

const t0 = Date.now();
let velocity = null;

if (scroll) {
  scrollSeed(tissue, 0.6);
  tissue.run(800);
} else {
  planarProtocol3D(tissue);
  velocity = measureVelocity3D(tissue, Math.floor(grid / 2), Math.floor(grid / 2), 2, grid - 3);
  tissue.run(40);
}

const elapsed = Date.now() - t0;
const elec = limbElectrodes3D(tissue);
const phi = pseudoEcg3D(tissue, [elec.RA, elec.LA, elec.LL]);
const leads = limbLeads({ RA: phi[0], LA: phi[1], LL: phi[2] });

console.log('  simulated      ' + tissue.time().toFixed(0) + ' ms');
console.log('  integration    ' + tissue.steps() + ' steps');
console.log('  wall clock     ' + elapsed + ' ms');
if (velocity) console.log('  conduction     ' + velocity.toFixed(1) + ' cm/s');
console.log('  excited cells  ' + tissue.excitedCount() + ' / ' + tissue.tissueCells);
console.log('  mean u         ' + tissue.activity().toFixed(4));
console.log('  lead I / II    ' + leads.I.toFixed(3) + ' / ' + leads.II.toFixed(3));
