/* Human Atlas - BRAIN v2.2 SCENE: Brainstem: midbrain, pons, medulla nuclei (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsstem + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s15-brainstem-nuclei-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b12-tegmentum-of-midbrain","Tegmentum of midbrain","brainstem body",0xc9a4f0,"e",[0,0.9,-0.0,0.38,0.5,0.5],0.18,1,[0,1.35,-0.0]],
["b13-pontine-tegmentum","Pontine tegmentum","brainstem body",0x7adbe8,"e",[0,0,-0.05,0.45,0.55,0.7],0.18,1,[0,0.49,-0.05]],
["b14-pyramids-of-medulla","Pyramids of medulla","medulla",0xf2f2f2,"e",[0,-1.45,-0.25,0.2,0.8,0.2],0.35,1,[0,-0.76,-0.25]],
["b12-superior-colliculus","Superior colliculus","midbrain",0xe8d84a,"e",[0,1.15,0.55,0.2,0.12,0.2],0.92,1,[0,1.3,0.55]],
["b12-inferior-colliculus","Inferior colliculus","midbrain",0xe8863a,"e",[0,0.8,0.65,0.2,0.12,0.2],0.92,1,[0,0.95,0.65]],
["b12-periaqueductal-grey","Periaqueductal grey","midbrain",0x56c26a,"e",[0,0.95,0.3,0.12,0.35,0.1],0.92,1,[0,1.28,0.3]],
["b12-red-nucleus","Red nucleus","midbrain",0xe84a4a,"e",[0,0.95,-0.1,0.15,0.2,0.15],0.92,1,[0,1.16,-0.1]],
["b12-substantia-nigra-pars-compacta","Substantia nigra pars compacta","midbrain",0x555a66,"e",[0,0.9,-0.4,0.12,0.3,0.1],0.92,1,[0,1.19,-0.4]],
["b12-oculomotor-nuclear-complex","Oculomotor nuclear complex","cranial nerve nuclei",0xf2a03c,"e",[0,1.05,0.2,0.06,0.12,0.06],0.92,0,[0,1.2,0.2]],
["b12-trochlear-nucleus","Trochlear nucleus","cranial nerve nuclei",0xd9568a,"e",[0,0.8,0.3,0.05,0.08,0.05],0.92,0,[0,0.91,0.3]],
["b13-principal-sensory-nucleus-of-trigeminal-nerve","Principal sensory nucleus of trigeminal nerve","cranial nerve nuclei",0x4aa8e8,"e",[0,0.15,0.3,0.1,0.1,0.1],0.92,0,[0,0.28,0.3]],
["b13-motor-nucleus-of-trigeminal-nerve","Motor nucleus of trigeminal nerve","cranial nerve nuclei",0x2f5cd0,"e",[0,0.1,0.0,0.1,0.1,0.1],0.92,0,[0,0.23,0.0]],
["b13-locus-coeruleus","Locus coeruleus","pons",0x6a7be8,"e",[0,0.4,0.35,0.07,0.12,0.07],0.92,1,[0,0.55,0.35]],
["b13-pontine-nuclei","Pontine nuclei","pons",0x3cc4d6,"e",[0,0.0,-0.38,0.2,0.35,0.18],0.6,1,[0,0.33,-0.38]],
["b13-abducens-nucleus","Abducens nucleus","cranial nerve nuclei",0xf26a5a,"e",[0,-0.2,0.38,0.07,0.07,0.07],0.92,1,[0,-0.09,0.38]],
["b13-facial-motor-nucleus","Facial motor nucleus","cranial nerve nuclei",0xe86f9a,"e",[0,-0.45,0.1,0.1,0.12,0.1],0.92,1,[0,-0.3,0.1]],
["b13-vestibular-nuclei-complex","Vestibular nuclei complex","pons",0xc058d6,"e",[0,-0.55,0.4,0.14,0.12,0.12],0.92,1,[0,-0.4,0.4]],
["b13-cochlear-nuclei","Cochlear nuclei","pons",0x9a6fd0,"e",[0,-0.35,0.5,0.12,0.08,0.1],0.92,0,[0,-0.24,0.5]],
["b13-superior-olivary-complex","Superior olivary complex","pons",0x3cd6a0,"e",[0,-0.4,-0.1,0.08,0.08,0.08],0.92,0,[0,-0.29,-0.1]],
["b14-inferior-olivary-complex","Inferior olivary complex","medulla",0x56c26a,"e",[0,-1.15,-0.1,0.15,0.2,0.15],0.92,1,[0,-0.94,-0.1]],
["b14-nucleus-ambiguus","Nucleus ambiguus","medulla",0xf2d24a,"e",[0,-1.1,0.15,0.07,0.25,0.07],0.92,1,[0,-0.85,0.15]],
["b14-hypoglossal-nucleus","Hypoglossal nucleus","medulla",0xe8863a,"e",[0,-1.1,0.38,0.07,0.3,0.06],0.92,1,[0,-0.81,0.38]],
["b14-dorsal-motor-nucleus-of-vagus","Dorsal motor nucleus of vagus","medulla",0xe84a4a,"e",[0,-1.15,0.4,0.07,0.25,0.05],0.92,0,[0,-0.9,0.4]],
["b14-nucleus-of-solitary-tract","Nucleus of solitary tract","medulla",0x4aa8e8,"e",[0,-1.2,0.3,0.07,0.3,0.07],0.92,1,[0,-0.91,0.3]],
["b14-spinal-trigeminal-nucleus","Spinal trigeminal nucleus","medulla",0x2f5cd0,"e",[0,-1.3,0.15,0.08,0.5,0.08],0.7,0,[0,-0.85,0.15]],
["b14-area-postrema","Area postrema","medulla",0xe8506a,"e",[0,-0.95,0.55,0.07,0.07,0.07],0.92,1,[0,-0.84,0.55]],
["b14-gracile-tubercle","Gracile tubercle","medulla",0xb8c0d0,"e",[0,-1.6,0.45,0.1,0.1,0.08],0.92,0,[0,-1.47,0.45]],
["b14-medial-longitudinal-fasciculus-in-medulla","Medial longitudinal fasciculus in medulla","tracts",0xf2f2f2,"t",[[[0,1.0,0.15],[0,0.2,0.2],[0,-1.2,0.2]]],0.9,1,0,0.03],
["b15-facial-genu","Facial genu","cranial nerve nuclei",0xe86f9a,"t",[[[0,-0.45,0.1],[0,-0.25,0.4],[0,-0.45,0.5]]],0.95,0,0,0.025]
];
EYX.N.bsstem=['Brainstem: midbrain, pons, medulla nuclei',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,-0.2,0.1,{op:.06,s:[0.9,1.9,0.9]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bbsh=true;
 EYX.btn.bbshb=b=>{EYX.bbsh=!EYX.bbsh;shell.material.opacity=EYX.bbsh?.06:.01;b.textContent=EYX.bbsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bbsh)};
 return {t:'Brainstem: midbrain, pons, medulla nuclei',s:'Midline sagittal schematic, anterior left | colour = level and function | tap a nucleus',rd:6.3,rm:9,cam:[-1.45, 0.2],tg:[0, 0, 0.2],ex:'<button id="bbshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Brainstem: midbrain, pons, medulla nuclei (schematic)','bsstem',0xc9a4f0,'Midbrain, pontine and medullary nuclei, cranial nerve nuclei and olives');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b12-inferior-colliculus","b12-oculomotor-nuclear-complex","b12-periaqueductal-grey","b12-red-nucleus","b12-substantia-nigra-pars-compacta","b12-superior-colliculus","b12-tegmentum-of-midbrain","b12-trochlear-nucleus","b13-abducens-nucleus","b13-cochlear-nuclei","b13-facial-motor-nucleus","b13-motor-nucleus-of-trigeminal-nerve","b13-pontine-nuclei","b13-pontine-tegmentum","b13-principal-sensory-nucleus-of-trigeminal-nerve","b13-superior-olivary-complex","b13-vestibular-nuclei-complex","b14-area-postrema","b14-dorsal-motor-nucleus-of-vagus","b14-gracile-tubercle","b14-hypoglossal-nucleus","b14-inferior-olivary-complex","b14-medial-longitudinal-fasciculus-in-medulla","b14-nucleus-ambiguus","b14-nucleus-of-solitary-tract","b14-pyramids-of-medulla","b14-spinal-trigeminal-nucleus","b15-facial-genu"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s15-brainstem-nuclei-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsstem;if(!N||typeof N[1]!=='function')return console.warn('s15-brainstem-nuclei-3d.js: bsstem scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b15-olfactory-bulb","Olfactory bulb","CN I olfactory",0x8ad6a0,"e",[0.16,1.02,-0.86,0.11,0.07,0.09],0.95,1,[0.16,1.16,-0.86]],
["b15-olfactory-tract","Olfactory tract","CN I olfactory",0x8ad6a0,"t",[[[0.16,1.0,-0.76],[0.17,0.99,-0.6],[0.17,0.98,-0.5]]],0.95,1,[0.17,1.1,-0.62],0.028],
["b15-anterior-olfactory-nucleus","Anterior olfactory nucleus","CN I olfactory",0xa8e8b8,"e",[0.17,0.98,-0.56,0.045,0.03,0.05],0.95,0,0],
["b15-olfactory-striae","Olfactory striae","CN I olfactory",0x6fd0c0,"t",[[[0.17,0.98,-0.5],[0.1,0.99,-0.4],[0.05,1.0,-0.34]],[[0.17,0.98,-0.5],[0.26,0.97,-0.42],[0.32,0.95,-0.36]]],0.95,0,0,0.02],
["b15-optic-nerve-intracranial-segment","Optic nerve intracranial segment","CN II optic",0x7ab8e8,"t",[[[0.24,0.92,-0.9],[0.16,0.88,-0.72],[0.08,0.85,-0.6]]],0.95,1,[0.2,1.0,-0.78],0.05],
["b15-optic-tract","Optic tract","CN II optic",0x5a98d8,"t",[[[0.06,0.85,-0.58],[0.14,0.83,-0.4],[0.24,0.8,-0.2],[0.3,0.78,0.0]]],0.95,1,[0.24,0.92,-0.28],0.05],
["b15-oculomotor-nerve-rootlets","Oculomotor nerve rootlets","CN III oculomotor",0xf2a03c,"t",[[[0.1,0.7,-0.34],[0.14,0.62,-0.46],[0.18,0.55,-0.58]],[[0.06,0.68,-0.34],[0.1,0.6,-0.46],[0.13,0.53,-0.58]]],0.95,1,[0.16,0.6,-0.5],0.03],
["b15-trochlear-nerve-decussation","Trochlear nerve decussation","CN IV trochlear",0xd9568a,"t",[[[-0.1,0.92,0.6],[0.0,0.95,0.63],[0.1,0.92,0.6]]],0.95,1,[0.0,1.05,0.63],0.025],
["b15-trigeminal-motor-nucleus","Trigeminal motor nucleus","CN V trigeminal",0x4aa8e8,"e",[0.12,0.12,0.05,0.075,0.075,0.08],0.95,1,[0.12,0.27,0.05]],
["b15-principal-sensory-trigeminal-nucleus","Principal sensory trigeminal nucleus","CN V trigeminal",0x2f5cd0,"e",[0.24,0.17,0.14,0.075,0.09,0.09],0.95,0,[0.3,0.32,0.14]],
["b15-mesencephalic-trigeminal-nucleus","Mesencephalic trigeminal nucleus","CN V trigeminal",0x7ad0e8,"t",[[[0.22,0.4,0.28],[0.21,0.6,0.3],[0.2,0.8,0.28],[0.19,0.95,0.24]]],0.95,0,0,0.03],
["b15-abducens-nerve-rootlets","Abducens nerve rootlets","CN VI abducens",0xf26a5a,"t",[[[0.1,-0.22,0.34],[0.1,-0.3,0.1],[0.11,-0.38,-0.2],[0.12,-0.42,-0.4]]],0.95,0,0,0.028],
["b15-facial-nerve-rootlets","Facial nerve rootlets","CN VII facial",0xe86f9a,"t",[[[0.15,-0.46,0.08],[0.22,-0.52,-0.1],[0.28,-0.58,-0.3]],[[0.12,-0.5,0.06],[0.18,-0.57,-0.12],[0.24,-0.63,-0.3]]],0.95,1,[0.26,-0.52,-0.28],0.03],
["b15-nervus-intermedius","Nervus intermedius","CN VII facial",0xf6a8c0,"t",[[[0.14,-0.42,0.06],[0.2,-0.48,-0.12],[0.26,-0.55,-0.3]]],0.95,0,0,0.016],
["b15-geniculate-ganglion","Geniculate ganglion","CN VII facial",0xe8d84a,"e",[0.32,-0.58,-0.38,0.045,0.04,0.05],0.95,0,[0.38,-0.44,-0.38]],
["b15-inferior-salivatory-nucleus","Inferior salivatory nucleus","CN IX glossopharyngeal",0xf2d24a,"e",[0.12,-0.9,0.2,0.04,0.06,0.04],0.95,0,0],
["b15-vestibular-ganglion","Vestibular ganglion","CN VIII vestibulocochlear",0xc058d6,"e",[0.44,-0.56,-0.24,0.04,0.045,0.04],0.95,0,[0.5,-0.44,-0.24]],
["b15-spiral-ganglion","Spiral ganglion","CN VIII vestibulocochlear",0x9a6fd0,"e",[0.44,-0.66,-0.14,0.035,0.05,0.035],0.95,0,0],
["b15-cochlear-nerve-root","Cochlear nerve root","CN VIII vestibulocochlear",0xb888e8,"t",[[[0.42,-0.5,-0.2],[0.38,-0.44,0.1],[0.34,-0.38,0.42]]],0.95,0,0,0.03],
["b15-glossopharyngeal-nerve-rootlets","Glossopharyngeal nerve rootlets","CN IX glossopharyngeal",0xf2a03c,"t",[[[0.18,-1.0,0.22],[0.24,-1.02,0.0],[0.3,-1.05,-0.26]],[[0.15,-1.05,0.2],[0.21,-1.07,-0.02],[0.27,-1.1,-0.26]]],0.95,1,[0.3,-0.92,-0.24],0.028],
["b15-inferior-glossopharyngeal-ganglion","Inferior glossopharyngeal ganglion","CN IX glossopharyngeal",0xe8d84a,"e",[0.36,-1.12,-0.36,0.04,0.055,0.04],0.95,0,0],
["b15-superior-glossopharyngeal-ganglion","Superior glossopharyngeal ganglion","CN IX glossopharyngeal",0xf6e7a0,"e",[0.34,-0.98,-0.34,0.032,0.03,0.032],0.95,0,0],
["b15-vagus-nerve-rootlets","Vagus nerve rootlets","CN X vagus",0xf26a5a,"t",[[[0.17,-1.18,0.22],[0.23,-1.22,0.0],[0.29,-1.28,-0.26]],[[0.17,-1.3,0.2],[0.23,-1.34,-0.02],[0.29,-1.4,-0.26]]],0.95,1,[0.3,-1.12,-0.26],0.028],
["b15-superior-vagal-ganglion","Superior vagal ganglion","CN X vagus",0xe8d84a,"e",[0.35,-1.32,-0.36,0.035,0.035,0.035],0.95,0,0],
["b15-inferior-vagal-ganglion","Inferior vagal ganglion","CN X vagus",0xf6c85a,"e",[0.36,-1.52,-0.4,0.042,0.06,0.042],0.95,0,[0.44,-1.52,-0.4]],
["b15-accessory-nerve-cranial-root","Accessory nerve cranial root","CN XI accessory",0xd9568a,"t",[[[0.16,-1.45,0.2],[0.22,-1.5,0.0],[0.27,-1.56,-0.22]]],0.95,0,0,0.026],
["b15-accessory-nerve-spinal-root","Accessory nerve spinal root","CN XI accessory",0xb03a6a,"t",[[[0.24,-1.62,0.16],[0.28,-1.8,0.05],[0.3,-1.98,-0.05]]],0.95,0,0,0.026],
["b15-hypoglossal-nerve-rootlets","Hypoglossal nerve rootlets","CN XII hypoglossal",0x3cd6a0,"t",[[[0.1,-1.12,-0.18],[0.16,-1.16,-0.36],[0.22,-1.2,-0.52]],[[0.1,-1.22,-0.16],[0.16,-1.26,-0.34],[0.22,-1.3,-0.52]]],0.95,1,[0.24,-1.1,-0.5],0.028],
["b15-hypoglossal-canal-segment","Hypoglossal canal segment","CN XII hypoglossal",0x2aa880,"t",[[[0.24,-1.22,-0.56],[0.3,-1.28,-0.72],[0.34,-1.34,-0.86]]],0.95,0,0,0.026],
["b15-nucleus-of-solitary-tract-gustatory-part","Nucleus of solitary tract gustatory part","CN VII IX X nuclei",0x8ae86a,"e",[0.1,-1.02,0.32,0.045,0.09,0.045],0.95,0,[0.16,-0.95,0.34]],
["b15-nucleus-of-solitary-tract-cardiorespiratory-part","Nucleus of solitary tract cardiorespiratory part","CN VII IX X nuclei",0x56c26a,"e",[0.1,-1.38,0.32,0.045,0.13,0.045],0.95,0,0],
["b15-dorsal-motor-vagal-nucleus","Dorsal motor vagal nucleus","CN X vagus",0xe84a4a,"e",[0.1,-1.2,0.42,0.04,0.15,0.035],0.95,0,[0.16,-1.2,0.46]],
["b15-spinal-accessory-nucleus","Spinal accessory nucleus","CN XI accessory",0xd9568a,"t",[[[0.1,-1.6,0.3],[0.1,-1.8,0.26],[0.1,-1.98,0.2]]],0.95,0,0,0.04],
["b15-cuneate-nucleus-of-accessory-nerve","Cuneate nucleus of accessory nerve","CN XI accessory",0xb88ae8,"e",[0.16,-1.7,0.36,0.05,0.1,0.05],0.95,0,0]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b15-olfactory-bulb","b15-olfactory-tract","b15-anterior-olfactory-nucleus","b15-olfactory-striae","b15-optic-nerve-intracranial-segment","b15-optic-tract","b15-oculomotor-nerve-rootlets","b15-trochlear-nerve-decussation","b15-trigeminal-motor-nucleus","b15-principal-sensory-trigeminal-nucleus","b15-mesencephalic-trigeminal-nucleus","b15-abducens-nerve-rootlets","b15-facial-nerve-rootlets","b15-nervus-intermedius","b15-geniculate-ganglion","b15-inferior-salivatory-nucleus","b15-vestibular-ganglion","b15-spiral-ganglion","b15-cochlear-nerve-root","b15-glossopharyngeal-nerve-rootlets","b15-inferior-glossopharyngeal-ganglion","b15-superior-glossopharyngeal-ganglion","b15-vagus-nerve-rootlets","b15-superior-vagal-ganglion","b15-inferior-vagal-ganglion","b15-accessory-nerve-cranial-root","b15-accessory-nerve-spinal-root","b15-hypoglossal-nerve-rootlets","b15-hypoglossal-canal-segment","b15-nucleus-of-solitary-tract-gustatory-part","b15-nucleus-of-solitary-tract-cardiorespiratory-part","b15-dorsal-motor-vagal-nucleus","b15-spinal-accessory-nucleus","b15-cuneate-nucleus-of-accessory-nerve"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js: define failed (additions)',e)}
})();

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s15-brainstem-nuclei-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsstem;if(!N||typeof N[1]!=='function')return console.warn('s15-brainstem-nuclei-3d.js: bsstem scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b12-tectum-of-midbrain","Tectum of midbrain","midbrain",0xe8d84a,"e",[0.0,1.0,0.58,0.32,0.24,0.14],0.3,0,[0.0,1.28,0.58]],
["b12-brachium-of-superior-colliculus","Brachium of superior colliculus","midbrain",0xe8a04a,"t",[[[0.18,1.12,0.52],[0.3,1.08,0.42],[0.4,1.02,0.24]]],0.95,0,0,0.03],
["b12-brachium-of-inferior-colliculus","Brachium of inferior colliculus","midbrain",0xd9803a,"t",[[[0.18,0.8,0.62],[0.3,0.78,0.5],[0.4,0.74,0.32]]],0.95,0,0,0.03],
["b12-pretectal-nucleus","Pretectal nucleus","midbrain",0x56c26a,"e",[0.15,1.12,0.42,0.06,0.06,0.06],0.95,0,[0.24,1.22,0.42]],
["b12-olivary-pretectal-nucleus","Olivary pretectal nucleus","midbrain",0x3cd6a0,"e",[0.19,1.07,0.44,0.04,0.05,0.04],0.95,0,0],
["b12-nucleus-of-posterior-commissure","Nucleus of posterior commissure","midbrain",0x8ae86a,"e",[0.04,1.16,0.4,0.035,0.04,0.035],0.95,0,0],
["b12-edinger-westphal-nucleus","Edinger-Westphal nucleus","midbrain",0xf2d24a,"e",[0.08,1.02,0.18,0.04,0.04,0.04],0.95,0,[0.14,1.14,0.18]],
["b12-mesencephalic-nucleus-of-trigeminal-nerve","Mesencephalic nucleus of trigeminal nerve","midbrain",0x7ad0e8,"t",[[[0.26,1.0,0.26],[0.25,0.85,0.28],[0.24,0.7,0.28]]],0.95,0,0,0.028],
["b12-principal-mesencephalic-reticular-formation","Principal mesencephalic reticular formation","midbrain",0x3cc4d6,"e",[0.3,0.75,0.1,0.1,0.22,0.15],0.6,0,0],
["b12-magnocellular-red-nucleus","Magnocellular red nucleus","midbrain",0xd93a3a,"e",[0.15,0.87,-0.12,0.1,0.11,0.1],0.95,1,[0.24,0.78,-0.12]],
["b12-parvocellular-red-nucleus","Parvocellular red nucleus","midbrain",0xe86a6a,"e",[0.13,0.98,-0.08,0.09,0.1,0.09],0.95,0,0],
["b12-substantia-nigra-pars-lateralis","Substantia nigra pars lateralis","midbrain",0x6a7080,"e",[0.22,0.88,-0.42,0.06,0.14,0.06],0.95,0,0],
["b12-interpeduncular-nucleus","Interpeduncular nucleus","midbrain",0xc058d6,"e",[0.05,0.74,-0.34,0.06,0.08,0.06],0.95,0,[0.12,0.66,-0.34]],
["b12-pedunculopontine-tegmental-nucleus","Pedunculopontine tegmental nucleus","midbrain",0x9a6fd0,"e",[0.28,0.6,0.15,0.09,0.1,0.1],0.95,0,[0.38,0.62,0.15]],
["b12-cuneiform-nucleus","Cuneiform nucleus","midbrain",0x6a7be8,"e",[0.18,0.63,0.32,0.07,0.1,0.08],0.95,0,0],
["b12-dorsal-raphe-nucleus","Dorsal raphe nucleus","midbrain",0x4a5ac0,"e",[0.03,0.9,0.34,0.04,0.2,0.04],0.95,0,[0.1,1.02,0.34]],
["b12-median-raphe-nucleus","Median raphe nucleus","midbrain",0x3a4aa8,"e",[0.01,0.8,0.24,0.03,0.2,0.03],0.95,0,0],
["b12-nucleus-of-darkschewitsch","Nucleus of Darkschewitsch","midbrain",0x56c26a,"e",[0.1,1.08,0.22,0.05,0.05,0.05],0.95,0,0],
["b12-interstitial-nucleus-of-cajal","Interstitial nucleus of Cajal","midbrain",0x8ae86a,"e",[0.09,1.04,0.28,0.05,0.06,0.05],0.95,0,0],
["b12-rostral-interstitial-nucleus-of-medial-longitudi","Rostral interstitial nucleus of MLF","midbrain",0x3cd6a0,"e",[0.08,1.1,0.15,0.04,0.04,0.04],0.95,0,0],
["b12-mesencephalic-reticular-formation","Mesencephalic reticular formation","midbrain",0x2fa8c0,"e",[0.3,0.92,0.16,0.12,0.26,0.18],0.55,0,0],
["b12-decussation-of-superior-cerebellar-peduncles","Decussation of superior cerebellar peduncles","midbrain",0xf2f2f2,"t",[[[-0.16,0.66,0.26],[-0.05,0.62,0.2],[0.05,0.6,0.18],[0.16,0.62,0.14]]],0.95,1,[0.0,0.5,0.2],0.035],
["b12-ventral-tegmental-decussation","Ventral tegmental decussation","midbrain",0xdddddd,"t",[[[-0.12,0.8,-0.04],[-0.04,0.78,-0.08],[0.06,0.77,-0.1],[0.13,0.76,-0.12]]],0.95,0,0,0.025],
["b12-dorsal-tegmental-decussation","Dorsal tegmental decussation","midbrain",0xdddddd,"t",[[[-0.11,1.0,0.12],[-0.04,1.0,0.1],[0.04,1.0,0.1],[0.11,1.0,0.08]]],0.95,0,0,0.025],
["b12-pineal-recess","Pineal recess","midbrain",0xe8d84a,"e",[0.02,1.2,0.44,0.04,0.04,0.05],0.95,0,0],
["b12-cerebral-peduncle","Cerebral peduncle","midbrain",0xc9a4f0,"e",[0.18,0.72,-0.4,0.12,0.28,0.12],0.85,1,[0.3,0.5,-0.4]]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b12-tectum-of-midbrain","b12-brachium-of-superior-colliculus","b12-brachium-of-inferior-colliculus","b12-pretectal-nucleus","b12-olivary-pretectal-nucleus","b12-nucleus-of-posterior-commissure","b12-edinger-westphal-nucleus","b12-mesencephalic-nucleus-of-trigeminal-nerve","b12-principal-mesencephalic-reticular-formation","b12-magnocellular-red-nucleus","b12-parvocellular-red-nucleus","b12-substantia-nigra-pars-lateralis","b12-interpeduncular-nucleus","b12-pedunculopontine-tegmental-nucleus","b12-cuneiform-nucleus","b12-dorsal-raphe-nucleus","b12-median-raphe-nucleus","b12-nucleus-of-darkschewitsch","b12-interstitial-nucleus-of-cajal","b12-rostral-interstitial-nucleus-of-medial-longitudi","b12-mesencephalic-reticular-formation","b12-decussation-of-superior-cerebellar-peduncles","b12-ventral-tegmental-decussation","b12-dorsal-tegmental-decussation","b12-pineal-recess","b12-cerebral-peduncle"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js: define failed (additions)',e)}
})();

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s15-brainstem-nuclei-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsstem;if(!N||typeof N[1]!=='function')return console.warn('s15-brainstem-nuclei-3d.js: bsstem scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b13-basis-pontis","Basis pontis","pons",0xc9a4f0,"e",[0.0,0.05,-0.42,0.32,0.44,0.16],0.4,0,[0.34,0.3,-0.42]],
["b13-pontine-reticular-nucleus","Pontine reticular nucleus","pons",0x3cc4d6,"e",[0.25,0.0,0.15,0.12,0.4,0.18],0.5,0,0],
["b13-oral-pontine-reticular-nucleus","Oral pontine reticular nucleus","pons",0x5ad0e0,"e",[0.22,0.26,0.12,0.09,0.12,0.1],0.9,0,0],
["b13-caudal-pontine-reticular-nucleus","Caudal pontine reticular nucleus","pons",0x2fa8c0,"e",[0.22,-0.26,0.12,0.09,0.14,0.1],0.9,0,0],
["b13-parabrachial-nucleus","Parabrachial nucleus","pons",0x56c26a,"e",[0.3,0.3,0.42,0.07,0.08,0.07],0.95,0,[0.4,0.4,0.42]],
["b13-medial-parabrachial-nucleus","Medial parabrachial nucleus","pons",0x8ae86a,"e",[0.25,0.33,0.44,0.045,0.05,0.045],0.95,0,0],
["b13-lateral-parabrachial-nucleus","Lateral parabrachial nucleus","pons",0x3cd6a0,"e",[0.34,0.27,0.42,0.05,0.055,0.05],0.95,0,0],
["b13-k-lliker-fuse-nucleus","Kölliker-Fuse nucleus","pons",0x6fe0a0,"e",[0.36,0.22,0.4,0.04,0.045,0.04],0.95,0,0],
["b13-superior-salivatory-nucleus","Superior salivatory nucleus","pons",0xf2d24a,"e",[0.1,-0.16,0.2,0.035,0.06,0.035],0.95,0,0],
["b13-mesencephalic-trigeminal-tract","Mesencephalic trigeminal tract","pons",0x7ad0e8,"t",[[[0.3,0.32,0.3],[0.29,0.15,0.31],[0.28,0.0,0.32]]],0.95,0,0,0.022],
["b13-spinal-trigeminal-tract","Spinal trigeminal tract","pons",0x2f5cd0,"t",[[[0.32,0.0,0.34],[0.31,-0.25,0.34],[0.3,-0.5,0.34]]],0.95,0,0,0.025],
["b13-facial-colliculus","Facial colliculus","pons",0xe86f9a,"e",[0.06,-0.28,0.47,0.05,0.06,0.04],0.9,0,[0.14,-0.2,0.5]],
["b13-superior-vestibular-nucleus","Superior vestibular nucleus","pons",0xc058d6,"e",[0.3,-0.48,0.44,0.06,0.06,0.06],0.95,0,[0.4,-0.42,0.44]],
["b13-medial-vestibular-nucleus","Medial vestibular nucleus","pons",0xa848c0,"e",[0.27,-0.6,0.42,0.06,0.08,0.06],0.95,0,0],
["b13-lateral-vestibular-nucleus","Lateral vestibular nucleus","pons",0xd878e8,"e",[0.34,-0.54,0.38,0.06,0.07,0.06],0.95,0,0],
["b13-inferior-vestibular-nucleus","Inferior vestibular nucleus","pons",0x9a6fd0,"e",[0.3,-0.7,0.4,0.06,0.07,0.06],0.95,0,0],
["b13-dorsal-cochlear-nucleus","Dorsal cochlear nucleus","pons",0x8a6ad0,"e",[0.3,-0.4,0.53,0.07,0.05,0.06],0.95,0,[0.4,-0.34,0.53]],
["b13-ventral-cochlear-nucleus","Ventral cochlear nucleus","pons",0x6a4ab0,"e",[0.28,-0.34,0.45,0.07,0.06,0.07],0.95,0,0],
["b13-trapezoid-body","Trapezoid body","pons",0x3cd6a0,"t",[[[-0.2,-0.38,-0.12],[-0.05,-0.4,-0.11],[0.1,-0.39,-0.1],[0.22,-0.36,-0.12]]],0.95,1,[0.0,-0.28,-0.12],0.03],
["b13-medial-superior-olive","Medial superior olive","pons",0x56c26a,"e",[0.1,-0.42,-0.1,0.05,0.05,0.05],0.95,0,0],
["b13-lateral-superior-olive","Lateral superior olive","pons",0x2aa880,"e",[0.19,-0.4,-0.08,0.06,0.05,0.06],0.95,0,0],
["b13-medial-nucleus-of-trapezoid-body","Medial nucleus of trapezoid body","pons",0x8ae86a,"e",[0.15,-0.43,-0.05,0.04,0.04,0.04],0.95,0,0],
["b13-pontine-raphe","Pontine raphe","pons",0x4a5ac0,"e",[0.01,0.05,0.2,0.03,0.3,0.03],0.9,0,0],
["b13-central-tegmental-tract-in-pons","Central tegmental tract in pons","pons",0xf2d24a,"t",[[[0.15,0.36,0.2],[0.15,0.05,0.21],[0.14,-0.3,0.22]]],0.95,0,0,0.025],
["b13-middle-cerebellar-peduncle-fibres","Middle cerebellar peduncle fibres","pons",0xd9803a,"t",[[[0.34,0.02,-0.24],[0.48,0.06,0.02],[0.52,0.04,0.28],[0.44,0.0,0.44]]],0.9,1,[0.5,0.22,0.2],0.05],
["b13-pontine-longitudinal-fascicles","Pontine longitudinal fascicles","pons",0xdddddd,"t",[[[0.06,0.36,-0.3],[0.06,0.05,-0.3],[0.06,-0.3,-0.28]],[[0.11,0.36,-0.34],[0.11,0.05,-0.34],[0.11,-0.3,-0.32]]],0.9,0,0,0.02]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b13-basis-pontis","b13-pontine-reticular-nucleus","b13-oral-pontine-reticular-nucleus","b13-caudal-pontine-reticular-nucleus","b13-parabrachial-nucleus","b13-medial-parabrachial-nucleus","b13-lateral-parabrachial-nucleus","b13-k-lliker-fuse-nucleus","b13-superior-salivatory-nucleus","b13-mesencephalic-trigeminal-tract","b13-spinal-trigeminal-tract","b13-facial-colliculus","b13-superior-vestibular-nucleus","b13-medial-vestibular-nucleus","b13-lateral-vestibular-nucleus","b13-inferior-vestibular-nucleus","b13-dorsal-cochlear-nucleus","b13-ventral-cochlear-nucleus","b13-trapezoid-body","b13-medial-superior-olive","b13-lateral-superior-olive","b13-medial-nucleus-of-trapezoid-body","b13-pontine-raphe","b13-central-tegmental-tract-in-pons","b13-middle-cerebellar-peduncle-fibres","b13-pontine-longitudinal-fascicles"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js: define failed (additions)',e)}
})();

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s15-brainstem-nuclei-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsstem;if(!N||typeof N[1]!=='function')return console.warn('s15-brainstem-nuclei-3d.js: bsstem scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b14-olive-of-medulla","Olive of medulla","medulla",0x56c26a,"e",[0.28,-1.2,-0.1,0.07,0.18,0.08],0.85,1,[0.42,-1.2,-0.1]],
["b14-principal-inferior-olivary-nucleus","Principal inferior olivary nucleus","medulla",0x3cd6a0,"e",[0.14,-1.18,-0.12,0.08,0.16,0.07],0.95,0,[0.2,-0.95,-0.12]],
["b14-medial-accessory-olivary-nucleus","Medial accessory olivary nucleus","medulla",0x2aa880,"e",[0.07,-1.3,-0.06,0.04,0.1,0.04],0.95,0,0],
["b14-dorsal-accessory-olivary-nucleus","Dorsal accessory olivary nucleus","medulla",0x8ae86a,"e",[0.12,-1.42,-0.1,0.05,0.1,0.05],0.95,0,0],
["b14-rostral-gustatory-nucleus","Rostral gustatory nucleus","medulla",0x8ae86a,"e",[0.1,-0.98,0.34,0.045,0.07,0.045],0.95,0,0],
["b14-caudal-solitary-nucleus","Caudal solitary nucleus","medulla",0x56c26a,"e",[0.1,-1.42,0.3,0.045,0.12,0.045],0.95,0,0],
["b14-spinal-trigeminal-nucleus-oralis","Spinal trigeminal nucleus oralis","medulla",0x4aa8e8,"e",[0.2,-1.0,0.2,0.05,0.07,0.05],0.95,0,[0.3,-0.95,0.2]],
["b14-spinal-trigeminal-nucleus-interpolaris","Spinal trigeminal nucleus interpolaris","medulla",0x3a88d0,"e",[0.2,-1.25,0.2,0.05,0.09,0.05],0.95,0,0],
["b14-spinal-trigeminal-nucleus-caudalis","Spinal trigeminal nucleus caudalis","medulla",0x2f5cd0,"e",[0.2,-1.56,0.2,0.055,0.12,0.055],0.95,0,0],
["b14-cuneate-tubercle","Cuneate tubercle","medulla",0xb8c0d0,"e",[0.13,-1.68,0.44,0.09,0.11,0.07],0.9,0,[0.26,-1.68,0.44]],
["b14-nucleus-retroambiguus","Nucleus retroambiguus","medulla",0xf2d24a,"e",[0.1,-1.55,0.18,0.04,0.06,0.04],0.95,0,0],
["b14-nucleus-of-roller","Nucleus of Roller","medulla",0xe8d84a,"e",[0.1,-1.62,0.3,0.04,0.05,0.04],0.95,0,0],
["b14-medullary-reticular-formation","Medullary reticular formation","medulla",0x2fa8c0,"e",[0.24,-1.35,0.1,0.14,0.4,0.2],0.5,0,[0.42,-1.35,0.1]],
["b14-gigantocellular-reticular-nucleus","Gigantocellular reticular nucleus","medulla",0x5ad0e0,"e",[0.2,-1.28,0.12,0.1,0.24,0.12],0.9,0,0],
["b14-paragigantocellular-nucleus","Paragigantocellular nucleus","medulla",0x3cc4d6,"e",[0.22,-1.46,0.0,0.07,0.15,0.08],0.9,0,0],
["b14-lateral-reticular-nucleus","Lateral reticular nucleus","medulla",0x6a7be8,"e",[0.31,-1.6,0.0,0.07,0.12,0.08],0.95,0,0],
["b14-medullary-raphe-nuclei","Medullary raphe nuclei","medulla",0x4a5ac0,"e",[0.01,-1.35,0.2,0.03,0.3,0.03],0.9,0,0],
["b14-rostral-ventrolateral-medulla","Rostral ventrolateral medulla","medulla",0xf26a5a,"e",[0.26,-1.15,-0.05,0.06,0.1,0.06],0.95,0,[0.38,-1.1,-0.05]],
["b14-caudal-ventrolateral-medulla","Caudal ventrolateral medulla","medulla",0xe8506a,"e",[0.26,-1.46,-0.05,0.06,0.1,0.06],0.95,0,0],
["b14-pre-b-tzinger-complex","Pre-Bötzinger complex","medulla",0xf2a03c,"e",[0.16,-1.3,0.0,0.04,0.05,0.04],0.95,0,[0.24,-1.3,0.0]],
["b14-b-tzinger-complex","Bötzinger complex","medulla",0xe8863a,"e",[0.16,-1.15,0.0,0.04,0.05,0.04],0.95,0,0],
["b14-dorsal-respiratory-group","Dorsal respiratory group","medulla",0xf6c85a,"e",[0.1,-1.3,0.3,0.06,0.12,0.05],0.85,0,0],
["b14-ventral-respiratory-group","Ventral respiratory group","medulla",0xd9803a,"e",[0.18,-1.4,0.02,0.06,0.18,0.06],0.85,0,0],
["b14-obex","Obex","medulla",0xffffff,"e",[0.02,-1.5,0.55,0.05,0.04,0.03],0.95,0,[0.02,-1.4,0.58]],
["b14-pyramidal-tract","Pyramidal tract","medulla",0xf2f2f2,"t",[[[0.1,-0.95,-0.3],[0.1,-1.3,-0.29],[0.09,-1.6,-0.26],[0.09,-1.85,-0.24]]],0.95,1,[0.22,-1.45,-0.3],0.045],
["b14-inferior-cerebellar-peduncle-fibres","Inferior cerebellar peduncle fibres","medulla",0xd9803a,"t",[[[0.3,-1.1,0.4],[0.36,-1.3,0.44],[0.34,-1.55,0.4],[0.28,-1.72,0.32]]],0.9,1,[0.46,-1.3,0.44],0.045]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b14-olive-of-medulla","b14-principal-inferior-olivary-nucleus","b14-medial-accessory-olivary-nucleus","b14-dorsal-accessory-olivary-nucleus","b14-rostral-gustatory-nucleus","b14-caudal-solitary-nucleus","b14-spinal-trigeminal-nucleus-oralis","b14-spinal-trigeminal-nucleus-interpolaris","b14-spinal-trigeminal-nucleus-caudalis","b14-cuneate-tubercle","b14-nucleus-retroambiguus","b14-nucleus-of-roller","b14-medullary-reticular-formation","b14-gigantocellular-reticular-nucleus","b14-paragigantocellular-nucleus","b14-lateral-reticular-nucleus","b14-medullary-raphe-nuclei","b14-rostral-ventrolateral-medulla","b14-caudal-ventrolateral-medulla","b14-pre-b-tzinger-complex","b14-b-tzinger-complex","b14-dorsal-respiratory-group","b14-ventral-respiratory-group","b14-obex","b14-pyramidal-tract","b14-inferior-cerebellar-peduncle-fibres"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js: define failed (additions)',e)}
})();
})();
