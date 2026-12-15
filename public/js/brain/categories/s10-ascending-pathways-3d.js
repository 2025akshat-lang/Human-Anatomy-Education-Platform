/* Human Atlas - BRAIN v2.2 SCENE: Ascending sensory pathways (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsasc + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s10-ascending-pathways-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b10-gracile-nucleus","Gracile nucleus","dorsal column pathway",0x3a6fd0,"e",[0.12,-1.05,0.0,0.1,0.1,0.1],0.92,1,[0.12,-0.92,0.0]],
["b10-cuneate-nucleus","Cuneate nucleus","dorsal column pathway",0x4aa8e8,"e",[0.3,-1.05,0.0,0.1,0.1,0.1],0.92,1,[0.3,-0.92,0.0]],
["b10-fasciculus-gracilis","Fasciculus gracilis","dorsal column pathway",0x3a6fd0,"t",[[[0.3,-2.8,0.0],[0.2,-2.0,0.0],[0.12,-1.1,0.0]]],0.95,1,[0.2,-1.88,0.0],0.05],
["b10-fasciculus-cuneatus","Fasciculus cuneatus","dorsal column pathway",0x4aa8e8,"t",[[[0.55,-2.8,0.0],[0.5,-2.0,0.0],[0.3,-1.1,0.0]]],0.95,1,[0.5,-1.88,0.0],0.05],
["b10-internal-arcuate-fibres","Internal arcuate fibres","dorsal column pathway",0x56c26a,"t",[[[0.2,-1.1,0.0],[0,-1.0,-0.15],[-0.2,-0.9,-0.2]]],0.95,1,[0,-0.88,-0.15],0.04],
["b10-medial-lemniscus","Medial lemniscus","dorsal column pathway",0x2f5cd0,"t",[[[-0.2,-0.9,-0.2],[-0.3,-0.2,-0.2],[-0.45,0.4,-0.1],[-0.7,0.9,0.0]]],0.95,1,[-0.45,0.52,-0.1],0.06],
["b10-lateral-spinothalamic-tract","Lateral spinothalamic tract","spinothalamic pathway",0xe84a4a,"t",[[[0.9,-2.8,0.0],[-0.7,-2.2,-0.2],[-0.75,-1.2,-0.3],[-0.75,-0.2,-0.2],[-0.75,0.5,-0.1],[-0.75,0.95,0.0]]],0.95,1,[-0.75,-0.08,-0.2],0.055],
["b10-anterior-spinothalamic-tract","Anterior spinothalamic tract","spinothalamic pathway",0xe8863a,"t",[[[-0.1,-2.8,-0.2],[-0.5,-2.2,-0.3],[-0.6,-1.2,-0.35],[-0.6,-0.2,-0.3],[-0.65,0.5,-0.15],[-0.65,0.92,-0.05]]],0.95,1,[-0.6,-0.08,-0.3],0.045],
["b10-dorsal-spinocerebellar-tract","Dorsal spinocerebellar tract","spinocerebellar",0xc058d6,"t",[[[1.0,-2.8,0.4],[0.9,-1.6,0.4],[0.8,-0.8,0.5],[0.6,-0.5,0.7]]],0.95,1,[0.8,-0.68,0.5],0.04],
["b10-trigeminothalamic-tract","Trigeminothalamic tract","trigeminal pathway",0xf2d24a,"t",[[[0.9,-1.0,-0.1],[0,-0.4,-0.15],[-0.5,0.3,-0.1],[-0.7,0.9,0.0]]],0.95,1,[-0.5,0.42,-0.1],0.045],
["b10-lateral-lemniscus","Lateral lemniscus","auditory pathway",0x9a6fd0,"t",[[[0.9,-0.5,0.1],[0.8,0.0,0.1],[0.6,0.5,0.1]]],0.95,1,[0.8,0.12,0.1],0.045],
["b13-superior-olivary-complex","Superior olivary complex","auditory pathway",0x9a6fd0,"e",[0.8,-0.55,0.0,0.1,0.1,0.1],0.92,0,[0.8,-0.42,0.0]],
["b13-cochlear-nuclei","Cochlear nuclei","auditory pathway",0xb048c6,"e",[1.0,-0.75,0.1,0.1,0.08,0.1],0.92,0,[1.0,-0.64,0.1]],
["b10-spinoreticular-tract","Spinoreticular tract","spinothalamic pathway",0xf26a5a,"t",[[[0.6,-2.8,-0.1],[0.2,-1.6,-0.1],[0.1,-0.6,-0.1]]],0.95,0,0,0.035],
["b10-solitary-tract","Solitary tract","visceral afferent pathway",0x3cd6a0,"t",[[[0.55,-1.2,0.2],[0.4,-0.8,0.2],[0.1,-0.2,0.1],[-0.5,0.5,-0.05],[-0.7,0.9,0.0]]],0.95,1,[0.1,-0.08,0.1],0.035],
[null,"Ventral posterolateral nucleus (VPL, thalamus)","thalamic relay",0x7adbe8,"e",[-0.7,1.0,0.0,0.25,0.2,0.2],0.5,1,[-0.7,1.21,0.0]],
[null,"Ventral posterolateral nucleus (VPL, thalamus)","thalamic relay",0x7adbe8,"e",[0.7,1.0,0.0,0.25,0.2,0.2],0.2,0,0],
["b09-thalamocortical-tract","Thalamocortical tract","cortical projection",0xf2f2f2,"t",[[[-0.7,1.15,0.0],[-0.9,1.6,0.0],[-1.0,2.1,0.0]]],0.95,1,[-0.9,1.72,0.0],0.05]
];
EYX.N.bsasc=['Ascending sensory pathways',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,-0.4,0,{op:.06,s:[1.5,2.7,0.7]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bascsh=true;
 EYX.btn.bascshb=b=>{EYX.bascsh=!EYX.bascsh;shell.material.opacity=EYX.bascsh?.06:.01;b.textContent=EYX.bascsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bascsh)};
 return {t:'Ascending sensory pathways',s:'Front view | blue = dorsal column to medial lemniscus | red/orange = spinothalamic | purple = cerebellar and auditory',rd:10,rm:14,cam:[0, 0.15],tg:[0, -0.4, 0],ex:'<button id="bascshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Ascending sensory pathways (schematic)','bsasc',0x3a6fd0,'Dorsal column, spinothalamic, spinocerebellar, trigeminal and auditory pathways');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b09-thalamocortical-tract","b10-anterior-spinothalamic-tract","b10-cuneate-nucleus","b10-dorsal-spinocerebellar-tract","b10-fasciculus-cuneatus","b10-fasciculus-gracilis","b10-gracile-nucleus","b10-internal-arcuate-fibres","b10-lateral-lemniscus","b10-lateral-spinothalamic-tract","b10-medial-lemniscus","b10-solitary-tract","b10-spinoreticular-tract","b10-trigeminothalamic-tract"].map(id=>({id:id,status:'m',node:'bsasc'})))}}catch(e){console.warn('s10-ascending-pathways-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s10-ascending-pathways-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsasc;if(!N||typeof N[1]!=='function')return console.warn('s10-ascending-pathways-3d.js: bsasc scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b10-dorsal-column-pathway","Dorsal column pathway","dorsal column pathway",0x3a6fd0,"t",[[[0.42,-2.8,0.0],[0.32,-2.0,0.0],[0.2,-1.1,0.0]]],0.55,1,[0.55,-2.1,0.0],0.09],
["b10-accessory-cuneate-nucleus","Accessory cuneate nucleus","dorsal column pathway",0x6ab8e8,"e",[0.42,-1.0,0.06,0.07,0.07,0.07],0.92,1,[0.42,-0.86,0.06]],
["b10-spinal-lemniscus","Spinal lemniscus","anterolateral system",0xe85a4a,"t",[[[0.85,-2.6,-0.15],[0.3,-1.9,-0.28],[-0.3,-1.4,-0.3],[-0.7,-0.2,-0.2],[-0.75,0.9,0.0]]],0.9,1,[-0.45,-1.0,-0.28],0.07],
["b10-spinothalamic-tract","Spinothalamic tract","anterolateral system",0xf26a5a,"t",[[[0.85,-2.8,-0.1],[0.5,-2.0,-0.2],[-0.1,-1.2,-0.25],[-0.55,-0.3,-0.18],[-0.75,0.95,0.0]]],0.95,1,[-0.35,-1.2,-0.25],0.05],
["b10-spinomesencephalic-tract","Spinomesencephalic tract","anterolateral system",0xf68a5a,"t",[[[0.9,-2.8,-0.05],[0.5,-1.9,-0.12],[0.1,-0.7,-0.2],[-0.25,0.3,-0.2]]],0.9,0,0,0.03],
["b10-spinotectal-tract","Spinotectal tract","anterolateral system",0xe8d84a,"t",[[[0.95,-2.8,0.0],[0.5,-1.8,-0.08],[0.1,-0.5,-0.14],[-0.3,0.6,-0.2]]],0.9,0,0,0.03],
["b10-ventral-spinocerebellar-tract","Ventral spinocerebellar tract","spinocerebellar",0xc058d6,"t",[[[1.05,-2.6,0.3],[0.98,-1.8,0.4],[0.85,-1.0,0.5],[0.7,-0.7,0.6]]],0.9,1,[1.15,-1.6,0.4],0.035],
["b10-cuneocerebellar-tract","Cuneocerebellar tract","spinocerebellar",0xb048c6,"t",[[[0.6,-2.4,0.2],[0.7,-1.6,0.35],[0.75,-1.0,0.5],[0.7,-0.6,0.65]]],0.9,0,0,0.03],
["b10-rostral-spinocerebellar-tract","Rostral spinocerebellar tract","spinocerebellar",0xd878e8,"t",[[[0.9,-2.2,0.35],[0.85,-1.5,0.45],[0.75,-0.9,0.55],[0.65,-0.55,0.7]]],0.9,0,0,0.028],
["b10-ventral-trigeminothalamic-tract","Ventral trigeminothalamic tract","trigeminal pathway",0xf2d24a,"t",[[[0.95,-1.1,-0.15],[0.4,-0.6,-0.2],[-0.2,-0.05,-0.18],[-0.7,0.9,0.0]]],0.95,1,[-0.1,-0.05,-0.18],0.035],
["b10-dorsal-trigeminothalamic-tract","Dorsal trigeminothalamic tract","trigeminal pathway",0xe8c02a,"t",[[[0.9,-0.9,-0.05],[0.3,-0.4,-0.1],[-0.3,0.15,-0.1],[-0.7,0.92,0.0]]],0.95,0,0,0.03],
["b10-trigeminal-lemniscus","Trigeminal lemniscus","trigeminal pathway",0xf6e08a,"t",[[[0.85,-0.8,-0.2],[0.3,-0.3,-0.22],[-0.3,0.2,-0.15],[-0.65,0.55,-0.1]]],0.9,1,[0.2,-0.3,-0.22],0.045],
["b10-auditory-pathway","Auditory pathway","auditory pathway",0x9a6fd0,"t",[[[1.0,-0.75,0.1],[0.9,-0.4,0.1],[0.7,0.1,0.1],[0.45,0.6,0.08],[0.3,0.85,0.05]]],0.9,1,[0.7,0.1,0.1],0.05],
["b10-olivocochlear-bundle","Olivocochlear bundle","auditory pathway",0xc058d6,"t",[[[0.8,-0.5,0.0],[0.9,-0.62,0.03],[1.0,-0.75,0.08],[1.05,-0.82,0.1]]],0.9,0,0,0.02],
["b10-retinogeniculate-pathway","Retinogeniculate pathway","visual pathway",0x56c26a,"t",[[[-0.3,0.55,-0.5],[-0.45,0.65,-0.35],[-0.6,0.78,-0.18],[-0.7,0.9,-0.05]]],0.95,1,[-0.6,0.66,-0.3],0.035],
["b10-retinotectal-pathway","Retinotectal pathway","visual pathway",0x7adbe8,"t",[[[-0.25,0.6,-0.55],[-0.18,0.78,-0.42],[-0.05,0.95,-0.28],[0.0,1.05,-0.2]]],0.9,0,0,0.025],
["b10-geniculocalcarine-pathway","Geniculocalcarine pathway","visual pathway",0x2f5cd0,"t",[[[-0.7,0.85,0.0],[-0.8,1.2,0.3],[-0.92,1.6,0.65],[-1.0,1.9,1.0]]],0.95,1,[-0.9,1.55,0.6],0.05],
["b10-pupillary-afferent-pathway","Pupillary afferent pathway","visual pathway",0xf2c85a,"t",[[[-0.2,0.5,-0.6],[-0.12,0.66,-0.45],[-0.02,0.8,-0.3],[0.05,0.88,-0.25]]],0.9,0,0,0.02],
["b10-visceral-afferent-pathway","Visceral afferent pathway","visceral afferent pathway",0x3cd6a0,"t",[[[0.5,-1.6,0.15],[0.35,-1.1,0.15],[0.18,-0.55,0.12],[-0.1,-0.1,0.08],[-0.45,0.4,-0.05]]],0.9,1,[0.35,-1.1,0.15],0.03],
["b10-gustatory-tract","Gustatory tract","gustatory pathway",0x6fe0a0,"t",[[[0.55,-1.1,0.25],[0.42,-0.65,0.22],[0.2,-0.15,0.16],[-0.2,0.35,0.05],[-0.5,0.6,0.0]]],0.9,1,[0.2,-0.15,0.16],0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b10-dorsal-column-pathway","b10-accessory-cuneate-nucleus","b10-spinal-lemniscus","b10-spinothalamic-tract","b10-spinomesencephalic-tract","b10-spinotectal-tract","b10-ventral-spinocerebellar-tract","b10-cuneocerebellar-tract","b10-rostral-spinocerebellar-tract","b10-ventral-trigeminothalamic-tract","b10-dorsal-trigeminothalamic-tract","b10-trigeminal-lemniscus","b10-auditory-pathway","b10-olivocochlear-bundle","b10-retinogeniculate-pathway","b10-retinotectal-pathway","b10-geniculocalcarine-pathway","b10-pupillary-afferent-pathway","b10-visceral-afferent-pathway","b10-gustatory-tract"].map(id=>({id:id,status:'m',node:'bsasc'})))}}catch(e){console.warn('s10-ascending-pathways-3d.js: define failed (additions)',e)}
})();
})();
