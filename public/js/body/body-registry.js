/* Human Atlas - BODY registry: the structures outside the brain and heart modules.
   Scene files call BodyReg.add([...]) for every structure they really build, and register their
   scene node in AtlasDetail.EYX.N. Rows in MAPPED point at an existing brain or heart scene node
   instead of new geometry, so nothing is modelled twice. Educational schematics, validation pending. */
(function(){
if(window.BodyReg)return;
const rows=[],byName=new Map();
const DOMAINS={gen:'General anatomy & joints',ske:'Skeletal system',mus:'Muscular system',hn:'Head, neck, teeth & oral cavity',
 cns:'Central & peripheral nervous system',cv:'Cardiovascular & lymphatic',res:'Respiratory system',dig:'Digestive system',
 uri:'Urinary system',end:'Endocrine system',rep:'Reproductive system',skin:'Skin, special senses & breast',
 emb:'Embryology, histology & cellular anatomy',surf:'Surface, cross-sectional & radiological anatomy',clin:'Clinical & applied anatomy'};
const add=list=>{
 if(!Array.isArray(list))return;
 list.forEach(r=>{
  if(!r||typeof r.name!=='string'||typeof r.node!=='string')return;
  const row={name:r.name,domain:r.domain||'',node:r.node,status:r.status||'m'};
  if(!byName.has(row.name)){byName.set(row.name,row);rows.push(row)}
 });
};
/* structures already modelled in the brain and heart modules: name -> existing scene node */
const MAPPED=[
 ['Hippocampus','bshipp'],['Insula','bslobes'],['Pineal gland','bsepi'],['Pericardium','hv02'],
 ['Mitral valve','hv07'],['Tricuspid valve','hv07'],['Aortic valve','hv07'],['Pulmonary valve','hv07'],
 ['Sinoatrial node','hv13'],['Atrioventricular node','hv13'],['Purkinje fibres','hv13'],['Bundle of His','hv13'],
 ['Aortic arch','hv09'],['Descending aorta','hv09'],['Ascending aorta','hv09'],['Coronary arteries','hv11'],
 ['Coronary sinus','hv12'],['Dural venous sinuses','bssinus'],['Dura mater','bssinus'],['Arachnoid mater','bssinus'],
 ['Pia mater','bssinus'],['Falx cerebri','bssinus'],['Tentorium cerebelli','bssinus'],['Choroid plexus','bsvent'],
 ['Lateral ventricle','bsvent'],['Third ventricle','bsvent'],['Fourth ventricle','bsvent'],['Cerebrospinal fluid','bsvent'],
 ['Thalamus','bsthal'],['Hypothalamus','bshypo'],['Amygdala','bshipp'],['Corpus callosum','bscomm'],
 ['Midbrain','bsstem'],['Pons','bsstem'],['Medulla oblongata','bsstem'],['Cerebellum','bscereb'],
 ['Circle of Willis','bscow'],['Internal capsule','bsproj'],['Corticospinal tract','bsproj'],
 ['Olfactory bulb','bsolf'],['Optic chiasm','bsolf'],['Trigeminal nerve','bsstem'],['Vagus nerve','bsstem'],
 ['Facial nerve','bsstem'],['Optic nerve','bsolf'],['Glossopharyngeal nerve','bsstem'],['Hypoglossal nerve','bsstem'],
 ['Accessory nerve','bsstem'],['Oculomotor nerve','bsstem'],['Trochlear nerve','bsstem'],['Abducens nerve','bsstem'],
 ['Vestibulocochlear nerve','bsstem'],['Cardiac plexus','hv14'],['Sympathetic trunk','bssinus'],
 ['Phrenic nerve','hv02'],['Vagus nerve cardiac branches','hv14'],['Bronchial arteries','bscow'],
 ['Pulmonary trunk','hv10'],['Pulmonary arteries','hv10'],['Pulmonary veins','hv10'],['Azygos vein','bsveins'],
 ['Internal jugular vein','bsveins'],['Superior sagittal sinus','bssinus'],['Transverse sinus','bssinus'],
 ['Sigmoid sinus','bssinus'],['Cavernous sinus','bssinus'],['Straight sinus','bssinus'],
 ['Superior colliculus','bsstem'],['Inferior colliculus','bsstem'],['Substantia nigra','bsstem'],
 ['Red nucleus','bsstem'],['Basal ganglia','bsbg'],['Striatum','bsbg'],['Globus pallidus','bsbg'],
 ['Subthalamic nucleus','bsbg'],['Substantia innominata','bsbg'],['Fornix','bshipp'],['Cingulum','bscomm'],
 ['Mammillary body','bshypo'],['Pituitary gland','bshypo'],['Optic tract','bsolf'],['Piriform cortex','bsolf'],
 ['Gustatory cortex','bsolf'],['Primary motor cortex','bsfunc'],['Broca area','bsfunc'],['Wernicke area','bsfunc'],
 ['Primary visual cortex','bsfunc'],['Primary auditory cortex','bsfunc'],['Prefrontal cortex','bsfunc'],
 ['Precentral gyrus','bslobes'],['Postcentral gyrus','bslobes'],['Caudate nucleus','bsbg'],['Putamen','bsbg'],
 ['Epithalamus','bsepi'],['Limbic system','bshipp'],['Dural folds','bssinus'],['Reticular formation','bsmod'],
 ['Pyramidal decussation','bsproj'],['Oligodendrocyte','bscell'],['Microglia','bscell'],['Ependymal cell','bscell'],
 ['Myelin sheath','bscell'],['Astrocyte','bscell'],['Interatrial septum','hv03'],['Chordae tendineae','hv07'],['Papillary muscles','hv07'],
 ['AV bundle','hv13'],['Bundle branches','hv13'],['Thoracic aorta','hv09'],['Brachiocephalic trunk','hv09'],
 ['Azygos system','bsveins'],['Common carotid arteries','hv09'],['Vertebral arteries','bscow']
].map(p=>({name:p[0],domain:'',node:p[1],status:'mapped'}));
MAPPED.forEach(r=>add([r]));
const counts=()=>{
 const out={total:rows.length,modelled:0,mapped:0,byDomain:{}};
 rows.forEach(r=>{
  if(r.status==='mapped')out.mapped++;else out.modelled++;
  const d=r.domain||'(mapped to brain or heart)';
  out.byDomain[d]=out.byDomain[d]||{m:0,mapped:0};
  if(r.status==='mapped')out.byDomain[d].mapped++;else out.byDomain[d].m++;
 });
 return out;
};
window.BodyReg={add,all:()=>rows,get:n=>byName.get(n),counts,domains:DOMAINS,mapped:MAPPED};
})();
