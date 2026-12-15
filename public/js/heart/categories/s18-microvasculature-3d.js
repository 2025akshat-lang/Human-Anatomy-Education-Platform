/* Human Atlas - HEART SCENE 18: Cardiac blood supply microanatomy (schematic 3D, educational, not to scale; validation pending).
   The microvascular chain enlarged about 3000x: arteriole and terminal arteriole with their wall layers,
   precapillary vessels, the capillary network with endothelium, basement membrane and pericytes, postcapillary
   venules and small veins, plus a capillary density panel and microvascular anastomoses.
   Registers EYX.N.hv18 + a Library card; marks the category-18 rows as status 'm' with node hv18. */
(function(){
if(!window.HeartReg)return;
const NODE="hv18";
const ROWS=[
{"id": "h18-coronary-arterioles", "status": "m", "info": "Small arteries in the heart wall with one or two layers of smooth muscle that control flow into the capillary beds.", "tags": ["microscopic", "arteriole"], "parent": "h11-coronary-microcirculation", "node": "hv18"},
{"id": "h18-terminal-arterioles", "status": "m", "info": "The last arterioles before the capillaries, with a single muscle layer that can close the vessel completely.", "tags": ["microscopic", "arteriole"], "parent": "h18-coronary-arterioles", "node": "hv18"},
{"id": "h18-precapillary-vessels", "status": "m", "info": "The very short vessels between terminal arterioles and capillaries, where flow into a capillary bed is controlled.", "tags": ["microscopic", "capillary"], "parent": "h18-terminal-arterioles", "node": "hv18"},
{"id": "h18-capillary-networks", "status": "m", "info": "Dense meshes of capillaries between heart muscle cells that bring blood close to every cardiomyocyte.", "tags": ["microscopic", "capillary"], "parent": "h18-precapillary-vessels", "node": "hv18"},
{"id": "h18-continuous-capillary-endothelium", "status": "m", "info": "The flat endothelial cells of heart capillaries, joined by tight junctions and without pores, forming a continuous lining.", "tags": ["microscopic", "endothelium"], "parent": "h18-capillary-networks", "node": "hv18"},
{"id": "h18-capillary-basement-membrane", "status": "m", "info": "The thin layer of matrix around a capillary that supports the endothelial cells and the pericytes.", "tags": ["microscopic", "capillary"], "parent": "h18-capillary-networks", "node": "hv18"},
{"id": "h18-pericytes", "status": "m", "info": "Flattened cells wrapped around capillaries and small venules that help keep them stable and control flow.", "tags": ["microscopic", "cell"], "parent": "h18-capillary-networks", "node": "hv18"},
{"id": "h18-postcapillary-venules", "status": "m", "info": "Small veins just after the capillaries, where blood collects and where exchange and white cell traffic still occur.", "tags": ["microscopic", "venule"], "parent": "h12-cardiac-venous-microcirculation", "node": "hv18"},
{"id": "h18-small-cardiac-veins", "status": "m", "info": "Small veins in the heart wall that collect blood from venules and join the larger cardiac veins.", "tags": ["microscopic", "vein"], "parent": "h12-cardiac-venous-microcirculation", "node": "hv18"},
{"id": "h18-vascular-smooth-muscle-cells", "status": "m", "info": "Muscle cells in the wall of heart vessels that change their diameter and so control blood flow.", "tags": ["microscopic", "cell"], "parent": "h18-coronary-arterioles", "node": "hv18"},
{"id": "h18-endothelial-cells", "status": "m", "info": "The flat cells lining all heart vessels; they control clotting, vessel tone and the passage of substances.", "tags": ["microscopic", "endothelium"], "node": "hv18"},
{"id": "h18-vascular-elastic-laminae", "status": "m", "info": "Sheets of elastic tissue in the wall of arteries that let them stretch and recoil with each beat.", "tags": ["microscopic", "vessel-wall"], "parent": "h18-coronary-arterioles", "node": "hv18"},
{"id": "h18-vascular-adventitial-cells", "status": "m", "info": "Cells in the outer coat of heart vessels, mainly fibroblasts, that make the supporting connective tissue.", "tags": ["microscopic", "vessel-wall"], "parent": "h18-coronary-arterioles", "node": "hv18"},
{"id": "h18-myocardial-capillary-density", "status": "m", "info": "The heart has about one capillary for each muscle cell, one of the highest capillary densities in the body.", "tags": ["microscopic", "capillary"], "parent": "h18-capillary-networks", "node": "hv18"},
{"id": "h18-microvascular-anastomoses", "status": "m", "info": "Small connections between neighbouring capillary beds and arterioles that give alternative routes for blood flow.", "tags": ["microscopic", "anastomosis"], "parent": "h18-capillary-networks", "node": "hv18"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Microcirculation: arteriole to venule',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const cyl=(r,h,col,x,y,z,Q,op,rot)=>ad(new T.CylinderGeometry(r,r,h,16,1),col,x,y,z,{op:op,r:rot},Q);
 const blob=(x,y,z,sx,sy,sz,col,Q,op)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[sx,sy,sz],op:op},Q);
 /* arteriole with its wall layers */
 const Par=P('Coronary arterioles','h18-coronary-arterioles',1);
 cyl(.130,1.10,0xe8606a,-.95,.20,0,Par,.35,[0,0,Math.PI/2]);
 const Pet=P('Endothelial cells','h18-endothelial-cells',1);
 cyl(.100,1.05,0xffd0d4,-.95,.20,0,Pet,.85,[0,0,Math.PI/2]);
 [[-1.30],[-1.10],[-.90],[-.70],[-.50]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.103,.008,6,20),0xffe0e4,q[0],.20,0,{op:.9,r:[0,0,Math.PI/2]},Pet)});
 const Pel=P('Vascular elastic laminae','h18-vascular-elastic-laminae',1);
 [[-1.28],[-1.08],[-.88],[-.68]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.118,.007,6,22),0xf0e0a0,q[0],.20,0,{op:.9,r:[0,0,Math.PI/2]},Pel)});
 const Psm=P('Vascular smooth muscle cells','h18-vascular-smooth-muscle-cells',1);
 [[-1.20],[-1.00],[-.80],[-.60]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.140,.024,8,20,Math.PI*1.6),0xd85a64,q[0],.20,0,{op:.9,r:[0,0,Math.PI/2]},Psm)});
 const Padv=P('Vascular adventitial cells','h18-vascular-adventitial-cells',1);
 [[-1.24,.34,.0],[-1.04,.06,.0],[-.84,.34,.0],[-.64,.06,.0]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.035,.028,.030,0xd8c8a0,Padv,.9)});
 /* terminal and precapillary vessels */
 const Pter=P('Terminal arterioles','h18-terminal-arterioles',1);
 cyl(.090,.60,0xf07a82,-.20,.20,0,Pter,.7,[0,0,Math.PI/2]);
 const Ppre=P('Precapillary vessels','h18-precapillary-vessels',1);
 cyl(.060,.46,0xf69aa0,.18,.20,0,Ppre,.8,[0,0,Math.PI/2]);
 /* capillary network with basement membrane and pericytes */
 const Pnet=P('Capillary networks','h18-capillary-networks',1);
 [[.44,.34,.10],[.62,.10,.12],[.80,.32,-.08],[.98,.12,-.06],[1.16,.30,.08]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.08,q[1]-.06,q[2]],[q[0]+.16,q[1]+.01,q[2]]],.045,0x7ac0e8,Pnet,.85)});
 const Pbm=P('Capillary basement membrane','h18-capillary-basement-membrane',1);
 tube([[.44,.34,.10],[.60,.22,.14],[.78,.32,-.06],[.96,.20,-.10],[1.14,.28,.06]],.062,0xd8e8f0,Pbm,.30);
 const Pcep=P('Continuous capillary endothelium','h18-continuous-capillary-endothelium',1);
 tube([[.46,.34,.10],[.62,.22,.14],[.80,.32,-.06]],.038,0xffd8e0,Pcep,.9);
 const Pper=P('Pericytes','h18-pericytes',1);
 [[.54,.40,.10],[.72,.28,-.02],[.92,.26,-.10]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.045,.026,.030,0xc0a0e8,Pper,.9)});
 /* postcapillary venule and small veins */
 const Ppost=P('Postcapillary venules','h18-postcapillary-venules',1);
 cyl(.090,.52,0x5a86d8,1.36,.24,-.02,Ppost,.75,[0,0,Math.PI/2]);
 const Psv=P('Small cardiac veins','h18-small-cardiac-veins',1);
 cyl(.140,.70,0x3a66b8,1.90,.28,-.02,Psv,.7,[0,0,Math.PI/2]);
 /* capillary density panel: a grid of short capillary segments per muscle fibre */
 const Pden=P('Myocardial capillary density','h18-myocardial-capillary-density',1);
 for(let i=0;i<4;i++)for(let k=0;k<4;k++){
  tube([[-1.10+i*.20,-.62+k*.20,.40],[-1.02+i*.20,-.62+k*.20,.42],[-.94+i*.20,-.62+k*.20,.40]],.014,0x9ad0f0,Pden,.9)}
 /* anastomoses between neighbouring capillary paths */
 const Pana=P('Microvascular anastomoses','h18-microvascular-anastomoses',1);
 tube([[.60,.10,.12],[.70,-.02,.02],[.84,.06,-.04]],.016,0x8ae0c0,Pana,.9);
 tube([[.84,.06,-.04],[.98,.02,.02],[1.10,.12,.06]],.016,0x8ae0c0,Pana,.9);
 lb([['Arteriole',[-.95,.52,.16]],['Endothelium',[-1.28,.04,.16]],['Elastic laminae',[-.90,-.06,.18]],
  ['Smooth muscle cells',[-.60,.44,.16]],['Adventitial cells',[-1.24,.48,.02]],['Terminal arteriole',[-.20,.42,.10]],
  ['Precapillary vessel',[.18,.42,.10]],['Capillary network',[.80,.50,-.08]],['Basement membrane',[1.00,.06,-.16]],
  ['Pericytes',[.72,.42,-.02]],['Postcapillary venule',[1.36,.46,-.02]],['Small vein',[1.94,.50,-.02]],
  ['Capillary density',[-1.30,-.72,.40]],['Anastomoses',[.84,-.10,-.04]]]);
 return {t:'Microcirculation: arteriole to venule',s:'Chain enlarged about 3000x (an arteriole is about 100 micrometres wide) | red = arteriole wall, pale rings = elastic laminae, cyan = capillaries, blue = venules | grid = capillary density per muscle fibre | schematic, not to scale',
  rd:5.2,rm:7.0,cam:[-1.25,.24],tg:[.30,.20,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Microcirculation: arteriole to venule (schematic, about 3000x)','hv18',0xe8606a,'Arteriole wall layers, precapillary vessels, capillary network with pericytes, venules, density, anastomoses');
}
HeartReg.define(ROWS);
})();
