import fs from 'fs';
const MAP={
'Bile_Stored_Gallbladder':'Liver','Common_Bile_Duct':'Liver','Cystic_Duct_Spiral_Valve':'Liver','Gallstones':'Liver','Central_Vein_Hepatic':'Liver',
'Accessory_Duct_Santorini':'Stomach','Acini_Exocrine_Pancreas':'Stomach','Ampulla_and_Sphincter_of_Oddi':'Stomach','Pyloric_Sphincter':'Stomach',
'Afferent_and_Efferent_Arterioles':'Kidney','Bowman_Space_Filtrate':'Kidney','Cortical_Nephron':'Kidney','Distal_Convoluted_Tubule':'Kidney','Glomerular_Basement_Membrane':'Kidney','Glomerulus':'Kidney','Juxtamedullary_Nephron':'Kidney','Renal_Vein':'Kidney','Trigone_and_Urethral_Sphincters':'Kidney',
'Acromion_and_Coracoacromial_Arch':'Skeleton','Alveolar_Bone_and_Lamina_Dura':'Skeleton','Alveolar_Process_and_Septa':'Skeleton','Angle_and_Masseteric_Tuberosity':'Skeleton','Apical_Foramen_Neurovascular':'Skeleton','Articular_Cartilage_and_Tidemark':'Skeleton','Articular_Disc_TMJ':'Skeleton','Articular_Processes_Facets':'Skeleton','Bilaminar_Zone_Retrodiscal':'Skeleton','Bone_Remodelling_Surfaces':'Skeleton','Cementum_and_Dentine':'Skeleton','Circumvallate_Papillae':'Skeleton','Compact_Bone_and_Periosteum':'Skeleton','Condylar_and_Coronoid_Processes':'Skeleton','Costal_Facets_and_Pedicles':'Skeleton','Distal_Femur_Condyles':'Skeleton','Endosteum_and_Yellow_Marrow':'Skeleton','Enthesis_Ligament_to_Bone':'Skeleton','Fibrous_Capsule_and_Synovial_Cavity':'Skeleton','Genioglossus_and_Lingual_Frenulum':'Skeleton','Gingiva_Alveolar_and_CEJ_Sulcus':'Skeleton','Glenoid_and_Labrum':'Skeleton','Hard_and_Soft_Palate_with_Uvula':'Skeleton','Humeral_Head_and_Tubercles':'Skeleton','Inferior_and_Superior_TMJ_Compartments':'Skeleton','Intervertebral_Disc_and_Pubic_Symphysis':'Skeleton','Lateral_Temporomandibular_Ligament':'Skeleton','Mandibular_Foramen_and_Lingula':'Skeleton','Medial_and_Lateral_Menisci':'Skeleton','Mental_Foramen_and_Protuberance':'Skeleton','Mylohyoid_Line_Ramus_and_Pterygoid_Fovea':'Skeleton','Outer_Compact_Table_and_Diploe':'Skeleton','Pulp_Chamber_and_Root_Canal':'Skeleton',
'Infraspinatus_and_Subscapularis':'Muscle','Supraspinatus_and_Subacromial_Bursa':'Muscle','Long_Head_of_Biceps_Tendon':'Muscle',
'csv_4d_bone_1':'GENERIC','csv_4d_dental_1':'GENERIC','csv_4d_gi_1':'GENERIC','csv_4d_head_1':'GENERIC','csv_4d_ms_1':'GENERIC','csv_4d_renal_1':'GENERIC'
};
const DIR='public/models/patch12';
const files=fs.readdirSync(DIR).filter(f=>f.toLowerCase().endsWith('.glb'));
const title=k=>k.replace(/_/g,' ').replace(/\s+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase());
const entries={};
for(const f of files){const k=f.replace(/\.glb$/i,'');
 entries[k]={title:title(k),model:'../models/patch12/'+f,flip:false,dir:[-0.18,0.1,-1],order:[k+'_'],parts:{[k+'_']:[title(k),'Anatomical structure ('+title(k)+') from the patch12 model set.']}};}
fs.writeFileSync('public/organs/patch12-data.js','/* Auto-generated: patch12 GLB models. */\nwindow.ORGAN_DATA = Object.assign(window.ORGAN_DATA || {}, '+JSON.stringify(entries,null,2)+');\n');
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let added=0;
for(const [k,b] of Object.entries(MAP)){P[b]=P[b]||[];if(!P[b].includes(k)){P[b].push(k);added++}}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
console.log('patch12 files:',files.length,'| data entries:',Object.keys(entries).length,'| parent links added:',added);
