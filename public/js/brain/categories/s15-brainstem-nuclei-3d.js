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
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b12-inferior-colliculus", "b12-oculomotor-nuclear-complex", "b12-periaqueductal-grey", "b12-red-nucleus", "b12-substantia-nigra-pars-compacta", "b12-superior-colliculus", "b12-tegmentum-of-midbrain", "b12-trochlear-nucleus", "b13-abducens-nucleus", "b13-cochlear-nuclei", "b13-facial-motor-nucleus", "b13-locus-coeruleus", "b13-motor-nucleus-of-trigeminal-nerve", "b13-pontine-nuclei", "b13-pontine-tegmentum", "b13-principal-sensory-nucleus-of-trigeminal-nerve", "b13-superior-olivary-complex", "b13-vestibular-nuclei-complex", "b14-area-postrema", "b14-dorsal-motor-nucleus-of-vagus", "b14-gracile-tubercle", "b14-hypoglossal-nucleus", "b14-inferior-olivary-complex", "b14-medial-longitudinal-fasciculus-in-medulla", "b14-nucleus-ambiguus", "b14-nucleus-of-solitary-tract", "b14-pyramids-of-medulla", "b14-spinal-trigeminal-nucleus", "b15-facial-genu"].map(id=>({id:id,status:'m',node:'bsstem'})))}}catch(e){console.warn('s15-brainstem-nuclei-3d.js define failed',e)}
})();
