/* Human Atlas - BRAIN v2.2 SCENE: Projection tracts and internal capsule (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsproj + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s09-projection-tracts-capsule-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
[null,"Thalamus (context)","landmark",0xc9a4f0,"e",[0.55,0.1,0.0,0.45,0.4,0.8],0.2,0,[0.55,0.47,0.0]],
["b09-corticospinal-tract","Corticospinal tract","motor projection",0xe84a4a,"t",[[[0.9,1.6,0.2],[0.9,1.0,0.2],[1.0,0.2,0.0],[0.7,-0.5,-0.2],[0.25,-1.1,-0.3],[0,-1.7,0.0],[0,-2.4,0.2]]],0.95,1,[0.7,-0.38,-0.2],0.07],
["b09-corticobulbar-tract","Corticobulbar tract","motor projection",0xe8863a,"t",[[[0.9,1.3,-0.5],[1.0,0.3,-0.2],[0.8,-0.4,-0.3]]],0.95,1,[1.0,0.42,-0.2],0.05],
["b09-anterior-thalamic-radiation","Anterior thalamic radiation","thalamic radiations",0xf2d24a,"t",[[[0.55,0.2,-0.6],[0.9,0.7,-1.2],[0.9,1.2,-1.7]]],0.95,1,[0.9,0.82,-1.2],0.05],
["b09-superior-thalamic-radiation","Superior thalamic radiation","thalamic radiations",0x56c26a,"t",[[[0.6,0.4,0.0],[0.9,1.1,0.0],[0.9,1.7,0.0]]],0.95,1,[0.9,1.22,0.0],0.05],
["b09-posterior-thalamic-radiation","Posterior thalamic radiation","thalamic radiations",0x3cc4d6,"t",[[[0.6,0.2,0.5],[0.9,0.5,1.2],[0.9,0.5,1.8]]],0.95,1,[0.9,0.62,1.2],0.05],
["b09-optic-radiation","Optic radiation","sensory radiations",0x9a6fd0,"t",[[[1.4,-0.4,0.7],[1.4,-0.1,1.4],[0.7,0.1,2.0]]],0.95,1,[1.4,0.02,1.4],0.05],
["b09-auditory-radiation","Auditory radiation","sensory radiations",0x4a86e8,"t",[[[1.1,-0.35,0.65],[1.5,-0.2,0.3],[1.8,0.0,-0.2]]],0.95,1,[1.5,-0.08,0.3],0.04],
["b09-corticopontine-tract","Corticopontine tract","pontine projection",0x2f5cd0,"t",[[[0.9,1.3,-0.9],[1.0,0.2,-0.4],[0.6,-0.5,-0.2],[0.2,-0.9,-0.3]]],0.95,1,[0.6,-0.38,-0.2],0.05],
["b09-corticothalamic-tract","Corticothalamic tract","thalamic radiations",0xc058d6,"t",[[[0.9,1.4,-0.3],[0.7,0.6,-0.2],[0.55,0.2,-0.1]]],0.95,0,[0.7,0.72,-0.2],0.03],
["b09-genu-of-internal-capsule","Genu of internal capsule","internal capsule",0xf2f2f2,"e",[1.0,0.25,-0.35,0.1,0.25,0.12],0.85,1,[1.0,0.5,-0.35]],
["b09-anterior-limb-of-internal-capsule","Anterior limb of internal capsule","internal capsule",0xdddddd,"e",[0.95,0.3,-0.8,0.1,0.25,0.3],0.7,1,[0.95,0.55,-0.8]],
["b09-posterior-limb-of-internal-capsule","Posterior limb of internal capsule","internal capsule",0xcccccc,"e",[1.0,0.1,0.15,0.1,0.25,0.35],0.7,1,[1.0,0.35,0.15]],
["b09-crus-cerebri","Crus cerebri","cerebral peduncle",0xf26a5a,"t",[[[0.65,-0.4,-0.25],[0.4,-0.8,-0.25]]],0.7,1,[0.4,-0.68,-0.25],0.1],
["b14-pyramidal-decussation","Pyramidal decussation","decussation",0xe84a4a,"t",[[[0.08,-2.0,0.0],[-0.08,-2.1,0.1]]],0.9,1,[-0.08,-1.98,0.1],0.1]
];
EYX.N.bsproj=['Projection tracts and internal capsule',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.5,0,0.3,{op:.06,s:[1.7,2.4,2.4]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bpsh=true;
 EYX.btn.bpshb=b=>{EYX.bpsh=!EYX.bpsh;shell.material.opacity=EYX.bpsh?.06:.01;b.textContent=EYX.bpsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bpsh)};
 return {t:'Projection tracts and internal capsule',s:'Right side, anterior left | red = corticospinal | yellow/green/cyan = thalamic radiations | purple = optic',rd:7,rm:10,cam:[-1.45, 0.2],tg:[0.5, -0.2, 0.2],ex:'<button id="bpshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Projection tracts and internal capsule (schematic)','bsproj',0xc9a4f0,'Corticospinal and corticobulbar tracts, thalamic radiations, optic and auditory radiations, capsule parts');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b09-anterior-limb-of-internal-capsule", "b09-anterior-thalamic-radiation", "b09-auditory-radiation", "b09-corticobulbar-tract", "b09-corticopontine-tract", "b09-corticospinal-tract", "b09-corticothalamic-tract", "b09-crus-cerebri", "b09-genu-of-internal-capsule", "b09-optic-radiation", "b09-posterior-limb-of-internal-capsule", "b09-posterior-thalamic-radiation", "b09-superior-thalamic-radiation", "b14-pyramidal-decussation"].map(id=>({id:id,status:'m',node:'bsproj'})))}}catch(e){console.warn('s09-projection-tracts-capsule-3d.js define failed',e)}
})();
