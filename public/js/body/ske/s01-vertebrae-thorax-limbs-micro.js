/* Human Atlas - BODY: skeletal system (schematic 3D, educational, not to scale; validation pending).
   bdSke1 vertebrae by region (atlas, axis, typical cervical, thoracic, lumbar), bdSke2 thoracic cage
   (manubrium, sternal body, xiphoid, typical rib, first rib, floating rib), bdSke3 limb bones and bone
   classes (carpals, metacarpals, hand phalanges, hip bones, acetabulum, tarsals, metatarsals, foot phalanges),
   bdSke4 bone microstructure (cancellous bone, osteon, Haversian canal, lacuna, canaliculi, marrow, growth plate). */
(function(){
if(!window.BodyReg)return;
const D='Skeletal system';
window.BodyReg.add([
 ['Atlas','bdSke1'],['Axis','bdSke1'],['Cervical vertebra C1','bdSke1'],['Cervical vertebra C2','bdSke1'],
 ['Typical cervical vertebra','bdSke1'],['Thoracic vertebra','bdSke1'],['Lumbar vertebra','bdSke1'],
 ['Manubrium','bdSke2'],['Body of sternum','bdSke2'],['Xiphoid process','bdSke2'],['Typical rib','bdSke2'],
 ['First rib','bdSke2'],['Floating rib','bdSke2'],
 ['Carpal bones','bdSke3'],['Metacarpals','bdSke3'],['Phalanges of hand','bdSke3'],['Ilium','bdSke3'],['Ischium','bdSke3'],
 ['Pubis','bdSke3'],['Acetabulum','bdSke3'],['Tarsal bones','bdSke3'],['Metatarsals','bdSke3'],['Phalanges of foot','bdSke3'],
 ['Cancellous bone','bdSke4'],['Osteon','bdSke4'],['Haversian canal','bdSke4'],['Osteocyte lacuna','bdSke4'],
 ['Canaliculi','bdSke4'],['Bone marrow','bdSke4'],['Epiphyseal plate','bdSke4']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const BONE=0xe9e2cf,BONE2=0xdcd3bc,CART=0x9ad0f0;
EYX.N.bdSke1=['Vertebrae by region',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const vert=(x,y,z,w,h,d,col,Q,rot,spinous)=>{ad(new T.CylinderGeometry(w,w,h,16),col,x,y,z,{op:.95,r:rot},Q);
  ad(new T.TorusGeometry(w*1.15,.035,8,20),col,x,y+h*.5,z,{op:.9,r:[-Math.PI/2,0,0]},Q);
  if(spinous)ad(new T.BoxGeometry(.06,.05,.30),col,x,y,z-d*.9,{op:.95,r:[.3,0,0]},Q)};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pa=P('Atlas (C1)','Atlas',1);
 ad(new T.TorusGeometry(.20,.05,10,22),BONE,-.62,.86,0,{op:.95,r:[-Math.PI/2,0,0]},Pa);
 ad(new T.BoxGeometry(.10,.06,.09),BONE,-.50,.86,0,{op:.95},Pa);
 ad(new T.BoxGeometry(.10,.06,.09),BONE,-.74,.86,0,{op:.95},Pa);
 const Pc1=P('Cervical vertebra C1','Cervical vertebra C1',0);
 ad(new T.TorusGeometry(.22,.03,8,20),BONE2,-.62,.86,-.02,{op:.5,r:[-Math.PI/2,0,0]},Pc1);
 const Px=P('Axis (C2)','Axis',1);
 ad(new T.TorusGeometry(.19,.05,10,22),BONE,-.20,.70,0,{op:.95,r:[-Math.PI/2,0,0]},Px);
 ad(new T.ConeGeometry(.05,.22,12),BONE,-.20,.90,0,{op:.95},Px);
 const Pc2=P('Cervical vertebra C2','Cervical vertebra C2',0);
 vert(-.20,.62,0,.10,.10,.09,BONE2,Pc2,null,true);
 const Pcv=P('Typical cervical vertebra','Typical cervical vertebra',1);
 vert(.26,.74,0,.11,.12,.10,BONE,Pcv,null,true);
 ad(new T.TorusGeometry(.045,.016,6,14),BONE,.18,.74,.02,{op:.9,r:[Math.PI/2,0,0]},Pcv);
 ad(new T.TorusGeometry(.045,.016,6,14),BONE,.34,.74,.02,{op:.9,r:[Math.PI/2,0,0]},Pcv);
 const Pth=P('Thoracic vertebra','Thoracic vertebra',1);
 vert(.76,.74,0,.13,.14,.11,BONE,Pth,null,true);
 ad(new T.TorusGeometry(.048,.018,6,14),BONE,.63,.76,.04,{op:.9,r:[0,0,.4]},Pth);
 ad(new T.TorusGeometry(.048,.018,6,14),BONE,.89,.76,.04,{op:.9,r:[0,0,-.4]},Pth);
 const Plu=P('Lumbar vertebra','Lumbar vertebra',1);
 vert(1.24,.72,0,.17,.16,.13,BONE,Plu,null,true);
 ad(new T.BoxGeometry(.10,.06,.10),BONE,1.12,.72,.06,{op:.9,r:[0,0,.3]},Plu);
 ad(new T.BoxGeometry(.10,.06,.10),BONE,1.36,.72,.06,{op:.9,r:[0,0,-.3]},Plu);
 /* spinal canal as a translucent column through the series */
 tube([[-.62,.86,0],[-.20,.62,0],[.26,.74,0],[.76,.74,0],[1.24,.72,0]],.075,0x9ab8e0,part('Spinal canal (context)','Column formed by the vertebral foramina, shown faintly to explain the ring shape. Educational schematic.',0),.18);
 lb([['Atlas (C1)',[-.62,1.06,0]],['Axis (C2) + dens',[-.34,.96,0]],['Typical cervical',[.26,.98,0]],
  ['Thoracic',[.76,.98,0]],['Lumbar',[1.24,.98,0]],['Spinous process',[1.24,.60,-.22]]]);
 return {t:'Vertebrae by region',s:'Left to right: atlas ring, axis with the dens, then typical cervical, thoracic and lumbar vertebrae | body and arch in cream, transverse foramina in the cervical pair | schematic, not to scale',
  rd:5.4,rm:7.2,cam:[-1.25,.22],tg:[.30,.80,0]}}];
EYX.N.bdSke2=['Thoracic cage: sternum and ribs',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pman=P('Manubrium','Manubrium',1);
 ad(new T.BoxGeometry(.44,.26,.10),BONE,0,.86,0,{op:.95,r:[.1,0,0]},Pman);
 const Pbody=P('Body of sternum','Body of sternum',1);
 ad(new T.BoxGeometry(.34,.86,.09),BONE,0,.28,0,{op:.95},Pbody);
 const Pxip=P('Xiphoid process','Xiphoid process',1);
 ad(new T.ConeGeometry(.10,.20,10),BONE,0,-.28,0,{op:.95,r:[Math.PI,0,0]},Pxip);
 const Prib=P('Typical rib','Typical rib',1);
 [[-.20,.62],[-.30,.30],[-.40,.00]].forEach((q,i)=>{
  tube([[.16,q[1],.02],[.40,q[1]+.10,-.20],[.62,q[1]-.06,-.34],[.50,q[1]-.26,-.06]],.035,BONE2,Prib,.95)});
 const Pfirst=P('First rib','First rib',1);
 tube([[.18,.80,.0],[.42,.90,-.24],[.56,.74,-.40],[.40,.66,-.22]],.032,BONE2,Pfirst,.95);
 const Pfloat=P('Floating rib','Floating rib',1);
 tube([[.16,-.10,.02],[.42,-.06,-.22],[.58,-.20,-.30]],.028,BONE2,Pfloat,.95);
 ad(new T.CylinderGeometry(.012,.012,.10,8),CART,.40,-.12,-.10,{op:.9,r:[0,0,.5]},Pfloat);
 lb([['Manubrium',[-.30,1.02,0]],['Body of sternum',[-.28,.30,0]],['Xiphoid',[-.26,-.40,0]],
  ['Typical rib',[.72,.30,-.30]],['First rib',[.66,.98,-.40]],['Floating rib',[.66,-.32,-.30]]]);
 return {t:'Thoracic cage: sternum and ribs',s:'Front view of the sternum with the right ribs | cream = bone, pale blue = costal cartilage | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.20],tg:[.20,.30,0]}}];
EYX.N.bdSke3=['Limb bones and bone classes',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const short=(x,y,z,s,col,Q,rot)=>ad(new T.BoxGeometry(s*1.3,s,s*1.1),col,x,y,z,{op:.95,r:rot},Q);
 /* hand */
 const Pcar=P('Carpal bones','Carpal bones',1);
 [[-.90,.30,.0],[-.78,.24,.02],[-.66,.30,-.02],[-.90,.16,.02],[-.78,.10,.0],[-.66,.16,.02],[-.84,.00,-.02],[-.72,-.06,.0]].forEach((q,i)=>{
  short(q[0],q[1],q[2],.075,i%2?BONE:BONE2,Pcar,[0,0,i*.3])});
 const Pmet=P('Metacarpals','Metacarpals',1);
 [-.90,-.80,-.70,-.60].forEach((x,i)=>{
  ad(new T.CylinderGeometry(.020,.024,.34,10),BONE,x,-.30,.0,{op:.95,r:[0,0,.04*i-.06]},Pmet)});
 const Pph=P('Phalanges of hand','Phalanges of hand',1);
 [-.90,-.80,-.70,-.60].forEach((x,i)=>{
  ad(new T.CylinderGeometry(.014,.016,.10,8),BONE2,x,-.52,.0,{op:.95},Pph);
  ad(new T.CylinderGeometry(.011,.013,.08,8),BONE2,x-.01,-.62,.0,{op:.95,r:[0,0,.10]},Pph)});
 /* hip bone */
 const Pil=P('Ilium','Ilium',1);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.55),BONE,.30,.62,-.20,{s:[.30,.26,.22],op:.95,r:[.2,.4,0]},Pil);
 const Pisch=P('Ischium','Ischium',1);
 ad(new T.TorusGeometry(.16,.045,10,18,Math.PI*1.2),BONE2,.30,.16,-.20,{op:.95,r:[0,.3,.4]},Pisch);
 const Ppub=P('Pubis','Pubis',1);
 ad(new T.TorusGeometry(.13,.035,10,16,Math.PI*1.1),BONE,.22,.10,-.02,{op:.95,r:[0,-.3,1.2]},Ppub);
 const Pace=P('Acetabulum','Acetabulum',1);
 ad(new T.SphereGeometry(1,16,12,0,Math.PI*2,0,Math.PI*.6),0xd0c8b0,.34,.28,-.14,{s:[.11,.10,.11],op:.85,r:[.4,0,.3]},Pace);
 ad(new T.TorusGeometry(.105,.018,8,20),0xd8d0b8,.34,.28,-.14,{op:.9,r:[1.0,0,.3]},Pace);
 /* foot */
 const Ptar=P('Tarsal bones','Tarsal bones',1);
 [[.70,-.34,.0],[.80,-.28,.02],[.90,-.34,-.02],[.98,-.26,.0],[.78,-.42,.02],[.88,-.44,.0],[.96,-.40,-.02]].forEach((q,i)=>{
  short(q[0],q[1],q[2],.070,i%2?BONE:BONE2,Ptar,[0,0,i*.25])});
 const Pmt=P('Metatarsals','Metatarsals',1);
 [.68,.78,.88,.98,1.06].forEach((x,i)=>{
  ad(new T.CylinderGeometry(.018,.022,.28,10),BONE,x-.30,-.32,.02,{op:.95,r:[0,0,1.45]},Pmt)});
 const Ppf=P('Phalanges of foot','Phalanges of foot',1);
 [.68,.78,.88,.98,1.06].forEach((x,i)=>{
  ad(new T.CylinderGeometry(.012,.014,.09,8),BONE2,x-.46,-.30,.02,{op:.95,r:[0,0,1.45]},Ppf)});
 lb([['Carpal bones',[-1.02,.34,0]],['Metacarpals',[-1.02,-.30,0]],['Phalanges of hand',[-1.02,-.60,0]],
  ['Ilium',[.30,.94,-.20]],['Ischium',[.14,.10,-.26]],['Pubis',[.10,.02,.06]]]);
 return {t:'Limb bones and bone classes',s:'Hand (short carpal bones, long metacarpals and phalanges), hip bone (ilium, ischium, pubis, acetabulum) and foot | schematic, not to scale',
  rd:6.0,rm:8.0,cam:[-1.25,.20],tg:[.10,.10,0]}}];
EYX.N.bdSke4=['Bone microstructure',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pcan=P('Cancellous bone','Cancellous bone',1);
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){
  ad(new T.BoxGeometry(.20,.020,.020),0xe8e0cc,-.70+i*.24,-.30+k*.14,0,{op:.9,r:[0,0,(i+k)%2?.4:-.4]},Pcan)}
 const Post=P('Osteon','Osteon',1);
 [.10,.075,.050].forEach((r,i)=>{
  ad(new T.CylinderGeometry(r,r,.52,20,1,true),0xf0e8d4,-.10,.10,0,{op:.55},Post)});
 const Phav=P('Haversian canal','Haversian canal',1);
 ad(new T.CylinderGeometry(.022,.022,.56,12),0xe85058,-.10,.10,0,{op:.9},Phav);
 const Plac=P('Osteocyte lacuna','Osteocyte lacuna',1);
 [[-.10,.28,.075],[-.10,.10,.062],[-.10,-.06,.075],[-.02,.20,.052]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0x9ad8f0,q[0],q[1],q[2],{s:[.018,.012,.014],op:.95},Plac)});
 const Pcli=P('Canaliculi','Canaliculi',1);
 [[-.10,.28,.075],[-.10,.10,.062]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.04,q[1]+.06,q[2]-.02],[q[0]+.02,q[1]+.12,q[2]-.03]],.004,0x7ac0e8,Pcli,.9)});
 const Pmar=P('Bone marrow','Bone marrow',1);
 ad(new T.CylinderGeometry(.14,.14,.50,18),0xf0c0c8,.60,.10,0,{op:.35},Pmar);
 const Peph=P('Epiphyseal plate','Epiphyseal plate',1);
 ad(new T.CylinderGeometry(.16,.16,.045,20),0x9ae0c0,.60,.42,0,{op:.85},Peph);
 ad(new T.CylinderGeometry(.17,.17,.40,20,1,true),0xe8e0cc,.60,.62,0,{op:.45},Peph);
 lb([['Cancellous bone',[-.90,-.06,0]],['Osteon lamellae',[.10,.42,0]],['Haversian canal',[-.10,.44,0]],
  ['Osteocyte lacuna',[.14,.30,.06]],['Canaliculi',[.14,.18,.06]],['Bone marrow',[.78,.10,0]]]);
 return {t:'Bone microstructure',s:'Cancellous trabeculae, one osteon with concentric lamellae around the Haversian canal, osteocyte lacunae and canaliculi, marrow cavity and growth plate | schematic, not to scale',
  rd:3.6,rm:5.2,cam:[-1.25,.20],tg:[0,.10,0]}}];
})();
