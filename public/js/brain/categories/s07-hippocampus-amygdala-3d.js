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
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(Object.keys(I).map(k=>I[k]).map(id=>({id:id,status:'m',node:'bshipp'})))}}catch(e){console.warn('s07 define failed',e)}
})();
