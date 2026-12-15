/* Human Atlas - BRAIN v2.2 SCENE: Epithalamus: pineal and habenula (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsepi + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s23-epithalamus-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b23-pinealocytes","Pinealocytes","pineal gland",0xe86f9a,"e",[0,0.15,1.0,0.2,0.18,0.22],0.92,1,[0,0.34,1.0]],
["b23-pineal-stalk","Pineal stalk","pineal gland",0xf2a03c,"t",[[[0,0.2,0.8],[0,0.45,0.55]]],0.95,1,[0,0.57,0.55],0.05],
["b23-medial-habenular-nucleus","Medial habenular nucleus","habenula",0x4a86e8,"e",[0.3,0.55,0.35,0.1,0.1,0.15],0.92,1,[0.3,0.68,0.35]],
["b23-lateral-habenular-nucleus","Lateral habenular nucleus","habenula",0x2f5cd0,"e",[0.5,0.55,0.35,0.1,0.1,0.15],0.92,1,[0.5,0.68,0.35]],
["b22-stria-medullaris-thalami","Stria medullaris thalami","habenular input",0x56c26a,"t",[[[0.4,0.4,-1.2],[0.4,0.5,-0.5],[0.35,0.55,0.2]]],0.95,1,[0.4,0.62,-0.5],0.04],
["b23-fasciculus-retroflexus","Fasciculus retroflexus","habenular output",0xe84a4a,"t",[[[0.4,0.5,0.4],[0.2,0,0.5],[0.1,-0.5,0.35],[0,-0.8,0.2]]],0.95,1,[0.1,-0.38,0.35],0.04],
["b22-habenulointerpeduncular-tract","Habenulointerpeduncular tract","habenular output",0xf26a5a,"e",[0,-0.85,0.2,0.07,0.12,0.07],0.92,0,0],
["b23-subcommissural-organ","Subcommissural organ","ependymal organ",0xc058d6,"e",[0,0.45,0.9,0.12,0.08,0.08],0.92,1,[0,0.56,0.9]],
[null,"Cerebral aqueduct (context)","landmark",0x7adbe8,"t",[[[0,0.35,0.9],[0,-0.2,1.1],[0,-0.7,1.3]]],0.5,0,0,0.03],
["b08-habenular-commissure","Habenular commissure","habenular input",0x9a6fd0,"t",[[[0.3,0.55,0.4],[0,0.6,0.5],[-0.3,0.55,0.4]]],0.95,0,0,0.03]
];
EYX.N.bsepi=['Epithalamus: pineal and habenula',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.25,-0.1,0.35,{op:.06,s:[0.6,1.0,1.7]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bepsh=true;
 EYX.btn.bepshb=b=>{EYX.bepsh=!EYX.bepsh;shell.material.opacity=EYX.bepsh?.06:.01;b.textContent=EYX.bepsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bepsh)};
 return {t:'Epithalamus: pineal and habenula',s:'Right side, anterior left | pink/orange = pineal | blue = habenula | green and red = input and output tracts',rd:4.2,rm:6.5,cam:[-1.45, 0.2],tg:[0.2, 0.0, 0.3],ex:'<button id="bepshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Epithalamus: pineal and habenula (schematic)','bsepi',0xe86f9a,'Pineal gland, habenular nuclei, stria medullaris, fasciculus retroflexus, subcommissural organ');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b22-habenulointerpeduncular-tract","b22-stria-medullaris-thalami","b23-fasciculus-retroflexus","b23-lateral-habenular-nucleus","b23-medial-habenular-nucleus","b23-pineal-stalk","b23-pinealocytes","b23-subcommissural-organ"].map(id=>({id:id,status:'m',node:'bsepi'})))}}catch(e){console.warn('s23-epithalamus-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s23-epithalamus-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsepi;if(!N||typeof N[1]!=='function')return console.warn('s23-epithalamus-3d.js: bsepi scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b23-pineal-glial-cells","Pineal glial cells","pineal gland",0xf6e7a0,"e",[0.15,0.1,1.05,0.05,0.05,0.06],0.9,1,[0.26,0.22,1.05]],
["b23-habenula","Habenula","habenula",0x6a9ae8,"e",[0.4,0.55,0.35,0.15,0.1,0.18],0.55,1,[0.55,0.72,0.35]],
["b23-epithalamus","Epithalamus","epithalamus",0xc0a0e8,"e",[0.2,0.4,0.7,0.35,0.2,0.5],0.22,1,[0.3,0.68,0.7]]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b23-pineal-glial-cells","b23-habenula","b23-epithalamus"].map(id=>({id:id,status:'m',node:'bsepi'})))}}catch(e){console.warn('s23-epithalamus-3d.js: define failed (additions)',e)}
})();
})();
