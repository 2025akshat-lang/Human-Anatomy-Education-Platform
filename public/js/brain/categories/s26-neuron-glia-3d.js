/* Human Atlas - BRAIN v2.2 SCENE: Neuron, glia and synapse (cell scale) (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bscell + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s26-neuron-glia-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b26-pyramidal-neuron","Pyramidal neuron","neuron soma",0xe8863a,"e",[0,0.6,0,0.35,0.3,0.3],0.92,1,[0,0.89,0]],
["b26-dendritic-shaft","Dendritic shaft","dendrites",0xf2a03c,"t",[[[0,0.9,0],[0,1.5,0],[0,2.1,0]]],0.95,1,[0,1.62,0],0.07],
["b26-dendritic-spine","Dendritic spine","dendrites",0xe8d84a,"t",[[[0.05,1.3,0],[0.28,1.38,0]]],0.95,1,[0.28,1.5,0],0.025],
["b26-axon-hillock","Axon hillock","axon",0xf26a5a,"t",[[[0,0.35,0],[0,0.15,0]]],0.95,1,[0,0.27,0],0.09],
["b26-axon-initial-segment","Axon initial segment","axon",0xe84a4a,"t",[[[0,0.15,0],[0,-0.3,0]]],0.95,1,[0,-0.18,0],0.045],
["b26-myelin-sheath","Myelin sheath","axon",0xf2f2f2,"t",[[[0,-0.5,0],[0,-0.9,0]]],0.85,1,[0,-0.78,0],0.12],
["b26-node-of-ranvier","Node of Ranvier","axon",0x3cd6a0,"t",[[[0,-0.9,0],[0,-1.0,0]]],1,1,[0,-0.88,0],0.05],
["b26-internode","Internode","axon",0xf2f2f2,"t",[[[0,-1.0,0],[0,-1.6,0]]],0.85,0,[0,-1.48,0],0.12],
["b26-synaptic-bouton","Synaptic bouton","synapse",0x4aa8e8,"e",[0,-2.0,0,0.16,0.11,0.16],0.92,1,[0,-1.86,0]],
["b26-postsynaptic-density","Postsynaptic density","synapse",0x9a6fd0,"e",[0,-2.35,0,0.18,0.04,0.18],0.92,1,[0,-2.27,0]],
["b26-synaptic-cleft","Synaptic cleft","synapse",0xffffff,"e",[0,-2.2,0,0.2,0.02,0.2],0.3,1,[0,-2.13,0]],
["b26-astrocyte","Astrocyte","glia",0x56c26a,"e",[1.5,0.5,0,0.35,0.35,0.35],0.8,1,[1.5,0.83,0]],
["b26-oligodendrocyte","Oligodendrocyte","glia",0xf2d24a,"e",[-0.8,-0.7,0,0.2,0.2,0.2],0.9,1,[-0.8,-0.49,0]],
["b26-microglia","Microglia","glia",0xe84a4a,"e",[-1.5,0.9,0,0.15,0.15,0.15],0.9,1,[-1.5,1.07,0]],
["b26-ependymal-cell","Ependymal cell","glia",0x7adbe8,"e",[1.8,-1.3,0,0.2,0.25,0.2],0.92,1,[1.8,-1.05,0]],
["b26-blood-brain-barrier-endothelium","Blood-brain barrier endothelium","vascular unit",0xe8506a,"e",[2.4,-0.3,0,0.2,1.4,0.2],0.6,1,[2.4,0.87,0]],
["b26-pericyte","Pericyte","vascular unit",0xc058d6,"e",[2.25,-0.2,0,0.1,0.1,0.1],0.92,1,[2.25,-0.07,0]],
["b26-perineuronal-net","Perineuronal net","extracellular matrix",0x3cc4d6,"e",[0,0.6,0,0.5,0.45,0.45],0.15,0,[0,1.01,0]]
];
EYX.N.bscell=['Neuron, glia and synapse (cell scale)',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.3,-0.3,0,{op:.06,s:[2.9,2.8,0.8]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bgsh=true;
 EYX.btn.bgshb=b=>{EYX.bgsh=!EYX.bgsh;shell.material.opacity=EYX.bgsh?.06:.01;b.textContent=EYX.bgsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bgsh)};
 return {t:'Neuron, glia and synapse (cell scale)',s:'Front view | orange = neuron | green/yellow/red = glia | blue and purple = synapse | schematic, enlarged',rd:9,rm:12,cam:[0, 0.1],tg:[0.3, -0.2, 0],ex:'<button id="bgshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Neuron, glia and synapse (cell scale) (schematic)','bscell',0xe8863a,'Pyramidal neuron, axon segments, myelin, synapse, astrocyte, oligodendrocyte, microglia');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b26-astrocyte", "b26-axon-hillock", "b26-axon-initial-segment", "b26-blood-brain-barrier-endothelium", "b26-dendritic-shaft", "b26-dendritic-spine", "b26-ependymal-cell", "b26-internode", "b26-microglia", "b26-myelin-sheath", "b26-node-of-ranvier", "b26-oligodendrocyte", "b26-pericyte", "b26-perineuronal-net", "b26-postsynaptic-density", "b26-pyramidal-neuron", "b26-synaptic-bouton", "b26-synaptic-cleft"].map(id=>({id:id,status:'m',node:'bscell'})))}}catch(e){console.warn('s26-neuron-glia-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s26-neuron-glia-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bscell;if(!N||typeof N[1]!=='function')return console.warn('s26-neuron-glia-3d.js: bscell scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b26-spiny-stellate-neuron","Spiny stellate neuron","cortical interneuron",0xe8a03a,"e",[-1.8,1.5,0.1,0.18,0.16,0.14],0.92,1,[-1.8,1.72,0.1]],
["b26-martinotti-cell","Martinotti cell","cortical interneuron",0xf2b84a,"e",[-1.2,1.7,0.15,0.15,0.14,0.12],0.92,0,0],
["b26-chandelier-cell","Chandelier cell","cortical interneuron",0xf6c85a,"e",[-0.6,1.75,0.15,0.16,0.14,0.12],0.92,0,0],
["b26-basket-interneuron","Basket interneuron","cortical interneuron",0xf2d24a,"e",[0.9,1.6,0.15,0.2,0.18,0.16],0.92,1,[0.9,1.84,0.15]],
["b26-double-bouquet-cell","Double bouquet cell","cortical interneuron",0xe8c84a,"e",[1.5,1.7,0.2,0.15,0.14,0.12],0.92,0,0],
["b26-neurogliaform-cell","Neurogliaform cell","cortical interneuron",0xd8b83a,"e",[2.0,1.6,0.2,0.18,0.16,0.16],0.92,0,0],
["b26-cajal-retzius-cell","Cajal-Retzius cell","cortical neuron",0xf6e7a0,"e",[-1.8,0.9,0.3,0.16,0.12,0.12],0.92,1,[-1.8,1.08,0.3]],
["b26-von-economo-neuron","Von Economo neuron","cortical neuron",0xe86f9a,"e",[-1.3,0.3,0.3,0.2,0.32,0.16],0.92,1,[-1.3,0.68,0.3]],
["b26-betz-cell","Betz cell","cortical neuron",0xe84a4a,"e",[1.9,0.7,0.3,0.26,0.3,0.2],0.92,1,[1.9,1.06,0.3]],
["b26-bipolar-neuron","Bipolar neuron","neuron shape",0x4aa8e8,"e",[-2.0,-0.2,0.3,0.14,0.14,0.12],0.92,0,0],
["b26-multipolar-neuron","Multipolar neuron","neuron shape",0x3a88d0,"e",[-1.2,-0.4,0.3,0.2,0.18,0.18],0.92,0,0],
["b26-unipolar-brush-cell","Unipolar brush cell","neuron shape",0x56c26a,"e",[1.0,-0.2,0.35,0.14,0.12,0.12],0.92,0,0],
["b26-purkinje-neuron","Purkinje neuron","neuron shape",0xc058d6,"e",[1.6,0.1,0.35,0.22,0.18,0.16],0.92,1,[1.6,0.34,0.35]],
["b26-golgi-type-i-neuron","Golgi type I neuron","neuron shape",0x9a6fd0,"e",[2.2,0.3,0.4,0.2,0.2,0.16],0.92,0,0],
["b26-golgi-type-ii-neuron","Golgi type II neuron","neuron shape",0x8a5fc0,"e",[2.4,-0.7,0.4,0.14,0.13,0.12],0.92,0,0],
["b26-protoplasmic-astrocyte","Protoplasmic astrocyte","glia",0x6fe0a0,"e",[-1.7,-0.9,0.4,0.26,0.26,0.2],0.85,1,[-1.7,-0.56,0.4]],
["b26-fibrous-astrocyte","Fibrous astrocyte","glia",0x4ac080,"e",[-0.9,-1.2,0.4,0.24,0.24,0.2],0.85,0,0],
["b26-opc-cell","OPC cell","glia",0xe8d84a,"e",[-0.2,-1.0,0.45,0.16,0.16,0.14],0.92,1,[-0.2,-0.78,0.45]],
["b26-tanycyte","Tanycyte","glia",0x7adbe8,"e",[0.5,-1.2,0.45,0.12,0.26,0.1],0.9,0,0],
["b26-radial-glial-cell","Radial glial cell","glia",0x8ae8f0,"e",[1.2,-1.0,0.45,0.12,0.4,0.1],0.9,1,[1.2,-0.52,0.45]],
["b26-perivascular-astrocyte-endfoot","Perivascular astrocyte endfoot","vascular unit",0x56c2a0,"e",[2.4,-1.3,0.45,0.16,0.16,0.14],0.9,0,0],
["b26-presynaptic-terminal","Presynaptic terminal","synapse",0x4aa8e8,"e",[0.4,-1.9,0.4,0.16,0.11,0.14],0.92,1,[0.4,-2.1,0.4]],
["b26-neuropil","Neuropil","neuropil",0x8ad6c0,"e",[0.9,-2.0,0.5,0.4,0.3,0.2],0.2,0,0],
["b26-choroid-plexus-epithelial-cell","Choroid plexus epithelial cell","choroid plexus",0xe8506a,"e",[-1.9,-1.9,0.5,0.2,0.16,0.16],0.92,1,[-1.9,-1.66,0.5]],
["b26-ependymal-cilia","Ependymal cilia","ependyma",0x9ae8f0,"t",[[[-1.5,-1.6,0.5],[-1.4,-1.45,0.5],[-1.33,-1.33,0.5]]],0.9,1,[-1.35,-1.25,0.5],0.015]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b26-spiny-stellate-neuron","b26-martinotti-cell","b26-chandelier-cell","b26-basket-interneuron","b26-double-bouquet-cell","b26-neurogliaform-cell","b26-cajal-retzius-cell","b26-von-economo-neuron","b26-betz-cell","b26-bipolar-neuron","b26-multipolar-neuron","b26-unipolar-brush-cell","b26-purkinje-neuron","b26-golgi-type-i-neuron","b26-golgi-type-ii-neuron","b26-protoplasmic-astrocyte","b26-fibrous-astrocyte","b26-opc-cell","b26-tanycyte","b26-radial-glial-cell","b26-perivascular-astrocyte-endfoot","b26-presynaptic-terminal","b26-neuropil","b26-choroid-plexus-epithelial-cell","b26-ependymal-cilia"].map(id=>({id:id,status:'m',node:'bscell'})))}}catch(e){console.warn('s26-neuron-glia-3d.js: define failed (additions)',e)}
})();
})();
