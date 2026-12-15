/* Human Atlas - HEART SCENE 08: Interatrial and interventricular septa (schematic 3D, educational, not to scale; validation pending).
   The septum as a curved panel: muscular part with its layers, inlet / trabecular / outlet regions, membranous part,
   AV septal region, surface landmarks, plus thickness and relationship diagram elements.
   Registers EYX.N.hv08 + a Library card; marks the category-08 rows as status 'm' with node hv08. */
(function(){
if(!window.HeartReg)return;
const NODE="hv08";
const ROWS=[
{"id": "h08-muscular-septum", "status": "m", "info": "The thick muscular part of the interventricular septum, making up most of it and carrying conducting fibres on its right side.", "tags": ["septum", "muscle"], "parent": "h08-interventricular-septum", "node": "hv08"},
{"id": "h08-membranous-septum", "status": "m", "info": "The small thin fibrous part of the interventricular septum just below the aortic valve, between the right atrium and the left ventricle.", "tags": ["septum", "fibrous"], "parent": "h08-interventricular-septum", "node": "hv08"},
{"id": "h08-atrioventricular-septal-region", "status": "m", "info": "The area where the lower interatrial septum meets the upper interventricular septum, containing the AV node and the bundle of His.", "tags": ["septum", "conduction"], "node": "hv08"},
{"id": "h08-inlet-septum", "status": "m", "info": "The part of the ventricular septum beneath the tricuspid and mitral valves, between the inlet portions of the two ventricles.", "tags": ["septum", "inlet"], "parent": "h08-muscular-septum", "node": "hv08"},
{"id": "h08-trabecular-septum", "status": "m", "info": "The central part of the ventricular septum, crossed on its right side by the septomarginal trabecula and the moderator band.", "tags": ["septum", "trabeculae"], "parent": "h08-muscular-septum", "node": "hv08"},
{"id": "h08-outlet-septum", "status": "m", "info": "The upper part of the ventricular septum that separates the aortic and pulmonary outflows, also called the infundibular septum.", "tags": ["septum", "outflow"], "parent": "h08-muscular-septum", "node": "hv08"},
{"id": "h08-septal-myocardium", "status": "m", "info": "The heart muscle within the interventricular septum, continuous with that of both ventricles and thicker toward the left side.", "tags": ["myocardium", "septum"], "parent": "h08-muscular-septum", "node": "hv08"},
{"id": "h08-septal-endocardium", "status": "m", "info": "The lining on each face of the septum; on the right side it is crossed by the right bundle branch.", "tags": ["endocardium", "septum"], "parent": "h08-interventricular-septum", "node": "hv08"},
{"id": "h08-septal-surface-landmarks", "status": "m", "info": "On the right, the septum shows the septomarginal trabecula and the membranous part; on the left it is smoother and bulges into the cavity.", "tags": ["landmark", "septum"], "parent": "h08-interventricular-septum", "node": "hv08"},
{"id": "h08-septal-thickness", "status": "m", "info": "The ventricular septum is thickest near its middle and thins toward the apex and the membranous part; it is about as thick as the left ventricular wall.", "tags": ["septum", "structure"], "parent": "h08-muscular-septum", "node": "hv08"},
{"id": "h08-septal-anatomical-relationships", "status": "m", "info": "The septum lies between the ventricles at an angle, related above to the aortic root and the membranous part and below to the apex.", "tags": ["septum", "relations"], "parent": "h08-interventricular-septum", "node": "hv08"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Septa: muscular, membranous and their regions',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 /* curved panel = sector of a cylinder; axis placed to the left so the panel sits at x~0 */
 const panel=(r,h,th0,thL,col,x,y,z,Q,op,rot)=>ad(new T.CylinderGeometry(r,r,h,26,1,true,th0,thL),col,x,y,z,{op:op,r:rot},Q);
 const AX=-.86;
 const Pmy=P('Muscular septum','h08-muscular-septum',1);
 panel(1.00,1.70,-.30,.62,0xd85860,AX,-.48,.16,Pmy,.30,[0,0,.10]);
 const Pmyp=P('Septal myocardium','h08-septal-myocardium',1);
 panel(.94,1.62,-.28,.58,0xe07078,AX+.02,-.50,.15,Pmyp,.5,[0,0,.10]);
 const Pen=P('Septal endocardium','h08-septal-endocardium',1);
 panel(.88,1.56,-.26,.54,0xf6c0c8,AX+.04,-.52,.14,Pen,.42,[0,0,.10]);
 /* three named regions down the panel */
 const Pout=P('Outlet septum','h08-outlet-septum',1);
 panel(.99,.42,-.26,.54,0xf0a860,AX,-.10,.16,Pout,.75,[0,0,.10]);
 const Pin=P('Inlet septum','h08-inlet-septum',1);
 panel(.985,.46,-.29,.57,0xf2c07a,AX-.004,-.52,.175,Pin,.75,[0,0,.10]);
 const Ptr=P('Trabecular septum','h08-trabecular-septum',1);
 panel(.99,.80,-.32,.60,0xe89868,AX,-.92,.16,Ptr,.72,[0,0,.10]);
 /* membranous part and AV septal region */
 const Pmb=P('Membranous septum','h08-membranous-septum',1);
 ad(new T.BoxGeometry(.05,.16,.20),0xf0e8d0,.10,.24,.02,{op:.95,r:[0,0,.12]},Pmb);
 const Pav=P('Atrioventricular septal region','h08-atrioventricular-septal-region',1);
 ad(new T.BoxGeometry(.09,.20,.26),0xe8c8a0,.08,.06,-.02,{op:.7,r:[.1,0,.12]},Pav);
 /* surface landmarks on the right ventricular side */
 const Psl=P('Septal surface landmarks','h08-septal-surface-landmarks',1);
 [[.12,-.30,.10],[.10,-.62,.06],[.08,-.96,.10]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.10,q[2]+.05],[q[0]+.02,q[1]-.20,q[2]-.02]],.016,0xffd0c0,Psl,.95)});
 /* thickness diagram: bracket across the septum with a double arrow */
 const Pth=P('Septal thickness','h08-septal-thickness',1);
 tb([[-.06,-1.28,.30],[-.06,-1.28,.06],[.22,-1.28,.02]],.012,0xffffff,Pth,.95);
 tb([[.02,-1.34,.28],[.02,-1.34,.02]],.010,0xffffff,Pth,.95);
 tb([[.02,-1.31,.15],[.02,-1.37,.15]],.008,0xffffff,Pth,.95);
 ad(new T.ConeGeometry(.022,.06,8),0xffffff,.02,-1.28,.15,{op:.95,r:[Math.PI,0,0]},Pth);
 ad(new T.ConeGeometry(.022,.06,8),0xffffff,.02,-1.40,.15,{op:.95,r:[0,0,0]},Pth);
 /* relationship diagram: arrows to the aorta, AV node and bundle of His */
 const Prel=P('Septal anatomical relationships','h08-septal-anatomical-relationships',1);
 tb([[.10,.24,.02],[.26,.40,.02],[.34,.52,.0]],.012,0x8ad0ff,Prel,.95);
 tb([[.06,.10,-.02],[-.16,.10,-.06],[-.28,.10,-.08]],.012,0xffe08a,Prel,.95);
 tb([[.08,-.20,.02],[.24,-.30,.06],[.34,-.36,.08]],.012,0x9ae0a0,Prel,.95);
 ad(new T.ConeGeometry(.02,.05,8),0x8ad0ff,.34,.52,0,{op:.95,r:[.7,0,0]},Prel);
 ad(new T.ConeGeometry(.02,.05,8),0xffe08a,-.28,.10,-.08,{op:.95,r:[0,0,1.57]},Prel);
 ad(new T.ConeGeometry(.02,.05,8),0x9ae0a0,.34,-.36,.08,{op:.95,r:[-.7,0,0]},Prel);
 lb([['Muscular septum',[.34,-.52,.42]],['Septal myocardium',[-.30,-.52,.42]],['Septal endocardium',[.34,-.90,.30]],
  ['Outlet septum',[.34,-.02,.30]],['Inlet septum',[.34,-.42,.34]],['Trabecular septum',[.34,-.90,.40]],
  ['Membranous septum',[.34,.30,.10]],['AV septal region',[.30,.10,-.26]],['Surface landmarks',[.40,-.60,.20]],
  ['Thickness bracket',[-.30,-1.34,.24]],['Relationships',[.46,.56,.02]]]);
 return {t:'Septa: muscular, membranous and their regions',s:'Right ventricular side of the septum, anterior to the right | nested curved panels = myocardium and endocardium, colours = regions, white bracket = thickness | schematic, not to scale',
  rd:5.0,rm:6.8,cam:[-1.25,.30],tg:[.05,-.5,.15]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Septa: muscular, membranous and their regions (schematic)','hv08',0xd85860,'Muscular and membranous septum, inlet/trabecular/outlet regions, layers, thickness and relationships');
}
HeartReg.define(ROWS);
})();
