import fs from 'fs';
const FILES=['public/organs/patch10b-data.js','public/organs/patch12-data.js'];
const clean=(k)=>{let s=k.replace(/^4d_(top)?\d+(_\d+)?_/i,'').replace(/_\d+$/,'').replace(/_+$/,'');if(!s)s=k;return s.replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase())};
let changed=0;
for(const f of FILES){
 if(!fs.existsSync(f))continue;
 const src=fs.readFileSync(f,'utf8');
 const i=src.indexOf('{}, ')+4, j=src.lastIndexOf(');');
 const d=JSON.parse(src.slice(i,j));
 for(const [k,v] of Object.entries(d)){
  if(/^4d_/i.test(k)){const t=clean(k);if(v.title!==t){v.title=t;changed++}
   if(v.parts){for(const p of Object.keys(v.parts)) if(v.parts[p][0]!==t) v.parts[p][0]=t;}}
 }
 fs.writeFileSync(f,src.slice(0,i)+JSON.stringify(d,null,2)+' );\n');
}
console.log('titles cleaned:',changed);
