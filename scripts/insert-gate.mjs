import fs from 'fs';
const pages = [
  'public/sections/thorax-axial.html',
  'public/sections/abdomen-axial.html',
  'public/sections/coronal-face.html',
  'public/sections/female-reproductive.html',
  'public/organs/index.html',
  'public/placenta/index.html'
];
const tag = '<script src="../js/ui/mode-gate.js"></script>';
let done = 0;
for (const p of pages) {
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes('mode-gate')) { console.log('already', p); continue; }
  if (s.includes('</body>')) { s = s.replace('</body>', tag + '</body>'); fs.writeFileSync(p, s); done++; }
  else console.log('NO BODY TAG', p);
}
console.log('pages updated:', done);

const P = 'public/js/placenta/placenta-open.js';
let b = fs.readFileSync(P, 'utf8');
if (!b.includes('live=')) {
  const a = "frame.src = './placenta/index.html?embed=1';";
  const n = "frame.src = './placenta/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0');";
  if (b.includes(a)) { fs.writeFileSync(P, b.replace(a, n)); console.log('placenta opener patched'); }
  else console.log('placenta pattern missing');
} else console.log('placenta opener already has live');
