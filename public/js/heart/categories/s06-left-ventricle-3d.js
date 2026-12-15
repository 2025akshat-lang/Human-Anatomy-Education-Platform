/* Human Atlas - HEART SCENE 06: Left ventricle (schematic 3D, educational, not to scale; validation pending).
   Thick nested wall (endocardium, myocardium, epicardium), named wall regions, inlet and outlet with the aortic
   vestibule and outflow tract, papillary muscles with chordae, trabecular architecture, apex, aortic-mitral continuity.
   Registers EYX.N.hv06 + a Library card; marks the category-06 rows as status 'm' with node hv06. */
(function(){
if(!window.HeartReg)return;
const NODE="hv06";
const ROWS=[
{"id": "h06-left-ventricular-inlet", "status": "m", "info": "The inflow part of the left ventricle below the mitral valve, smooth-walled above the papillary muscles.", "tags": ["ventricle", "inflow"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-outlet", "status": "m", "info": "The smooth upper part of the left ventricle that leads to the aortic valve, bounded in front by the interventricular septum.", "tags": ["ventricle", "outflow"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-aortic-vestibule", "status": "m", "info": "The smooth-walled part of the left ventricle just below the aortic valve, also called the aortic outflow portion.", "tags": ["ventricle", "outflow"], "parent": "h06-left-ventricular-outlet", "node": "hv06"},
{"id": "h06-anterior-papillary-muscle-left-ventricle", "status": "m", "info": "A papillary muscle on the anterior wall of the left ventricle that anchors chordae to both mitral leaflets.", "tags": ["muscle", "papillary"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-posterior-papillary-muscle-left-ventricle", "status": "m", "info": "A papillary muscle on the inferior wall of the left ventricle, often with two heads, anchoring chordae to the mitral leaflets.", "tags": ["muscle", "papillary"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-chordae-tendineae-left-ventricle", "status": "m", "info": "Strong tendinous cords from the left ventricular papillary muscles to the mitral leaflets, thicker than those on the right side.", "tags": ["valve", "left-heart"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-trabeculae-carneae-left-ventricle", "status": "m", "info": "Fine muscular ridges on the inner wall of the left ventricle, forming a close network that is finer than in the right ventricle.", "tags": ["muscle", "trabeculae"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-apex", "status": "m", "info": "The pointed lower end of the left ventricle, which forms the true apex of the heart and has the thickest wall in it.", "tags": ["ventricle", "apex"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-free-wall", "status": "m", "info": "The outer wall of the left ventricle, made of thick spirally arranged muscle that generates the pressure for the systemic circulation.", "tags": ["wall", "left-ventricle"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-posterior-wall", "status": "m", "info": "The inferior and posterior part of the left ventricular wall, supplied mainly by the circumflex and right coronary arteries.", "tags": ["wall", "posterior"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-anterior-wall", "status": "m", "info": "The front wall of the left ventricle, supplied by branches of the left anterior descending artery.", "tags": ["wall", "anterior"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-lateral-wall", "status": "m", "info": "The side wall of the left ventricle facing the left lung, supplied mainly by obtuse marginal branches of the circumflex artery.", "tags": ["wall", "lateral"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-myocardium", "status": "m", "info": "The muscle of the left ventricle, the thickest in the heart, with fibres running in a spiral that twists the apex during contraction.", "tags": ["myocardium", "left-ventricle"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-endocardium", "status": "m", "info": "The smooth lining of the left ventricle, continuous with the mitral and aortic valves and with the endocardium of the left atrium.", "tags": ["endocardium", "left-ventricle"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-epicardium", "status": "m", "info": "The outer serous covering of the left ventricle, which carries coronary vessels and fat in its connective tissue.", "tags": ["epicardium", "left-ventricle"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-left-ventricular-outflow-tract", "status": "m", "info": "The path from the left ventricular cavity to the aortic valve, lying between the septum and the anterior mitral leaflet.", "tags": ["ventricle", "outflow"], "parent": "h06-left-ventricular-cavity", "node": "hv06"},
{"id": "h06-aortic-mitral-continuity", "status": "m", "info": "The fibrous continuity between the aortic and mitral valves, so that the anterior mitral leaflet lies directly below the aortic root.", "tags": ["valve", "fibrous-skeleton"], "parent": "h06-left-ventricular-outflow-tract", "node": "hv06"},
{"id": "h06-left-ventricular-trabecular-architecture", "status": "m", "info": "The arrangement of muscular ridges and clefts in the left ventricular wall, which is complex and varies between people.", "tags": ["muscle", "trabeculae"], "parent": "h06-left-ventricular-cavity", "node": "hv06"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Left ventricle: thick wall, inlet and outlet',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const shell=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,24,18),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const patch=(sx,sy,sz,p0,pl,t0,tl,col,x,y,z,Q,op,rot)=>ad(new T.SphereGeometry(1,22,12,p0,pl,t0,tl),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const cone=(r,h,col,x,y,z,Q,rot,op)=>ad(new T.ConeGeometry(r,h,14,1),col,x,y,z,{op:op||.95,r:rot},Q);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,9,34),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 const TILT=[0,0,.16];
 /* wall: three nested layers with different radii and centres */
 const Pep=P('Left ventricular epicardium','h06-left-ventricular-epicardium',1);
 shell(.33,-.62,.02,.47,.86,.45,0xf0a0a8,Pep,.10,TILT);
 const Pmy=P('Left ventricular myocardium','h06-left-ventricular-myocardium',1);
 shell(.34,-.62,.01,.43,.82,.41,0xd8505a,Pmy,.20,TILT);
 const Pen=P('Left ventricular endocardium','h06-left-ventricular-endocardium',1);
 shell(.355,-.615,.005,.34,.72,.32,0xf6c0c8,Pen,.32,TILT);
 /* named wall regions */
 const Pfree=P('Left ventricular free wall','h06-left-ventricular-free-wall',1);
 patch(.46,.84,.44,-Math.PI*.30,Math.PI*.70,Math.PI*.18,Math.PI*.64,0xe06870,.30,-.62,.03,Pfree,.40,TILT);
 const Plat=P('Left ventricular lateral wall','h06-left-ventricular-lateral-wall',0);
 patch(.44,.80,.42,Math.PI*.10,Math.PI*.55,Math.PI*.24,Math.PI*.50,0xd85c66,.40,-.60,.02,Plat,.40,TILT);
 const Pant=P('Left ventricular anterior wall','h06-left-ventricular-anterior-wall',1);
 patch(.42,.78,.40,-Math.PI*.55,Math.PI*.45,Math.PI*.26,Math.PI*.46,0xe8747c,.30,-.64,.12,Pant,.40,TILT);
 const Ppost=P('Left ventricular posterior wall','h06-left-ventricular-posterior-wall',1);
 patch(.42,.78,.40,Math.PI*.60,Math.PI*.45,Math.PI*.26,Math.PI*.46,0xc84c58,.28,-.66,-.10,Ppost,.40,TILT);
 /* inlet, outlet, vestibule, outflow tract */
 const Pin=P('Left ventricular inlet','h06-left-ventricular-inlet',1);
 patch(.40,.52,.38,0,Math.PI*2,Math.PI*.08,Math.PI*.20,0xf2a0a8,.33,-.24,.02,Pin,.45,TILT);
 const Pout=P('Left ventricular outlet','h06-left-ventricular-outlet',1);
 patch(.34,.34,.32,0,Math.PI*2,Math.PI*.02,Math.PI*.24,0xf6b8b0,.30,.02,.02,Pout,.45,TILT);
 const Pves=P('Aortic vestibule','h06-aortic-vestibule',1);
 ad(new T.CylinderGeometry(.13,.19,.30,20,1,true),0xf8c8c0,.24,.18,.0,{op:.55,r:[.06,0,.10]},Pves);
 const Plvot=P('Left ventricular outflow tract','h06-left-ventricular-outflow-tract',1);
 ad(new T.CylinderGeometry(.10,.15,.34,20,1,true),0xfcd8d0,.26,.10,-.01,{op:.6,r:[.06,0,.10]},Plvot);
 /* papillary muscles, chordae, trabeculae */
 const Pam=P('Anterior papillary muscle (left ventricle)','h06-anterior-papillary-muscle-left-ventricle',1);
 cone(.075,.34,0xe87078,.46,-.52,.14,Pam,[.20,0,.34]);
 const Ppm=P('Posterior papillary muscle (left ventricle)','h06-posterior-papillary-muscle-left-ventricle',1);
 cone(.07,.30,0xdc626c,.42,-.56,-.14,Ppm,[-.16,0,.28]);
 const Pch=P('Chordae tendineae (left ventricle)','h06-chordae-tendineae-left-ventricle',1);
 [[.46,-.34,.14],[.42,-.40,-.14]].forEach(q=>{
  tb([[q[0],q[1],q[2]],[q[0]-.02,q[1]+.14,q[2]-.02],[q[0]-.04,q[1]+.26,q[2]-.04]],.012,0xffe8e0,Pch,.95)});
 const Ptc=P('Trabeculae carneae (left ventricle)','h06-trabeculae-carneae-left-ventricle',0);
 [[.44,-.80,.16],[.40,-.96,-.06],[.34,-1.06,.14],[.46,-.70,-.10]].forEach(q=>{
  tb([[q[0],q[1],q[2]],[q[0]-.04,q[1]-.10,q[2]-.05],[q[0]-.08,q[1]-.18,q[2]-.06]],.014,0xf0a0a8,Ptc,.95)});
 const Parch=P('Left ventricular trabecular architecture','h06-left-ventricular-trabecular-architecture',1);
 [[.30,-.86,.20],[.24,-1.00,.06],[.36,-1.10,-.02],[.20,-.92,-.14],[.30,-1.16,.12],[.22,-.78,-.18]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.06,q[1]-.06,q[2]+.04],[q[0]+.02,q[1]-.14,q[2]-.04]],.010,0xffb8b8,Parch,.9)});
 /* apex */
 const Pap=P('Left ventricular apex','h06-left-ventricular-apex',1);
 cone(.05,.16,0xe85058,.40,-1.52,.22,Pap,[Math.PI,0,.12]);
 /* aortic-mitral continuity: fibrous band from the anterior mitral leaflet to the aortic root */
 const Pamc=P('Aortic-mitral continuity','h06-aortic-mitral-continuity',1);
 ad(new T.CylinderGeometry(.028,.028,.42,10,1,true),0xf0e0b0,.30,.10,-.06,{op:.9,r:[.9,0,.5]},Pamc);
 ringAt(.36,.022,0xc9d86a,.34,-.04,-.12,Pamc,[-.10,0,0]);
 ringAt(.27,.02,0xd85a5a,.13,.42,-.02,Pamc,[.02,0,0]);
 lb([['Epicardium',[.66,-.20,.30]],['Myocardium',[.74,-.55,.10]],['Endocardium',[.10,-.40,.30]],
  ['Free wall',[.90,-.70,.10]],['Lateral wall',[.80,-.90,.20]],['Anterior wall',[.30,-.30,.50]],
  ['Posterior wall',[.20,-.90,-.42]],['Inlet',[.34,-.02,.32]],['Aortic vestibule',[.44,.24,.20]],
  ['Outflow tract',[.10,.20,.20]],['Ant. papillary',[.60,-.40,.24]],['Post. papillary',[.58,-.66,-.26]],
  ['Trabecular architecture',[.16,-1.10,.22]],['Apex',[.40,-1.66,.22]],['Aortic-mitral continuity',[.42,.24,-.24]]]);
 return {t:'Left ventricle: thick wall, inlet and outlet',s:'Anterior wall opened, viewed from the left | red shells = epicardium, myocardium, endocardium (nested, different radii) | pale tubes = vestibule and outflow tract | schematic, not to scale',
  rd:5.4,rm:7.2,cam:[-1.2,.28],tg:[.34,-.6,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Left ventricle: thick wall, inlet and outlet (schematic)','hv06',0xd8505a,'Nested wall layers, named walls, aortic vestibule, outflow tract, papillary muscles, trabecular architecture');
}
HeartReg.define(ROWS);
})();
