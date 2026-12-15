/* Human Atlas - BRAIN v2.2 SCENE: Deep white matter landmarks (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bswm + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s24-deep-white-matter-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b24-meyer-loop","Meyer loop","optic radiation",0xe8863a,"t",[[[1.2,-0.4,0.4],[1.5,-0.4,-0.3],[1.6,-0.3,-0.7],[1.5,-0.15,0.0],[1.3,0,1.0],[0.8,0.2,2.0]]],0.95,1,[1.5,-0.03,0.0],0.05],
["b24-geniculocalcarine-fibres","Geniculocalcarine fibres","optic radiation",0xe86f9a,"t",[[[1.2,-0.4,0.4],[1.3,0.1,1.0],[0.9,0.2,1.8],[0.6,0.2,2.1]]],0.95,1,[0.9,0.32,1.8],0.045],
["b24-baum-loop","Baum loop","optic radiation",0xf2d24a,"t",[[[1.2,-0.35,0.4],[1.25,0.4,0.9]]],0.95,0,[1.25,0.52,0.9],0.035],
["b24-sagittal-stratum","Sagittal stratum","sagittal stratum",0x4aa8e8,"e",[1.4,0.1,1.3,0.1,0.3,0.7],0.45,1,[1.4,0.39,1.3]],
["b24-temporal-stem","Temporal stem","temporal stem",0x56c26a,"e",[1.5,-0.4,-0.4,0.15,0.12,0.45],0.6,1,[1.5,-0.25,-0.4]],
["b24-medial-forebrain-bundle","Medial forebrain bundle","forebrain bundles",0xe84a4a,"t",[[[0.1,0.4,-0.2],[0.2,0.1,-0.9],[0.3,-0.1,-1.5]]],0.95,1,[0.2,0.22,-0.9],0.04],
["b24-lateral-forebrain-bundle","Lateral forebrain bundle","forebrain bundles",0xf26a5a,"t",[[[1.1,0.2,-1.3],[1.2,0,-0.5],[1.2,-0.2,0.2]]],0.95,0,[1.2,0.12,-0.5],0.035],
["b24-dorsal-amygdalofugal-pathway","Dorsal amygdalofugal pathway","forebrain bundles",0x9a6fd0,"t",[[[1.4,-0.5,-0.9],[0.8,-0.1,-0.6],[0.4,0.1,-0.2]]],0.95,1,[0.8,0.02,-0.6],0.035],
["b24-periventricular-white-matter","Periventricular white matter","white matter zones",0xf2f2f2,"e",[0.9,0.9,0,0.08,0.15,1.2],0.5,0,[0.9,1.07,0]],
["b24-juxtacortical-white-matter","Juxtacortical white matter","white matter zones",0xdddddd,"e",[1.5,0.9,0,0.06,0.25,1.5],0.35,0,[1.5,1.15,0]],
["b24-deep-frontal-white-matter","Deep frontal white matter","white matter zones",0x3a6fd0,"e",[1.0,0.5,-1.2,0.3,0.4,0.4],0.4,1,[1.0,0.87,-1.2]],
["b24-deep-parietal-white-matter","Deep parietal white matter","white matter zones",0x56c26a,"e",[1.0,0.9,0.5,0.3,0.3,0.4],0.4,1,[1.0,1.19,0.5]],
["b24-deep-temporal-white-matter","Deep temporal white matter","white matter zones",0xf2a03c,"e",[1.0,-0.5,0.3,0.3,0.15,0.6],0.4,0,[1.0,-0.33,0.3]],
["b24-deep-occipital-white-matter","Deep occipital white matter","white matter zones",0xe86f9a,"e",[0.9,0.3,1.6,0.3,0.3,0.3],0.4,1,[0.9,0.59,1.6]],
["b24-tapetal-fibres","Tapetal fibres","callosal fibres",0x3cd6a0,"t",[[[0.9,0.7,0.9],[0.9,0.3,1.1],[1.1,-0.1,1.0]]],0.95,0,[0.9,0.42,1.1],0.03],
["b24-optic-chiasm-decussating-fibres","Optic chiasm decussating fibres","optic pathway",0xffffff,"t",[[[-0.5,-0.8,-1.5],[0.0,-0.8,-1.5],[0.5,-0.85,-1.4]]],0.95,1,[0.0,-0.68,-1.5],0.05]
];
EYX.N.bswm=['Deep white matter landmarks',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.8,0.2,0,{op:.06,s:[1.0,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bwmsh=true;
 EYX.btn.bwmshb=b=>{EYX.bwmsh=!EYX.bwmsh;shell.material.opacity=EYX.bwmsh?.06:.01;b.textContent=EYX.bwmsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bwmsh)};
 return {t:'Deep white matter landmarks',s:'Right side, anterior left | orange/pink = optic radiation and Meyer loop | blue = sagittal stratum | tinted blobs = white-matter zones',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[0.8, 0.1, 0],ex:'<button id="bwmshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Deep white matter landmarks (schematic)','bswm',0xe8863a,'Meyer loop, sagittal stratum, temporal stem, forebrain bundles and white-matter zones');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b24-baum-loop", "b24-deep-frontal-white-matter", "b24-deep-occipital-white-matter", "b24-deep-parietal-white-matter", "b24-deep-temporal-white-matter", "b24-dorsal-amygdalofugal-pathway", "b24-geniculocalcarine-fibres", "b24-juxtacortical-white-matter", "b24-lateral-forebrain-bundle", "b24-medial-forebrain-bundle", "b24-meyer-loop", "b24-optic-chiasm-decussating-fibres", "b24-periventricular-white-matter", "b24-sagittal-stratum", "b24-tapetal-fibres", "b24-temporal-stem"].map(id=>({id:id,status:'m',node:'bswm'})))}}catch(e){console.warn('s24-deep-white-matter-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s24-deep-white-matter-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bswm;if(!N||typeof N[1]!=='function')return console.warn('s24-deep-white-matter-3d.js: bswm scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b24-external-sagittal-stratum","External sagittal stratum","sagittal stratum",0x6ab8e8,"e",[1.5,0.1,1.3,0.06,0.3,0.7],0.4,1,[1.6,0.42,1.3]],
["b24-internal-sagittal-stratum","Internal sagittal stratum","sagittal stratum",0x8ac8f0,"e",[1.3,0.1,1.3,0.06,0.28,0.65],0.4,1,[1.2,0.4,1.3]],
["b24-extreme-capsule-fibre-system","Extreme capsule fibre system","forebrain bundles",0xe8a8c0,"t",[[[1.7,0.2,-0.9],[1.7,0.0,-0.3],[1.68,-0.25,0.4]]],0.9,0,0,0.04],
["b24-anterior-limb-callosal-fibres","Anterior limb callosal fibres","callosal fibres",0xf2a03c,"t",[[[0.2,1.4,-0.9],[0.7,1.3,-1.1],[1.2,1.1,-1.3]]],0.9,1,[0.7,1.42,-1.1],0.04],
["b24-posterior-limb-callosal-fibres","Posterior limb callosal fibres","callosal fibres",0x56c26a,"t",[[[0.2,1.1,1.2],[0.7,0.9,1.5],[1.1,0.6,1.7]]],0.9,1,[0.7,1.02,1.5],0.04],
["b24-subcallosal-fasciculus","Subcallosal fasciculus","forebrain bundles",0xc9a4f0,"t",[[[0.4,1.1,-0.6],[0.6,0.6,-0.9],[0.8,0.1,-1.1]]],0.9,0,0,0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b24-external-sagittal-stratum","b24-internal-sagittal-stratum","b24-extreme-capsule-fibre-system","b24-anterior-limb-callosal-fibres","b24-posterior-limb-callosal-fibres","b24-subcallosal-fasciculus"].map(id=>({id:id,status:'m',node:'bswm'})))}}catch(e){console.warn('s24-deep-white-matter-3d.js: define failed (additions)',e)}
})();
})();
