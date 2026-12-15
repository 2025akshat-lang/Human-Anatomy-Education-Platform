/* Human Atlas - BODY: cell biology, histology and microscopy (schematic 3D, educational, not to scale; validation pending).
   bdEmb2 a cell enlarged about 15 000x with its organelles, junctions, cytoskeleton and division stages.
   bdEmb3 tissue and method scenes: the four basic tissues, the three muscle types, bone and haematopoiesis,
   and the microscopy / staining panels. Scales are stated in the on-screen text. */
(function(){
if(!window.BodyReg)return;
window.BodyReg.add([
 ['Cell membrane','bdEmb2'],['Nucleolus','bdEmb2'],['Mitochondrion','bdEmb2'],['Rough endoplasmic reticulum','bdEmb2'],
 ['Smooth endoplasmic reticulum','bdEmb2'],['Golgi apparatus','bdEmb2'],['Lysosome','bdEmb2'],['Peroxisome','bdEmb2'],
 ['Ribosome','bdEmb2'],['Cytoskeleton','bdEmb2'],['Cilia','bdEmb2'],['Microvilli','bdEmb2'],['Tight junction','bdEmb2'],
 ['Adherens junction','bdEmb2'],['Desmosome','bdEmb2'],['Gap junction','bdEmb2'],['Stem cell niche','bdEmb2'],
 ['Mitosis','bdEmb2'],['Meiosis','bdEmb2'],['Apoptosis','bdEmb2'],['Necrosis','bdEmb2'],
 ['Epithelial tissue','bdEmb3'],['Connective tissue','bdEmb3'],['Cartilage histology','bdEmb3'],['Bone histology','bdEmb3'],
 ['Haematopoiesis','bdEmb3'],['Skeletal muscle histology','bdEmb3'],['Cardiac muscle histology','bdEmb3'],
 ['Smooth muscle histology','bdEmb3'],['Nervous tissue histology','bdEmb3'],['Light microscopy','bdEmb3'],
 ['Electron microscopy','bdEmb3'],['Immunohistochemistry','bdEmb3'],['Special stains','bdEmb3']
].map(r=>({name:r[0],domain:'Embryology, histology & cellular anatomy',node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdEmb2=['Cell: organelles and junctions',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,Q,op)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:op},Q);
 const Pm=P('Cell membrane','Cell membrane',1);
 ad(new T.SphereGeometry(1,26,18),0xf6e8f0,0,.10,0,{s:[.62,.52,.52],op:.18},Pm);
 const Pnu=part('Nucleus (context)','Nucleus drawn faintly; the nucleolus and the organelles around it are labelled. Educational schematic.',0);
 blob(-.10,.14,0,.20,.18,.18,0xd8b8e8,Pnu,.45);
 const Pnl=P('Nucleolus','Nucleolus',1);
 blob(-.06,.18,.02,.075,.065,.065,0x9a6fd0,Pnl,.95);
 const Pmi=P('Mitochondrion','Mitochondrion',1);
 [[.24,.28,.12],[.30,.02,-.10],[.12,-.24,.14]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,16,10),0xe07a9a,q[0],q[1],q[2],{s:[.075,.045,.045],op:.9,r:[0,0,i*.7]},Pmi);
  tube([[q[0]-.05,q[1],q[2]],[q[0],q[1]+.02,q[2]],[q[0]+.05,q[1],q[2]]],.008,0xf0a0b8,Pmi,.9)});
 const Prer=P('Rough endoplasmic reticulum','Rough endoplasmic reticulum',1);
 [[-.32,.30],[.00,.36]].forEach((q,i)=>{
  for(let k=0;k<3;k++)tube([[q[0]-.06,q[1]-k*.035,.06],[q[0],q[1]-k*.035,.10],[q[0]+.06,q[1]-k*.035,.06]],.008,0x8ac0e8,Prer,.9)});
 const Pser=P('Smooth endoplasmic reticulum','Smooth endoplasmic reticulum',1);
 tube([[-.34,-.10,.10],[-.24,-.02,.14],[-.14,-.10,.10]],.010,0x6aa8d8,Pser,.9);
 tube([[-.34,-.14,.08],[-.22,-.08,.12],[-.10,-.14,.08]],.008,0x6aa8d8,Pser,.9);
 const Pgo=P('Golgi apparatus','Golgi apparatus',1);
 [[.16,-.02,-.18],[.16,.02,-.16],[.16,.06,-.14]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.070,.010,6,18,Math.PI*1.2),0xf2c85a,q[0],q[1],q[2],{op:.9,r:[Math.PI/2,0,.4]},Pgo)});
 const Ply=P('Lysosome','Lysosome',1);
 blob(.36,-.20,.02,.045,.040,.040,0xf0a050,Ply,.95);
 const Ppe=P('Peroxisome','Peroxisome',1);
 blob(.44,-.02,-.06,.035,.032,.032,0xc8a060,Ppe,.95);
 const Pri=P('Ribosome','Ribosome',1);
 [[-.20,.40,.04],[-.14,.42,.02],[-.26,.38,.06]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.014,.012,.012,0x7a5ac0,Pri,.95)});
 const Pcy=P('Cytoskeleton','Cytoskeleton',1);
 [[-.40,-.30,.04],[.10,-.34,-.06],[.40,.16,.02]].forEach((q,i)=>{
  tube([[q[0]-.14,q[1],q[2]],[q[0],q[1]+.04,q[2]+.04],[q[0]+.14,q[1],q[2]]],.006,0x9aa0b0,Pcy,.9)});
 const Pci=P('Cilia','Cilia',1);
 [-.06,0,.06].forEach((x,i)=>{
  tube([[x,.60,.06],[x+.01,.70,.06],[x+.02,.78,.05]],.005,0x9ad8f0,Pci,.95)});
 const Pvi=P('Microvilli','Microvilli',1);
 [-.10,0,.10].forEach((x,i)=>{
  tube([[x+.30,-.46,.10],[x+.30,-.40,.10]],.006,0xbfe8f8,Pvi,.95)});
 const Pti=P('Tight junction','Tight junction',1);
 blob(.30,-.48,.24,.028,.014,.014,0xff8a8a,Pti,.95);
 const Pah=P('Adherens junction','Adherens junction',1);
 blob(.10,-.50,.24,.028,.016,.014,0xffc060,Pah,.95);
 const Pde=P('Desmosome','Desmosome',1);
 blob(-.10,-.50,.24,.026,.018,.014,0xe86a6a,Pde,.95);
 const Pgj=P('Gap junction','Gap junction',1);
 blob(-.30,-.48,.24,.028,.014,.014,0x8ad0ff,Pgj,.95);
 const Pst=P('Stem cell niche','Stem cell niche',1);
 blob(.46,.36,.10,.075,.055,.050,0x9ae0c0,Pst,.45);
 blob(.44,.34,.10,.026,.022,.020,0x6ac0a0,Pst,.95);
 const Pmt=P('Mitosis','Mitosis',1);
 [[-.46,.40],[-.40,.44],[-.46,.48]].forEach((q,i)=>{
  tube([[q[0],q[1],.10],[q[0]+.08,q[1],.10]],.007,0xffd24a,Pmt,.95)});
 const Pme=P('Meiosis','Meiosis',1);
 [[-.30,.44],[-.24,.48]].forEach((q,i)=>{
  tube([[q[0],q[1],.14],[q[0]+.08,q[1],.14]],.007,0xffb0c0,Pme,.95)});
 const Pap=P('Apoptosis','Apoptosis',1);
 blob(-.44,-.40,.16,.045,.040,.040,0xd8b8e8,Pap,.5);
 [[-.50,-.44],[-.38,-.36]].forEach((q,i)=>blob(q[0],q[1],.16,.016,.014,.014,0xb090d0,Pap,.95));
 const Pne=P('Necrosis','Necrosis',1);
 blob(-.20,-.40,.18,.055,.048,.046,0xd88080,Pne,.4);
 lb([['Cell membrane',[-.60,.40,.30]],['Nucleolus',[-.20,.34,.10]],['Mitochondria',[.40,.40,.12]],
  ['Rough ER',[-.44,.40,.08]],['Smooth ER',[-.44,-.22,.12]],['Golgi',[.24,-.10,-.18]]]);
 return {t:'Cell: organelles and junctions',s:'One cell enlarged about 15000x (about 20 micrometres across) | purple = nucleus, pink = mitochondria, blue = ER and membrane, gold = Golgi, red dots = junctions | schematic, not to scale',
  rd:3.2,rm:4.6,cam:[-1.25,.18],tg:[0,.05,0]}}];
