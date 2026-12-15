/* Human Atlas - BRAIN v2.2 SCENE: Dural folds and venous sinuses (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bssinus + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s16-dura-sinuses-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b16-superior-sagittal-sinus","Superior sagittal sinus","dural venous sinus",0x3a6fd0,"t",[[[0,-0.2,-2.0],[0,1.0,-1.9],[0,1.65,-0.9],[0,1.85,0.2],[0,1.5,1.4],[0,0.9,1.95]]],0.95,1,[0,1.97,0.2],0.09],
["b16-inferior-sagittal-sinus","Inferior sagittal sinus","dural venous sinus",0x7adbe8,"t",[[[0,0.8,-1.0],[0,1.0,-0.2],[0,0.85,0.5]]],0.95,1,[0,1.12,-0.2],0.045],
["b16-straight-sinus","Straight sinus","dural venous sinus",0x4aa8e8,"t",[[[0,0.65,0.55],[0,0.8,1.1],[0,0.9,1.9]]],0.95,1,[0,0.92,1.1],0.07],
["b16-vein-of-galen","Vein of Galen","deep drainage",0xe8506a,"e",[0,0.62,0.6,0.1,0.08,0.15],0.92,1,[0,0.73,0.6]],
["b16-confluence-of-sinuses","Confluence of sinuses","dural venous sinus",0xf2d24a,"e",[0,0.9,2.0,0.14,0.14,0.14],0.92,1,[0,1.06,2.0]],
["b16-transverse-sinus","Transverse sinus","dural venous sinus",0x2f5cd0,"t",[[[0,0.9,2.0],[1.0,0.85,1.9],[1.6,0.5,1.6]]],0.95,1,[1.0,0.97,1.9],0.075],
["b16-sigmoid-sinus","Sigmoid sinus","dural venous sinus",0x3cc4d6,"t",[[[1.6,0.5,1.6],[1.75,-0.2,1.5],[1.65,-0.9,1.3]]],0.95,1,[1.75,-0.08,1.5],0.08],
["b16-superior-petrosal-sinus","Superior petrosal sinus","dural venous sinus",0x56c26a,"t",[[[0.55,-0.55,-0.2],[1.2,-0.3,0.7],[1.6,0.4,1.5]]],0.95,1,0,0.04],
["b16-inferior-petrosal-sinus","Inferior petrosal sinus","dural venous sinus",0x3cd6a0,"t",[[[0.55,-0.75,-0.3],[1.1,-1.0,0.2],[1.65,-1.0,1.2]]],0.95,1,0,0.04],
["b16-cavernous-sinus","Cavernous sinus","dural venous sinus",0xe8863a,"e",[0.55,-0.65,-0.45,0.16,0.14,0.35],0.92,1,[0.55,-0.49,-0.45]],
["b16-intercavernous-sinus","Intercavernous sinus","dural venous sinus",0xe8863a,"t",[[[0.55,-0.65,-0.7],[0,-0.65,-0.7],[-0.55,-0.65,-0.7]]],0.95,0,0,0.03],
["b16-falx-cerebri","Falx cerebri","dural fold",0xb8c0d0,"e",[0,0.65,0,0.03,1.15,2.0],0.3,1,[0,1.62,0]],
["b16-tentorium-cerebelli","Tentorium cerebelli","dural fold",0xd0a860,"e",[0,0.3,1.3,1.5,0.03,0.9],0.35,1,[0,0.37,1.3]],
["b16-diaphragma-sellae","Diaphragma sellae","dural fold",0xf26a5a,"e",[0,-0.85,-0.55,0.25,0.02,0.2],0.92,0,0],
["b16-arachnoid-granulations","Arachnoid granulations","CSF drainage",0xf2f2f2,"e",[0,1.9,-0.3,0.08,0.07,0.2],0.92,1,[0,2.01,-0.3]],
["b16-basilar-venous-plexus","Basilar venous plexus","venous plexus",0xc058d6,"t",[[[0,-0.85,-0.1],[0,-1.1,0.5]]],0.95,0,0,0.05]
];
EYX.N.bssinus=['Dural folds and venous sinuses',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.45,0,{op:.06,s:[2.0,1.7,2.4]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bdsh=true;
 EYX.btn.bdshb=b=>{EYX.bdsh=!EYX.bdsh;shell.material.opacity=EYX.bdsh?.06:.01;b.textContent=EYX.bdsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bdsh)};
 return {t:'Dural folds and venous sinuses',s:'Right side, anterior left | blue shades = sinuses | tan/grey sheets = falx and tentorium',rd:8.5,rm:12,cam:[-1.2, 0.3],tg:[0, 0.5, 0.3],ex:'<button id="bdshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Dural folds and venous sinuses (schematic)','bssinus',0x3a6fd0,'Falx, tentorium, superior sagittal, straight, transverse, sigmoid, petrosal and cavernous sinuses');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b16-arachnoid-granulations", "b16-basilar-venous-plexus", "b16-cavernous-sinus", "b16-confluence-of-sinuses", "b16-diaphragma-sellae", "b16-falx-cerebri", "b16-inferior-petrosal-sinus", "b16-inferior-sagittal-sinus", "b16-intercavernous-sinus", "b16-sigmoid-sinus", "b16-straight-sinus", "b16-superior-petrosal-sinus", "b16-superior-sagittal-sinus", "b16-tentorium-cerebelli", "b16-transverse-sinus", "b16-vein-of-galen"].map(id=>({id:id,status:'m',node:'bssinus'})))}}catch(e){console.warn('s16-dura-sinuses-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s16-dura-sinuses-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bssinus;if(!N||typeof N[1]!=='function')return console.warn('s16-dura-sinuses-3d.js: bssinus scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b16-periosteal-layer-of-cranial-dura","Periosteal layer of cranial dura","meningeal layers",0xd8c0a0,"e",[0.0,0.5,0.0,1.9,1.7,2.3],0.1,1,[1.55,1.85,0.2]],
["b16-meningeal-layer-of-cranial-dura","Meningeal layer of cranial dura","meningeal layers",0xc8b090,"e",[0.0,0.5,0.0,1.85,1.65,2.25],0.1,1,[1.5,1.7,0.2]],
["b16-dural-border-cell-layer","Dural border cell layer","meningeal layers",0xe8d0b0,"e",[0.0,0.5,0.0,1.82,1.62,2.2],0.12,0,0],
["b16-arachnoid-barrier-layer","Arachnoid barrier layer","meningeal layers",0xb8d8f0,"e",[0.0,0.5,0.0,1.78,1.58,2.15],0.14,1,[1.45,1.55,0.2]],
["b16-arachnoid-trabeculae","Arachnoid trabeculae","meningeal layers",0xdddddd,"t",[[[1.5,1.2,-0.5],[1.42,1.1,-0.45],[1.32,1.0,-0.4]],[[1.4,0.6,0.5],[1.35,0.5,0.55],[1.3,0.4,0.6]]],0.9,0,0,0.012],
["b16-pia-mater","Pia mater","meningeal layers",0xf0a8c0,"e",[0.0,0.45,0.0,1.6,1.45,2.0],0.16,1,[1.35,1.35,0.2]],
["b16-pial-septa","Pial septa","meningeal layers",0xf6c8d8,"t",[[[1.4,0.8,0.2],[1.46,0.95,0.3],[1.5,1.1,0.4]]],0.9,0,0,0.01],
["b16-falx-cerebelli","Falx cerebelli","dural fold",0xb8c0d0,"e",[0.0,0.1,1.7,0.02,0.35,0.45],0.35,1,[0.14,0.3,1.7]],
["b16-occipital-sinus","Occipital sinus","dural venous sinus",0x4a86e8,"t",[[[0.0,0.9,2.0],[0.0,0.45,2.1],[0.0,0.05,1.95]]],0.95,1,[0.16,0.45,2.1],0.03],
["b16-sphenoparietal-sinus","Sphenoparietal sinus","dural venous sinus",0x7adbe8,"t",[[[0.9,0.2,-0.95],[1.05,0.1,-0.8],[1.2,0.0,-0.68]]],0.95,0,0,0.03],
["b16-marginal-sinus","Marginal sinus","dural venous sinus",0x56c26a,"t",[[[0.85,-0.8,1.65],[0.45,-0.83,1.8],[0.0,-0.85,1.9]]],0.95,0,0,0.025],
["b16-emissary-veins","Emissary veins","venous connections",0xf2a03c,"t",[[[1.6,1.3,-0.5],[1.75,1.42,-0.5],[1.88,1.52,-0.5]]],0.9,0,0,0.02],
["b16-diploic-veins","Diploic veins","venous connections",0xe8d84a,"t",[[[1.4,1.5,0.3],[1.58,1.56,0.4],[1.72,1.6,0.5]]],0.9,0,0,0.02],
["b16-internal-cerebral-veins","Internal cerebral veins","deep drainage",0x3a6fd0,"t",[[[0.12,0.5,-0.75],[0.13,0.6,-0.2],[0.14,0.62,0.2],[0.14,0.62,0.5]]],0.95,1,[0.28,0.75,-0.2],0.03],
["b16-basal-vein-of-rosenthal","Basal vein of Rosenthal","deep drainage",0xe8863a,"t",[[[0.2,-0.6,-0.6],[0.45,-0.68,-0.2],[0.6,-0.7,0.1],[0.5,-0.2,0.8],[0.2,0.45,0.85]]],0.95,1,[0.72,-0.55,0.1],0.03],
["b16-superior-anastomotic-vein","Superior anastomotic vein","superficial drainage",0x56c26a,"t",[[[1.5,0.9,-0.3],[1.1,1.4,-0.3],[0.6,1.7,-0.3],[0.15,1.85,-0.3]]],0.9,1,[1.0,1.5,-0.3],0.025],
["b16-inferior-anastomotic-vein","Inferior anastomotic vein","superficial drainage",0xf26a5a,"t",[[[1.9,-0.2,0.4],[1.9,-0.2,1.0],[1.6,0.2,1.6],[1.1,0.6,1.9]]],0.9,0,0,0.025],
["b16-cerebellomedullary-cistern","Cerebellomedullary cistern","subarachnoid cisterns",0x9ad8f0,"e",[0.4,-0.85,1.0,0.35,0.25,0.3],0.2,1,[0.78,-0.7,1.0]],
["b16-interpeduncular-cistern","Interpeduncular cistern","subarachnoid cisterns",0x8ac8e8,"e",[0.05,-0.45,-0.75,0.15,0.15,0.12],0.25,1,[0.2,-0.3,-0.75]],
["b16-chiasmatic-cistern","Chiasmatic cistern","subarachnoid cisterns",0x7ab8e0,"e",[0.1,-0.55,-0.95,0.25,0.12,0.15],0.22,0,0],
["b16-ambient-cistern","Ambient cistern","subarachnoid cisterns",0x6aa8d8,"t",[[[0.35,-0.4,0.1],[0.4,-0.2,0.5],[0.35,0.05,0.85],[0.3,0.2,1.0]]],0.2,0,0,0.08],
["b16-quadrigeminal-cistern","Quadrigeminal cistern","subarachnoid cisterns",0x5a98d0,"e",[0.15,0.35,0.9,0.2,0.15,0.18],0.22,1,[0.42,0.5,0.9]],
["b16-prepontine-cistern","Prepontine cistern","subarachnoid cisterns",0x9ac8e8,"e",[0.15,-0.55,0.1,0.22,0.18,0.25],0.2,0,0],
["b16-suprasellar-cistern","Suprasellar cistern","subarachnoid cisterns",0xaad8f0,"e",[0.05,-0.7,-0.6,0.2,0.12,0.15],0.2,0,0],
["b16-sylvian-cistern","Sylvian cistern","subarachnoid cisterns",0xb8e0f8,"t",[[[1.2,-0.2,-0.7],[1.45,-0.05,-0.5],[1.6,0.05,-0.3],[1.7,0.1,-0.1]]],0.22,1,[1.6,0.16,-0.4],0.06]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b16-periosteal-layer-of-cranial-dura","b16-meningeal-layer-of-cranial-dura","b16-dural-border-cell-layer","b16-arachnoid-barrier-layer","b16-arachnoid-trabeculae","b16-pia-mater","b16-pial-septa","b16-falx-cerebelli","b16-occipital-sinus","b16-sphenoparietal-sinus","b16-marginal-sinus","b16-emissary-veins","b16-diploic-veins","b16-internal-cerebral-veins","b16-basal-vein-of-rosenthal","b16-superior-anastomotic-vein","b16-inferior-anastomotic-vein","b16-cerebellomedullary-cistern","b16-interpeduncular-cistern","b16-chiasmatic-cistern","b16-ambient-cistern","b16-quadrigeminal-cistern","b16-prepontine-cistern","b16-suprasellar-cistern","b16-sylvian-cistern"].map(id=>({id:id,status:'m',node:'bssinus'})))}}catch(e){console.warn('s16-dura-sinuses-3d.js: define failed (additions)',e)}
})();
})();
