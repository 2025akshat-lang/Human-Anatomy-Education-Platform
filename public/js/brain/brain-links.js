/* Human Atlas - BRAIN explore-inside links
   Lets you keep tapping deeper: organ -> region -> nucleus/tract -> cells, with Back to return.
   Selecting a part that has a link shows "Open inside" (the same button used by the eye atlas).
   Must load BEFORE brain-hub.js, brain-sections.js and the scene files, because they read
   AtlasDetail.part when they load. Edit the table below to add or change a link. */
(function(){
const AD=window.AtlasDetail;
if(!AD||!AD.EYX||!AD.part){console.warn('brain-links.js: AtlasDetail missing');return}
const EYX=AD.EYX;

/* node id -> [ [name pattern, target node id], ... ]  (first match wins; no match = no link) */
const L={
 /* tapping the brain on the body opens this cross-section */
 brain:[
  [/^Cortex/,'bslobes'],[/^Sulci \(cingulate/,'bsmed'],[/^Sulci|^Insula|^Central sulcus/,'bslobes'],
  [/^White matter/,'bswm'],[/^Corona radiata|^Internal capsule/,'bsproj'],
  [/^Corpus callosum/,'bscomm'],[/^Septum pellucidum \+ fornix|^Hippocampus/,'bshipp'],[/^Septum pellucidum/,'bsvent'],
  [/ventricle|^Choroid plexus|^Cerebral aqueduct/i,'bsvent'],
  [/^Thalamus/,'bsthal'],[/^Caudate|^Putamen|^Globus pallidus/,'bsbg'],
  [/^Hypothalamus/,'bshypo'],[/^Pineal/,'bsepi'],
  [/^Brainstem|^Midbrain|^Spinal cord/,'bsstem'],[/^Cerebellum/,'bscereb'],
  [/^Dura|^Interhemispheric|^Subarachnoid/,'bssinus']
 ],
 /* cortex chain: lobes -> function -> Brodmann -> layers -> neuron */
 bslobes:[[/insular/i,'bsolf'],[/./,'bsfunc']],
 bsfunc:[[/gustatory/i,'bsolf'],[/./,'bsbrod']],
 bsbrod:[[/./,'bslayers']],
 bslayers:[[/Purkinje|Cerebellar/,'bscereb'],[/Dentate|Hippocampal/,'bshipp'],[/white matter/i,'bswm'],[/./,'bscell']],
 bsmed:[[/Callosal/,'bscomm'],[/Longitudinal/,'bssinus'],[/Calcarine/,'bsfunc'],[/Hippocampal|Rhinal|Collateral/,'bshipp'],
  [/Posterior perforated/,'bsstem'],[/Marginal|Subparietal|Parieto|notch/,'bslobes']],
 /* deep grey matter */
 bsthal:[[/Ventral posterolateral|Ventral posteromedial/,'bsasc'],[/Lateral geniculate/,'bswm'],[/Medial geniculate/,'bsasc'],
  [/Ventral anterior|Ventral lateral/,'bsbg'],[/Anterior thalamic|Mediodorsal|Reuniens/,'bshipp'],
  [/Centromedian|Parafascicular|Central lateral|Reticular|Paraventricular/,'bsmod'],[/Pulvinar|Lateral posterior/,'bsfunc'],
  [/medullary lamina/,'bsproj']],
 bshypo:[[/Suprachiasmatic/,'bsepi'],[/Optic chiasm/,'bswm'],[/Mammillary body|fimbria/,'bshipp'],
  [/Tuberomammillary|Lateral hypothalamic/,'bsmod'],[/Third ventricle/,'bsvent']],
 bsbg:[[/Subthalamic|Substantia nigra|Nigrostriatal/,'bsstem'],[/Internal capsule/,'bsproj'],[/thalamus|pallidus/i,'bsthal'],
  [/Hyperdirect/,'bsfunc'],[/Accumbens/,'bshipp'],[/Caudate|Putamen/,'bsproj']],
 bshipp:[[/Mammillary body/,'bshypo'],[/thalam/i,'bsthal'],[/Fornix|Cingulum|Stria terminalis/,'bscomm'],[/Corpus callosum/,'bscomm'],
  [/Entorhinal|Perforant|Dentate|Hippocampal/,'bslayers'],[/amygdal/i,'bsolf']],
 bsepi:[[/Pinealocytes/,'bscell'],[/Pineal stalk|Subcommissural|Cerebral aqueduct/,'bsvent'],[/retroflexus|interpeduncular/,'bsstem']],
 /* white matter and pathways */
 bscomm:[[/Habenular commissure|Posterior commissure/,'bsepi'],[/Anterior commissure/,'bsolf'],[/fornix/,'bshipp'],
  [/Uncinate|Cingulum/,'bshipp'],[/Arcuate|Superior longitudinal/,'bsfunc'],[/Claustrum/,'bsbg'],[/Forceps|Inferior/,'bswm'],[/corpus callosum/i,'bsmed']],
 bsproj:[[/Thalamus/,'bsthal'],[/Corticospinal|Corticobulbar|Crus cerebri|decussation/,'bsstem'],[/Corticopontine/,'bscereb'],
  [/Optic radiation/,'bswm'],[/Auditory radiation/,'bsasc'],[/thalamic radiation|Corticothalamic/,'bsthal'],[/internal capsule/,'bsbg']],
 bsasc:[[/Ventral posterolateral/,'bsthal'],[/Thalamocortical/,'bsfunc'],[/Dorsal spinocerebellar/,'bscereb'],[/Solitary/,'bsolf'],
  [/./,'bsstem']],
 bswm:[[/Meyer|Geniculocalcarine|Baum/,'bsfunc'],[/Temporal stem|amygdalofugal/,'bshipp'],[/Medial forebrain|Optic chiasm/,'bshypo'],
  [/Sagittal stratum/,'bsproj'],[/Tapetal/,'bscomm'],[/Periventricular/,'bsvent'],[/Deep|Juxtacortical/,'bslobes']],
 /* brainstem and cerebellum */
 bsstem:[[/Substantia nigra/,'bsbg'],[/Red nucleus|Pontine nuclei|Inferior olivary/,'bscereb'],[/tegmentum/i,'bsmod'],
  [/Periaqueductal|Locus coeruleus/,'bsmod'],[/Superior colliculus/,'bsfunc'],[/Inferior colliculus|Cochlear|Superior olivary|Spinal trigeminal|Principal sensory|Vestibular/,'bsasc'],
  [/Oculomotor|Trochlear|Abducens/,'orbnerves'],[/solitary/i,'bsolf'],[/Pyramids/,'bsproj'],[/Area postrema/,'bsvent']],
 bscereb:[[/Superior cerebellar peduncle/,'bsstem'],[/Middle cerebellar peduncle/,'bsproj'],[/Inferior cerebellar peduncle/,'bsasc'],
  [/Flocculonodular|Flocculus|Nodule/,'bsstem'],[/Dentate|Emboliform|Globose|Fastigial/,'bsstem'],
  [/vermis|lobe|hemisphere|tonsil|fissure/i,'bslayers']],
 bsmod:[[/Tuberomammillary|Histamine|Medial forebrain/,'bshypo'],[/Dopamine projections/,'bsbg'],
  [/nucleus|group|Ventral tegmental|Locus|Parabrachial|Periaqueductal/i,'bsstem']],
  bsolf:[[/Olfactory bulb|Mitral|Granule cells/,'bslayers'],[/Piriform|Orbitofrontal/,'bshipp'],[/Amygdalohypothalamic/,'bshypo'],[/Gustatory|Rostral insula|operculum/,'bsfunc'],
  [/Solitary/,'bsstem'],[/Stria medullaris/,'bsepi'],[/Anterior perforated/,'bsbg']],
 /* vessels, CSF and development */
 bscow:[[/Lenticulostriate/,'bsbg'],[/Anterior choroidal/,'bsproj'],[/Thalamoperforating/,'bsthal'],
  [/Anterior cerebral|Anterior communicating|Pericallosal|A1/,'bsmed'],[/Middle cerebral|M1|M2/,'bslobes'],[/Posterior cerebral|P1|P2/,'bsfunc'],
  [/cerebellar artery/,'bscereb'],[/Basilar|Vertebral/,'bsstem'],[/Internal carotid/,'bssinus']],
 bsveins:[[/Internal cerebral/,'bsthal'],[/Thalamostriate/,'bsbg'],[/Choroidal/,'bsvent'],[/sinus|Galen|Great cerebral|Basal vein/,'bssinus']],
 bssinus:[[/Vein of Galen|sinus|Basilar venous/,'bsveins'],[/Arachnoid granulations/,'bsvent'],[/Diaphragma sellae/,'bshypo']],
 bsvent:[[/Third ventricle lateral wall|Infundibular/,'bshypo'],[/Fourth ventricle|Aqueductal|Central canal|aperture|Area postrema/,'bsstem'],
  [/Choroid plexus/,'bsveins'],[/Cisterna|Arachnoid|Subarachnoid/,'bssinus'],[/Temporal horn/,'bshipp'],[/Frontal horn|Body of lateral/,'bsbg'],
  [/Atrium|Occipital horn/,'bswm']],
 bsdev:[[/Optic cup/,'retina'],[/Telencephalon|Prosencephalon/,'bslobes'],[/Diencephalon/,'bsthal'],[/Metencephalon|rhombic lip/,'bscereb'],
  [/Mesencephalon|Rhombencephalon|Myelencephalon/,'bsstem'],[/Neural tube/,'bsvent'],[/ventricular zone/,'bslayers'],[/ganglionic eminence/,'bsbg']]
};

/* 1) give every part a link when the scene did not set one */
const orig=AD.part;
AD.part=function(n,i,chip,v){
 if(v===undefined||v===0||v===''||v===null){
  const st=EYX.st,id=st&&st.length?st[st.length-1]:'',rules=L[id];
  if(rules)for(let k=0;k<rules.length;k++){
   if(rules[k][0].test(n)){if(rules[k][1]!==id)v='E:'+rules[k][1];break}
  }
 }
 return orig.call(this,n,i,chip,v);
};

/* 2) the scenes are reached by exploring, so keep them out of the Library list */
const SCENES=/^bs(lobes|brod|layers|thal|hypo|bg|hipp|comm|proj|asc|cereb|stem|sinus|vent|cow|veins|func|mod|olf|epi|wm|dev|cell|med)$/;
const libAdd=EYX.libAdd;
if(typeof libAdd==='function')EYX.libAdd=function(title,id,col,blurb){if(SCENES.test(id))return;return libAdd.call(this,title,id,col,blurb)};

/* 3) one clear way in: the brain cross-section (use the Plane button: axial, coronal, sagittal) */
if(typeof EYX.libAdd==='function')EYX.libAdd('Brain: explore inside','brain',0xc87872,'Cross-sections. Tap a part, then Open inside, to go deeper. Plane button: Sagittal shows hypothalamus, thalamus, brainstem.');

/* 4) quick-jump buttons under the brain cross-section, so small structures can be reached with one tap */
const JUMPS=[['Cortex','bslobes'],['Thalamus','bsthal'],['Hypothalamus','bshypo'],['Basal ganglia','bsbg'],['Hippocampus','bshipp'],
 ['Brainstem','bsstem'],['Cerebellum','bscereb'],['Ventricles','bsvent'],['Vessels','bscow']];
window.addEventListener('load',function(){
 const n=EYX.N&&EYX.N.brain;
 if(!n||typeof n[1]!=='function')return;
 const build=n[1];
 n[1]=function(c){
  const r=build.apply(this,arguments);
  if(r&&typeof r==='object'){
   JUMPS.forEach(function(j){EYX.btn['bj_'+j[1]]=function(){EYX.go(j[1])}});
   r.ex=(r.ex||'')+JUMPS.map(function(j){return '<button id="bj_'+j[1]+'">'+j[0]+' \u25B8</button>'}).join('');
  }
  return r;
 };
});

window.BrainLinks={table:L,version:1};
})();
