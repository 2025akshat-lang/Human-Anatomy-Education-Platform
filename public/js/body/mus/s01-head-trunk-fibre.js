/* Human Atlas - BODY: muscular system (schematic 3D, educational, not to scale; validation pending).
   bdMus1 head, neck and airway muscles: orbicularis oris, buccinator, medial pterygoid, scalenes, platysma,
   extraocular muscles, pharyngeal constrictors, laryngeal muscles.
   bdMus2 trunk and limb muscles with origin-belly-insertion paths: intercostals, pectoralis minor, thenar,
   hypothenar, lumbricals, interossei, multifidus, iliopsoas, piriformis, hip adductors, quadriceps, fibularis,
   intrinsic foot muscles.  bdMus3 micro: skeletal muscle fibre and motor unit. */
(function(){
if(!window.BodyReg)return;
const D='Muscular system';
window.BodyReg.add([
 ['Orbicularis oris','bdMus1'],['Buccinator','bdMus1'],['Medial pterygoid','bdMus1'],['Scalenes','bdMus1'],['Platysma','bdMus1'],
 ['Extraocular muscles','bdMus1'],['Pharyngeal constrictors','bdMus1'],['Laryngeal muscles','bdMus1'],
 ['Intercostal muscles','bdMus2'],['Pectoralis minor','bdMus2'],['Thenar muscles','bdMus2'],['Hypothenar muscles','bdMus2'],
 ['Lumbricals of hand','bdMus2'],['Interossei of hand','bdMus2'],['Multifidus','bdMus2'],['Iliopsoas','bdMus2'],
 ['Piriformis','bdMus2'],['Hip adductors','bdMus2'],['Quadriceps femoris','bdMus2'],['Fibularis muscles','bdMus2'],
 ['Intrinsic foot muscles','bdMus2'],
 ['Skeletal muscle fibre','bdMus3'],['Motor unit','bdMus3']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const MUS=0xc0504a,MUS2=0xd9706a,TEND=0xf0e8d8;
EYX.N.bdMus1=['Head, neck and airway muscles',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const belly=(x,y,z,sx,sy,sz,col,Q,rot,op)=>ad(new T.SphereGeometry(1,18,12),col,x,y,z,{s:[sx,sy,sz],op:op||.92,r:rot},Q);
 /* head outline */
 const head=part('Head and neck (context)','Faint outline of the skull and neck so the muscles can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,22,16),0xe8d0c8,0,.72,0,{s:[.34,.42,.36],op:.12},head);
 ad(new T.CylinderGeometry(.20,.24,.80,18,1,true),0xe8d0c8,0,-.10,0,{op:.10},head);
 const Por=P('Orbicularis oris','Orbicularis oris',1);
 ad(new T.TorusGeometry(.075,.022,8,26),MUS,0,.56,.32,{op:.95,r:[.1,0,0]},Por);
 const Pbu=P('Buccinator','Buccinator',1);
 belly(-.18,.60,.24,.11,.09,.05,MUS2,Pbu,[0,.5,.2]);
 belly(.18,.60,.24,.11,.09,.05,MUS2,Pbu,[0,-.5,-.2]);
 const Ppt=P('Medial pterygoid','Medial pterygoid',1);
 belly(-.14,.42,.16,.07,.11,.05,MUS,Ppt,[.2,.3,-.3]);
 const Psc=P('Scalenes','Scalenes',1);
 [[-.16,-.16,.02],[-.20,-.34,.04]].forEach((q,i)=>{
  tube([[q[0],.06,q[1]],[q[0]-.02,-.14,q[1]+.02],[q[0]-.04,-.34,q[1]+.04]],.030,MUS,Psc,.9)});
 const Ppl=P('Platysma','Platysma',1);
 ad(new T.SphereGeometry(1,18,12,0,Math.PI*2,0,Math.PI*.5),MUS2,-.02,.10,.16,{s:[.22,.26,.10],op:.5,r:[.3,0,0]},Ppl);
 const Peo=P('Extraocular muscles','Extraocular muscles',1);
 [[-.06,.80,.28],[.06,.80,.28],[-.06,.78,.30],[.06,.78,.30]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]*.6,.74,.20]],.012,i%2?MUS2:MUS,Peo,.95)});
 ad(new T.SphereGeometry(1,14,10),0xffffff,0,.78,.24,{s:[.035,.035,.030],op:.9},Peo);
 const Pph=P('Pharyngeal constrictors','Pharyngeal constrictors',1);
 [.06,-.14,-.34].forEach((y,i)=>{
  ad(new T.TorusGeometry(.115,.016,6,20,Math.PI*1.5),MUS,0,y,-.06,{op:.85,r:[Math.PI/2,0,.6]},Pph)});
 const Pla=P('Laryngeal muscles','Laryngeal muscles',1);
 ad(new T.TorusGeometry(.070,.014,6,18),MUS2,0,-.30,.10,{op:.9,r:[Math.PI/2,0,0]},Pla);
 ad(new T.TorusGeometry(.055,.012,6,16),MUS,0,-.36,.10,{op:.9,r:[Math.PI/2,0,0]},Pla);
 lb([['Orbicularis oris',[.18,.50,.34]],['Buccinator',[-.30,.66,.24]],['Medial pterygoid',[-.24,.34,.16]],
  ['Scalenes',[-.34,-.20,.06]],['Platysma',[.24,.10,.22]],['Extraocular muscles',[.16,.86,.28]]]);
 return {t:'Head, neck and airway muscles',s:'Left side of the face and neck | red = muscle bellies, pale cords = tendons, ring = orbicularis oris | schematic, not to scale',
  rd:3.4,rm:4.8,cam:[-1.25,.22],tg:[0,.30,0]}}];
