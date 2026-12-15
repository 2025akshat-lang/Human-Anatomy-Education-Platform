/* Human Atlas - BODY: remaining reproductive, endocrine, skin, eye, ear and cell structures (schematic 3D, educational, not to scale; validation pending).
   bdFin13 male and female reproductive structures with the placenta and umbilical cord.
   bdFin14 endocrine cells: parafollicular C cells and the corpus luteum.
   bdFin15 skin and breast details. bdFin16 eye, ear and cell details. */
(function(){
if(!window.BodyReg)return;
const DR='Reproductive system',DE='Endocrine system',DS='Skin, special senses & breast',DB='Embryology, histology & cellular anatomy';
window.BodyReg.add([
 ['Tunica albuginea','bdFin13',DR],['Seminiferous tubules','bdFin13',DR],['Ejaculatory ducts','bdFin13',DR],
 ['Bulbourethral glands','bdFin13',DR],['Corpora cavernosa','bdFin13',DR],['Corpus spongiosum','bdFin13',DR],
 ['Fimbriae','bdFin13',DR],['Endometrium','bdFin13',DR],['Myometrium','bdFin13',DR],['Cervix','bdFin13',DR],
 ['Clitoris','bdFin13',DR],['Pelvic fascia','bdFin13',DR],['Broad ligament','bdFin13',DR],['Placenta','bdFin13',DR],
 ['Umbilical cord','bdFin13',DR],
 ['Parafollicular C cells','bdFin14',DE],['Corpus luteum','bdFin14',DE],
 ['Epidermis','bdFin15',DS],['Sebaceous gland','bdFin15',DS],['Eccrine sweat gland','bdFin15',DS],['Lobules','bdFin15',DS],
 ['Lactiferous ducts','bdFin15',DS],
 ['Cornea','bdFin16',DS],['Sclera','bdFin16',DS],['Lens','bdFin16',DS],['Retina','bdFin16',DS],
 ['Auditory ossicles','bdFin16',DS],['Semicircular canals','bdFin16',DS],
 ['Nucleus','bdFin16',DB],['Basement membrane','bdFin16',DB]
].map(r=>({name:r[0],domain:r[2],node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=n=>{try{const r=window.BodyReg.get(n);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':n}catch(e){return n}};
const P=(n,chip)=>part(n,note(n),chip||0);
EYX.N.bdFin13=['Reproductive structures, placenta and cord',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 /* male side */
 const Pta=P('Tunica albuginea','Tunica albuginea',1);
 ad(new T.SphereGeometry(1,18,14),0xf0e0d0,-.72,.30,0,{s:[.11,.14,.10],op:.30},Pta);
 const Pst=P('Seminiferous tubules','Seminiferous tubules',1);
 [[-.78,.34],[-.70,.28],[-.74,.22],[-.66,.32]].forEach((q,i)=>{
  tube([[q[0],q[1],.02],[q[0]+.05,q[1]-.04,.02],[q[0],q[1]-.08,.02]],.006,0xf0a8b8,Pst,.9)});
 const Ped=P('Ejaculatory ducts','Ejaculatory ducts',1);
 tube([[-.60,.20,0],[-.52,.10,.02],[-.46,.00,.02]],.010,0x9ac0e8,Ped,.95);
 const Pbg=P('Bulbourethral glands','Bulbourethral glands',1);
 bl(-.42,-.04,.04,.030,.026,.026,0xe8c070,Pbg,.95);
 const Pcc=P('Corpora cavernosa','Corpora cavernosa',1);
 tube([[-.50,-.10,.06],[-.42,-.24,.08],[-.34,-.36,.10]],.024,0xe8a0a8,Pcc,.9);
 tube([[-.46,-.10,.06],[-.38,-.24,.08],[-.30,-.36,.10]],.024,0xe8a0a8,Pcc,.9);
 const Pcs=P('Corpus spongiosum','Corpus spongiosum',1);
 tube([[-.48,-.10,.00],[-.40,-.26,.02],[-.32,-.40,.04]],.018,0xd89098,Pcs,.9);
 /* female side */
 const Pfi=P('Fimbriae','Fimbriae',1);
 [[.20,.40],[.24,.34],[.16,.34]].forEach((q,i)=>{
  tube([[q[0],q[1],.02],[q[0]+.06,q[1]-.04,.02]],.008,0xf0b0c0,Pfi,.9)});
 const Pen=P('Endometrium','Endometrium',1);
 ad(new T.CylinderGeometry(.10,.09,.30,18,1,true),0xf0b0c0,.34,.10,0,{op:.55},Pen);
 const Pmy=P('Myometrium','Myometrium',1);
 ad(new T.CylinderGeometry(.14,.13,.32,18,1,true),0xd88090,.34,.10,0,{op:.45},Pmy);
 const Pce=P('Cervix','Cervix',1);
 ad(new T.CylinderGeometry(.055,.070,.10,16),0xe8a0a8,.34,-.10,0,{op:.85},Pce);
 const Pcl=P('Clitoris','Clitoris',1);
 bl(.34,-.26,.06,.030,.045,.026,0xe8a0b8,Pcl,.95);
 const Ppf=P('Pelvic fascia','Pelvic fascia',1);
 ad(new T.SphereGeometry(1,18,12,0,Math.PI*2,0,Math.PI*.55),0xf0e8d0,.28,.06,0,{s:[.24,.20,.16],op:.18,r:[Math.PI,0,0]},Ppf);
 const Pbl=P('Broad ligament','Broad ligament',1);
 ad(new T.BoxGeometry(.18,.20,.010),0xf0e8c8,.16,.14,0,{op:.35,r:[0,.4,.1]},Pbl);
 const Ppl=P('Placenta','Placenta',1);
 ad(new T.CylinderGeometry(.18,.16,.035,22),0xe89098,.70,.42,0,{op:.8,r:[.2,0,0]},Ppl);
 [[.62,.44],[.72,.46],[.80,.42]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xd87080,q[0],q[1],.02,{s:[.020,.016,.014],op:.9},Ppl)});
 const Puc=P('Umbilical cord','Umbilical cord',1);
 tube([[.70,.40,0],[.78,.26,.02],[.86,.12,.02]],.026,0xf0e0d0,Puc,.9);
 tube([[.70,.40,.02],[.78,.26,.04],[.86,.12,.04]],.010,0xe85058,Puc,.9);
 tube([[.70,.38,-.02],[.78,.24,0],[.86,.10,0]],.010,0x4a76c8,Puc,.9);
 lb([['Tunica albuginea',[-.86,.44,0]],['Seminiferous tubules',[-.86,.18,0]],['Ejaculatory ducts',[-.56,.26,0]],
  ['Corpora cavernosa',[-.40,-.44,.10]],['Fimbriae',[.10,.46,.02]],['Endometrium',[.50,.20,0]],
  ['Myometrium',[.50,.00,0]],['Cervix',[.50,-.16,0]],['Broad ligament',[.06,.22,0]],
  ['Placenta',[.70,.54,0]],['Umbilical cord',[.94,.06,.02]]]);
 return {t:'Reproductive structures, placenta and cord',s:'Left: testis with tunica albuginea, tubules, ducts and erectile bodies. Right: uterus with endometrium, myometrium and cervix, fimbriae, clitoris, pelvic fascia, broad ligament, placenta and umbilical cord | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdFin14=['Endocrine cells: C cells and corpus luteum',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Pfo=P('Thyroid follicle (context)','Faint follicle so the parafollicular cells can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,18,14),0xf0e0c0,-.40,.10,0,{s:[.14,.14,.14],op:.30},Pfo);
 ad(new T.SphereGeometry(1,14,10),0xf6f0e0,-.40,.10,0,{s:[.10,.10,.10],op:.55},Pfo);
 const Pc=P('Parafollicular C cells','Parafollicular C cells',1);
 [[-.30,.16],[-.48,.20],[-.36,.02],[-.50,.04]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xe87078,q[0],q[1],.04,{s:[.020,.016,.016],op:.95},Pc)});
 const Pcl=P('Corpus luteum','Corpus luteum',1);
 ad(new T.SphereGeometry(1,18,14),0xf0c070,.30,.10,0,{s:[.13,.12,.12],op:.6},Pcl);
 [[.26,.14],[.34,.06],[.30,.18]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xf6e0a0,q[0],q[1],.06,{s:[.026,.022,.022],op:.95},Pcl)});
 lb([['Parafollicular C cells',[-.62,.24,0]],['Corpus luteum',[.48,.20,0]]]);
 return {t:'Endocrine cells: C cells and corpus luteum',s:'Enlarged about 300x | pale follicle with red parafollicular C cells on the left, corpus luteum on the right | schematic, not to scale',
  rd:2.6,rm:3.8,cam:[-1.25,.16],tg:[0,.10,0]}}];
