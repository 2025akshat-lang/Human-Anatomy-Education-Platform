/* Human Atlas - BODY: surface, cross-sectional and clinical anatomy (schematic 3D, educational, not to scale; validation pending).
   bdSurf1 surface anatomy: head, neck triangles, limb, thoracic and pelvic landmarks, abdominal quadrants,
   dermatome and myotome maps, pulse points and venous access points.
   bdSurf2 cross-sections: thoracic inlet, mediastinum, abdominal aorta, portal triad, carpal tunnel, cubital fossa,
   popliteal fossa and cavernous sinus, each as an annotated section disc.
   bdSurf3 imaging panels: CT, MRI, ultrasound, angiographic and plain radiograph anatomy as labelled side-by-side panels.
   bdClin1 clinical anatomy: joint range, rotator cuff unit, tunnel and triangle contents, hernia regions,
   portal-systemic anastomoses, plexus lesion patterns, sensory testing, motor end plates, referred pain, fascial spread,
   lymphatic territories, surgical planes, injection landmarks, airway, lumbar puncture, vascular access, compartments,
   tendon sheaths, entrapment sites, congenital variants, and the anatomical basis of pain, hernia and fracture. */
(function(){
if(!window.BodyReg)return;
window.BodyReg.add([
 ['Head surface landmarks','bdSurf1'],['Neck triangles','bdSurf1'],['Upper-limb surface landmarks','bdSurf1'],
 ['Lower-limb surface landmarks','bdSurf1'],['Thoracic surface landmarks','bdSurf1'],['Abdominal quadrants and regions','bdSurf1'],
 ['Pelvic surface landmarks','bdSurf1'],['Dermatomes map','bdSurf1'],['Myotomes map','bdSurf1'],['Arterial pulse points','bdSurf1'],
 ['Venous access landmarks','bdSurf1'],
 ['Thoracic inlet cross-section','bdSurf2'],['Mediastinum cross-sections','bdSurf2'],['Abdominal aorta cross-section','bdSurf2'],
 ['Portal triad cross-section','bdSurf2'],['Carpal tunnel cross-section','bdSurf2'],['Cubital fossa cross-section','bdSurf2'],
 ['Popliteal fossa cross-section','bdSurf2'],['Cavernous sinus cross-section','bdSurf2'],
 ['CT anatomy','bdSurf3'],['MRI anatomy','bdSurf3'],['Ultrasound anatomy','bdSurf3'],['Angiographic anatomy','bdSurf3'],
 ['Plain radiograph anatomy','bdSurf3'],
 ['Joint stability and range of motion','bdClin1'],['Rotator cuff functional unit','bdClin1'],['Carpal tunnel contents','bdClin1'],
 ['Cubital tunnel contents','bdClin1'],['Femoral triangle contents','bdClin1'],['Inguinal canal contents','bdClin1'],
 ['Hernia-prone anatomical regions','bdClin1'],['Portal-systemic anastomoses','bdClin1'],['Brachial plexus lesion patterns','bdClin1'],
 ['Lumbosacral plexus lesion patterns','bdClin1'],['Dermatomal sensory testing','bdClin1'],['Motor end-plate distribution','bdClin1'],
 ['Referred pain pathways','bdClin1'],['Fascial spread pathways','bdClin1'],['Lymphatic drainage territories','bdClin1'],
 ['Surgical planes','bdClin1'],['Common injection landmarks','bdClin1'],['Airway anatomy','bdClin1'],
 ['Lumbar puncture surface anatomy','bdClin1'],['Vascular access anatomy','bdClin1'],['Compartment anatomy','bdClin1'],
 ['Tendon sheath anatomy','bdClin1'],['Common entrapment sites','bdClin1'],['Congenital anatomical variants','bdClin1'],
 ['Anatomical basis of referred pain','bdClin1'],['Anatomical basis of hernia','bdClin1'],['Anatomical basis of common fractures','bdClin1']
].map(r=>({name:r[0],domain:r[1]==='bdClin1'?'Clinical & applied anatomy':'Surface, cross-sectional & radiological anatomy',node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdSurf1=['Surface landmarks and maps',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const disc=(r,col,x,y,z,Q,op)=>ad(new T.CylinderGeometry(r,r,.02,32),col,x,y,z,{op:op||.5,r:[Math.PI/2,0,0]},Q);
 const mark=(x,y,z,s,col,Q)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[s,s,s],op:.95},Q);
 const body=part('Body outline (context)','Standing figure drawn faintly. Educational schematic.',0);
 ad(new T.CylinderGeometry(.42,.34,2.30,20),0xe8d0c8,0,0,0,{op:.10},body);
 ad(new T.SphereGeometry(1,18,14),0xe8d0c8,0,1.36,0,{s:[.24,.28,.22],op:.12},body);
 const Ph=P('Head surface landmarks','Head surface landmarks',1);
 [[-.10,1.52,.18],[.10,1.52,.18],[0,1.30,.22]].forEach((q,i)=>mark(q[0],q[1],q[2],.022,0xffd24a,Ph));
 const Pn=P('Neck triangles','Neck triangles',1);
 tube([[-.16,1.16,.10],[.16,1.16,.10],[.10,1.02,.12],[-.16,1.16,.10]],.008,0x9ae0c0,Pn,.9);
 const Pu=P('Upper-limb surface landmarks','Upper-limb surface landmarks',1);
 [[-.46,.62,.06],[-.52,.36,.06],[-.56,.10,.06]].forEach((q,i)=>mark(q[0],q[1],q[2],.020,0x8ad0ff,Pu));
 const Pl=P('Lower-limb surface landmarks','Lower-limb surface landmarks',1);
 [[-.20,-.52,.08],[-.22,-.80,.08],[-.24,-1.10,.08]].forEach((q,i)=>mark(q[0],q[1],q[2],.020,0x8ad0ff,Pl));
 const Pt=P('Thoracic surface landmarks','Thoracic surface landmarks',1);
 [[-.14,.62,.24],[.14,.62,.24],[0,.40,.26]].forEach((q,i)=>mark(q[0],q[1],q[2],.022,0xffb0b0,Pt));
 const Pq=P('Abdominal quadrants and regions','Abdominal quadrants and regions',1);
 ad(new T.BoxGeometry(.42,.34,.02),0xf0e0c0,0,.12,.22,{op:.35},Pq);
 tube([[-.21,.12,.24],[.21,.12,.24]],.006,0xffffff,Pq,.9);
 tube([[0,-.05,.24],[0,.29,.24]],.006,0xffffff,Pq,.9);
 const Pp=P('Pelvic surface landmarks','Pelvic surface landmarks',1);
 [[-.16,-.24,.16],[.16,-.24,.16],[0,-.32,.18]].forEach((q,i)=>mark(q[0],q[1],q[2],.020,0xf2c85a,Pp));
 const Pd=P('Dermatomes map','Dermatomes map',1);
 [.90,.74,.58,.42,.26].forEach((y,i)=>{
  ad(new T.TorusGeometry(.36,.010,6,24),0xf2c85a,0,y,0,{op:.8,r:[Math.PI/2,0,0]},Pd)});
 const Pm=P('Myotomes map','Myotomes map',1);
 [.82,.66,.50,.34].forEach((y,i)=>{
  ad(new T.TorusGeometry(.24,.009,6,20),0x9ae0c0,0,y,0,{op:.8,r:[Math.PI/2,0,0]},Pm)});
 const Par=P('Arterial pulse points','Arterial pulse points',1);
 [[.20,1.24,.14],[-.20,1.18,.10],[-.52,.32,.10],[-.26,-.30,.16],[.24,-.62,.10]].forEach((q,i)=>{
  mark(q[0],q[1],q[2],.026,0xe85058,Par)});
 const Pv=P('Venous access landmarks','Venous access landmarks',1);
 [[-.30,.30,.18],[.30,.26,.16],[-.50,.46,.08]].forEach((q,i)=>{
  mark(q[0],q[1],q[2],.024,0x4a76c8,Pv)});
 lb([['Head landmarks',[-.30,1.58,.18]],['Neck triangles',[.30,1.10,.12]],['Upper limb',[-.66,.60,.06]],
  ['Lower limb',[-.36,-.80,.08]],['Thorax',[.30,.66,.24]],['Abdominal quadrants',[.30,.28,.24]]]);
 return {t:'Surface landmarks and maps',s:'Figure with surface landmarks, the neck triangles, abdominal quadrants, dermatome and myotome bands, pulse and venous access points | schematic, not to scale',
  rd:6.0,rm:8.0,cam:[-1.25,.18],tg:[0,0,0]}}];
EYX.N.bdSurf2=['Cross-sections with labelled contents',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const disc=(r,col,x,y,z,Q,op)=>ad(new T.CylinderGeometry(r,r,.02,32),col,x,y,z,{op:op||.5,r:[Math.PI/2,0,0]},Q);
 const mark=(x,y,z,s,col,Q)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[s,s,s],op:.95},Q);
 const sec=(x,y,Q,r,skin)=>{disc(r,0xf0c8b0,x,y,-.05,Q,.55);
  ad(new T.CylinderGeometry(r*.92,r*.92,.02,30,1,true),skin||0xd8a890,x,y,-.06,{op:.35,r:[Math.PI/2,0,0]},Q)};
 const Pti=P('Thoracic inlet cross-section','Thoracic inlet cross-section',1);
 sec(-1.10,.70,Pti,.34);
 [[-.14,.04,0xe87078],[-.10,-.02,0x9ac0e8]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),q[2],-1.10+q[0],.70+q[1],-.04,{s:[.045,.040,.030],op:.9},Pti)});
 const Pme=P('Mediastinum cross-sections','Mediastinum cross-sections',1);
 sec(-.30,.70,Pme,.30);
 [[.00,.06,0xe87078],[-.10,-.04,0x9ac0e8],[.10,-.04,0x9ac0e8]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),q[2],-.30+q[0],.70+q[1],-.04,{s:[.050,.045,.032],op:.9},Pme)});
 const Pao=P('Abdominal aorta cross-section','Abdominal aorta cross-section',1);
 ad(new T.TorusGeometry(.13,.030,8,26),0xe85058,.50,.70,-.05,{op:.95,r:[0,0,0]},Pao);
 ad(new T.CylinderGeometry(.10,.10,.02,24),0xffc0c4,.50,.70,-.06,{op:.6,r:[Math.PI/2,0,0]},Pao);
 const Ppt=P('Portal triad cross-section','Portal triad cross-section',1);
 sec(1.10,.70,Ppt,.26);
 [[-.06,.04,0x8a5a3a],[.06,.04,0x4a76c8],[0,-.06,0xe85058]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),q[2],1.10+q[0],.70+q[1],-.04,{s:[.040,.036,.028],op:.95},Ppt)});
 const Pct=P('Carpal tunnel cross-section','Carpal tunnel cross-section',1);
 sec(-1.10,-.20,Pct,.30);
 ad(new T.TorusGeometry(.13,.024,8,22,Math.PI*1.2),0xe8e0cc,-1.10,-.20,-.04,{op:.9,r:[0,0,1.2]},Pct);
 [[-.03,.02],[.02,.00],[.06,-.02]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xffe0a0,-1.10+q[0],-.20+q[1],-.03,{s:[.020,.016,.014],op:.95},Pct)});
 const Pcf=P('Cubital fossa cross-section','Cubital fossa cross-section',1);
 sec(-.30,-.20,Pcf,.26);
 [[-.05,.02,0xe85058],[.04,.02,0x4a76c8]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),q[2],-.30+q[0],-.20+q[1],-.04,{s:[.030,.026,.020],op:.95},Pcf)});
 const Ppf=P('Popliteal fossa cross-section','Popliteal fossa cross-section',1);
 sec(.50,-.20,Ppf,.28);
 [[-.04,.04,0xe85058],[.04,.04,0x4a76c8],[0,-.04,0xf0d8a0]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),q[2],.50+q[0],-.20+q[1],-.04,{s:[.032,.028,.022],op:.95},Ppf)});
 const Pcs=P('Cavernous sinus cross-section','Cavernous sinus cross-section',1);
 sec(1.10,-.20,Pcs,.24,0xc8b0d8);
 ad(new T.TorusGeometry(.10,.020,8,20),0x7a5ac0,1.10,-.20,-.04,{op:.9,r:[0,0,0]},Pcs);
 ad(new T.SphereGeometry(1,12,10),0xe85058,1.10,-.20,-.04,{s:[.030,.030,.024],op:.95},Pcs);
 lb([['Thoracic inlet',[-1.10,1.14,-.05]],['Mediastinum',[-.30,1.14,-.05]],['Abdominal aorta',[.50,1.00,-.05]],
  ['Portal triad',[1.10,1.06,-.05]],['Carpal tunnel',[-1.10,.20,-.05]],['Cubital fossa',[-.30,.20,-.05]]]);
 return {t:'Cross-sections with labelled contents',s:'Eight annotated sections: thoracic inlet, mediastinum, abdominal aorta, portal triad, carpal tunnel, cubital fossa, popliteal fossa and cavernous sinus | skin = tan ring, vessels = red and blue | schematic, not to scale',
  rd:5.4,rm:7.2,cam:[-1.25,.15],tg:[0,.30,-.05]}}];
