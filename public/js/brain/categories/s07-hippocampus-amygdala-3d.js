/* Human Atlas - BRAIN v2.2 SCENE 07: Hippocampus, amygdala and the Papez circuit (schematic, right side, oblique).
   Registers EYX.N.bshipp + Library card; marks matching registry ids as status 'm'. Educational schematic, not to scale. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s07-hippocampus-amygdala-3d: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb||'Description pending (validation pending, educational schematic).'};
const I={head:'b07-hippocampal-head',body:'b07-hippocampal-body',tail:'b07-hippocampal-tail',dg:'b07-dentate-gyrus',fim:'b07-fimbria-of-hippocampus',
 amy:'b07-amygdaloid-complex',bla:'b07-basolateral-amygdala',cea:'b07-central-amygdaloid-nucleus',mea:'b07-medial-amygdaloid-nucleus',cor:'b07-cortical-amygdaloid-nucleus',
 st:'b07-stria-terminalis',vaf:'b07-ventral-amygdalofugal-pathway',perf:'b07-perforant-pathway',ent:'b01-entorhinal-cortex',phg:'b01-parahippocampal-gyrus',
 mb:'b05-mammillary-body',cing:'b08-cingulum-bundle',fx:'b24-hippocampal-fimbria-fornix-system',bnst:'b06-bed-nucleus-of-stria-terminalis'};
EYX.N.bshipp=['Hippocampus + amygdala: Papez circuit',c=>{
 const {sp,tb,dc,lb}=c,P=(n,id,extra,chip)=>part(n,info(id)+(extra?' '+extra:''),chip);
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,.6,0,0,{op:.06,s:[2.4,1.8,3.2]});
 /* corpus callosum + thalamus context (grey) */
 tb([[.2,.8,-1.5],[.2,1.35,-.8],[.2,1.5,0],[.2,1.3,.9],[.2,.7,1.5]],.12,0xb8bcc8,part('Corpus callosum (context)','Landmark only: the great commissure the fornix arches beneath.',0),.3);
 sp(.55,.15,-.1,.5,.4,.8,0xc9a4f0,part('Thalamus (context)','Landmark only; anterior thalamic nuclei receive the mammillothalamic tract.',0),.25);
 /* hippocampus as a curved tube, three colours by segment */
 const Ph=P('Hippocampal head',I.head,'',1),Pb=P('Hippocampal body',I.body,'',1),Pt=P('Hippocampal tail',I.tail,'',1);
 tb([[1.6,-.95,-.95],[1.65,-.9,-.5],[1.6,-.8,-.1]],.17,0x3cc4d6,Ph,.95);
 tb([[1.6,-.8,-.1],[1.5,-.6,.4],[1.35,-.35,.8]],.15,0x4aa8e8,Pb,.95);
 tb([[1.35,-.35,.8],[1.1,-.05,1.15],[.75,.45,1.4]],.11,0x6a7be8,Pt,.95);
 sp(1.62,-.72,-.1,.1,.1,.1,0xe8d84a,P('Dentate gyrus',I.dg,'[Shown as a bright marker along the body; it wraps the CA fields like a C-shaped ribbon.]',1),.95);
 /* fornix: gold arch from tail, under callosum, down to mammillary body */
 const Pf=P('Fornix (fimbria, crus, body, columns)',I.fx,'',1);
 tb([[.75,.45,1.4],[.45,.9,1.1],[.3,1.15,.5],[.25,1.15,-.2],[.28,.95,-.8],[.28,.45,-1.0],[.28,-.3,-.9],[.28,-.85,-.75]],.06,0xf0c040,Pf,.95);
 const Pm=P('Mammillary body',I.mb,'',1);
 sp(.28,-.95,-.7,.17,.17,.17,0xf26a5a,Pm,.95);
 sp(.5,.35,-.75,.2,.2,.3,0xe8b84a,part('Anterior thalamic nucleus','Receives the mammillothalamic tract; projects to the cingulate gyrus (Papez circuit).',1),.95);
 tb([[.28,-.9,-.7],[.38,-.3,-.75],[.5,.3,-.75]],.045,0xf26a5a,part('Mammillothalamic tract','Mammillary body to anterior thalamic nucleus: the Papez circuit link.',0),.95);
 /* cingulum + cingulate to parahippocampal */
 const Pc=P('Cingulum bundle',I.cing,'',1);
 tb([[.5,.45,-.75],[.4,1.1,-.9],[.4,1.25,-.1],[.5,1.0,.8],[.8,.4,1.3],[1.15,-.2,1.2],[1.45,-.8,.7],[1.7,-1.1,-.3]],.055,0x49d17a,Pc,.95);
 /* entorhinal cortex + perforant pathway */
 const Pe=P('Entorhinal cortex',I.ent,'',1);
 sp(1.75,-1.2,-.5,.14,.2,.3,0xe86f9a,Pe,.95);
 tb([[1.75,-1.2,-.5],[1.7,-1.0,-.35],[1.62,-.78,-.2]],.04,0xe84a4a,P('Perforant pathway',I.perf,'[Entorhinal cortex into the dentate gyrus; the main input route to the hippocampus.]',1),.95);
 /* amygdala nuclei cluster */
 const Pa=P('Amygdaloid complex',I.amy,'',1);
 sp(1.9,-1.05,-1.45,.34,.3,.3,0xe8863a,Pa,.28);
 sp(1.95,-1.1,-1.55,.17,.15,.15,0xf26a5a,P('Basolateral amygdala',I.bla,'',1),.95);
 sp(1.78,-.98,-1.38,.1,.1,.1,0xe8d84a,P('Central amygdaloid nucleus',I.cea,'',1),.95);
 sp(1.75,-1.12,-1.3,.09,.09,.09,0x9a6fd0,P('Medial amygdaloid nucleus',I.mea,'',1),.95);
 sp(1.85,-1.2,-1.28,.09,.09,.09,0x56c26a,P('Cortical amygdaloid nucleus',I.cor,'',1),.95);
 tb([[1.78,-.95,-1.4],[1.6,-.4,-1.4],[1.2,.35,-1.25],[.8,.6,-1.1],[.55,.2,-1.1]],.045,0xe8863a,P('Stria terminalis',I.st,'[Arches over the thalamus along the caudate groove to the bed nucleus and hypothalamus.]',1),.95);
 tb([[1.8,-1.1,-1.35],[1.3,-1.1,-1.15],[.8,-.9,-.9],[.4,-.85,-.7]],.04,0xf2b84a,P('Ventral amygdalofugal pathway',I.vaf,'',0),.95);
 lb([['Hippocampal head',[1.9,-1.05,-.9]],['Body',[1.9,-.7,.1]],['Tail',[.95,.35,1.4]],['Fornix',[.1,1.35,.3]],['Mammillary body',[.0,-1.15,-.7]],['Ant. thalamus',[.7,.55,-.75]],
  ['Cingulum',[.4,1.45,.6]],['Entorhinal',[2.1,-1.4,-.3]],['Perforant path',[2.0,-.95,-.2]],['Amygdala',[2.2,-1.0,-1.6]],['Stria terminalis',[1.4,.1,-1.5]],['Dentate gyrus',[1.3,-.5,.1]]]);
 EYX.shh=true;
 EYX.btn.bhpsh=b=>{EYX.shh=!EYX.shh;shell.material.opacity=EYX.shh?.06:.01;b.textContent=EYX.shh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.shh)};
 return {t:'Hippocampus, amygdala and Papez loop',s:'Right side | tap a part | gold = fornix, green = cingulum, red/orange = Papez and amygdala links',rd:8.5,rm:12,cam:[-1.45,.2],tg:[1.0,0,0],ex:'<button id="bhpsh" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Hippocampus + amygdala: Papez circuit (schematic)','bshipp',0x3cc4d6,'Hippocampus segments, fornix, mammillary body, cingulum, amygdala nuclei');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(Object.keys(I).map(k=>I[k]).filter(id=>['b05-mammillary-body','b08-cingulum-bundle'].indexOf(id)<0).map(id=>({id:id,status:'m',node:'bshipp'})))}}catch(e){console.warn('s07 define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s07-hippocampus-amygdala-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bshipp;if(!N||typeof N[1]!=='function')return console.warn('s07-hippocampus-amygdala-3d.js: bshipp scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b07-ca1-field","CA1 field","hippocampal subfields",0x4aa8e8,"t",[[[1.65,-0.8,-0.2],[1.55,-0.6,0.3],[1.4,-0.4,0.75]]],0.95,1,[1.72,-0.62,0.3],0.09],
["b07-ca2-field","CA2 field","hippocampal subfields",0x7adbe8,"t",[[[1.63,-0.85,-0.38],[1.62,-0.82,-0.25],[1.6,-0.8,-0.15]]],0.95,0,0,0.07],
["b07-ca3-field","CA3 field","hippocampal subfields",0x3cc4d6,"t",[[[1.6,-0.72,-0.05],[1.56,-0.66,0.1],[1.5,-0.6,0.25]]],0.95,1,[1.7,-0.62,-0.05],0.08],
["b07-subiculum","Subiculum","hippocampal subfields",0x56c26a,"t",[[[1.72,-0.95,-0.15],[1.62,-0.75,0.35],[1.45,-0.5,0.8]]],0.95,1,[1.82,-0.9,-0.15],0.08],
["b07-prosubiculum","Prosubiculum","hippocampal subfields",0x6fe0a0,"t",[[[1.68,-0.9,-0.32],[1.65,-0.84,-0.1],[1.62,-0.78,0.1]]],0.95,0,0,0.06],
["b07-presubiculum","Presubiculum","hippocampal subfields",0x2aa880,"t",[[[1.76,-1.06,-0.45],[1.72,-0.98,-0.25],[1.7,-0.9,-0.1]]],0.95,0,0,0.07],
["b07-parasubiculum","Parasubiculum","hippocampal subfields",0x8ae8b0,"t",[[[1.8,-1.16,-0.6],[1.78,-1.1,-0.45],[1.76,-1.04,-0.3]]],0.95,0,0,0.07],
["b07-uncal-hippocampus","Uncal hippocampus","hippocampal subfields",0x3a98d0,"e",[1.65,-1.05,-1.05,0.12,0.1,0.14],0.95,1,[1.65,-1.2,-1.05]],
["b07-dentate-gyrus-crest","Dentate gyrus crest","dentate gyrus",0xf2c85a,"e",[1.58,-0.68,-0.05,0.06,0.05,0.11],0.95,1,[1.7,-0.58,-0.05]],
["b07-dentate-gyrus-blade","Dentate gyrus blade","dentate gyrus",0xe8c84a,"e",[1.5,-0.62,0.16,0.05,0.05,0.12],0.95,0,0],
["b07-dentate-hilus","Dentate hilus","dentate gyrus",0xc8a83a,"e",[1.55,-0.76,-0.02,0.05,0.05,0.05],0.95,0,0],
["b07-hippocampal-alveus","Hippocampal alveus","white-matter sheet",0xf2f2f2,"t",[[[1.68,-0.75,-0.25],[1.58,-0.55,0.3],[1.42,-0.35,0.8]]],0.9,1,[1.5,-0.45,0.55],0.03],
["b07-hippocampal-fissure","Hippocampal fissure","landmark",0xdddddd,"t",[[[1.72,-0.72,-0.15],[1.66,-0.6,0.15],[1.6,-0.5,0.4]]],0.9,0,0,0.02],
["b07-hippocampal-commissure","Hippocampal commissure","commissure",0xf0c040,"t",[[[0.62,0.9,1.12],[0.3,0.95,1.18],[0.0,0.96,1.2],[-0.3,0.95,1.18]]],0.95,1,[0.3,1.1,1.18],0.04],
["b07-alvear-pathway","Alvear pathway","hippocampal pathway",0xc0c8d8,"t",[[[1.66,-0.78,-0.2],[1.4,-0.5,0.5],[1.0,0.1,1.1]]],0.9,0,0,0.03],
["b07-mossy-fibre-pathway","Mossy fibre pathway","hippocampal pathway",0xf2a03c,"t",[[[1.56,-0.72,-0.02],[1.58,-0.66,0.1],[1.58,-0.62,0.2]]],0.95,1,[1.62,-0.5,0.1],0.025],
["b07-schaffer-collateral-pathway","Schaffer collateral pathway","hippocampal pathway",0xe8863a,"t",[[[1.58,-0.64,0.22],[1.62,-0.72,0.05],[1.64,-0.78,-0.12]]],0.95,1,[1.72,-0.72,0.05],0.025],
["b07-lateral-amygdaloid-nucleus","Lateral amygdaloid nucleus","amygdala",0xf2a03c,"e",[2.02,-1.0,-1.5,0.1,0.09,0.1],0.95,1,[2.16,-0.9,-1.5]],
["b07-basal-amygdaloid-nucleus","Basal amygdaloid nucleus","amygdala",0xf26a5a,"e",[1.92,-1.16,-1.5,0.11,0.1,0.11],0.95,1,[2.05,-1.3,-1.5]],
["b07-accessory-basal-nucleus","Accessory basal nucleus","amygdala",0xe84a4a,"e",[1.86,-1.2,-1.36,0.07,0.07,0.07],0.95,0,0],
["b07-anterior-cortical-amygdaloid-nucleus","Anterior cortical amygdaloid nucleus","amygdala",0x56c26a,"e",[1.76,-1.15,-1.28,0.06,0.06,0.07],0.95,0,0],
["b07-posterior-cortical-amygdaloid-nucleus","Posterior cortical amygdaloid nucleus","amygdala",0x3cc4d6,"e",[1.78,-1.1,-1.56,0.06,0.06,0.07],0.95,0,0],
["b07-intercalated-amygdaloid-cell-masses","Intercalated amygdaloid cell masses","amygdala",0xe8d84a,"e",[1.9,-1.0,-1.32,0.05,0.03,0.05],0.95,0,0],
["b07-amygdalohippocampal-area","Amygdalohippocampal area","amygdala",0x9a6fd0,"e",[1.74,-0.94,-1.6,0.07,0.07,0.07],0.95,0,0],
["b07-amygdalopiriform-transition-area","Amygdalopiriform transition area","amygdala",0xc058d6,"e",[1.86,-1.2,-1.66,0.06,0.06,0.07],0.95,0,0],
["b07-periamygdaloid-cortex","Periamygdaloid cortex","amygdala",0x8ae86a,"e",[1.7,-1.26,-1.45,0.07,0.08,0.1],0.9,0,0],
["b07-paralaminar-amygdaloid-nucleus","Paralaminar amygdaloid nucleus","amygdala",0xd878e8,"e",[1.99,-1.19,-1.38,0.06,0.05,0.07],0.95,0,0],
["b07-amygdalostriatal-transition-area","Amygdalostriatal transition area","amygdala",0x6a7be8,"e",[2.06,-0.94,-1.34,0.06,0.06,0.06],0.95,0,0]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b07-ca1-field","b07-ca2-field","b07-ca3-field","b07-subiculum","b07-prosubiculum","b07-presubiculum","b07-parasubiculum","b07-uncal-hippocampus","b07-dentate-gyrus-crest","b07-dentate-gyrus-blade","b07-dentate-hilus","b07-hippocampal-alveus","b07-hippocampal-fissure","b07-hippocampal-commissure","b07-alvear-pathway","b07-mossy-fibre-pathway","b07-schaffer-collateral-pathway","b07-lateral-amygdaloid-nucleus","b07-basal-amygdaloid-nucleus","b07-accessory-basal-nucleus","b07-anterior-cortical-amygdaloid-nucleus","b07-posterior-cortical-amygdaloid-nucleus","b07-intercalated-amygdaloid-cell-masses","b07-amygdalohippocampal-area","b07-amygdalopiriform-transition-area","b07-periamygdaloid-cortex","b07-paralaminar-amygdaloid-nucleus","b07-amygdalostriatal-transition-area"].map(id=>({id:id,status:'m',node:'bshipp'})))}}catch(e){console.warn('s07-hippocampus-amygdala-3d.js: define failed (additions)',e)}
})();
})();
