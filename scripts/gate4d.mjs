import fs from 'fs';
const P='public/human-atlas-3d.html';
let s=fs.readFileSync(P,'utf8');
const R=[
["const br=(1-Math.cos(s*Math.PI/2))/2;gs.forEach(o=>{","const br=(1-Math.cos(s*Math.PI/2))/2;if(live)gs.forEach(o=>{"],
["const sp=kind=='l'?(live?.3*Math.sin(s*Math.PI/2):.1):live?.1+.3*vv:.11;","const sp=live?(kind=='l'?.3*Math.sin(s*Math.PI/2):.1+.3*vv):0;"],
[" cells.forEach(o=>{o.u=(o.u+dt*o.sp"," if(live)cells.forEach(o=>{o.u=(o.u+dt*o.sp"]
];
let n=0;
for(const [a,b] of R){if(s.includes(a)){s=s.replace(a,b);n++}else console.log('MISS:',a.slice(0,50))}
fs.writeFileSync(P,s);
console.log('patched:',n);
