import fs from 'fs';
import path from 'path';
const norm=(s)=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const repo=[];
(function walk(d){let e=[];try{e=fs.readdirSync(d,{withFileTypes:true})}catch{return}
 for(const x of e){const p=path.join(d,x.name);if(x.isDirectory())walk(p);else if(x.name.toLowerCase().endsWith('.glb'))repo.push(x.name)}})('public/models');
const repoSet=new Set(repo.map((f)=>norm(f.replace(/\.glb$/i,''))));
const phone=[];
(function walk(d,depth){if(depth>6)return;let e=[];try{e=fs.readdirSync(d,{withFileTypes:true})}catch{return}
 for(const x of e){const p=path.join(d,x.name);
  if(x.isDirectory()){if(p.includes('Human-Anatomy-Education-Platform')||x.name.startsWith('.'))continue;walk(p,depth+1)}
  else if(x.name.toLowerCase().endsWith('.glb'))phone.push(p)}})('/sdcard',0);
const notPushed=phone.filter((p)=>!repoSet.has(norm(path.basename(p).replace(/\.glb$/i,''))));
fs.writeFileSync('glb-not-pushed.csv','file,path\n'+notPushed.map((p)=>'"'+path.basename(p)+'","'+p+'"').join('\n')+'\n');
console.log('repo GLB:',repo.length);
console.log('phone GLB (repo के बाहर):',phone.length);
console.log('phone में है पर repo में नहीं:',notPushed.length);
notPushed.slice(0,15).forEach((p)=>console.log('  ',path.basename(p)));