EYX.N.bdFin15=['Skin details and breast ducts',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Pe=P('Epidermis','Epidermis',1);
 ad(new T.BoxGeometry(1.60,.10,.50),0xf6d8c0,0,.34,0,{op:.7},Pe);
 ad(new T.BoxGeometry(1.58,.03,.48),0xfff0e8,0,.30,0,{op:.85},Pe);
 const Psg=P('Sebaceous gland','Sebaceous gland',1);
 [[-.50],[.10]].forEach((x,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xf2d070,x[0],.24,.10,{s:[.045,.035,.035],op:.85},Psg);
  tube([[x[0],.28,.10],[x[0],.34,.10]],.008,0xf2d070,Psg,.9)});
 const Peg=P('Eccrine sweat gland','Eccrine sweat gland',1);
 tube([[.40,.30,.06],[.44,.18,.10],[.40,.06,.10]],.014,0x9ac0e8,Peg,.85);
 ad(new T.SphereGeometry(1,12,10),0x7ab0d0,.40,.04,.10,{s:[.040,.030,.030],op:.85},Peg);
 const Plo=P('Lobules','Lobules',1);
 [[-.30,-.16],[-.10,-.20],[.10,-.16]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xf0c0a8,q[0],q[1],.06,{s:[.070,.060,.055],op:.55},Plo)});
 const Pld=P('Lactiferous ducts','Lactiferous ducts',1);
 [[-.30,-.16],[-.10,-.20],[.10,-.16]].forEach((q,i)=>{
  tube([[q[0],q[1],.06],[q[0]*.4,-.06,.08],[0,.02,.10]],.010,0xf6d8c0,Pld,.9)});
 lb([['Epidermis',[-.70,.44,0]],['Sebaceous gland',[-.62,.24,.10]],['Eccrine sweat gland',[.52,.16,.10]],
  ['Lobules',[-.30,-.28,.06]],['Lactiferous ducts',[.16,.04,.10]]]);
 return {t:'Skin details and breast ducts',s:'Skin block enlarged about 40x with sebaceous and eccrine glands, and mammary lobules draining by lactiferous ducts | schematic, not to scale',
  rd:3.2,rm:4.6,cam:[-1.25,.16],tg:[0,.05,0]}}];
