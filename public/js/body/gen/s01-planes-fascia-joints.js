/* Human Atlas - BODY: general anatomy, fascia, planes and joint types (schematic 3D, educational, not to scale; validation pending).
   Scene bdGen1: anatomical position with the three planes and axes, fascia layers, compartments, bursa, sheath,
   retinaculum, septum, receptors, lymph node, anastomosis, venous plexus, dermatome and myotome.
   Scene bdJnt1: a grid of the joint classes with meniscus, synovial membrane, fluid, capsule, cavity and enthesis.
   Registers BodyReg rows for each structure it builds. */
(function(){
if(!window.BodyReg)return;
const DOM='General anatomy & joints';
const GEN=[['Anatomical position, planes and axes','bdGen1'],['Fascia and fascial compartments','bdGen1'],['Superficial fascia','bdGen1'],
['Deep fascia','bdGen1'],['Aponeurosis','bdGen1'],['Bursa','bdGen1'],['Synovial sheath','bdGen1'],['Retinaculum','bdGen1'],
['Intermuscular septum','bdGen1'],['Muscle compartment','bdGen1'],['Proprioceptive receptor','bdGen1'],['Pain receptor','bdGen1'],
['Lymph node','bdGen1'],['Arterial anastomosis','bdGen1'],['Venous plexus','bdGen1'],['Dermatome','bdGen1'],['Myotome','bdGen1']];
const JNT=[['Suture joint','bdJnt1'],['Gomphosis','bdJnt1'],['Cartilaginous joint','bdJnt1'],['Synchondrosis','bdJnt1'],
['Symphysis','bdJnt1'],['Synovial plane joint','bdJnt1'],['Plane joint','bdJnt1'],['Hinge joint','bdJnt1'],['Pivot joint','bdJnt1'],
['Condyloid joint','bdJnt1'],['Ball-and-socket joint','bdJnt1'],['Compound joint','bdJnt1'],['Complex joint','bdJnt1'],
['Meniscus','bdJnt1'],['Synovial membrane','bdJnt1'],['Synovial fluid','bdJnt1'],['Synovial joint capsule','bdJnt1'],
['Synovial joint cavity','bdJnt1'],['Enthesis','bdJnt1']];
window.BodyReg.add(GEN.map(r=>({name:r[0],domain:DOM,node:r[1],status:'m'})).concat(JNT.map(r=>({name:r[0],domain:DOM,node:r[1],status:'m'}))));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdGen1=['Body planes, fascia and fascial compartments',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 /* body outline */
 const body=part('Body outline (context)','Standing figure drawn faintly so the planes, fascia and dermatomes can be placed. Educational schematic.',0);
 ad(new T.CylinderGeometry(.42,.34,2.40,20),0xe8d0c8,0,0,0,{op:.14},body);
 ad(new T.SphereGeometry(1,18,14),0xe8d0c8,0,1.42,0,{s:[.24,.28,.22],op:.16},body);
 /* planes and axes */
 const Pp=P('Three body planes','Anatomical position, planes and axes',1);
 ad(new T.BoxGeometry(1.60,2.90,.02),0x6aa8e8,0,0,0,{op:.18},Pp);
 ad(new T.BoxGeometry(.02,2.90,1.20),0xf2c85a,0,0,0,{op:.18},Pp);
 ad(new T.BoxGeometry(1.60,.02,1.20),0x7ae0a0,0,.55,0,{op:.18},Pp);
 const Pax=P('Body axes','Anatomical position, planes and axes',0);
 tube([[0,-1.45,0],[0,1.60,0]],.010,0xffffff,Pax,.9);
 ad(new T.ConeGeometry(.024,.07,8),0xffffff,0,1.66,0,{op:.95},Pax);
 tube([[-.85,.55,0],[.85,.55,0]],.008,0xffffff,Pax,.8);
 tube([[0,.55,-.70],[0,.55,.70]],.008,0xffffff,Pax,.8);
 /* fascia layers and compartments */
 const Psf=P('Superficial fascia','Superficial fascia',1);
 ad(new T.CylinderGeometry(.46,.46,1.30,22,1,true),0xf6e0c8,.62,-.55,.02,{op:.22},Psf);
 const Pdf=P('Deep fascia','Deep fascia',1);
 ad(new T.CylinderGeometry(.40,.40,1.30,22,1,true),0xd8c0a0,.62,-.55,.02,{op:.3},Pdf);
 const Pfas=P('Fascia and fascial compartments','Fascia and fascial compartments',1);
 ad(new T.CylinderGeometry(.52,.52,1.34,22,1,true),0xf0d8b8,.62,-.55,.02,{op:.12},Pfas);
 const Pcomp=P('Muscle compartment','Muscle compartment',1);
 ad(new T.CylinderGeometry(.16,.16,1.10,14,1,true),0xd87078,.56,-.55,.06,{op:.6},Pcomp);
 ad(new T.CylinderGeometry(.14,.14,1.10,14,1,true),0xc85a64,.72,-.55,-.08,{op:.6},Pcomp);
 const Psep=P('Intermuscular septum','Intermuscular septum',1);
 ad(new T.BoxGeometry(.02,1.16,.34),0xf2f2f2,.64,-.55,.0,{op:.8},Psep);
 const Papo=P('Aponeurosis','Aponeurosis',1);
 ad(new T.BoxGeometry(.30,.34,.02),0xf0e8d8,.98,-.05,.10,{op:.85,r:[0,0,.4]},Papo);
 const Pret=P('Retinaculum','Retinaculum',1);
 ad(new T.BoxGeometry(.34,.06,.10),0xe8d8c0,.98,-.28,.10,{op:.9},Pret);
 const Pshe=P('Synovial sheath','Synovial sheath',1);
 tube([[1.00,-.30,.02],[1.00,-.60,.02],[1.00,-.90,.02]],.026,0xffe0f0,Pshe,.5);
 tube([[1.00,-.30,.02],[1.00,-.60,.02],[1.00,-.90,.02]],.012,0xf0e8d8,Pshe,.95);
 const Pbur=P('Bursa','Bursa',1);
 ad(new T.SphereGeometry(1,14,10),0xffe8b0,1.02,-.42,.18,{s:[.055,.040,.045],op:.85},Pbur);
 /* receptors, node, vessels */
 const Ppro=P('Proprioceptive receptor','Proprioceptive receptor',1);
 ad(new T.SphereGeometry(1,12,8),0x9ae0c0,1.02,.10,.16,{s:[.035,.028,.028],op:.95},Ppro);
 tube([[1.02,.10,.16],[1.02,.22,.16]],.006,0x9ae0c0,Ppro,.9);
 const Ppain=P('Pain receptor','Pain receptor',1);
 tube([[.96,.02,.20],[1.00,.10,.22],[1.04,.18,.20]],.006,0xffb0b0,Ppain,.95);
 ad(new T.SphereGeometry(1,10,8),0xffb0b0,1.04,.18,.20,{s:[.020,.020,.020],op:.95},Ppain);
 const Pnode=P('Lymph node','Lymph node',1);
 ad(new T.SphereGeometry(1,16,12),0xd8b860,-.72,-.10,.30,{s:[.085,.060,.055],op:.95},Pnode);
 tube([[-.80,.10,.30],[-.76,0,.30]],.008,0xd8b860,Pnode,.9);
 const Pana=P('Arterial anastomosis','Arterial anastomosis',1);
 tube([[-.70,-.60,.24],[-.62,-.48,.26],[-.54,-.60,.24]],.014,0xe85058,Pana,.95);
 tube([[-.70,-.60,.24],[-.62,-.72,.22],[-.54,-.60,.24]],.014,0xe85058,Pana,.95);
 const Pvpx=P('Venous plexus','Venous plexus',1);
 [[-.68,-.90,.20],[-.58,-.96,.26],[-.48,-.90,.20]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.06,q[2]+.04],[q[0]+.10,q[1],q[2]]],.012,0x4a76c8,Pvpx,.9)});
 /* dermatome and myotome bands */
 const Pderm=P('Dermatome','Dermatome',1);
 [1.05,.85,.65,.45].forEach((y,i)=>{
  ad(new T.TorusGeometry(.44,.014,6,26),0xf2c85a,0,y,0,{op:.85,r:[Math.PI/2,0,0]},Pderm)});
 const Pmyo=P('Myotome','Myotome',0);
 [.95,.75,.55,.35].forEach((y,i)=>{
  ad(new T.TorusGeometry(.30,.012,6,22),0x9ae0c0,0,y,0,{op:.85,r:[Math.PI/2,0,0]},Pmyo)});
 lb([['Three planes',[0,1.70,0]],['Superficial fascia',[.98,.10,.10]],['Deep fascia',[.98,-.10,.10]],
  ['Muscle compartment',[.98,-.75,.10]],['Intermuscular septum',[.98,-.45,.10]],['Aponeurosis',[1.14,.10,.10]]]);
 return {t:'Body planes, fascia and fascial compartments',s:'Figure with the three planes and axes, fascia layers (nested shells), compartments, bursa, sheath, retinaculum, receptors, lymph node, vessel networks and segmental bands | schematic, not to scale',
  rd:6.2,rm:8.2,cam:[-1.25,.20],tg:[0,0,0]}}];
