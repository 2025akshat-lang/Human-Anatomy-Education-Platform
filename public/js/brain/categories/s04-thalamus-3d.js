/* Human Atlas - BRAIN v2.2 SCENE 04: Thalamus 3D nuclei map (schematic, right thalamus, top view).
   Registers EYX.N.bsthal, adds a Library card, and marks the structures shown here as status 'm' (modelled).
   Descriptions come from BrainReg (category 04 file); geometry is an educational schematic, not to scale.
   Load via public/js/brain/categories/index.js (after brain-core.js and c04-thalamic-nuclei.js). */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s04-thalamus-3d: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
/* [id, name, group, colour, x, y, z, rx, ry, rz, chip, label] ; x lateral(+right), y dorsal(+), z posterior(+) */
const NU=[
["b04-anterior-thalamic-nucleus","Anterior thalamic nucleus","anterior group (limbic, Papez circuit)",0xe8b84a,0.62,0.3,-1.55,0.3,0.3,0.3,1,1],
["b04-mediodorsal-thalamic-nucleus","Mediodorsal thalamic nucleus","medial group (prefrontal and limbic)",0xe8863a,0.5,0.1,-0.55,0.3,0.5,0.8,1,1],
["b04-central-lateral-nucleus","Central lateral nucleus","intralaminar group (arousal)",0xe58aa8,0.8,0.12,-0.15,0.14,0.18,0.2,0,0],
["b04-centromedian-nucleus","Centromedian nucleus","intralaminar group (arousal, motor loops)",0xe86f9a,0.66,0.05,0.38,0.17,0.22,0.24,1,1],
["b04-parafascicular-nucleus","Parafascicular nucleus","intralaminar group (arousal)",0xd9568a,0.6,0.05,0.82,0.12,0.18,0.16,0,0],
["b04-ventral-anterior-nucleus","Ventral anterior nucleus","ventral tier (motor relay)",0x4a86e8,1.25,0.0,-1.05,0.3,0.38,0.5,1,1],
["b04-ventral-lateral-anterior-nucleus","Ventral lateral anterior nucleus","ventral tier (motor relay)",0x3a6fd0,1.4,0.0,-0.48,0.26,0.38,0.34,0,0],
["b04-ventral-lateral-posterior-nucleus","Ventral lateral posterior nucleus","ventral tier (motor relay)",0x2f5cb8,1.5,-0.05,0.08,0.28,0.38,0.4,1,1],
["b04-ventral-posterolateral-nucleus","Ventral posterolateral nucleus","ventral tier (body sensation relay)",0x3cc4d6,1.5,-0.15,0.78,0.3,0.36,0.4,1,1],
["b04-ventral-posteromedial-nucleus","Ventral posteromedial nucleus","ventral tier (face sensation and taste relay)",0x7adbe8,0.97,-0.2,0.8,0.24,0.32,0.34,1,1],
["b04-lateral-posterior-nucleus","Lateral posterior nucleus","dorsal tier (parietal association)",0x9a6fd0,1.1,0.58,0.35,0.36,0.2,0.38,0,0],
["b04-pulvinar-anterior-nucleus","Pulvinar anterior nucleus","pulvinar (posterior group)",0x8656c4,0.95,0.32,1.05,0.26,0.26,0.26,0,0],
["b04-pulvinar-medial-nucleus","Pulvinar medial nucleus","pulvinar (posterior group)",0x7a48b8,0.65,0.32,1.55,0.26,0.28,0.28,1,1],
["b04-pulvinar-lateral-nucleus","Pulvinar lateral nucleus","pulvinar (posterior group)",0x9966d6,1.2,0.32,1.55,0.28,0.28,0.28,0,0],
["b04-pulvinar-inferior-nucleus","Pulvinar inferior nucleus","pulvinar (posterior group)",0xa77de0,0.95,-0.08,1.68,0.28,0.18,0.22,0,0],
["b04-lateral-geniculate-nucleus","Lateral geniculate nucleus","metathalamus (vision relay)",0x56c26a,1.72,-0.55,1.45,0.25,0.2,0.28,1,1],
["b04-medial-geniculate-nucleus","Medial geniculate nucleus","metathalamus (hearing relay)",0x2fa88a,1.25,-0.62,1.68,0.2,0.17,0.22,1,1],
["b04-reuniens-nucleus","Reuniens nucleus","midline group (hippocampus - prefrontal link)",0xc058d6,0.3,-0.42,-0.3,0.07,0.18,0.3,0,0],
["b04-paraventricular-thalamic-nucleus","Paraventricular thalamic nucleus","midline group (arousal, limbic)",0xb048c6,0.3,0.55,-0.4,0.07,0.14,0.42,0,0],
["b04-reticular-thalamic-nucleus","Reticular thalamic nucleus","thin inhibitory shell on the lateral side",0xb8c0d0,1.97,0.0,0.1,0.05,0.66,1.95,1,1],
["b04-external-medullary-lamina","External medullary lamina","white-matter sheet on the lateral side",0xf2f2f2,1.89,0.0,0.1,0.025,0.64,1.9,0,0]
];
const TRACT=[
["b04-internal-medullary-lamina","Internal medullary lamina","Y-shaped white-matter sheet dividing the thalamus into groups"],
["b04-mammillothalamic-tract","Mammillothalamic tract","tract from the mammillary bodies (Papez circuit)"],
["b17-interthalamic-adhesion","Interthalamic adhesion","grey-matter bridge between the two thalami (third ventricle)"]
];
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb||'Description pending (validation pending, educational schematic).'};
EYX.N.bsthal=['Thalamus: 3D nuclei map',c=>{
 const {sp,tb,dc,lb}=c,
  PT=(r,chip)=>part(r[1],info(r[0])+' [Group: '+r[2]+']',chip);
 /* context: both thalamic outlines, third ventricle slit */
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,1.15,.04,.15,{op:.16,s:[.98,.8,2.15]});
 const shellL=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,-1.15,.04,.15,{op:.1,s:[.98,.8,2.15]});
 dc(new T.BoxGeometry(.14,1.5,3.6),0x6fa8ff,0,0,.1,{op:.18});
 NU.forEach(r=>{const P=PT(r,r[10]);sp(r[4],r[5],r[6],r[7]*(r[11]?.8:1),r[8]*.8,r[9]*.8,r[3],P,r[0].indexOf('reticular')>0||r[1].indexOf('lamina')>0?.3:.88)});
 /* internal medullary lamina (Y shape, arms enclose the anterior nucleus) */
 const PL=part(TRACT[0][1],info(TRACT[0][0])+' [Group: '+TRACT[0][2]+']',1);
 tb([[.65,.1,.95],[.7,.1,.3],[.85,.1,-.3],[1.0,.12,-.9]],.035,0xffffff,PL,.85);
 tb([[1.0,.12,-.9],[.88,.22,-1.5],[.95,.25,-1.95]],.035,0xffffff,PL,.85);
 tb([[1.0,.12,-.9],[.62,.22,-1.5],[.4,.25,-1.95]],.035,0xffffff,PL,.85);
 /* mammillothalamic tract enters the anterior nucleus from below-front */
 const PM=part(TRACT[1][1],info(TRACT[1][0])+' [Group: '+TRACT[1][2]+']',1);
 tb([[.38,-1.1,-2.4],[.5,-.65,-2.05],[.6,.1,-1.65]],.04,0xe8b84a,PM,.95);
 /* interthalamic adhesion across the midline */
 const PI=part(TRACT[2][1],info(TRACT[2][0])+' [Group: '+TRACT[2][2]+']',0);
 sp(0,.0,-.1,.32,.2,.42,0x9aa0ac,PI,.9);
 EYX.sh=true;
 EYX.btn.bthsh=b=>{EYX.sh=!EYX.sh;shell.material.opacity=EYX.sh?.16:.03;shellL.material.opacity=EYX.sh?.1:.02;b.textContent=EYX.sh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.sh)};
 lb(NU.filter(r=>r[11]).map(r=>[r[1].replace(' nucleus','').replace('thalamic ','').replace('Ventral ','V. ').replace('Mediodorsal','Mediodorsal (MD)').replace('Lateral geniculate','LGN').replace('Medial geniculate','MGN'),[r[4],r[5]+r[8]+.05,r[6]]]).concat([['Internal medullary lamina',[.55,.3,.4]],['Mammillothalamic tr.',[.1,-.9,-2.3]],['Interthalamic adhesion',[0,.35,-.1]],['3rd ventricle',[0,.9,1.4]]]));
 return {t:'Thalamus (right): nuclei map',s:'Top view, anterior at top | tap a nucleus | colours = functional groups',rd:7.5,rm:11,cam:[0,.95],tg:[.9,0,0],ex:'<button id="bthsh" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Thalamus: 3D nuclei map (schematic)','bsthal',0xe8863a,'24 nuclei, laminae and tracts in 3D: groups, relays, Papez link');
