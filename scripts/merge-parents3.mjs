import fs from 'fs';
const M={
A4_and_A5_Segments_of_ACA:'Cerebrum',Ansa_Lenticularis:'Cerebrum',Cavum_Septi_Pellucidi:'Cerebrum',Cavum_Veli_Interpositi:'Cerebrum',Cavum_Vergae:'Cerebrum',Corpus_Callosum_Primordium:'Cerebrum',Dorsal_Visual_Stream:'Cerebrum',Ependymal_Cilia:'Cerebrum',Ependymal_Lining:'Cerebrum',External_Pyramidal_Layer:'Cerebrum',Geschwind_Territory:'Cerebrum',Internal_Pyramidal_Layer:'Cerebrum',Lateral_Mediodorsal_Division:'Cerebrum',Multiform_Layer:'Cerebrum',Olfactory_Bulb:'Cerebrum',Olfactory_Bulb_External_Plexiform_Layer:'Cerebrum',Olfactory_Bulb_Internal_Plexiform_Layer:'Cerebrum',Olfactory_Striae:'Cerebrum',Papez_Circuit_Components:'Cerebrum',Perifornical_Area:'Cerebrum',Preplate:'Cerebrum',Retrochiasmatic_Area:'Cerebrum',Striosomes:'Cerebrum',Subependymal_Zone:'Cerebrum',Subplate_Remnant:'Cerebrum',Substantia_Innominata:'Cerebrum',Tanycyte:'Cerebrum',Tapetum:'Cerebrum',Transverse_Cerebral_Fissure:'Cerebrum',Ventral_Visual_Stream:'Cerebrum',
Alar_Plate:'Brainstem',Aqueductal_Outlet:'Brainstem',Basal_Plate:'Brainstem',Botzinger_Complex:'Brainstem',Caudal_Ganglionic_Eminence:'Brainstem',Dorsal_Respiratory_Group:'Brainstem',Ganglionic_Eminence:'Brainstem',Geniculate_Ganglion:'Brainstem',Inferior_Glossopharyngeal_Ganglion:'Brainstem',Inferior_Vagal_Ganglion:'Brainstem',Lateral_Ganglionic_Eminence:'Brainstem',Lateral_Superior_Olive:'Brainstem',Medial_Superior_Olive:'Brainstem',Nervus_Intermedius:'Brainstem',Obex:'Brainstem',Pontine_Longitudinal_Fascicles:'Brainstem',Pontine_Raphe:'Brainstem',Pre_Botzinger_Complex:'Brainstem',Superior_Glossopharyngeal_Ganglion:'Brainstem',Superior_Vagal_Ganglion:'Brainstem',Trapezoid_Body:'Brainstem',Ventral_Respiratory_Group:'Brainstem',
External_Granular_Layer:'Cerebellum',External_Sagittal_Stratum:'Cerebellum',Internal_Granular_Layer:'Cerebellum',Internal_Sagittal_Stratum:'Cerebellum',Intermediate_Zone:'Cerebellum',
Cardiogenic_Cords:'Heart',Cardiogenic_Mesoderm:'Heart',Crista_Terminalis:'Heart',Ductus_Venosus:'Heart',Fetal_Circulation:'Heart',Intercalated_Discs:'Heart',Koch_Triangle:'Heart',Left_Auricle:'Heart',Opening_of_IVC:'Heart',Opening_of_SVC:'Heart',Postnatal_Circulation_Transition:'Heart',RV_Inlet_Portion:'Heart',RV_Outlet_Portion:'Heart',Right_Auricle:'Heart',Right_and_Left_Borders:'Heart',
Compartment_Anatomy:'Muscle',Cross_Bridge_Arrangement:'Muscle',H_Zones_and_M_Lines:'Muscle',Hip_Adductors:'Muscle',Iliopsoas:'Muscle',Interossei_of_Hand:'Muscle',Lumbricals_of_Hand:'Muscle',Motor_End_Plate_Distribution:'Muscle',Piriformis:'Muscle',Quadriceps_Femoris:'Muscle',Rotator_Cuff_Functional_Unit:'Muscle',Sarcolemma:'Muscle',Sarcoplasm:'Muscle',Sarcoplasmic_Reticulum:'Muscle',T_Tubules:'Muscle',Titin:'Muscle',Troponin_Complex:'Muscle',Z_Discs:'Muscle',
Carpal_Tunnel_Contents:'Skeleton',Epiphyseal_Plate:'Skeleton',Ilium:'Skeleton',Ischium:'Skeleton',Joint_Stability_and_ROM:'Skeleton',Metatarsals:'Skeleton',Phalanges_of_Foot:'Skeleton',Pubis:'Skeleton',
Celiac_Trunk_Branches:'REGION',Cubital_Tunnel_Contents:'REGION',Inferolateral_Trunk:'REGION',
Pterion:'Skull',Major_Salivary_Glands:'Stomach',Oesophageal_Constrictions:'Stomach',Oesophagus:'Stomach',Pylorus:'Stomach',
Portal_Systemic_Anastomoses:'Liver',Cheeks:'Skin',Lips:'Skin',Scalp_Layers:'Skin',
Spiral_Ganglion:'Ear',Vestibular_Ganglion:'Ear',Superior_Border:'Lung',Inferior_Border:'Lung',
Dermatomal_Sensory_Testing:'GENERIC',Endothelium:'GENERIC',Gap_Junctions:'GENERIC',Matrix_Compartment:'GENERIC',Mesothelium:'GENERIC',Mitochondria:'GENERIC',Neural_Groove:'GENERIC',Neural_Plate:'GENERIC',Presynaptic_Terminal:'GENERIC',Subendothelial_Layer:'GENERIC',Surgical_Planes:'GENERIC',Visceral_Layer:'GENERIC'
};
const PF='public/js/organs/glb-parents.js';
const src=fs.readFileSync(PF,'utf8');
const P=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let added=0;
for(const [k,b] of Object.entries(M)){P[b]=P[b]||[];if(!P[b].includes(k)){P[b].push(k);added++}}
fs.writeFileSync(PF,'/* parent structure -> GLB child models */\nwindow.GLB_PARENTS = '+JSON.stringify(P,null,2)+';\n');
const c={};for(const v of Object.values(P))for(const k of v)c[k]=1;
console.log('added',added,'| unique keys now',Object.keys(c).length);
