import fs from 'fs';
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
const T=[[/retina|ocular|cornea|iris|lens|eye/i,'Eye'],[/neuro|cns|brain|tract|nucle/i,'Cerebrum'],[/gi|gut|abd|stomach|duoden/i,'Stomach'],[/renal|kidney|nephron/i,'Kidney'],[/repro|uter|ovar|female/i,'Uterus'],[/male|testis|prostate/i,'Testis'],[/ms|muscle|bone_ms/i,'Muscle'],[/bone|cart|cranio|skull/i,'Skeleton'],[/cardio|heart|coronary/i,'Heart'],[/resp|lung|airway/i,'Lung'],[/skin|derm/i,'Skin']];
const all=[];for(const k in P)for(const x of P[k])if(/^4d_/i.test(x))all.push([k,x]);
let moved=0;
for(const [cur,x] of all){
 const s=x.replace(/_/g,' ');let t=null;
 for(const [re,b] of T)if(re.test(s)){t=b;break}
 if(!t||t===cur)continue;
 P[cur]=P[cur].filter(v=>v!==x);
 P[t]=P[t]||[];if(!P[t].includes(x)){P[t].push(x);moved++}
}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('4d models remapped:',moved);
