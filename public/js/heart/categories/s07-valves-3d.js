/* Human Atlas - HEART SCENE 07: Cardiac valves (schematic 3D, educational, not to scale; validation pending).
   Four valves in their fibrous-skeleton relationship: annuli as rings, AV leaflets as hanging curtains,
   semilunar cusps as pockets, commissures, plus coaptation / opening / closing diagram elements.
   Registers EYX.N.hv07 + a Library card; marks the category-07 rows as status 'm' with node hv07. */
(function(){
if(!window.HeartReg)return;
const NODE="hv07";
const ROWS=[
{"id": "h07-anterior-tricuspid-leaflet", "status": "m", "info": "The largest tricuspid leaflet, hanging down from the annulus between the inflow and outflow parts of the right ventricle.", "tags": ["valve", "leaflet"], "parent": "h07-tricuspid-valve", "node": "hv07"},
{"id": "h07-posterior-tricuspid-leaflet", "status": "m", "info": "The tricuspid leaflet attached to the inferior part of the annulus, often with scalloped edges, and receiving chordae from the posterior papillary muscle.", "tags": ["valve", "leaflet"], "parent": "h07-tricuspid-valve", "node": "hv07"},
{"id": "h07-septal-tricuspid-leaflet", "status": "m", "info": "The tricuspid leaflet attached to the septal wall near the membranous septum and the AV node; it is the least mobile of the three.", "tags": ["valve", "leaflet"], "parent": "h07-tricuspid-valve", "node": "hv07"},
{"id": "h07-tricuspid-annulus", "status": "m", "info": "The fibrous ring at the junction of the right atrium and right ventricle, to which the three tricuspid leaflets are attached.", "tags": ["valve", "annulus"], "parent": "h07-tricuspid-valve", "node": "hv07"},
{"id": "h07-anterior-mitral-leaflet", "status": "m", "info": "The larger, sail-like mitral leaflet attached to the aortic root; it separates the inflow of the left ventricle from its outflow.", "tags": ["valve", "leaflet"], "parent": "h07-mitral-valve", "node": "hv07"},
{"id": "h07-posterior-mitral-leaflet", "status": "m", "info": "The narrower mitral leaflet attached to the posterior annulus, usually divided into three scallops and less mobile than the anterior one.", "tags": ["valve", "leaflet"], "parent": "h07-mitral-valve", "node": "hv07"},
{"id": "h07-mitral-annulus", "status": "m", "info": "The fibrous ring around the left atrioventricular opening that gives attachment to the mitral leaflets and is part of the fibrous skeleton.", "tags": ["valve", "annulus"], "parent": "h07-mitral-valve", "node": "hv07"},
{"id": "h07-right-coronary-cusp", "status": "m", "info": "The aortic valve cusp that lies anteriorly and holds the origin of the right coronary artery in its sinus.", "tags": ["valve", "cusp"], "parent": "h07-aortic-valve", "node": "hv07"},
{"id": "h07-left-coronary-cusp", "status": "m", "info": "The aortic cusp on the left from whose sinus the left coronary artery arises, lying close to the pulmonary trunk.", "tags": ["valve", "cusp"], "parent": "h07-aortic-valve", "node": "hv07"},
{"id": "h07-non-coronary-cusp", "status": "m", "info": "The aortic cusp lying posteriorly and to the right, with no coronary artery arising from it, next to the interatrial septum.", "tags": ["valve", "cusp"], "parent": "h07-aortic-valve", "node": "hv07"},
{"id": "h07-aortic-valve-commissures", "status": "m", "info": "The three lines where neighbouring aortic cusps meet the wall of the aortic root, along which the cusps are attached.", "tags": ["valve", "commissure"], "parent": "h07-aortic-valve", "node": "hv07"},
{"id": "h07-aortic-valve-annulus", "status": "m", "info": "The ring of fibrous tissue at the base of the aortic root to which the aortic cusps are attached in a crown-like line.", "tags": ["valve", "annulus"], "parent": "h07-aortic-valve", "node": "hv07"},
{"id": "h07-anterior-pulmonary-cusp", "status": "m", "info": "The pulmonary valve cusp lying most anteriorly, nearest the sternum; the pulmonary valve has three similar semilunar cusps.", "tags": ["valve", "cusp"], "parent": "h07-pulmonary-valve", "node": "hv07"},
{"id": "h07-right-pulmonary-cusp", "status": "m", "info": "The pulmonary cusp placed to the right and slightly behind the anterior cusp, related to the aortic root.", "tags": ["valve", "cusp"], "parent": "h07-pulmonary-valve", "node": "hv07"},
{"id": "h07-left-pulmonary-cusp", "status": "m", "info": "The pulmonary cusp on the left side of the pulmonary valve, lying close to the left auricle and the left coronary artery.", "tags": ["valve", "cusp"], "parent": "h07-pulmonary-valve", "node": "hv07"},
{"id": "h07-pulmonary-valve-annulus", "status": "m", "info": "The fibrous ring at the junction of the right ventricular outflow tract and the pulmonary trunk, to which the three pulmonary cusps attach.", "tags": ["valve", "annulus"], "parent": "h07-pulmonary-valve", "node": "hv07"},
{"id": "h07-valve-coaptation", "status": "m", "info": "The meeting of the leaflet edges or cusp margins when a valve closes, forming a seal that prevents backflow.", "tags": ["valve", "function"], "node": "hv07"},
{"id": "h07-valve-opening-geometry", "status": "m", "info": "The shape the valve takes when open: the mitral opening is roughly oval, the aortic and pulmonary openings roughly triangular, and the tricuspid opening large.", "tags": ["valve", "geometry"], "node": "hv07"},
{"id": "h07-valve-closing-geometry", "status": "m", "info": "The shape a valve takes when closed, with leaflets folding against each other and semilunar cusps meeting in the middle of the vessel.", "tags": ["valve", "geometry"], "node": "hv07"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.HeartReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
EYX.N[NODE]=['Cardiac valves: annuli, leaflets and cusps',c=>{
 const {sp,tb,dc,lb,ad}=c,EG=c.EG;
 const P=(name,id,chip)=>{const q=part(name,info(id)||name,chip===undefined?0:chip);q._id=id;return q};
 /* annulus ring in the horizontal plane */
 const ring=(x,y,z,R,tube,col,part_,tilt)=>{const m=ad(new T.TorusGeometry(R,tube,10,40),col,x,y,z,{op:.95,r:[-Math.PI/2+(tilt||0),0,0]},part_);return m};
 /* AV leaflet: open conical sector hanging from the annulus */
 const curtain=(x,y,z,R,drop,a0,a1,col,part_,tilt,op)=>{
  const mid=(a0+a1)/2,ox=Math.cos(mid)*R*.34,oz=Math.sin(mid)*R*.34;
  ad(new T.CylinderGeometry(R*.94,R*.5,drop,12,2,true,a0,a1-a0),col,x+ox,y,z+oz,{op:op||.9,r:[Math.PI+(tilt||0),0,0]},part_)};
 /* semilunar cusp: pocket-shaped patch of a sphere */
 const pocket=(x,y,z,R,a0,span,col,part_,tilt,ry)=>{
  ad(new T.SphereGeometry(1,16,10,a0,span,Math.PI*.34,Math.PI*.42),col,x,y,z,{op:.92,s:[R,R*.85,R*.9],r:[tilt||0,ry||0,0]},part_)};
 /* arrow for the diagram rows */
 const arrow=(pts,col,part_,rad)=>{
  tb(pts,rad||.02,col,part_,.95);
  const e=pts[pts.length-1],b=pts[pts.length-2],dx=e[0]-b[0],dy=e[1]-b[1],dz=e[2]-b[2],L=Math.hypot(dx,dy,dz)||1;
  ad(new T.ConeGeometry(rad*3.4,rad*9,10),col,e[0],e[1],e[2],{op:.95,r:[Math.atan2(Math.hypot(dx,dz),dy),0,0]},part_);
  return L};
 /* fibrous skeleton context (no catalogue row) */
 const Pf=part('Fibrous skeleton (context)','Dense collagen ring that anchors the four annuli and electrically separates atria from ventricles. Educational schematic.',0);
 ad(new T.TorusGeometry(1.02,.05,8,48),0xe8dcc0,0,0,0,{op:.5,r:[-Math.PI/2,0,0]},Pf);
 ad(new T.CylinderGeometry(.98,.98,.05,40,1,true),0xe8dcc0,0,-.06,0,{op:.28},Pf);

 /* ---- tricuspid valve (right AV) ---- */
 const TR=[-.55,-.12,.2],PtA=P('Tricuspid annulus','h07-tricuspid-annulus',1);
 ring(TR[0],TR[1],TR[2],.42,.045,0xd8b25a,PtA,.10);
 const Pt1=P('Anterior tricuspid leaflet','h07-anterior-tricuspid-leaflet',1);
 curtain(TR[0],TR[1]-.16,TR[2],.42,.32,-0.5,1.5,0xf0a24a,Pt1,.10);
 const Pt2=P('Posterior tricuspid leaflet','h07-posterior-tricuspid-leaflet',0);
 curtain(TR[0],TR[1]-.16,TR[2],.42,.30,1.7,3.4,0xe88a3a,Pt2,.10);
 const Pt3=P('Septal tricuspid leaflet','h07-septal-tricuspid-leaflet',1);
 curtain(TR[0],TR[1]-.16,TR[2],.40,.26,3.6,4.8,0xd87a2a,Pt3,.10);

 /* ---- mitral valve (left AV) ---- */
 const MI=[.38,-.04,-.12],PmA=P('Mitral annulus','h07-mitral-annulus',1);
 ring(MI[0],MI[1],MI[2],.36,.045,0xc9d86a,PmA,-.12);
 const Pm1=P('Anterior mitral leaflet','h07-anterior-mitral-leaflet',1);
 curtain(MI[0],MI[1]-.17,MI[2],.36,.36,-0.6,2.2,0xa8e06a,Pm1,-.12);
 const Pm2=P('Posterior mitral leaflet','h07-posterior-mitral-leaflet',0);
 curtain(MI[0],MI[1]-.15,MI[2],.36,.26,2.4,5.6,0x8ec84a,Pm2,-.12);

 /* ---- aortic valve ---- */
 const AO=[.12,.42,-.02],PaA=P('Aortic valve annulus','h07-aortic-valve-annulus',1);
 ring(AO[0],AO[1],AO[2],.27,.035,0xd85a5a,PaA,.02);
 const Pa1=P('Right coronary cusp','h07-right-coronary-cusp',1);
 pocket(AO[0]-.10,AO[1]+.09,AO[2]+.10,.26,0,Math.PI*.55,0xf27a7a,Pa1,-.1,-.35);
 const Pa2=P('Left coronary cusp','h07-left-coronary-cusp',0);
 pocket(AO[0]+.12,AO[1]+.09,AO[2]-.02,.26,Math.PI*.7,Math.PI*.55,0xe85a5a,Pa2,-.1,.5);
 const Pa3=P('Non-coronary cusp','h07-non-coronary-cusp',1);
 pocket(AO[0]-.02,AO[1]+.09,AO[2]-.14,.26,Math.PI*1.4,Math.PI*.55,0xd84a4a,Pa3,-.1,2.4);
 const PaC=P('Aortic valve commissures','h07-aortic-valve-commissures',0);
 [[AO[0]-.22,AO[1]+.06,AO[2]-.12],[AO[0]+.24,AO[1]+.06,AO[2]+.02],[AO[0]+.02,AO[1]+.06,AO[2]+.24]].forEach(p=>{
  ad(new T.CylinderGeometry(.014,.02,.22,8),0xffe0e0,p[0],p[1],p[2],{op:.95,r:[0,0,0]},PaC)});

 /* ---- pulmonary valve ---- */
 const PU=[-.28,.58,.3],PpA=P('Pulmonary valve annulus','h07-pulmonary-valve-annulus',1);
 ring(PU[0],PU[1],PU[2],.25,.033,0x6a9ad8,PpA,.28);
 const Pp1=P('Anterior pulmonary cusp','h07-anterior-pulmonary-cusp',1);
 pocket(PU[0],PU[1]+.08,PU[2]+.12,.24,0,Math.PI*.6,0x9ac0f0,Pp1,.28,0);
 const Pp2=P('Right pulmonary cusp','h07-right-pulmonary-cusp',0);
 pocket(PU[0]-.13,PU[1]+.08,PU[2]-.06,.24,Math.PI*.75,Math.PI*.6,0x7aa8e8,Pp2,.28,-.6);
 const Pp3=P('Left pulmonary cusp','h07-left-pulmonary-cusp',0);
 pocket(PU[0]+.13,PU[1]+.08,PU[2]-.06,.24,Math.PI*1.5,Math.PI*.6,0x5a88d8,Pp3,.28,.7);

 /* ---- diagram rows: coaptation, opening, closing ---- */
 const Pco=P('Valve coaptation','h07-valve-coaptation',1);
 [[-.55,-.30,.2,.30],[.38,-.22,-.12,.24]].forEach(q=>{
  ad(new T.CylinderGeometry(.012,.012,q[3]*2,8),0xffffff,q[0],q[1],q[2],{op:.95,r:[0,0,Math.PI/2]},Pco);
  ad(new T.TorusGeometry(q[3],.008,6,24),0xffffff,q[0],q[1],q[2],{op:.6,r:[-Math.PI/2,0,0]},Pco)});
 const Pop=P('Valve opening geometry','h07-valve-opening-geometry',1);
 arrow([[.38,-.55,-.12],[.38,-.85,-.12],[.38,-1.05,-.12]],0x9ae06a,Pop,.022);
 ad(new T.TorusGeometry(.30,.014,8,32),0x9ae06a,.38,-.62,-.12,{op:.95,r:[-Math.PI/2,0,0]},Pop);
 ad(new T.TorusGeometry(.14,.012,8,26),0x9ae06a,.38,-.62,-.12,{op:.8,r:[-Math.PI/2,0,0]},Pop);
 const Pcl=P('Valve closing geometry','h07-valve-closing-geometry',0);
 arrow([[-.55,-.55,.2],[-.55,-.85,.2],[-.55,-1.05,.2]],0xf0a24a,Pcl,.022);
 ad(new T.ConeGeometry(.26,.30,16,1,true),0xf0a24a,-.55,-.72,.2,{op:.55,r:[Math.PI,0,0]},Pcl);

 /* axis line to read the four valves as one apparatus */
 ad(new T.CylinderGeometry(.006,.006,2.6,6),0x8a94a6,0,-.2,0,{op:.5,r:[0,0,Math.PI/2]},Pf);
 lb([['Tricuspid (right AV)',[-.95,.18,.2]],['Mitral (left AV)',[.72,.16,-.12]],['Aortic (central)',[.12,.92,-.02]],
  ['Pulmonary (anterior left)',[-.62,.92,.3]],['Coaptation line',[-.95,-.42,.2]],['Opening ring',[.38,-1.18,-.12]],
  ['Closing cone',[-.55,-1.18,.2]],['Fibrous skeleton',[0,.24,.9]]]);
 return {t:'Cardiac valves: annuli, leaflets and cusps',s:'View from the base, anterior at the bottom | rings = annuli, curtains = AV leaflets, pockets = semilunar cusps | schematic, not to scale',
  rd:5.6,rm:7.4,cam:[-1.15,.95],tg:[0,-.05,0]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Cardiac valves: leaflets and cusps (schematic)','hv07',0xc0394a,'Four annuli, AV curtains, semilunar cusps, commissures and opening/closing diagrams');
}
HeartReg.define(ROWS);
})();
