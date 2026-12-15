/* Human Atlas - HEART SCENE 17: Sarcomere-level anatomy (schematic 3D, educational, not to scale; validation pending).
   Two sarcomeres enlarged about 200 000x: Z discs with their proteins, thin (actin) and thick (myosin) filaments,
   myosin heads and cross-bridges, actin binding sites, titin springs, nebulin, the M band, costameres,
   and the way sarcomeres line up, branch and build a myofibril.
   Registers EYX.N.hv17 + a Library card; marks the category-17 rows as status 'm' with node hv17. */
(function(){
if(!window.HeartReg)return;
const NODE="hv17";
const ROWS=[
{"id": "h17-sarcomere-boundaries", "status": "m", "info": "The sarcomere is the region between two Z discs, about 2 micrometres long in a relaxed heart muscle cell.", "tags": ["sarcomere", "boundary"], "parent": "h16-sarcomeres", "node": "hv17"},
{"id": "h17-thin-filaments", "status": "m", "info": "Actin filaments anchored at the Z disc, about 1 micrometre long, that slide toward the centre during contraction.", "tags": ["sarcomere", "filament"], "parent": "h17-sarcomere-boundaries", "node": "hv17"},
{"id": "h17-thick-filaments", "status": "m", "info": "Myosin filaments in the middle of the sarcomere, whose heads reach out to bind the thin filaments.", "tags": ["sarcomere", "filament"], "parent": "h17-sarcomere-boundaries", "node": "hv17"},
{"id": "h17-titin", "status": "m", "info": "A very large elastic protein linking the Z disc to the thick filament and giving the sarcomere its passive spring.", "tags": ["sarcomere", "protein"], "parent": "h17-sarcomere-boundaries", "node": "hv17"},
{"id": "h17-nebulin-related-architecture", "status": "m", "info": "Nebulin, a long protein lying along the thin filament, helps set actin length and keeps the filament organised.", "tags": ["sarcomere", "protein"], "parent": "h17-thin-filaments", "node": "hv17"},
{"id": "h17-myosin-heads", "status": "m", "info": "The projecting ends of myosin molecules that bind actin, split ATP and pull the thin filament.", "tags": ["sarcomere", "protein"], "parent": "h17-thick-filaments", "node": "hv17"},
{"id": "h17-actin-binding-sites", "status": "m", "info": "Sites on the actin filament that myosin heads attach to; they stay covered by tropomyosin until calcium arrives.", "tags": ["sarcomere", "protein"], "parent": "h17-thin-filaments", "node": "hv17"},
{"id": "h17-cross-bridge-arrangement", "status": "m", "info": "The pattern of links between thick and thin filaments during contraction, which produces the sliding of the filaments.", "tags": ["sarcomere", "function"], "parent": "h17-sarcomere-boundaries", "node": "hv17"},
{"id": "h17-z-disc-proteins", "status": "m", "info": "A group of proteins, including alpha-actinin, that cross-link actin filaments at the Z disc and link neighbouring sarcomeres.", "tags": ["sarcomere", "protein"], "parent": "h16-z-discs", "node": "hv17"},
{"id": "h17-m-band-proteins", "status": "m", "info": "Proteins at the centre of the sarcomere that hold the thick filaments together and keep them aligned.", "tags": ["sarcomere", "protein"], "parent": "h16-m-lines", "node": "hv17"},
{"id": "h17-costameres", "status": "m", "info": "Protein assemblies where the sarcolemma meets the Z discs, linking the internal filaments to the cell surface.", "tags": ["sarcomere", "protein"], "parent": "h16-sarcolemma", "node": "hv17"},
{"id": "h17-sarcomere-alignment", "status": "m", "info": "Neighbouring sarcomeres in a myofibril line up in series, so their shortening adds up along the length of the cell.", "tags": ["sarcomere", "structure"], "parent": "h16-myofibrils", "node": "hv17"},
{"id": "h17-myofibril-organization", "status": "m", "info": "Myofibrils run the length of the cardiomyocyte in bundles, with rows of mitochondria packed between them.", "tags": ["sarcomere", "structure"], "parent": "h16-myofibrils", "node": "hv17"},
{"id": "h17-myofibril-branching", "status": "m", "info": "In heart muscle the myofibrils are less strictly parallel than in skeletal muscle and may branch and rejoin.", "tags": ["sarcomere", "structure"], "parent": "h17-myofibril-organization", "node": "hv17"},
{"id": "h17-myocyte-contractile-architecture", "status": "m", "info": "The whole arrangement of myofibrils, sarcomeres and cytoskeleton in a heart muscle cell that produces its twisting contraction.", "tags": ["sarcomere", "structure"], "parent": "h16-cardiomyocytes", "node": "hv17"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Sarcomere: filaments, bands and cross-bridges',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const cyl=(r,h,col,x,y,z,Q,op,rot)=>ad(new T.CylinderGeometry(r,r,h,14,1),col,x,y,z,{op:op,r:rot},Q);
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const blob=(x,y,z,s,col,Q,op)=>ad(new T.SphereGeometry(1,12,8),col,x,y,z,{s:[s,s,s],op:op},Q);
 /* boundaries of the two sarcomeres: Z discs at the ends and in the middle */
 const Pbd=P('Sarcomere boundaries','h17-sarcomere-boundaries',1);
 [-1.10,.00,1.10].forEach((x,i)=>{
  ad(new T.TorusGeometry(.30,.030,8,28),0xffd24a,x,.10,0,{op:.95,r:[0,0,0]},Pbd)});
 const Pzd=P('Z-disc proteins','h17-z-disc-proteins',1);
 [-1.10,.00,1.10].forEach((x,i)=>{
  ad(new T.CylinderGeometry(.30,.30,.035,20,1,true),0xe8b84a,x,.10,0,{op:.5,r:[0,0,Math.PI/2]},Pzd);
  blob(x,.10,.30,.045,0xffe08a,Pzd,.95); blob(x,.10,-.30,.045,0xffe08a,Pzd,.95)});
 /* thin filaments growing in from each Z disc */
 const Pthin=P('Thin filaments','h17-thin-filaments',1);
 [[-.24,.10,.16],[-.24,.10,-.16],[-.24,.26,.10],[-.24,-.06,.10],[.24,.10,.16],[.24,.10,-.16],[.24,.26,.10],[.24,-.06,.10]].forEach((q,i)=>{
  cyl(.030,.48,0x9ae0c0,q[0],q[1],q[2],Pthin,.9,[0,0,Math.PI/2])});
 const Pneb=P('Nebulin-related architecture','h17-nebulin-related-architecture',1);
 [[-.24,.13,.16],[.24,.13,.16]].forEach((q,i)=>{
  tube([[q[0]-.24,q[1],q[2]],[q[0],q[1]+.02,q[2]],[q[0]+.24,q[1],q[2]]],.008,0xc8f0d8,Pneb,.9)});
 /* thick filaments in the middle of each sarcomere */
 const Pthick=P('Thick filaments','h17-thick-filaments',1);
 [[-.55],[.55]].forEach((q,i)=>{
  cyl(.045,.42,0xe86a74,q[0],.10,0,Pthick,.95,[0,0,Math.PI/2])});
 const Pmh=P('Myosin heads','h17-myosin-heads',1);
 [[-.72],[.72]].forEach((q,i)=>{
  for(let k=0;k<6;k++){
   const x=q[0]+(k%3)*.08-.08,y=.10+(k<3?.06:-.06);
   blob(x,y,.045,.020,0xffb0a0,Pmh,.95); blob(x,y,-.045,.020,0xffb0a0,Pmh,.95)}});
 const Pcb=P('Cross-bridge arrangement','h17-cross-bridge-arrangement',1);
 [[-.34],[.34]].forEach((q,i)=>{
  for(let k=0;k<4;k++){
   cyl(.012,.10,0xffd0c0,q[0]+k*.05,.16,.045,Pcb,.9,[0,0,1.1]);
   cyl(.012,.10,0xffd0c0,q[0]+k*.05,.04,-.045,Pcb,.9,[0,0,-1.1])}});
 const Pabs=P('Actin binding sites','h17-actin-binding-sites',1);
 [[-.30,.10,.16],[.30,.10,.16]].forEach((q,i)=>{
  for(let k=0;k<5;k++){blob(q[0]+k*.06-.12,q[1],q[2],.012,0x7ad0a8,Pabs,.95)}});
 const Ptit=P('Titin','h17-titin',1);
 [[-.60,.20,.10],[.60,.20,.10]].forEach((q,i)=>{
  tube([[q[0]-.30,q[1],q[2]],[q[0]-.15,q[1]+.05,q[2]],[q[0],q[1],q[2]],[q[0]+.15,q[1]+.05,q[2]],[q[0]+.30,q[1],q[2]]],.010,0xffe0f0,Ptit,.9)});
 const Pmb=P('M-band proteins','h17-m-band-proteins',1);
 [[-.55],[.55]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.10,.014,6,20),0xfff0b0,q[0],.10,0,{op:.95,r:[0,0,0]},Pmb)});
 /* costameres rib the myofibril to the membrane */
 const Pcos=P('Costameres','h17-costameres',1);
 [-1.10,-.55,.00,.55,1.10].forEach((x,i)=>{
  ad(new T.TorusGeometry(.36,.016,6,24),0x8ad0ff,x,.10,0,{op:.85,r:[0,0,0]},Pcos)});
 /* alignment, myofibril organisation, branching, whole-cell architecture */
 const Palign=P('Sarcomere alignment','h17-sarcomere-alignment',1);
 [-1.10,.00,1.10].forEach((x,i)=>{
  tube([[x,.40,0],[x,.56,0]],.008,0xffffff,Palign,.85)});
 tube([[-1.10,.56,0],[1.10,.56,0]],.008,0xffffff,Palign,.85);
 const Porg=P('Myofibril organization','h17-myofibril-organization',1);
 cyl(.10,1.60,0xd86a72,0,-.30,.28,Porg,.5,[0,0,Math.PI/2]);
 cyl(.10,1.60,0xd86a72,0,-.52,-.20,Porg,.5,[0,0,Math.PI/2]);
 const Pbr=P('Myofibril branching','h17-myofibril-branching',1);
 tube([[.60,-.30,.28],[.86,-.40,.10],[1.10,-.52,-.20]],.075,0xe87a82,Pbr,.85);
 tube([[-.60,-.30,.28],[-.86,-.40,.10],[-1.10,-.52,-.20]],.075,0xe87a82,Pbr,.85);
 const Parch=P('Myocyte contractile architecture','h17-myocyte-contractile-architecture',1);
 ad(new T.CylinderGeometry(.62,.62,3.00,22,1,true),0xf0a8b0,0,-.30,0,{op:.12,r:[0,0,Math.PI/2]},Parch);
 lb([['Z disc',[-1.10,.44,.0]],['Thin filaments (actin)',[-.24,.44,.20]],['Thick filaments (myosin)',[-.55,.30,.0]],
  ['Myosin heads',[-.72,-.02,.10]],['Cross-bridges',[-.34,.30,.10]],['Actin binding sites',[-.30,-.06,.20]],
  ['Titin spring',[-.60,.34,.10]],['Nebulin',[-.24,.26,.20]],['M band',[-.55,-.06,.0]],
  ['Costameres',[.55,.42,.0]],['Sarcomere alignment',[.00,.66,.0]],['Myofibril organisation',[.10,-.30,.38]],
  ['Myofibril branching',[1.10,-.66,-.20]],['Contractile architecture',[-1.30,-.30,.20]]]);
 return {t:'Sarcomere: filaments, bands and cross-bridges',s:'Two sarcomeres enlarged about 200 000x (one sarcomere is about 2.2 micrometres long) | gold rings = Z discs, green = actin, red = myosin, pink springs = titin, blue = costameres | schematic, not to scale',
  rd:4.4,rm:6.0,cam:[-1.25,.22],tg:[0,.05,0]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Sarcomere: filaments, bands and cross-bridges (schematic, about 200000x)','hv17',0xffd24a,'Z discs, actin and myosin filaments, myosin heads and cross-bridges, titin, nebulin, M band, costameres, alignment');
}
HeartReg.define(ROWS);
})();