EYX.N.bdMus2=['Trunk and limb muscles: origin to insertion',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const belly=(x,y,z,sx,sy,sz,col,Q,rot,op)=>ad(new T.SphereGeometry(1,18,12),col,x,y,z,{s:[sx,sy,sz],op:op||.9,r:rot},Q);
 const mus=(pts,col,Q,r)=>{tube(pts,r||.028,col,Q,.95);
  ad(new T.SphereGeometry(1,16,12),col,pts[Math.floor(pts.length/2)][0],pts[Math.floor(pts.length/2)][1],pts[Math.floor(pts.length/2)][2],
   {s:[.055,.075,.050],op:.92},Q)};
 /* trunk block */
 const trunk=part('Trunk and limbs (context)','Faint body outline used to place the muscles. Educational schematic.',0);
 ad(new T.CylinderGeometry(.34,.30,1.10,18,1,true),0xe8d0c8,0,.20,0,{op:.08},trunk);
 const Pic=P('Intercostal muscles','Intercostal muscles',1);
 [[-.30,.36],[-.30,.26],[-.30,.16]].forEach((q,i)=>{
  tube([[.16,q[1],.10],[.34,q[1]+.02,.06],[.50,q[1],.00]],.016,MUS,Pic,.9)});
 const Ppm=P('Pectoralis minor','Pectoralis minor',1);
 mus([[.06,.62,.16],[.16,.44,.20],[.26,.28,.18]],MUS2,Ppm);
 const Pth=P('Thenar muscles','Thenar muscles',1);
 belly(.60,-.42,.14,.055,.075,.045,MUS,Pth,[0,0,.3]);
 const Phy=P('Hypothenar muscles','Hypothenar muscles',1);
 belly(.44,-.42,.14,.045,.070,.040,MUS2,Phy,[0,0,-.3]);
 const Plu=P('Lumbricals of hand','Lumbricals of hand',1);
 [[.48,-.56,.14],[.54,-.56,.14],[.60,-.56,.14]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.02,q[1]-.10,q[2]],[q[0]+.04,q[1]-.18,q[2]]],.010,MUS,Plu,.9)});
 const Pin=P('Interossei of hand','Interossei of hand',1);
 [[.44,-.60,.10],[.52,-.60,.10],[.60,-.60,.10],[.68,-.60,.10]].forEach((q,i)=>{
  belly(q[0],q[1],q[2],.018,.035,.016,MUS2,Pin,[0,0,i%2?.3:-.3])});
 const Pmu=P('Multifidus','Multifidus',1);
 [[-.16,-.10],[.00,-.16],[.16,-.10]].forEach((q,i)=>{
  belly(q[0],.30+q[1],-.24,.045,.075,.045,MUS,Pmu,[0,0,.2*i])});
 const Pil=P('Iliopsoas','Iliopsoas',1);
 mus([[-.06,.10,-.06],[-.10,-.20,.00],[-.12,-.50,.04]],MUS2,Pil);
 const Ppi=P('Piriformis','Piriformis',1);
 mus([[-.10,-.30,-.10],[-.20,-.38,-.04],[-.30,-.46,.00]],MUS,Ppi);
 const Pha=P('Hip adductors','Hip adductors',1);
 [[-.06,.06],[-.12,-.02]].forEach((q,i)=>{
  mus([[-.02,-.44,q[1]],[-.10,-.66,q[1]-.02],[-.14,-.88,q[1]-.04]],i?MUS2:MUS,Pha,.024)});
 const Pqu=P('Quadriceps femoris','Quadriceps femoris',1);
 [[-.20,-.60,.06],[-.10,-.62,.10]].forEach((q,i)=>{
  mus([[q[0],-.62,q[1]],[q[0]+.02,-.94,q[1]+.02],[q[0]+.02,-1.24,q[1]],],MUS2,Pqu,.030)});
 ad(new T.SphereGeometry(1,14,10),0xffffff,-.04,-1.32,.08,{s:[.05,.03,.04],op:.9},Pqu);
 const Pfi=P('Fibularis muscles','Fibularis muscles',1);
 mus([[.18,-.70,-.04],[.22,-1.00,-.02],[.24,-1.24,.00]],MUS,Pfi,.024);
 const Pfo=P('Intrinsic foot muscles','Intrinsic foot muscles',1);
 [[.10,-1.34,.02],[.20,-1.36,.04],[.30,-1.34,.02]].forEach((q,i)=>{
  belly(q[0],q[1],q[2],.030,.022,.024,MUS2,Pfo,[0,0,.2*i])});
 lb([['Intercostal muscles',[.62,.40,.0]],['Pectoralis minor',[.34,.30,.22]],['Thenar',[.72,-.44,.16]],
  ['Hypothenar',[.32,-.46,.16]],['Lumbricals',[.62,-.72,.14]],['Interossei',[.56,-.68,.10]]]);
 return {t:'Trunk and limb muscles: origin to insertion',s:'Muscles drawn as origin, belly and insertion paths | red and pink = muscle families, pale = tendon | schematic, not to scale',
  rd:5.0,rm:6.8,cam:[-1.25,.20],tg:[.10,-.30,0]}}];
