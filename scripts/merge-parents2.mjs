import fs from 'fs';
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
const have=new Set(Object.values(P).flat());
const s2=fs.readFileSync('public/organs/patch10b-data.js','utf8');
const i=s2.indexOf('{}, ')+4, j=s2.lastIndexOf(');');
const left=Object.keys(JSON.parse(s2.slice(i,j))).filter((k)=>!have.has(k));
const R=[
 [/cardiomyo|aorticopulmonary|aortic|mitral|tricuspid|continuity|annulus|ostium|septation|bulbus|sinus venosus|trabecul|moderator|chordae|papillary|infundibulum|endocard|epicard|myocard|pericard|coronary|leaflet|cusp|valve|atrial|ventric|septum/i,'Heart'],
 [/calvaria|cranial base|base of skull|skull/i,'Skeleton'],
 [/network|homunculus|cingulate|limbic|striatum|neuropil|column|executive|attention|default mode|fluid pathways|motor area|somatosensory|visual cortex|auditory cortex/i,'Cerebrum'],
 [/entrapment|landmark|injection|variant|basis of|orientation|position|margin|surface|region/i,'GENERIC'],
 [/carotid|vertebral artery|venous|arterial|plexus/i,'REGION']
];
let added=0;const still=[];
for(const k of left){
 const s=k.replace(/_/g,' ');let p=null;
 for(const [re,x] of R)if(re.test(s)){p=x;break}
 if(!p){still.push(k);continue}
 P[p]=P[p]||[];
 if(!P[p].includes(k)){P[p].push(k);added++}
}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('left before:',left.length,'| added now:',added,'| still left:',still.length);
console.log(Object.entries(P).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>k+' '+v.length).join(' | '));
