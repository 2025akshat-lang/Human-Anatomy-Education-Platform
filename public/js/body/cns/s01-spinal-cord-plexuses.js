/* Human Atlas - BODY: spinal cord and peripheral nerves outside the brain module (schematic 3D, educational, not to scale; validation pending).
   bdCns1 the cord from the cervical enlargement to the conus medullaris with ascending and descending tracts,
   a dorsal root ganglion and the three plexuses, plus sympathetic chain and parasympathetic outflow as diagram routes.
   Structures already modelled in the brain module are mapped in the body registry, not rebuilt here. */
(function(){
if(!window.BodyReg)return;
const D='Central & peripheral nervous system';
window.BodyReg.add([
 ['Cervical enlargement','bdCns1'],['Lumbar enlargement','bdCns1'],['Conus medullaris','bdCns1'],['Dorsal root ganglion','bdCns1'],
 ['Ascending spinal tracts','bdCns1'],['Descending spinal tracts','bdCns1'],['Cervical plexus','bdCns1'],['Lumbar plexus','bdCns1'],
 ['Sacral plexus','bdCns1'],['Sympathetic chain','bdCns1'],['Parasympathetic outflow','bdCns1']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const CORD=0xf0d8b8,ASC=0x6a9ae8,DESC=0xe87078;
EYX.N.bdCns1=['Spinal cord, tracts and nerve plexuses',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pce=P('Cervical enlargement','Cervical enlargement',1);
 ad(new T.CylinderGeometry(.085,.075,.46,18),CORD,-.42,.62,0,{op:.7},Pce);
 const Pcord=part('Spinal cord (context)','Column of cord between the enlargements, drawn faintly so the tracts and roots can be placed. Educational schematic.',0);
 ad(new T.CylinderGeometry(.070,.062,1.50,18),CORD,-.42,-.20,0,{op:.25},Pcord);
 const Ple=P('Lumbar enlargement','Lumbar enlargement',1);
 ad(new T.CylinderGeometry(.078,.062,.40,18),CORD,-.42,-.80,0,{op:.7},Ple);
 const Pco=P('Conus medullaris','Conus medullaris',1);
 ad(new T.ConeGeometry(.058,.22,14),CORD,-.42,-1.12,0,{op:.85,r:[Math.PI,0,0]},Pco);
 const Pasc=P('Ascending spinal tracts','Ascending spinal tracts',1);
 [-.38,-.46].forEach(x=>{
  tube([[x,-1.05,.03],[x,-.40,.035],[x,.30,.03],[x,.80,.02]],.014,ASC,Pasc,.9)});
 const Pdes=P('Descending spinal tracts','Descending spinal tracts',1);
 [-.36,-.48].forEach(x=>{
  tube([[x,.80,-.03],[x,.20,-.035],[x,-.50,-.03],[x,-1.05,-.02]],.014,DESC,Pdes,.9)});
 const Pdrg=P('Dorsal root ganglion','Dorsal root ganglion',1);
 ad(new T.SphereGeometry(1,14,10),0xffd24a,-.20,.34,.04,{s:[.045,.032,.030],op:.95},Pdrg);
 tube([[-.24,.34,.04],[-.34,.34,.03],[-.40,.32,.02]],.010,0xffe08a,Pdrg,.95);
 const Pcp=P('Cervical plexus','Cervical plexus',1);
 [[.04,.72,.02],[-.02,.66,.0],[.10,.66,.0],[.06,.58,-.02]].forEach((q,i)=>{
  tube([[-.38,.70,.0],[q[0],q[1],q[2]],[q[0]+.10,q[1]+.04,q[2]+.02]],.010,0xffe08a,Pcp,.9)});
 const Plp=P('Lumbar plexus','Lumbar plexus',1);
 [[.06,-.74,.02],[-.02,-.80,.0],[.10,-.80,.0]].forEach((q,i)=>{
  tube([[-.38,-.78,.0],[q[0],q[1],q[2]],[q[0]+.12,q[1]-.06,q[2]]],.010,0xffe08a,Plp,.9)});
 const Psp=P('Sacral plexus','Sacral plexus',1);
 [[.08,-1.02,.02],[-.02,-1.06,.0],[.12,-1.10,.0]].forEach((q,i)=>{
  tube([[-.38,-1.02,.0],[q[0],q[1],q[2]],[q[0]+.14,q[1]-.08,q[2]]],.010,0xffe08a,Psp,.9)});
 const Pchain=P('Sympathetic chain','Sympathetic chain',1);
 [[.20,.60],[.20,.36],[.20,.12],[.20,-.12],[.20,-.36],[.20,-.60]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xffc860,q[0],q[1],-.06,{s:[.020,.016,.014],op:.95},Pchain)});
 tube([[.20,.64,-.06],[.20,-.64,-.06]],.006,0xffc860,Pchain,.9);
 const Ppar=P('Parasympathetic outflow','Parasympathetic outflow',1);
 tube([[-.44,.72,-.06],[-.30,.40,-.10],[-.24,.10,-.10]],.010,0x8ae0c0,Ppar,.9);
 tube([[-.44,-.96,-.06],[-.28,-.72,-.10],[-.22,-.40,-.10]],.010,0x8ae0c0,Ppar,.9);
 lb([['Cervical enlargement',[-.60,.80,.0]],['Lumbar enlargement',[-.60,-.80,.0]],['Conus medullaris',[-.60,-1.24,.0]],
  ['Dorsal root ganglion',[-.14,.44,.04]],['Ascending tracts',[.02,.20,.06]],['Descending tracts',[.02,-.30,-.08]]]);
 return {t:'Spinal cord, tracts and nerve plexuses',s:'Posterior view of the cord | blue = ascending tracts, red = descending tracts, gold = roots and plexuses, green = parasympathetic outflow | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.20],tg:[0,-.10,0]}}];
})();
