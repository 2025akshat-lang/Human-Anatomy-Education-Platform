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
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(Object.keys(IDS).map(k=>IDS[k]).filter(id=>['b09-genu-of-internal-capsule','b12-substantia-nigra-pars-compacta'].indexOf(id)<0).map(id=>({id:id,status:'m',node:'bsbg'})))}}catch(e){console.warn('s06 define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s06-basal-ganglia-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsbg;if(!N||typeof N[1]!=='function')return console.warn('s06-basal-ganglia-3d.js: bsbg scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b06-nucleus-accumbens-shell","Nucleus accumbens shell","ventral striatum",0xe85a4a,"e",[1.15,-0.55,-1.55,0.36,0.32,0.36],0.35,1,[1.15,-0.95,-1.9]],
["b06-olfactory-tubercle","Olfactory tubercle","ventral striatum",0xf2a03c,"e",[1.05,-0.88,-1.9,0.22,0.1,0.18],0.9,1,[1.05,-1.05,-1.95]],
["b06-substantia-innominata","Substantia innominata","basal forebrain",0x8a9ad0,"e",[1.6,-0.6,-0.9,0.25,0.15,0.35],0.75,1,[1.95,-0.6,-0.9]],
["b06-nucleus-basalis-of-meynert","Nucleus basalis of Meynert","basal forebrain",0xf2d24a,"e",[1.55,-0.62,-0.85,0.12,0.08,0.16],0.95,1,[1.5,-0.85,-0.85]],
["b06-diagonal-band-of-broca","Diagonal band of Broca","basal forebrain",0x6fe0a0,"t",[[[0.5,-0.75,-1.85],[0.9,-0.68,-1.5],[1.3,-0.6,-1.1]]],0.9,1,[0.85,-0.85,-1.55],0.035],
["b06-horizontal-limb-of-diagonal-band","Horizontal limb of diagonal band","basal forebrain",0x56c26a,"t",[[[0.9,-0.7,-1.5],[1.25,-0.66,-1.35],[1.6,-0.62,-1.15]]],0.9,0,0,0.028],
["b06-vertical-limb-of-diagonal-band","Vertical limb of diagonal band","basal forebrain",0x3cd6a0,"t",[[[0.52,-0.5,-1.92],[0.6,-0.68,-1.85],[0.75,-0.85,-1.75]]],0.9,0,0,0.028],
["b06-medial-septal-nucleus","Medial septal nucleus","septal region",0x2aa880,"e",[0.45,-0.35,-1.95,0.12,0.15,0.12],0.95,1,[0.3,-0.15,-2.0]],
["b06-lateral-septal-nucleus","Lateral septal nucleus","septal region",0x8ae86a,"e",[0.64,-0.3,-1.9,0.12,0.18,0.12],0.95,0,0],
["b06-septofimbrial-nucleus","Septofimbrial nucleus","septal region",0xa8f08a,"e",[0.55,-0.55,-1.72,0.08,0.08,0.08],0.95,0,0],
["b06-anterior-amygdaloid-area","Anterior amygdaloid area","amygdala",0xe86f9a,"e",[1.95,-1.0,0.55,0.15,0.12,0.15],0.95,1,[2.15,-1.1,0.6]],
["b06-ventral-pallidum","Ventral pallidum","ventral striatum",0x4aa8e8,"e",[1.35,-0.45,-1.25,0.18,0.12,0.25],0.9,1,[1.6,-0.3,-1.35]],
["b06-subthalamic-zona-incerta","Subthalamic zona incerta","subthalamic region",0xc9a4f0,"e",[0.95,-0.55,0.15,0.15,0.06,0.3],0.85,1,[0.75,-0.4,0.1]],
["b06-lenticular-fasciculus","Lenticular fasciculus","pallidal output",0xdddddd,"t",[[[1.2,-0.12,-0.15],[1.0,-0.3,0.05],[0.88,-0.42,0.28],[0.85,-0.48,0.38]]],0.9,1,[0.95,-0.15,0.15],0.03],
["b06-ansa-lenticularis","Ansa lenticularis","pallidal output",0xcccccc,"t",[[[1.2,-0.35,-0.2],[1.05,-0.55,-0.12],[0.9,-0.6,0.1],[0.85,-0.55,0.3]]],0.9,1,[1.15,-0.75,-0.05],0.03],
["b06-fields-of-forel-h1","Fields of Forel H1","pallidal output",0xe8d84a,"e",[0.85,-0.5,0.4,0.1,0.08,0.12],0.9,0,0],
["b06-fields-of-forel-h2","Fields of Forel H2","pallidal output",0xf2c85a,"e",[0.95,-0.62,0.3,0.08,0.06,0.1],0.9,0,0],
["b06-fields-of-forel-h","Fields of Forel H","pallidal output",0xf6e7a0,"e",[0.8,-0.45,0.55,0.09,0.08,0.1],0.9,0,0],
["b06-striatum","Striatum","striatum compartments",0xf08a3c,"e",[1.6,0.1,-0.5,0.55,0.8,1.4],0.16,1,[1.6,1.1,-0.5]],
["b06-ventral-striatum","Ventral striatum","striatum compartments",0xf26a5a,"e",[1.15,-0.55,-1.6,0.3,0.28,0.3],0.3,0,0],
["b06-associative-striatum","Associative striatum","striatum compartments",0x8a6ad0,"e",[1.5,0.35,-0.9,0.3,0.4,0.5],0.28,0,0],
["b06-limbic-striatum","Limbic striatum","striatum compartments",0x56c26a,"e",[1.2,-0.5,-1.62,0.28,0.25,0.3],0.28,0,0],
["b06-sensorimotor-striatum","Sensorimotor striatum","striatum compartments",0xf2b84a,"e",[1.9,0.1,-0.4,0.25,0.45,0.7],0.3,0,0],
["b06-striosomes","Striosomes","striatum compartments",0xe84a4a,"e",[1.8,0.2,-0.6,0.2,0.3,0.4],0.35,1,[2.2,0.55,-0.6]],
["b06-matrix-compartment","Matrix compartment","striatum compartments",0x6a7be8,"e",[2.0,0.1,-0.5,0.28,0.5,0.8],0.22,1,[2.45,-0.25,-0.5]]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c;const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 if(L.length)c.lb(L);return o};

/* ---- GLB upgrade: real atlas meshes (Pauli 2017, CC BY 4.0) replace the schematic nuclei. See docs/BRAIN_PARTS.md and CREDITS.md. ---- */
const B06_URL='./organs/models/brain-b06-subcortical.glb';
/* GLB frame is x right, y up, z posterior, 1 unit = 50 mm, no rotation needed. p' = k*p + t, fitted to the schematic nuclei (least squares). */
const B06_FIT={k:3.86,tx:0.21,ty:0.23,tz:0.02};
/* mesh key -> [scene part name, colour] ; parts that exist in the scene are reused */
const B06_MAP={pu:['Putamen',0xf2b84a],ca:['Caudate nucleus',0xf08a3c],nac:['Nucleus accumbens (ventral striatum)',0xf26a5a],gpe:['External globus pallidus (GPe)',0x4aa8e8],gpi:['Internal globus pallidus (GPi)',0x2f5cd0],sth:['Subthalamic nucleus (STN)',0x3cd6a0],snc:['Substantia nigra',0x555a66],snr:['Substantia nigra',0x6a707e],vep:['Ventral pallidum',0x7ac0f0]};
const B06_NEW={rn:['Red nucleus',0xd04a4a,'Midbrain nucleus at the level of the substantia nigra. It gives rise to the rubrospinal tract and receives input from the cerebellum.'],
 vta:['Ventral tegmental area',0xe8863a,'Midbrain group of dopamine neurons next to the substantia nigra. It projects to the nucleus accumbens and the prefrontal cortex (mesolimbic and mesocortical pathways).'],
 hn:['Habenula',0xe8d84a,'Small nucleus on the dorsomedial thalamus, part of the epithalamus. It links the limbic forebrain with midbrain dopamine and serotonin nuclei.'],
 hth:['Hypothalamus',0xb88ad8,'Region below the thalamus that controls the pituitary, body temperature, hunger, thirst and the autonomic nervous system.'],
 mn:['Mammillary body',0x8a6ad0,'Pair of small round bodies at the back of the hypothalamus, part of the limbic circuit (fornix to mammillary body to anterior thalamus).'],
 exa:['Extended amygdala',0xe86f9a,'Band of tissue linking the amygdala with the ventral striatum. It is involved in fear, stress and reward.'],
 pbp:['Parabrachial pigmented nucleus',0x8a8f9a,'Dopamine-rich cell group in the ventral tegmental region, next to the VTA and the substantia nigra.']};
const B06_MID={vta:1,hn:1,hth:1,mn:1};
const base6=N[1];
N[1]=c=>{const o=base6(c);
 try{const T=window.THREE,GL=window.GLBLite;if(!GL||!T||!c||!c.EG)return o;
  const schem=c.EG.children.slice(),byName={};
  schem.forEach(m=>{const P=m.userData&&m.userData.p;if(P&&P.n)byName[P.n.toLowerCase()]=P});
  const fresh={};Object.keys(B06_NEW).forEach(k=>{fresh[k]=part(B06_NEW[k][0],B06_NEW[k][2],1)});
  o.tg=[B06_FIT.tx,B06_FIT.ty-0.1,B06_FIT.tz];               /* orbit around the nuclei, not around a point beside them */
  GL.load(B06_URL).then(g=>{
   g.root.updateMatrixWorld(true);
   const used={},cent={};
   g.meshes.forEach(e=>{
    const key=e.name.replace(/^b06-/,'');
    const geo=e.mesh.geometry.clone();geo.applyMatrix4(e.mesh.matrixWorld);
    geo.applyMatrix4(new T.Matrix4().makeScale(B06_FIT.k,B06_FIT.k,B06_FIT.k));
    geo.applyMatrix4(new T.Matrix4().makeTranslation(B06_FIT.tx,B06_FIT.ty,B06_FIT.tz));
    if(!B06_MID[key]&&geo.index){                          /* the scene shows the right side: drop triangles on the left of the midline */
     const ix=geo.index.array,pa0=geo.attributes.position,keep=[];
     for(let i=0;i<ix.length;i+=3){if((pa0.getX(ix[i])+pa0.getX(ix[i+1])+pa0.getX(ix[i+2]))/3>B06_FIT.tx)keep.push(ix[i],ix[i+1],ix[i+2])}
     geo.setIndex(keep)}
    geo.computeVertexNormals();
    let P=null,col=0xcccccc;
    if(B06_MAP[key]){col=B06_MAP[key][1];P=byName[B06_MAP[key][0].toLowerCase()];used[B06_MAP[key][0].toLowerCase()]=1}
    else if(fresh[key]){col=B06_NEW[key][1];P=fresh[key]}
    const m=P?c.ad(geo,col,0,0,0,{op:.95},P):c.dc(geo,col,0,0,0,{op:.95});
    m.material.roughness=.6;m.material.needsUpdate=true;
    const pa=geo.attributes.position,v=new T.Vector3();let n=0;
    for(let i=0;i<pa.count;i++){if(pa.getX(i)>B06_FIT.tx){v.x+=pa.getX(i);v.y+=pa.getY(i);v.z+=pa.getZ(i);n++}}
    if(n)cent[key]=v.multiplyScalar(1/n);
   });
   try{const AD=window.AtlasDetail;if(AD&&AD.moveLabel){c.EG.updateMatrixWorld(true);
    [['Caudate','ca'],['Putamen','pu'],['Accumbens','nac'],['GPe','gpe'],['GPi','gpi'],['STN','sth'],['Substantia nigra','snc']].forEach(a=>{const q=cent[a[1]];if(q)AD.moveLabel(a[0],c.EG.localToWorld(q.clone()))})}}catch(err){console.warn('s06: label move skipped',err)}
   /* hide only the schematic shapes that now have a real mesh */
   schem.forEach(m=>{const P=m.userData&&m.userData.p;if(P&&P.n&&used[P.n.toLowerCase()]){m.visible=false;m.raycast=function(){}}});
  }).catch(e=>console.warn('s06-basal-ganglia-3d.js: GLB upgrade fallback',e));
 }catch(e){console.warn('s06-basal-ganglia-3d.js: GLB upgrade fallback',e)}
 return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b06-nucleus-accumbens-shell","b06-olfactory-tubercle","b06-substantia-innominata","b06-nucleus-basalis-of-meynert","b06-diagonal-band-of-broca","b06-horizontal-limb-of-diagonal-band","b06-vertical-limb-of-diagonal-band","b06-medial-septal-nucleus","b06-lateral-septal-nucleus","b06-septofimbrial-nucleus","b06-anterior-amygdaloid-area","b06-ventral-pallidum","b06-subthalamic-zona-incerta","b06-lenticular-fasciculus","b06-ansa-lenticularis","b06-fields-of-forel-h1","b06-fields-of-forel-h2","b06-fields-of-forel-h","b06-striatum","b06-ventral-striatum","b06-associative-striatum","b06-limbic-striatum","b06-sensorimotor-striatum","b06-striosomes","b06-matrix-compartment"].map(id=>({id:id,status:'m',node:'bsbg'})))}}catch(e){console.warn('s06-basal-ganglia-3d.js: define failed (additions)',e)}
})();
})();
