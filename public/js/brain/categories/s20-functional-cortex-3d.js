/* Human Atlas - BRAIN v2.2 SCENE: Functional cortical regions (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsfunc + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s20-functional-cortex-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b20-primary-motor-cortex","Primary motor cortex","motor",0xe84a4a,"e",[1.35,0.75,-0.4,0.07,0.5,0.12],0.88,1,[1.35,1.2,-0.4]],
["b20-premotor-cortex","Premotor cortex","motor",0xf2a03c,"e",[1.35,0.85,-0.8,0.07,0.5,0.2],0.88,1,[1.35,1.3,-0.8]],
["b20-supplementary-motor-area","Supplementary motor area","motor",0xf2d24a,"e",[1.35,1.35,-0.55,0.07,0.08,0.3],0.88,1,[1.35,1.46,-0.55]],
["b20-frontal-eye-field","Frontal eye field","eye movement",0x7adbe8,"e",[1.35,0.95,-1.0,0.07,0.12,0.12],0.88,1,[1.35,1.1,-1.0]],
["b20-dorsolateral-prefrontal-cortex","Dorsolateral prefrontal cortex","prefrontal",0x56c26a,"e",[1.35,0.8,-1.6,0.07,0.3,0.25],0.88,1,[1.35,1.09,-1.6]],
["b20-ventrolateral-prefrontal-cortex","Ventrolateral prefrontal cortex","prefrontal",0x3cd6a0,"e",[1.35,0.1,-1.6,0.07,0.2,0.2],0.88,1,[1.35,0.31,-1.6]],
["b20-primary-somatosensory-cortex","Primary somatosensory cortex","sensory",0xf26a5a,"e",[1.35,0.8,0.05,0.07,0.45,0.06],0.88,1,[1.35,1.21,0.05]],
["b20-posterior-parietal-cortex","Posterior parietal cortex","association",0x4aa8e8,"e",[1.35,1.0,0.7,0.07,0.25,0.3],0.88,1,[1.35,1.25,0.7]],
["b20-broca-region","Broca region","language",0x2f5cd0,"e",[1.35,0.1,-1.2,0.07,0.14,0.2],0.88,1,[1.35,0.26,-1.2]],
["b20-wernicke-region","Wernicke region","language",0xc058d6,"e",[1.35,-0.05,0.5,0.07,0.14,0.25],0.88,1,[1.35,0.11,0.5]],
["b20-supramarginal-language-region","Supramarginal language region","language",0x9a6fd0,"e",[1.35,0.7,0.35,0.07,0.15,0.12],0.88,0,[1.35,0.87,0.35]],
["b20-angular-gyrus-language-region","Angular gyrus language region","language",0xb048c6,"e",[1.35,0.7,1.0,0.07,0.17,0.15],0.88,0,[1.35,0.89,1.0]],
["b20-primary-auditory-cortex","Primary auditory cortex","auditory",0xe86f9a,"e",[1.35,0.0,-0.2,0.07,0.08,0.1],0.88,1,[1.35,0.11,-0.2]],
["b20-auditory-association-cortex","Auditory association cortex","auditory",0xd9568a,"e",[1.35,-0.2,0.1,0.07,0.1,0.4],0.88,0,[1.35,-0.07,0.1]],
["b20-primary-visual-cortex","Primary visual cortex","visual",0xe8863a,"e",[1.35,0.2,2.0,0.07,0.18,0.1],0.88,1,[1.35,0.39,2.0]],
["b20-visual-association-cortex","Visual association cortex","visual",0xf2d24a,"e",[1.35,0.6,1.6,0.07,0.3,0.2],0.88,1,[1.35,0.89,1.6]],
["b20-fusiform-face-area","Fusiform face area","visual",0x56c26a,"e",[1.35,-0.65,1.1,0.07,0.07,0.2],0.88,1,[1.35,-0.54,1.1]],
["b20-visual-word-form-area","Visual word form area","visual",0x3cc4d6,"e",[1.35,-0.5,1.4,0.07,0.07,0.12],0.88,0,[1.35,-0.39,1.4]],
["b20-exner-writing-area","Exner writing area","language",0xe8d84a,"e",[1.35,1.1,-0.8,0.07,0.1,0.1],0.88,0,[1.35,1.23,-0.8]],
["b20-primary-gustatory-cortex","Primary gustatory cortex","chemical senses",0x7adbe8,"e",[1.35,-0.1,-0.55,0.07,0.1,0.1],0.88,0,[1.35,0.03,-0.55]]
];
EYX.N.bsfunc=['Functional cortical regions',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.3,0,{op:.06,s:[1.3,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bfsh=true;
 EYX.btn.bfshb=b=>{EYX.bfsh=!EYX.bfsh;shell.material.opacity=EYX.bfsh?.06:.01;b.textContent=EYX.bfsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bfsh)};
 return {t:'Functional cortical regions',s:'Left of screen = front | red/orange = motor, red-pink = sensory, blue/purple = language, yellow/orange = visual, magenta = auditory',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[1, 0.35, 0],ex:'<button id="bfshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Functional cortical regions (schematic)','bsfunc',0xe84a4a,'Motor, sensory, language, auditory, visual and prefrontal cortical regions');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b20-angular-gyrus-language-region", "b20-auditory-association-cortex", "b20-broca-region", "b20-dorsolateral-prefrontal-cortex", "b20-exner-writing-area", "b20-frontal-eye-field", "b20-fusiform-face-area", "b20-posterior-parietal-cortex", "b20-premotor-cortex", "b20-primary-auditory-cortex", "b20-primary-gustatory-cortex", "b20-primary-motor-cortex", "b20-primary-somatosensory-cortex", "b20-primary-visual-cortex", "b20-supplementary-motor-area", "b20-supramarginal-language-region", "b20-ventrolateral-prefrontal-cortex", "b20-visual-association-cortex", "b20-visual-word-form-area", "b20-wernicke-region"].map(id=>({id:id,status:'m',node:'bsfunc'})))}}catch(e){console.warn('s20-functional-cortex-3d.js define failed',e)}
})();
