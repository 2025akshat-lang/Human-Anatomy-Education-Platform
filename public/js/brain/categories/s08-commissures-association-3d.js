/* Human Atlas - BRAIN v2.2 SCENE: Commissures and association tracts (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bscomm + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s08-commissures-association-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b08-rostrum-of-corpus-callosum","Rostrum of corpus callosum","callosum",0xe84a4a,"t",[[[0,0.55,-1.4],[0,0.7,-1.5]]],0.95,0,[0,0.82,-1.5],0.1],
["b08-genu-of-corpus-callosum","Genu of corpus callosum","callosum",0xe8863a,"t",[[[0,0.7,-1.5],[0,1.15,-1.5],[0,1.35,-1.1]]],0.95,1,[0,1.27,-1.5],0.12],
["b08-body-of-corpus-callosum","Body of corpus callosum","callosum",0xf2d24a,"t",[[[0,1.35,-1.1],[0,1.55,-0.2],[0,1.5,0.6]]],0.95,1,[0,1.67,-0.2],0.12],
["b08-splenium-of-corpus-callosum","Splenium of corpus callosum","callosum",0x56c26a,"t",[[[0,1.5,0.6],[0,1.3,1.1],[0,1.0,1.2]]],0.95,1,[0,1.42,1.1],0.14],
["b08-forceps-minor","Forceps minor","callosal radiations",0xe8863a,"t",[[[0,1.15,-1.5],[0.8,1.4,-1.9],[1.4,1.2,-2.1]]],0.95,0,[0.8,1.52,-1.9],0.05],
["b08-forceps-major","Forceps major","callosal radiations",0x56c26a,"t",[[[0,1.2,1.2],[0.8,1.1,1.8],[1.3,0.8,2.2]]],0.95,0,[0.8,1.22,1.8],0.05],
["b08-anterior-commissure","Anterior commissure","commissures",0xc058d6,"t",[[[1.4,-0.1,-0.9],[0.5,-0.05,-0.8],[0,0,-0.75],[-0.5,-0.05,-0.8],[-1.4,-0.1,-0.9]]],0.95,1,[0,0.12,-0.75],0.05],
["b08-posterior-commissure","Posterior commissure","commissures",0x4aa8e8,"e",[0,0.5,0.95,0.1,0.06,0.08],0.92,1,[0,0.6,0.95]],
["b08-habenular-commissure","Habenular commissure","commissures",0x9a6fd0,"e",[0,0.75,0.8,0.08,0.06,0.08],0.92,0,[0,0.85,0.8]],
["b08-commissure-of-fornix","Commissure of fornix","commissures",0xf0c040,"t",[[[0.3,1.0,0.9],[0,0.95,0.9],[-0.3,1.0,0.9]]],0.95,0,[0,1.07,0.9],0.04],
["b08-arcuate-fasciculus","Arcuate fasciculus","association tracts",0x3cc4d6,"t",[[[1.5,0.4,-1.2],[1.8,1.0,-0.4],[1.8,1.1,0.4],[1.6,0.4,0.9],[1.5,-0.5,0.7]]],0.95,1,[1.8,1.22,0.4],0.06],
["b08-superior-longitudinal-fasciculus-ii","Superior longitudinal fasciculus II","association tracts",0x3a6fd0,"t",[[[1.5,1.1,-1.6],[1.7,1.2,0],[1.5,1.0,1.5]]],0.95,1,[1.7,1.32,0],0.05],
["b08-inferior-longitudinal-fasciculus","Inferior longitudinal fasciculus","association tracts",0xf26a5a,"t",[[[1.5,-0.6,-0.9],[1.8,-0.3,0.2],[1.5,0.2,1.5]]],0.95,1,[1.8,-0.18,0.2],0.05],
["b08-inferior-fronto-occipital-fasciculus","Inferior fronto-occipital fasciculus","association tracts",0xe8d84a,"t",[[[1.2,0.3,-1.6],[1.4,0,-0.3],[1.3,0.1,0.6],[1.1,0.4,1.7]]],0.95,1,[1.3,0.22,0.6],0.05],
["b08-uncinate-fasciculus","Uncinate fasciculus","association tracts",0x56c26a,"t",[[[1.3,0.2,-1.4],[1.2,-0.1,-0.9],[1.5,-0.5,-0.8],[1.5,-0.7,-0.4]]],0.95,1,[1.5,-0.38,-0.8],0.05],
["b08-cingulum-bundle","Cingulum bundle","association tracts",0x49d17a,"t",[[[0.5,0.3,-1.3],[0.5,1.0,-1.4],[0.5,1.2,-0.3],[0.55,1.0,0.9],[0.8,0.1,1.2],[1.1,-0.5,0.8]]],0.95,1,[0.55,1.12,0.9],0.045],
["b08-frontal-aslant-tract","Frontal aslant tract","association tracts",0xc9a4f0,"t",[[[1.4,1.2,-1.1],[1.45,0.7,-1.6]]],0.95,0,[1.45,0.82,-1.6],0.04],
["b08-claustrum","Claustrum","capsules",0xe86f9a,"e",[1.55,0.0,-0.3,0.05,0.45,0.8],0.5,0,[1.55,0.41,-0.3]]
];
EYX.N.bscomm=['Commissures and association tracts',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.7,0.4,0,{op:.06,s:[2.0,1.9,2.6]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bmsh=true;
 EYX.btn.bmshb=b=>{EYX.bmsh=!EYX.bmsh;shell.material.opacity=EYX.bmsh?.06:.01;b.textContent=EYX.bmsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bmsh)};
 return {t:'Commissures and association tracts',s:'Right side, anterior left | callosum parts in warm colours | blue/green/yellow = association bundles',rd:8,rm:11,cam:[-1.45, 0.2],tg:[0.6, 0.5, 0],ex:'<button id="bmshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Commissures and association tracts (schematic)','bscomm',0xe84a4a,'Corpus callosum parts, anterior and posterior commissures, arcuate, longitudinal and uncinate fasciculi, cingulum');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b08-anterior-commissure", "b08-arcuate-fasciculus", "b08-body-of-corpus-callosum", "b08-cingulum-bundle", "b08-claustrum", "b08-commissure-of-fornix", "b08-forceps-major", "b08-forceps-minor", "b08-frontal-aslant-tract", "b08-genu-of-corpus-callosum", "b08-habenular-commissure", "b08-inferior-fronto-occipital-fasciculus", "b08-inferior-longitudinal-fasciculus", "b08-posterior-commissure", "b08-rostrum-of-corpus-callosum", "b08-splenium-of-corpus-callosum", "b08-superior-longitudinal-fasciculus-ii", "b08-uncinate-fasciculus"].map(id=>({id:id,status:'m',node:'bscomm'})))}}catch(e){console.warn('s08-commissures-association-3d.js define failed',e)}
})();
