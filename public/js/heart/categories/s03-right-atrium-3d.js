/* Human Atlas - HEART SCENE 03: Right atrium (schematic 3D, educational, not to scale; validation pending).
   Wall and appendage as nested shells, pectinate ridges, crista/sulcus terminalis, septal fossa ovalis with limbus,
   venous openings as rings with their valves, Koch triangle as an outlined diagram.
   Registers EYX.N.hv03 + a Library card; marks the category-03 rows as status 'm' with node hv03. */
(function(){
if(!window.HeartReg)return;
const NODE="hv03";
const ROWS=[
{"id": "h03-right-auricle", "status": "m", "info": "The ear-shaped pouch of the right atrium that overlaps the root of the aorta; its inner surface is raised into pectinate muscles.", "tags": ["chamber", "auricle"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-sinus-venarum", "status": "m", "info": "The smooth-walled posterior part of the right atrium into which the superior vena cava, inferior vena cava and coronary sinus open.", "tags": ["chamber", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-pectinate-muscles", "status": "m", "info": "Ridge-like bundles of muscle on the inner surface of the right auricle that give it a comb-like appearance.", "tags": ["muscle", "auricle"], "parent": "h03-right-auricle", "node": "hv03"},
{"id": "h03-crista-terminalis", "status": "m", "info": "The vertical muscular ridge on the inner wall of the right atrium that separates the smooth sinus venarum behind from the pectinate part in front.", "tags": ["muscle", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-sulcus-terminalis", "status": "m", "info": "The shallow groove on the outer surface of the right atrium that marks the line of the crista terminalis inside.", "tags": ["groove", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-fossa-ovalis", "status": "m", "info": "The oval depression on the septal wall of the right atrium, the remnant of the foramen ovale that carried blood before birth.", "tags": ["septum", "fetal-remnant"], "parent": "h03-interatrial-septum", "node": "hv03"},
{"id": "h03-limbus-of-fossa-ovalis", "status": "m", "info": "The raised muscular rim around the fossa ovalis, forming its upper, lower and left margins.", "tags": ["septum", "landmark"], "parent": "h03-fossa-ovalis", "node": "hv03"},
{"id": "h03-interatrial-septum", "status": "m", "info": "The wall between the right and left atria; its right surface shows the fossa ovalis and its left surface the flap-like valve of the foramen ovale.", "tags": ["septum", "atrium"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-opening-of-svc", "status": "m", "info": "The wide opening of the superior vena cava in the upper part of the right atrium; it has no valve and directs blood downward and backward.", "tags": ["opening", "vein"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-opening-of-ivc", "status": "m", "info": "The opening of the inferior vena cava in the lower part of the right atrium, guarded by a fold of membrane called the Eustachian valve.", "tags": ["opening", "vein"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-opening-of-coronary-sinus", "status": "m", "info": "The opening of the coronary sinus in the lower part of the right atrium, between the inferior vena cava and the tricuspid opening, guarded by a thin valve.", "tags": ["opening", "vein"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-coronary-sinus-valve", "status": "m", "info": "A thin crescent-shaped fold, also called the valve of Thebesius, at the opening of the coronary sinus in the right atrium.", "tags": ["valve", "right-heart"], "parent": "h03-opening-of-coronary-sinus", "node": "hv03"},
{"id": "h03-eustachian-valve", "status": "m", "info": "A fold of endocardium at the opening of the inferior vena cava that in the fetus guides blood toward the foramen ovale.", "tags": ["valve", "fetal-remnant"], "parent": "h03-opening-of-ivc", "node": "hv03"},
{"id": "h03-thebesian-valves", "status": "m", "info": "Small valve-like folds at the openings of the smallest cardiac veins that drain heart muscle directly into the right atrium.", "tags": ["valve", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-right-atrioventricular-opening", "status": "m", "info": "The large oval opening between the right atrium and right ventricle, guarded by the tricuspid valve.", "tags": ["opening", "valve"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-right-atrial-wall", "status": "m", "info": "The wall of the right atrium, thin and muscular, with a smooth posterior part and a ridged appendage, and the interatrial septum as its medial wall.", "tags": ["wall", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-right-atrial-appendage", "status": "m", "info": "The pouch-like extension of the right atrium in front of the superior vena cava opening, whose inner surface is ridged by pectinate muscles.", "tags": ["chamber", "appendage"], "parent": "h03-right-auricle", "node": "hv03"},
{"id": "h03-intervenous-tubercle", "status": "m", "info": "A small rounded ridge on the inner wall of the right atrium between the openings of the two venae cavae, prominent in the fetus.", "tags": ["landmark", "right-heart"], "parent": "h03-right-atrial-chamber", "node": "hv03"},
{"id": "h03-koch-triangle", "status": "m", "info": "The small triangle in the right atrium bounded by the tricuspid opening, the coronary sinus opening and the tendon of Todaro, where the AV node lies.", "tags": ["landmark", "conduction"], "parent": "h03-right-atrial-chamber", "node": "hv03"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Right atrium: wall, appendage and openings',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const shell=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,26,18),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const disc=(r,col,x,y,z,Q,op,rot)=>ad(new T.CircleGeometry(r,30),col,x,y,z,{op:op||.9,r:rot},Q);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,10,38),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 const sheet=(rt,rb,h,a0,a1,col,x,y,z,Q,rot,op)=>ad(new T.CylinderGeometry(rt,rb,h,14,1,true,a0,a1-a0),col,x,y,z,{op:op||.9,r:rot},Q);

 /* wall + cavity as nested shells (never the same centre or radius) */
 const Pw=P('Right atrial wall','h03-right-atrial-wall',1);
 shell(-.50,.36,.14,.50,.55,.46,0x6a8ac0,Pw,.20);
 const Pc=part('Right atrial cavity (context)','Open chamber that receives the SVC, IVC and coronary sinus and ends at the tricuspid orifice. Educational schematic.',0);
 shell(-.50,.34,.12,.44,.49,.40,0x9ac0e8,Pc,.16);
 /* smooth posterior part vs trabeculated appendage */
 const Ps=P('Sinus venarum','h03-sinus-venarum',1);
 shell(-.72,.42,-.02,.26,.40,.28,0x8ab0e0,Ps,.42);
 const Pa=P('Right auricle','h03-right-auricle',1);
 shell(-.58,.66,.40,.17,.26,.15,0xf0a24a,Pa,.55,[.5,0,-.35]);
 const Pg=P('Right atrial appendage','h03-right-atrial-appendage',0);
 shell(-.55,.64,.36,.13,.21,.12,0xf6c07a,Pg,.85,[.5,0,-.35]);
 /* pectinate ridges inside the appendage and anterior wall */
 const Pp=P('Pectinate muscles','h03-pectinate-muscles',1);
 [[-.62,.80,.40],[-.55,.74,.44],[-.48,.70,.46],[-.60,.58,.46],[-.52,.54,.48],[-.44,.52,.44]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.06,q[1]-.10,q[2]-.06],[q[0]+.02,q[1]-.20,q[2]-.12]],.016,0xf6d0a0,Pp,.95)});
 /* crista terminalis ridge and the groove that marks it outside */
 const Pct=P('Crista terminalis','h03-crista-terminalis',1);
 tb([[-.94,.78,.30],[-.99,.55,.16],[-.98,.30,.04],[-.90,.04,-.04]],.035,0xe8c88a,Pct,.95);
 const Pst=P('Sulcus terminalis','h03-sulcus-terminalis',0);
 tb([[-1.00,.80,.32],[-1.05,.55,.18],[-1.04,.30,.05],[-.96,.02,-.03]],.014,0xb89a68,Pst,.9);
 /* interatrial septum with fossa ovalis and its limbus */
 const Pis=P('Interatrial septum','h03-interatrial-septum',1);
 ad(new T.CylinderGeometry(.40,.40,.06,30,1,false),0xc8d4e8,-.06,.40,-.06,{op:.35,r:[0,0,Math.PI/2]},Pis);
 const Pfo=P('Fossa ovalis','h03-fossa-ovalis',1);
 disc(.15,0x5a7aa8,-.005,.36,-.02,Pfo,.85,[0,Math.PI/2,0]);
 const Plim=P('Limbus of fossa ovalis','h03-limbus-of-fossa-ovalis',0);
 ad(new T.TorusGeometry(.17,.022,8,32),0xe0e8f4,-.01,.36,-.02,{op:.95,r:[0,Math.PI/2,0]},Plim);
 /* venous openings: rings with their valves */
 const Psvc=P('Opening of SVC','h03-opening-of-svc',1);
 ringAt(.12,.018,0x4a7ab8,-.62,.86,.02,Psvc,[-.2,0,0]);
 const Pivc=P('Opening of IVC','h03-opening-of-ivc',1);
 ringAt(.13,.018,0x4a7ab8,-.56,.00,-.02,Pivc,[.15,0,0]);
 const Peu=P('Eustachian valve','h03-eustachian-valve',1);
 sheet(.12,.10,.14,0,Math.PI*.9,0xb8d0e8,-.56,.04,-.06,Peu,[Math.PI*.5,0,.2],.9);
 const Pcs=P('Opening of coronary sinus','h03-opening-of-coronary-sinus',1);
 ringAt(.07,.014,0x4a7ab8,-.34,.06,-.24,Pcs,[0,.6,0]);
 const Pcv=P('Coronary sinus valve','h03-coronary-sinus-valve',0);
 sheet(.07,.05,.10,0,Math.PI*.8,0xa8c4e0,-.34,.10,-.26,Pcv,[Math.PI*.55,0,.4],.9);
 const Ptv=P('Thebesian valves','h03-thebesian-valves',0);
 [[-.30,.04,-.20],[-.37,.03,-.27]].forEach(q=>{
  sheet(.03,.02,.05,0,Math.PI*.8,0x98b8d8,q[0],q[1],q[2],Ptv,[Math.PI*.5,0,.3],.9)});
 /* tubercle between the two caval openings, on the posterior wall */
 const Pit=P('Intervenous tubercle','h03-intervenous-tubercle',0);
 tb([[-.80,.44,-.16],[-.86,.36,-.20],[-.80,.28,-.16]],.03,0xd8c0a0,Pit,.95);
 /* right AV opening (tricuspid orifice) */
 const Pav=P('Right atrioventricular opening','h03-right-atrioventricular-opening',1);
 ringAt(.34,.04,0xd8b25a,-.46,-.14,.18,Pav,[-.06,0,0]);
 /* Koch triangle outlined between the AV node area, coronary sinus ostium and the septal leaflet */
 const Pk=P('Koch triangle','h03-koch-triangle',1);
 tb([[-.36,.02,-.22],[-.26,-.10,.02],[-.30,-.16,.16],[-.36,.02,-.22]],.016,0x7ae0a0,Pk,.95);
 disc(.028,0x7ae0a0,-.36,.02,-.22,Pk,.95,[0,0,0]);
 lb([['Right auricle',[-.90,.90,.42]],['Sinus venarum',[-1.02,.44,-.02]],['Crista terminalis',[-1.12,.66,.18]],
  ['Fossa ovalis',[.10,.50,-.02]],['SVC opening',[-.62,1.06,.02]],['IVC opening',[-.56,-.14,-.02]],
  ['Coronary sinus opening',[-.24,.02,-.36]],['Koch triangle',[-.20,-.22,.14]],['Tricuspid orifice',[-.46,-.30,.24]]]);
 return {t:'Right atrium: wall, appendage and openings',s:'Cut-away view, anterior wall removed | translucent blue = chamber, orange = trabeculated appendage, gold ridge = crista terminalis | schematic, not to scale',
  rd:5.4,rm:7.2,cam:[-1.2,.35],tg:[-.45,.25,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Right atrium: wall, appendage and openings (schematic)','hv03',0x4a7ab8,'Chamber shells, pectinate ridges, fossa ovalis, caval and coronary sinus openings, Koch triangle');
}
HeartReg.define(ROWS);
})();
