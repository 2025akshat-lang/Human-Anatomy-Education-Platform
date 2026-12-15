/* Human Atlas - BRAIN v2.2 SCENE: Medial surface sulci and landmarks (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsmed + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s27-medial-landmarks-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b27-longitudinal-cerebral-fissure","Longitudinal cerebral fissure","landmark",0xdfe6f2,"e",[0,0.4,0,0.04,1.3,2.3],0.12,0,0],
["b27-callosal-sulcus","Callosal sulcus","medial sulci",0xe8d84a,"t",[[[0,0.9,-1.3],[0,1.1,-0.4],[0,1.05,0.5],[0,0.8,1.0]]],0.95,1,[0,1.17,0.5],0.05],
["b27-marginal-ramus-of-cingulate-sulcus","Marginal ramus of cingulate sulcus","medial sulci",0xf2a03c,"t",[[[0,1.2,0.2],[0,1.5,0.5],[0,1.75,0.5]]],0.95,1,[0,1.62,0.5],0.04],
["b27-subparietal-sulcus","Subparietal sulcus","medial sulci",0x56c26a,"t",[[[0,1.0,0.6],[0,1.25,1.0],[0,1.3,1.3]]],0.95,1,[0,1.37,1.0],0.04],
["b27-parieto-occipital-fissure","Parieto-occipital fissure","medial sulci",0xe84a4a,"t",[[[0,1.4,1.2],[0,1.0,1.4],[0,0.7,1.55]]],0.95,1,[0,1.12,1.4],0.05],
["b27-calcarine-sulcus-anterior-part","Calcarine sulcus anterior part","medial sulci",0xe86f9a,"t",[[[0,0.6,1.3],[0,0.5,1.6]]],0.95,1,[0,0.62,1.6],0.045],
["b27-calcarine-sulcus-posterior-part","Calcarine sulcus posterior part","medial sulci",0xd9568a,"t",[[[0,0.5,1.6],[0,0.5,2.0]]],0.95,1,[0,0.62,2.0],0.045],
["b27-collateral-sulcus-anterior-part","Collateral sulcus anterior part","medial sulci",0x3cc4d6,"t",[[[0,-0.5,-0.4],[0,-0.45,0.3]]],0.95,1,[0,-0.33,0.3],0.04],
["b27-collateral-sulcus-posterior-part","Collateral sulcus posterior part","medial sulci",0x4a86e8,"t",[[[0,-0.45,0.3],[0,-0.2,1.1],[0,0.15,1.6]]],0.95,1,[0,-0.08,1.1],0.04],
["b27-rostral-sulcus","Rostral sulcus","medial sulci",0x9a6fd0,"t",[[[0,0.1,-1.9],[0,0.0,-1.6]]],0.95,1,[0,0.12,-1.6],0.04],
["b27-subcallosal-sulcus","Subcallosal sulcus","medial sulci",0xc058d6,"t",[[[0,0.55,-1.35],[0,0.6,-1.2]]],0.95,1,[0,0.72,-1.2],0.04],
["b27-hippocampal-sulcus","Hippocampal sulcus","medial sulci",0xf26a5a,"t",[[[0,-0.35,-0.3],[0,-0.2,0.5]]],0.95,1,[0,-0.08,0.5],0.03],
["b27-rhinal-sulcus","Rhinal sulcus","medial sulci",0xe8863a,"t",[[[0,-0.4,-0.9],[0,-0.5,-0.5]]],0.95,1,[0,-0.38,-0.5],0.03],
["b27-posterior-perforated-substance","Posterior perforated substance","landmark",0xf2f2f2,"t",[[[0,-0.6,-0.1],[0,-0.6,0.0]]],0.95,1,[0,-0.48,0.0],0.06],
["b27-occipital-notch","Occipital notch","lateral landmarks",0xffffff,"t",[[[0,-0.2,1.8],[0,-0.3,1.9]]],0.95,1,[0,-0.18,1.9],0.05],
["b27-temporal-notch","Temporal notch","lateral landmarks",0xdddddd,"t",[[[0,-0.5,-1.6],[0,-0.6,-1.5]]],0.95,1,[0,-0.48,-1.5],0.05]
];
EYX.N.bsmed=['Medial surface sulci and landmarks',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.4,0,{op:.06,s:[0.6,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bmdsh=true;
 EYX.btn.bmdshb=b=>{EYX.bmdsh=!EYX.bmdsh;shell.material.opacity=EYX.bmdsh?.06:.01;b.textContent=EYX.bmdsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bmdsh)};
 return {t:'Medial surface sulci and landmarks',s:'Medial view, front left | warm lines = cingulate and parieto-occipital system | pink = calcarine | blue = collateral',rd:7,rm:10,cam:[-1.45, 0.2],tg:[0, 0.4, 0],ex:'<button id="bmdshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Medial surface sulci and landmarks (schematic)','bsmed',0xdfe6f2,'Callosal, subparietal, parieto-occipital, calcarine and collateral sulci and fissures');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b27-calcarine-sulcus-anterior-part", "b27-calcarine-sulcus-posterior-part", "b27-callosal-sulcus", "b27-collateral-sulcus-anterior-part", "b27-collateral-sulcus-posterior-part", "b27-hippocampal-sulcus", "b27-longitudinal-cerebral-fissure", "b27-marginal-ramus-of-cingulate-sulcus", "b27-occipital-notch", "b27-parieto-occipital-fissure", "b27-posterior-perforated-substance", "b27-rhinal-sulcus", "b27-rostral-sulcus", "b27-subcallosal-sulcus", "b27-subparietal-sulcus", "b27-temporal-notch"].map(id=>({id:id,status:'m',node:'bsmed'})))}}catch(e){console.warn('s27-medial-landmarks-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s27-medial-landmarks-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsmed;if(!N||typeof N[1]!=='function')return console.warn('s27-medial-landmarks-3d.js: bsmed scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b27-transverse-cerebral-fissure","Transverse cerebral fissure","landmark",0xdfe6f2,"t",[[[0.0,0.05,-0.8],[0.0,0.1,0.3],[0.0,0.25,1.3]]],0.45,1,[0.0,0.42,0.3],0.04],
["b27-lunate-sulcus","Lunate sulcus","lateral surface sulci",0xe8d84a,"t",[[[0.45,0.78,1.5],[0.45,0.62,1.6],[0.45,0.45,1.7]]],0.9,0,0,0.03],
["b27-intraparietal-sulcus-anterior-part","Intraparietal sulcus anterior part","lateral surface sulci",0xf2a03c,"t",[[[0.45,1.05,0.3],[0.45,1.0,0.5],[0.45,0.95,0.7]]],0.9,0,0,0.03],
["b27-intraparietal-sulcus-posterior-part","Intraparietal sulcus posterior part","lateral surface sulci",0xe8863a,"t",[[[0.45,0.95,0.7],[0.45,0.9,0.95],[0.45,0.85,1.2]]],0.9,0,0,0.03],
["b27-superior-temporal-sulcus-anterior-part","Superior temporal sulcus anterior part","lateral surface sulci",0x3cc4d6,"t",[[[0.45,0.2,-1.3],[0.45,0.25,-0.95],[0.45,0.3,-0.6]]],0.9,0,0,0.03],
["b27-superior-temporal-sulcus-posterior-part","Superior temporal sulcus posterior part","lateral surface sulci",0x4a86e8,"t",[[[0.45,0.3,-0.6],[0.45,0.38,-0.15],[0.45,0.45,0.3]]],0.9,0,0,0.03],
["b27-central-sulcus-of-insula","Central sulcus of insula","insular sulci",0x9a6fd0,"t",[[[0.3,0.08,-0.45],[0.3,0.02,-0.38],[0.3,-0.05,-0.3]]],0.9,1,[0.42,0.18,-0.38],0.02],
["b27-precentral-insular-sulcus","Precentral insular sulcus","insular sulci",0xc058d6,"t",[[[0.3,0.12,-0.52],[0.3,0.06,-0.44],[0.3,0.0,-0.36]]],0.9,0,0,0.02],
["b27-postcentral-insular-sulcus","Postcentral insular sulcus","insular sulci",0x56c26a,"t",[[[0.3,0.0,-0.28],[0.3,-0.05,-0.22],[0.3,-0.1,-0.15]]],0.9,0,0,0.02],
["b27-anterior-limiting-sulcus-of-insula","Anterior limiting sulcus of insula","insular sulci",0x2aa880,"t",[[[0.3,0.25,-0.62],[0.3,0.0,-0.56],[0.3,-0.25,-0.5]]],0.9,1,[0.42,0.3,-0.6],0.025],
["b27-posterior-limiting-sulcus-of-insula","Posterior limiting sulcus of insula","insular sulci",0x8ae8b0,"t",[[[0.3,0.2,-0.05],[0.3,0.0,-0.02],[0.3,-0.2,0.0]]],0.9,1,[0.42,0.28,-0.05],0.025]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b27-transverse-cerebral-fissure","b27-lunate-sulcus","b27-intraparietal-sulcus-anterior-part","b27-intraparietal-sulcus-posterior-part","b27-superior-temporal-sulcus-anterior-part","b27-superior-temporal-sulcus-posterior-part","b27-central-sulcus-of-insula","b27-precentral-insular-sulcus","b27-postcentral-insular-sulcus","b27-anterior-limiting-sulcus-of-insula","b27-posterior-limiting-sulcus-of-insula"].map(id=>({id:id,status:'m',node:'bsmed'})))}}catch(e){console.warn('s27-medial-landmarks-3d.js: define failed (additions)',e)}
})();
})();