EYX.N.bdFin16=['Eye, ear and cell details',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Psc=P('Sclera','Sclera',1);
 ad(new T.SphereGeometry(1,22,16),0xf6f8fa,-.40,.20,0,{s:[.22,.22,.22],op:.35},Psc);
 const Pco=P('Cornea','Cornea',1);
 ad(new T.SphereGeometry(1,16,12,0,Math.PI*2,0,Math.PI*.5),0xbfe8f8,-.18,.20,0,{s:[.10,.09,.09],op:.45,r:[0,0,-Math.PI/2]},Pco);
 const PLe=P('Lens','Lens',1);
 ad(new T.SphereGeometry(1,16,12),0xd8e8f0,-.14,.20,0,{s:[.045,.070,.070],op:.6},PLe);
 const Pre=P('Retina','Retina',1);
 ad(new T.SphereGeometry(1,20,14),0xf0d8a0,-.44,.20,0,{s:[.20,.20,.20],op:.25},Pre);
 const Pso=P('Auditory ossicles','Auditory ossicles',1);
 [[.24,.34],[.32,.28],[.40,.22]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xf0e8d0,q[0],q[1],.0,{s:[.022,.018,.016],op:.95},Pso)});
 tube([[.24,.34,0],[.32,.28,0]],.006,0xf0e8d0,Pso,.9);
 tube([[.32,.28,0],[.40,.22,0]],.006,0xf0e8d0,Pso,.9);
 const Psc2=P('Semicircular canals','Semicircular canals',1);
 [[0,.0,0],[1.0,0,0],[0,0,1.0]].forEach((r,i)=>{
  ad(new T.TorusGeometry(.075,.010,6,20),0x9ac0e8,.56,.34,0,{op:.9,r:r},Psc2)});
 const Pnu=P('Nucleus','Nucleus',1);
 ad(new T.SphereGeometry(1,18,14),0xc0a0e8,-.20,-.30,0,{s:[.12,.11,.11],op:.55},Pnu);
 ad(new T.SphereGeometry(1,12,10),0x8a5fc0,-.17,-.28,.02,{s:[.045,.040,.040],op:.95},Pnu);
 ad(new T.TorusGeometry(.125,.008,6,22),0x9a6fd0,-.20,-.30,0,{op:.7},Pnu);
 const Pbm=P('Basement membrane','Basement membrane',1);
 ad(new T.BoxGeometry(.40,.020,.24),0x9ae0c0,.34,-.30,0,{op:.65},Pbm);
 [[.18,-.24],[.28,-.26],[.40,-.24],[.50,-.26]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xf0b0b8,q[0],q[1],.02,{s:[.024,.020,.018],op:.9},Pbm)});
 lb([['Sclera',[-.62,.34,0]],['Cornea',[-.08,.30,0]],['Lens',[-.06,.20,.10]],['Retina',[-.62,.06,0]],
  ['Auditory ossicles',[.28,.46,0]],['Semicircular canals',[.56,.48,0]],['Nucleus',[-.36,-.42,0]],
  ['Basement membrane',[.36,-.42,0]]]);
 return {t:'Eye, ear and cell details',s:'Left: eye with sclera, cornea, lens and retina. Right top: auditory ossicles and semicircular canals. Right bottom: a nucleus and a basement membrane with epithelial cells | schematic, not to scale',
  rd:3.4,rm:4.8,cam:[-1.25,.16],tg:[0,0,0]}}];
})();
