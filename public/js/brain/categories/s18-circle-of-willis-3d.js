/* Human Atlas - BRAIN v2.2 SCENE: Circle of Willis and cerebral arteries (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bscow + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s18-circle-of-willis-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b18-internal-carotid-artery","Internal carotid artery","carotid system",0xe84a4a,"t",[[[1.0,-0.35,0.4],[0.85,-0.1,0.1],[0.8,0,-0.05]],[[-1.0,-0.35,0.4],[-0.85,-0.1,0.1],[-0.8,0,-0.05]]],0.95,1,[0.85,0.02,0.1],0.1],
["b18-a1-segment-of-anterior-cerebral-artery","A1 segment of anterior cerebral artery","anterior circulation",0xf2a03c,"t",[[[0.8,0,-0.05],[0.5,0,-0.4],[0.15,0,-0.65]],[[-0.8,0,-0.05],[-0.5,0,-0.4],[-0.15,0,-0.65]]],0.95,1,[0.5,0.12,-0.4],0.065],
["b18-anterior-communicating-artery","Anterior communicating artery","anterior circulation",0xe8d84a,"t",[[[0.15,0,-0.65],[-0.15,0,-0.65]]],0.95,1,[-0.15,0.12,-0.65],0.05],
["b18-pericallosal-artery","Pericallosal artery","anterior circulation",0xf2a03c,"t",[[[0.15,0.05,-0.65],[0.15,0.15,-1.2],[0.18,0.2,-2.0]],[[-0.15,0.05,-0.65],[-0.15,0.15,-1.2],[-0.18,0.2,-2.0]]],0.95,1,[0.15,0.27,-1.2],0.055],
["b18-m1-segment-of-middle-cerebral-artery","M1 segment of middle cerebral artery","anterior circulation",0xe86f9a,"t",[[[0.8,0,-0.05],[1.3,0,-0.15],[1.8,0,-0.3]],[[-0.8,0,-0.05],[-1.3,0,-0.15],[-1.8,0,-0.3]]],0.95,1,[1.3,0.12,-0.15],0.09],
["b18-m2-segment-of-middle-cerebral-artery","M2 segment of middle cerebral artery","anterior circulation",0xd9568a,"t",[[[1.8,0,-0.3],[2.2,0.05,-0.6],[2.6,0.1,-0.9]],[[-1.8,0,-0.3],[-2.2,0.05,-0.6],[-2.6,0.1,-0.9]]],0.95,1,0,0.06],
["b18-lenticulostriate-arteries","Lenticulostriate arteries","anterior circulation",0xf2b84a,"t",[[[1.3,0,-0.15],[1.3,0.25,-0.35]],[[-1.3,0,-0.15],[-1.3,0.25,-0.35]]],0.95,1,[1.3,0.37,-0.35],0.03],
["b18-anterior-choroidal-artery","Anterior choroidal artery","carotid system",0x9a6fd0,"t",[[[0.85,-0.05,0.1],[1.1,-0.1,0.45]],[[-0.85,-0.05,0.1],[-1.1,-0.1,0.45]]],0.95,0,0,0.035],
["b18-posterior-communicating-artery","Posterior communicating artery","posterior circulation",0x3cc4d6,"t",[[[0.82,0,0],[0.7,-0.03,0.5],[0.55,-0.05,0.9]],[[-0.82,0,0],[-0.7,-0.03,0.5],[-0.55,-0.05,0.9]]],0.95,1,[0.7,0.09,0.5],0.045],
["b18-p1-segment-of-posterior-cerebral-artery","P1 segment of posterior cerebral artery","posterior circulation",0x4a86e8,"t",[[[0,-0.05,1.05],[0.3,-0.05,0.95],[0.55,-0.05,0.9]],[[0,-0.05,1.05],[-0.3,-0.05,0.95],[-0.55,-0.05,0.9]]],0.95,1,[0.3,0.07,0.95],0.065],
["b18-p2-segment-of-posterior-cerebral-artery","P2 segment of posterior cerebral artery","posterior circulation",0x2f5cd0,"t",[[[0.55,-0.05,0.9],[1.1,-0.1,1.25],[1.5,-0.15,1.9]],[[-0.55,-0.05,0.9],[-1.1,-0.1,1.25],[-1.5,-0.15,1.9]]],0.95,1,[1.1,0.02,1.25],0.07],
["b18-basilar-artery","Basilar artery","posterior circulation",0x3cd6a0,"t",[[[0,-0.3,2.3],[0,-0.15,1.7],[0,-0.05,1.05]]],0.95,1,[0,-0.03,1.7],0.1],
["b18-superior-cerebellar-artery","Superior cerebellar artery","posterior circulation",0x7adbe8,"t",[[[0,-0.1,1.2],[0.5,-0.2,1.2],[1.1,-0.3,1.4]],[[0,-0.1,1.2],[-0.5,-0.2,1.2],[-1.1,-0.3,1.4]]],0.95,0,0,0.04],
["b18-anterior-inferior-cerebellar-artery","Anterior inferior cerebellar artery","posterior circulation",0x56c26a,"t",[[[0,-0.2,1.75],[0.5,-0.3,1.8],[1.0,-0.4,1.9]],[[0,-0.2,1.75],[-0.5,-0.3,1.8],[-1.0,-0.4,1.9]]],0.95,0,0,0.035],
["b18-vertebral-artery","Vertebral artery","posterior circulation",0xb048c6,"t",[[[0.7,-0.6,3.3],[0.4,-0.45,2.7],[0,-0.3,2.3]],[[-0.7,-0.6,3.3],[-0.4,-0.45,2.7],[0,-0.3,2.3]]],0.95,1,[0.4,-0.33,2.7],0.08],
["b18-posterior-inferior-cerebellar-artery","Posterior inferior cerebellar artery","posterior circulation",0xc058d6,"t",[[[0.45,-0.5,2.7],[0.9,-0.6,2.8]],[[-0.45,-0.5,2.7],[-0.9,-0.6,2.8]]],0.95,0,0,0.035],
["b18-thalamoperforating-arteries","Thalamoperforating arteries","posterior circulation",0xf26a5a,"t",[[[0,-0.05,1.05],[0,0.3,0.85]]],0.95,0,0,0.025]
];
EYX.N.bscow=['Circle of Willis and cerebral arteries',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0,0.5,{op:.06,s:[2.9,0.5,2.8]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bwsh=true;
 EYX.btn.bwshb=b=>{EYX.bwsh=!EYX.bwsh;shell.material.opacity=EYX.bwsh?.06:.01;b.textContent=EYX.bwsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bwsh)};
 return {t:'Circle of Willis and cerebral arteries',s:'Top view, anterior at top | red/pink = carotid and MCA, orange = ACA, blue = PCA, green/purple = vertebrobasilar',rd:12,rm:16,cam:[0, 1.1],tg:[0, 0, 0.9],ex:'<button id="bwshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Circle of Willis and cerebral arteries (schematic)','bscow',0xe84a4a,'Internal carotid, ACA, MCA, PCA, communicating arteries, basilar and vertebral arteries');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b18-a1-segment-of-anterior-cerebral-artery", "b18-anterior-choroidal-artery", "b18-anterior-communicating-artery", "b18-anterior-inferior-cerebellar-artery", "b18-basilar-artery", "b18-internal-carotid-artery", "b18-lenticulostriate-arteries", "b18-m1-segment-of-middle-cerebral-artery", "b18-m2-segment-of-middle-cerebral-artery", "b18-p1-segment-of-posterior-cerebral-artery", "b18-p2-segment-of-posterior-cerebral-artery", "b18-pericallosal-artery", "b18-posterior-communicating-artery", "b18-posterior-inferior-cerebellar-artery", "b18-superior-cerebellar-artery", "b18-thalamoperforating-arteries", "b18-vertebral-artery"].map(id=>({id:id,status:'m',node:'bscow'})))}}catch(e){console.warn('s18-circle-of-willis-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s18-circle-of-willis-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bscow;if(!N||typeof N[1]!=='function')return console.warn('s18-circle-of-willis-3d.js: bscow scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b18-cervical-internal-carotid-segment","Cervical internal carotid segment","carotid system",0xd93a3a,"t",[[[0.95,-0.6,2.7],[0.95,-0.55,2.5],[0.95,-0.5,2.3]],[[-0.95,-0.6,2.7],[-0.95,-0.55,2.5],[-0.95,-0.5,2.3]]],0.95,1,[0.95,-0.45,2.5],0.06],
["b18-petrous-internal-carotid-segment","Petrous internal carotid segment","carotid system",0xe84a4a,"t",[[[0.95,-0.5,2.3],[0.95,-0.47,2.1],[0.95,-0.45,1.9]],[[-0.95,-0.5,2.3],[-0.95,-0.47,2.1],[-0.95,-0.45,1.9]]],0.95,0,0,0.055],
["b18-cavernous-internal-carotid-segment","Cavernous internal carotid segment","carotid system",0xf26a5a,"t",[[[0.95,-0.45,1.9],[0.93,-0.42,1.65],[0.9,-0.4,1.4]],[[-0.95,-0.45,1.9],[-0.93,-0.42,1.65],[-0.9,-0.4,1.4]]],0.95,1,[0.95,-0.28,1.65],0.055],
["b18-clinoid-internal-carotid-segment","Clinoid internal carotid segment","carotid system",0xf2826a,"t",[[[0.9,-0.4,1.4],[0.89,-0.39,1.28],[0.88,-0.38,1.15]],[[-0.9,-0.4,1.4],[-0.89,-0.39,1.28],[-0.88,-0.38,1.15]]],0.95,0,0,0.05],
["b18-ophthalmic-segment-of-internal-carotid","Ophthalmic segment of internal carotid","carotid system",0xf2a03c,"t",[[[0.88,-0.38,1.15],[0.9,-0.37,0.95],[0.92,-0.36,0.75]],[[-0.88,-0.38,1.15],[-0.9,-0.37,0.95],[-0.92,-0.36,0.75]]],0.95,0,0,0.05],
["b18-communicating-segment-of-internal-carotid","Communicating segment of internal carotid","carotid system",0xf2b84a,"t",[[[0.92,-0.36,0.75],[0.96,-0.355,0.58],[1.0,-0.35,0.4]],[[-0.92,-0.36,0.75],[-0.96,-0.355,0.58],[-1.0,-0.35,0.4]]],0.95,0,0,0.05],
["b18-anterior-cerebral-artery","Anterior cerebral artery","anterior circulation",0xf2a03c,"t",[[[0.15,0.05,-0.65],[0.18,0.1,-1.3],[0.2,0.15,-1.9]],[[-0.15,0.05,-0.65],[-0.18,0.1,-1.3],[-0.2,0.15,-1.9]]],0.95,1,[0.2,0.27,-1.3],0.055],
["b18-a2-segment-of-anterior-cerebral-artery","A2 segment of anterior cerebral artery","anterior circulation",0xea9a30,"t",[[[0.15,0.05,-0.65],[0.16,0.1,-1.0],[0.17,0.15,-1.35]],[[-0.15,0.05,-0.65],[-0.16,0.1,-1.0],[-0.17,0.15,-1.35]]],0.95,0,0,0.04],
["b18-a3-segment-of-anterior-cerebral-artery","A3 segment of anterior cerebral artery","anterior circulation",0xe89020,"t",[[[0.17,0.15,-1.35],[0.18,0.18,-1.55],[0.19,0.2,-1.7]],[[-0.17,0.15,-1.35],[-0.18,0.18,-1.55],[-0.19,0.2,-1.7]]],0.95,0,0,0.035],
["b18-a4-segment-of-anterior-cerebral-artery","A4 segment of anterior cerebral artery","anterior circulation",0xe08618,"t",[[[0.19,0.2,-1.7],[0.2,0.23,-1.9],[0.2,0.25,-2.1]],[[-0.19,0.2,-1.7],[-0.2,0.23,-1.9],[-0.2,0.25,-2.1]]],0.95,0,0,0.032],
["b18-a5-segment-of-anterior-cerebral-artery","A5 segment of anterior cerebral artery","anterior circulation",0xd87c10,"t",[[[0.2,0.25,-2.1],[0.21,0.28,-2.25],[0.21,0.3,-2.4]],[[-0.2,0.25,-2.1],[-0.21,0.28,-2.25],[-0.21,0.3,-2.4]]],0.95,0,0,0.03],
["b18-recurrent-artery-of-heubner","Recurrent artery of Heubner","anterior circulation",0xf6c85a,"t",[[[0.16,0.08,-0.9],[0.4,0.05,-0.6],[0.6,0.02,-0.35]],[[-0.16,0.08,-0.9],[-0.4,0.05,-0.6],[-0.6,0.02,-0.35]]],0.95,1,[0.45,0.18,-0.6],0.025],
["b18-callosomarginal-artery","Callosomarginal artery","anterior circulation",0xf6b03c,"t",[[[0.2,0.2,-1.6],[0.45,0.3,-1.8],[0.6,0.35,-2.1]],[[-0.2,0.2,-1.6],[-0.45,0.3,-1.8],[-0.6,0.35,-2.1]]],0.95,0,0,0.03],
["b18-orbitofrontal-artery","Orbitofrontal artery","anterior circulation",0xf6a850,"t",[[[0.18,0.1,-1.2],[0.5,0.15,-1.35],[0.75,0.2,-1.5]],[[-0.18,0.1,-1.2],[-0.5,0.15,-1.35],[-0.75,0.2,-1.5]]],0.95,0,0,0.025],
["b18-frontopolar-artery","Frontopolar artery","anterior circulation",0xf6b860,"t",[[[0.2,0.2,-1.8],[0.45,0.25,-2.05],[0.6,0.3,-2.25]],[[-0.2,0.2,-1.8],[-0.45,0.25,-2.05],[-0.6,0.3,-2.25]]],0.95,0,0,0.025],
["b18-internal-frontal-arteries","Internal frontal arteries","anterior circulation",0xf6c070,"t",[[[0.15,0.15,-1.4],[0.35,0.2,-1.6],[0.5,0.25,-1.75]],[[-0.15,0.15,-1.4],[-0.35,0.2,-1.6],[-0.5,0.25,-1.75]]],0.95,0,0,0.022],
["b18-paracentral-artery","Paracentral artery","anterior circulation",0xf6d08a,"t",[[[0.2,0.25,-2.0],[0.3,0.28,-2.1],[0.4,0.3,-2.2]],[[-0.2,0.25,-2.0],[-0.3,0.28,-2.1],[-0.4,0.3,-2.2]]],0.95,0,0,0.022],
["b18-parietal-artery-of-aca","Parietal artery of ACA","anterior circulation",0xf6d8a0,"t",[[[0.2,0.3,-2.3],[0.28,0.32,-2.4],[0.35,0.35,-2.5]],[[-0.2,0.3,-2.3],[-0.28,0.32,-2.4],[-0.35,0.35,-2.5]]],0.95,0,0,0.022],
["b18-middle-cerebral-artery","Middle cerebral artery","anterior circulation",0xe86f9a,"t",[[[0.8,0.0,-0.05],[1.3,0.0,-0.2],[1.8,0.0,-0.4]],[[-0.8,0.0,-0.05],[-1.3,0.0,-0.2],[-1.8,0.0,-0.4]]],0.95,1,[1.3,0.12,-0.2],0.075],
["b18-m3-segment-of-middle-cerebral-artery","M3 segment of middle cerebral artery","anterior circulation",0xd9568a,"t",[[[2.6,0.1,-0.9],[2.75,0.13,-1.1],[2.9,0.15,-1.3]],[[-2.6,0.1,-0.9],[-2.75,0.13,-1.1],[-2.9,0.15,-1.3]]],0.95,0,0,0.045],
["b18-m4-segment-of-middle-cerebral-artery","M4 segment of middle cerebral artery","anterior circulation",0xc9467a,"t",[[[2.9,0.15,-1.3],[3.0,0.18,-1.5],[3.1,0.2,-1.7]],[[-2.9,0.15,-1.3],[-3.0,0.18,-1.5],[-3.1,0.2,-1.7]]],0.95,0,0,0.035],
["b18-lateral-orbitofrontal-artery","Lateral orbitofrontal artery","MCA branches",0xf6a0b8,"t",[[[1.9,0.0,-0.5],[2.2,0.05,-0.9],[2.4,0.1,-1.2]],[[-1.9,0.0,-0.5],[-2.2,0.05,-0.9],[-2.4,0.1,-1.2]]],0.95,0,0,0.025],
["b18-prefrontal-branches-of-mca","Prefrontal branches of MCA","MCA branches",0xf6b0c4,"t",[[[2.4,0.1,-1.2],[2.5,0.12,-1.35],[2.6,0.15,-1.5]],[[-2.4,0.1,-1.2],[-2.5,0.12,-1.35],[-2.6,0.15,-1.5]]],0.95,0,0,0.022],
["b18-precentral-artery","Precentral artery","MCA branches",0xf6c0d0,"t",[[[2.2,0.05,-0.6],[2.35,0.08,-0.7],[2.5,0.1,-0.8]],[[-2.2,0.05,-0.6],[-2.35,0.08,-0.7],[-2.5,0.1,-0.8]]],0.95,0,0,0.025],
["b18-central-artery-of-mca","Central artery of MCA","MCA branches",0xf6d0dc,"t",[[[2.3,0.05,-0.5],[2.45,0.08,-0.55],[2.6,0.1,-0.6]],[[-2.3,0.05,-0.5],[-2.45,0.08,-0.55],[-2.6,0.1,-0.6]]],0.95,0,0,0.025],
["b18-anterior-parietal-artery","Anterior parietal artery","MCA branches",0xf6b8c8,"t",[[[2.4,0.1,-0.3],[2.55,0.12,-0.35],[2.7,0.15,-0.4]],[[-2.4,0.1,-0.3],[-2.55,0.12,-0.35],[-2.7,0.15,-0.4]]],0.95,0,0,0.025],
["b18-posterior-parietal-artery","Posterior parietal artery","MCA branches",0xf6a8bc,"t",[[[2.4,0.1,-0.1],[2.55,0.12,-0.1],[2.7,0.15,-0.1]],[[-2.4,0.1,-0.1],[-2.55,0.12,-0.1],[-2.7,0.15,-0.1]]],0.95,0,0,0.025],
["b18-angular-artery","Angular artery","MCA branches",0xf698b0,"t",[[[2.5,0.1,0.2],[2.65,0.12,0.25],[2.8,0.15,0.3]],[[-2.5,0.1,0.2],[-2.65,0.12,0.25],[-2.8,0.15,0.3]]],0.95,1,[2.65,0.28,0.25],0.025],
["b18-temporopolar-artery","Temporopolar artery","MCA branches",0xe890a8,"t",[[[1.8,0.0,0.0],[1.95,0.03,-0.15],[2.1,0.05,-0.3]],[[-1.8,0.0,0.0],[-1.95,0.03,-0.15],[-2.1,0.05,-0.3]]],0.95,0,0,0.022],
["b18-anterior-temporal-artery","Anterior temporal artery","MCA branches",0xe888a0,"t",[[[2.0,0.0,0.1],[2.15,0.03,0.15],[2.3,0.05,0.2]],[[-2.0,0.0,0.1],[-2.15,0.03,0.15],[-2.3,0.05,0.2]]],0.95,0,0,0.022],
["b18-middle-temporal-artery","Middle temporal artery","MCA branches",0xe88098,"t",[[[2.1,0.0,0.4],[2.25,0.03,0.5],[2.4,0.05,0.6]],[[-2.1,0.0,0.4],[-2.25,0.03,0.5],[-2.4,0.05,0.6]]],0.95,0,0,0.022],
["b18-posterior-temporal-artery","Posterior temporal artery","MCA branches",0xe87890,"t",[[[2.0,0.0,0.7],[2.15,0.03,0.85],[2.3,0.05,1.0]],[[-2.0,0.0,0.7],[-2.15,0.03,0.85],[-2.3,0.05,1.0]]],0.95,0,0,0.022],
["b18-temporoccipital-artery","Temporoccipital artery","MCA branches",0xe87088,"t",[[[1.9,0.0,1.0],[2.05,0.03,1.15],[2.2,0.05,1.3]],[[-1.9,0.0,1.0],[-2.05,0.03,1.15],[-2.2,0.05,1.3]]],0.95,0,0,0.022],
["b18-posterior-cerebral-artery","Posterior cerebral artery","posterior circulation",0x4a86e8,"t",[[[0.55,-0.05,0.9],[1.1,-0.1,1.4],[1.5,-0.15,2.0]],[[-0.55,-0.05,0.9],[-1.1,-0.1,1.4],[-1.5,-0.15,2.0]]],0.95,1,[1.1,0.02,1.4],0.055],
["b18-p3-segment-of-posterior-cerebral-artery","P3 segment of posterior cerebral artery","posterior circulation",0x3a76d8,"t",[[[1.5,-0.15,1.9],[1.65,-0.18,2.1],[1.8,-0.2,2.3]],[[-1.5,-0.15,1.9],[-1.65,-0.18,2.1],[-1.8,-0.2,2.3]]],0.95,0,0,0.04],
["b18-p4-segment-of-posterior-cerebral-artery","P4 segment of posterior cerebral artery","posterior circulation",0x2f6cd0,"t",[[[1.8,-0.2,2.3],[1.9,-0.23,2.45],[2.0,-0.25,2.6]],[[-1.8,-0.2,2.3],[-1.9,-0.23,2.45],[-2.0,-0.25,2.6]]],0.95,0,0,0.035],
["b18-calcarine-artery","Calcarine artery","PCA branches",0x6a9ae8,"t",[[[1.8,-0.2,2.2],[1.65,-0.25,2.55],[1.5,-0.3,2.9]],[[-1.8,-0.2,2.2],[-1.65,-0.25,2.55],[-1.5,-0.3,2.9]]],0.95,1,[1.65,-0.12,2.55],0.028],
["b18-parieto-occipital-artery","Parieto-occipital artery","PCA branches",0x7aa8f0,"t",[[[1.7,-0.2,2.2],[1.45,-0.25,2.5],[1.2,-0.3,2.8]],[[-1.7,-0.2,2.2],[-1.45,-0.25,2.5],[-1.2,-0.3,2.8]]],0.95,0,0,0.028],
["b18-posterior-temporal-branches-of-pca","Posterior temporal branches of PCA","PCA branches",0x8ab4f8,"t",[[[1.3,-0.12,1.7],[1.45,-0.15,1.85],[1.6,-0.18,2.0]],[[-1.3,-0.12,1.7],[-1.45,-0.15,1.85],[-1.6,-0.18,2.0]]],0.95,0,0,0.024],
["b18-thalamogeniculate-arteries","Thalamogeniculate arteries","posterior circulation",0xf26a5a,"t",[[[0.55,-0.05,0.95],[0.52,0.1,1.05],[0.5,0.2,1.1]],[[-0.55,-0.05,0.95],[-0.52,0.1,1.05],[-0.5,0.2,1.1]]],0.95,0,0,0.022],
["b18-posterior-choroidal-arteries","Posterior choroidal arteries","posterior circulation",0xc058d6,"t",[[[0.5,-0.05,1.0],[0.45,0.12,1.15],[0.4,0.25,1.25]],[[-0.5,-0.05,1.0],[-0.45,0.12,1.15],[-0.4,0.25,1.25]]],0.95,1,[0.45,0.38,1.15],0.022],
["b18-pontine-arteries","Pontine arteries","brainstem branches",0xf6c85a,"t",[[[0.0,-0.2,1.7],[0.2,-0.23,1.72],[0.35,-0.25,1.75]],[[0.0,-0.2,1.7],[-0.2,-0.23,1.72],[-0.35,-0.25,1.75]]],0.95,0,0,0.018],
["b18-aica-labyrinthine-branch","AICA labyrinthine branch","brainstem branches",0x8ae8b8,"t",[[[1.0,-0.4,1.9],[1.15,-0.43,1.92],[1.25,-0.45,1.95]],[[-1.0,-0.4,1.9],[-1.15,-0.43,1.92],[-1.25,-0.45,1.95]]],0.95,0,0,0.018],
["b18-anterior-spinal-artery","Anterior spinal artery","brainstem branches",0xe8506a,"t",[[[0.04,-0.35,2.4],[0.04,-0.38,2.65],[0.04,-0.4,2.9]],[[-0.04,-0.35,2.4],[-0.04,-0.38,2.65],[-0.04,-0.4,2.9]]],0.95,1,[0.16,-0.28,2.65],0.025],
["b18-posterior-spinal-arteries","Posterior spinal arteries","brainstem branches",0xf27a8a,"t",[[[0.1,-0.45,2.6],[0.11,-0.48,2.8],[0.12,-0.5,3.0]],[[-0.1,-0.45,2.6],[-0.11,-0.48,2.8],[-0.12,-0.5,3.0]]],0.95,0,0,0.02],
["b18-posterior-meningeal-artery","Posterior meningeal artery","brainstem branches",0xd8a0e8,"t",[[[0.6,-0.55,3.0],[0.7,-0.58,3.1],[0.8,-0.6,3.2]],[[-0.6,-0.55,3.0],[-0.7,-0.58,3.1],[-0.8,-0.6,3.2]]],0.95,0,0,0.018],
["b18-meningohypophyseal-trunk","Meningohypophyseal trunk","carotid system",0xf2d24a,"t",[[[0.95,-0.45,1.8],[1.0,-0.38,1.75],[1.05,-0.3,1.7]],[[-0.95,-0.45,1.8],[-1.0,-0.38,1.75],[-1.05,-0.3,1.7]]],0.95,0,0,0.02],
["b18-inferolateral-trunk","Inferolateral trunk","carotid system",0xf6e08a,"t",[[[0.92,-0.42,1.6],[0.98,-0.34,1.58],[1.05,-0.25,1.55]],[[-0.92,-0.42,1.6],[-0.98,-0.34,1.58],[-1.05,-0.25,1.55]]],0.95,0,0,0.02]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b18-cervical-internal-carotid-segment","b18-petrous-internal-carotid-segment","b18-cavernous-internal-carotid-segment","b18-clinoid-internal-carotid-segment","b18-ophthalmic-segment-of-internal-carotid","b18-communicating-segment-of-internal-carotid","b18-anterior-cerebral-artery","b18-a2-segment-of-anterior-cerebral-artery","b18-a3-segment-of-anterior-cerebral-artery","b18-a4-segment-of-anterior-cerebral-artery","b18-a5-segment-of-anterior-cerebral-artery","b18-recurrent-artery-of-heubner","b18-callosomarginal-artery","b18-orbitofrontal-artery","b18-frontopolar-artery","b18-internal-frontal-arteries","b18-paracentral-artery","b18-parietal-artery-of-aca","b18-middle-cerebral-artery","b18-m3-segment-of-middle-cerebral-artery","b18-m4-segment-of-middle-cerebral-artery","b18-lateral-orbitofrontal-artery","b18-prefrontal-branches-of-mca","b18-precentral-artery","b18-central-artery-of-mca","b18-anterior-parietal-artery","b18-posterior-parietal-artery","b18-angular-artery","b18-temporopolar-artery","b18-anterior-temporal-artery","b18-middle-temporal-artery","b18-posterior-temporal-artery","b18-temporoccipital-artery","b18-posterior-cerebral-artery","b18-p3-segment-of-posterior-cerebral-artery","b18-p4-segment-of-posterior-cerebral-artery","b18-calcarine-artery","b18-parieto-occipital-artery","b18-posterior-temporal-branches-of-pca","b18-thalamogeniculate-arteries","b18-posterior-choroidal-arteries","b18-pontine-arteries","b18-aica-labyrinthine-branch","b18-anterior-spinal-artery","b18-posterior-spinal-arteries","b18-posterior-meningeal-artery","b18-meningohypophyseal-trunk","b18-inferolateral-trunk"].map(id=>({id:id,status:'m',node:'bscow'})))}}catch(e){console.warn('s18-circle-of-willis-3d.js: define failed (additions)',e)}
})();
})();
