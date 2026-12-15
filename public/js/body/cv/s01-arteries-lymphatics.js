/* Human Atlas - BODY: vessels and lymphatics outside the heart module (schematic 3D, educational, not to scale; validation pending).
   bdCv1 the arterial tree below the diaphragm and at the wrist: abdominal aorta, celiac trunk, common iliac arteries,
   palmar arches, plus an arterial wall cut-away and a capillary bed.
   bdCv2 lymphatics: lymphatic capillary, thoracic duct, right lymphatic duct, lymph node, tonsils, venous valves.
   Heart structures are mapped in the body registry instead of being rebuilt here. */
(function(){
if(!window.BodyReg)return;
const D='Cardiovascular & lymphatic';
window.BodyReg.add([
 ['Abdominal aorta','bdCv1'],['Celiac trunk','bdCv1'],['Common iliac arteries','bdCv1'],['Palmar arches','bdCv1'],
 ['Arterial wall','bdCv1'],['Capillary bed','bdCv1'],
 ['Lymphatic capillary','bdCv2'],['Thoracic duct','bdCv2'],['Right lymphatic duct','bdCv2'],['Lymph node','bdCv2'],
 ['Tonsils','bdCv2'],['Venous valves','bdCv2']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const ART=0xe85058,VEIN=0x4a76c8,LYM=0x56c89a;
EYX.N.bdCv1=['Arteries: aorta to capillary bed',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pao=P('Abdominal aorta','Abdominal aorta',1);
 tube([[-.10,.90,-.10],[-.10,.40,-.12],[-.10,-.05,-.12],[-.08,-.20,-.10]],.085,ART,Pao,.95);
 const Pce=P('Celiac trunk','Celiac trunk',1);
 tube([[-.10,.52,-.10],[-.02,.56,-.16],[.06,.58,-.20]],.030,0xd84852,Pce,.95);
 tube([[-.04,.55,-.14],[-.02,.48,-.22]],.020,0xd84852,Pce,.95);
 const Pil=P('Common iliac arteries','Common iliac arteries',1);
 tube([[-.08,-.20,-.10],[-.22,-.36,-.12],[-.30,-.52,-.12]],.048,0xd84852,Pil,.95);
 tube([[-.08,-.20,-.10],[.06,-.36,-.10],[.14,-.52,-.10]],.048,0xd84852,Pil,.95);
 /* wrist: radial and ulnar with the two palmar arches */
 const Ppa=P('Palmar arches','Palmar arches',1);
 tube([[.52,-.30,.10],[.62,-.20,.12],[.72,-.10,.10]],.026,ART,Ppa,.95);
 tube([[.52,-.30,.10],[.60,-.40,.10],[.72,-.44,.08]],.024,ART,Ppa,.95);
 ad(new T.TorusGeometry(.14,.020,8,26,Math.PI*1.2),0xf06870,.64,-.26,.10,{op:.9,r:[Math.PI/2,0,-.6]},Ppa);
 ad(new T.TorusGeometry(.11,.016,8,24,Math.PI*1.1),0xe85a62,.64,-.34,.09,{op:.9,r:[Math.PI/2,0,.6]},Ppa);
 /* arterial wall cut-away: nested layers */
 const Pw=P('Arterial wall','Arterial wall',1);
 ad(new T.CylinderGeometry(.10,.10,.60,20,1,true),0xe85058,.60,.30,-.30,{op:.35,r:[0,0,Math.PI/2]},Pw);
 ad(new T.CylinderGeometry(.078,.078,.58,20,1,true),0xf0e0a0,.60,.30,-.30,{op:.5,r:[0,0,Math.PI/2]},Pw);
 ad(new T.CylinderGeometry(.055,.055,.56,18,1,true),0xffc0c4,.60,.30,-.30,{op:.8,r:[0,0,Math.PI/2]},Pw);
 /* capillary bed: one arteriole feeding a net that drains into a venule */
 const Pcap=P('Capillary bed','Capillary bed',1);
 tube([[-.62,-.70,.10],[-.48,-.70,.10]],.020,ART,Pcap,.95);
 [[-.48,-.66,.10],[-.48,-.74,.10]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[-.36,q[1]+.02,.08],[-.24,q[1]-.02,.06]],.008,0xf07a82,Pcap,.9)});
 [[-.36,-.66,.06],[-.36,-.74,.06]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[-.24,q[1]+.04,.10],[-.12,q[1]-.02,.10]],.008,0xf07a82,Pcap,.9)});
 tube([[-.24,-.68,.06],[-.10,-.70,.10]],.018,VEIN,Pcap,.95);
 lb([['Abdominal aorta',[-.26,.92,-.10]],['Celiac trunk',[.16,.60,-.20]],['Common iliac arteries',[-.44,-.44,-.12]],
  ['Palmar arches',[.90,-.10,.10]],['Arterial wall',[.60,.52,-.30]],['Capillary bed',[-.46,-.86,.10]]]);
 return {t:'Arteries: aorta to capillary bed',s:'Abdominal aorta with celiac trunk and iliac arteries, the palmar arches at the wrist, an arterial wall cut-away and one capillary bed | red = artery, blue = vein | schematic, not to scale',
  rd:5.0,rm:6.8,cam:[-1.25,.20],tg:[.10,.10,-.05]}}];
