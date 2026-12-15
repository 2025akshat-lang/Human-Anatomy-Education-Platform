/* Human Atlas - BRAIN v2.2 SCENE: Projection tracts and internal capsule (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsproj + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s09-projection-tracts-capsule-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
[null,"Thalamus (context)","landmark",0xc9a4f0,"e",[0.55,0.1,0.0,0.45,0.4,0.8],0.2,0,[0.55,0.47,0.0]],
["b09-corticospinal-tract","Corticospinal tract","motor projection",0xe84a4a,"t",[[[0.9,1.6,0.2],[0.9,1.0,0.2],[1.0,0.2,0.0],[0.7,-0.5,-0.2],[0.25,-1.1,-0.3],[0,-1.7,0.0],[0,-2.4,0.2]]],0.95,1,[0.7,-0.38,-0.2],0.07],
["b09-corticobulbar-tract","Corticobulbar tract","motor projection",0xe8863a,"t",[[[0.9,1.3,-0.5],[1.0,0.3,-0.2],[0.8,-0.4,-0.3]]],0.95,1,[1.0,0.42,-0.2],0.05],
["b09-anterior-thalamic-radiation","Anterior thalamic radiation","thalamic radiations",0xf2d24a,"t",[[[0.55,0.2,-0.6],[0.9,0.7,-1.2],[0.9,1.2,-1.7]]],0.95,1,[0.9,0.82,-1.2],0.05],
["b09-superior-thalamic-radiation","Superior thalamic radiation","thalamic radiations",0x56c26a,"t",[[[0.6,0.4,0.0],[0.9,1.1,0.0],[0.9,1.7,0.0]]],0.95,1,[0.9,1.22,0.0],0.05],
["b09-posterior-thalamic-radiation","Posterior thalamic radiation","thalamic radiations",0x3cc4d6,"t",[[[0.6,0.2,0.5],[0.9,0.5,1.2],[0.9,0.5,1.8]]],0.95,1,[0.9,0.62,1.2],0.05],
["b09-optic-radiation","Optic radiation","sensory radiations",0x9a6fd0,"t",[[[1.4,-0.4,0.7],[1.4,-0.1,1.4],[0.7,0.1,2.0]]],0.95,1,[1.4,0.02,1.4],0.05],
["b09-auditory-radiation","Auditory radiation","sensory radiations",0x4a86e8,"t",[[[1.1,-0.35,0.65],[1.5,-0.2,0.3],[1.8,0.0,-0.2]]],0.95,1,[1.5,-0.08,0.3],0.04],
["b09-corticopontine-tract","Corticopontine tract","pontine projection",0x2f5cd0,"t",[[[0.9,1.3,-0.9],[1.0,0.2,-0.4],[0.6,-0.5,-0.2],[0.2,-0.9,-0.3]]],0.95,1,[0.6,-0.38,-0.2],0.05],
["b09-corticothalamic-tract","Corticothalamic tract","thalamic radiations",0xc058d6,"t",[[[0.9,1.4,-0.3],[0.7,0.6,-0.2],[0.55,0.2,-0.1]]],0.95,0,[0.7,0.72,-0.2],0.03],
["b09-genu-of-internal-capsule","Genu of internal capsule","internal capsule",0xf2f2f2,"e",[1.0,0.25,-0.35,0.1,0.25,0.12],0.85,1,[1.0,0.5,-0.35]],
["b09-anterior-limb-of-internal-capsule","Anterior limb of internal capsule","internal capsule",0xdddddd,"e",[0.95,0.3,-0.8,0.1,0.25,0.3],0.7,1,[0.95,0.55,-0.8]],
["b09-posterior-limb-of-internal-capsule","Posterior limb of internal capsule","internal capsule",0xcccccc,"e",[1.0,0.1,0.15,0.1,0.25,0.35],0.7,1,[1.0,0.35,0.15]],
["b09-crus-cerebri","Crus cerebri","cerebral peduncle",0xf26a5a,"t",[[[0.65,-0.4,-0.25],[0.4,-0.8,-0.25]]],0.7,1,[0.4,-0.68,-0.25],0.1],
["b14-pyramidal-decussation","Pyramidal decussation","decussation",0xe84a4a,"t",[[[0.08,-2.0,0.0],[-0.08,-2.1,0.1]]],0.9,1,[-0.08,-1.98,0.1],0.1]
];
EYX.N.bsproj=['Projection tracts and internal capsule',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.5,0,0.3,{op:.06,s:[1.7,2.4,2.4]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bpsh=true;
 EYX.btn.bpshb=b=>{EYX.bpsh=!EYX.bpsh;shell.material.opacity=EYX.bpsh?.06:.01;b.textContent=EYX.bpsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bpsh)};
 return {t:'Projection tracts and internal capsule',s:'Right side, anterior left | red = corticospinal | yellow/green/cyan = thalamic radiations | purple = optic',rd:7,rm:10,cam:[-1.45, 0.2],tg:[0.5, -0.2, 0.2],ex:'<button id="bpshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Projection tracts and internal capsule (schematic)','bsproj',0xc9a4f0,'Corticospinal and corticobulbar tracts, thalamic radiations, optic and auditory radiations, capsule parts');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b09-anterior-limb-of-internal-capsule", "b09-anterior-thalamic-radiation", "b09-auditory-radiation", "b09-corticobulbar-tract", "b09-corticopontine-tract", "b09-corticospinal-tract", "b09-corticothalamic-tract", "b09-crus-cerebri", "b09-genu-of-internal-capsule", "b09-optic-radiation", "b09-posterior-limb-of-internal-capsule", "b09-posterior-thalamic-radiation", "b09-superior-thalamic-radiation", "b14-pyramidal-decussation"].map(id=>({id:id,status:'m',node:'bsproj'})))}}catch(e){console.warn('s09-projection-tracts-capsule-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s09-projection-tracts-capsule-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsproj;if(!N||typeof N[1]!=='function')return console.warn('s09-projection-tracts-capsule-3d.js: bsproj scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b09-retrolenticular-part-of-internal-capsule","Retrolenticular part of internal capsule","internal capsule",0xbbbbbb,"e",[1.15,-0.05,0.55,0.1,0.2,0.25],0.6,1,[1.3,0.15,0.55]],
["b09-sublenticular-part-of-internal-capsule","Sublenticular part of internal capsule","internal capsule",0xaaaaaa,"e",[1.1,-0.35,0.35,0.1,0.15,0.2],0.6,1,[1.25,-0.5,0.35]],
["b09-inferior-thalamic-radiation","Inferior thalamic radiation","thalamic radiations",0xf2a03c,"t",[[[0.75,-0.05,0.35],[0.95,-0.3,0.48],[1.15,-0.48,0.6]]],0.9,1,[1.05,-0.35,0.5],0.04],
["b09-lateral-corticospinal-tract","Lateral corticospinal tract","descending motor",0xd93a3a,"t",[[[0.2,-1.9,0.15],[0.26,-2.15,0.2],[0.3,-2.4,0.24],[0.3,-2.6,0.26]]],0.95,1,[0.42,-2.15,0.2],0.05],
["b09-anterior-corticospinal-tract","Anterior corticospinal tract","descending motor",0xe86a6a,"t",[[[0.05,-2.1,-0.1],[0.06,-2.3,-0.13],[0.06,-2.5,-0.15]]],0.95,0,0,0.035],
["b09-corticoreticular-tract","Corticoreticular tract","descending motor",0x7adbe8,"t",[[[0.8,0.9,-0.3],[0.65,0.1,-0.28],[0.45,-0.7,-0.15],[0.25,-1.4,0.0]]],0.9,1,[0.6,-0.1,-0.25],0.03],
["b09-corticorubral-tract","Corticorubral tract","descending motor",0xf26a5a,"t",[[[0.85,1.1,-0.4],[0.75,0.3,-0.3],[0.55,-0.35,-0.2],[0.35,-0.55,-0.15]]],0.9,0,0,0.03],
["b09-corticostriatal-tract","Corticostriatal tract","projection fibres",0xe8d84a,"t",[[[0.95,1.2,-0.6],[1.05,0.7,-0.55],[1.12,0.3,-0.45],[1.15,0.1,-0.4]]],0.9,0,0,0.03],
["b09-corticoolivary-fibres","Corticoolivary fibres","descending motor",0x56c26a,"t",[[[0.8,1.0,-0.3],[0.6,0.2,-0.25],[0.4,-0.7,-0.15],[0.22,-1.45,0.0]]],0.9,0,0,0.025],
["b09-corticohypothalamic-fibres","Corticohypothalamic fibres","descending motor",0xc058d6,"t",[[[0.8,0.9,-0.6],[0.6,0.2,-0.72],[0.45,-0.2,-0.78],[0.3,-0.5,-0.72]]],0.9,0,0,0.025],
["b09-corticotectal-tract","Corticotectal tract","descending motor",0xf2d24a,"t",[[[0.8,1.1,-0.2],[0.6,0.3,0.05],[0.4,-0.1,0.3],[0.25,-0.4,0.42]]],0.9,0,0,0.025],
["b09-corticomesencephalic-fibres","Corticomesencephalic fibres","descending motor",0x9a6fd0,"t",[[[0.85,1.0,-0.4],[0.65,0.2,-0.25],[0.45,-0.35,-0.05],[0.35,-0.6,0.1]]],0.9,0,0,0.025],
["b09-corticopontocerebellar-pathway","Corticopontocerebellar pathway","cerebellar connections",0x3cc4d6,"t",[[[0.9,1.3,-0.7],[0.75,0.3,-0.4],[0.55,-0.5,-0.25],[0.55,-0.9,-0.2],[0.9,-1.1,0.3]]],0.9,1,[0.6,-0.75,-0.2],0.045],
["b09-pontocerebellar-fibres","Pontocerebellar fibres","cerebellar connections",0x4aa8e8,"t",[[[0.55,-0.9,-0.2],[0.9,-1.0,0.1],[1.25,-0.95,0.55],[1.5,-0.8,0.9]]],0.9,1,[1.25,-0.8,0.55],0.04],
["b09-dentatothalamic-tract","Dentatothalamic tract","cerebellar connections",0xf26a5a,"t",[[[1.4,-0.7,1.0],[1.15,-0.5,0.6],[0.9,-0.25,0.25],[0.7,0.0,0.0]]],0.9,1,[1.1,-0.45,0.55],0.035],
["b09-dentatorubrothalamic-tract","Dentatorubrothalamic tract","cerebellar connections",0xe84a4a,"t",[[[1.5,-0.8,1.1],[1.1,-0.65,0.5],[0.6,-0.6,0.0],[0.4,-0.6,-0.1],[0.6,-0.15,0.0]]],0.9,1,[0.75,-0.6,0.1],0.035],
["b09-rubrospinal-tract","Rubrospinal tract","descending motor",0xd9568a,"t",[[[0.35,-0.6,-0.15],[0.3,-1.0,-0.05],[0.24,-1.6,0.05],[0.2,-2.0,0.1]]],0.95,1,[0.4,-1.0,-0.05],0.04],
["b09-reticulospinal-tract","Reticulospinal tract","descending motor",0x6a7be8,"t",[[[0.15,-0.9,0.1],[0.13,-1.5,0.14],[0.11,-2.0,0.18],[0.1,-2.4,0.2]]],0.95,0,0,0.035],
["b09-vestibulospinal-tract","Vestibulospinal tract","descending motor",0x3cd6a0,"t",[[[0.3,-1.0,0.3],[0.33,-1.5,0.3],[0.35,-2.0,0.3],[0.35,-2.5,0.3]]],0.95,1,[0.48,-1.5,0.3],0.035],
["b09-tectospinal-tract","Tectospinal tract","descending motor",0xe8d84a,"t",[[[0.2,-0.4,0.45],[0.14,-0.9,0.3],[0.08,-1.5,0.15],[0.05,-2.0,0.05]]],0.95,0,0,0.03],
["b09-medial-longitudinal-fasciculus","Medial longitudinal fasciculus","brainstem tracts",0xf2f2f2,"t",[[[0.1,0.6,0.3],[0.09,0.0,0.28],[0.08,-0.6,0.24],[0.06,-1.5,0.2]]],0.95,1,[0.2,0.0,0.28],0.03],
["b09-dorsal-longitudinal-fasciculus","Dorsal longitudinal fasciculus","brainstem tracts",0xdddddd,"t",[[[0.06,0.3,-0.2],[0.05,-0.2,-0.15],[0.04,-0.8,-0.05],[0.04,-1.3,0.0]]],0.9,0,0,0.025],
["b09-central-tegmental-tract","Central tegmental tract","brainstem tracts",0xf6c85a,"t",[[[0.15,0.3,0.0],[0.14,-0.2,0.02],[0.13,-0.8,0.06],[0.12,-1.4,0.1]]],0.9,0,0,0.028],
["b09-tegmentum","Tegmentum","brainstem body",0x7adbe8,"e",[0.3,0.0,0.1,0.3,0.9,0.4],0.16,0,0],
["b09-subthalamic-fasciculus","Subthalamic fasciculus","projection fibres",0x3cd6a0,"t",[[[0.95,-0.4,0.3],[1.02,-0.15,0.18],[1.08,0.02,0.05],[1.1,0.05,-0.05]]],0.9,0,0,0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b09-retrolenticular-part-of-internal-capsule","b09-sublenticular-part-of-internal-capsule","b09-inferior-thalamic-radiation","b09-lateral-corticospinal-tract","b09-anterior-corticospinal-tract","b09-corticoreticular-tract","b09-corticorubral-tract","b09-corticostriatal-tract","b09-corticoolivary-fibres","b09-corticohypothalamic-fibres","b09-corticotectal-tract","b09-corticomesencephalic-fibres","b09-corticopontocerebellar-pathway","b09-pontocerebellar-fibres","b09-dentatothalamic-tract","b09-dentatorubrothalamic-tract","b09-rubrospinal-tract","b09-reticulospinal-tract","b09-vestibulospinal-tract","b09-tectospinal-tract","b09-medial-longitudinal-fasciculus","b09-dorsal-longitudinal-fasciculus","b09-central-tegmental-tract","b09-tegmentum","b09-subthalamic-fasciculus"].map(id=>({id:id,status:'m',node:'bsproj'})))}}catch(e){console.warn('s09-projection-tracts-capsule-3d.js: define failed (additions)',e)}
})();
})();
