import fs from 'fs';
const P='public/js/organs/glb-map-open.js';
let s=fs.readFileSync(P,'utf8');
const old=`  window.openDV = (mesh, live) => {
    const name = (mesh && mesh.userData && mesh.userData.name) || '';
    const rule = RULES.find((r) => r[0].test(name));`;
const nw=`  const norm = (s) => String(s || '').toLowerCase().replace(/\\([^)]*\\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\\s+/g, ' ').trim().replace(/s$/, '');
  window.openDV = (mesh, live) => {
    const name = (mesh && mesh.userData && mesh.userData.name) || '';
    const known = Object.keys(window.GLB_NAME_MAP || {}).some((k) => norm(k) === norm(name));
    if (known) return open(mesh, live);
    const rule = RULES.find((r) => r[0].test(name));`;
if(!s.includes(old)){console.log('PATTERN MISSING');process.exit(1)}
fs.writeFileSync(P,s.replace(old,nw));
console.log('vessel skip added');