EYX.N.bdEmb3=['Tissues and microscopy',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const cell=(x,y,z,s,col,Q,rot)=>ad(new T.CylinderGeometry(s,s,.03,6),col,x,y,z,{op:.9,r:rot||[Math.PI/2,0,0]},Q);
 const Pe=P('Epithelial tissue','Epithelial tissue',1);
 [-.90,-.80,-.70,-.60].forEach((x,i)=>cell(x,.60,0,.040,i%2?0xf0b0b8:0xe8a0a8,Pe));
 slab(1.10,.02,.24,0xf6d8c0,-.72,.55,0,Pe,{op:.6});
 const Pc=P('Connective tissue','Connective tissue',1);
 slab(1.10,.14,.24,0xf6e8c8,-.72,.40,0,Pc,{op:.5});
 [[-.90],[-.70],[-.50]].forEach((x,i)=>{
  tube([[x[0],.40,.04],[x[0]+.06,.44,.02],[x[0]+.12,.40,.04]],.008,0xe8d0a0,Pc,.9)});
 const Pca=P('Cartilage histology','Cartilage histology',1);
 slab(1.10,.14,.24,0xbfe0f0,-.72,.22,0,Pca,{op:.55});
 [[-.90],[-.70],[-.50]].forEach((x,i)=>{
  ad(new T.SphereGeometry(1,12,8),0x9ac8e0,x[0],.22,.04,{s:[.035,.026,.026],op:.95},Pca)});
 const Pbo=P('Bone histology','Bone histology',1);
 slab(1.10,.14,.24,0xe8e0cc,-.72,.04,0,Pbo,{op:.7});
 [[-.90],[-.70],[-.50]].forEach((x,i)=>{
  ad(new T.TorusGeometry(.030,.008,6,14),0xd8c8a8,x[0],.04,.04,{op:.9,r:[Math.PI/2,0,0]},Pbo)});
 const Pha=P('Haematopoiesis','Haematopoiesis',1);
 slab(1.10,.14,.24,0xf0c8c8,-.72,-.14,0,Pha,{op:.5});
 for(let i=0;i<5;i++)ad(new T.SphereGeometry(1,10,8),0xe89098,-.98+i*.13,-.14,.04,{s:[.022,.020,.020],op:.95},Pha);
 const Psk=P('Skeletal muscle histology','Skeletal muscle histology',1);
 [-.30,-.20,-.10].forEach((y,i)=>{
  ad(new T.CylinderGeometry(.028,.028,1.00,12),0xd8606a,-.72,y+.90,0,{op:.85,r:[0,0,Math.PI/2]},Psk)});
 const Pcm=P('Cardiac muscle histology','Cardiac muscle histology',1);
 [-.30,-.20].forEach((y,i)=>{
  ad(new T.CylinderGeometry(.030,.030,1.00,12),0xe8808a,-.72,y+.62,0,{op:.85,r:[0,0,Math.PI/2]},Pcm);
  ad(new T.TorusGeometry(.032,.006,6,14),0xffd24a,-.72,y+.62,0,{op:.9,r:[0,0,Math.PI/2]},Pcm)});
 const Psm=P('Smooth muscle histology','Smooth muscle histology',1);
 [[-.86,-.44],[-.62,-.48]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.024,.024,.42,12),0xf0a8b0,q[0],q[1],.0,{op:.85,r:[0,0,1.4]},Psm)});
 const Pnt=P('Nervous tissue histology','Nervous tissue histology',1);
 ad(new T.SphereGeometry(1,14,10),0xc0a0e8,-.86,-.62,.0,{s:[.045,.040,.040],op:.95},Pnt);
 [[-.80,-.60],[-.72,-.66]].forEach((q,i)=>{
  tube([[q[0],q[1],.0],[q[0]+.10,q[1]+.04,.0],[q[0]+.18,q[1],.0]],.008,0xc0a0e8,Pnt,.9)});
 /* microscopy and staining panels */
 const Plm=P('Light microscopy','Light microscopy',1);
 ad(new T.BoxGeometry(.34,.26,.03),0x2a3448,.10,.30,-.10,{op:.55},Plm);
 ad(new T.CylinderGeometry(.06,.06,.10,16),0x9ab0c8,.10,.44,-.10,{op:.9},Plm);
 cell(.10,.24,-.08,.045,0xf0b0b8,Plm);
 const Pem=P('Electron microscopy','Electron microscopy',1);
 ad(new T.BoxGeometry(.34,.26,.03),0x1a2230,.52,.30,-.10,{op:.6},Pem);
 ad(new T.CylinderGeometry(.045,.045,.12,16),0x8aa0b8,.52,.46,-.10,{op:.9},Pem);
 [[.44,.26],[.52,.22],[.60,.28]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0x9ac0e8,q[0],q[1],-.08,{s:[.016,.014,.014],op:.95},Pem)});
 const Pih=P('Immunohistochemistry','Immunohistochemistry',1);
 ad(new T.BoxGeometry(.34,.26,.03),0x2a3448,.10,-.06,-.10,{op:.55},Pih);
 [[.02,-.02],[.10,-.10],[.18,-.02]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0x6ae0a0,q[0],q[1],-.08,{s:[.020,.016,.016],op:.95},Pih)});
 const Pss=P('Special stains','Special stains',1);
 ad(new T.BoxGeometry(.34,.26,.03),0x2a3448,.52,-.06,-.10,{op:.55},Pss);
 [[.44,-.02],[.52,-.10],[.60,-.02]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),i%2?0xe8a0d0:0xf2d24a,q[0],q[1],-.08,{s:[.020,.016,.016],op:.95},Pss)});
 lb([['Epithelial',[-1.02,.62,0]],['Connective',[-1.02,.44,0]],['Cartilage',[-1.02,.26,0]],
  ['Bone',[-1.02,.08,0]],['Haematopoiesis',[-1.02,-.10,0]],['Skeletal muscle',[-.30,.94,0]]]);
 return {t:'Tissues and microscopy',s:'Left block: the four basic tissues and the three muscle types at about 400x. Right: light and electron microscopy panels and two staining panels | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.18],tg:[0,.10,0]}}];
})();