EYX.N.bdSurf3=['Imaging panels: CT, MRI, ultrasound, angiogram, radiograph',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const disc=(r,col,x,y,z,Q,op)=>ad(new T.CylinderGeometry(r,r,.02,32),col,x,y,z,{op:op||.5,r:[Math.PI/2,0,0]},Q);
 const mark=(x,y,z,s,col,Q)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[s,s,s],op:.95},Q);
 const panel=(x,col,Q)=>{ad(new T.BoxGeometry(.80,.80,.02),0x11161f,x,.20,-.06,{op:.75},Q);
  ad(new T.TorusGeometry(.42,.010,6,4),col,x,.20,-.05,{op:.85,r:[0,0,Math.PI/4]},Q)};
 const Pct=P('CT anatomy','CT anatomy',1);
 panel(-1.20,0xdfe6f2,Pct);
 [[-.06,0],[.06,0]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0x8a94a6,-1.20+q[0],.20+q[1],-.04,{s:[.075,.060,.020],op:.9},Pct)});
 disc(.16,0x6a7480,-1.20,.20,-.04,Pct,.35);
 const Pmr=P('MRI anatomy','MRI anatomy',1);
 panel(-.40,0xdfe6f2,Pmr);
 disc(.20,0x3a4450,-.40,.20,-.04,Pmr,.55);
 disc(.12,0x8a94a6,-.40,.20,-.03,Pmr,.45);
 [[-.05,.02],[.05,.02]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),0xf0f0f0,-.40+q[0],.20+q[1],-.02,{s:[.030,.026,.014],op:.9},Pmr)});
 const Pus=P('Ultrasound anatomy','Ultrasound anatomy',1);
 panel(.40,0x9ab0c8,Pus);
 for(let i=0;i<5;i++)tube([[.10+i*.12,-.10,-.04],[.14+i*.12,.46,-.04]],.006,0x8a94a6,Pus,.6);
 disc(.14,0x4a5460,.40,.10,-.03,Pus,.5);
 const Pan=P('Angiographic anatomy','Angiographic anatomy',1);
 panel(1.20,0xffb0b0,Pan);
 tube([[1.20,.56,-.04],[1.18,.20,-.04],[1.14,-.10,-.04]],.020,0xffffff,Pan,.9);
 tube([[1.18,.20,-.04],[1.34,.34,-.04]],.014,0xffffff,Pan,.9);
 tube([[1.18,.20,-.04],[1.02,.34,-.04]],.014,0xffffff,Pan,.9);
 const Prx=P('Plain radiograph anatomy','Plain radiograph anatomy',1);
 ad(new T.BoxGeometry(.80,.80,.02),0x1a2028,-1.20,-.72,-.06,{op:.7},Prx);
 [[-.10],[.10]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xdfe6f2,-1.20+q[0],-.72,-.04,{s:[.085,.070,.018],op:.55},Prx)});
 tube([[-1.20,-.92,-.04],[-1.20,-.52,-.04]],.010,0xdfe6f2,Prx,.6);
 lb([['CT panel',[-1.20,.66,-.06]],['MRI panel',[-.40,.66,-.06]],['Ultrasound panel',[.40,.66,-.06]],
  ['Angiogram panel',[1.20,.66,-.06]],['Radiograph panel',[-1.20,-1.18,-.06]]]);
 return {t:'Imaging panels: CT, MRI, ultrasound, angiogram, radiograph',s:'Five labelled panels showing what each method displays: grey cross-sections for CT and MRI, wave fronts for ultrasound, a vessel cast for angiography, bone shadows for a radiograph | educational panels, not real patient images',
  rd:5.0,rm:6.8,cam:[-1.25,.15],tg:[0,.10,-.05]}}];
