/* Human Atlas - BRAIN v2.2 SCENE: Hypothalamus: nuclei and pituitary axis (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bshypo + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s05-hypothalamus-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b17-third-ventricle-roof","Third ventricle roof","landmark",0x7adbe8,"t",[[[0,0.6,-0.75],[0,0.65,0],[0,0.45,0.7]]],0.4,0,0,0.04],
["b05-preoptic-area","Preoptic area","anterior (preoptic) region",0xe8b84a,"e",[0,0.15,-1.0,0.14,0.14,0.14],0.92,1,[0,0.31,-1.0]],
["b05-suprachiasmatic-nucleus","Suprachiasmatic nucleus","anterior region",0x9a6fd0,"e",[0.05,-0.2,-0.85,0.07,0.07,0.07],0.92,1,[0.05,-0.09,-0.85]],
["b05-supraoptic-nucleus","Supraoptic nucleus","anterior region",0xe84a4a,"e",[0.15,-0.2,-0.7,0.1,0.07,0.18],0.92,1,[0.15,-0.09,-0.7]],
["b05-paraventricular-hypothalamic-nucleus","Paraventricular hypothalamic nucleus","intermediate region",0xe86f9a,"e",[0.05,0.2,-0.55,0.1,0.12,0.12],0.92,1,[0.05,0.35,-0.55]],
["b05-anterior-hypothalamic-nucleus","Anterior hypothalamic nucleus","anterior region",0xe8863a,"e",[0.1,0.0,-0.65,0.1,0.12,0.12],0.92,0,[0.1,0.15,-0.65]],
["b05-dorsomedial-hypothalamic-nucleus","Dorsomedial hypothalamic nucleus","tuberal region",0x56c26a,"e",[0.05,0.1,-0.1,0.1,0.12,0.12],0.92,1,[0.05,0.25,-0.1]],
["b05-ventromedial-hypothalamic-nucleus","Ventromedial hypothalamic nucleus","tuberal region",0x3cc4d6,"e",[0.12,-0.1,-0.15,0.14,0.14,0.14],0.92,1,[0.12,0.06,-0.15]],
["b05-arcuate-nucleus","Arcuate nucleus","tuberal region",0x4a86e8,"e",[0.04,-0.38,-0.2,0.08,0.09,0.1],0.92,1,[0.04,-0.26,-0.2]],
["b05-lateral-hypothalamic-area","Lateral hypothalamic area","tuberal region",0xf2d24a,"e",[0.5,-0.05,-0.2,0.12,0.3,0.5],0.35,1,[0.5,0.24,-0.2]],
["b05-posterior-hypothalamic-nucleus","Posterior hypothalamic nucleus","posterior region",0xc058d6,"e",[0.05,0.0,0.35,0.12,0.14,0.14],0.92,1,[0.05,0.16,0.35]],
["b05-tuberomammillary-nucleus","Tuberomammillary nucleus","posterior region",0xb048c6,"e",[0.1,-0.35,0.25,0.08,0.08,0.08],0.92,1,[0.1,-0.24,0.25]],
["b05-mammillary-body","Mammillary body","posterior region",0xf26a5a,"e",[0.05,-0.5,0.1,0.14,0.14,0.14],0.92,1,[0.05,-0.34,0.1]],
["b15-optic-chiasm","Optic chiasm","landmark",0xf2f2f2,"t",[[[-0.4,-0.4,-0.9],[0,-0.35,-0.9],[0.4,-0.4,-0.9]]],0.8,1,[0,-0.23,-0.9],0.045],
["b05-pituitary-stalk","Pituitary stalk","pituitary axis",0xe8d84a,"t",[[[0,-0.45,-0.3],[0,-0.7,-0.35],[0,-0.9,-0.35]]],0.95,1,[0,-0.58,-0.35],0.04],
["b05-median-eminence","Median eminence","pituitary axis",0x3cd6a0,"e",[0,-0.42,-0.25,0.08,0.05,0.1],0.92,1,[0,-0.33,-0.25]],
[null,"Pituitary (posterior lobe)","pituitary axis",0xe8863a,"e",[0,-1.0,-0.3,0.14,0.09,0.12],0.92,1,[0,-0.88,-0.3]],
["b05-supraoptic-magnocellular-neurons","Supraoptic magnocellular neurons","pituitary axis",0xe84a4a,"t",[[[0.15,-0.25,-0.7],[0.08,-0.5,-0.45],[0,-0.85,-0.35]]],0.95,0,0,0.02],
["b24-hippocampal-fimbria-fornix-system","Hippocampal fimbria-fornix system","landmark",0xf0c040,"t",[[[0.2,0.7,-0.5],[0.2,0.35,-0.3],[0.15,-0.1,-0.05],[0.1,-0.4,0.05]]],0.8,0,0,0.03]
];
EYX.N.bshypo=['Hypothalamus: nuclei and pituitary axis',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.1,-0.1,-0.2,{op:.06,s:[1.2,1.0,1.4]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bhysh=true;
 EYX.btn.bhyshb=b=>{EYX.bhysh=!EYX.bhysh;shell.material.opacity=EYX.bhysh?.06:.01;b.textContent=EYX.bhysh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bhysh)};
 return {t:'Hypothalamus: nuclei and pituitary axis',s:'Midline sagittal schematic, anterior left | colour = hypothalamic region | tap a nucleus',rd:4.5,rm:6.5,cam:[-1.45, 0.2],tg:[0, -0.25, -0.3],ex:'<button id="bhyshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Hypothalamus: nuclei and pituitary axis (schematic)','bshypo',0x7adbe8,'Preoptic, tuberal and mammillary nuclei with the median eminence and pituitary stalk');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b05-anterior-hypothalamic-nucleus","b05-arcuate-nucleus","b05-dorsomedial-hypothalamic-nucleus","b05-lateral-hypothalamic-area","b05-mammillary-body","b05-median-eminence","b05-paraventricular-hypothalamic-nucleus","b05-pituitary-stalk","b05-posterior-hypothalamic-nucleus","b05-preoptic-area","b05-suprachiasmatic-nucleus","b05-supraoptic-magnocellular-neurons","b05-supraoptic-nucleus","b05-tuberomammillary-nucleus","b05-ventromedial-hypothalamic-nucleus","b15-optic-chiasm","b17-third-ventricle-roof"].map(id=>({id:id,status:'m',node:'bshypo'})))}}catch(e){console.warn('s05-hypothalamus-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s05-hypothalamus-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bshypo;if(!N||typeof N[1]!=='function')return console.warn('s05-hypothalamus-3d.js: bshypo scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b05-medial-preoptic-nucleus","Medial preoptic nucleus","preoptic region",0xf2c85a,"e",[0.08,0.05,-1.05,0.07,0.09,0.1],0.92,1,[0.2,0.2,-1.05]],
["b05-median-preoptic-nucleus","Median preoptic nucleus","preoptic region",0xf6d88a,"e",[0.02,0.1,-0.95,0.04,0.08,0.06],0.92,0,0],
["b05-lateral-preoptic-nucleus","Lateral preoptic nucleus","preoptic region",0xd8a83a,"e",[0.25,0.0,-1.0,0.1,0.1,0.12],0.9,1,[0.38,0.05,-1.0]],
["b05-anteroventral-periventricular-nucleus","Anteroventral periventricular nucleus","periventricular zone",0xa88ae0,"e",[0.03,0.0,-0.9,0.03,0.07,0.06],0.92,0,0],
["b05-anterior-periventricular-nucleus","Anterior periventricular nucleus","periventricular zone",0x9a7ad8,"e",[0.03,0.1,-0.7,0.03,0.12,0.08],0.92,0,0],
["b05-medial-mammillary-nucleus","Medial mammillary nucleus","mammillary region",0xf68a7a,"e",[0.05,-0.55,0.12,0.08,0.08,0.08],0.92,1,[0.05,-0.7,0.2]],
["b05-lateral-mammillary-nucleus","Lateral mammillary nucleus","mammillary region",0xe8506a,"e",[0.14,-0.5,0.18,0.06,0.07,0.07],0.92,0,0],
["b05-supramammillary-nucleus","Supramammillary nucleus","mammillary region",0xf2a08a,"e",[0.08,-0.34,0.2,0.07,0.06,0.08],0.92,0,0],
["b05-premammillary-nucleus","Premammillary nucleus","mammillary region",0xd9405a,"e",[0.1,-0.3,0.35,0.07,0.07,0.08],0.92,1,[0.22,-0.3,0.35]],
["b05-dorsal-hypothalamic-area","Dorsal hypothalamic area","dorsal region",0x6a9ae8,"e",[0.1,0.25,-0.2,0.1,0.12,0.25],0.5,0,0],
["b05-perifornical-area","Perifornical area","lateral region",0x8ab8f0,"e",[0.3,0.15,-0.2,0.08,0.12,0.2],0.55,0,0],
["b05-retrochiasmatic-area","Retrochiasmatic area","anterior region",0xf2b84a,"e",[0.05,-0.25,-0.75,0.08,0.06,0.08],0.9,0,0],
["b05-subparaventricular-zone","Subparaventricular zone","periventricular zone",0x7a6ad0,"e",[0.06,0.05,-0.45,0.07,0.08,0.12],0.7,0,0],
["b05-periventricular-hypothalamic-nucleus","Periventricular hypothalamic nucleus","periventricular zone",0xb8a0f0,"e",[0.03,0.05,-0.35,0.03,0.15,0.1],0.9,0,0],
["b05-tuberal-nucleus","Tuberal nucleus","tuberal region",0x6fe0a0,"e",[0.35,-0.15,-0.1,0.08,0.08,0.1],0.9,0,0],
["b05-paraventricular-hypothalamic-magnocellular-divis","Paraventricular hypothalamic magnocellular division","paraventricular nucleus",0xf6a8c0,"e",[0.05,0.26,-0.5,0.06,0.07,0.06],0.92,1,[0.05,0.42,-0.5]],
["b05-paraventricular-hypothalamic-parvocellular-divis","Paraventricular hypothalamic parvocellular division","paraventricular nucleus",0xe86f9a,"e",[0.07,0.14,-0.6,0.07,0.08,0.08],0.92,0,0],
["b05-infundibulum","Infundibulum","pituitary axis",0x56c26a,"e",[0.0,-0.5,-0.32,0.08,0.12,0.08],0.9,1,[0.16,-0.5,-0.32]],
["b05-lateral-tuberal-nucleus","Lateral tuberal nucleus","tuberal region",0x4ac080,"e",[0.4,-0.2,-0.05,0.06,0.06,0.1],0.9,0,0],
["b05-ventrolateral-preoptic-nucleus","Ventrolateral preoptic nucleus","preoptic region",0xe8c04a,"e",[0.18,-0.1,-1.0,0.07,0.06,0.08],0.92,1,[0.3,-0.16,-1.0]],
["b05-dorsal-premammillary-nucleus","Dorsal premammillary nucleus","mammillary region",0xe87888,"e",[0.12,-0.16,0.32,0.06,0.06,0.06],0.92,0,0],
["b05-ventral-premammillary-nucleus","Ventral premammillary nucleus","mammillary region",0xc83050,"e",[0.12,-0.3,0.42,0.06,0.06,0.06],0.92,0,0],
["b05-medial-preoptic-area","Medial preoptic area","preoptic region",0xf2d88a,"e",[0.05,0.12,-1.0,0.12,0.1,0.12],0.35,0,0],
["b05-periventricular-zone","Periventricular zone","periventricular zone",0x9a8ae0,"e",[0.04,0.1,-0.5,0.05,0.3,0.6],0.18,1,[0.04,0.45,-0.2]]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b05-medial-preoptic-nucleus","b05-median-preoptic-nucleus","b05-lateral-preoptic-nucleus","b05-anteroventral-periventricular-nucleus","b05-anterior-periventricular-nucleus","b05-medial-mammillary-nucleus","b05-lateral-mammillary-nucleus","b05-supramammillary-nucleus","b05-premammillary-nucleus","b05-dorsal-hypothalamic-area","b05-perifornical-area","b05-retrochiasmatic-area","b05-subparaventricular-zone","b05-periventricular-hypothalamic-nucleus","b05-tuberal-nucleus","b05-paraventricular-hypothalamic-magnocellular-divis","b05-paraventricular-hypothalamic-parvocellular-divis","b05-infundibulum","b05-lateral-tuberal-nucleus","b05-ventrolateral-preoptic-nucleus","b05-dorsal-premammillary-nucleus","b05-ventral-premammillary-nucleus","b05-medial-preoptic-area","b05-periventricular-zone"].map(id=>({id:id,status:'m',node:'bshypo'})))}}catch(e){console.warn('s05-hypothalamus-3d.js: define failed (additions)',e)}
})();
})();
