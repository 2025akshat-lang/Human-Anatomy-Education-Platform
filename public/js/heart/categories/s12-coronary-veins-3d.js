/* Human Atlas - HEART SCENE 12: Coronary venous system (schematic 3D, educational, not to scale; validation pending).
   Coronary sinus with its ostium, great / middle / small cardiac veins, anterior cardiac veins, posterior vein of the
   left ventricle, oblique vein of the left atrium and the vein of Marshall, Thebesian veins, tributaries, drainage
   arrows, territories, anastomoses and a micro inset.
   Registers EYX.N.hv12 + a Library card; marks the category-12 rows as status 'm' with node hv12. */
(function(){
if(!window.HeartReg)return;
const NODE="hv12";
const ROWS=[
{"id": "h12-coronary-sinus", "status": "m", "info": "The wide vein in the posterior part of the coronary sulcus that collects most of the heart's venous blood and opens into the right atrium.", "tags": ["vein", "coronary"], "node": "hv12"},
{"id": "h12-great-cardiac-vein", "status": "m", "info": "The vein that runs up the front interventricular sulcus beside the anterior interventricular artery and continues into the coronary sinus.", "tags": ["vein", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-middle-cardiac-vein", "status": "m", "info": "The vein running up the posterior interventricular sulcus with the posterior interventricular artery to end in the coronary sinus.", "tags": ["vein", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-small-cardiac-vein", "status": "m", "info": "A small vein along the acute margin of the right ventricle that drains into the coronary sinus near its opening.", "tags": ["vein", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-anterior-cardiac-veins", "status": "m", "info": "Small veins on the front of the right ventricle that open directly into the right atrium instead of the coronary sinus.", "tags": ["vein", "right-heart"], "node": "hv12"},
{"id": "h12-posterior-vein-of-left-ventricle", "status": "m", "info": "A vein on the back of the left ventricle that ascends in the coronary sulcus to join the coronary sinus.", "tags": ["vein", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-oblique-vein-of-left-atrium", "status": "m", "info": "A small vein on the back of the left atrium that runs down to join the coronary sinus; it is the remnant of the left superior vena cava.", "tags": ["vein", "fetal-remnant"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-marshall-vein", "status": "m", "info": "The oblique vein of the left atrium, named after Marshall; it is a vestige of the left common cardinal vein of the embryo.", "tags": ["vein", "fetal-remnant"], "parent": "h12-oblique-vein-of-left-atrium", "node": "hv12"},
{"id": "h12-thebesian-veins", "status": "m", "info": "Very small veins that open directly into the heart chambers, mostly the right atrium and ventricle, without passing through the coronary sinus.", "tags": ["vein", "microscopic"], "node": "hv12"},
{"id": "h12-coronary-sinus-ostium", "status": "m", "info": "The opening of the coronary sinus into the right atrium, guarded by a thin crescentic valve.", "tags": ["ostium", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-coronary-venous-tributaries", "status": "m", "info": "The veins draining into the coronary sinus: the great, middle and small cardiac veins, the posterior vein of the left ventricle and the oblique vein.", "tags": ["vein", "coronary"], "parent": "h12-coronary-sinus", "node": "hv12"},
{"id": "h12-cardiac-venous-drainage", "status": "m", "info": "Most venous blood of the heart reaches the right atrium through the coronary sinus, with the rest draining through anterior cardiac veins and the smallest cardiac veins.", "tags": ["vein", "drainage"], "node": "hv12"},
{"id": "h12-venous-drainage-territories", "status": "m", "info": "The great cardiac vein drains the front of both ventricles and the left atrium, the middle cardiac vein the back of the septum, and the small cardiac vein the right ventricle.", "tags": ["vein", "territory"], "node": "hv12"},
{"id": "h12-coronary-venous-anastomoses", "status": "m", "info": "Connections between neighbouring cardiac veins, and between cardiac veins and the smallest cardiac veins, which give alternative routes for drainage.", "tags": ["vein", "anastomosis"], "node": "hv12"},
{"id": "h12-cardiac-venous-microcirculation", "status": "m", "info": "The venules and small veins inside the heart muscle that collect blood from the capillary beds and join the larger cardiac veins.", "tags": ["vein", "microscopic"], "node": "hv12"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Coronary veins and the coronary sinus',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,8,28),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 /* faint heart outline for orientation */
 const ctxp=part('Heart outline (context)','Chambers drawn faintly so the venous path can be followed over the surface. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,14),0xd8606a,-.22,-.55,.32,{s:[.44,.74,.42],op:.10,r:[0,0,.12]},ctxp);
 ad(new T.SphereGeometry(1,20,14),0xd8606a,.34,-.60,.04,{s:[.42,.80,.40],op:.10,r:[0,0,.16]},ctxp);
 ad(new T.SphereGeometry(1,20,14),0x6a8ac8,-.50,.36,.14,{s:[.44,.46,.40],op:.09},ctxp);
 ad(new T.SphereGeometry(1,20,14),0x6a8ac8,.34,.48,-.26,{s:[.40,.36,.36],op:.09},ctxp);
 /* coronary sinus runs in the posterior atrioventricular groove to open into the right atrium */
 const Pcs=P('Coronary sinus','h12-coronary-sinus',1);
 tube([[.52,.30,-.34],[.20,.22,-.34],[-.10,.14,-.30],[-.30,.08,-.26],[-.34,.06,-.24]],.055,0x3a66b8,Pcs,.95);
 const Post=P('Coronary sinus ostium','h12-coronary-sinus-ostium',1);
 ringAt(.062,.016,0x9ad0f0,-.34,.06,-.24,Post,[0,.6,0]);
 /* great cardiac vein: with the LAD, round the apex, up to the sinus */
 const Pg=P('Great cardiac vein','h12-great-cardiac-vein',1);
 tube([[.40,-1.12,.30],[.28,-.60,.38],[.20,-.10,.36],[.14,.24,.20],[.28,.30,-.10],[.50,.30,-.32]],.040,0x4a76c8,Pg,.95);
 const Pm=P('Middle cardiac vein','h12-middle-cardiac-vein',1);
 tube([[.02,-1.16,-.12],[-.20,-.80,-.24],[-.44,-.40,-.30],[-.56,-.12,-.30],[-.44,.02,-.28]],.032,0x3a66b8,Pm,.95);
 const Ps=P('Small cardiac vein','h12-small-cardiac-vein',1);
 tube([[-.62,.12,-.02],[-.60,-.20,-.12],[-.52,-.30,-.22],[-.38,.02,-.26]],.026,0x5a86d8,Ps,.95);
 /* anterior cardiac veins drain straight into the right atrium */
 const Pan=P('Anterior cardiac veins','h12-anterior-cardiac-veins',1);
 [[-.26,-.10,.42],[-.34,-.36,.40],[-.42,-.60,.34]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]-.06,q[1]+.16,q[2]-.06],[q[0]-.10,q[1]+.34,q[2]-.14]],.012,0x7aa8e8,Pan,.95)});
 const Ppv=P('Posterior vein of left ventricle','h12-posterior-vein-of-left-ventricle',1);
 tube([[.58,-.16,-.26],[.40,-.34,-.32],[.20,-.10,-.32],[.02,.06,-.30]],.018,0x4a76c8,Ppv,.95);
 const Pov=P('Oblique vein of left atrium','h12-oblique-vein-of-left-atrium',1);
 tube([[.58,.72,-.50],[.62,.52,-.44],[.60,.34,-.38],[.56,.30,-.34]],.014,0x6a96e8,Pov,.95);
 const Pmar=P("Vein of Marshall",'h12-marshall-vein',1);
 tube([[.66,.66,-.46],[.68,.46,-.42],[.64,.32,-.36],[.60,.31,-.34]],.008,0x9ac0f0,Pmar,.9);
 /* Thebesian veins: tiny veins opening straight into the chambers */
 const Pth=P('Thebesian veins','h12-thebesian-veins',1);
 [[-.16,-.30,.10],[.10,-.70,.04],[.26,-.20,-.04],[.30,-1.00,.10]].forEach(q=>{
  tube([[q[0],q[1],q[2]],[q[0]-.03,q[1]+.05,q[2]-.02]],.006,0xbfe0f8,Pth,.95)});
 const Ptri=P('Coronary venous tributaries','h12-coronary-venous-tributaries',1);
 [[.30,-.40,.30],[.24,-.70,.32],[-.30,-.60,-.28],[-.50,-.24,-.30]].forEach(q=>{
  tube([[q[0],q[1],q[2]],[q[0]+.06,q[1]+.14,q[2]-.04],[q[0]+.02,q[1]+.30,q[2]-.08]],.010,0x7aa8e8,Ptri,.9)});
 /* drainage diagram: arrows towards the sinus and the right atrium */
 const Pdr=P('Cardiac venous drainage','h12-cardiac-venous-drainage',1);
 tb([[.44,-1.00,.34],[.36,-.60,.40],[.30,-.20,.36]],.014,0x9ae0c0,Pdr,.9);
 ad(new T.ConeGeometry(.026,.065,10),0x9ae0c0,.30,-.14,.36,{op:.95,r:[0,0,0]},Pdr);
 tb([[-.10,.06,-.30],[-.22,.06,-.28],[-.30,.06,-.26]],.014,0x9ae0c0,Pdr,.9);
 ad(new T.ConeGeometry(.026,.065,10),0x9ae0c0,-.33,.06,-.25,{op:.95,r:[0,0,1.57]},Pdr);
 /* territories and anastomoses */
 const Pter=P('Venous drainage territories','h12-venous-drainage-territories',1);
 ad(new T.SphereGeometry(1,20,12,-.6,1.1,.35,1.0),0x5a86d8,.30,-.60,.10,{s:[.44,.82,.42],op:.16,r:[0,0,.16]},Pter);
 ad(new T.SphereGeometry(1,20,12,.6,1.2,.35,1.0),0x8ab0f0,.34,-.60,.02,{s:[.42,.78,.40],op:.14,r:[0,0,.16]},Pter);
 const Pana=P('Coronary venous anastomoses','h12-coronary-venous-anastomoses',1);
 tube([[.30,-.62,.40],[.16,-.64,.30],[.04,-.66,.18]],.010,0x9ae0c0,Pana,.9);
 tube([[-.44,-.36,-.32],[-.54,-.34,-.26],[-.58,-.30,-.18]],.010,0x9ae0c0,Pana,.9);
 /* enlarged micro inset */
 const frame=part('Micro inset (about 500x)','The box on the right is enlarged about 500 times: a venule about 150 micrometres wide collecting from myocardial capillaries.',0);
 ad(new T.BoxGeometry(1.0,.66,.03),0x0e1420,1.66,-.70,.66,{op:.35},frame);
 const Pmic=P('Cardiac venous microcirculation','h12-cardiac-venous-microcirculation',1);
 [[1.28,-.56,.64],[1.36,-.64,.64],[1.44,-.56,.64],[1.52,-.64,.64],[1.60,-.56,.64]].forEach(q=>{
  tube([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.05,q[2]],[q[0]+.10,q[1]+.01,q[2]]],.008,0xbfe0f8,Pmic,.95)});
 tube([[1.60,-.56,.64],[1.74,-.60,.64],[1.88,-.66,.64],[2.00,-.74,.64]],.018,0x5a86d8,Pmic,.95);
 lb([['Coronary sinus',[.60,.42,-.34]],['CS ostium',[-.42,-.06,-.24]],['Great cardiac vein',[.26,-.10,.46]],
  ['Middle cardiac vein',[-.28,-.86,-.24]],['Small cardiac vein',[-.72,-.24,-.10]],['Anterior cardiac veins',[-.52,-.70,.30]],
  ['Posterior vein of LV',[.66,-.28,-.24]],['Oblique vein of LA',[.66,.80,-.50]],['Vein of Marshall',[.76,.54,-.46]],
  ['Thebesian veins',[.34,-1.06,.12]],['Tributaries',[.36,-.86,.30]],['Drainage arrows',[.46,-.86,.38]],
  ['Territories',[.30,-1.10,.34]],['Anastomoses',[.16,-.80,.30]],['Micro inset 500x',[1.66,-.28,.66]]]);
 return {t:'Coronary veins and the coronary sinus',s:'Posterior-inferior view on a faint heart outline | blue = veins, cyan = ostium and micro inset (enlarged about 500x), green = drainage arrows | schematic, not to scale',
  rd:6.4,rm:8.6,cam:[-1.2,.30],tg:[.1,-.30,-.15]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Coronary veins and the coronary sinus (schematic)','hv12',0x3a66b8,'Coronary sinus, great/middle/small cardiac veins, Marshall vein, Thebesian veins, territories, micro inset');
}
HeartReg.define(ROWS);
})();
