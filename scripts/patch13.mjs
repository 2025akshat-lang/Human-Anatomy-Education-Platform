import fs from 'fs';
const MAP={
'Afferent_arteriole':'Kidney','Efferent_arteriole':'Kidney','Afferent_efferent_arterioles':'Kidney','Renal_artery':'Kidney','Kidney_vessels':'Kidney','Renal_plexus_along_the_renal_artery':'Kidney',
'Hepatic_artery':'Liver','Hepatic_veins':'Liver','Central_vein':'Liver','Hilum_vessels':'Liver','Splenic_superior_mesenteric_veins_portal_vein':'Liver',
'Splenic_artery_central_arterioles':'Spleen','Splenic_vein':'Spleen','Lymph_vessel_body':'Spleen','Lymphatic_drainage_and_axillary_nodes':'Spleen',
'Central_adrenal_vein':'Thyroid','Thyroid_arteries':'Thyroid',
'Pampiniform_plexus_testicular_artery':'Testis','Tunica_albuginea_dorsal_vessels_and_nerves':'Testis','Dorsal_arteries':'Testis','Central_helicine_arteries':'Testis','Superficial_dorsal_circumflex_veins':'Testis',
'Uterine_and_ovarian_vessels_with_ureter_relation':'Uterus',
'Transverse_foramen_vertebral_artery':'Skeleton','Haversian_canal_vessel_nerve':'Skeleton','Nutrient_artery':'Skeleton','Apical_foramen_neurovascular_bundle':'Skeleton','Pulp_vessels_nerves':'Skeleton','Endoligament_and_vessels':'Skeleton',
'Popliteal_neurovascular_bundle':'REGION','Auriculotemporal_nerve_vessels':'REGION','Inferior_epigastric_artery':'REGION','Blood_vessels_plexuses':'GENERIC','Arterial_and_venous_supply':'GENERIC','Venous_valve':'REGION',
'Pulmonary_arteries':'Lung','Pulmonary_trunk_and_arteries':'Lung',
'Blood_capillaries_in_villi':'Stomach','Lingual_artery':'Stomach'
};
const RULES=[
[/bipolar|retina|cornea|iris|lens|chamber|ocular|optic/i,'Eye'],
[/sinus|artery|arteries|vein|veins|venous|vessel|carotid|jugular|plexus/i,'REGION'],
[/spinous|sacral|mandible|spheno|stylomandibular|oblique_line|bone|facet|process/i,'Skeleton'],
[/cell|molecule|receptor|channel|protein|e2|oestradiol/i,'GENERIC'],
[/uter|pelvic|ovary|vagina/i,'Uterus'],
[/stomach|oesoph|gastric|sphincter_of_oddi|duoden/i,'Stomach'],
[/rectus|muscle|sheath/i,'Muscle'],
[/pretectal|nucleus|tract|area/i,'Cerebrum']
];
const DIR='public/models/patch13';
const files=fs.readdirSync(DIR).filter(f=>f.toLowerCase().endsWith('.glb'));
const title=k=>k.replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase());
const entries={};const map={...MAP};
for(const f of files){const k=f.replace(/\.glb$/i,'');
 entries[k]={title:title(k),model:'../models/patch13/'+f,flip:false,dir:[-0.18,0.1,-1],order:[k+'_'],parts:{[k+'_']:[title(k),'Model ('+title(k)+') from patch13.']}};
 if(!map[k]){for(const [re,b] of RULES){if(re.test(k.replace(/_/g,' '))){map[k]=b;break}}}
}
fs.writeFileSync('public/organs/patch13-data.js','/* Auto-generated: patch13 models. */\nwindow.ORGAN_DATA = Object.assign(window.ORGAN_DATA || {}, '+JSON.stringify(entries,null,2)+');\n');
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let added=0,unmapped=[];
for(const [k,b] of Object.entries(map)){if(!b){unmapped.push(k);continue}P[b]=P[b]||[];if(!P[b].includes(k)){P[b].push(k);added++}}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('files:',files.length,'| entries:',Object.keys(entries).length,'| parent links:',added,'| unmapped:',unmapped.length);
if(unmapped.length)console.log(unmapped.join(', '));
