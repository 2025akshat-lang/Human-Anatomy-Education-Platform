/* Human Atlas - BODY: urinary, endocrine and reproductive systems (schematic 3D, educational, not to scale; validation pending).
   bdUri1 kidney collecting system and bladder: minor and major calyces, papillary duct, detrusor muscle,
   ureteric constrictions, female and male urethra.
   bdUri2 nephron: Bowman capsule, proximal and distal convoluted tubules.
   bdEnd1 endocrine glands: anterior and posterior pituitary with the portal system, pancreatic islets,
   ovarian follicles, Leydig and Sertoli cells, diffuse endocrine cells.
   bdRep1 reproductive structures: spermatic cord, penile erectile bodies, scrotal layers, ovarian cortex and
   medulla, vulva and ovarian ligament. */
(function(){
if(!window.BodyReg)return;
window.BodyReg.add([
 ['Minor calyx','bdUri1'],['Major calyx','bdUri1'],['Papillary duct','bdUri1'],['Ureteric constrictions','bdUri1'],
 ['Detrusor muscle','bdUri1'],['Female urethra','bdUri1'],['Male urethra','bdUri1'],
 ['Bowman capsule','bdUri2'],['Proximal convoluted tubule','bdUri2'],['Distal convoluted tubule','bdUri2'],
 ['Anterior pituitary','bdEnd1'],['Posterior pituitary','bdEnd1'],['Hypothalamic-pituitary portal system','bdEnd1'],
 ['Pancreatic islets','bdEnd1'],['Ovarian follicles','bdEnd1'],['Testicular Leydig cells','bdEnd1'],
 ['Testicular Sertoli cells','bdEnd1'],['Diffuse endocrine cells','bdEnd1'],
 ['Spermatic cord','bdRep1'],['Penile erectile bodies','bdRep1'],['Scrotal layers','bdRep1'],
 ['Ovarian cortex and medulla','bdRep1'],['Vulva','bdRep1'],['Ovarian ligament','bdRep1']
].map(r=>({name:r[0],domain:r[0].indexOf('pituitary')>=0||r[0].indexOf('islet')>=0||r[0].indexOf('follicle')>=0||r[0].indexOf('Leydig')>=0||r[0].indexOf('Sertoli')>=0||r[0].indexOf('endocrine')>=0?'Endocrine system':r[0].indexOf('Spermatic')>=0||r[0].indexOf('Penile')>=0||r[0].indexOf('Scrotal')>=0||r[0].indexOf('Ovarian')>=0||r[0].indexOf('Vulva')>=0?'Reproductive system':'Urinary system',node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdUri1=['Kidney collecting system and bladder',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pk=part('Kidney (context)','Faint kidney outline so the calyces can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,16),0xb07050,-.34,.34,0,{s:[.20,.28,.14],op:.20},Pk);
 const Pmi=P('Minor calyx','Minor calyx',1);
 [[-.30,.52],[-.34,.36],[-.30,.20]].forEach((q,i)=>{
  ad(new T.ConeGeometry(.030,.070,10),0xf0d0b0,q[0],q[1],.06,{op:.9,r:[0,0,-1.2]},Pmi)});
 const Pma=P('Major calyx','Major calyx',1);
 tube([[-.30,.52,.04],[-.24,.36,.05],[-.20,.20,.04]],.030,0xf0c8a0,Pma,.95);
 const Ppd=P('Papillary duct','Papillary duct',1);
 [[-.32,.50],[.0,0]].forEach(()=>{});
 tube([[-.36,.56,.05],[-.32,.50,.05]],.008,0xf0e0c0,Ppd,.95);
 const Pde=P('Detrusor muscle','Detrusor muscle',1);
 ad(new T.SphereGeometry(1,20,16),0xe89080,.30,-.40,0,{s:[.16,.14,.13],op:.45},Pde);
 ad(new T.SphereGeometry(1,18,14),0xf0b0a0,.30,-.40,0,{s:[.13,.11,.10],op:.25},Pde);
 const Puc=P('Ureteric constrictions','Ureteric constrictions',1);
 tube([[-.20,.10,.03],[.04,-.10,.02],[.24,-.28,.01]],.018,0xe8c0a0,Puc,.95);
 [[-.18,.06],[.02,-.12],[.22,-.26]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.019,.006,6,14),0xffffff,q[0],q[1],.03,{op:.9,r:[.4,0,0]},Puc)});
 const Pfe=P('Female urethra','Female urethra',1);
 tube([[.30,-.54,0],[.30,-.66,0]],.012,0xe8b0a0,Pfe,.95);
 const Pma2=P('Male urethra','Male urethra',1);
 tube([[.42,-.54,0],[.50,-.62,.02],[.58,-.68,.04]],.012,0xe8a898,Pma2,.95);
 lb([['Minor calyces',[-.52,.50,.06]],['Major calyx',[-.52,.30,.05]],['Papillary duct',[-.52,.60,.05]],
  ['Ureter',[-.10,-.06,.02]],['Ureteric constrictions',[.34,-.20,.02]],['Detrusor muscle',[.52,-.36,0]]]);
 return {t:'Kidney collecting system and bladder',s:'Right kidney opened, with the bladder and both urethrae | cream = calyces and ducts, red = detrusor, white rings = ureteric constrictions | schematic, not to scale',
  rd:3.8,rm:5.4,cam:[-1.25,.18],tg:[.05,-.10,0]}}];
EYX.N.bdUri2=['Nephron: capsule and tubules',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pbc=P('Bowman capsule','Bowman capsule',1);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.62),0xf0d0c0,-.50,.20,0,{s:[.15,.13,.14],op:.35},Pbc);
 ad(new T.SphereGeometry(1,14,10),0xe85058,-.50,.16,0,{s:[.055,.050,.050],op:.9},Pbc);
 const Ppt=P('Proximal convoluted tubule','Proximal convoluted tubule',1);
 tube([[-.42,.10,0],[-.28,.18,.06],[-.12,.06,.10],[.02,.16,.06],[.14,.04,0]],.022,0xe8a060,Ppt,.95);
 const Pdt=P('Distal convoluted tubule','Distal convoluted tubule',1);
 tube([[.14,.04,0],[.26,.14,-.06],[.38,.02,-.08],[.46,-.10,-.02]],.018,0xd88050,Pdt,.95);
 tube([[.46,-.10,-.02],[.50,-.24,0]],.014,0xc07048,Pdt,.95);
 lb([['Bowman capsule',[-.62,.32,0]],['Glomerulus',[-.62,.10,0]],['Proximal tubule',[-.20,.28,.10]],
  ['Distal tubule',[.34,.24,-.08]],['Collecting duct',[.56,-.26,0]]]);
 return {t:'Nephron: capsule and tubules',s:'One nephron enlarged about 400x | cream capsule, red glomerulus, orange tubules | schematic, not to scale',
  rd:2.8,rm:4.2,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdEnd1=['Endocrine glands and cells',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,Q,op)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[sx,sy,sz],op:op},Q);
 const Ppit=part('Pituitary fossa (context)','Faint sella outline so the two lobes can be placed. Educational schematic.',0);
 blob(0,.70,.0,.14,.09,.12,0xe8d8c0,Ppit,.20);
 const Pap=P('Anterior pituitary','Anterior pituitary',1);
 blob(-.06,.66,.02,.09,.055,.06,0xe8a0a8,Pap,.9);
 const Ppp=P('Posterior pituitary','Posterior pituitary',1);
 blob(.06,.66,.02,.055,.045,.045,0x9ac0d8,Ppp,.9);
 const Ppor=P('Hypothalamic-pituitary portal system','Hypothalamic-pituitary portal system',1);
 tube([[0,.92,.0],[.0,.80,.0],[-.04,.72,.01]],.010,0xe85058,Ppor,.95);
 tube([[-.03,.86,.0],[-.07,.74,.01]],.008,0x4a76c8,Ppor,.95);
 const Pisl=P('Pancreatic islets','Pancreatic islets',1);
 blob(.42,.44,-.04,.20,.075,.08,0xd8c070,Pisl,.45);
 for(let i=0;i<4;i++)blob(.32+i*.06,.44,-.04,.018,.014,.014,0xf0e0a0,Pisl,.95);
 const Pfol=P('Ovarian follicles','Ovarian follicles',1);
 blob(-.44,.44,-.04,.16,.13,.10,0xf0c0b8,Pfol,.35);
 [[-.50,.48],[-.40,.42],[-.46,.36]].forEach((q,i)=>{
  blob(q[0],q[1],-.04,.030,.030,.030,0xf6e0a0,Pfol,.95);
  blob(q[0],q[1],-.04,.012,.012,.012,0xe8a0a8,Pfol,.95)});
 const Ple=P('Testicular Leydig cells','Testicular Leydig cells',1);
 blob(-.40,.12,.04,.09,.07,.07,0xd8b0a0,Ple,.5);
 [[-.44,.14],[-.36,.10]].forEach((q,i)=>blob(q[0],q[1],.04,.020,.016,.016,0xf0d070,Ple,.95));
 const Pse=P('Testicular Sertoli cells','Testicular Sertoli cells',1);
 [[-.44,.10],[-.36,.14]].forEach((q,i)=>{
  tube([[q[0],q[1]-.03,.04],[q[0],q[1]+.03,.04]],.008,0x9ac0d8,Pse,.95)});
 const Pdif=P('Diffuse endocrine cells','Diffuse endocrine cells',1);
 [[.42,.14,.04],[.50,.10,.04],[.58,.14,.04]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.020,.016,.016,0x9ae0c0,Pdif,.95)});
 tube([[.36,.14,.04],[.64,.14,.04]],.006,0x9ae0c0,Pdif,.7);
 lb([['Anterior pituitary',[-.24,.72,.02]],['Posterior pituitary',[.20,.72,.02]],['Portal system',[.16,.92,.0]],
  ['Pancreatic islets',[.62,.52,-.04]],['Ovarian follicles',[-.62,.50,-.04]],['Leydig cells',[-.52,.06,.04]]]);
 return {t:'Endocrine glands and cells',s:'Pituitary in its fossa with the portal link, pancreatic islets, ovarian follicles, testicular Leydig and Sertoli cells, and diffuse endocrine cells | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.18],tg:[0,.20,0]}}];
EYX.N.bdRep1=['Reproductive structures',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,Q,op)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[sx,sy,sz],op:op},Q);
 const Psc=P('Spermatic cord','Spermatic cord',1);
 tube([[-.30,.42,-.02],[-.34,.24,0],[-.36,.06,.02]],.030,0xe8c0a0,Psc,.95);
 tube([[-.32,.42,-.04],[-.36,.24,-.02],[-.38,.06,0]],.010,0xe85058,Psc,.9);
 const Ppe=P('Penile erectile bodies','Penile erectile bodies',1);
 [[-.05,.04],[.05,.04]].forEach((q,i)=>{
  tube([[q[0],-.10,.06],[q[0]+.02,-.26,.10],[q[0]+.03,-.40,.12]],.026,0xe8a0a8,Ppe,.9)});
 tube([[0,-.10,.02],[0,-.24,.04],[0,-.38,.06]],.020,0xd89098,Ppe,.9);
 const Psl=P('Scrotal layers','Scrotal layers',1);
 blob(-.36,-.04,.04,.11,.09,.09,0xe8c8b0,Psl,.30);
 blob(-.36,-.04,.04,.09,.07,.07,0xd8b0a0,Psl,.30);
 blob(-.36,-.04,.04,.05,.04,.04,0xf0e0d0,Psl,.85);
 const Poc=P('Ovarian cortex and medulla','Ovarian cortex and medulla',1);
 blob(.30,.36,0,.14,.11,.10,0xf0c0b8,Poc,.35);
 blob(.30,.36,0,.085,.065,.060,0xe8a898,Poc,.45);
 [[.26,.40],[.34,.38],[.30,.32]].forEach((q,i)=>blob(q[0],q[1],.02,.020,.018,.018,0xf6e0a0,Poc,.95));
 const Pvu=P('Vulva','Vulva',1);
 ad(new T.TorusGeometry(.085,.020,8,22),0xe8a0a8,.30,-.02,.02,{op:.9,r:[Math.PI/2,0,0]},Pvu);
 blob(.30,-.06,.04,.045,.030,.030,0xd88090,Pvu,.9);
 const Pol=P('Ovarian ligament','Ovarian ligament',1);
 tube([[.30,.26,0],[.26,.10,0],[.22,-.04,0]],.010,0xf0e0c0,Pol,.95);
 lb([['Spermatic cord',[-.46,.44,-.02]],['Erectile bodies',[.18,-.30,.12]],['Scrotal layers',[-.52,-.06,.04]],
  ['Ovarian cortex and medulla',[.46,.42,0]],['Vulva',[.46,-.06,.02]],['Ovarian ligament',[.16,.14,0]]]);
 return {t:'Reproductive structures',s:'Left: spermatic cord, erectile bodies and scrotal layers. Right: ovary with cortex and medulla, vulva and ovarian ligament | schematic, not to scale',
  rd:3.6,rm:5.2,cam:[-1.25,.18],tg:[0,.15,0]}}];
})();
