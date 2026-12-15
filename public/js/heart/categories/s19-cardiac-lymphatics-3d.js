/* Human Atlas - HEART SCENE 19: Cardiac lymphatics (schematic 3D, educational, not to scale; validation pending).
   A block of heart wall with its three layers and the lymphatic networks inside them, surface vessels,
   collecting channels running to mediastinal nodes, drainage arrows, plus an enlarged inset of a blind-ended
   lymphatic capillary and its endothelial cells.
   Registers EYX.N.hv19 + a Library card; marks the category-19 rows as status 'm' with node hv19. */
(function(){
if(!window.HeartReg)return;
const NODE="hv19";
const ROWS=[
{"id": "h19-subendocardial-lymphatics", "status": "m", "info": "Lymphatic vessels in the layer just under the endocardium, the deepest of the heart's lymphatic networks.", "tags": ["lymphatic", "microscopic"], "node": "hv19"},
{"id": "h19-myocardial-lymphatics", "status": "m", "info": "Fine lymphatic vessels running between the bundles of heart muscle, which remove excess fluid from the muscle layer.", "tags": ["lymphatic", "microscopic"], "node": "hv19"},
{"id": "h19-subepicardial-lymphatics", "status": "m", "info": "A rich network of lymphatics under the epicardium that drains the outer part of the heart wall.", "tags": ["lymphatic", "epicardial"], "node": "hv19"},
{"id": "h19-epicardial-lymphatic-vessels", "status": "m", "info": "Larger lymphatics on the surface of the heart that collect from the subepicardial network.", "tags": ["lymphatic", "epicardial"], "parent": "h19-subepicardial-lymphatics", "node": "hv19"},
{"id": "h19-cardiac-collecting-lymphatics", "status": "m", "info": "The larger lymph vessels that gather lymph from the heart and carry it toward the mediastinal nodes.", "tags": ["lymphatic", "collecting"], "node": "hv19"},
{"id": "h19-lymphatic-capillaries", "status": "m", "info": "Blind-ended fine vessels in the heart wall that take up excess tissue fluid and return it to the circulation.", "tags": ["lymphatic", "capillary"], "node": "hv19"},
{"id": "h19-lymphatic-endothelial-cells", "status": "m", "info": "Thin overlapping endothelial cells of lymphatics, with loose junctions that let fluid enter easily.", "tags": ["lymphatic", "endothelium"], "parent": "h19-lymphatic-capillaries", "node": "hv19"},
{"id": "h19-lymphatic-drainage-pathways", "status": "m", "info": "Cardiac lymph drains to the tracheobronchial and brachiocephalic nodes, and from the heart's surface to nodes in the mediastinum.", "tags": ["lymphatic", "pathway"], "parent": "h19-cardiac-collecting-lymphatics", "node": "hv19"},
{"id": "h19-cardiac-lymphatic-connections", "status": "m", "info": "The lymphatics of the heart join the larger mediastinal lymph trunks before lymph returns to the venous system.", "tags": ["lymphatic", "pathway"], "parent": "h19-cardiac-collecting-lymphatics", "node": "hv19"},
{"id": "h19-regional-cardiac-lymphatic-anatomy", "status": "m", "info": "Lymphatics from the right side of the heart pass to nodes on the right of the mediastinum, and those from the left side to the left.", "tags": ["lymphatic", "relations"], "node": "hv19"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Cardiac lymphatics: networks and drainage',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const bulb=(x,y,z,s,col,Q,op)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[s,s,s],op:op},Q);
 /* wall block context: endocardium, myocardium, epicardium as three nested layers */
 const ctxp=part('Heart wall block (context)','A slab of ventricular wall: endocardium inside, thick myocardium, epicardium outside. Educational schematic.',0);
 slab(2.10,.86,.30,0xd87078,0,.10,0,ctxp,.16);
 slab(2.14,.90,.20,0xf0b0b8,0,.10,-.10,ctxp,.22);
 slab(2.18,.94,.12,0xe88a92,0,.10,.16,ctxp,.20);
 /* the three lymphatic networks, one per layer */
 const Psub=P('Subendocardial lymphatics','h19-subendocardial-lymphatics',1);
 [[-.80,.34,-.06],[-.50,.30,-.06],[-.20,.34,-.06],[.10,.30,-.06],[.40,.34,-.06],[.70,.30,-.06]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.10,q[1]-.04,q[2]],[q[0]+.20,q[1]+.02,q[2]]],.007,0xbfe8d0,Psub,.9)});
 const Pmy=P('Myocardial lymphatics','h19-myocardial-lymphatics',1);
 [[-.86,.14,.02],[-.56,.10,.02],[-.26,.14,.02],[.04,.10,.02],[.34,.14,.02],[.64,.10,.02]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.08,q[1]-.06,q[2]+.02],[q[0]+.18,q[1]-.02,q[2]+.04]],.008,0x9ae0b8,Pmy,.9)});
 const Psep=P('Subepicardial lymphatics','h19-subepicardial-lymphatics',1);
 [[-.84,-.14,.14],[-.54,-.18,.14],[-.24,-.14,.14],[.06,-.18,.14],[.36,-.14,.14],[.66,-.18,.14]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.10,q[1]+.05,q[2]+.02],[q[0]+.20,q[1]+.01,q[2]+.02]],.009,0x7ad0a8,Psep,.9)});
 /* surface vessels and collecting channels */
 const Pepi=P('Epicardial lymphatic vessels','h19-epicardial-lymphatic-vessels',1);
 tube([[-.90,-.26,.20],[-.40,-.30,.22],[.10,-.26,.22],[.60,-.30,.22],[.94,-.24,.20]],.016,0x56c89a,Pepi,.95);
 const Pcol=P('Cardiac collecting lymphatics','h19-cardiac-collecting-lymphatics',1);
 tube([[.94,-.24,.20],[1.16,-.16,.24],[1.34,-.02,.28]],.020,0x3aa880,Pcol,.95);
 tube([[-.94,-.26,.20],[-1.14,-.18,.24],[-1.30,-.04,.28]],.020,0x3aa880,Pcol,.95);
 /* mediastinal nodes as the regional targets */
 const Preg=P('Regional cardiac lymphatic anatomy','h19-regional-cardiac-anatomy',1);
 bulb(1.44,.06,.30,.075,0xd8b860,Preg,.95);
 bulb(1.52,-.14,.32,.060,0xd8b860,Preg,.95);
 bulb(-1.40,.06,.30,.075,0xd8b860,Preg,.95);
 bulb(-1.48,-.14,.32,.060,0xd8b860,Preg,.95);
 /* drainage arrows and connections */
 const Pdr=P('Lymphatic drainage pathways','h19-lymphatic-drainage-pathways',1);
 tube([[1.10,-.10,.26],[1.26,.00,.28],[1.38,.04,.30]],.010,0x8ae0c0,Pdr,.9);
 ad(new T.ConeGeometry(.022,.055,10),0x8ae0c0,1.40,.05,.30,{op:.95,r:[0,0,-1.4]},Pdr);
 tube([[-1.10,-.10,.26],[-1.26,.00,.28],[-1.34,.04,.30]],.010,0x8ae0c0,Pdr,.9);
 ad(new T.ConeGeometry(.022,.055,10),0x8ae0c0,-1.36,.05,.30,{op:.95,r:[0,0,1.4]},Pdr);
 const Pcon=P('Cardiac lymphatic connections','h19-cardiac-lymphatic-connections',1);
 [[-.30,.20,-.02],[-.10,.06,.06],[.20,.20,-.02]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.04,q[1]-.14,q[2]+.04],[q[0]+.02,q[1]-.26,q[2]+.08]],.006,0xbfe8d0,Pcon,.85)});
 /* enlarged inset: blind-ended capillary and endothelial cells */
 const frame=part('Micro inset (about 1500x)','The box on the right is enlarged about 1500 times: a blind-ended lymphatic capillary about 30 micrometres wide, with overlapping endothelial cells.',0);
 ad(new T.BoxGeometry(1.40,.92,.03),0x0e1420,1.62,.58,.64,{op:.35},frame);
 const Pcap=P('Lymphatic capillaries','h19-lymphatic-capillaries',1);
 tube([[1.20,.86,.62],[1.34,.78,.62],[1.48,.82,.62],[1.62,.74,.62]],.032,0x8ae0c0,Pcap,.7);
 bulb(1.20,.86,.62,.045,0x8ae0c0,Pcap,.85);
 tube([[1.62,.74,.62],[1.76,.80,.62],[1.90,.72,.62],[2.02,.78,.62]],.030,0x8ae0c0,Pcap,.7);
 const Pend=P('Lymphatic endothelial cells','h19-lymphatic-endothelial-cells',1);
 [[1.30,.62,.66],[1.46,.60,.66],[1.62,.62,.66],[1.78,.60,.66]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.062,.062,.012,6),0xc8f0e0,q[0],q[1],q[2],{op:.95,r:[Math.PI/2,0,.4*i]},Pend)});
 lb([['Subendocardial network',[-.90,.48,-.06]],['Myocardial network',[-.96,.26,.02]],['Subepicardial network',[-.96,-.06,.14]],
  ['Epicardial vessels',[.10,-.44,.22]],['Collecting lymphatics',[1.26,.10,.26]],['Regional nodes',[1.50,.22,.30]],
  ['Drainage pathways',[1.10,.10,.26]],['Connections',[-.10,-.24,.10]],['Inset 1500x',[1.62,1.10,.64]],
  ['Lymphatic capillary',[1.20,1.00,.62]],['Endothelial cells',[1.54,.46,.66]]]);
 return {t:'Cardiac lymphatics: networks and drainage',s:'Wall block with the endocardium at the front | green = lymphatic networks in each layer, gold spheres = mediastinal nodes, arrows = drainage | inset on the right is enlarged about 1500x | schematic, not to scale',
  rd:6.0,rm:8.0,cam:[-1.25,.25],tg:[.10,.10,.10]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Cardiac lymphatics: networks and drainage (schematic)','hv19',0x56c89a,'Subendocardial, myocardial and subepicardial networks, collecting vessels, nodes, capillary inset');
}
HeartReg.define(ROWS);
})();