EYX.N.bdCv2=['Lymphatics and venous valves',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const Pld=P('Thoracic duct','Thoracic duct',1);
 tube([[0,-.90,-.06],[0,-.40,-.08],[.02,.10,-.10],[.06,.60,-.12],[.08,.86,-.10]],.030,LYM,Pld,.95);
 ad(new T.SphereGeometry(1,12,10),0x8ae0c0,.08,.92,-.10,{s:[.055,.045,.045],op:.9},Pld);
 const Prd=P('Right lymphatic duct','Right lymphatic duct',1);
 tube([[-.16,.62,-.06],[-.10,.78,-.08],[-.04,.90,-.10]],.018,LYM,Prd,.95);
 const Plc=P('Lymphatic capillary','Lymphatic capillary',1);
 tube([[-.56,-.20,.20],[-.44,-.16,.22],[-.30,-.20,.20]],.020,0x9ae0c0,Plc,.7);
 blob(-.56,-.20,.20,.035,.035,.035,0x9ae0c0,Plc,.9);
 [[-.50,-.16],[.0,0]].forEach(()=>{});
 const Pnd=P('Lymph node','Lymph node',1);
 blob(.30,.10,.10,.10,.075,.070,0xd8b860,Pnd,.95);
 tube([[.20,.06,.10],[.24,.08,.10]],.014,0xd8b860,Pnd,.95);
 tube([[.38,.14,.10],[.44,.18,.10]],.014,0xd8b860,Pnd,.95);
 const Ptn=P('Tonsils','Tonsils',1);
 [[-.06,.74,.16],[.06,.74,.16]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.045,.035,.030,0xe8a0b0,Ptn,.9)});
 blob(0,.66,.20,.035,.030,.025,0xe8a0b0,Ptn,.9);
 const Pvv=P('Venous valves','Venous valves',1);
 ad(new T.CylinderGeometry(.070,.070,.60,18,1,true),0x6a9ad8,-.50,.40,-.30,{op:.45,r:[0,0,Math.PI/2]},Pvv);
 [-.62,-.46].forEach((x,i)=>{
  ad(new T.ConeGeometry(.055,.090,10),0x9ac0f0,x,.40,-.30,{op:.9,r:[0,0,i?-1.57:1.57]},Pvv)});
 lb([['Thoracic duct',[.20,-.40,-.10]],['Right lymphatic duct',[-.26,.70,-.06]],['Lymphatic capillary',[-.62,-.30,.20]],
  ['Lymph node',[.30,.22,.10]],['Tonsils',[.16,.80,.16]],['Venous valves',[-.50,.56,-.30]]]);
 return {t:'Lymphatics and venous valves',s:'Thoracic and right lymphatic ducts with a node, tonsils, a blind-ended lymphatic capillary and a vein opened to show its valves | green = lymph, gold = nodes | schematic, not to scale',
  rd:4.4,rm:6.0,cam:[-1.25,.20],tg:[0,.10,-.05]}}];
})();
