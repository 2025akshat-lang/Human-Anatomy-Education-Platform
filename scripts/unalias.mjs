import fs from 'fs';
const P='public/js/organs/glb-map.js';
let s=fs.readFileSync(P,'utf8');
const before=s.length;
s=s.replace(/[ \t]*"Renal pyramids \(medulla\)":\s*"[^"]*",?\n?/,'');
s=s.replace(/[ \t]*"Cerebrum \(cerebral hemisphere\)":\s*"[^"]*",?\n?/,'');
fs.writeFileSync(P,s);
console.log('removed chars:', before-s.length);
