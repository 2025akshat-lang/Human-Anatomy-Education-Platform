/* Human Atlas - HEART SCENE 11: Coronary arterial system (schematic 3D, educational, not to scale; validation pending).
   Left and right coronary systems on a translucent heart outline: trunk, LAD with diagonals and septals, circumflex with
   obtuse marginals, RCA with marginals and the posterior descending artery, nodal branches, ostia, plus anastomoses,
   epicardial sheath, intramyocardial and subendocardial vessels, a micro inset and perfusion territories.
   Registers EYX.N.hv11 + a Library card; marks the category-11 rows as status 'm' with node hv11. */
(function(){
if(!window.HeartReg)return;
const NODE="hv11";
const ROWS=[
{"id": "h11-left-coronary-artery", "status": "m", "info": "The artery arising from the left aortic sinus that supplies most of the left ventricle, the left atrium and the front of the septum.", "tags": ["coronary", "artery"], "parent": "h11-coronary-ostia", "node": "hv11"},
{"id": "h11-right-coronary-artery", "status": "m", "info": "The artery from the right aortic sinus that runs in the coronary sulcus and supplies the right ventricle, most of the right atrium and usually the SA node.", "tags": ["coronary", "artery"], "parent": "h11-coronary-ostia", "node": "hv11"},
{"id": "h11-left-main-coronary-trunk", "status": "m", "info": "The short common stem of the left coronary artery between the aortic sinus and its division into the anterior interventricular and circumflex arteries.", "tags": ["coronary", "artery"], "parent": "h11-left-coronary-artery", "node": "hv11"},
{"id": "h11-anterior-interventricular-artery", "status": "m", "info": "The artery running down the front interventricular sulcus toward the apex, supplying the front of both ventricles and much of the septum.", "tags": ["coronary", "artery"], "parent": "h11-left-main-coronary-trunk", "node": "hv11"},
{"id": "h11-left-anterior-descending-artery", "status": "m", "info": "Another name for the anterior interventricular artery, so called because it descends on the front of the heart toward the apex.", "tags": ["coronary", "artery"], "parent": "h11-anterior-interventricular-artery", "node": "hv11"},
{"id": "h11-circumflex-artery", "status": "m", "info": "The branch of the left coronary artery that runs around the left side in the coronary sulcus, supplying the left atrium and the lateral left ventricle.", "tags": ["coronary", "artery"], "parent": "h11-left-main-coronary-trunk", "node": "hv11"},
{"id": "h11-first-diagonal-branch", "status": "m", "info": "The first large branch of the anterior interventricular artery, running diagonally over the front of the left ventricle.", "tags": ["coronary", "branch"], "parent": "h11-anterior-interventricular-artery", "node": "hv11"},
{"id": "h11-second-diagonal-branch", "status": "m", "info": "A further diagonal branch of the anterior interventricular artery, supplying the anterolateral wall of the left ventricle.", "tags": ["coronary", "branch"], "parent": "h11-anterior-interventricular-artery", "node": "hv11"},
{"id": "h11-septal-perforators", "status": "m", "info": "Small branches that pass from the anterior interventricular artery into the septum to supply its front two thirds.", "tags": ["coronary", "branch"], "parent": "h11-anterior-interventricular-artery", "node": "hv11"},
{"id": "h11-obtuse-marginal-branches", "status": "m", "info": "Branches of the circumflex artery running down the obtuse margin to supply the lateral wall of the left ventricle.", "tags": ["coronary", "branch"], "parent": "h11-circumflex-artery", "node": "hv11"},
{"id": "h11-right-marginal-artery", "status": "m", "info": "A branch of the right coronary artery running along the acute margin of the right ventricle toward the apex.", "tags": ["coronary", "branch"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-posterior-interventricular-artery", "status": "m", "info": "The artery in the posterior interventricular sulcus, usually a branch of the right coronary artery, supplying the back of the septum and both ventricles.", "tags": ["coronary", "artery"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-sa-nodal-artery", "status": "m", "info": "A small branch, usually from the right coronary artery, supplying the sinuatrial node near the junction of the superior vena cava and right atrium.", "tags": ["coronary", "branch"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-av-nodal-artery", "status": "m", "info": "A small branch, usually from the right coronary artery near the crux, supplying the atrioventricular node.", "tags": ["coronary", "branch"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-conus-branch", "status": "m", "info": "A branch from the right coronary artery to the right ventricular outflow tract, which connects with a similar branch of the left coronary artery.", "tags": ["coronary", "branch"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-acute-marginal-branch", "status": "m", "info": "Another name for the right marginal artery, given because it follows the acute margin between the front and lower surfaces of the heart.", "tags": ["coronary", "branch"], "parent": "h11-right-marginal-artery", "node": "hv11"},
{"id": "h11-posterolateral-branches", "status": "m", "info": "Branches from the right coronary artery or the circumflex artery that supply the posterolateral wall of the left ventricle.", "tags": ["coronary", "branch"], "parent": "h11-right-coronary-artery", "node": "hv11"},
{"id": "h11-coronary-ostia", "status": "m", "info": "The two openings of the coronary arteries in the aortic sinuses just above the cusps; blood enters them mainly during diastole.", "tags": ["coronary", "ostium"], "parent": "h09-aortic-root", "node": "hv11"},
{"id": "h11-coronary-artery-dominance", "status": "m", "info": "The naming of the artery that gives the posterior interventricular artery: right dominant in most hearts and left dominant in a minority.", "tags": ["coronary", "variation"], "node": "hv11"},
{"id": "h11-coronary-arterial-anastomoses", "status": "m", "info": "Small connections between branches of the coronary arteries that exist in everyone but are usually too small to supply much extra blood.", "tags": ["coronary", "anastomosis"], "node": "hv11"},
{"id": "h11-epicardial-coronary-arteries", "status": "m", "info": "The main coronary arteries and their large branches, which run on the surface of the heart under the epicardium.", "tags": ["coronary", "epicardial"], "node": "hv11"},
{"id": "h11-intramyocardial-arteries", "status": "m", "info": "Branches of the coronary arteries that dip into the heart muscle, where they are squeezed during contraction.", "tags": ["coronary", "microscopic"], "parent": "h11-epicardial-coronary-arteries", "node": "hv11"},
{"id": "h11-subendocardial-vessels", "status": "m", "info": "The finest arterial branches lying just under the endocardium, the region most vulnerable to a poor blood supply.", "tags": ["coronary", "microscopic"], "parent": "h11-intramyocardial-arteries", "node": "hv11"},
{"id": "h11-coronary-microcirculation", "status": "m", "info": "The small arteries, arterioles and capillaries inside the heart muscle that deliver oxygen to the cardiomyocytes.", "tags": ["coronary", "microscopic"], "parent": "h11-intramyocardial-arteries", "node": "hv11"},
{"id": "h11-coronary-perfusion-territories", "status": "m", "info": "The regions each artery supplies: the left coronary artery serves the left ventricle and front septum, while the right serves the right ventricle and inferior wall.", "tags": ["coronary", "territory"], "node": "hv11"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Coronary arteries: left and right systems',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,8,28),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 /* translucent heart outline so the vessels read as lying on the muscle */
 const ctxp=part('Heart outline (context)','Chambers drawn faintly so the coronary path can be followed over the surface. Educational schematic.',0);
 ad(new T.SphereGeometry(1,22,16),0xd8606a,-.22,-.55,.32,{s:[.44,.74,.42],op:.12,r:[0,0,.12]},ctxp);
 ad(new T.SphereGeometry(1,22,16),0xd8606a,.34,-.60,.04,{s:[.42,.80,.40],op:.12,r:[0,0,.16]},ctxp);
 ad(new T.SphereGeometry(1,22,16),0x6a8ac8,-.50,.36,.14,{s:[.44,.46,.40],op:.10},ctxp);
 ad(new T.SphereGeometry(1,22,16),0x6a8ac8,.34,.48,-.26,{s:[.40,.36,.36],op:.10},ctxp);
 /* left coronary system */
 const Plm=P('Left main coronary trunk','h11-left-main-coronary-trunk',1);
 tube([[.00,.46,.00],[.08,.43,.06],[.16,.40,.10]],.040,0xe8545e,Plm,.95);
 const Plca=P('Left coronary artery','h11-left-coronary-artery',1);
 tube([[.00,.46,.00],[.06,.44,.05],[.14,.41,.09]],.044,0xf06068,Plca,.85);
 const Plad=P('Anterior interventricular artery','h11-anterior-interventricular-artery',1);
 tube([[.16,.40,.10],[.18,.10,.30],[.26,-.30,.38],[.34,-.80,.40],[.42,-1.22,.34]],.036,0xe04a54,Plad,.95);
 const Pld=P('Left anterior descending artery','h11-left-anterior-descending-artery',1);
 tube([[.17,.36,.13],[.19,.06,.33],[.27,-.34,.41],[.35,-.84,.43]],.026,0xf2727a,Pld,.9);
 const Pcirc=P('Circumflex artery','h11-circumflex-artery',1);
 tube([[.16,.40,.10],[.34,.36,-.04],[.58,.26,-.20],[.76,.12,-.42]],.034,0xd84450,Pcirc,.95);
 const Pd1=P('First diagonal branch','h11-first-diagonal-branch',1);
 tube([[.20,.04,.31],[.34,.14,.40],[.48,.22,.44]],.018,0xf27a82,Pd1,.95);
 const Pd2=P('Second diagonal branch','h11-second-diagonal-branch',1);
 tube([[.26,-.34,.39],[.40,-.24,.45],[.54,-.16,.46]],.016,0xee6a74,Pd2,.95);
 const Psep=P('Septal perforators','h11-septal-perforators',1);
 [[.19,-.02,.29],[.23,-.26,.34],[.28,-.52,.37]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]-.07,q[1]-.06,q[2]-.08],[q[0]-.12,q[1]-.10,q[2]-.14]],.010,0xff8a8a,Psep,.9)});
 const Pom=P('Obtuse marginal branches','h11-obtuse-marginal-branches',1);
 [[.52,.30,-.14],[.66,.22,-.28]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.06,q[1]-.18,q[2]-.10],[q[0]+.04,q[1]-.40,q[2]-.16]],.016,0xf27a82,Pom,.95)});
 /* right coronary system */
 const Prca=P('Right coronary artery','h11-right-coronary-artery',1);
 tube([[-.04,.46,.06],[-.24,.42,.12],[-.46,.32,.12],[-.62,.16,.02],[-.66,-.08,-.18]],.036,0x4a76c8,Prca,.95);
 const Prm=P('Right marginal artery','h11-right-marginal-artery',1);
 tube([[-.60,.10,-.02],[-.70,-.20,.04],[-.72,-.60,.08],[-.66,-1.00,.12]],.020,0x5a86d8,Prm,.95);
 const Pamb=P('Acute marginal branch','h11-acute-marginal-branch',1);
 tube([[-.58,.02,-.06],[-.68,-.16,-.02],[-.74,-.38,.0]],.014,0x6a96e8,Pamb,.95);
 const Pda=P('Posterior interventricular artery','h11-posterior-interventricular-artery',1);
 tube([[-.64,-.16,-.30],[-.44,-.52,-.30],[-.20,-.90,-.22],[.02,-1.20,-.12]],.028,0x3a66b8,Pda,.95);
 const Ppl=P('Posterolateral branches','h11-posterolateral-branches',1);
 tube([[-.60,-.22,-.36],[-.76,-.48,-.44],[-.86,-.72,-.48]],.016,0x4a76c8,Ppl,.95);
 const Psa=P('SA nodal artery','h11-sa-nodal-artery',1);
 tube([[-.16,.44,.10],[-.34,.50,.10],[-.50,.56,.12]],.012,0xffd070,Psa,.95);
 const Pavn=P('AV nodal artery','h11-av-nodal-artery',1);
 tube([[-.62,-.12,-.24],[-.34,-.04,-.12],[-.10,.02,-.02]],.012,0xffd070,Pavn,.95);
 const Pcon=P('Conus branch','h11-conus-branch',1);
 tube([[-.10,.48,.10],[-.18,.66,.20],[-.24,.80,.28]],.012,0xffc860,Pcon,.95);
 const Post=P('Coronary ostia','h11-coronary-ostia',1);
 ringAt(.026,.010,0xffe0a0,.02,.47,.01,Post,[.5,.3,0]);
 ringAt(.026,.010,0xffe0a0,-.06,.47,.07,Post,[.5,-.3,0]);
 /* dominance and anastomoses */
 const Pdom=P('Coronary artery dominance','h11-coronary-artery-dominance',1);
 ringAt(.050,.012,0x9ae0a0,-.62,-.16,-.30,Pdom,[1.3,.2,.3]);
 tube([[-.62,-.30,-.34],[-.74,-.30,-.36],[-.74,-.20,-.34],[-.62,-.20,-.32]],.010,0x9ae0a0,Pdom,.9);
 const Pana=P('Coronary arterial anastomoses','h11-coronary-arterial-anastomoses',1);
 tube([[.40,-1.14,.30],[.26,-1.18,.18],[.10,-1.20,.02],[.02,-1.20,-.06]],.012,0x8ae0c0,Pana,.9);
 tube([[.70,.06,-.50],[.80,-.10,-.56],[.86,-.30,-.52]],.010,0x8ae0c0,Pana,.9);
 /* epicardial sheath over the LAD, intramyocardial and subendocardial vessels */
 const Pepi=P('Epicardial coronary arteries','h11-epicardial-coronary-arteries',1);
 tube([[.16,.40,.10],[.18,.10,.30],[.26,-.30,.38],[.34,-.80,.40]],.052,0xff9aa0,Pepi,.22);
 const Pim=P('Intramyocardial arteries','h11-intramyocardial-arteries',1);
 [[.30,-.50,.36],[.36,-.80,.34],[.24,-.20,.34]].forEach(q=>{
  tube([[q[0],q[1],q[2]],[q[0]+.10,q[1]-.04,q[2]-.12],[q[0]+.16,q[1]-.02,q[2]-.24]],.008,0xff6a72,Pim,.9)});
 const Psub=P('Subendocardial vessels','h11-subendocardial-vessels',1);
 [[.34,-.30,.06],[.30,-.60,.02],[.36,-.90,.06],[.42,-1.10,.14]].forEach(q=>{
  tube([[q[0],q[1],q[2]],[q[0]-.06,q[1]-.06,q[2]+.02],[q[0]-.10,q[1]-.12,q[2]+.04]],.007,0xffb0b8,Psub,.9)});
 /* perfusion territories as three tinted surface regions */
 const Pter=P('Coronary perfusion territories','h11-coronary-perfusion-territories',1);
 ad(new T.SphereGeometry(1,20,12,-.6,1.1,.35,1.0),0xff6a72,.30,-.60,.10,{s:[.44,.82,.42],op:.22,r:[0,0,.16]},Pter);
 ad(new T.SphereGeometry(1,20,12,.6,1.2,.35,1.0),0xf2c85a,.34,-.60,.02,{s:[.42,.78,.40],op:.18,r:[0,0,.16]},Pter);
 ad(new T.SphereGeometry(1,20,12,1.4,1.4,.35,1.0),0x6a9ae8,-.20,-.58,.34,{s:[.42,.70,.40],op:.18,r:[0,0,.12]},Pter);
 /* enlarged micro inset */
 const frame=part('Micro inset (about 500x)','The box on the right is enlarged about 500 times: a small coronary artery about 100 micrometres wide feeding a capillary bed.',0);
 ad(new T.BoxGeometry(1.1,.72,.03),0x0e1420,1.72,-.66,.66,{op:.35},frame);
 const Pmic=P('Coronary microcirculation','h11-coronary-microcirculation',1);
 tube([[1.30,-.44,.64],[1.46,-.52,.64],[1.58,-.58,.64]],.020,0xff6a72,Pmic,.95);
 [[1.58,-.58,.64],[1.66,-.66,.64],[1.78,-.70,.64],[1.90,-.66,.64],[2.00,-.72,.64]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.06,q[2]],[q[0]+.10,q[1]-.01,q[2]]],.008,0x9ae0f0,Pmic,.95)});
 tube([[2.00,-.72,.64],[2.12,-.80,.64],[2.22,-.90,.64]],.016,0x6a9ad8,Pmic,.95);
 lb([['Left main trunk',[.02,.62,.02]],['LAD',[.20,-.30,.52]],['Circumflex',[.66,.34,-.24]],
  ['First diagonal',[.54,.30,.46]],['Second diagonal',[.60,-.10,.48]],['Septal perforators',[.02,-.40,.30]],
  ['Obtuse marginals',[.72,-.30,-.24]],['RCA',[-.46,.44,.16]],['Right marginal',[-.86,-.40,.10]],
  ['Acute marginal',[-.86,-.30,-.04]],['Posterior descending',[-.30,-.96,-.24]],['SA nodal artery',[-.56,.68,.12]],
  ['AV nodal artery',[-.20,.10,-.02]],['Conus branch',[-.30,.92,.30]],['Ostia',[.10,.62,.10]],
  ['Dominance marker',[-.80,-.36,-.30]],['Anastomoses',[.30,-1.30,.20]],['Perfusion territories',[.30,-1.10,.34]],
  ['Micro inset 500x',[1.72,-.24,.66]]]);
 return {t:'Coronary arteries: left and right systems',s:'Anterior view on a faint heart outline | red = left system, blue = right system, gold = nodal branches, tinted patches = perfusion territories | micro inset on the right is enlarged about 500x | schematic, not to scale',
  rd:6.4,rm:8.6,cam:[-1.2,.28],tg:[.15,-.35,.1]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Coronary arteries: left and right systems (schematic)','hv11',0xe04a54,'Left main, LAD with diagonals and septals, circumflex, RCA, PDA, nodal branches, territories, micro inset');
}
HeartReg.define(ROWS);
})();
