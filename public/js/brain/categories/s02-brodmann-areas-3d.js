/* Human Atlas - BRAIN v2.2 SCENE: Brodmann areas (lateral map) (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsbrod + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s02-brodmann-areas-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b02-brodmann-area-4","Brodmann area 4","Brodmann map",0xe84a4a,"e",[1.35,0.75,-0.4,0.07,0.5,0.12],0.9,1,[1.35,1.2,-0.4]],
["b02-brodmann-area-6","Brodmann area 6","Brodmann map",0xf2a03c,"e",[1.35,0.85,-0.8,0.07,0.5,0.2],0.9,1,[1.35,1.3,-0.8]],
["b02-brodmann-area-8","Brodmann area 8","Brodmann map",0xf2d24a,"e",[1.35,1.0,-1.2,0.07,0.3,0.2],0.9,1,[1.35,1.29,-1.2]],
["b02-brodmann-area-9","Brodmann area 9","Brodmann map",0x56c26a,"e",[1.35,0.85,-1.55,0.07,0.3,0.22],0.9,1,[1.35,1.14,-1.55]],
["b02-brodmann-area-46","Brodmann area 46","Brodmann map",0x3cd6a0,"e",[1.35,0.5,-1.7,0.07,0.2,0.2],0.9,1,[1.35,0.71,-1.7]],
["b02-brodmann-area-10","Brodmann area 10","Brodmann map",0x7adbe8,"e",[1.35,0.45,-2.0,0.07,0.3,0.12],0.9,1,[1.35,0.74,-2.0]],
["b02-brodmann-area-44","Brodmann area 44","Brodmann map",0x4a86e8,"e",[1.35,0.1,-1.1,0.07,0.14,0.1],0.9,1,[1.35,0.26,-1.1]],
["b02-brodmann-area-45","Brodmann area 45","Brodmann map",0x2f5cd0,"e",[1.35,0.05,-1.4,0.07,0.14,0.12],0.9,1,[1.35,0.21,-1.4]],
["b02-brodmann-area-47","Brodmann area 47","Brodmann map",0x9a6fd0,"e",[1.35,-0.15,-1.65,0.07,0.12,0.14],0.9,1,[1.35,-0.0,-1.65]],
["b02-brodmann-area-3","Brodmann area 3","Brodmann map",0xf26a5a,"e",[1.35,0.8,-0.05,0.07,0.45,0.05],0.9,1,0],
["b02-brodmann-area-1","Brodmann area 1","Brodmann map",0xe86f9a,"e",[1.35,0.8,0.03,0.07,0.45,0.04],0.9,1,0],
["b02-brodmann-area-2","Brodmann area 2","Brodmann map",0xc058d6,"e",[1.35,0.8,0.12,0.07,0.45,0.05],0.9,1,0],
["b02-brodmann-area-5","Brodmann area 5","Brodmann map",0x56c26a,"e",[1.35,1.15,0.45,0.07,0.18,0.16],0.9,1,[1.35,1.34,0.45]],
["b02-brodmann-area-7","Brodmann area 7","Brodmann map",0x3cc4d6,"e",[1.35,1.1,0.7,0.07,0.25,0.2],0.9,1,[1.35,1.35,0.7]],
["b02-brodmann-area-40","Brodmann area 40","Brodmann map",0x4aa8e8,"e",[1.35,0.65,0.6,0.07,0.18,0.2],0.9,1,[1.35,0.84,0.6]],
["b02-brodmann-area-39","Brodmann area 39","Brodmann map",0xe8d84a,"e",[1.35,0.7,1.1,0.07,0.2,0.22],0.9,1,[1.35,0.91,1.1]],
["b02-brodmann-area-19","Brodmann area 19","Brodmann map",0xf2a03c,"e",[1.35,0.7,1.55,0.07,0.3,0.22],0.9,1,[1.35,0.99,1.55]],
["b02-brodmann-area-18","Brodmann area 18","Brodmann map",0xe8863a,"e",[1.35,0.4,1.85,0.07,0.3,0.15],0.9,1,[1.35,0.69,1.85]],
["b02-brodmann-area-17","Brodmann area 17","Brodmann map",0xe84a4a,"e",[1.35,0.2,2.0,0.07,0.15,0.1],0.9,1,[1.35,0.37,2.0]],
["b02-brodmann-area-41","Brodmann area 41","Brodmann map",0x9a6fd0,"e",[1.35,-0.02,-0.25,0.07,0.07,0.1],0.9,1,0],
["b02-brodmann-area-42","Brodmann area 42","Brodmann map",0xc058d6,"e",[1.35,0.05,0.05,0.07,0.06,0.12],0.9,1,0],
["b02-brodmann-area-22","Brodmann area 22","Brodmann map",0xf26a5a,"e",[1.35,-0.25,0.1,0.07,0.1,0.5],0.9,1,[1.35,-0.12,0.1]],
["b02-brodmann-area-21","Brodmann area 21","Brodmann map",0xf2a03c,"e",[1.35,-0.5,0.0,0.07,0.1,0.8],0.9,1,[1.35,-0.37,0.0]],
["b02-brodmann-area-20","Brodmann area 20","Brodmann map",0xe8d84a,"e",[1.35,-0.8,-0.1,0.07,0.08,0.9],0.9,1,[1.35,-0.69,-0.1]],
["b02-brodmann-area-37","Brodmann area 37","Brodmann map",0x56c26a,"e",[1.35,-0.5,1.2,0.07,0.2,0.25],0.9,1,[1.35,-0.29,1.2]],
["b02-brodmann-area-38","Brodmann area 38","Brodmann map",0x7adbe8,"e",[1.35,-0.4,-1.55,0.07,0.15,0.15],0.9,1,[1.35,-0.23,-1.55]],
["b02-brodmann-area-43","Brodmann area 43","Brodmann map",0xb8c0d0,"e",[1.35,0.1,-0.55,0.07,0.08,0.1],0.9,1,0],
["b02-brodmann-area-11","Brodmann area 11","Brodmann map",0x4a86e8,"e",[1.35,-0.25,-1.8,0.07,0.1,0.12],0.9,1,0]
];
EYX.N.bsbrod=['Brodmann areas (lateral map)',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.3,0,{op:.06,s:[1.3,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bbrsh=true;
 EYX.btn.bbrshb=b=>{EYX.bbrsh=!EYX.bbrsh;shell.material.opacity=EYX.bbrsh?.06:.01;b.textContent=EYX.bbrsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bbrsh)};
 return {t:'Brodmann areas (lateral map)',s:'Left of screen = front | tap an area | colours group neighbouring areas (motor, sensory, language, visual)',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[1, 0.35, 0],ex:'<button id="bbrshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Brodmann areas (lateral map) (schematic)','bsbrod',0xe84a4a,'Lateral Brodmann areas: motor, sensory, language, auditory, visual, prefrontal');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b02-brodmann-area-1", "b02-brodmann-area-10", "b02-brodmann-area-11", "b02-brodmann-area-17", "b02-brodmann-area-18", "b02-brodmann-area-19", "b02-brodmann-area-2", "b02-brodmann-area-20", "b02-brodmann-area-21", "b02-brodmann-area-22", "b02-brodmann-area-3", "b02-brodmann-area-37", "b02-brodmann-area-38", "b02-brodmann-area-39", "b02-brodmann-area-4", "b02-brodmann-area-40", "b02-brodmann-area-41", "b02-brodmann-area-42", "b02-brodmann-area-43", "b02-brodmann-area-44", "b02-brodmann-area-45", "b02-brodmann-area-46", "b02-brodmann-area-47", "b02-brodmann-area-5", "b02-brodmann-area-6", "b02-brodmann-area-7", "b02-brodmann-area-8", "b02-brodmann-area-9"].map(id=>({id:id,status:'m',node:'bsbrod'})))}}catch(e){console.warn('s02-brodmann-areas-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s02-brodmann-areas-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsbrod;if(!N||typeof N[1]!=='function')return console.warn('s02-brodmann-areas-3d.js: bsbrod scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b02-brodmann-area-3a","Brodmann area 3a","Brodmann map",0xf68a7a,"e",[1.35,0.8,-0.14,0.07,0.44,0.035],0.9,0,0],
["b02-brodmann-area-3b","Brodmann area 3b","Brodmann map",0xf05a4a,"e",[1.35,0.8,-0.09,0.07,0.44,0.032],0.9,0,0],
["b02-brodmann-area-12","Brodmann area 12","Brodmann map",0x3a76d8,"e",[1.35,-0.3,-1.75,0.07,0.1,0.1],0.9,0,0],
["b02-brodmann-area-48","Brodmann area 48","Brodmann map",0x8ad6c0,"e",[1.3,-0.05,-0.75,0.06,0.08,0.1],0.9,0,0],
["b02-brodmann-area-49","Brodmann area 49","Brodmann map",0x6fc0a8,"e",[1.25,-0.15,0.25,0.06,0.1,0.15],0.9,0,0],
["b02-brodmann-area-50","Brodmann area 50","Brodmann map",0x56a890,"e",[1.35,0.05,-0.45,0.07,0.07,0.1],0.9,0,0],
["b02-brodmann-area-51","Brodmann area 51","Brodmann map",0x3a9078,"e",[1.28,-0.28,-0.15,0.06,0.08,0.12],0.9,0,0],
["b02-brodmann-area-52","Brodmann area 52","Brodmann map",0x2a7860,"e",[1.28,-0.2,0.45,0.06,0.09,0.15],0.9,0,0],
["b02-brodmann-area-13","Brodmann area 13","Brodmann map",0xe8c04a,"e",[1.06,-0.05,-0.05,0.05,0.12,0.18],0.9,0,0],
["b02-brodmann-area-14","Brodmann area 14","Brodmann map",0xd8b03a,"e",[1.06,-0.22,-0.3,0.05,0.07,0.12],0.9,0,0],
["b02-brodmann-area-15","Brodmann area 15","Brodmann map",0xc8a02a,"e",[1.06,0.12,-0.45,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-16","Brodmann area 16","Brodmann map",0xb8901a,"e",[1.06,0.08,-0.2,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-23","Brodmann area 23","Brodmann map",0x2fb0c0,"e",[0.42,0.78,0.35,0.05,0.18,0.25],0.9,1,[0.42,0.6,0.35]],
["b02-brodmann-area-24","Brodmann area 24","Brodmann map",0x1f90a8,"e",[0.42,0.95,-0.55,0.05,0.2,0.3],0.9,1,[0.42,1.2,-0.55]],
["b02-brodmann-area-25","Brodmann area 25","Brodmann map",0x7ae0a0,"e",[0.36,0.25,-1.25,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-26","Brodmann area 26","Brodmann map",0x5ac080,"e",[0.42,0.58,1.12,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-27","Brodmann area 27","Brodmann map",0xb06ad0,"e",[0.62,0.2,1.25,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-28","Brodmann area 28","Brodmann map",0x9a4ac0,"e",[0.75,0.02,1.05,0.05,0.12,0.18],0.9,1,[0.75,-0.15,1.05]],
["b02-brodmann-area-29","Brodmann area 29","Brodmann map",0x3aa070,"e",[0.42,0.72,0.95,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-30","Brodmann area 30","Brodmann map",0x4ab080,"e",[0.42,0.78,0.75,0.05,0.1,0.14],0.9,0,0],
["b02-brodmann-area-31","Brodmann area 31","Brodmann map",0x3cc4d6,"e",[0.42,0.95,0.2,0.05,0.15,0.22],0.9,0,0],
["b02-brodmann-area-32","Brodmann area 32","Brodmann map",0x2a90a0,"e",[0.4,1.0,-0.9,0.05,0.15,0.2],0.9,0,0],
["b02-brodmann-area-33","Brodmann area 33","Brodmann map",0x8ae8b0,"e",[0.35,0.45,-1.15,0.05,0.1,0.1],0.9,0,0],
["b02-brodmann-area-34","Brodmann area 34","Brodmann map",0x7a58b0,"e",[0.8,0.15,1.15,0.05,0.08,0.12],0.9,0,0],
["b02-brodmann-area-35","Brodmann area 35","Brodmann map",0x6a48a0,"e",[0.85,-0.12,0.9,0.05,0.1,0.16],0.9,1,[0.85,-0.3,0.9]],
["b02-brodmann-area-36","Brodmann area 36","Brodmann map",0x5a3890,"e",[0.9,-0.15,1.2,0.05,0.12,0.16],0.9,0,0]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b02-brodmann-area-3a","b02-brodmann-area-3b","b02-brodmann-area-12","b02-brodmann-area-48","b02-brodmann-area-49","b02-brodmann-area-50","b02-brodmann-area-51","b02-brodmann-area-52","b02-brodmann-area-13","b02-brodmann-area-14","b02-brodmann-area-15","b02-brodmann-area-16","b02-brodmann-area-23","b02-brodmann-area-24","b02-brodmann-area-25","b02-brodmann-area-26","b02-brodmann-area-27","b02-brodmann-area-28","b02-brodmann-area-29","b02-brodmann-area-30","b02-brodmann-area-31","b02-brodmann-area-32","b02-brodmann-area-33","b02-brodmann-area-34","b02-brodmann-area-35","b02-brodmann-area-36"].map(id=>({id:id,status:'m',node:'bsbrod'})))}}catch(e){console.warn('s02-brodmann-areas-3d.js: define failed (additions)',e)}
})();
})();
