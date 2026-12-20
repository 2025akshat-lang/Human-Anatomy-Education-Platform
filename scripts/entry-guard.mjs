import fs from 'fs';
const pages = [
  'public/organs/index.html',
  'public/placenta/index.html',
  'public/sections/female-reproductive.html',
  'public/sections/thorax-axial.html',
  'public/sections/abdomen-axial.html',
  'public/sections/coronal-face.html'
];
const guard = '<script>if(window.top===window){location.replace("../human-atlas-3d.html")}</script>';
let n = 0;
for (const p of pages) {
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes('window.top===window')) { console.log('already', p); continue; }
  if (s.includes('<head>')) { s = s.replace('<head>', '<head>' + guard); fs.writeFileSync(p, s); n++; }
  else console.log('NO HEAD', p);
}
console.log('guarded:', n);
