/* Human Atlas - BRAIN v2.2 SCENE: Neuromodulatory and reticular systems (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsmod + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s21-neuromodulatory-systems-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b21-magnus-raphe-nucleus","Magnus raphe nucleus","serotonin (raphe)",0x56c26a,"e",[0,-0.1,0.5,0.07,0.2,0.07],0.92,1,[0,0.11,0.5]],
["b13-locus-coeruleus","Locus coeruleus","noradrenaline",0x6a7be8,"e",[0.1,0.2,0.7,0.07,0.1,0.07],0.92,1,[0.1,0.33,0.7]],
["b12-ventral-tegmental-area","Ventral tegmental area","dopamine",0xe8863a,"e",[0,0.45,-0.2,0.1,0.1,0.1],0.92,1,[0,0.58,-0.2]],
["b21-substantia-nigra-dopaminergic-group","Substantia nigra dopaminergic group","dopamine",0x555a66,"e",[0.2,0.4,0,0.13,0.08,0.2],0.92,1,[0.2,0.51,0]],
["b21-pedunculopontine-nucleus","Pedunculopontine nucleus","acetylcholine",0xf26a5a,"e",[0.1,0.1,0.2,0.1,0.1,0.1],0.92,1,[0.1,0.23,0.2]],
["b21-laterodorsal-tegmental-nucleus","Laterodorsal tegmental nucleus","acetylcholine",0xe86f9a,"e",[0.05,0.3,0.55,0.07,0.07,0.07],0.92,0,[0.05,0.41,0.55]],
["b21-tuberomammillary-histaminergic-group","Tuberomammillary histaminergic group","histamine",0xc058d6,"e",[0,-0.15,-1.1,0.08,0.08,0.08],0.92,1,[0,-0.04,-1.1]],
["b21-barrington-nucleus","Barrington nucleus","pontine micturition",0xe8d84a,"e",[0.05,0.15,0.8,0.06,0.06,0.06],0.92,0,[0.05,0.25,0.8]],
["b21-periaqueductal-grey-columns","Periaqueductal grey columns","midbrain grey",0x3cd6a0,"t",[[[0,0.6,0.3],[0,0.4,0.4],[0,0.2,0.5]]],0.6,1,[0,0.52,0.4],0.05],
["b24-medial-forebrain-bundle","Medial forebrain bundle","dopamine",0xe8863a,"t",[[[0.05,0.45,-0.25],[0.2,0.35,-0.8],[0.4,0.3,-1.4]]],0.95,0,[0.2,0.47,-0.8],0.03],
["b21-parabrachial-complex","Parabrachial complex","pons",0xf2d24a,"t",[[[0.2,0.35,0.65],[0.25,0.1,0.7]]],0.95,0,[0.25,0.22,0.7],0.04],
[null,"Serotonin projections (raphe)","diffuse projections",0x56c26a,"t",[[[0,-0.1,0.5],[0.3,0.5,0.3],[0.9,1.2,-0.2],[1.2,1.5,-0.8]]],0.95,1,[0.9,1.32,-0.2],0.025],
[null,"Noradrenaline projections (LC)","diffuse projections",0x6a7be8,"t",[[[0.1,0.2,0.7],[0.6,0.8,1.0],[1.1,1.3,1.2],[1.2,1.4,0.6]]],0.95,1,[1.1,1.42,1.2],0.025],
[null,"Dopamine projections (VTA/SNc)","diffuse projections",0xe8863a,"t",[[[0,0.45,-0.2],[0.5,0.7,-1.0],[1.0,0.9,-1.7],[1.1,0.6,-2.0]]],0.95,1,[1.0,1.02,-1.7],0.03],
[null,"Cholinergic projections (PPN)","diffuse projections",0xf26a5a,"t",[[[0.1,0.1,0.2],[0.2,0.3,-0.2],[0.15,0.45,-0.55]]],0.95,0,[0.2,0.42,-0.2],0.025],
[null,"Histamine projections (TMN)","diffuse projections",0xc058d6,"t",[[[0,-0.15,-1.1],[0.6,0.5,-1.3],[1.1,1.0,-1.0]]],0.95,0,[0.6,0.62,-1.3],0.025]
];
EYX.N.bsmod=['Neuromodulatory and reticular systems',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.3,0.3,0,{op:.06,s:[1.2,1.2,2.2]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bnsh=true;
 EYX.btn.bnshb=b=>{EYX.bnsh=!EYX.bnsh;shell.material.opacity=EYX.bnsh?.06:.01;b.textContent=EYX.bnsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bnsh)};
 return {t:'Neuromodulatory and reticular systems',s:'Right side, anterior left | green = serotonin, blue = noradrenaline, orange = dopamine, red = acetylcholine, purple = histamine',rd:7,rm:10,cam:[-1.45, 0.2],tg:[0.3, 0.1, 0],ex:'<button id="bnshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Neuromodulatory and reticular systems (schematic)','bsmod',0x56c26a,'Raphe, locus coeruleus, dopamine, cholinergic and histamine groups with the forebrain bundle');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b12-ventral-tegmental-area","b13-locus-coeruleus","b21-barrington-nucleus","b21-laterodorsal-tegmental-nucleus","b21-magnus-raphe-nucleus","b21-parabrachial-complex","b21-pedunculopontine-nucleus","b21-periaqueductal-grey-columns","b21-substantia-nigra-dopaminergic-group","b21-tuberomammillary-histaminergic-group"].map(id=>({id:id,status:'m',node:'bsmod'})))}}catch(e){console.warn('s21-neuromodulatory-systems-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s21-neuromodulatory-systems-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsmod;if(!N||typeof N[1]!=='function')return console.warn('s21-neuromodulatory-systems-3d.js: bsmod scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b21-pallidus-raphe-nucleus","Pallidus raphe nucleus","serotonin (raphe)",0x56c26a,"e",[0.02,0.16,0.35,0.04,0.08,0.04],0.92,0,0],
["b21-obscurus-raphe-nucleus","Obscurus raphe nucleus","serotonin (raphe)",0x46b25a,"e",[0.02,-0.1,0.6,0.04,0.1,0.04],0.92,1,[0.12,-0.1,0.6]],
["b21-rostral-linear-nucleus","Rostral linear nucleus","dopamine",0x6fe08a,"e",[0.03,0.5,-0.05,0.03,0.06,0.04],0.92,0,0],
["b21-caudal-linear-nucleus","Caudal linear nucleus","dopamine",0x8ae8a0,"e",[0.03,0.42,0.05,0.03,0.06,0.04],0.92,0,0],
["b21-subcoeruleus-nucleus","Subcoeruleus nucleus","noradrenaline",0x5a6ad8,"e",[0.14,0.05,0.72,0.06,0.07,0.07],0.92,1,[0.26,0.05,0.72]],
["b21-a5-noradrenergic-cell-group","A5 noradrenergic cell group","noradrenaline",0x7a8af0,"e",[0.16,0.0,0.45,0.05,0.08,0.06],0.92,0,0],
["b21-a7-noradrenergic-cell-group","A7 noradrenergic cell group","noradrenaline",0x9aa8f8,"e",[0.14,0.02,0.85,0.05,0.06,0.06],0.92,0,0],
["b21-retrorubral-field","Retrorubral field","dopamine",0xf2a03c,"e",[0.25,0.35,0.25,0.1,0.1,0.12],0.9,1,[0.4,0.35,0.25]],
["b21-cholinergic-pontine-tegmental-group","Cholinergic pontine tegmental group","acetylcholine",0xf68a6a,"e",[0.08,0.18,0.35,0.1,0.12,0.15],0.7,0,0],
["b21-dorsal-tegmental-nucleus","Dorsal tegmental nucleus","reticular",0x3cd6a0,"e",[0.04,0.22,0.5,0.04,0.05,0.04],0.92,0,0],
["b21-median-vestibular-reticular-zone","Median vestibular reticular zone","reticular",0x7adbe8,"e",[0.1,0.0,0.6,0.08,0.1,0.1],0.6,0,0],
["b21-magnocellular-reticular-nucleus","Magnocellular reticular nucleus","reticular",0x56c2d6,"e",[0.18,-0.05,0.3,0.1,0.2,0.15],0.7,1,[0.34,-0.05,0.3]],
["b21-parvocellular-reticular-nucleus","Parvocellular reticular nucleus","reticular",0x3aa8c0,"e",[0.16,-0.02,0.5,0.08,0.15,0.12],0.7,0,0],
["b21-medullary-reticular-nucleus","Medullary reticular nucleus","reticular",0x2a90a8,"e",[0.16,-0.12,0.45,0.09,0.14,0.14],0.7,0,0],
["b21-lateral-paragigantocellular-nucleus","Lateral paragigantocellular nucleus","reticular",0x8ad6e8,"e",[0.2,-0.05,0.15,0.07,0.12,0.1],0.9,0,0],
["b21-nucleus-incertus","Nucleus incertus","reticular",0x9a6fd0,"e",[0.03,0.12,0.6,0.035,0.05,0.035],0.92,0,0],
["b21-substantia-nigra-pars-compacta-dopamine-cells","Substantia nigra pars compacta dopamine cells","dopamine",0x6a7080,"e",[0.2,0.42,0.02,0.12,0.06,0.16],0.95,1,[0.36,0.52,0.02]]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b21-pallidus-raphe-nucleus","b21-obscurus-raphe-nucleus","b21-rostral-linear-nucleus","b21-caudal-linear-nucleus","b21-subcoeruleus-nucleus","b21-a5-noradrenergic-cell-group","b21-a7-noradrenergic-cell-group","b21-retrorubral-field","b21-cholinergic-pontine-tegmental-group","b21-dorsal-tegmental-nucleus","b21-median-vestibular-reticular-zone","b21-magnocellular-reticular-nucleus","b21-parvocellular-reticular-nucleus","b21-medullary-reticular-nucleus","b21-lateral-paragigantocellular-nucleus","b21-nucleus-incertus","b21-substantia-nigra-pars-compacta-dopamine-cells"].map(id=>({id:id,status:'m',node:'bsmod'})))}}catch(e){console.warn('s21-neuromodulatory-systems-3d.js: define failed (additions)',e)}
})();
})();
