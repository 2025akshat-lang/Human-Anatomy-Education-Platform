/* Human Atlas - HEART SCENE 04: Left atrium (schematic 3D, educational, not to scale; validation pending).
   Three nested wall shells (endocardium, myocardium, epicardium), roof/floor/anterior/posterior/septal surface patches,
   hooked appendage with trabeculae, four pulmonary vein openings in a smooth vestibule, mitral orifice, septal relationship bracket.
   Registers EYX.N.hv04 + a Library card; marks the category-04 rows as status 'm' with node hv04. */
(function(){
if(!window.HeartReg)return;
const NODE="hv04";
const ROWS=[
{"id": "h04-left-auricle", "status": "m", "info": "The small ear-shaped pouch of the left atrium that projects forward beside the pulmonary trunk, with a thin wall ridged inside.", "tags": ["chamber", "auricle"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-appendage", "status": "m", "info": "The narrow, hooked pouch of the left atrium lying next to the left pulmonary artery, with a ridged inner surface that favours blood stasis.", "tags": ["chamber", "appendage"], "parent": "h04-left-auricle", "node": "hv04"},
{"id": "h04-left-atrial-roof", "status": "m", "info": "The upper wall of the left atrium, related above to the pulmonary artery and behind to the oblique pericardial sinus.", "tags": ["wall", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-floor", "status": "m", "info": "The lower part of the left atrium that leads down to the mitral opening and borders the region above the atrioventricular septum.", "tags": ["wall", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-septal-surface", "status": "m", "info": "The smooth left-sided surface of the interatrial septum, which shows a shallow depression and a flap-like fold left by the fetal foramen ovale.", "tags": ["septum", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-posterior-wall", "status": "m", "info": "The back wall of the left atrium, which lies closest to the esophagus and descending aorta and is the thinnest part of the atrial wall.", "tags": ["wall", "posterior"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-anterior-wall", "status": "m", "info": "The front wall of the left atrium, continuous with the left auricle and lying behind the aortic root and ascending aorta.", "tags": ["wall", "anterior"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-right-superior-pulmonary-vein-opening", "status": "m", "info": "One of the four openings in the back wall of the left atrium; it admits oxygen-rich blood from the right superior pulmonary vein and has no valve.", "tags": ["opening", "vein"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-right-inferior-pulmonary-vein-opening", "status": "m", "info": "The opening of the right inferior pulmonary vein in the back wall of the left atrium, below and behind the right superior opening.", "tags": ["opening", "vein"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-superior-pulmonary-vein-opening", "status": "m", "info": "The opening of the left superior pulmonary vein in the back wall of the left atrium, close to the left auricle and the left atrial appendage.", "tags": ["opening", "vein"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-inferior-pulmonary-vein-opening", "status": "m", "info": "The opening of the left inferior pulmonary vein in the back wall of the left atrium, the lowest of the four pulmonary vein openings.", "tags": ["opening", "vein"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-pulmonary-venous-vestibule", "status": "m", "info": "The slightly wider part of the left atrial wall around the four pulmonary vein openings, where the muscle fibres become irregular and thinner.", "tags": ["wall", "vein"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-pectinate-muscles", "status": "m", "info": "Muscular ridges found mainly in the left auricle and appendage, giving them a comb-like inner surface.", "tags": ["muscle", "auricle"], "parent": "h04-left-auricle", "node": "hv04"},
{"id": "h04-left-atrial-endocardium", "status": "m", "info": "The smooth inner lining of the left atrium, continuous with the lining of the pulmonary veins and with the mitral valve.", "tags": ["endocardium", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-myocardium", "status": "m", "info": "The muscle layer of the left atrium, thinner than that of the left ventricle and arranged in inner and outer sets of fibres.", "tags": ["myocardium", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-epicardium", "status": "m", "info": "The outer coat of the left atrium, part of the visceral pericardium, on which the coronary sinus and the oblique vein run.", "tags": ["epicardium", "left-heart"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrioventricular-opening", "status": "m", "info": "The opening between the left atrium and left ventricle, guarded by the mitral valve and lying below and in front of the pulmonary vein openings.", "tags": ["opening", "valve"], "parent": "h04-left-atrial-chamber", "node": "hv04"},
{"id": "h04-left-atrial-appendage-trabeculae", "status": "m", "info": "The fine muscular ridges inside the left atrial appendage, more numerous than in the left auricle and forming a network.", "tags": ["muscle", "appendage"], "parent": "h04-left-atrial-appendage", "node": "hv04"},
{"id": "h04-interatrial-septal-relationship", "status": "m", "info": "The septum lies obliquely between the atria, so the right atrium is in front and to the right while the left atrium lies behind and to the left.", "tags": ["septum", "relations"], "parent": "h04-left-atrial-chamber", "node": "hv04"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Left atrium: walls, vestibule and pulmonary veins',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const patch=(sx,sy,sz,phi0,phiLen,th0,thLen,col,x,y,z,Q,op,rot)=>ad(new T.SphereGeometry(1,22,12,phi0,phiLen,th0,thLen),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const shell=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,24,18),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,10,36),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 const disc=(r,col,x,y,z,Q,op,rot)=>ad(new T.CircleGeometry(r,28),col,x,y,z,{op:op||.9,r:rot},Q);
 const C=[.34,.50,-.28];
 /* three nested shells: different radius AND slightly different centre */
 const Pe=P('Left atrial epicardium','h04-left-atrial-epicardium',1);
 shell(C[0],C[1],C[2],.46,.42,.42,0xe88a9a,Pe,.13);
 const Pm=P('Left atrial myocardium','h04-left-atrial-myocardium',1);
 shell(C[0]+.01,C[1]-.01,C[2]-.015,.42,.385,.385,0xc85a6a,Pm,.18);
 const Pen=P('Left atrial endocardium','h04-left-atrial-endocardium',0);
 shell(C[0]+.02,C[1]-.02,C[2]-.03,.38,.35,.35,0xf0b0c0,Pen,.30);
 /* surface regions as patches on the wall */
 const Pr=P('Left atrial roof','h04-left-atrial-roof',1);
 patch(.40,.36,.36,0,Math.PI*2,0,Math.PI*.32,0xf0a8b8,C[0]+.01,C[1]-.01,C[2]-.02,Pr,.55);
 const Pf=P('Left atrial floor','h04-left-atrial-floor',0);
 patch(.38,.34,.34,0,Math.PI*2,Math.PI*.68,Math.PI*.32,0xd87088,C[0]+.02,C[1]-.02,C[2]-.03,Pf,.5);
 const Ppost=P('Left atrial posterior wall','h04-left-atrial-posterior-wall',1);
 patch(.42,.38,.38,Math.PI*1.05,Math.PI*.55,Math.PI*.28,Math.PI*.42,0xe894a4,C[0],C[1],C[2]-.02,Ppost,.55);
 const Pant=P('Left atrial anterior wall','h04-left-atrial-anterior-wall',0);
 patch(.41,.372,.372,-Math.PI*.35,Math.PI*.55,Math.PI*.28,Math.PI*.42,0xdc7c92,C[0]+.012,C[1]-.006,C[2]-.05,Pant,.55);
 const Psep=P('Left atrial septal surface','h04-left-atrial-septal-surface',1);
 disc(.26,0xa8b8d0,C[0]-.40,C[1]-.02,C[2],Psep,.7,[0,-Math.PI/2,0]);
 /* hooked appendage with internal ridges */
 const Pau=P('Left auricle','h04-left-auricle',1);
 ad(new T.SphereGeometry(1,20,14),0xf2b0c0,.66,.66,-.52,{s:[.13,.24,.12],op:.8,r:[.35,0,-.55]},Pau);
 const Pap=P('Left atrial appendage','h04-left-atrial-appendage',1);
 ad(new T.SphereGeometry(1,18,12),0xf8c8d4,.70,.72,-.56,{s:[.09,.17,.09],op:.9,r:[.35,0,-.55]},Pap);
 const Ptb=P('Left atrial appendage trabeculae','h04-left-atrial-appendage-trabeculae',0);
 [[.62,.62,-.48],[.68,.68,-.52],[.72,.76,-.56]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.05,q[1]+.08,q[2]-.03],[q[0]+.02,q[1]+.14,q[2]-.06]],.013,0xffd8e0,Ptb,.95)});
 const Ppec=P('Left atrial pectinate muscles','h04-left-atrial-pectinate-muscles',0);
 [[.56,.56,-.44],[.60,.52,-.40],[.52,.50,-.46]].forEach(q=>{
  tb([[q[0],q[1],q[2]],[q[0]-.04,q[1]-.07,q[2]+.03]],.012,0xf0b8c8,Ppec,.95)});
 /* smooth pulmonary venous vestibule with four openings */
 const Pv=P('Pulmonary venous vestibule','h04-pulmonary-venous-vestibule',1);
 patch(.40,.36,.36,Math.PI*1.10,Math.PI*.80,Math.PI*.34,Math.PI*.30,0x9ac0e8,C[0],C[1],C[2]-.04,Pv,.5);
 const PV=[['Right superior pulmonary vein opening','h04-right-superior-pulmonary-vein-opening',.02,.66,-.42],
  ['Right inferior pulmonary vein opening','h04-right-inferior-pulmonary-vein-opening',.02,.34,-.44],
  ['Left superior pulmonary vein opening','h04-left-superior-pulmonary-vein-opening',.70,.66,-.44],
  ['Left inferior pulmonary vein opening','h04-left-inferior-pulmonary-vein-opening',.70,.34,-.46]];
 PV.forEach((q,i)=>{const Q=P(q[0],q[1],i<2?1:0);ringAt(.075,.016,0x5a88c8,q[2],q[3],q[4],Q,[.1,.5,0])});
 /* mitral orifice and its relationship to the septum */
 const Pav=P('Left atrioventricular opening','h04-left-atrioventricular-opening',1);
 ringAt(.36,.04,0xc9d86a,C[0]+.04,-.02,-.10,Pav,[-.10,0,0]);
 const Prel=P('Interatrial septal relationship','h04-interatrial-septal-relationship',1);
 tb([[-.10,.30,-.02],[.06,.30,-.02],[.22,.30,-.02]],.014,0xffffff,Prel,.9);
 tb([[-.10,.24,-.02],[-.10,.36,-.02]],.012,0xffffff,Prel,.9);
 tb([[.22,.24,-.02],[.22,.36,-.02]],.012,0xffffff,Prel,.9);
 lb([['Left auricle',[.82,.86,-.52]],['Appendage',[.86,.60,-.60]],['Roof',[.34,.92,-.28]],['Floor',[.34,.10,-.28]],
  ['Posterior wall',[.34,.56,-.72]],['Septal surface',[-.16,.42,-.28]],['Vestibule',[.34,.72,-.68]],
  ['R superior PV',[-.06,.80,-.42]],['R inferior PV',[-.06,.20,-.44]],['L superior PV',[.84,.80,-.44]],
  ['L inferior PV',[.84,.20,-.46]],['Mitral orifice',[.40,-.18,-.10]],['Septal relationship',[.06,.44,-.02]]]);
 return {t:'Left atrium: walls, vestibule and pulmonary veins',s:'Posterior view, chamber opened | pink shells = epicardium, myocardium, endocardium (nested, different radii) | blue = smooth pulmonary venous vestibule | schematic, not to scale',
  rd:5.6,rm:7.4,cam:[-1.15,.55],tg:[.3,.4,-.2]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Left atrium: walls, vestibule and pulmonary veins (schematic)','hv04',0xc85a6a,'Nested wall shells, surface regions, appendage trabeculae, four pulmonary vein openings, mitral orifice');
}
HeartReg.define(ROWS);
})();
