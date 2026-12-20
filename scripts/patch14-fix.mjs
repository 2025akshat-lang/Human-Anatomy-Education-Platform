import fs from 'fs';
const MAP={
'Basement_membrane_myoid_cells':'Testis','Capsule':'REGION','Capsule_fat':'Kidney',
'Clitoris_and_vestibular_erectile_tissue':'Uterus','Collecting_duct_4_Na_variable_water':'Kidney',
'Cystic_duct_spiral_valve_of_Heister':'Liver','Epiglottis':'Lung','Fibrous_capsule':'REGION',
'Hard_soft_palate_uvula':'Skeleton','Joint_capsule':'Skeleton','Lipid_bilayer':'GENERIC',
'Lipid_bilayer_axon_membrane':'Cerebrum','Nasal_cavity':'Lung','Nucleus_head':'GENERIC',
'Paranasal_sinuses':'Skeleton','Salivary_glands_3_pairs':'Stomach',
'Synovial_membrane_and_cavity':'Skeleton','Tongue_context':'Stomach','Tongue_muscular_body':'Stomach'
};
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let added=0;
for(const [k,b] of Object.entries(MAP)){P[b]=P[b]||[];if(!P[b].includes(k)){P[b].push(k);added++}}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('manual links added:',added);
