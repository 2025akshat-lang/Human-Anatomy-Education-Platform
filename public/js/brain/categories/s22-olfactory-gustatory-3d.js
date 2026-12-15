/* Human Atlas - BRAIN v2.2 SCENE: Olfactory and gustatory pathways (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsolf + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s22-olfactory-gustatory-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b22-olfactory-bulb-glomerular-layer","Olfactory bulb glomerular layer","olfactory bulb",0xe8d84a,"e",[0,-0.8,-1.9,0.12,0.12,0.16],0.92,1,[0,-0.65,-1.9]],
["b22-mitral-cells","Mitral cells","olfactory bulb",0xf2a03c,"e",[0,-0.78,-1.7,0.08,0.08,0.08],0.92,1,[0,-0.67,-1.7]],
["b22-granule-cells-of-olfactory-bulb","Granule cells of olfactory bulb","olfactory bulb",0x56c26a,"e",[0,-0.85,-1.6,0.08,0.06,0.08],0.92,0,[0,-0.75,-1.6]],
["b22-lateral-olfactory-stria","Lateral olfactory stria","olfactory tract",0xe8863a,"t",[[[0,-0.85,-1.6],[0.5,-0.8,-1.2],[0.9,-0.75,-0.8]]],0.95,1,[0.5,-0.68,-1.2],0.04],
["b22-medial-olfactory-stria","Medial olfactory stria","olfactory tract",0x7adbe8,"t",[[[0,-0.85,-1.55],[-0.3,-0.7,-1.2],[-0.4,-0.4,-0.9]]],0.95,1,[-0.3,-0.58,-1.2],0.03],
["b22-anterior-perforated-substance","Anterior perforated substance","olfactory",0xb8c0d0,"e",[0.4,-0.75,-1.0,0.15,0.04,0.15],0.92,1,[0.4,-0.67,-1.0]],
["b22-piriform-cortex","Piriform cortex","primary olfactory cortex",0xe84a4a,"e",[0.9,-0.75,-0.75,0.2,0.1,0.3],0.92,1,[0.9,-0.62,-0.75]],
["b22-orbitofrontal-olfactory-cortex","Orbitofrontal olfactory cortex","secondary olfactory cortex",0x9a6fd0,"e",[0.7,-0.35,-1.4,0.3,0.1,0.3],0.92,1,[0.7,-0.22,-1.4]],
["b22-amygdalohypothalamic-pathway","Amygdalohypothalamic pathway","limbic link",0xe86f9a,"t",[[[1.0,-0.8,-0.7],[0.6,-0.7,-0.3],[0.2,-0.5,-0.2]]],0.95,1,[0.6,-0.58,-0.3],0.03],
["b22-rostral-insula","Rostral insula","gustatory cortex",0x3cc4d6,"e",[1.3,-0.1,-0.5,0.1,0.2,0.3],0.92,1,[1.3,0.11,-0.5]],
["b22-frontal-operculum-gustatory-region","Frontal operculum gustatory region","gustatory cortex",0x3cd6a0,"e",[1.3,0.15,-0.9,0.1,0.12,0.12],0.92,1,[1.3,0.3,-0.9]],
["b22-gustatory-cortex","Gustatory cortex","gustatory cortex",0x4a86e8,"e",[1.25,-0.15,-0.3,0.1,0.15,0.2],0.92,0,[1.25,0.02,-0.3]],
["b10-taste-pathway","Taste pathway","taste",0x56c26a,"t",[[[0,-1.2,1.2],[0,-0.7,0.7],[0.2,-0.2,-0.1],[0.9,-0.2,-0.5],[1.25,-0.1,-0.5]]],0.95,1,[0.2,-0.08,-0.1],0.035],
["b10-solitary-tract-nucleus","Solitary tract nucleus","taste",0x3cd6a0,"t",[[[0,-1.3,1.2],[0,-1.1,1.2]]],0.95,1,[0,-0.98,1.2],0.06],
["b22-stria-medullaris-thalami","Stria medullaris thalami","epithalamic link",0xf2d24a,"t",[[[0.1,0.7,-0.9],[0.1,0.7,-0.3],[0.1,0.7,0.5]]],0.95,0,0,0.03]
];
EYX.N.bsolf=['Olfactory and gustatory pathways',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0.4,-0.2,-0.4,{op:.06,s:[1.2,1.1,2.2]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.bosh=true;
 EYX.btn.boshb=b=>{EYX.bosh=!EYX.bosh;shell.material.opacity=EYX.bosh?.06:.01;b.textContent=EYX.bosh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bosh)};
 return {t:'Olfactory and gustatory pathways',s:'Right side, anterior left | warm colours = smell | green/blue = taste',rd:5.5,rm:8,cam:[-1.45, 0.2],tg:[0.5, -0.4, -0.4],ex:'<button id="boshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Olfactory and gustatory pathways (schematic)','bsolf',0xe8d84a,'Olfactory bulb layers, striae, piriform cortex, orbitofrontal cortex and the taste pathway to insula');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b10-solitary-tract-nucleus","b10-taste-pathway","b22-amygdalohypothalamic-pathway","b22-anterior-perforated-substance","b22-frontal-operculum-gustatory-region","b22-granule-cells-of-olfactory-bulb","b22-gustatory-cortex","b22-lateral-olfactory-stria","b22-medial-olfactory-stria","b22-mitral-cells","b22-olfactory-bulb-glomerular-layer","b22-orbitofrontal-olfactory-cortex","b22-piriform-cortex","b22-rostral-insula"].map(id=>({id:id,status:'m',node:'bsolf'})))}}catch(e){console.warn('s22-olfactory-gustatory-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s22-olfactory-gustatory-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsolf;if(!N||typeof N[1]!=='function')return console.warn('s22-olfactory-gustatory-3d.js: bsolf scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b22-olfactory-bulb-external-plexiform-layer","Olfactory bulb external plexiform layer","olfactory bulb",0xf2c85a,"e",[0.0,-0.8,-1.78,0.1,0.1,0.05],0.9,1,[0.16,-0.66,-1.78]],
["b22-olfactory-bulb-mitral-cell-layer","Olfactory bulb mitral cell layer","olfactory bulb",0xe8863a,"e",[0.0,-0.78,-1.72,0.09,0.09,0.035],0.92,0,0],
["b22-olfactory-bulb-internal-plexiform-layer","Olfactory bulb internal plexiform layer","olfactory bulb",0x6fe0a0,"e",[0.0,-0.82,-1.66,0.09,0.08,0.035],0.9,0,0],
["b22-olfactory-bulb-granule-cell-layer","Olfactory bulb granule cell layer","olfactory bulb",0x3cd6a0,"e",[0.0,-0.85,-1.58,0.08,0.07,0.05],0.9,0,0],
["b22-tufted-cells","Tufted cells","olfactory bulb",0xf6a85a,"e",[0.03,-0.76,-1.84,0.03,0.03,0.03],0.95,0,0],
["b22-mammillotegmental-tract","Mammillotegmental tract","limbic link",0xe8d84a,"t",[[[0.1,-0.5,0.1],[0.06,-0.6,0.4],[0.02,-0.7,0.8]]],0.95,1,[0.18,-0.6,0.4],0.03],
["b22-fornix-precommissural-fibres","Fornix precommissural fibres","limbic link",0xf0c040,"t",[[[0.2,-0.2,-0.3],[0.12,-0.4,-0.75],[0.04,-0.6,-1.1]]],0.95,1,[0.28,-0.4,-0.75],0.03],
["b22-fornix-postcommissural-fibres","Fornix postcommissural fibres","limbic link",0xe8b030,"t",[[[0.2,-0.2,-0.3],[0.16,-0.45,0.0],[0.1,-0.6,0.3]]],0.95,1,[0.3,-0.45,0.0],0.03],
["b22-cingulum-hippocampal-segment","Cingulum hippocampal segment","limbic link",0x49d17a,"t",[[[0.4,0.5,-0.6],[0.48,0.2,-0.1],[0.55,-0.1,0.4]]],0.9,1,[0.5,0.28,-0.1],0.03],
["b22-cingulum-parahippocampal-segment","Cingulum parahippocampal segment","limbic link",0x3cc060,"t",[[[0.55,-0.1,0.4],[0.6,-0.3,0.8],[0.55,-0.5,1.1]]],0.9,0,0,0.03],
["b22-septohippocampal-pathway","Septohippocampal pathway","limbic link",0x8ae8a0,"t",[[[0.05,-0.5,-1.2],[0.15,-0.6,-0.6],[0.3,-0.7,0.0]]],0.9,1,[0.18,-0.6,-0.6],0.025],
["b22-hippocampal-entorhinal-pathway","Hippocampal-entorhinal pathway","limbic link",0xc058d6,"t",[[[0.5,-0.6,0.55],[0.68,-0.72,0.1],[0.82,-0.8,-0.5]]],0.9,0,0,0.025],
["b22-entorhinal-hippocampal-pathway","Entorhinal-hippocampal pathway","limbic link",0x9a6fd0,"t",[[[0.86,-0.82,-0.62],[0.72,-0.7,0.05],[0.54,-0.58,0.6]]],0.9,1,[0.72,-0.62,0.05],0.025],
["b22-papez-circuit-components","Papez circuit components","limbic link",0xf26a5a,"t",[[[0.6,-0.5,0.6],[0.35,0.0,0.9],[0.15,0.4,0.6],[0.18,0.3,0.0],[0.2,-0.2,-0.4],[0.1,-0.5,0.1]]],0.85,1,[0.35,0.05,0.95],0.025]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b22-olfactory-bulb-external-plexiform-layer","b22-olfactory-bulb-mitral-cell-layer","b22-olfactory-bulb-internal-plexiform-layer","b22-olfactory-bulb-granule-cell-layer","b22-tufted-cells","b22-mammillotegmental-tract","b22-fornix-precommissural-fibres","b22-fornix-postcommissural-fibres","b22-cingulum-hippocampal-segment","b22-cingulum-parahippocampal-segment","b22-septohippocampal-pathway","b22-hippocampal-entorhinal-pathway","b22-entorhinal-hippocampal-pathway","b22-papez-circuit-components"].map(id=>({id:id,status:'m',node:'bsolf'})))}}catch(e){console.warn('s22-olfactory-gustatory-3d.js: define failed (additions)',e)}
})();
})();
