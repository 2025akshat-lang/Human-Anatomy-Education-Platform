/* Human Atlas - BRAIN v2.2 SCENE: Cerebral venous drainage (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsveins + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s19-cerebral-veins-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b19-internal-cerebral-vein","Internal cerebral vein","deep veins",0x3a6fd0,"t",[[[0.12,0.55,-0.75],[0.14,0.7,-0.2],[0.14,0.7,0.55]],[[-0.12,0.55,-0.75],[-0.14,0.7,-0.2],[-0.14,0.7,0.55]]],0.95,1,[0.14,0.82,-0.2],0.05],
["b19-thalamostriate-vein","Thalamostriate vein","deep veins",0x4aa8e8,"t",[[[0.7,0.9,-0.8],[0.55,0.9,-0.7],[0.25,0.65,-0.7]],[[-0.7,0.9,-0.8],[-0.55,0.9,-0.7],[-0.25,0.65,-0.7]]],0.95,1,[0.55,1.02,-0.7],0.04],
["b19-anterior-septal-vein","Anterior septal vein","deep veins",0x7adbe8,"t",[[[0.12,0.8,-1.4],[0.12,0.7,-1.0],[0.12,0.55,-0.75]],[[-0.12,0.8,-1.4],[-0.12,0.7,-1.0],[-0.12,0.55,-0.75]]],0.95,1,[0.12,0.82,-1.0],0.035],
["b19-choroidal-veins","Choroidal veins","deep veins",0xe8506a,"t",[[[0.5,0.85,0.4],[0.3,0.75,0.5],[0.14,0.7,0.55]],[[-0.5,0.85,0.4],[-0.3,0.75,0.5],[-0.14,0.7,0.55]]],0.95,0,0,0.03],
["b19-basal-vein","Basal vein","deep veins",0xe8863a,"t",[[[0.2,-0.6,-0.6],[0.6,-0.7,0.1],[0.5,-0.2,0.8],[0.2,0.45,0.85]],[[-0.2,-0.6,-0.6],[-0.6,-0.7,0.1],[-0.5,-0.2,0.8],[-0.2,0.45,0.85]]],0.95,1,[0.5,-0.08,0.8],0.05],
["b16-great-cerebral-vein","Great cerebral vein","deep veins",0xe8506a,"e",[0,0.5,0.95,0.13,0.1,0.18],0.92,1,[0,0.63,0.95]],
["b19-superior-cerebral-veins","Superior cerebral veins","superficial veins",0x56c26a,"t",[[[0.2,1.75,-1.2],[0.6,1.5,-1.2],[1.1,1.0,-1.1]]],0.95,1,[0.6,1.62,-1.2],0.03],
["b19-vein-of-trolard","Vein of Trolard","superficial veins",0xf2d24a,"t",[[[0,1.8,-0.2],[0.7,1.7,-0.2],[1.5,0.9,-0.3]]],0.95,1,[0.7,1.82,-0.2],0.04],
["b19-vein-of-labb","Vein of Labb\u00e9","superficial veins",0xf26a5a,"t",[[[1.9,-0.2,0.4],[1.9,-0.2,1.0],[1.1,0.6,1.9]]],0.95,1,[1.9,-0.08,1.0],0.04],
["b19-superficial-middle-cerebral-vein","Superficial middle cerebral vein","superficial veins",0x9a6fd0,"t",[[[1.8,0.4,-0.7],[1.9,-0.1,-0.5],[1.4,-0.8,-0.7]]],0.95,1,[1.9,0.02,-0.5],0.04],
["b16-superior-sagittal-sinus","Superior sagittal sinus","sinus",0x2f5cd0,"t",[[[0,1.85,-1.6],[0,1.9,0],[0,1.4,1.5]]],0.95,0,0,0.05],
["b16-straight-sinus","Straight sinus","sinus",0x4a86e8,"t",[[[0,0.4,1.0],[0,0.7,1.9]]],0.95,0,0,0.06],
["b16-transverse-sinus","Transverse sinus","sinus",0x3a6fd0,"t",[[[0,0.8,1.95],[1.3,0.7,1.8]]],0.95,0,0,0.06],
["b19-superior-petrosal-vein","Superior petrosal vein","posterior fossa veins",0x3cd6a0,"t",[[[1.0,-0.5,0.3],[1.0,-0.4,0.8]]],0.95,0,0,0.03],
["b19-precentral-cerebellar-vein","Precentral cerebellar vein","posterior fossa veins",0xc058d6,"t",[[[0,-0.5,1.3],[0,-0.1,1.1],[0,0.4,0.9]]],0.95,0,0,0.03]
];
EYX.N.bsveins=['Cerebral venous drainage',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.5,0.4,0,{op:.06,s:[2.1,1.8,3.0]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bvvsh=true;
 EYX.btn.bvvshb=b=>{EYX.bvvsh=!EYX.bvvsh;shell.material.opacity=EYX.bvvsh?.06:.01;b.textContent=EYX.bvvsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bvvsh)};
 return {t:'Cerebral venous drainage',s:'Right side, anterior left | blue = deep veins | yellow/green = superficial veins | red = Galen',rd:8.5,rm:12,cam:[-1.2, 0.3],tg:[0.5, 0.6, 0.2],ex:'<button id="bvvshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cerebral venous drainage (schematic)','bsveins',0x3a6fd0,'Internal cerebral, basal and great cerebral veins, superficial anastomotic veins, sinuses');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b16-great-cerebral-vein","b19-anterior-septal-vein","b19-basal-vein","b19-choroidal-veins","b19-internal-cerebral-vein","b19-precentral-cerebellar-vein","b19-superficial-middle-cerebral-vein","b19-superior-cerebral-veins","b19-superior-petrosal-vein","b19-thalamostriate-vein","b19-vein-of-labb","b19-vein-of-trolard"].map(id=>({id:id,status:'m',node:'bsveins'})))}}catch(e){console.warn('s19-cerebral-veins-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s19-cerebral-veins-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsveins;if(!N||typeof N[1]!=='function')return console.warn('s19-cerebral-veins-3d.js: bsveins scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b19-inferior-cerebral-veins","Inferior cerebral veins","superficial veins",0x7ac0e8,"t",[[[0.8,-0.5,-0.9],[1.3,-0.4,-0.5],[1.55,0.2,0.0]],[[-0.8,-0.5,-0.9],[-1.3,-0.4,-0.5],[-1.55,0.2,0.0]]],0.9,1,[1.3,-0.28,-0.5],0.025],
["b19-deep-middle-cerebral-vein","Deep middle cerebral vein","deep veins",0x5a98d8,"t",[[[0.9,0.0,-0.35],[0.6,-0.3,0.0],[0.3,-0.55,0.2]],[[-0.9,0.0,-0.35],[-0.6,-0.3,0.0],[-0.3,-0.55,0.2]]],0.9,0,0,0.025],
["b19-sylvian-veins","Sylvian veins","superficial veins",0x9a6fd0,"t",[[[1.7,0.2,-0.9],[1.85,0.0,-0.4],[1.7,-0.2,0.2]],[[-1.7,0.2,-0.9],[-1.85,0.0,-0.4],[-1.7,-0.2,0.2]]],0.9,1,[1.85,0.12,-0.4],0.03],
["b19-striate-veins","Striate veins","deep veins",0x6fb0e8,"t",[[[0.6,0.7,-0.85],[0.45,0.75,-0.78],[0.25,0.65,-0.7]],[[-0.6,0.7,-0.85],[-0.45,0.75,-0.78],[-0.25,0.65,-0.7]]],0.9,0,0,0.02],
["b19-superior-thalamostriate-vein","Superior thalamostriate vein","deep veins",0x4aa8e8,"t",[[[0.5,0.95,-0.85],[0.3,0.8,-0.75],[0.15,0.7,-0.6]],[[-0.5,0.95,-0.85],[-0.3,0.8,-0.75],[-0.15,0.7,-0.6]]],0.9,1,[0.5,1.07,-0.85],0.03],
["b19-inferior-thalamostriate-vein","Inferior thalamostriate vein","deep veins",0x3a88d0,"t",[[[0.45,0.55,-0.5],[0.25,0.5,-0.55],[0.14,0.6,-0.4]],[[-0.45,0.55,-0.5],[-0.25,0.5,-0.55],[-0.14,0.6,-0.4]]],0.9,0,0,0.025],
["b19-septal-veins","Septal veins","deep veins",0x8ae8f0,"t",[[[0.1,0.85,-1.1],[0.1,0.7,-0.85],[0.12,0.6,-0.7]],[[-0.1,0.85,-1.1],[-0.1,0.7,-0.85],[-0.12,0.6,-0.7]]],0.9,0,0,0.02],
["b19-anterior-cerebral-veins","Anterior cerebral veins","superficial veins",0x56c26a,"t",[[[0.2,1.3,-1.3],[0.15,1.1,-1.0],[0.12,0.8,-0.8]],[[-0.2,1.3,-1.3],[-0.15,1.1,-1.0],[-0.12,0.8,-0.8]]],0.9,1,[0.2,1.42,-1.3],0.025],
["b19-middle-cerebral-veins","Middle cerebral veins","superficial veins",0x6fe0a0,"t",[[[1.5,1.2,-0.9],[1.8,0.8,-0.6],[1.75,0.1,-0.3]],[[-1.5,1.2,-0.9],[-1.8,0.8,-0.6],[-1.75,0.1,-0.3]]],0.9,1,[1.8,0.92,-0.6],0.03],
["b19-posterior-cerebral-veins","Posterior cerebral veins","superficial veins",0xf2d24a,"t",[[[1.0,0.9,1.4],[0.7,1.0,1.1],[0.3,0.85,0.95]],[[-1.0,0.9,1.4],[-0.7,1.0,1.1],[-0.3,0.85,0.95]]],0.9,1,[0.7,1.12,1.1],0.028],
["b19-superior-vermian-vein","Superior vermian vein","posterior fossa veins",0xe8863a,"t",[[[0.0,0.2,1.55],[0.0,0.35,1.2],[0.0,0.45,1.0]]],0.9,0,0,0.025],
["b19-inferior-vermian-vein","Inferior vermian vein","posterior fossa veins",0xd9803a,"t",[[[0.0,-0.75,1.4],[0.0,-0.5,1.3],[0.0,-0.2,1.1]]],0.9,0,0,0.025],
["b19-transverse-pontine-veins","Transverse pontine veins","posterior fossa veins",0x3cd6a0,"t",[[[0.55,-0.85,0.4],[0.3,-0.9,0.5],[0.1,-0.85,0.55]],[[-0.55,-0.85,0.4],[-0.3,-0.9,0.5],[-0.1,-0.85,0.55]]],0.9,0,0,0.022],
["b19-medullary-veins","Medullary veins","posterior fossa veins",0x2aa880,"t",[[[0.7,-0.9,0.6],[0.5,-0.95,0.75],[0.25,-0.9,0.85]],[[-0.7,-0.9,0.6],[-0.5,-0.95,0.75],[-0.25,-0.9,0.85]]],0.9,0,0,0.022],
["b19-radial-medullary-veins","Radial medullary veins","deep veins",0xc058d6,"t",[[[0.9,-0.2,-0.5],[1.2,-0.3,-0.2],[1.5,-0.35,0.1]],[[-0.9,-0.2,-0.5],[-1.2,-0.3,-0.2],[-1.5,-0.35,0.1]]],0.9,0,0,0.018],
["b19-subependymal-veins","Subependymal veins","deep veins",0x7adbe8,"t",[[[0.18,0.62,-1.2],[0.18,0.58,-0.9],[0.16,0.6,-0.6]],[[-0.18,0.62,-1.2],[-0.18,0.58,-0.9],[-0.16,0.6,-0.6]]],0.9,0,0,0.018],
["b19-subcortical-veins","Subcortical veins","deep veins",0xf26a5a,"t",[[[1.2,0.6,-0.9],[1.4,0.5,-0.5],[1.55,0.2,0.0]],[[-1.2,0.6,-0.9],[-1.4,0.5,-0.5],[-1.55,0.2,0.0]]],0.9,0,0,0.018],
["b19-cortical-bridging-veins","Cortical bridging veins","superficial veins",0xf6e7a0,"t",[[[1.6,1.3,-0.3],[1.2,1.7,-0.3],[0.35,1.85,-0.3]],[[-1.6,1.3,-0.3],[-1.2,1.7,-0.3],[-0.35,1.85,-0.3]]],0.9,1,[1.2,1.82,-0.3],0.025]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b19-inferior-cerebral-veins","b19-deep-middle-cerebral-vein","b19-sylvian-veins","b19-striate-veins","b19-superior-thalamostriate-vein","b19-inferior-thalamostriate-vein","b19-septal-veins","b19-anterior-cerebral-veins","b19-middle-cerebral-veins","b19-posterior-cerebral-veins","b19-superior-vermian-vein","b19-inferior-vermian-vein","b19-transverse-pontine-veins","b19-medullary-veins","b19-radial-medullary-veins","b19-subependymal-veins","b19-subcortical-veins","b19-cortical-bridging-veins"].map(id=>({id:id,status:'m',node:'bsveins'})))}}catch(e){console.warn('s19-cerebral-veins-3d.js: define failed (additions)',e)}
})();
})();
