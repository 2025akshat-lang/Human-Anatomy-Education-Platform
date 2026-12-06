/* Human Atlas - BRAIN v2.2 SCENE: Cortical layers and columns (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bslayers + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s03-cortical-layers-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b03-layer-i-of-cortex","Layer I of cortex","molecular layer",0xe8d84a,"e",[0,2.0,0,1.0,0.12,0.5],0.7,1,[0,2.15,0]],
["b03-layer-ii-of-cortex","Layer II of cortex","external granular",0xf2a03c,"e",[0,1.6,0,1.0,0.12,0.5],0.8,1,[0,1.75,0]],
["b03-layer-iii-of-cortex","Layer III of cortex","external pyramidal",0xe8863a,"e",[0,1.05,0,1.0,0.3,0.5],0.8,1,[0,1.34,0]],
["b03-layer-iv-of-cortex","Layer IV of cortex","internal granular",0x56c26a,"e",[0,0.55,0,1.0,0.15,0.5],0.85,1,[0,0.72,0]],
["b03-layer-v-of-cortex","Layer V of cortex","internal pyramidal",0x4a86e8,"e",[0,0.05,0,1.0,0.25,0.5],0.8,1,[0,0.3,0]],
["b03-layer-vi-of-cortex","Layer VI of cortex","multiform",0x9a6fd0,"e",[0,-0.55,0,1.0,0.3,0.5],0.8,1,[0,-0.26,0]],
[null,"Cerebral white matter (context)","white matter",0xf2f2f2,"e",[0,-1.1,0,1.0,0.2,0.5],0.5,0,0],
["b03-betz-cell-layer","Betz cell layer","motor cortex only",0xe84a4a,"e",[-0.4,0.1,0.1,0.1,0.1,0.1],0.95,1,[-0.4,0.23,0.1]],
["b03-cortical-minicolumn","Cortical minicolumn","column",0xffffff,"t",[[[0.55,1.9,0],[0.55,0.0,0],[0.55,-0.6,0]]],0.35,1,[0.55,0.12,0],0.07],
["b03-baillarger-outer-band","Baillarger outer band","myelinated bands",0xf2d24a,"t",[[[-1.0,0.55,0.55],[1.0,0.55,0.55]]],0.9,1,[1.0,0.67,0.55],0.03],
["b03-baillarger-inner-band","Baillarger inner band","myelinated bands",0xf2f2f2,"t",[[[-1.0,0.08,0.55],[1.0,0.08,0.55]]],0.9,1,[1.0,0.2,0.55],0.03],
["b03-stria-of-gennari","Stria of Gennari","myelinated bands",0xe8863a,"t",[[[-1.0,0.5,0.6],[1.0,0.5,0.6]]],0.9,0,0,0.025],
["b03-purkinje-cell-layer","Purkinje cell layer","cerebellar cortex",0xc058d6,"e",[1.7,0.9,0,0.2,0.04,0.2],0.92,1,[1.7,0.98,0]],
["b03-cerebellar-molecular-layer","Cerebellar molecular layer","cerebellar cortex",0xf2d24a,"e",[1.7,1.4,0,0.5,0.3,0.3],0.5,0,[1.7,1.69,0]],
["b03-cerebellar-granular-layer","Cerebellar granular layer","cerebellar cortex",0x56c26a,"e",[1.7,0.4,0,0.5,0.3,0.3],0.5,0,[1.7,0.69,0]],
["b03-dentate-granular-layer","Dentate granular layer","hippocampus",0x3cc4d6,"e",[-1.7,0.9,0,0.4,0.1,0.3],0.92,1,[-1.7,1.03,0]],
["b03-hippocampal-pyramidal-layer","Hippocampal pyramidal layer","hippocampus",0xe86f9a,"e",[-1.7,0.4,0,0.4,0.1,0.3],0.92,1,[-1.7,0.53,0]],
["b03-hippocampal-molecular-layer","Hippocampal molecular layer","hippocampus",0xe8d84a,"e",[-1.7,1.4,0,0.4,0.1,0.3],0.92,0,[-1.7,1.53,0]]
];
EYX.N.bslayers=['Cortical layers and columns',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.45,0,{op:.06,s:[2.3,1.9,0.8]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.blysh=true;
 EYX.btn.blyshb=b=>{EYX.blysh=!EYX.blysh;shell.material.opacity=EYX.blysh?.06:.01;b.textContent=EYX.blysh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.blysh)};
 return {t:'Cortical layers and columns',s:'Front view, pial surface at top | centre = neocortical layers I to VI | right = cerebellar | left = hippocampal layers',rd:8,rm:11,cam:[0, 0.12],tg:[0, 0.5, 0],ex:'<button id="blyshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cortical layers and columns (schematic)','bslayers',0xe8d84a,'Neocortical layers I-VI, minicolumn, myelinated bands, cerebellar and hippocampal layers');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b03-baillarger-inner-band", "b03-baillarger-outer-band", "b03-betz-cell-layer", "b03-cerebellar-granular-layer", "b03-cerebellar-molecular-layer", "b03-cortical-minicolumn", "b03-dentate-granular-layer", "b03-hippocampal-molecular-layer", "b03-hippocampal-pyramidal-layer", "b03-layer-i-of-cortex", "b03-layer-ii-of-cortex", "b03-layer-iii-of-cortex", "b03-layer-iv-of-cortex", "b03-layer-v-of-cortex", "b03-layer-vi-of-cortex", "b03-purkinje-cell-layer", "b03-stria-of-gennari"].map(id=>({id:id,status:'m',node:'bslayers'})))}}catch(e){console.warn('s03-cortical-layers-3d.js define failed',e)}
})();
