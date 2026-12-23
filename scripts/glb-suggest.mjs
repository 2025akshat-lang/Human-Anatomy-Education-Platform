import fs from 'fs';
const stop=new Set(['of','the','and','in','a','an','to','with','for','part','i','ii','iii','iv','v','general','view','model']);
const toks=s=>new Set(String(s||'').toLowerCase().replace(/\((left|right)\)/g,'').replace(/\b(left|right)\b/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!stop.has(w)).map(w=>w.replace(/s$/,'')));
const J=(a,b)=>{let i=0;for(const x of a)if(b.has(x))i++;return i/Math.max(1,Math.min(a.size,b.size))};
const models=[];
for(const p of ['patch8','patch9','patch10','patch11']){
 const t=fs.readFileSync(`public/organs/${p}-data.js`,'utf8');
 const re=/"([A-Za-z0-9_]+)":\s*\{\s*"title":\s*"([^"]*)"/g;let m;
 while((m=re.exec(t)))models.push({patch:p,key:m[1],title:m[2]});
}
const html=fs.readFileSync('public/human-atlas-3d.html','utf8');
const names=new Set();
for(const re of [/part\('([^']{2,80})'/g,/vp\('([^']{2,80})'/g,/vp2\('([^']{2,80})'/g,/pp\('([^']{2,80})'/g]){let m;while((m=re.exec(html)))names.add(m[1])}
const cands=[...names].map(n=>({n,t:toks(n)}));
const rows=[];const st={};
for(const md of models){
 const t=toks(md.title);let best=null,bs=0;
 for(const c of cands){const s=J(t,c.t);if(s>bs){bs=s;best=c.n}}
 const ok=bs>=0.6;
 st[md.patch]=st[md.patch]||{ok:0,tot:0};st[md.patch].tot++;if(ok)st[md.patch].ok++;
 rows.push([md.patch,md.key,`"${md.title}"`,ok?'yes':'low',`"${ok?best:''}"`,bs.toFixed(2)].join(','));
}
fs.writeFileSync('glb-suggested.csv','patch,key,title,confident,suggested_structure,score\n'+rows.join('\n'));
for(const k in st)console.log(k,st[k].ok+'/'+st[k].tot,'confident');
console.log('total confident:',rows.filter(r=>r.includes(',yes,')).length,'of',rows.length);
