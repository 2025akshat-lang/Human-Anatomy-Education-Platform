import fs from 'fs';
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
const have=new Set(Object.values(P).flat());
const s2=fs.readFileSync('public/organs/patch10b-data.js','utf8');
const i=s2.indexOf('{}, ')+4, j=s2.lastIndexOf(');');
const NEW=Object.keys(JSON.parse(s2.slice(i,j))).filter(k=>!have.has(k));
const R=[
 [/amacz|amacrine|retina|cornea|iris|ciliary|sclera|macula|fovea|optic|ocular|vitreous|aqueous|schlemm|bowman|descemet|choroid|uvea|eyelid|lacrimal|conjunctiva/i,'Eye'],
 [/cochlea|tympanic|malleus|incus|stapes|semicircular|auditory|pinna|ossicle/i,'Ear'],
 [/alveol|bronch|pleura|trachea|airway|pharynx|larynx|nasal/i,'Lung'],
 [/nephron|glomerul|mesangial|loop of henle|convoluted tubule|collecting duct|juxtaglomerular|ureter|bladder|urethra|detrusor|podocyte/i,'Kidney'],
 [/hepat|kupffer|sinusoid|bile|gallbladder/i,'Liver'],
 [/gastric|duoden|jejun|ileum|colon|rectum|caecum|villus|villi|rugae|anal canal/i,'Stomach'],
 [/pancrea|islet/i,'Pancreas'],
 [/spleen|thymus|lymph node|tonsil/i,'Spleen'],
 [/thyroid|parathyroid|adrenal|suprarenal|pituitary|pineal/i,'Thyroid'],
 [/uterus|endometri|ovary|ovarian|cervix|vagina|placenta|umbilical|uterine|fallopian|myometrium|perimetrium|follicle/i,'Uterus'],
 [/testis|seminiferous|prostate|epididym|penis|scrotum|spermat|leydig|vas deferens/i,'Testis'],
 [/epidermis|dermis|hair follicle|sweat gland|sebaceous|nail|skin/i,'Skin'],
 [/cerebell|arbor vitae|vermis/i,'Cerebellum'],
 [/midbrain|pons|medulla|brainstem|cranial nerve|reticular|tegmental|colliculus|peduncle|olivary|AICA|PICA|decussation|lemniscus|basis pontis/i,'Brainstem'],
 [/spinal cord|spinal nerve|dorsal root|ventral root|cauda equina|spinothalamic|dorsal column|central canal/i,'Spinal cord'],
 [/heart|cardiac|atrial|ventric|apex_of|base_of|bulbus|septation|ostium|sinus venosus|trabecul|moderator|annulus|infundibulum|valve|leaflet|cusp|chordae|papillary|myocard|pericard|coronary/i,'Heart'],
 [/osteon|osteocyte|osteoblast|osteoclast|haversian|periosteum|trabecul|cancellous|bone|acetabul|femur|tibia|fibula|humerus|radius|ulna|vertebra|sacrum|mandible|maxilla|skull|calvaria|cartilage|dental|tooth|teeth|enamel|canal|foramen|process|tubercle|fossa|notch|crest|condyle|facet|suture/i,'Skeleton'],
 [/sarcomere|myosin|actin|muscle|myofibril|diaphragm|tendon|ligament|fascia|band|filament|costamere|desmosome/i,'Muscle'],
 [/artery|arteries|vein|veins|plexus|carotid|aorta|vasc|lymph|jugular|subclavian|iliac|femoral/i,'REGION'],
 [/channel|receptor|vesicle|subunit|kinase|atpase|transporter|enzyme|protein|mrna|dna|drug|binding|gaba|glutamate|acetylcholine|ache|retinol|vitamin/i,'GENERIC'],
 [/nucleus|field|CA1|CA2|CA3|dentate|subiculum|amygdal|septal|habenula|pretectal|tegment|cortex|cortical|gyrus|sulcus|tract|commissure|radiation|capsule|striat|pallid|putamen|caudate|thalam|hypothalam|hippocamp|fornix|fasciculus|claustrum|accumbens|prefrontal|parietal|frontal|occipital|temporal|insula|mening|cistern|ventricle|neuropil|column|homunculus|network/i,'Cerebrum']
];
let added=0;const left=[];
for(const k of NEW){
 const s=k.replace(/_/g,' ');let p=null;
 for(const [re,x] of R)if(re.test(s)){p=x;break}
 if(!p){left.push(k);continue}
 P[p]=P[p]||[];
 if(!P[p].includes(k)){P[p].push(k);added++}
}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('new keys:',NEW.length,'| added to parents:',added,'| left out:',left.length);
console.log(Object.entries(P).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>k+' '+v.length).join(' | '));
