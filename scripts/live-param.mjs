import fs from 'fs';
const L = "(window.AtlasModes && AtlasModes.isLive() ? '1' : '0')";
let n = 0;

let a = fs.readFileSync('public/js/sections/female-section.js', 'utf8');
if (!a.includes('live=')) {
  a = a.replace("frame.src = 'sections/female-reproductive.html#",
                "frame.src = 'sections/female-reproductive.html?live=' + " + L + " + '#");
  fs.writeFileSync('public/js/sections/female-section.js', a);
  n++;
} else console.log('female already ok');

let b = fs.readFileSync('public/js/placenta/placenta-open.js', 'utf8');
if (!b.includes('live=')) {
  b = b.replace("frame.src = './placenta/index.html?embed=1';",
                "frame.src = './placenta/index.html?embed=1&live=' + " + L + ";");
  fs.writeFileSync('public/js/placenta/placenta-open.js', b);
  n++;
} else console.log('placenta already ok');

console.log('openers patched:', n);
