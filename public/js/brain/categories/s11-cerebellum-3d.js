/* Human Atlas - BRAIN v2.2 SCENE: Cerebellum: lobes, nuclei and peduncles (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bscereb + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s11-cerebellum-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b11-cerebellar-vermis","Cerebellar vermis","cerebellar midline",0xf2d24a,"e",[0,0.1,0.3,0.22,0.2,1.0],0.9,1,[0,0.31,0.3]],
["b11-anterior-lobe-of-cerebellum","Anterior lobe of cerebellum","cerebellar lobes",0x4aa8e8,"e",[0.0,0.25,-0.55,1.0,0.2,0.28],0.55,1,[0.0,0.46,-0.55]],
["b11-posterior-lobe-of-cerebellum","Posterior lobe of cerebellum","cerebellar lobes",0x56c26a,"e",[0.85,0.0,0.55,0.85,0.25,0.8],0.5,1,[0.85,0.25,0.55]],
["b11-cerebellar-hemisphere","Cerebellar hemisphere","cerebellar lobes",0x56c26a,"e",[-0.85,0.0,0.55,0.85,0.25,0.8],0.5,0,0],
["b11-flocculonodular-lobe","Flocculonodular lobe","cerebellar lobes",0xe86f9a,"e",[1.25,-0.35,-0.2,0.22,0.2,0.3],0.92,1,[1.25,-0.14,-0.2]],
["b11-flocculus","Flocculus","cerebellar lobes",0xe86f9a,"e",[-1.25,-0.35,-0.2,0.22,0.2,0.3],0.92,0,0],
["b11-nodule-of-vermis","Nodule of vermis","cerebellar midline",0xd9568a,"e",[0,-0.3,0.0,0.15,0.15,0.2],0.92,1,[0,-0.13,0.0]],
["b11-cerebellar-tonsil","Cerebellar tonsil","cerebellar lobes",0x9a6fd0,"e",[0.45,-0.35,1.1,0.28,0.2,0.25],0.92,1,[0.45,-0.14,1.1]],
["b11-dentate-nucleus","Dentate nucleus","deep nuclei",0xf26a5a,"e",[0.85,-0.1,0.05,0.2,0.16,0.22],0.95,1,[0.85,0.08,0.05]],
["b11-dentate-nucleus","Dentate nucleus","deep nuclei",0xf26a5a,"e",[-0.85,-0.1,0.05,0.2,0.16,0.22],0.95,0,0],
["b11-emboliform-nucleus","Emboliform nucleus","deep nuclei",0xe8863a,"e",[0.55,-0.1,0.05,0.1,0.1,0.12],0.95,1,[0.55,0.03,0.05]],
["b11-globose-nucleus","Globose nucleus","deep nuclei",0xe8b84a,"e",[0.4,-0.1,0.05,0.09,0.09,0.11],0.95,1,[0.4,0.02,0.05]],
["b11-fastigial-nucleus","Fastigial nucleus","deep nuclei",0xe8d84a,"e",[0.2,-0.1,0.05,0.1,0.1,0.12],0.95,1,[0.2,0.03,0.05]],
["b11-superior-cerebellar-peduncle","Superior cerebellar peduncle","peduncles",0x3cd6a0,"t",[[[0.85,-0.1,0.0],[0.55,-0.1,-0.5],[0.25,-0.15,-1.1]]],0.95,1,[0.55,0.02,-0.5],0.07],
["b11-middle-cerebellar-peduncle","Middle cerebellar peduncle","peduncles",0x4a86e8,"t",[[[1.3,-0.2,0.2],[1.6,-0.3,-0.4],[1.7,-0.35,-1.0]]],0.95,1,[1.6,-0.18,-0.4],0.12],
["b11-inferior-cerebellar-peduncle","Inferior cerebellar peduncle","peduncles",0xc058d6,"t",[[[0.4,-0.2,0.2],[0.3,-0.4,-0.3],[0.25,-0.6,-0.9]]],0.95,1,[0.3,-0.28,-0.3],0.08],
["b11-primary-fissure","Primary fissure","fissures",0xffffff,"t",[[[-1.3,0.28,-0.15],[0,0.32,-0.15],[1.3,0.28,-0.15]]],0.9,1,[0,0.44,-0.15],0.02],
["b11-horizontal-fissure","Horizontal fissure","fissures",0xdddddd,"t",[[[1.65,0.1,0.6],[1.4,0.25,0.8]]],0.9,0,0,0.02]
];
EYX.N.bscereb=['Cerebellum: lobes, nuclei and peduncles',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0,0.25,{op:.06,s:[2.3,0.8,1.9]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bcsh=true;
 EYX.btn.bcshb=b=>{EYX.bcsh=!EYX.bcsh;shell.material.opacity=EYX.bcsh?.06:.01;b.textContent=EYX.bcsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bcsh)};
 return {t:'Cerebellum: lobes, nuclei and peduncles',s:'Top view, anterior at top | cortex translucent | red/orange/yellow = deep nuclei (dentate to fastigial)',rd:6,rm:9,cam:[0, 1.1],tg:[0, 0, 0.2],ex:'<button id="bcshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cerebellum: lobes, nuclei and peduncles (schematic)','bscereb',0xf2d24a,'Lobes, vermis, deep nuclei and the three cerebellar peduncles');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b11-anterior-lobe-of-cerebellum", "b11-cerebellar-hemisphere", "b11-cerebellar-tonsil", "b11-cerebellar-vermis", "b11-dentate-nucleus", "b11-emboliform-nucleus", "b11-fastigial-nucleus", "b11-flocculonodular-lobe", "b11-flocculus", "b11-globose-nucleus", "b11-horizontal-fissure", "b11-inferior-cerebellar-peduncle", "b11-middle-cerebellar-peduncle", "b11-nodule-of-vermis", "b11-posterior-lobe-of-cerebellum", "b11-primary-fissure", "b11-superior-cerebellar-peduncle"].map(id=>({id:id,status:'m',node:'bscereb'})))}}catch(e){console.warn('s11-cerebellum-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s11-cerebellum-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bscereb;if(!N||typeof N[1]!=='function')return console.warn('s11-cerebellum-3d.js: bscereb scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b11-lingula-of-vermis","Lingula of vermis","vermis lobules",0xf2e08a,"e",[0.0,0.32,-0.66,0.1,0.05,0.08],0.9,0,0],
["b11-central-lobule","Central lobule","vermis lobules",0xf6d870,"e",[0.0,0.31,-0.5,0.12,0.06,0.1],0.9,1,[0.16,0.45,-0.5]],
["b11-culmen","Culmen","vermis lobules",0xf2c85a,"e",[0.0,0.32,-0.3,0.14,0.07,0.12],0.9,1,[0.18,0.47,-0.3]],
["b11-declive","Declive","vermis lobules",0xe8b84a,"e",[0.0,0.3,-0.05,0.14,0.07,0.12],0.9,0,0],
["b11-folium-of-vermis","Folium of vermis","vermis lobules",0xe8b03a,"e",[0.0,0.28,0.16,0.13,0.06,0.1],0.9,0,0],
["b11-tuber-of-vermis","Tuber of vermis","vermis lobules",0xd8a02a,"e",[0.0,0.26,0.36,0.13,0.06,0.12],0.9,0,0],
["b11-pyramis-of-vermis","Pyramis of vermis","vermis lobules",0xc8901a,"e",[0.0,0.2,0.6,0.12,0.06,0.12],0.9,0,0],
["b11-uvula-of-vermis","Uvula of vermis","vermis lobules",0xb8800a,"e",[0.0,0.1,0.86,0.1,0.07,0.1],0.9,0,0],
["b11-quadrangular-lobule","Quadrangular lobule","hemisphere lobules",0x7ab8f0,"e",[1.0,0.25,-0.35,0.3,0.1,0.25],0.7,1,[1.35,0.42,-0.35]],
["b11-simple-lobule","Simple lobule","hemisphere lobules",0x6aa8e8,"e",[1.05,0.22,-0.05,0.3,0.1,0.22],0.7,0,0],
["b11-superior-semilunar-lobule","Superior semilunar lobule","hemisphere lobules",0x6fe0a0,"e",[1.2,0.2,0.3,0.32,0.1,0.25],0.7,1,[1.55,0.38,0.3]],
["b11-inferior-semilunar-lobule","Inferior semilunar lobule","hemisphere lobules",0x56c26a,"e",[1.3,0.15,0.66,0.3,0.1,0.25],0.7,0,0],
["b11-biventer-lobule","Biventer lobule","hemisphere lobules",0x3cc4a0,"e",[1.15,0.1,0.96,0.28,0.1,0.22],0.7,0,0],
["b11-gracile-lobule","Gracile lobule","hemisphere lobules",0x2aa880,"e",[0.9,0.05,1.12,0.22,0.09,0.18],0.7,0,0],
["b11-ansiform-lobule","Ansiform lobule","hemisphere lobules",0x4aa8e8,"e",[1.15,0.2,0.5,0.34,0.1,0.45],0.45,1,[1.5,0.34,0.5]],
["b11-paraflocculus","Paraflocculus","hemisphere lobules",0xe86f9a,"e",[1.45,-0.1,0.3,0.18,0.14,0.2],0.9,0,0],
["b11-interposed-nuclei","Interposed nuclei","deep nuclei",0xe8a03a,"e",[0.48,-0.1,0.05,0.13,0.1,0.14],0.95,1,[0.48,0.08,0.05]],
["b11-cerebellar-cortex","Cerebellar cortex","cerebellar cortex",0x56c26a,"e",[0.9,0.05,0.3,0.75,0.28,0.9],0.18,0,0],
["b11-cerebellar-white-matter","Cerebellar white matter","cerebellar white matter",0xf2f2f2,"e",[0.85,0.0,0.2,0.55,0.18,0.7],0.3,1,[0.85,-0.2,0.6]],
["b11-restiform-body","Restiform body","peduncles",0xc058d6,"t",[[[0.45,-0.25,0.1],[0.38,-0.38,-0.2],[0.3,-0.5,-0.5]]],0.95,1,[0.5,-0.42,-0.2],0.05],
["b11-juxtarestiform-body","Juxtarestiform body","peduncles",0xb048c6,"t",[[[0.36,-0.2,0.15],[0.3,-0.32,-0.15],[0.25,-0.45,-0.48]]],0.9,0,0,0.03],
["b11-uncinate-fasciculus-of-cerebellum","Uncinate fasciculus of cerebellum","peduncles",0x9a6fd0,"t",[[[0.7,-0.15,-0.2],[0.5,-0.22,-0.55],[0.3,-0.28,-0.9],[0.2,-0.3,-1.05]]],0.9,0,0,0.04],
["b11-posterolateral-fissure","Posterolateral fissure","fissures",0xffffff,"t",[[[-1.3,-0.1,-0.45],[0.0,-0.06,-0.4],[1.3,-0.1,-0.45]]],0.9,1,[0.0,-0.2,-0.4],0.02],
["b11-precentral-fissure","Precentral fissure","fissures",0xf2f2f2,"t",[[[-1.2,0.3,-0.58],[0.0,0.33,-0.56],[1.2,0.3,-0.58]]],0.9,0,0,0.018],
["b11-preculminate-fissure","Preculminate fissure","fissures",0xeeeeee,"t",[[[-1.2,0.32,-0.42],[0.0,0.33,-0.4],[1.2,0.32,-0.42]]],0.9,0,0,0.018],
["b11-postclival-fissure","Postclival fissure","fissures",0xe8e8e8,"t",[[[-1.2,0.3,-0.18],[0.0,0.31,-0.16],[1.2,0.3,-0.18]]],0.9,0,0,0.018],
["b11-prepyramidal-fissure","Prepyramidal fissure","fissures",0xdddddd,"t",[[[-1.2,0.2,0.48],[0.0,0.22,0.5],[1.2,0.2,0.48]]],0.9,0,0,0.018],
["b11-secondary-fissure","Secondary fissure","fissures",0xcccccc,"t",[[[-1.1,0.12,0.76],[0.0,0.14,0.78],[1.1,0.12,0.76]]],0.9,0,0,0.018],
["b11-cerebellar-glomerulus","Cerebellar glomerulus","cerebellar microcircuit",0xe86f9a,"e",[0.9,0.02,0.36,0.05,0.04,0.05],0.95,0,0],
["b11-climbing-fibre-system","Climbing fibre system","cerebellar microcircuit",0xf26a5a,"t",[[[0.3,-0.2,-0.6],[0.55,-0.1,-0.25],[0.8,0.0,0.05],[0.95,0.06,0.35]]],0.9,1,[0.6,-0.1,-0.2],0.02],
["b11-mossy-fibre-system","Mossy fibre system","cerebellar microcircuit",0x56c26a,"t",[[[0.35,-0.25,-0.5],[0.6,-0.12,-0.15],[0.85,0.0,0.15],[1.0,0.05,0.4]]],0.9,1,[0.7,-0.05,-0.05],0.022],
["b11-parallel-fibres","Parallel fibres","cerebellar microcircuit",0xf2d24a,"t",[[[0.7,0.1,0.26],[0.95,0.1,0.32],[1.2,0.09,0.42],[1.32,0.08,0.5]]],0.9,0,0,0.015],
["b11-purkinje-cell-axon","Purkinje cell axon","cerebellar microcircuit",0xc058d6,"t",[[[1.0,0.08,0.42],[0.95,0.03,0.3],[0.85,-0.02,0.2],[0.7,-0.06,0.1]]],0.9,0,0,0.015],
["b11-basket-cells","Basket cells","cerebellar microcircuit",0x9a6fd0,"e",[0.95,0.06,0.3,0.04,0.03,0.04],0.95,0,0],
["b11-stellate-cells","Stellate cells","cerebellar microcircuit",0x7a58b0,"e",[0.9,0.1,0.42,0.035,0.03,0.035],0.95,0,0],
["b11-golgi-cells","Golgi cells","cerebellar microcircuit",0x3cd6a0,"e",[1.0,0.02,0.28,0.04,0.03,0.04],0.95,0,0],
["b11-unipolar-brush-cells","Unipolar brush cells","cerebellar microcircuit",0x8ae8b0,"e",[1.06,0.0,0.46,0.03,0.025,0.03],0.95,0,0],
["b11-granule-cells","Granule cells","cerebellar microcircuit",0x4aa8e8,"e",[1.0,0.0,0.34,0.12,0.05,0.14],0.85,1,[1.2,0.16,0.34]],
["b11-bergmann-glia","Bergmann glia","cerebellar microcircuit",0xf6e7a0,"e",[0.95,0.07,0.24,0.05,0.06,0.05],0.9,0,0]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b11-lingula-of-vermis","b11-central-lobule","b11-culmen","b11-declive","b11-folium-of-vermis","b11-tuber-of-vermis","b11-pyramis-of-vermis","b11-uvula-of-vermis","b11-quadrangular-lobule","b11-simple-lobule","b11-superior-semilunar-lobule","b11-inferior-semilunar-lobule","b11-biventer-lobule","b11-gracile-lobule","b11-ansiform-lobule","b11-paraflocculus","b11-interposed-nuclei","b11-cerebellar-cortex","b11-cerebellar-white-matter","b11-restiform-body","b11-juxtarestiform-body","b11-uncinate-fasciculus-of-cerebellum","b11-posterolateral-fissure","b11-precentral-fissure","b11-preculminate-fissure","b11-postclival-fissure","b11-prepyramidal-fissure","b11-secondary-fissure","b11-cerebellar-glomerulus","b11-climbing-fibre-system","b11-mossy-fibre-system","b11-parallel-fibres","b11-purkinje-cell-axon","b11-basket-cells","b11-stellate-cells","b11-golgi-cells","b11-unipolar-brush-cells","b11-granule-cells","b11-bergmann-glia"].map(id=>({id:id,status:'m',node:'bscereb'})))}}catch(e){console.warn('s11-cerebellum-3d.js: define failed (additions)',e)}
})();
})();