EYX.N.bdJnt1=['Joint classes: suture to ball-and-socket',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const bone=(w,h,d,col,x,y,z,Q,rot,op)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op||.92,r:rot},Q);
 const ball=(x,y,z,s,col,Q,op)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[s,s,s],op:op},Q);
 /* joint grid: 4 columns x 4 rows, each cell a small joint model */
 const cell=(i)=>[-1.44+(i%4)*.96,1.02-Math.floor(i/4)*.72,0];
 const g0=cell(0),P0=P('Suture joint','Suture joint',1);
 bone(.40,.30,.24,0xe9e2cf,g0[0]-.20,g0[1],g0[2],P0);bone(.40,.30,.24,0xe9e2cf,g0[0]+.20,g0[1],g0[2],P0);
 tube([[g0[0]-.02,g0[1]+.14,g0[2]],[g0[0],g0[1]+.18,g0[2]+.02],[g0[0]+.02,g0[1]+.14,g0[2]]],.010,0xf0e8d8,P0,.9);
 const g1=cell(1),P1=P('Gomphosis','Gomphosis',1);
 bone(.34,.26,.24,0xe9e2cf,g1[0],g1[1]-.10,g1[2],P1);
 ad(new T.ConeGeometry(.055,.30,10),0xfff8e8,g1[0],g1[1]+.16,g1[2],{op:.95,r:[Math.PI,0,0]},P1);
 tube([[g1[0]-.05,g1[1]+.02,g1[2]],[g1[0]+.05,g1[1]+.02,g1[2]]],.008,0xffe0c0,P1,.9);
 const g2=cell(2),P2=P('Cartilaginous joint','Cartilaginous joint',1);
 bone(.36,.22,.24,0xe9e2cf,g2[0],g2[1]+.16,g2[2],P2);bone(.36,.22,.24,0xe9e2cf,g2[0],g2[1]-.16,g2[2],P2);
 ad(new T.BoxGeometry(.34,.08,.22),0x9ad0f0,g2[0],g2[1],g2[2],{op:.85},P2);
 const g3=cell(3),P3=P('Synchondrosis','Synchondrosis',1);
 bone(.30,.20,.22,0xe9e2cf,g3[0],g3[1]+.14,g3[2],P3);bone(.30,.20,.22,0xe9e2cf,g3[0],g3[1]-.14,g3[2],P3);
 ad(new T.CylinderGeometry(.11,.11,.05,16),0x7ac0e8,g3[0],g3[1],g3[2],{op:.9},P3);
 const g4=cell(4),P4=P('Symphysis','Symphysis',1);
 bone(.32,.20,.22,0xe9e2cf,g4[0],g4[1]+.14,g4[2],P4);bone(.32,.20,.22,0xe9e2cf,g4[0],g4[1]-.14,g4[2],P4);
 ad(new T.CylinderGeometry(.13,.13,.06,16),0x56c26a,g4[0],g4[1],g4[2],{op:.85},P4);
 ad(new T.TorusGeometry(.075,.010,6,18),0xffffff,g4[0],g4[1],g4[2],{op:.9,r:[Math.PI/2,0,0]},P4);
 const g5=cell(5),P5=P('Synovial plane joint','Synovial plane joint',1);
 bone(.36,.18,.24,0xe9e2cf,g5[0],g5[1]+.12,g5[2],P5);bone(.36,.18,.24,0xe9e2cf,g5[0],g5[1]-.12,g5[2],P5);
 ad(new T.BoxGeometry(.30,.02,.20),0xffe0f0,g5[0],g5[1],g5[2],{op:.6},P5);
 const g6=cell(6),P6=P('Plane joint (facet)','Plane joint',0);
 bone(.26,.16,.20,0xe9e2cf,g6[0]-.10,g6[1],g6[2],P6,[0,0,.3]);bone(.26,.16,.20,0xe9e2cf,g6[0]+.12,g6[1]+.02,g6[2],P6,[0,0,-.3]);
 ad(new T.BoxGeometry(.10,.02,.16),0xffd8f0,g6[0],g6[1],g6[2],{op:.7,r:[0,0,-.3]},P6);
 const g7=cell(7),P7=P('Hinge joint','Hinge joint',1);
 ad(new T.CylinderGeometry(.06,.06,.34,16),0xe9e2cf,g7[0]-.16,g7[1],g7[2],{op:.95,r:[Math.PI/2,0,0]},P7);
 ad(new T.TorusGeometry(.09,.030,8,20,Math.PI*1.4),0xe9e2cf,g7[0]+.06,g7[1],g7[2],{op:.95,r:[0,Math.PI/2,0]},P7);
 ad(new T.CylinderGeometry(.030,.030,.30,12),0xffe0f0,g7[0]-.02,g7[1],g7[2],{op:.6,r:[Math.PI/2,0,0]},P7);
 const g8=cell(8),P8=P('Pivot joint','Pivot joint',1);
 ad(new T.CylinderGeometry(.045,.045,.44,14),0xe9e2cf,g8[0],g8[1],g8[2],{op:.95},P8);
 ad(new T.TorusGeometry(.085,.024,8,20),0xe9e2cf,g8[0],g8[1]+.10,g8[2],{op:.95,r:[Math.PI/2,0,0]},P8);
 const g9=cell(9),P9=P('Condyloid joint','Condyloid joint',1);
 ad(new T.SphereGeometry(1,18,12),0xe9e2cf,g9[0],g9[1]+.12,g9[2],{s:[.13,.075,.10],op:.95},P9);
 ad(new T.SphereGeometry(1,18,12),0xe9e2cf,g9[0],g9[1]-.12,g9[2],{s:[.14,.070,.11],op:.95},P9);
 ad(new T.SphereGeometry(1,14,10),0xffe0f0,g9[0],g9[1],g9[2],{s:[.11,.030,.09],op:.55},P9);
 const g10=cell(10),P10=P('Ball-and-socket joint','Ball-and-socket joint',1);
 ball(g10[0],g10[1]+.08,g10[2],.115,0xe9e2cf,P10,.95);
 ad(new T.SphereGeometry(1,18,12,0,Math.PI*2,Math.PI*.5,Math.PI*.5),0xe9e2cf,g10[0],g10[1]-.14,g10[2],{s:[.17,.15,.17],op:.75},P10);
 ad(new T.CylinderGeometry(.05,.05,.20,12),0xe9e2cf,g10[0],g10[1]-.30,g10[2],{op:.95},P10);
 const g11=cell(11),P11=P('Compound joint','Compound joint',1);
 bone(.34,.14,.20,0xe9e2cf,g11[0]-.10,g11[1]+.10,g11[2],P11);bone(.34,.14,.20,0xe9e2cf,g11[0]+.10,g11[1]+.10,g11[2],P11);
 bone(.30,.14,.20,0xe9e2cf,g11[0],g11[1]-.12,g11[2],P11);
 ad(new T.BoxGeometry(.24,.02,.18),0xffe0f0,g11[0],g11[1]-.02,g11[2],{op:.55},P11);
 const g12=cell(12),P12=P('Complex joint','Complex joint',1);
 bone(.34,.16,.22,0xe9e2cf,g12[0],g12[1]+.14,g12[2],P12);bone(.34,.16,.22,0xe9e2cf,g12[0],g12[1]-.14,g12[2],P12);
 ad(new T.CylinderGeometry(.11,.11,.03,16),0xffd8b0,g12[0],g12[1]+.02,g12[2],{op:.9,r:[.2,0,0]},P12);
 ad(new T.CylinderGeometry(.11,.11,.03,16),0xffd8b0,g12[0],g12[1]-.02,g12[2],{op:.9,r:[-.2,0,0]},P12);
 /* one large knee-like joint showing meniscus, membrane, fluid, capsule, cavity, enthesis */
 const K=[1.42,-.72,0];
 const Pcap=P('Synovial joint capsule','Synovial joint capsule',1);
 ad(new T.SphereGeometry(1,20,14),0xe0d0f0,K[0],K[1],K[2],{s:[.26,.24,.22],op:.20},Pcap);
 const Pcav=P('Synovial joint cavity','Synovial joint cavity',0);
 ad(new T.SphereGeometry(1,18,12),0xfff0f8,K[0],K[1],K[2],{s:[.21,.19,.18],op:.18},Pcav);
 const Pmen=P('Meniscus','Meniscus',1);
 ad(new T.CylinderGeometry(.15,.15,.035,20),0xf0d090,K[0],K[1]+.02,K[2],{op:.9,r:[0,0,0]},Pmen);
 ad(new T.TorusGeometry(.15,.020,8,22),0xe8c078,K[0],K[1]+.02,K[2],{op:.95,r:[Math.PI/2,0,0]},Pmen);
 const Pmem=P('Synovial membrane','Synovial membrane',1);
 ad(new T.SphereGeometry(1,18,12),0xf6b0d0,K[0],K[1],K[2],{s:[.235,.215,.20],op:.30},Pmem);
 const Pfl=P('Synovial fluid','Synovial fluid',0);
 ad(new T.SphereGeometry(1,16,10),0x9ad8f0,K[0],K[1],K[2],{s:[.20,.18,.17],op:.22},Pfl);
 const Pen=P('Enthesis','Enthesis',1);
 tube([[K[0]+.16,K[1]-.10,K[2]],[K[0]+.30,K[1]-.16,K[2]],[K[0]+.42,K[1]-.22,K[2]]],.022,0xe8e0d0,Pen,.95);
 lb([['Suture',[-1.44,1.36,0]],['Gomphosis',[-.48,1.36,0]],['Cartilaginous',[.48,1.36,0]],['Synchondrosis',[1.44,1.36,0]],
  ['Symphysis',[-1.44,.64,0]],['Plane (synovial)',[-.48,.64,0]]]);
 return {t:'Joint classes: suture to ball-and-socket',s:'Grid of the joint types with one opened synovial joint (capsule, membrane, fluid, meniscus, enthesis) | bone = cream, cartilage = blue, synovium = pink | schematic, not to scale',
  rd:6.4,rm:8.4,cam:[-1.25,.22],tg:[0,.30,0]}}];
})();
