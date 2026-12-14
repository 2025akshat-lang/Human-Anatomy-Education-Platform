#!/usr/bin/env node
/* Export a scroll-wave animation for the browser to replay.

     node tools/export-tissue-frames.mjs                 scroll wave, 28^3
     node tools/export-tissue-frames.mjs --grid 32
     node tools/export-tissue-frames.mjs --out ./public/data

   Writes two files:
     tissue-frames.json   header: dimensions, frame timing, positions
     tissue-frames.bin    one byte per cell per frame

   The two-file split keeps the payload compact. Base64 in a single JSON would
   inflate it by a third for no benefit. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createTissue3D, scrollSeed } from '../../public/js/heart/model/electrophysiology/tissue/monodomain3d.js';
import { buildTissuePoints } from '../../public/js/heart/model/render/tissue-view.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const grid = parseInt(arg('--grid', '28'), 10);
const outDir = arg('--out', '.');
const durationMs = parseInt(arg('--duration', '800'), 10);
const frameMs = parseInt(arg('--frame-ms', '8'), 10);

mkdirSync(outDir, { recursive: true });

const t0 = Date.now();
const tissue = createTissue3D({ nx: grid, ny: grid, nz: grid });
scrollSeed(tissue, 0.6);

const points = buildTissuePoints(tissue, { scale: 1 });
const frameSize = grid * grid * grid;
const frameCount = Math.floor(durationMs / frameMs);
const bytes = new Uint8Array(frameSize * frameCount);

/* Settle the wave before recording, so the export starts in fibrillation
   rather than mid-seed. Then check it actually survived: a scroll wave needs
   enough wall thickness to hold its filament, and below about 26 cells across
   the wall is too thin -- the wave dies within 200 ms and the export would be
   a file full of zeros. Failing here is much better than shipping that. */
tissue.run(200);

if (tissue.activity() < 0.02) {
  throw new Error(
    'scroll wave died before recording (mean u = ' + tissue.activity().toFixed(4) +
    '). The wall is too thin at ' + grid + '^3 -- use --grid 28 or larger.'
  );
}

for (let f = 0; f < frameCount; f++) {
  const start = f * frameSize;
  for (let i = 0; i < frameSize; i++) {
    bytes[start + i] = tissue.mask[i] ? Math.round(tissue.u[i] * 255) : 0;
  }
  tissue.run(frameMs);
}

const header = {
  nx: grid, ny: grid, nz: grid,
  dx: tissue.dx,
  frameMs,
  frames: frameCount,
  cellCount: points.count,
  tissueCells: tissue.tissueCells,
  positions: Array.from(points.positions, v => Math.round(v * 1000) / 1000),
  cellIndices: Array.from(points.cellIndices),
  source: 'monodomain3d scroll wave'
};

const jsonPath = join(outDir, 'tissue-frames.json');
const binPath = join(outDir, 'tissue-frames.bin');
writeFileSync(jsonPath, JSON.stringify(header));
writeFileSync(binPath, Buffer.from(bytes));

const elapsed = Date.now() - t0;
console.log('exported ' + frameCount + ' frames of ' + grid + '^3');
console.log('  tissue cells   ' + points.count);
console.log('  payload        ' + (bytes.length / 1024).toFixed(0) + ' KB');
console.log('  wall clock     ' + elapsed + ' ms');
console.log('  wrote ' + jsonPath + ' and ' + binPath);
