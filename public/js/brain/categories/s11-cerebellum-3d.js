/* Human Atlas - BRAIN v2.2 SCENE: Cerebellum: lobes, nuclei and peduncles (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bscereb + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s11-cerebellum-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b11-cerebellar-vermis","Cerebellar vermis","cerebellar midline",0xf2d24a,"e",[0,0.1,0.3,0.22,0.2,1.0],0.9,1,[0,0.31,0.3]],
["b11-anterior-lobe-of-cerebellum","Anterior lobe of cerebellum","cerebellar lobes",0x4aa8e8,"e",[0.0,0.25,-0.55,1.0,0.2,0.28],0.55,1,[0.0,0.46,-0.55]],
["b11-posterior-lobe-of-cerebellum","Posterior lobe of cerebellum","cerebellar lobes",0x56c26a,"e",[0.85,0.0,0.55,0.85,0.25,0.8],0.5,1,[0.85,0.25,0.55]],
["b11-cerebellar-hemisphere","Cerebellar hemisphere","cerebellar lobes",0x56c26a,"e",[-0.85,0.0,0.55,0.85,0.25,0.8],0.5,0,0],
["b11-flocculonodular-lobe","Flocculonodular lobe","cerebellar lobes",0xe86f9a,"e",[1.25,-0.35,-0.2,0.22,0.2,0.3],0.92,1,[1.25,-0.14,-0.2]],
["b11-flocculus","Flocculus","cerebellar lobes",0xe86f9a,"e",[-1.25,-0.35,-0.2,0.22,0.2,0.3],0.92,0,0],
["b11-nodule-of-vermis","Nodule of vermis","cerebellar midline",0xd9568a,"e",[0,-0.3,0.0,0.15,0.15,0.2],0.92,1,[0,-0.13,0.0]],
["b11-cerebellar-tonsil","Cerebellar tonsil","cerebellar lobes",0x9a6fd0,"e",[0.45,-0.35,1.1,0.28,0.2,0.25],0.92,1,[0.45,-0.14,1.1]],
["b11-dentate-nucleus","Dentate nucleus","deep nuclei",0xf26a5a,"e",[0.85,-0.1,0.05,0.2,0.16,0.22],0.95,1,[0.85,0.08,0.05]],
["b11-dentate-nucleus","Dentate nucleus","deep nuclei",0xf26a5a,"e",[-0.85,-0.1,0.05,0.2,0.16,0.22],0.95,0,0],
["b11-emboliform-nucleus","Emboliform nucleus","deep nuclei",0xe8863a,"e",[0.55,-0.1,0.05,0.1,0.1,0.12],0.95,1,[0.55,0.03,0.05]],
["b11-globose-nucleus","Globose nucleus","deep nuclei",0xe8b84a,"e",[0.4,-0.1,0.05,0.09,0.09,0.11],0.95,1,[0.4,0.02,0.05]],
["b11-fastigial-nucleus","Fastigial nucleus","deep nuclei",0xe8d84a,"e",[0.2,-0.1,0.05,0.1,0.1,0.12],0.95,1,[0.2,0.03,0.05]],
["b11-superior-cerebellar-peduncle","Superior cerebellar peduncle","peduncles",0x3cd6a0,"t",[[[0.85,-0.1,0.0],[0.55,-0.1,-0.5],[0.25,-0.15,-1.1]]],0.95,1,[0.55,0.02,-0.5],0.07],
["b11-middle-cerebellar-peduncle","Middle cerebellar peduncle","peduncles",0x4a86e8,"t",[[[1.3,-0.2,0.2],[1.6,-0.3,-0.4],[1.7,-0.35,-1.0]]],0.95,1,[1.6,-0.18,-0.4],0.12],
["b11-inferior-cerebellar-peduncle","Inferior cerebellar peduncle","peduncles",0xc058d6,"t",[[[0.4,-0.2,0.2],[0.3,-0.4,-0.3],[0.25,-0.6,-0.9]]],0.95,1,[0.3,-0.28,-0.3],0.08],
["b11-primary-fissure","Primary fissure","fissures",0xffffff,"t",[[[-1.3,0.28,-0.15],[0,0.32,-0.15],[1.3,0.28,-0.15]]],0.9,1,[0,0.44,-0.15],0.02],
["b11-horizontal-fissure","Horizontal fissure","fissures",0xdddddd,"t",[[[1.65,0.1,0.6],[1.4,0.25,0.8]]],0.9,0,0,0.02]
];
EYX.N.bscereb=['Cerebellum: lobes, nuclei and peduncles',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0,0.25,{op:.06,s:[2.3,0.8,1.9]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bcsh=true;
 EYX.btn.bcshb=b=>{EYX.bcsh=!EYX.bcsh;shell.material.opacity=EYX.bcsh?.06:.01;b.textContent=EYX.bcsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bcsh)};
 return {t:'Cerebellum: lobes, nuclei and peduncles',s:'Top view, anterior at top | cortex translucent | red/orange/yellow = deep nuclei (dentate to fastigial)',rd:6,rm:9,cam:[0, 1.1],tg:[0, 0, 0.2],ex:'<button id="bcshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cerebellum: lobes, nuclei and peduncles (schematic)','bscereb',0xf2d24a,'Lobes, vermis, deep nuclei and the three cerebellar peduncles');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b11-anterior-lobe-of-cerebellum", "b11-cerebellar-hemisphere", "b11-cerebellar-tonsil", "b11-cerebellar-vermis", "b11-dentate-nucleus", "b11-emboliform-nucleus", "b11-fastigial-nucleus", "b11-flocculonodular-lobe", "b11-flocculus", "b11-globose-nucleus", "b11-horizontal-fissure", "b11-inferior-cerebellar-peduncle", "b11-middle-cerebellar-peduncle", "b11-nodule-of-vermis", "b11-posterior-lobe-of-cerebellum", "b11-primary-fissure", "b11-superior-cerebellar-peduncle"].map(id=>({id:id,status:'m',node:'bscereb'})))}}catch(e){console.warn('s11-cerebellum-3d.js define failed',e)}
})();
