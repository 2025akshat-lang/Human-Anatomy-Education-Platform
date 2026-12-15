/* Human Atlas - BODY: skin, special senses and breast (schematic 3D, educational, not to scale; validation pending).
   bdSkin1 skin block with dermis, hypodermis, hair follicle and bulb, apocrine gland, nail unit, sensory receptors,
   mammary lobes and lactiferous sinus.
   bdSense1 eye: iris, ciliary body, macula, fovea, optic disc, aqueous chambers, vitreous body, lacrimal apparatus.
   bdSense2 ear, nose and tongue: tympanic membrane, auditory tube, organ of Corti, vestibular apparatus,
   olfactory epithelium and taste buds. */
(function(){
if(!window.BodyReg)return;
window.BodyReg.add([
 ['Dermis','bdSkin1'],['Hypodermis','bdSkin1'],['Hair follicle','bdSkin1'],['Hair bulb','bdSkin1'],['Apocrine sweat gland','bdSkin1'],
 ['Nail unit','bdSkin1'],['Cutaneous sensory receptors','bdSkin1'],['Mammary lobes','bdSkin1'],['Lactiferous sinus','bdSkin1'],
 ['Iris','bdSense1'],['Ciliary body','bdSense1'],['Macula','bdSense1'],['Fovea centralis','bdSense1'],['Optic disc','bdSense1'],
 ['Aqueous humour chambers','bdSense1'],['Vitreous body','bdSense1'],['Lacrimal apparatus','bdSense1'],
 ['Tympanic membrane','bdSense2'],['Auditory tube','bdSense2'],['Organ of Corti','bdSense2'],['Vestibular apparatus','bdSense2'],
 ['Olfactory epithelium','bdSense2'],['Taste buds','bdSense2']
].map(r=>({name:r[0],domain:'Skin, special senses & breast',node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdSkin1=['Skin: layers, appendages and breast',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const Pe=part('Epidermis (context)','Thin outer layer drawn faintly above the dermis. Educational schematic.',0);
 slab(2.30,.14,.60,0xf6d8c0,0,.44,.0,Pe,.55);
 const Pd=P('Dermis','Dermis',1);
 slab(2.30,.44,.60,0xf0b8a8,0,.16,.0,Pd,.6);
 const Ph=P('Hypodermis','Hypodermis',1);
 slab(2.30,.34,.60,0xf6e0b0,0,-.20,.0,Ph,.55);
 const Pfol=P('Hair follicle','Hair follicle',1);
 tube([[-.60,.52,.10],[-.62,.20,.12],[-.60,-.06,.10]],.035,0xc09070,Pfol,.85);
 ad(new T.CylinderGeometry(.010,.006,.30,8),0x6a4a3a,-.60,.72,.10,{op:.9,r:[.1,0,0]},Pfol);
 const Pbul=P('Hair bulb','Hair bulb',1);
 ad(new T.SphereGeometry(1,14,10),0xe8c0a0,-.60,-.10,.10,{s:[.045,.040,.040],op:.95},Pbul);
 ad(new T.SphereGeometry(1,12,8),0xd8a080,-.58,-.02,.10,{s:[.030,.024,.024],op:.9},Pbul);
 const Pgl=P('Apocrine sweat gland','Apocrine sweat gland',1);
 tube([[.10,.20,.16],[.16,.00,.18],[.22,.10,.16]],.026,0x9ac0d8,Pgl,.85);
 ad(new T.SphereGeometry(1,12,10),0x7ab0d0,.22,.10,.16,{s:[.050,.040,.040],op:.85},Pgl);
 tube([[.10,.20,.16],[.10,.40,.16]],.012,0x9ac0d8,Pgl,.9);
 const Pnail=P('Nail unit','Nail unit',1);
 slab(.18,.03,.26,0xfff0e8,.86,.44,.10,Pnail,.9);
 slab(.16,.06,.24,0xf0c0b0,.86,.38,.10,Pnail,.8);
 const Prec=P('Cutaneous sensory receptors','Cutaneous sensory receptors',1);
 [[-.20,.24,.18],[.00,.10,.20],[.34,.30,.18]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0x9ae0c0,q[0],q[1],q[2],{s:[.020,.016,.016],op:.95},Prec);
  tube([[q[0],q[1],q[2]],[q[0],q[1]-.10,q[2]],[q[0],q[1]-.18,q[2]]],.005,0x9ae0c0,Prec,.85)});
 const Plo=P('Mammary lobes','Mammary lobes',1);
 [[-.70,-.60],[-.50,-.66],[-.30,-.60]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xf0c0a8,q[0],q[1],.20,{s:[.085,.070,.065],op:.55},Plo)});
 const Psi=P('Lactiferous sinus','Lactiferous sinus',1);
 tube([[-.70,-.60,.20],[-.64,-.50,.22],[-.58,-.42,.24]],.014,0xf6d8c0,Psi,.9);
 ad(new T.SphereGeometry(1,12,10),0xfff0e0,-.58,-.42,.24,{s:[.028,.024,.024],op:.9},Psi);
 lb([['Dermis',[-1.00,.16,0]],['Hypodermis',[-1.00,-.20,0]],['Hair follicle',[-.76,.30,.12]],
  ['Hair bulb',[-.76,-.20,.10]],['Apocrine gland',[.34,.24,.16]],['Nail unit',[1.06,.50,.10]]]);
 return {t:'Skin: layers, appendages and breast',s:'Block of skin, enlarged about 40x, with a mammary lobe shown below | pink = dermis, cream = epidermis, yellow = fat, blue = gland | schematic, not to scale',
  rd:3.6,rm:5.2,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdSense1=['Eye: iris, retina landmarks and chambers',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const eyeball=part('Eyeball (context)','Faint globe so the iris, retina landmarks and chambers can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,26,18),0xdfe6f2,0,.20,0,{s:[.40,.40,.40],op:.12},eyeball);
 const Pvi=P('Vitreous body','Vitreous body',1);
 ad(new T.SphereGeometry(1,22,16),0x9ad8f0,.02,.20,-.02,{s:[.32,.32,.32],op:.22},Pvi);
 const Paq=P('Aqueous humour chambers','Aqueous humour chambers',1);
 ad(new T.SphereGeometry(1,16,12),0xbfe8f8,.20,.24,.20,{s:[.10,.09,.06],op:.30},Paq);
 ad(new T.SphereGeometry(1,16,12),0xbfe8f8,.12,.36,.24,{s:[.07,.06,.05],op:.30},Paq);
 const Pir=P('Iris','Iris',1);
 ad(new T.TorusGeometry(.135,.022,8,26),0x6a9ac0,.30,.20,.26,{op:.9,r:[0,Math.PI/2,0]},Pir);
 const Pci=P('Ciliary body','Ciliary body',1);
 ad(new T.TorusGeometry(.175,.026,8,26,Math.PI*1.2),0xd88090,.20,.20,.16,{op:.85,r:[0,Math.PI/2,0]},Pci);
 const Pma=P('Macula','Macula',1);
 ad(new T.CylinderGeometry(.055,.055,.008,16),0xffe08a,-.20,.20,-.28,{op:.95,r:[0,0,Math.PI/2]},Pma);
 const Pfv=P('Fovea centralis','Fovea centralis',1);
 ad(new T.CylinderGeometry(.018,.014,.010,14),0xffb040,-.22,.20,-.30,{op:.95,r:[0,0,Math.PI/2]},Pfv);
 const Pod=P('Optic disc','Optic disc',1);
 ad(new T.CylinderGeometry(.040,.040,.008,16),0xf0f0f0,-.26,.30,-.26,{op:.95,r:[0,0,Math.PI/2]},Pod);
 tube([[-.30,.32,-.28],[-.44,.40,-.30]],.030,0xf0d8b0,Pod,.9);
 const Pla=P('Lacrimal apparatus','Lacrimal apparatus',1);
 ad(new T.SphereGeometry(1,14,10),0x9ac0e8,.36,.46,.12,{s:[.055,.040,.035],op:.6},Pla);
 tube([[.34,.44,.14],[.32,.36,.20],[.30,.30,.24]],.008,0x9ac0e8,Pla,.9);
 lb([['Iris',[.44,.34,.26]],['Ciliary body',[.30,.42,.16]],['Macula',[-.34,.34,-.28]],
  ['Fovea centralis',[-.34,.16,-.32]],['Optic disc',[-.36,.44,-.26]],['Aqueous chambers',[.26,.46,.22]]]);
 return {t:'Eye: iris, retina landmarks and chambers',s:'Left eye seen from the temporal side | blue = vitreous and aqueous, grey ring = iris, pink ring = ciliary body, gold = macula and fovea | schematic, not to scale',
  rd:3.2,rm:4.6,cam:[-1.25,.18],tg:[0,.20,0]}}];
EYX.N.bdSense2=['Ear, nose and tongue receptors',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pty=P('Tympanic membrane','Tympanic membrane',1);
 ad(new T.CylinderGeometry(.13,.13,.012,24),0xf0d8b8,.50,.30,0,{op:.9,r:[0,0,Math.PI/2]},Pty);
 ad(new T.TorusGeometry(.13,.012,6,24),0xd8b898,.50,.30,0,{op:.9,r:[0,Math.PI/2,0]},Pty);
 const Pat=P('Auditory tube','Auditory tube',1);
 tube([[.48,.26,-.04],[.34,.18,-.10],[.18,.10,-.14]],.028,0xf0c8a8,Pat,.9);
 const Poc=P('Organ of Corti','Organ of Corti',1);
 ad(new T.CylinderGeometry(.045,.045,.34,16,1,true),0xe8c8a0,.32,.30,-.16,{op:.35,r:[0,0,Math.PI/2.2]},Poc);
 [[.24,.30,-.14],[.32,.30,-.16],[.40,.30,-.18]].forEach((q,i)=>{
  ad(new T.BoxGeometry(.010,.040,.020),0xf0e0c0,q[0],q[1],q[2],{op:.9},Poc)});
 const Pve=P('Vestibular apparatus','Vestibular apparatus',1);
 [[.34,.46,-.10],[.42,.40,-.06],[.38,.34,-.14]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.030,.010,6,16),0x9ac0e8,q[0],q[1],q[2],{op:.9,r:[i*.6,0,i*.4]},Pve)});
 const Pol=P('Olfactory epithelium','Olfactory epithelium',1);
 ad(new T.BoxGeometry(.30,.020,.16),0xf6e0a0,-.36,.16,.02,{op:.75,r:[0,0,.10]},Pol);
 [[-.48],[-.40],[-.32],[-.24]].forEach((x,i)=>{
  tube([[x[0],.16,.02],[x[0],.24,.02]],.006,0xffe08a,Pol,.95)});
 const Pta=P('Taste buds','Taste buds',1);
 [[-.10,-.10],[.02,-.12],[.14,-.10]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),0xe89098,q[0],q[1],.06,{s:[.045,.030,.035],op:.8},Pta);
  ad(new T.CylinderGeometry(.010,.006,.020,8),0xffe0a0,q[0],q[1]+.03,.06,{op:.95},Pta)});
 ad(new T.SphereGeometry(1,18,12),0xf0a8a8,.02,-.20,.04,{s:[.20,.06,.10],op:.35},part('Tongue (context)','Faint tongue outline so the taste buds can be placed. Educational schematic.',0));
 lb([['Tympanic membrane',[.66,.40,0]],['Auditory tube',[.10,.06,-.14]],['Organ of Corti',[.34,.46,-.16]],
  ['Vestibular apparatus',[.52,.52,-.08]],['Olfactory epithelium',[-.36,.32,.02]],['Taste buds',[.14,.00,.06]]]);
 return {t:'Ear, nose and tongue receptors',s:'Left: organ of Corti, vestibular apparatus, tympanic membrane and auditory tube. Right: olfactory epithelium and taste buds | schematic, not to scale',
  rd:3.4,rm:4.8,cam:[-1.25,.18],tg:[0,.10,0]}}];
})();
