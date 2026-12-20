import fs from 'fs';
const RULES=[
[/alveol|bronch|lung|pleura|trachea/i,'Lung'],
[/glomerul|bowman|nephron|renal|kidney|ureter|urethra|bladder|detrusor|calyces|vasa recta|podocyte/i,'Kidney'],
[/enamel|dentine|dentin|pulp|odontoblast|gingiva|alveolar|tooth|periodontal/i,'Skeleton'],
[/cornea|retina|iris|lens|optic|cochlea|tympanic|ossicle|vestibule|semicircular|ear|olfactory|taste/i,'Eye'],
[/uter|endometri|myometri|ovary|ovarian|vagina|cervix|placenta|umbilical|amnion/i,'Uterus'],
[/testis|testicular|epididym|scrot|prostate|penis|penile|corpora|spongiosum|semin|ejaculat|vas deferens|ductus deferens|rete testis|sertoli/i,'Testis'],
[/spleen|splenic|red pulp|white pulp/i,'Spleen'],
[/thymus|thymic|thyroid|parathyroid|adrenal|suprarenal|pituitary|pineal/i,'Thyroid'],
[/stomach|gastric|duoden|jejun|ileum|caecum|appendix|rectum|anal|colon|pancrea|wirsung|santorini/i,'Stomach'],
[/liver|hepatic|bile|gallbladder|portal vein|sinusoid/i,'Liver'],
[/cerebr|cortex|thalam|hypothalam|hippocamp|ventricle|lateral ventric|cerebell|medulla oblongata|white matter|neuron|nerve|ganglion|plexus|ranvier|synap/i,'Cerebrum'],
[/bone|osteon|periosteum|marrow|trabecul|diploe|cartilage|disc|vertebra|hyoid|mandibul|temporal bone|skull|facet|foramen|condyl|coronoid|volkmann|haversian/i,'Skeleton'],
[/muscle|tendon|ligament|aponeuro|fascia|bursa|meniscus|retinaculum/i,'Muscle'],
[/skin|dermis|epidermis|hypodermis|hair|sweat|sebaceous|papillae|arrector/i,'REGION'],
[/breast|mammary|nipple|cooper/i,'REGION'],
[/aorta|artery|arteries|vein|veins|venous|vessel|capillar/i,'REGION']
];
const DIR='public/models/patch14';
const files=fs.readdirSync(DIR).filter(f=>f.toLowerCase().endsWith('.glb'));
const title=k=>k.replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase());
const entries={}, map={}, unmapped=[];
for(const f of files){const k=f.replace(/\.glb$/i,'');
 entries[k]={title:title(k),model:'../models/patch14/'+f,flip:false,dir:[-0.18,0.1,-1],order:[k+'_'],parts:{[k+'_']:[title(k),'Model ('+title(k)+') from patch14.']}};
 const s=k.replace(/_/g,' ');
 for(const [re,b] of RULES){if(re.test(s)){map[k]=b;break}}
 if(!map[k])unmapped.push(k);
}
fs.writeFileSync('public/organs/patch14-data.js','/* Auto-generated: patch14 models. */\nwindow.ORGAN_DATA = Object.assign(window.ORGAN_DATA || {}, '+JSON.stringify(entries,null,2)+');\n');
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let added=0;
for(const [k,b] of Object.entries(map)){P[b]=P[b]||[];if(!P[b].includes(k)){P[b].push(k);added++}}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('files:',files.length,'| entries:',Object.keys(entries).length,'| mapped:',added,'| unmapped:',unmapped.length);
if(unmapped.length)console.log('UNMAPPED:',unmapped.join(', '));