EYX.N.bdMus3=['Muscle fibre and motor unit',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pf=P('Skeletal muscle fibre','Skeletal muscle fibre',1);
 ad(new T.CylinderGeometry(.16,.16,1.70,20,1),0xd8606a,0,.20,0,{op:.35,r:[0,0,Math.PI/2]},Pf);
 [-.60,0,.60].forEach(x=>{
  ad(new T.CylinderGeometry(.10,.10,1.60,16,1),0xe8808a,x,.10,-.02,{op:.55,r:[0,0,Math.PI/2]},Pf)});
 [-.60,0,.60].forEach(x=>{
  ad(new T.CylinderGeometry(.055,.055,1.55,14,1),0xf0a8b0,x,-.02,.02,{op:.7,r:[0,0,Math.PI/2]},Pf)});
 const Pmu=P('Motor unit','Motor unit',1);
 ad(new T.SphereGeometry(1,16,12),0x9a6fd0,-.86,.20,0,{s:[.09,.07,.07],op:.95},Pmu);
 tube([[-.78,.20,0],[-.60,.24,.02],[-.40,.18,.02]],.012,0xffe08a,Pmu,.95);
 [[-.30,-.10,.04],[-.10,.50,-.04],[.20,-.12,.06],[.44,.48,-.02],[.60,-.08,.04]].forEach((q,i)=>{
  tube([[-.40,.18,.02],[q[0],q[1],q[2]]],.008,0xffe08a,Pmu,.9);
  ad(new T.SphereGeometry(1,10,8),0xffd24a,q[0],q[1],q[2],{s:[.022,.018,.018],op:.95},Pmu)});
 lb([['Muscle fibre (myofibril bundles)',[.10,.48,0]],['Motor neuron',[-.92,.34,0]],['Motor end plates',[.44,.62,-.02]]]);
 return {t:'Muscle fibre and motor unit',s:'One muscle fibre with its myofibril bundles, and a motor neuron with its end plates, enlarged about 400x | schematic, not to scale',
  rd:3.2,rm:4.6,cam:[-1.25,.18],tg:[0,.20,0]}}];
})();