/* mark as modelled in the structure registry */
try{if(window.BrainReg&&window.BrainReg.define){const ids=NU.map(r=>r[0]).concat(TRACT.map(r=>r[0]));window.BrainReg.define(ids.map(id=>({id:id,status:'m',node:'bsthal'})))}}catch(e){console.warn('s04: BrainReg.define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s04-thalamus-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsthal;if(!N||typeof N[1]!=='function')return console.warn('s04-thalamus-3d.js: bsthal scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b04-anterodorsal-nucleus","Anterodorsal nucleus","anterior group",0xf2c85a,"e",[0.62,0.5,-1.6,0.16,0.16,0.16],0.9,1,[0.62,0.7,-1.6]],
["b04-anteroventral-nucleus","Anteroventral nucleus","anterior group",0xe8b84a,"e",[0.6,0.25,-1.75,0.15,0.15,0.16],0.9,1,[0.6,0.12,-1.85]],
["b04-anteromedial-nucleus","Anteromedial nucleus","anterior group",0xdca83a,"e",[0.55,0.3,-1.35,0.14,0.14,0.14],0.9,0,0],
["b04-medial-magnocellular-division-of-mediodorsal-nuc","Medial magnocellular division of mediodorsal nucleus","medial group",0xf09a5a,"e",[0.42,0.2,-0.75,0.12,0.2,0.25],0.9,1,[0.3,0.42,-0.75]],
["b04-medial-parvocellular-division-of-mediodorsal-nuc","Medial parvocellular division of mediodorsal nucleus","medial group",0xe8863a,"e",[0.45,0.05,-0.55,0.1,0.15,0.2],0.9,0,0],
["b04-lateral-mediodorsal-division","Lateral mediodorsal division","medial group",0xd8762a,"e",[0.66,0.1,-0.5,0.12,0.18,0.25],0.9,0,0],
["b04-ventral-anterior-magnocellular-nucleus","Ventral anterior magnocellular nucleus","ventral tier",0x6a9ae8,"e",[1.22,0.12,-1.2,0.15,0.16,0.16],0.9,1,[1.22,0.3,-1.2]],
["b04-ventral-anterior-parvocellular-nucleus","Ventral anterior parvocellular nucleus","ventral tier",0x5a8ad8,"e",[1.32,-0.05,-1.0,0.14,0.15,0.18],0.9,0,0],
["b04-ventral-posteromedial-parvocellular-nucleus","Ventral posteromedial parvocellular nucleus","ventral tier",0x8ae0f0,"e",[0.95,-0.25,0.9,0.1,0.12,0.12],0.9,0,0],
["b04-ventral-posteromedial-magnocellular-nucleus","Ventral posteromedial magnocellular nucleus","ventral tier",0x6ac8e0,"e",[1.06,-0.15,0.72,0.11,0.13,0.13],0.9,1,[1.06,0.02,0.72]],
["b04-ventral-posterior-inferior-nucleus","Ventral posterior inferior nucleus","ventral tier",0x4ab0d0,"e",[1.35,-0.35,0.85,0.12,0.1,0.12],0.9,0,0],
["b04-intergeniculate-leaflet","Intergeniculate leaflet","metathalamus",0x8ae8a8,"e",[1.7,-0.5,1.55,0.05,0.03,0.07],0.95,1,[1.85,-0.5,1.55]],
["b04-paracentral-thalamic-nucleus","Paracentral thalamic nucleus","intralaminar group",0xf0a0c0,"e",[0.75,0.25,-0.05,0.1,0.12,0.15],0.9,0,0],
["b04-central-medial-nucleus","Central medial nucleus","intralaminar group",0xe58aa8,"e",[0.45,-0.05,-0.15,0.07,0.1,0.12],0.9,0,0],
["b04-rhomboid-nucleus","Rhomboid nucleus","midline group",0xd8a0e0,"e",[0.38,-0.15,-0.05,0.06,0.08,0.09],0.9,0,0],
["b04-subparafascicular-nucleus","Subparafascicular nucleus","intralaminar group",0xd9568a,"e",[0.6,0.02,0.95,0.09,0.1,0.1],0.9,0,0],
["b04-posterior-thalamic-nuclear-group","Posterior thalamic nuclear group","posterior group",0x9a6fd0,"e",[1.15,0.15,1.2,0.2,0.2,0.25],0.85,1,[1.15,0.4,1.2]],
["b04-limitans-nucleus","Limitans nucleus","posterior group",0x8a5fc0,"e",[1.05,0.3,1.85,0.1,0.08,0.12],0.9,0,0],
["b04-suprageniculate-nucleus","Suprageniculate nucleus","posterior group",0x7a4fb0,"e",[1.15,-0.2,1.75,0.09,0.08,0.1],0.9,0,0],
["b04-perithalamic-zone","Perithalamic zone","white-matter sheet",0xc0c8d8,"e",[1.6,0.3,0.2,0.12,0.1,0.9],0.3,0,0],
["b04-thalamic-fasciculus","Thalamic fasciculus","tract",0xdddddd,"t",[[[0.9,0.1,0.35],[0.8,0.05,-0.1],[0.7,0.0,-0.55]]],0.9,1,[0.9,0.24,0.35],0.03]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b04-anterodorsal-nucleus","b04-anteroventral-nucleus","b04-anteromedial-nucleus","b04-medial-magnocellular-division-of-mediodorsal-nuc","b04-medial-parvocellular-division-of-mediodorsal-nuc","b04-lateral-mediodorsal-division","b04-ventral-anterior-magnocellular-nucleus","b04-ventral-anterior-parvocellular-nucleus","b04-ventral-posteromedial-parvocellular-nucleus","b04-ventral-posteromedial-magnocellular-nucleus","b04-ventral-posterior-inferior-nucleus","b04-intergeniculate-leaflet","b04-paracentral-thalamic-nucleus","b04-central-medial-nucleus","b04-rhomboid-nucleus","b04-subparafascicular-nucleus","b04-posterior-thalamic-nuclear-group","b04-limitans-nucleus","b04-suprageniculate-nucleus","b04-perithalamic-zone","b04-thalamic-fasciculus"].map(id=>({id:id,status:'m',node:'bsthal'})))}}catch(e){console.warn('s04-thalamus-3d.js: define failed (additions)',e)}
})();
})();
