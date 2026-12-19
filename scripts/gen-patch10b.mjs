import fs from 'fs';
const DIR='public/models/patch10';
const OUT='public/organs/patch10b-data.js';
const known=new Set();
for(const f of ['organs-data.js','patch8-data.js','patch9-data.js','patch10-data.js','patch11-data.js']){
  const p='public/organs/'+f;
  if(!fs.existsSync(p))continue;
  for(const m of fs.readFileSync(p,'utf8').matchAll(/"([A-Za-z0-9_]+)":\s*\{\s*"title"/g)) known.add(m[1]);
}
const files=fs.readdirSync(DIR).filter(f=>f.toLowerCase().endsWith('.glb'));
const fresh=files.filter(f=>!known.has(f.replace(/\.glb$/i,'')));
const title=(k)=>k.replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase());
const entries={};
for(const f of fresh){
  const k=f.replace(/\.glb$/i,'');
  entries[k]={title:title(k),model:'../models/patch10/'+f,flip:false,dir:[-0.18,0.1,-1],order:[k+'_'],parts:{[k+'_']:[title(k),'Anatomical structure ('+title(k)+') from the patch10 4D model set.']}};
}
const body='/* Auto-generated: GLB models added from patch10 that were not registered before. */\nwindow.ORGAN_DATA = Object.assign(window.ORGAN_DATA || {}, '+JSON.stringify(entries,null,2)+');\n';
fs.writeFileSync(OUT,body);
console.log('files in folder:',files.length,'| already registered:',files.length-fresh.length,'| new entries:',fresh.length);
