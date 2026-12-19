import fs from 'fs';
const F='public/js/organs/glb-parents.js';
const src=fs.readFileSync(F,'utf8');
const start=src.indexOf('{'), end=src.lastIndexOf('}');
const d=JSON.parse(src.slice(start,end+1));
const TAG={resp:'Lung',pulmonary:'Lung',renal:'Kidney',kidney:'Kidney',gi:'Stomach',gut:'Stomach',abd:'Stomach',
repro:'Uterus',female:'Uterus',male:'Testis',ms:'Muscle',skin:'Skin',bone:'Skeleton',cart:'Skeleton',
eye:'Eye',ocular:'Eye',retina:'Eye',cranio:'Skull',head:'Skull',neuro:'Cerebrum',cns:'Cerebrum',
cardio:'Heart',heart:'Heart',ear:'Ear',cochlea:'Ear'};
let added=0;
for(const [bucket,keys] of Object.entries(d)){
  for(const k of [...keys]){
    const targets=[...new Set(k.toLowerCase().split('_').map(p=>TAG[p]).filter(Boolean))];
    if(targets.length<2) continue;
    for(const t of targets){
      if(t===bucket) continue;
      d[t]=d[t]||[];
      if(!d[t].includes(k)){ d[t].push(k); added++; }
    }
  }
}
const out='/* parent structure -> GLB child models (multi-organ keys appear under each parent) */\nwindow.GLB_PARENTS = '+JSON.stringify(d,null,2)+';\n';
fs.writeFileSync(F,out);
console.log('added',added,'links | unique keys',new Set(Object.values(d).flat()).size);
