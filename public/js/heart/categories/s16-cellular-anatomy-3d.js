/* Human Atlas - HEART SCENE 16: Cardiac cellular anatomy (schematic 3D, educational, not to scale; validation pending).
   One cardiomyocyte cut open (about 12 000x): sarcolemma, sarcoplasm, myofibrils with their banding, mitochondria,
   sarcoplasmic reticulum, T-tubules and terminal cisternae, nuclei, the intercalated disc with its three junction types,
   and a row of cell types (atrial, ventricular, pacemaker, conducting, progenitor cells).
   Registers EYX.N.hv16 + a Library card; marks the category-16 rows as status 'm' with node hv16. */
(function(){
if(!window.HeartReg)return;
const NODE="hv16";
const ROWS=[
{"id": "h16-cardiomyocytes", "status": "m", "info": "The muscle cells of the heart, branched and joined end to end, containing myofibrils that shorten to pump blood.", "tags": ["cell", "muscle"], "node": "hv16"},
{"id": "h16-contractile-cardiomyocytes", "status": "m", "info": "The working muscle cells of the atria and ventricles that generate force; most of the heart's muscle cells are of this type.", "tags": ["cell", "muscle"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-atrial-cardiomyocytes", "status": "m", "info": "Muscle cells of the atrial walls, smaller and more irregular than ventricular cells; some of them make atrial natriuretic peptide.", "tags": ["cell", "atrium"], "parent": "h16-contractile-cardiomyocytes", "node": "hv16"},
{"id": "h16-ventricular-cardiomyocytes", "status": "m", "info": "Muscle cells of the ventricular walls, larger and more regularly arranged than atrial cells, producing the main pumping force.", "tags": ["cell", "ventricle"], "parent": "h16-contractile-cardiomyocytes", "node": "hv16"},
{"id": "h16-pacemaker-cells", "status": "m", "info": "Small specialised cells of the sinuatrial node that set the heart rate by producing impulses on their own.", "tags": ["cell", "conduction"], "node": "hv16"},
{"id": "h16-conducting-cells", "status": "m", "info": "Cells of the AV node, bundle branches and Purkinje fibres that carry impulses; they are larger and paler than working muscle cells.", "tags": ["cell", "conduction"], "node": "hv16"},
{"id": "h16-intercalated-discs", "status": "m", "info": "The junctions between neighbouring cardiomyocytes, crossing their ends and holding them together while allowing rapid impulse spread.", "tags": ["cell", "junction"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-fascia-adherens", "status": "m", "info": "A junction inside intercalated discs that anchors actin filaments of one cell to the next, so force is passed along.", "tags": ["cell", "junction"], "parent": "h16-intercalated-discs", "node": "hv16"},
{"id": "h16-desmosomes", "status": "m", "info": "Strong junctions in the intercalated discs that hold cardiomyocytes together when the heart contracts.", "tags": ["cell", "junction"], "parent": "h16-intercalated-discs", "node": "hv16"},
{"id": "h16-gap-junctions", "status": "m", "info": "Small channels in intercalated discs that let ions pass between cardiomyocytes, so the cells behave as one electrical unit.", "tags": ["cell", "junction"], "parent": "h16-intercalated-discs", "node": "hv16"},
{"id": "h16-sarcolemma", "status": "m", "info": "The thin membrane covering a cardiomyocyte, with inward extensions that bring the impulse into the cell.", "tags": ["cell", "membrane"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-sarcoplasm", "status": "m", "info": "The cytoplasm of a muscle cell, containing myofibrils, mitochondria, sarcoplasmic reticulum and glycogen.", "tags": ["cell", "cytoplasm"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-sarcoplasmic-reticulum", "status": "m", "info": "A membrane network inside the cardiomyocyte that stores calcium and releases it during each beat.", "tags": ["cell", "organelle"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-t-tubules", "status": "m", "info": "Tubular inpouchings of the sarcolemma that carry the electrical signal deep into the cardiomyocyte.", "tags": ["cell", "membrane"], "parent": "h16-sarcolemma", "node": "hv16"},
{"id": "h16-terminal-cisternae", "status": "m", "info": "The widened ends of the sarcoplasmic reticulum that store calcium and lie close to the T-tubules.", "tags": ["cell", "organelle"], "parent": "h16-sarcoplasmic-reticulum", "node": "hv16"},
{"id": "h16-mitochondria", "status": "m", "info": "Energy-producing organelles in cardiomyocytes; they are very numerous because heart muscle works continuously.", "tags": ["cell", "organelle"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-myofibrils", "status": "m", "info": "Long bundles of contractile filaments inside cardiomyocytes, arranged in repeating units called sarcomeres.", "tags": ["cell", "contractile"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-sarcomeres", "status": "m", "info": "The repeating unit of a myofibril between two Z discs, containing the filaments whose sliding shortens the muscle.", "tags": ["contractile", "microscopic"], "parent": "h16-myofibrils", "node": "hv16"},
{"id": "h16-actin-filaments", "status": "m", "info": "Thin filaments made of actin that are pulled past the thick filaments to shorten the sarcomere.", "tags": ["contractile", "filament"], "parent": "h16-sarcomeres", "node": "hv16"},
{"id": "h16-myosin-filaments", "status": "m", "info": "Thick filaments built of myosin, whose projecting heads grip the actin filaments and pull them to produce contraction.", "tags": ["contractile", "filament"], "parent": "h16-sarcomeres", "node": "hv16"},
{"id": "h16-troponin-complex", "status": "m", "info": "Three-part protein on the thin filament that binds calcium and starts contraction by moving tropomyosin.", "tags": ["contractile", "protein"], "parent": "h16-actin-filaments", "node": "hv16"},
{"id": "h16-tropomyosin", "status": "m", "info": "A long thin protein lying along the actin filament that blocks the myosin binding sites until calcium binds troponin.", "tags": ["contractile", "protein"], "parent": "h16-actin-filaments", "node": "hv16"},
{"id": "h16-z-discs", "status": "m", "info": "The dense protein bands at the ends of a sarcomere, to which the actin filaments are anchored.", "tags": ["contractile", "microscopic"], "parent": "h16-sarcomeres", "node": "hv16"},
{"id": "h16-a-bands", "status": "m", "info": "The dark bands of a sarcomere formed by the thick myosin filaments, including where they overlap with actin.", "tags": ["contractile", "microscopic"], "parent": "h16-sarcomeres", "node": "hv16"},
{"id": "h16-i-bands", "status": "m", "info": "The light bands of a sarcomere, made of thin actin filaments only, lying on either side of a Z disc.", "tags": ["contractile", "microscopic"], "parent": "h16-sarcomeres", "node": "hv16"},
{"id": "h16-h-zones", "status": "m", "info": "The paler central part of the A band where only myosin filaments are present and actin is absent.", "tags": ["contractile", "microscopic"], "parent": "h16-a-bands", "node": "hv16"},
{"id": "h16-m-lines", "status": "m", "info": "The fine line across the middle of the H zone, where proteins hold the thick myosin filaments in place.", "tags": ["contractile", "microscopic"], "parent": "h16-h-zones", "node": "hv16"},
{"id": "h16-cardiac-cell-nuclei", "status": "m", "info": "Cardiomyocytes usually have one or two central nuclei; those of conducting cells are fewer and paler.", "tags": ["cell", "nucleus"], "parent": "h16-cardiomyocytes", "node": "hv16"},
{"id": "h16-cardiac-stem-progenitor-cell-populations", "status": "m", "info": "Small populations of cells in the heart that can divide and become muscle or vessel cells; their role in adult repair is still being studied.", "tags": ["cell", "progenitor"], "node": "hv16"},
{"id": "h16-cardiomyocyte-ultrastructure", "status": "m", "info": "The internal arrangement of a cardiomyocyte, with myofibrils, rows of mitochondria, sarcoplasmic reticulum and T-tubules placed for rapid contraction.", "tags": ["cell", "microscopic"], "parent": "h16-cardiomyocytes", "node": "hv16"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Cardiomyocyte: ultrastructure and cell types',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const cyl=(r1,r2,h,col,x,y,z,Q,op,rot)=>ad(new T.CylinderGeometry(r1,r2,h,18,1),col,x,y,z,{op:op,r:rot},Q);
 const ring=(R,t,col,x,y,z,Q,op,rot)=>ad(new T.TorusGeometry(R,t,8,26),col,x,y,z,{op:op,r:rot},Q);
 const blob=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 /* the cell body, membrane and interior */
 const Pcell=P('Cardiomyocytes','h16-cardiomyocytes',1);
 cyl(.40,.40,2.10,0xf0a8b0,0,.15,0,Pcell,.20,[0,0,Math.PI/2]);
 const Psl=P('Sarcolemma','h16-sarcolemma',1);
 ad(new T.CylinderGeometry(.425,.425,2.14,20,1,true),0xffd0d8,0,.15,0,{op:.35,r:[0,0,Math.PI/2]},Psl);
 const Psp=P('Sarcoplasm','h16-sarcoplasm',1);
 cyl(.375,.375,2.02,0xf8d8dc,.02,.15,.01,Psp,.30,[0,0,Math.PI/2]);
 /* myofibrils with their banding */
 const Pmyf=P('Myofibrils','h16-myofibrils',1);
 [[.02,.30,-.10],[.02,-.02,.10],[.02,.32,.12]].forEach((q,i)=>{
  cyl(.105,.105,1.90,0xd86a72,q[0],q[1],q[2],Pmyf,.85,[0,0,Math.PI/2])});
 const Psar=P('Sarcomeres','h16-sarcomeres',1);
 [-.72,-.24,.24,.72].forEach((x,i)=>{
  ring(.108,.010,0xffe08a,x,.30,-.10,Psar,.95,[0,0,Math.PI/2])});
 const Pab=P('A bands','h16-a-bands',1);
 [-.48,.00,.48].forEach((x,i)=>{
  cyl(.110,.110,.26,0x8a2a34,x,.30,-.10,Pab,.75,[0,0,Math.PI/2])});
 const Pib=P('I bands','h16-i-bands',1);
 [-.72,-.24,.24,.72].forEach((x,i)=>{
  cyl(.110,.110,.12,0xffb0b8,x+.12,.30,-.10,Pib,.6,[0,0,Math.PI/2])});
 const Phz=P('H zones','h16-h-zones',1);
 [-.48,.00,.48].forEach((x,i)=>{
  cyl(.070,.070,.07,0xc84a56,x,.30,-.10,Phz,.8,[0,0,Math.PI/2])});
 const Pml=P('M lines','h16-m-lines',1);
 [-.48,.00,.48].forEach((x,i)=>{
  ring(.112,.008,0xfff0b0,x,.30,-.10,Pml,.95,[0,0,Math.PI/2])});
 const Pzd=P('Z discs','h16-z-discs',1);
 [-.72,-.24,.24,.72].forEach((x,i)=>{
  cyl(.118,.118,.020,0xffd24a,x,.30,-.10,Pzd,.95,[0,0,Math.PI/2])});
 /* filaments, troponin and tropomyosin inside one sarcomere */
 const Pact=P('Actin filaments','h16-actin-filaments',1);
 [[-.20,.34,-.10],[-.20,.26,-.10]].forEach((q,i)=>{
  cyl(.020,.020,.34,0x9ae0c0,q[0],q[1],q[2],Pact,.9,[0,0,Math.PI/2])});
 const Pmyo=P('Myosin filaments','h16-myosin-filaments',1);
 cyl(.028,.028,.40,0xe86a74,-.24,.30,-.10,Pmyo,.95,[0,0,Math.PI/2]);
 const Ptn=P('Troponin complex','h16-troponin-complex',1);
 [[-.30,.35,-.10],[-.24,.35,-.10],[-.18,.35,-.10]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.026,.024,.024,0xfff0a0,Ptn,.95)});
 const Ptm=P('Tropomyosin','h16-tropomyosin',1);
 cyl(.014,.014,.36,0xc8f0d8,-.20,.36,-.10,Ptm,.9,[0,0,Math.PI/2]);
 /* mitochondria, reticulum, T-tubules, cisternae */
 const Pmit=P('Mitochondria','h16-mitochondria',1);
 [[-.60,.06,-.02],[-.20,.06,-.02],[.20,.06,-.02],[.60,.06,-.02],[-.40,.42,.02],[.40,.42,.02]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.075,.045,.045,0xc85a9a,Pmit,.9,[0,0,.2*i])});
 const Psr=P('Sarcoplasmic reticulum','h16-sarcoplasmic-reticulum',1);
 [[-.40,.24,-.02],[.00,.24,-.02],[.40,.24,-.02]].forEach((q,i)=>{
  tube([[q[0]-.14,q[1],q[2]],[q[0],q[1]+.06,q[2]+.04],[q[0]+.14,q[1],q[2]]],.012,0x8ad0f0,Psr,.9)});
 const Ptt=P('T-tubules','h16-t-tubules',1);
 [[-.52],[.00],[.52]].forEach((q,i)=>{
  cyl(.022,.022,.80,0x6ab8e8,q[0],.15,0,Ptt,.9,[Math.PI/2,0,0])});
 const Pcis=P('Terminal cisternae','h16-terminal-cisternae',1);
 [[-.52,.30],[.00,.30],[.52,.30]].forEach((q,i)=>{
  blob(q[0],q[1],.12,.055,.038,.038,0xa8e0f8,Pcis,.9)});
 /* nuclei and progenitors */
 const Pnuc=P('Cardiac cell nuclei','h16-cardiac-cell-nuclei',1);
 [[-.30,.15,.26],[.34,.15,.26]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.11,.075,.075,0x9a6fd0,Pnuc,.95)});
 const Pstem=P('Cardiac stem/progenitor cell populations','h16-cardiac-stem-progenitor-cell-populations',1);
 [[-.90,-.10,.26],[-.70,-.16,.26]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.045,.038,.038,0x8ae0c0,Pstem,.95)});
 /* intercalated disc with fascia adherens, desmosomes and gap junctions */
 const Pid=P('Intercalated discs','h16-intercalated-discs',1);
 ad(new T.BoxGeometry(.030,.72,.72),0xffd24a,.90,.15,.01,{op:.55},Pid);
 const Pfa=P('Fascia adherens','h16-fascia-adherens',1);
 ad(new T.BoxGeometry(.040,.30,.16),0xffe08a,.90,.32,-.20,{op:.95},Pfa);
 const Pdes=P('Desmosomes','h16-desmosomes',1);
 [[.90,.02,-.22],[.90,.02,.22],[.90,.28,.24]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.028,.028,.028,0xff9a6a,Pdes,.95)});
 const Pgj=P('Gap junctions','h16-gap-junctions',1);
 [[.90,-.18,-.10],[.90,-.18,.06],[.90,-.24,.18]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.024,.024,.024,0x8ad0ff,Pgj,.95)});
 /* cell types row under the main cell */
 const Pven=P('Ventricular cardiomyocytes','h16-ventricular-cardiomyocytes',1);
 cyl(.30,.30,1.10,0xe8808a,-.60,-.95,.0,Pven,.55,[0,0,Math.PI/2]);
 const Patr=P('Atrial cardiomyocytes','h16-atrial-cardiomyocytes',1);
 cyl(.20,.20,.70,0xf0a8b0,.30,-.95,.0,Patr,.6,[0,0,Math.PI/2]);
 const Pcon=P('Contractile cardiomyocytes','h16-contractile-cardiomyocytes',1);
 cyl(.16,.16,.56,0xe89aa2,.90,-.95,.0,Pcon,.6,[0,0,Math.PI/2]);
 const Ppac=P('Pacemaker cells','h16-pacemaker-cells',1);
 blob(-1.10,-.95,.0,.12,.10,.10,0xfff0b0,Ppac,.95);
 const Pcd=P('Conducting cells','h16-conducting-cells',1);
 cyl(.10,.10,.62,0xffe08a,1.30,-.95,.0,Pcd,.85,[0,0,Math.PI/2]);
 /* summary bracket */
 const Pult=P('Cardiomyocyte ultrastructure','h16-cardiomyocyte-ultrastructure',1);
 tube([[-1.06,.62,.10],[-1.06,.86,.10],[1.06,.86,.10],[1.06,.62,.10]],.010,0xffffff,Pult,.9);
 tube([[-1.06,.74,.10],[-1.24,.74,.10]],.008,0xffffff,Pult,.9);
 tube([[1.06,.74,.10],[1.24,.74,.10]],.008,0xffffff,Pult,.9);
 lb([['Sarcolemma',[-1.20,.42,.34]],['Sarcoplasm',[.60,.02,.30]],['Myofibrils',[-.90,.44,-.20]],
  ['Sarcomere repeat',[-.72,.52,-.10]],['Z disc',[-.24,.60,-.10]],['A band',[-.48,.14,-.10]],
  ['I band',[-.60,-.02,-.10]],['H zone',[.00,.46,-.10]],['M line',[.48,.52,-.10]],
  ['Mitochondria',[-.20,-.08,-.02]],['Sarcoplasmic reticulum',[.00,.34,-.02]],['T-tubule',[.52,.02,.10]],
  ['Terminal cisternae',[-.52,.44,.12]],['Nucleus',[-.30,.02,.34]],['Intercalated disc',[1.02,.30,.20]],
  ['Fascia adherens',[1.14,.44,-.20]],['Desmosomes',[1.14,.06,.24]],['Gap junctions',[1.14,-.20,.06]],
  ['Ventricular cell',[-.60,-1.24,.0]],['Atrial cell',[.30,-1.24,.0]],['Pacemaker cell',[-1.10,-1.24,.0]],
  ['Conducting cell',[1.30,-1.24,.0]],['Progenitor cells',[-.80,.06,.26]],['Ultrastructure bracket',[0,.96,.10]]]);
 return {t:'Cardiomyocyte: ultrastructure and cell types',s:'One cardiomyocyte cut open, enlarged about 12 000x (cell about 100 micrometres long) | yellow rings = Z discs, red bands = A bands, purple = mitochondria, blue = T-tubules and junctions | schematic, not to scale',
  rd:5.2,rm:7.0,cam:[-1.25,.25],tg:[.10,.10,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Cardiomyocyte: ultrastructure and cell types (schematic, about 12000x)','hv16',0xf0a8b0,'Membrane, myofibrils and bands, mitochondria, reticulum, T-tubules, nuclei, intercalated disc, cell types');
}
HeartReg.define(ROWS);
})();
