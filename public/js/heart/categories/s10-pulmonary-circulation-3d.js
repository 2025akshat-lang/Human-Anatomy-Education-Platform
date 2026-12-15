/* Human Atlas - HEART SCENE 10: Pulmonary circulation (schematic 3D, educational, not to scale; validation pending).
   Left: pulmonary trunk context, right and left pulmonary arteries with their lobar branches, venous ostia on the left atrium,
   the whole loop drawn as a pathway with arrows. Right: an enlarged micro inset (about 2000x) with arteriole, capillary net and venule.
   Registers EYX.N.hv10 + a Library card; marks the category-10 rows as status 'm' with node hv10. */
(function(){
if(!window.HeartReg)return;
const NODE="hv10";
const ROWS=[
{"id": "h10-right-pulmonary-artery", "status": "m", "info": "The longer branch of the pulmonary trunk, passing behind the ascending aorta and superior vena cava to reach the right lung.", "tags": ["pulmonary", "artery"], "parent": "h10-pulmonary-trunk", "node": "hv10"},
{"id": "h10-left-pulmonary-artery", "status": "m", "info": "The shorter branch of the pulmonary trunk, running to the left lung above the left main bronchus and joined to the aorta by the ligamentum arteriosum.", "tags": ["pulmonary", "artery"], "parent": "h10-pulmonary-trunk", "node": "hv10"},
{"id": "h10-right-superior-pulmonary-artery-branches", "status": "m", "info": "Branches of the right pulmonary artery going to the upper and middle lobes of the right lung.", "tags": ["pulmonary", "branch"], "parent": "h10-right-pulmonary-artery", "node": "hv10"},
{"id": "h10-right-inferior-pulmonary-artery-branches", "status": "m", "info": "Branches of the right pulmonary artery supplying the lower lobe of the right lung, running alongside the bronchi.", "tags": ["pulmonary", "branch"], "parent": "h10-right-pulmonary-artery", "node": "hv10"},
{"id": "h10-left-superior-pulmonary-artery-branches", "status": "m", "info": "Branches of the left pulmonary artery to the upper lobe of the left lung, including the branch to the lingula.", "tags": ["pulmonary", "branch"], "parent": "h10-left-pulmonary-artery", "node": "hv10"},
{"id": "h10-left-inferior-pulmonary-artery-branches", "status": "m", "info": "Branches of the left pulmonary artery to the lower lobe of the left lung, following the segmental bronchi.", "tags": ["pulmonary", "branch"], "parent": "h10-left-pulmonary-artery", "node": "hv10"},
{"id": "h10-pulmonary-arterial-tree", "status": "m", "info": "The branching system of pulmonary arteries that carries oxygen-poor blood from the right ventricle to both lungs, dividing down to the alveoli.", "tags": ["pulmonary", "artery"], "parent": "h10-pulmonary-trunk", "node": "hv10"},
{"id": "h10-pulmonary-arterioles", "status": "m", "info": "Small arteries in the lung with thin muscle coats; they narrow when alveolar oxygen falls, diverting blood to better-ventilated areas.", "tags": ["pulmonary", "microscopic"], "parent": "h10-pulmonary-arterial-tree", "node": "hv10"},
{"id": "h10-pulmonary-capillaries", "status": "m", "info": "Very fine vessels in the alveolar walls where blood takes up oxygen and gives off carbon dioxide across a thin barrier.", "tags": ["pulmonary", "capillary"], "parent": "h10-pulmonary-arterial-tree", "node": "hv10"},
{"id": "h10-pulmonary-venules", "status": "m", "info": "Small veins that collect oxygen-rich blood from the pulmonary capillaries and join to form the pulmonary veins.", "tags": ["pulmonary", "vein"], "parent": "h10-pulmonary-veins", "node": "hv10"},
{"id": "h10-pulmonary-venous-ostia", "status": "m", "info": "The four openings of the pulmonary veins in the back wall of the left atrium, two from each lung.", "tags": ["pulmonary", "ostium"], "parent": "h10-pulmonary-veins", "node": "hv10"},
{"id": "h10-pulmonary-vascular-connections", "status": "m", "info": "The pulmonary arteries run beside the bronchi, while the pulmonary veins run in the septa between lung segments and drain to the left atrium.", "tags": ["pulmonary", "relations"], "node": "hv10"},
{"id": "h10-pulmonary-circulation-pathway", "status": "m", "info": "Right ventricle, pulmonary valve, pulmonary trunk, pulmonary arteries, arterioles, lung capillaries, venules, pulmonary veins and left atrium.", "tags": ["pulmonary", "pathway"], "node": "hv10"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Pulmonary circulation: arteries, capillaries and veins',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,8,30),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 const arrow=(pts,col,Q,r)=>tube(pts,r||.014,col,Q,.95);
 /* pulmonary trunk (already shown in the cutaway) as context */
 const Pt=part('Pulmonary trunk (context)','Main artery from the right ventricle to the bifurcation; its valve is shown in the valves scene.',0);
 tube([[ -.26,.60,.30],[-.16,.92,.20],[-.06,1.12,.10]],.115,0x6a8ac8,Pt,.55);
 const BIF=[-.06,1.12,.10];
 /* right and left pulmonary arteries */
 const Pr=P('Right pulmonary artery','h10-right-pulmonary-artery',1);
 tube([BIF,[-.42,1.10,.02],[-.76,.98,-.08]],.080,0x7a9ad8,Pr,.95);
 const Pl=P('Left pulmonary artery','h10-left-pulmonary-artery',1);
 tube([BIF,[.42,1.14,-.02],[.82,1.04,-.14]],.078,0x7a9ad8,Pl,.95);
 /* lobar branches */
 const Prs=P('Right superior pulmonary artery branches','h10-right-superior-pulmonary-artery-branches',1);
 tube([[-.60,1.04,-.04],[-.86,1.16,-.12],[-1.04,1.24,-.18]],.038,0x92b0e8,Prs,.95);
 const Pri=P('Right inferior pulmonary artery branches','h10-right-inferior-pulmonary-artery-branches',1);
 tube([[-.66,1.00,-.06],[-.90,.78,-.14],[-1.06,.58,-.22]],.036,0x86a4e0,Pri,.95);
 const Pls=P('Left superior pulmonary artery branches','h10-left-superior-pulmonary-artery-branches',1);
 tube([[.62,1.08,-.08],[.88,1.18,-.16],[1.04,1.26,-.22]],.036,0x92b0e8,Pls,.95);
 const Pli=P('Left inferior pulmonary artery branches','h10-left-inferior-pulmonary-artery-branches',1);
 tube([[.68,1.02,-.10],[.90,.80,-.18],[1.06,.60,-.26]],.034,0x86a4e0,Pli,.95);
 /* finer arterial tree as a small fan of branches */
 const Ptree=P('Pulmonary arterial tree','h10-pulmonary-arterial-tree',1);
 [[-.90,1.20,-.16],[-.96,1.06,-.20],[-1.02,.86,-.24],[-1.04,.66,-.28],[.90,1.22,-.20],[.96,1.06,-.24],[1.02,.86,-.28],[1.04,.66,-.32]].forEach(q=>{
  tube([[q[0]*.86,q[1]*.92+.08,q[2]+.02],[q[0],q[1],q[2]],[q[0]*1.06,q[1]-.10,q[2]-.04]],.012,0xa8c0f0,Ptree,.9)});
 /* venous ostia on the left atrium */
 const Pvo=P('Pulmonary venous ostia','h10-pulmonary-venous-ostia',1);
 [[.04,.64,-.44],[.04,.36,-.46],[.66,.64,-.46],[.66,.36,-.48]].forEach((q,i)=>{
  ringAt(.055,.012,0x9ad0f0,q[0],q[1],q[2],Pvo,[.1,.5,0])});
 /* the loop drawn as a pathway with arrows: RV -> trunk -> lungs -> veins -> LA */
 const Ploop=P('Pulmonary circulation pathway','h10-pulmonary-circulation-pathway',1);
 arrow([[-.30,-.30,.34],[-.34,.10,.32],[-.30,.50,.30]],0xff9a6a,Ploop,.016);
 arrow([[.90,.60,-.20],[.78,.30,-.34],[.55,.10,-.42]],0xff9a6a,Ploop,.016);
 ad(new T.ConeGeometry(.030,.075,10),0xff9a6a,-.30,.56,.30,{op:.95,r:[0,0,0]},Ploop);
 ad(new T.ConeGeometry(.030,.075,10),0xff9a6a,.53,.07,-.43,{op:.95,r:[1.2,0,0]},Ploop);
 const Pconn=P('Pulmonary vascular connections','h10-pulmonary-vascular-connections',1);
 arrow([[-1.06,.66,-.28],[-1.02,.40,-.30],[-.90,.22,-.26]],0x8ae0c0,Pconn,.012);
 arrow([[1.06,.66,-.32],[1.02,.40,-.34],[.90,.22,-.30]],0x8ae0c0,Pconn,.012);

 /* ---- enlarged micro inset (about 2000x) ---- */
 const frame=part('Micro inset (about 2000x)','The box on the right is enlarged about 2000 times: one capillary here is about 8 micrometres wide in life.',0);
 ad(new T.BoxGeometry(1.5,1.0,.04),0x0e1420,1.55,.30,.62,{op:.35},frame);
 ad(new T.TorusGeometry(.76,.012,6,4),0x9ab0c8,1.55,.30,.60,{op:.8,r:[0,0,Math.PI/4]},frame);
 const Par=P('Pulmonary arterioles','h10-pulmonary-arterioles',1);
 tube([[.90,.62,.58],[1.10,.52,.60],[1.28,.44,.58]],.028,0xe8606a,Par,.95);
 tube([[1.28,.44,.58],[1.42,.40,.56]],.020,0xf07a82,Par,.95);
 const Pcap=P('Pulmonary capillaries','h10-pulmonary-capillaries',1);
 [[1.30,.34,.60],[1.38,.26,.58],[1.48,.34,.60],[1.56,.26,.58],[1.66,.32,.60],[1.74,.24,.58],[1.84,.32,.60],[1.92,.26,.58]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.04,q[1]-.05,q[2]],[q[0]+.08,q[1],q[2]-.02]],.010,0x9ae0f0,Pcap,.95)});
 const Pven=P('Pulmonary venules','h10-pulmonary-venules',1);
 tube([[1.96,.28,.58],[2.10,.36,.60],[2.24,.46,.58]],.022,0x6a9ad8,Pven,.95);
 ad(new T.CylinderGeometry(.05,.05,.012,16),0x9ab0c8,1.55,.30,.60,{op:.9,r:[Math.PI/2,0,0]},frame);
 lb([['R pulmonary artery',[-.94,1.16,.02]],['L pulmonary artery',[1.00,1.18,-.10]],['R superior branches',[-1.16,1.36,-.18]],
  ['R inferior branches',[-1.20,.50,-.22]],['L superior branches',[1.16,1.40,-.22]],['L inferior branches',[1.20,.52,-.26]],
  ['Arterial tree',[-1.16,.80,-.24]],['Venous ostia',[.34,.80,-.50]],['Circulation loop',[-.44,.16,.34]],
  ['Vascular connections',[-1.20,.24,-.30]],['Micro inset 2000x',[1.55,1.02,.62]],['Arteriole',[1.02,.70,.58]],
  ['Capillary net',[1.60,.14,.60]],['Venule',[2.24,.60,.58]]]);
 return {t:'Pulmonary circulation: arteries, capillaries and veins',s:'Front view | blue = pulmonary arteries, pale cyan = capillary net in the micro inset (enlarged about 2000x), orange arrows = the loop | schematic, not to scale',
  rd:6.2,rm:8.4,cam:[-1.25,.30],tg:[.2,.55,-.1]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Pulmonary circulation: arteries, capillaries and veins (schematic)','hv10',0x7a9ad8,'Right and left pulmonary arteries with branches, venous ostia, circulation loop, micro inset');
}
HeartReg.define(ROWS);
})();
