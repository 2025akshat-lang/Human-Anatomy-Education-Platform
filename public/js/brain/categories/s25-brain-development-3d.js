/* Human Atlas - BRAIN v2.2 SCENE: Brain development: vesicles and flexures (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsdev + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s25-brain-development-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b25-prosencephalon","Prosencephalon","primary vesicle",0x4a86e8,"t",[[[0,0.3,-1.6],[0,0.5,-1.2],[0,0.5,-0.6]]],0.6,1,[0,0.62,-1.2],0.35],
["b25-mesencephalon","Mesencephalon","primary vesicle",0xe8d84a,"t",[[[0,0.5,-0.6],[0,0.3,0],[0,0,0.2]]],0.6,1,[0,0.42,0],0.3],
["b25-rhombencephalon","Rhombencephalon","primary vesicle",0xe86f9a,"t",[[[0,0,0.2],[0,-0.4,0.6],[0,-0.9,0.9],[0,-1.6,1.1]]],0.6,1,[0,-0.78,0.9],0.28],
["b25-telencephalon","Telencephalon","secondary vesicle",0x3a6fd0,"e",[0,0.9,-1.9,0.5,0.5,0.5],0.5,1,[0,1.35,-1.9]],
["b25-diencephalon","Diencephalon","secondary vesicle",0x7adbe8,"e",[0,0.45,-0.75,0.35,0.3,0.3],0.55,1,[0,0.74,-0.75]],
["b25-metencephalon","Metencephalon","secondary vesicle",0xf26a5a,"e",[0,-0.5,0.7,0.35,0.3,0.35],0.55,1,[0,-0.21,0.7]],
["b25-myelencephalon","Myelencephalon","secondary vesicle",0xe8863a,"e",[0,-1.3,1.0,0.25,0.35,0.25],0.55,1,[0,-0.97,1.0]],
["b25-cerebellar-rhombic-lip","Cerebellar rhombic lip","metencephalon",0xc058d6,"e",[0.0,-0.1,1.1,0.15,0.1,0.15],0.92,1,[0.0,0.03,1.1]],
["b25-optic-cup","Optic cup","diencephalon",0xf2f2f2,"e",[0.55,0.4,-1.1,0.12,0.12,0.12],0.92,1,[0.55,0.55,-1.1]],
["b25-cephalic-flexure","Cephalic flexure","flexure",0xe84a4a,"e",[0,0.5,-0.2,0.1,0.1,0.1],0.92,1,[0,0.63,-0.2]],
["b25-pontine-flexure","Pontine flexure","flexure",0xe84a4a,"e",[0,-0.45,0.45,0.1,0.1,0.1],0.92,1,[0,-0.32,0.45]],
["b25-cervical-flexure","Cervical flexure","flexure",0xe84a4a,"e",[0,-1.6,1.1,0.1,0.1,0.1],0.92,1,[0,-1.47,1.1]],
["b25-neural-tube","Neural tube","spinal part",0xb8c0d0,"t",[[[0,-1.6,1.1],[0,-2.2,1.2],[0,-2.9,1.3]]],0.5,1,[0,-2.08,1.2],0.1],
["b25-roof-plate","Roof plate","dorsoventral pattern",0xf2d24a,"t",[[[0.18,-2.9,1.5],[0.18,-2.2,1.4],[0.18,-1.6,1.3]]],0.9,1,[0.18,-2.08,1.4],0.025],
["b25-floor-plate","Floor plate","dorsoventral pattern",0x56c26a,"t",[[[0.18,-2.9,1.1],[0.18,-2.2,1.0],[0.18,-1.6,0.9]]],0.9,1,[0.18,-2.08,1.0],0.025],
["b25-sulcus-limitans","Sulcus limitans","dorsoventral pattern",0xffffff,"t",[[[0.2,-2.9,1.3],[0.2,-2.2,1.2],[0.2,-1.6,1.1]]],0.9,0,[0.2,-2.08,1.2],0.02],
["b25-medial-ganglionic-eminence","Medial ganglionic eminence","telencephalon",0x3cd6a0,"e",[0.3,0.5,-1.7,0.15,0.15,0.2],0.92,1,[0.3,0.67,-1.7]],
["b25-cortical-ventricular-zone","Cortical ventricular zone","telencephalon",0xe8d84a,"e",[0.4,1.2,-1.8,0.1,0.1,0.25],0.92,0,[0.4,1.33,-1.8]]
];
EYX.N.bsdev=['Brain development: vesicles and flexures',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,-0.8,0,{op:.06,s:[0.8,2.2,2.2]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bdvsh=true;
 EYX.btn.bdvshb=b=>{EYX.bdvsh=!EYX.bdvsh;shell.material.opacity=EYX.bdvsh?.06:.01;b.textContent=EYX.bdvsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bdvsh)};
 return {t:'Brain development: vesicles and flexures',s:'Right side, head left | blue = forebrain, yellow = midbrain, pink/orange = hindbrain | red markers = flexures',rd:9.5,rm:13,cam:[-1.45, 0.2],tg:[0, -0.5, 0.0],ex:'<button id="bdvshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Brain development: vesicles and flexures (schematic)','bsdev',0x4a86e8,'Primary and secondary vesicles, flexures, alar and basal plates, ganglionic eminence');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b25-cephalic-flexure", "b25-cerebellar-rhombic-lip", "b25-cervical-flexure", "b25-cortical-ventricular-zone", "b25-diencephalon", "b25-floor-plate", "b25-medial-ganglionic-eminence", "b25-mesencephalon", "b25-metencephalon", "b25-myelencephalon", "b25-neural-tube", "b25-optic-cup", "b25-pontine-flexure", "b25-prosencephalon", "b25-rhombencephalon", "b25-roof-plate", "b25-sulcus-limitans", "b25-telencephalon"].map(id=>({id:id,status:'m',node:'bsdev'})))}}catch(e){console.warn('s25-brain-development-3d.js define failed',e)}
})();
