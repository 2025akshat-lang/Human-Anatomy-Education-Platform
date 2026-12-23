import fs from 'fs';
const norm=s=>String(s||'').toLowerCase().replace(/\((left|right)\)/g,'').replace(/\b(left|right)\b/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().replace(/s$/,'');
const models=[];
for(const p of ['patch8','patch9','patch10','patch11']){
 const t=fs.readFileSync(`public/organs/${p}-data.js`,'utf8');
 const re=/"([A-Za-z0-9_]+)":\s*\{\s*"title":\s*"([^"]*)"/g;let m;
 while((m=re.exec(t)))models.push({patch:p,key:m[1],title:m[2]});
}
const html=fs.readFileSync('public/human-atlas-3d.html','utf8');
const names=new Set();
for(const re of [/part\('([^']{2,80})'/g,/vp\('([^']{2,80})'/g,/vp2\('([^']{2,80})'/g,/pp\('([^']{2,80})'/g]){let m;while((m=re.exec(html)))names.add(m[1])}
const idx=new Map();for(const n of names)idx.set(norm(n),n);
const rows=[];const by={};
for(const md of models){const hit=idx.get(norm(md.title))||'';by[md.patch]=by[md.patch]||{t:0,m:0};by[md.patch].t++;if(hit)by[md.patch].m++;rows.push([md.patch,md.key,md.title,hit?'yes':'no',hit].join(','))}
fs.writeFileSync('glb-coverage.csv','patch,key,title,matched,suggested_structure\n'+rows.join('\n'));
console.log('models:',models.length,'| names:',names.size);
for(const k in by)console.log(k,by[k].m+'/'+by[k].t);
