/* Human Atlas - BRAIN v2.2 SCENE: Ventricular system and CSF flow (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsvent + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s17-ventricular-system-csf-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b17-frontal-horn-of-lateral-ventricle","Frontal horn of lateral ventricle","lateral ventricle",0x4aa8e8,"t",[[[0.7,0.3,-1.7],[0.8,0.7,-1.3],[0.85,0.95,-0.7]]],0.95,1,[0.8,0.82,-1.3],0.2],
["b17-body-of-lateral-ventricle","Body of lateral ventricle","lateral ventricle",0x3a8fd8,"t",[[[0.85,0.95,-0.7],[0.9,1.1,-0.1],[0.9,1.0,0.5]]],0.95,1,[0.9,1.22,-0.1],0.18],
["b17-atrium-of-lateral-ventricle","Atrium of lateral ventricle","lateral ventricle",0x2f78c0,"t",[[[0.9,1.0,0.5],[0.95,0.8,1.0]]],0.95,1,[0.95,0.92,1.0],0.24],
["b17-occipital-horn-of-lateral-ventricle","Occipital horn of lateral ventricle","lateral ventricle",0x5a9fe0,"t",[[[0.95,0.8,1.0],[0.95,0.55,1.7]]],0.95,1,[0.95,0.67,1.7],0.14],
["b17-temporal-horn-of-lateral-ventricle","Temporal horn of lateral ventricle","lateral ventricle",0x6ab8f0,"t",[[[0.95,0.8,1.0],[1.3,0.3,0.7],[1.5,-0.5,0.2],[1.5,-0.85,-0.45]]],0.95,1,[1.5,-0.38,0.2],0.15],
["b17-third-ventricle-lateral-wall","Third ventricle lateral wall","third ventricle",0x9a6fd0,"e",[0,0.0,-0.35,0.08,0.5,0.55],0.9,1,[0,0.45,-0.35]],
["b17-interventricular-foramen","Interventricular foramen","connection",0xe8d84a,"t",[[[0.8,0.7,-0.55],[0.1,0.45,-0.5]]],0.95,1,[0.1,0.57,-0.5],0.07],
["b17-aqueductal-inlet","Aqueductal inlet","cerebral aqueduct",0xe8863a,"t",[[[0,-0.4,0.1],[0,-0.5,0.5],[0,-0.6,1.1]]],0.95,1,[0,-0.38,0.5],0.06],
["b17-fourth-ventricle-floor","Fourth ventricle floor","fourth ventricle",0x3cd6a0,"e",[0,-0.95,1.35,0.14,0.3,0.4],0.92,1,[0,-0.66,1.35]],
["b17-median-aperture-of-fourth-ventricle","Median aperture of fourth ventricle","apertures",0xe8d84a,"t",[[[0,-1.05,1.6],[0,-1.3,1.9]]],0.95,1,[0,-1.18,1.9],0.05],
["b17-lateral-aperture-of-fourth-ventricle","Lateral aperture of fourth ventricle","apertures",0xe8d84a,"t",[[[0.15,-1.0,1.4],[0.7,-1.15,1.6],[1.0,-1.3,1.5]]],0.95,1,0,0.05],
["b17-central-canal","Central canal","spinal canal",0xf26a5a,"t",[[[0,-1.15,1.3],[0,-1.8,1.35],[0,-2.5,1.4]]],0.95,1,[0,-1.68,1.35],0.04],
["b17-choroid-plexus-of-lateral-ventricle","Choroid plexus of lateral ventricle","choroid plexus",0xe8506a,"t",[[[0.9,0.82,-0.75],[0.95,0.9,-0.1],[0.95,0.8,0.5],[1.0,0.7,0.9]]],0.95,1,[0.95,0.92,0.5],0.07],
["b17-choroid-plexus-of-third-ventricle","Choroid plexus of third ventricle","choroid plexus",0xe8506a,"e",[0,0.62,-0.2,0.1,0.05,0.35],0.92,1,0],
["b17-choroid-plexus-of-fourth-ventricle","Choroid plexus of fourth ventricle","choroid plexus",0xe8506a,"e",[0,-0.82,1.45,0.1,0.06,0.25],0.92,0,0],
["b17-cisterna-magna","Cisterna magna","subarachnoid cistern",0x56c26a,"e",[0,-1.55,1.95,0.35,0.3,0.4],0.5,1,[0,-1.26,1.95]],
["b17-arachnoid-villi","Arachnoid villi","CSF drainage",0xf2f2f2,"e",[0,1.95,0,0.07,0.07,0.1],0.95,1,[0,2.06,0]],
["b17-subarachnoid-space","Subarachnoid space","CSF pathway",0x7adbe8,"e",[0,0,0,2.3,1.9,2.6],0.05,1,0],
["b17-infundibular-recess","Infundibular recess","third ventricle",0xb048c6,"e",[0,-0.55,-0.65,0.07,0.14,0.1],0.92,0,[0,-0.39,-0.65]]
];
EYX.N.bsvent=['Ventricular system and CSF flow',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0,0,{op:.06,s:[2.3,1.9,2.6]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bvsh=true;
 EYX.btn.bvshb=b=>{EYX.bvsh=!EYX.bvsh;shell.material.opacity=EYX.bvsh?.06:.01;b.textContent=EYX.bvsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bvsh)};
 return {t:'Ventricular system and CSF flow',s:'Right side, anterior left | blue = lateral, purple = third, green = fourth | red = choroid plexus',rd:11,rm:15,cam:[-1.45, 0.2],tg:[0.9, -0.6, 0.4],ex:'<button id="bvshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Ventricular system and CSF flow (schematic)','bsvent',0x4aa8e8,'Lateral, third, fourth ventricles, aqueduct, apertures, choroid plexus, CSF drainage');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b17-aqueductal-inlet", "b17-arachnoid-villi", "b17-atrium-of-lateral-ventricle", "b17-body-of-lateral-ventricle", "b17-central-canal", "b17-choroid-plexus-of-fourth-ventricle", "b17-choroid-plexus-of-lateral-ventricle", "b17-choroid-plexus-of-third-ventricle", "b17-cisterna-magna", "b17-fourth-ventricle-floor", "b17-frontal-horn-of-lateral-ventricle", "b17-infundibular-recess", "b17-interventricular-foramen", "b17-lateral-aperture-of-fourth-ventricle", "b17-median-aperture-of-fourth-ventricle", "b17-occipital-horn-of-lateral-ventricle", "b17-subarachnoid-space", "b17-temporal-horn-of-lateral-ventricle", "b17-third-ventricle-lateral-wall"].map(id=>({id:id,status:'m',node:'bsvent'})))}}catch(e){console.warn('s17-ventricular-system-csf-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s17-ventricular-system-csf-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsvent;if(!N||typeof N[1]!=='function')return console.warn('s17-ventricular-system-csf-3d.js: bsvent scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b17-third-ventricle-floor","Third ventricle floor","third ventricle",0x8a5fc0,"e",[0.0,-0.5,-0.3,0.12,0.04,0.5],0.6,1,[0.22,-0.62,-0.3]],
["b17-suprapineal-recess","Suprapineal recess","third ventricle",0xc058d6,"e",[0.0,0.45,0.35,0.06,0.1,0.08],0.92,1,[0.18,0.58,0.35]],
["b17-optic-recess","Optic recess","third ventricle",0xb048c6,"e",[0.0,-0.6,-0.75,0.05,0.1,0.07],0.92,1,[0.16,-0.72,-0.75]],
["b17-aqueductal-outlet","Aqueductal outlet","cerebral aqueduct",0xe8863a,"t",[[[0.0,-0.6,1.05],[0.0,-0.68,1.15],[0.0,-0.76,1.22]]],0.95,1,[0.16,-0.68,1.15],0.05],
["b17-fourth-ventricle-roof","Fourth ventricle roof","fourth ventricle",0x56c26a,"e",[0.0,-0.7,1.35,0.16,0.06,0.42],0.5,1,[0.24,-0.55,1.35]],
["b17-choroidal-fissure","Choroidal fissure","landmark",0xdddddd,"t",[[[0.95,0.8,-0.6],[0.98,0.78,0.0],[1.02,0.72,0.5],[1.1,0.62,0.9]]],0.9,0,0,0.02],
["b17-tela-choroidea","Tela choroidea","choroid plexus",0xf0a8c0,"e",[0.0,0.5,-0.3,0.14,0.05,0.5],0.35,0,0],
["b17-ependymal-lining","Ependymal lining","ventricular wall",0x8ae8f0,"t",[[[0.85,0.95,-0.7],[0.88,1.05,-0.4],[0.9,1.1,-0.1],[0.9,1.05,0.2],[0.9,1.0,0.5]]],0.14,1,[1.2,1.0,0.2],0.21],
["b17-subependymal-zone","Subependymal zone","ventricular wall",0xc0a0e8,"t",[[[0.85,0.95,-0.7],[0.88,1.05,-0.4],[0.9,1.1,-0.1],[0.9,1.05,0.2],[0.9,1.0,0.5]]],0.1,0,0,0.25],
["b17-lumbar-cistern","Lumbar cistern","subarachnoid cistern",0x56c26a,"e",[0.0,-2.6,1.4,0.1,0.35,0.12],0.4,1,[0.22,-2.6,1.4]],
["b17-cerebrospinal-fluid-pathways","Cerebrospinal fluid pathways","CSF pathway",0x7adbe8,"t",[[[0.9,1.1,-0.1],[0.5,0.75,-0.3],[0.1,0.45,-0.5],[0.0,-0.2,0.2],[0.0,-0.5,0.7],[0.0,-0.6,1.1],[0.0,-0.85,1.45],[0.0,-1.05,1.6],[0.0,-1.55,1.95],[0.0,-1.2,1.6],[0.0,1.2,-0.6],[0.0,1.9,0.2]]],0.8,1,[0.2,0.75,-0.3],0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b17-third-ventricle-floor","b17-suprapineal-recess","b17-optic-recess","b17-aqueductal-outlet","b17-fourth-ventricle-roof","b17-choroidal-fissure","b17-tela-choroidea","b17-ependymal-lining","b17-subependymal-zone","b17-lumbar-cistern","b17-cerebrospinal-fluid-pathways"].map(id=>({id:id,status:'m',node:'bsvent'})))}}catch(e){console.warn('s17-ventricular-system-csf-3d.js: define failed (additions)',e)}
})();
})();
