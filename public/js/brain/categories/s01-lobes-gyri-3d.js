/* Human Atlas - BRAIN v2.2 SCENE: Cerebral lobes and gyri (lateral view) (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bslobes + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s01-lobes-gyri-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b01-frontal-pole","Frontal pole","frontal lobe",0x4a86e8,"e",[0,0.45,-1.0,1.25,0.8,0.95],0.28,0,0],
["b01-superior-parietal-lobule","Superior parietal lobule","parietal lobe",0x56c26a,"e",[0,0.9,0.65,1.25,0.7,0.75],0.28,0,0],
["b01-occipital-pole","Occipital pole","occipital lobe",0xe86f9a,"e",[0,0.3,1.8,1.2,0.6,0.45],0.3,1,[0,0.83,1.8]],
["b01-temporal-pole","Temporal pole","temporal lobe",0xf2a03c,"e",[0,-0.55,-0.05,1.2,0.35,1.3],0.28,1,[0,-0.22,-0.05]],
["b01-anterior-insular-cortex","Anterior insular cortex","insula",0xe8d84a,"e",[1.0,-0.1,-0.45,0.12,0.28,0.6],0.7,1,[1.0,0.17,-0.45]],
["b01-superior-frontal-gyrus","Superior frontal gyrus","frontal lobe",0x3a6fd0,"t",[[[1.35,0.95,-1.7],[1.35,1.3,-1.0],[1.35,1.4,-0.4]]],0.95,1,[1.35,1.42,-1.0],0.07],
["b01-middle-frontal-gyrus","Middle frontal gyrus","frontal lobe",0x4a86e8,"t",[[[1.35,0.55,-1.8],[1.35,0.9,-1.1],[1.35,1.1,-0.5]]],0.95,1,[1.35,1.02,-1.1],0.07],
["b01-inferior-frontal-gyrus","Inferior frontal gyrus","frontal lobe",0x7adbe8,"t",[[[1.35,0.05,-1.6],[1.35,0.3,-1.1],[1.35,0.45,-0.65]]],0.95,1,[1.35,0.42,-1.1],0.07],
["b01-precentral-gyrus","Precentral gyrus","frontal lobe",0xe84a4a,"t",[[[1.35,1.3,-0.3],[1.35,0.7,-0.45],[1.35,0.15,-0.6]]],0.95,1,[1.35,0.82,-0.45],0.08],
["b01-postcentral-gyrus","Postcentral gyrus","parietal lobe",0xf2d24a,"t",[[[1.35,1.3,0.05],[1.35,0.7,-0.05],[1.35,0.15,-0.2]]],0.95,1,[1.35,0.82,-0.05],0.08],
["b01-supramarginal-gyrus","Supramarginal gyrus","parietal lobe",0x56c26a,"t",[[[1.35,0.55,0.3],[1.35,0.95,0.35],[1.35,0.95,0.6]]],0.95,1,[1.35,1.07,0.35],0.08],
["b01-angular-gyrus","Angular gyrus","parietal lobe",0x3cd6a0,"t",[[[1.35,0.6,0.9],[1.35,0.95,1.0],[1.35,0.9,1.2]]],0.95,1,[1.35,1.07,1.0],0.08],
["b01-superior-temporal-gyrus","Superior temporal gyrus","temporal lobe",0xf26a5a,"t",[[[1.35,-0.15,-1.4],[1.35,0,-0.5],[1.35,0.2,0.4],[1.35,0.4,1.0]]],0.95,1,[1.35,0.32,0.4],0.07],
["b01-middle-temporal-gyrus","Middle temporal gyrus","temporal lobe",0xf2a03c,"t",[[[1.35,-0.45,-1.35],[1.35,-0.3,-0.4],[1.35,-0.1,0.5],[1.35,0.15,1.2]]],0.95,1,[1.35,0.02,0.5],0.07],
["b01-inferior-temporal-gyrus","Inferior temporal gyrus","temporal lobe",0xe8d84a,"t",[[[1.35,-0.75,-1.2],[1.35,-0.65,-0.3],[1.35,-0.5,0.6],[1.35,-0.3,1.3]]],0.95,1,[1.35,-0.38,0.6],0.065],
["b01-transverse-temporal-gyri","Transverse temporal gyri","temporal lobe",0xc058d6,"t",[[[1.35,0.0,-0.4],[1.35,0.05,-0.1]]],0.95,1,[1.35,0.17,-0.1],0.06],
["b01-lateral-occipital-cortex","Lateral occipital cortex","occipital lobe",0xe86f9a,"t",[[[1.35,0.8,1.5],[1.35,0.4,1.8],[1.35,-0.1,1.6]]],0.95,1,[1.35,0.52,1.8],0.08],
["b01-sylvian-point-region","Sylvian point region","landmark",0xffffff,"t",[[[1.35,-0.05,-1.3],[1.35,0.1,-0.5],[1.35,0.35,0.3],[1.35,0.5,0.9]]],0.9,0,0,0.025],
["b01-postcentral-sulcus","Postcentral sulcus","landmark",0xdddddd,"t",[[[1.35,1.3,0.25],[1.35,0.7,0.15],[1.35,0.2,0.0]]],0.9,0,0,0.02],
["b01-precentral-sulcus","Precentral sulcus","landmark",0xdddddd,"t",[[[1.35,1.1,-0.7],[1.35,0.5,-0.8]]],0.9,0,0,0.02],
["b01-intraparietal-sulcus","Intraparietal sulcus","landmark",0xdddddd,"t",[[[1.35,0.8,0.4],[1.35,1.0,0.8],[1.35,0.8,1.3]]],0.9,0,0,0.02]
];
EYX.N.bslobes=['Cerebral lobes and gyri (lateral view)',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.3,0,{op:.06,s:[1.3,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.blsh=true;
 EYX.btn.blshb=b=>{EYX.blsh=!EYX.blsh;shell.material.opacity=EYX.blsh?.06:.01;b.textContent=EYX.blsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.blsh)};
 return {t:'Cerebral lobes and gyri (lateral view)',s:'Left of screen = front | blue = frontal, green/yellow = parietal, orange = temporal, pink = occipital, red = motor strip',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[1, 0.35, 0],ex:'<button id="blshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cerebral lobes and gyri (lateral view) (schematic)','bslobes',0x4a86e8,'Lobes, major gyri, central strip, insula and the Sylvian region');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b01-angular-gyrus", "b01-anterior-insular-cortex", "b01-frontal-pole", "b01-inferior-frontal-gyrus", "b01-inferior-temporal-gyrus", "b01-intraparietal-sulcus", "b01-lateral-occipital-cortex", "b01-middle-frontal-gyrus", "b01-middle-temporal-gyrus", "b01-occipital-pole", "b01-postcentral-gyrus", "b01-postcentral-sulcus", "b01-precentral-gyrus", "b01-precentral-sulcus", "b01-superior-frontal-gyrus", "b01-superior-parietal-lobule", "b01-superior-temporal-gyrus", "b01-supramarginal-gyrus", "b01-sylvian-point-region", "b01-temporal-pole", "b01-transverse-temporal-gyri"].map(id=>({id:id,status:'m',node:'bslobes'})))}}catch(e){console.warn('s01-lobes-gyri-3d.js define failed',e)}
})();
