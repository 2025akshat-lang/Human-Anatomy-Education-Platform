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
})();
