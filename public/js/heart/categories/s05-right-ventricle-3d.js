/* Human Atlas - HEART SCENE 05: Right ventricle (schematic 3D, educational, not to scale; validation pending).
   Crescent chamber opened to show inlet / trabeculated / outlet portions, the smooth infundibulum and conus,
   the supraventricular crest, septomarginal trabecula and moderator band, papillary muscles with chordae.
   Registers EYX.N.hv05 + a Library card; marks the category-05 rows as status 'm' with node hv05. */
(function(){
if(!window.HeartReg)return;
const NODE="hv05";
const ROWS=[
{"id": "h05-inlet-portion", "status": "m", "info": "The smooth inflow part of the right ventricle just below the tricuspid valve, where blood enters from the right atrium.", "tags": ["ventricle", "inflow"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-trabeculated-portion", "status": "m", "info": "The middle part of the right ventricle, whose wall is raised into muscular ridges and bands giving it a rough inner surface.", "tags": ["ventricle", "trabeculae"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-outlet-portion", "status": "m", "info": "The smooth funnel-shaped upper part of the right ventricle that leads to the pulmonary valve and carries no trabeculae.", "tags": ["ventricle", "outflow"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-infundibulum", "status": "m", "info": "The funnel-shaped smooth outflow part of the right ventricle that supports the pulmonary valve.", "tags": ["ventricle", "outflow"], "parent": "h05-outlet-portion", "node": "hv05"},
{"id": "h05-conus-arteriosus", "status": "m", "info": "The conical upper end of the right ventricular outflow tract, just below the pulmonary valve.", "tags": ["ventricle", "outflow"], "parent": "h05-infundibulum", "node": "hv05"},
{"id": "h05-supraventricular-crest", "status": "m", "info": "The thick muscular ridge that separates the inflow and outflow parts of the right ventricle, above the septal band.", "tags": ["muscle", "right-ventricle"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-septomarginal-trabecula", "status": "m", "info": "A muscular bundle running from the septum to the anterior wall of the right ventricle, of which the moderator band forms the lower part.", "tags": ["muscle", "trabeculae"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-moderator-band", "status": "m", "info": "A muscular band crossing the right ventricular cavity from the septum to the anterior wall, carrying part of the right bundle branch.", "tags": ["muscle", "conduction"], "parent": "h05-septomarginal-trabecula", "node": "hv05"},
{"id": "h05-trabeculae-carneae-right-ventricle", "status": "m", "info": "Irregular muscular ridges and columns projecting from the inner wall of the right ventricle, coarser and more numerous than on the left.", "tags": ["muscle", "trabeculae"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-anterior-papillary-muscle-right-ventricle", "status": "m", "info": "The largest papillary muscle of the right ventricle, arising from the anterior wall and sending chordae to the tricuspid leaflets.", "tags": ["muscle", "papillary"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-posterior-papillary-muscle-right-ventricle", "status": "m", "info": "A papillary muscle on the inferior wall of the right ventricle that anchors chordae to the posterior and septal tricuspid leaflets.", "tags": ["muscle", "papillary"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-septal-papillary-muscle", "status": "m", "info": "Small or multiple papillary muscles on the septal wall of the right ventricle, sometimes absent, that hold the septal tricuspid leaflet.", "tags": ["muscle", "papillary"], "parent": "h05-right-ventricular-septal-wall", "node": "hv05"},
{"id": "h05-chordae-tendineae-right-ventricle", "status": "m", "info": "Tendinous cords from the right ventricular papillary muscles that attach to the tricuspid leaflets and stop them turning back.", "tags": ["valve", "right-heart"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-apex", "status": "m", "info": "The lowest part of the right ventricle, which usually does not reach the true apex of the heart because the left ventricle forms it.", "tags": ["ventricle", "apex"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-outflow-tract", "status": "m", "info": "The route from the right ventricle to the pulmonary trunk, smooth-walled and bounded by the septum and the supraventricular crest.", "tags": ["ventricle", "outflow"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-inlet", "status": "m", "info": "The part of the right ventricle that receives blood through the tricuspid valve, lying below and behind the outflow tract.", "tags": ["ventricle", "inflow"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-septal-wall", "status": "m", "info": "The medial wall of the right ventricle, formed by the interventricular septum, which bulges into the cavity and carries conducting fibres.", "tags": ["wall", "septum"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-free-wall", "status": "m", "info": "The anterior and inferior wall of the right ventricle, thinner than the left ventricular wall and lined by coarse trabeculae.", "tags": ["wall", "right-ventricle"], "parent": "h05-right-ventricular-cavity", "node": "hv05"},
{"id": "h05-right-ventricular-myocardium", "status": "m", "info": "The muscle of the right ventricle, about a third as thick as the left, arranged in two layers that spiral around the cavity.", "tags": ["myocardium", "right-ventricle"], "parent": "h05-right-ventricular-cavity", "node": "hv05"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Right ventricle: inlet, trabeculae and outflow',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const shell=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,24,18),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const patch=(sx,sy,sz,p0,pl,t0,tl,col,x,y,z,Q,op,rot)=>ad(new T.SphereGeometry(1,22,12,p0,pl,t0,tl),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const cone=(r,h,col,x,y,z,Q,rot,op)=>ad(new T.ConeGeometry(r,h,14,1),col,x,y,z,{op:op||.95,r:rot},Q);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,9,34),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 /* wall layers (myocardium inside epicardial outline, cavity inside that) */
 const Pmy=P('Right ventricular myocardium','h05-right-ventricular-myocardium',1);
 shell(-.24,-.55,.34,.50,.78,.48,0xe8908a,Pmy,.16,[0,0,.10]);
 const Pfw=P('Right ventricular free wall','h05-right-ventricular-free-wall',1);
 patch(.50,.78,.48,-Math.PI*.15,Math.PI*.62,Math.PI*.20,Math.PI*.62,0xd87a72,-.20,-.55,.38,Pfw,.42,[0,0,.10]);
 const Psw=P('Right ventricular septal wall','h05-right-ventricular-septal-wall',1);
 patch(.44,.72,.44,Math.PI*.55,Math.PI*.40,Math.PI*.22,Math.PI*.58,0xc06a8a,.02,-.58,.30,Psw,.42,[0,0,.10]);
 /* three functional portions */
 const Pin=P('Inlet portion','h05-inlet-portion',1);
 patch(.44,.60,.42,0,Math.PI*2,Math.PI*.10,Math.PI*.22,0xf0b08a,-.24,-.22,.32,Pin,.5,[0,0,.10]);
 const Ptr=P('Trabeculated portion','h05-trabeculated-portion',1);
 shell(-.26,-.82,.34,.38,.42,.36,0xd88a8a,Ptr,.34,[0,0,.10]);
 const Pout=P('Outlet portion','h05-outlet-portion',1);
 patch(.40,.44,.36,0,Math.PI*2,Math.PI*.02,Math.PI*.26,0xf2b894,-.25,.02,.34,Pout,.45,[0,0,.10]);
 const Prvo=P('Right ventricular outflow tract','h05-right-ventricular-outflow-tract',1);
 tb([[-.20,-.10,.34],[-.24,.18,.36],[-.28,.44,.34]],.15,0xf2c0a0,Prvo,.4);
 /* smooth outflow funnel: infundibulum outside, conus arteriosus as the narrower tube at the valve */
 const Pinf=P('Infundibulum','h05-infundibulum',1);
 ad(new T.CylinderGeometry(.11,.17,.44,20,1,true),0xf6cba8,-.26,.20,.34,{op:.55,r:[.10,0,.08]},Pinf);
 const Pcon=P('Conus arteriosus','h05-conus-arteriosus',1);
 ad(new T.CylinderGeometry(.095,.13,.26,20,1,true),0xf8d8bc,-.275,.42,.335,{op:.7,r:[.10,0,.08]},Pcon);
 /* crest and the two named trabeculae */
 const Pcrest=P('Supraventricular crest','h05-supraventricular-crest',1);
 tb([[-.52,.06,.26],[-.34,.12,.34],[-.16,.16,.38],[-.04,.20,.34]],.036,0xe0a060,Pcrest,.95);
 const Psm=P('Septomarginal trabecula','h05-septomarginal-trabecula',1);
 tb([[-.02,-.30,.26],[-.06,-.70,.32],[-.10,-1.10,.32]],.030,0xd89050,Psm,.95);
 const Pmb=P('Moderator band','h05-moderator-band',1);
 tb([[-.06,-.86,.30],[-.22,-.92,.40],[-.38,-.96,.44]],.026,0xe8a868,Pmb,.95);
 /* trabeculae carneae as a set of short ridges on the free wall */
 const Ptc=P('Trabeculae carneae (right ventricle)','h05-trabeculae-carneae-right-ventricle',1);
 [[-.42,-.60,.44],[-.36,-.78,.46],[-.46,-.92,.42],[-.30,-1.06,.44],[-.50,-1.04,.36],[-.34,-.44,.46]].forEach(q=>{
  tb([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.10,q[2]-.05],[q[0]-.02,q[1]-.20,q[2]-.08]],.016,0xf0b090,Ptc,.95)});
 /* papillary muscles and their chordae */
 const Pam=P('Anterior papillary muscle (right ventricle)','h05-anterior-papillary-muscle-right-ventricle',1);
 cone(.07,.28,0xe8a070,-.42,-.50,.44,Pam,[.25,0,.30]);
 const Ppm=P('Posterior papillary muscle (right ventricle)','h05-posterior-papillary-muscle-right-ventricle',0);
 cone(.06,.24,0xdc9060,-.48,-.34,.16,Ppm,[-.15,0,-.30]);
 const Pspm=P('Septal papillary muscle','h05-septal-papillary-muscle',0);
 cone(.055,.22,0xd08050,-.06,-.40,.34,Pspm,[.10,0,.15]);
 const Pch=P('Chordae tendineae (right ventricle)','h05-chordae-tendineae-right-ventricle',1);
 [[-.42,-.36,.44],[-.46,-.30,.24],[-.06,-.28,.34]].forEach(q=>{
  tb([[q[0],q[1],q[2]],[q[0]+.02,q[1]+.12,q[2]-.04],[q[0]+.04,q[1]+.22,q[2]-.06]],.012,0xf8e8d0,Pch,.95)});
 /* apex and the tricuspid inlet ring */
 const Pap=P('Right ventricular apex','h05-right-ventricular-apex',1);
 cone(.05,.14,0xe87070,-.16,-1.44,.30,Pap,[Math.PI,0,0]);
 const Pinl=P('Right ventricular inlet (orifice)','h05-right-ventricular-inlet',0);
 ringAt(.30,.03,0xd8b25a,-.44,-.12,.22,Pinl,[-.06,0,0]);
 lb([['Free wall',[-.62,-.55,.58]],['Septal wall',[.10,-.60,.44]],['Inlet portion',[-.34,.02,.46]],['Outlet portion',[-.10,.14,.42]],['Outflow tract',[-.06,.34,.46]],
  ['Trabeculated portion',[-.44,-.86,.52]],['Infundibulum',[-.42,.24,.46]],
  ['Conus arteriosus',[-.40,.56,.40]],['Supraventricular crest',[-.34,.24,.42]],['Septomarginal trabecula',[.06,-.70,.36]],
  ['Moderator band',[-.26,-1.04,.46]],['Anterior papillary',[-.56,-.44,.50]],['Chordae',[-.40,-.20,.34]],
  ['Apex',[-.16,-1.58,.30]]]);
 return {t:'Right ventricle: inlet, trabeculae and outflow',s:'Anterior wall opened, viewed from the front-left | pale tubes = smooth outflow funnel, ridges = trabeculae, cones = papillary muscles | schematic, not to scale',
  rd:5.2,rm:7.0,cam:[-1.25,.30],tg:[-.25,-.45,.3]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Right ventricle: inlet, trabeculae and outflow (schematic)','hv05',0xd87a72,'Inlet, trabeculated and outlet portions, infundibulum, crest, moderator band, papillary muscles');
}
HeartReg.define(ROWS);
})();