EYX.N.bdClin1=['Clinical and applied anatomy',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const mark=(x,y,z,s,col,Q)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[s,s,s],op:.95},Q);
 const body=part('Body outline (context)','Faint figure used to place the clinical diagrams. Educational schematic.',0);
 ad(new T.CylinderGeometry(.40,.32,2.20,18),0xe8d0c8,0,0,0,{op:.08},body);
 const Pj=P('Joint stability and range of motion','Joint stability and range of motion',1);
 ad(new T.TorusGeometry(.10,.014,8,20,Math.PI*1.4),0x9ae0c0,-.40,.50,.10,{op:.9,r:[0,0,-.6]},Pj);
 tube([[-.40,.50,.10],[-.52,.58,.12]],.008,0x9ae0c0,Pj,.9);
 const Prc=P('Rotator cuff functional unit','Rotator cuff functional unit',1);
 [[-.44,.66,.08],[-.36,.66,.08],[-.40,.58,.12]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[-.40,.52,.14]],.012,0xc0504a,Prc,.9)});
 const Pct=P('Carpal tunnel contents','Carpal tunnel contents',1);
 ad(new T.TorusGeometry(.075,.012,6,18,Math.PI*1.2),0xe8e0cc,-.56,.16,.10,{op:.9,r:[0,0,1.2]},Pct);
 [[-.58,.18],[-.54,.16]].forEach((q,i)=>mark(q[0],q[1],.10,.014,0xffe0a0,Pct));
 const Pcu=P('Cubital tunnel contents','Cubital tunnel contents',1);
 ad(new T.TorusGeometry(.055,.010,6,16,Math.PI),0xe8e0cc,-.52,.36,.08,{op:.9,r:[0,0,1.0]},Pcu);
 mark(-.54,.38,.08,.014,0xffd24a,Pcu);
 const Pft=P('Femoral triangle contents','Femoral triangle contents',1);
 tube([[-.24,-.24,.14],[-.10,-.24,.14],[-.18,-.40,.12],[-.24,-.24,.14]],.007,0x8ad0ff,Pft,.9);
 mark(-.18,-.30,.14,.016,0xe85058,Pft);
 const Pic=P('Inguinal canal contents','Inguinal canal contents',1);
 tube([[-.26,-.14,.16],[-.12,-.20,.16]],.014,0xf0d8a0,Pic,.9);
 const Ph=P('Hernia-prone anatomical regions','Hernia-prone anatomical regions',1);
 [[-.20,-.18,.18],[.06,.30,.22],[-.16,-.42,.14]].forEach((q,i)=>mark(q[0],q[1],q[2],.020,0xff9a6a,Ph));
 const Pps=P('Portal-systemic anastomoses','Portal-systemic anastomoses',1);
 tube([[.10,.26,.18],[.16,.34,.20],[.22,.42,.18]],.012,0x8a5a3a,Pps,.9);
 tube([[.22,.42,.18],[.30,.48,.16]],.010,0x4a76c8,Pps,.9);
 const Pbp=P('Brachial plexus lesion patterns','Brachial plexus lesion patterns',1);
 [[-.52,.56,.06],[-.56,.48,.06],[-.60,.40,.06]].forEach((q,i)=>{
  tube([[-.44,.62,.06],[q[0],q[1],q[2]],[-.62,.32,.06]],.008,0xffe08a,Pbp,.9)});
 const Plp=P('Lumbosacral plexus lesion patterns','Lumbosacral plexus lesion patterns',1);
 [[-.24,-.40,.10],[-.18,-.52,.10],[-.26,-.64,.10]].forEach((q,i)=>{
  tube([[-.20,-.30,.10],[q[0],q[1],q[2]],[-.24,-.78,.10]],.008,0xffe08a,Plp,.9)});
 const Pds=P('Dermatomal sensory testing','Dermatomal sensory testing',1);
 [.70,.56,.42].forEach((y,i)=>{
  ad(new T.TorusGeometry(.30,.008,6,22),0xf2c85a,0,y,0,{op:.75,r:[Math.PI/2,0,0]},Pds)});
 const Pme=P('Motor end-plate distribution','Motor end-plate distribution',1);
 [[-.44,.42,.14],[-.46,.20,.14]].forEach((q,i)=>{
  mark(q[0],q[1],q[2],.014,0xffd24a,Pme)});
 const Prp=P('Referred pain pathways','Referred pain pathways',1);
 tube([[-.06,.20,.24],[.00,.34,.26],[.06,.46,.24]],.010,0xff6a6a,Prp,.95);
 mark(.06,.46,.24,.018,0xff6a6a,Prp);
 const Pfs=P('Fascial spread pathways','Fascial spread pathways',1);
 tube([[-.36,.30,.20],[-.30,.10,.24],[-.34,-.10,.20]],.008,0xf0d8b8,Pfs,.9);
 const Pld=P('Lymphatic drainage territories','Lymphatic drainage territories',1);
 [[-.30,.30,.22],[.30,.30,.22],[0,-.20,.22]].forEach((q,i)=>mark(q[0],q[1],q[2],.020,0xd8b860,Pld));
 const Psp=P('Surgical planes','Surgical planes',1);
 ad(new T.BoxGeometry(.30,.24,.01),0x9ae0c0,.26,-.10,.20,{op:.3,r:[0,.3,.4]},Psp);
 const Pij=P('Common injection landmarks','Common injection landmarks',1);
 [[-.44,.50,.16],[.20,-.30,.18]].forEach((q,i)=>mark(q[0],q[1],q[2],.018,0x8ad0ff,Pij));
 const Pair=P('Airway anatomy','Airway anatomy',1);
 tube([[0,1.20,.10],[0,1.00,.08],[0,.86,.06]],.030,0x9ad0e8,Pair,.6);
 const Plp2=P('Lumbar puncture surface anatomy','Lumbar puncture surface anatomy',1);
 tube([[-.16,-.02,.18],[.16,-.02,.18]],.008,0xffffff,Plp2,.9);
 mark(0,-.02,.18,.018,0xff6a6a,Plp2);
 const Pva=P('Vascular access anatomy','Vascular access anatomy',1);
 [[-.30,.30,.18],[.34,.26,.16]].forEach((q,i)=>mark(q[0],q[1],q[2],.018,0x4a76c8,Pva));
 const Pca=P('Compartment anatomy','Compartment anatomy',1);
 ad(new T.CylinderGeometry(.10,.10,.36,14,1,true),0xd87078,-.40,-.30,.10,{op:.35},Pca);
 ad(new T.BoxGeometry(.01,.36,.20),0xf2f2f2,-.40,-.30,.10,{op:.7},Pca);
 const Pts=P('Tendon sheath anatomy','Tendon sheath anatomy',1);
 tube([[-.58,.04,.10],[-.60,-.12,.10]],.020,0xffe0f0,Pts,.4);
 tube([[-.58,.04,.10],[-.60,-.12,.10]],.008,0xf0e8d8,Pts,.95);
 const Pes=P('Common entrapment sites','Common entrapment sites',1);
 [[-.54,.34,.08],[-.56,.14,.10],[-.22,-.42,.12]].forEach((q,i)=>mark(q[0],q[1],q[2],.016,0xff9a6a,Pes));
 const Pcv=P('Congenital anatomical variants','Congenital anatomical variants',1);
 ad(new T.TorusGeometry(.055,.010,6,16,Math.PI*1.5),0xc0a0e8,.30,.10,.18,{op:.9,r:[0,0,.6]},Pcv);
 const Pbr=P('Anatomical basis of referred pain','Anatomical basis of referred pain',1);
 tube([[-.04,.16,.26],[.02,.28,.28],[.08,.40,.26]],.006,0xff9a9a,Pbr,.9);
 const Phb=P('Anatomical basis of hernia','Anatomical basis of hernia',1);
 ad(new T.TorusGeometry(.05,.010,6,16,Math.PI),0xffb070,-.18,-.16,.20,{op:.9,r:[0,0,.4]},Phb);
 const Pfr=P('Anatomical basis of common fractures','Anatomical basis of common fractures',1);
 tube([[-.52,.30,.14],[-.46,.34,.14]],.010,0xffffff,Pfr,.9);
 tube([[-.24,-.44,.12],[-.20,-.40,.12]],.010,0xffffff,Pfr,.9);
 lb([['Joint range',[-.56,.62,.10]],['Rotator cuff',[-.30,.74,.08]],['Carpal tunnel',[-.66,.10,.10]],
  ['Cubital tunnel',[-.66,.42,.08]],['Femoral triangle',[-.06,-.30,.14]],['Inguinal canal',[-.34,-.10,.16]]]);
 return {t:'Clinical and applied anatomy',s:'Figure with the clinical diagrams: joint range, tunnels and triangles, hernia regions, portal-systemic links, plexus lesion patterns, referred pain, fascial spread, lymphatic territories, surgical planes, injection and access points, compartments, sheaths and entrapment sites | schematic, not to scale',
  rd:6.4,rm:8.6,cam:[-1.25,.18],tg:[0,.10,0]}}];
})();
