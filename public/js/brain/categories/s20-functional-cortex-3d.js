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

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s20-functional-cortex-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsfunc;if(!N||typeof N[1]!=='function')return console.warn('s20-functional-cortex-3d.js: bsfunc scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b20-supplementary-eye-field","Supplementary eye field","eye movement",0x8ae8f0,"e",[1.35,1.15,-0.75,0.07,0.1,0.1],0.88,1,[1.35,1.3,-0.75]],
["b20-frontal-pole-area","Frontal pole area","prefrontal",0x6fd0e8,"e",[1.35,0.35,-2.05,0.07,0.2,0.1],0.88,0,0],
["b20-orbitofrontal-cortex-lateral-part","Orbitofrontal cortex lateral part","prefrontal",0x4ac0a0,"e",[1.35,-0.3,-1.75,0.07,0.1,0.15],0.88,0,0],
["b20-orbitofrontal-cortex-medial-part","Orbitofrontal cortex medial part","prefrontal",0x3aa888,"e",[0.6,-0.25,-1.55,0.05,0.08,0.15],0.88,0,0],
["b20-ventromedial-prefrontal-cortex","Ventromedial prefrontal cortex","prefrontal",0x56c26a,"e",[0.45,0.3,-1.5,0.05,0.15,0.15],0.85,1,[0.3,0.5,-1.5]],
["b20-anterior-prefrontal-cortex","Anterior prefrontal cortex","prefrontal",0x7ae0a0,"e",[1.35,0.5,-1.85,0.07,0.15,0.12],0.88,0,0],
["b20-secondary-somatosensory-cortex","Secondary somatosensory cortex","sensory",0xf6a08a,"e",[1.35,0.25,-0.35,0.07,0.1,0.12],0.88,1,[1.35,0.42,-0.35]],
["b20-somatosensory-association-cortex","Somatosensory association cortex","association",0x6ab8f0,"e",[1.35,1.0,0.4,0.07,0.2,0.2],0.88,0,0],
["b20-inferior-parietal-language-region","Inferior parietal language region","language",0xa878e0,"e",[1.35,0.7,0.75,0.07,0.18,0.18],0.88,1,[1.35,0.92,0.75]],
["b20-geschwind-territory","Geschwind territory","language",0xc090f0,"e",[1.35,0.4,0.95,0.07,0.12,0.15],0.85,0,0],
["b20-secondary-visual-cortex","Secondary visual cortex","visual",0xf2b84a,"e",[1.35,0.45,1.8,0.07,0.25,0.15],0.88,1,[1.35,0.72,1.8]],
["b20-ventral-visual-stream","Ventral visual stream","visual",0x56c26a,"t",[[[1.35,0.0,1.9],[1.35,-0.3,1.55],[1.35,-0.55,1.05]]],0.28,1,[1.35,-0.5,1.3],0.12],
["b20-dorsal-visual-stream","Dorsal visual stream","visual",0x4aa8e8,"t",[[[1.35,0.55,1.85],[1.35,0.8,1.35],[1.35,0.95,0.85]]],0.28,1,[1.35,1.1,1.2],0.12],
["b20-parahippocampal-place-area","Parahippocampal place area","visual",0xe8d84a,"e",[1.15,-0.5,0.75,0.07,0.1,0.15],0.88,0,0],
["b20-extrastriate-body-area","Extrastriate body area","visual",0xf26a8a,"e",[1.35,0.1,1.5,0.07,0.12,0.12],0.88,0,0],
["b20-primary-olfactory-cortex","Primary olfactory cortex","chemical senses",0x8ae86a,"e",[0.9,-0.35,-1.35,0.06,0.1,0.12],0.88,1,[1.1,-0.5,-1.35]],
["b20-vestibular-cortical-area","Vestibular cortical area","sensory",0x9ad8f0,"e",[1.35,0.05,0.15,0.07,0.1,0.1],0.88,0,0],
["b20-cingulate-motor-area","Cingulate motor area","motor",0xf26a5a,"e",[0.4,1.0,-0.25,0.05,0.1,0.15],0.85,1,[0.28,1.15,-0.25]],
["b20-anterior-cingulate-cortex","Anterior cingulate cortex","limbic",0xe8863a,"e",[0.4,0.95,-0.75,0.05,0.15,0.25],0.85,1,[0.28,1.15,-0.75]],
["b20-posterior-cingulate-cortex","Posterior cingulate cortex","limbic",0xf2d24a,"e",[0.4,0.85,0.45,0.05,0.15,0.25],0.85,0,0],
["b20-retrosplenial-cortex","Retrosplenial cortex","limbic",0xf6e08a,"e",[0.42,0.7,1.05,0.05,0.1,0.15],0.85,0,0],
["b20-default-mode-network","Default mode network","cortical network",0x56c26a,"e",[0.8,0.9,0.6,0.7,0.5,0.9],0.13,1,[0.8,1.45,0.6]],
["b20-salience-network","Salience network","cortical network",0xf26a5a,"e",[0.9,0.2,-0.5,0.5,0.4,0.8],0.13,1,[0.9,0.65,-0.5]],
["b20-central-executive-network","Central executive network","cortical network",0x4aa8e8,"e",[1.1,0.8,-1.3,0.5,0.4,0.5],0.13,0,0],
["b20-frontoparietal-control-network","Frontoparietal control network","cortical network",0xc058d6,"e",[1.0,0.7,-0.6,0.6,0.5,0.9],0.12,0,0],
["b20-dorsal-attention-network","Dorsal attention network","cortical network",0xf2a03c,"e",[1.0,0.9,0.3,0.6,0.4,0.8],0.12,0,0],
["b20-ventral-attention-network","Ventral attention network","cortical network",0x9a6fd0,"e",[1.1,0.1,0.3,0.5,0.4,0.7],0.12,0,0],
["b20-language-network","Language network","cortical network",0x3a6fd0,"e",[1.2,0.2,-0.3,0.5,0.4,1.0],0.12,1,[1.2,0.65,-0.3]],
["b20-mirror-neuron-system","Mirror neuron system","cortical network",0x3cd6a0,"e",[1.1,0.5,-0.9,0.4,0.35,0.6],0.12,0,0],
["b20-cortical-motor-homunculus","Cortical motor homunculus","homunculus strip",0xff4a4a,"t",[[[1.38,1.3,-0.45],[1.38,0.95,-0.42],[1.38,0.55,-0.44],[1.38,0.15,-0.5]]],0.95,1,[1.5,1.35,-0.45],0.03],
["b20-cortical-sensory-homunculus","Cortical sensory homunculus","homunculus strip",0xff8a4a,"t",[[[1.38,1.3,-0.02],[1.38,0.95,0.0],[1.38,0.55,-0.02],[1.38,0.2,-0.1]]],0.95,1,[1.5,1.35,-0.02],0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b20-supplementary-eye-field","b20-frontal-pole-area","b20-orbitofrontal-cortex-lateral-part","b20-orbitofrontal-cortex-medial-part","b20-ventromedial-prefrontal-cortex","b20-anterior-prefrontal-cortex","b20-secondary-somatosensory-cortex","b20-somatosensory-association-cortex","b20-inferior-parietal-language-region","b20-geschwind-territory","b20-secondary-visual-cortex","b20-ventral-visual-stream","b20-dorsal-visual-stream","b20-parahippocampal-place-area","b20-extrastriate-body-area","b20-primary-olfactory-cortex","b20-vestibular-cortical-area","b20-cingulate-motor-area","b20-anterior-cingulate-cortex","b20-posterior-cingulate-cortex","b20-retrosplenial-cortex","b20-default-mode-network","b20-salience-network","b20-central-executive-network","b20-frontoparietal-control-network","b20-dorsal-attention-network","b20-ventral-attention-network","b20-language-network","b20-mirror-neuron-system","b20-cortical-motor-homunculus","b20-cortical-sensory-homunculus"].map(id=>({id:id,status:'m',node:'bsfunc'})))}}catch(e){console.warn('s20-functional-cortex-3d.js: define failed (additions)',e)}
})();
})();
