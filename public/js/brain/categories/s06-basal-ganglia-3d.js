/* Human Atlas - BRAIN v2.2 SCENE 06: Basal ganglia circuit 3D (schematic, right side, oblique view).
   Colourful circuit model: striatum, pallidum, STN, substantia nigra, thalamus relay + direct/indirect/hyperdirect/nigrostriatal loops.
   Registers EYX.N.bsbg + Library card; marks matching registry ids as status 'm'. Educational schematic, not to scale. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s06-basal-ganglia-3d: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb||'Description pending (validation pending, educational schematic).'};
const IDS={str:'b06-dorsal-striatum',gpe:'b06-external-globus-pallidus',gpi:'b06-internal-globus-pallidus',stn:'b06-subthalamic-nucleus',acc:'b06-nucleus-accumbens-core',
 snc:'b12-substantia-nigra-pars-compacta',snr:'b12-substantia-nigra-pars-reticulata',ic:'b09-genu-of-internal-capsule',
 pd:'b06-striatonigral-pathway',pi:'b06-striatopallidal-pathway',ph:'b06-hyperdirect-pathway',pn:'b06-nigrostriatal-pathway',ps:'b06-pallidosubthalamic-pathway'};
EYX.N.bsbg=['Basal ganglia: 3D circuit',c=>{
 const {sp,tb,dc,lb}=c,
  P=(n,id,extra,chip)=>part(n,info(id)+(extra?' '+extra:''),chip);
 /* context: hemisphere shell + midline */
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,.1,0,{op:.07,s:[2.7,1.9,3.3]});
 /* striatum: caudate (head, body, tail as one C-shaped tube) in warm orange; putamen as lateral lens in amber */
 const Pc=P('Caudate nucleus',IDS.str,'[Caudate: head bulges into the lateral ventricle front, body arches over the thalamus, tail follows the temporal horn to the amygdala.]',1);
 tb([[.85,.55,-1.45],[1.0,.95,-.9],[1.1,1.0,-.1],[1.3,.8,.7],[1.65,.1,1.3],[1.9,-.7,1.0],[2.0,-1.1,.3]],.2,0xf08a3c,Pc,.92);
 sp(.85,.5,-1.5,.38,.42,.4,0xf08a3c,Pc,.92);
 const Pp=P('Putamen',IDS.str,'[Putamen: lateral part of the dorsal striatum, motor/sensorimotor loops; with the globus pallidus it forms the lentiform nucleus.]',1);
 sp(2.05,.0,-.35,.22,.62,1.1,0xf2b84a,Pp,.4);
 const Pa=P('Nucleus accumbens (ventral striatum)',IDS.acc,'',1);
 sp(1.15,-.55,-1.55,.3,.26,.3,0xf26a5a,Pa,.95);
 /* pallidum */
 const Pge=P('External globus pallidus (GPe)',IDS.gpe,'',1);
 sp(1.55,-.05,-.3,.2,.5,.7,0x4aa8e8,Pge,.95);
 const Pgi=P('Internal globus pallidus (GPi)',IDS.gpi,'',1);
 sp(1.2,-.12,-.15,.15,.38,.55,0x2f5cd0,Pgi,.95);
 /* STN, SN, thalamus relay */
 const Ps=P('Subthalamic nucleus (STN)',IDS.stn,'',1);
 sp(.95,-.7,.35,.2,.1,.32,0x3cd6a0,Ps,.95);
 const Pn=P('Substantia nigra',IDS.snc,'[SNc supplies dopamine to the striatum; SNr is an output nucleus like GPi.] '+info(IDS.snr),1);
 sp(.7,-1.0,.7,.34,.1,.5,0x555a66,Pn,.95);
 const Pt=part('Thalamus (VA/VL relay)','Ventral anterior and ventral lateral nuclei: receive inhibitory GPi/SNr output and project to premotor/motor cortex. Reduced inhibition = movement is released.',1);
 sp(.7,.2,-.15,.45,.4,.9,0xc9a4f0,Pt,.5);
 const Pi=P('Internal capsule (genu)',IDS.ic,'',0);
 tb([[1.55,.9,-1.2],[1.5,.4,-.4],[1.45,-.2,.2],[1.3,-.95,.5]],.07,0xf4f4f4,Pi,.7);
 /* pathways */
 const Pd=P('Direct pathway (striatonigral)',IDS.pd,'[Go: striatum inhibits GPi/SNr, which releases the thalamus.]',1);
 tb([[2.0,.15,-.5],[1.6,-.1,-.2],[1.2,-.12,-.15]],.045,0x49d17a,Pd,.95);
 const Pin=P('Indirect pathway (striatopallidal)',IDS.pi,'[No-Go: striatum > GPe > STN > GPi/SNr, which strengthens thalamic inhibition.]',1);
 tb([[2.0,-.1,-.2],[1.6,-.2,-.3],[1.55,-.05,-.3]],.04,0xe84a4a,Pin,.95);
 tb([[1.5,-.3,-.1],[1.2,-.55,.1],[.95,-.7,.35]],.04,0xe84a4a,Pin,.95);
 tb([[.95,-.7,.35],[1.05,-.4,.1],[1.2,-.12,-.15]],.04,0xe84a4a,Pin,.95);
 const Ph=P('Hyperdirect pathway (cortex to STN)',IDS.ph,'',1);
 tb([[1.6,1.3,-1.0],[1.5,.5,-.4],[1.2,-.4,.2],[.95,-.7,.35]],.04,0xe8d84a,Ph,.95);
 const Pnp=P('Nigrostriatal pathway (dopamine)',IDS.pn,'',1);
 tb([[.7,-1.0,.7],[1.2,-.8,.8],[1.7,-.2,.5],[2.0,.0,-.2]],.045,0xe8863a,Pnp,.95);
 const Pout=part('GPi/SNr output to thalamus','Inhibitory (GABA) output loop: GPi/SNr > VA/VL thalamus > motor cortex > back to striatum. This closes the cortico-basal ganglia-thalamo-cortical loop.',0);
 tb([[1.2,-.12,-.15],[.95,.05,-.1],[.7,.2,-.15]],.045,0x2f5cd0,Pout,.95);
 lb([['Caudate',[1.1,1.3,-.1]],['Putamen',[2.4,.0,-.35]],['Accumbens',[1.15,-.9,-1.55]],['GPe',[1.9,-.55,-.3]],['GPi',[1.0,.55,-.15]],['STN',[.6,-.75,.45]],['Substantia nigra',[.3,-1.2,.7]],['Thalamus VA/VL',[.3,.5,-.15]],
  ['Direct (green)',[2.2,.4,-.9]],['Indirect (red)',[2.0,-.7,.1]],['Hyperdirect (yellow)',[1.6,1.5,-1.0]],['Dopamine (orange)',[1.7,-.5,.9]]]);
 EYX.shb=true;
 EYX.btn.bbgsh=b=>{EYX.shb=!EYX.shb;shell.material.opacity=EYX.shb?.07:.01;b.textContent=EYX.shb?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.shb)};
 return {t:'Basal ganglia: circuit model',s:'Right side, oblique | tap a nucleus or coloured pathway | green = direct, red = indirect, yellow = hyperdirect',rd:8.5,rm:12,cam:[-.75,.5],tg:[1.3,-.1,0],ex:'<button id="bbgsh" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Basal ganglia: 3D circuit (schematic)','bsbg',0xf08a3c,'Striatum, pallidum, STN, nigra + direct/indirect/hyperdirect loops');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(Object.keys(IDS).map(k=>IDS[k]).map(id=>({id:id,status:'m',node:'bsbg'})))}}catch(e){console.warn('s06 define failed',e)}
})();
