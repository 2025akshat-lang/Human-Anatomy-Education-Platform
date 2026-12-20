import fs from 'fs';
const L = "(window.AtlasModes && AtlasModes.isLive() ? '1' : '0')";
const jobs = [
  ['public/js/sections/thorax-section.js', "frame.src = 'sections/thorax-axial.html';", "frame.src = 'sections/thorax-axial.html?live=' + " + L + ";"],
  ['public/js/sections/abdomen-section.js', "frame.src = 'sections/abdomen-axial.html';", "frame.src = 'sections/abdomen-axial.html?live=' + " + L + ";"],
  ['public/js/skull/skull-cross-section.js', "f.src = 'sections/coronal-face.html';", "f.src = 'sections/coronal-face.html?live=' + " + L + ";"],
  ['public/js/organs/patch8-open.js', "frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(mKey);", "frame.src = './organs/index.html?embed=1&live=' + " + L + " + '&m=' + encodeURIComponent(mKey);"],
  ['public/js/organs/patch9-open.js', "frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(mKey);", "frame.src = './organs/index.html?embed=1&live=' + " + L + " + '&m=' + encodeURIComponent(mKey);"],
  ['public/js/organs/patch10-open.js', "frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(key);", "frame.src = './organs/index.html?embed=1&live=' + " + L + " + '&m=' + encodeURIComponent(key);"],
  ['public/js/organs/patch11-open.js', "frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(key);", "frame.src = './organs/index.html?embed=1&live=' + " + L + " + '&m=' + encodeURIComponent(key);"],
  ['public/js/organs/glb-map-open.js', "frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(key);", "frame.src = './organs/index.html?embed=1&live=' + " + L + " + '&m=' + encodeURIComponent(key);"]
];
let n = 0;
for (const [file, a, b] of jobs) {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(a)) { fs.writeFileSync(file, s.replace(a, b)); n++; }
  else console.log('MISS', file);
}
console.log('openers patched:', n);
