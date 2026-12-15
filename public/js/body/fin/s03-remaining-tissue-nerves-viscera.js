/* Human Atlas - BODY: remaining soft tissue, brain surface, vessels and viscera (schematic 3D, educational, not to scale; validation pending).
   bdFin8 tendon, ligament, fibrous joint, articular disc, joint capsule. bdFin9 cerebral lobes, central and lateral
   sulci, meninges, cauda equina and brachial plexus. bdFin10 interventricular septum and the two venae cavae.
   bdFin11 digestive details. bdFin12 nephron and lower urinary tract. */
(function(){
if(!window.BodyReg)return;
const DA='General anatomy & joints',DB='Central & peripheral nervous system',DC='Cardiovascular & lymphatic',DD='Digestive system',DE='Urinary system';
window.BodyReg.add([
 ['Tendon','bdFin8',DA],['Ligament','bdFin8',DA],['Fibrous joint','bdFin8',DA],['Articular disc','bdFin8',DA],['Joint capsule','bdFin8',DA],
 ['Frontal lobe','bdFin9',DB],['Parietal lobe','bdFin9',DB],['Temporal lobe','bdFin9',DB],['Occipital lobe','bdFin9',DB],
 ['Central sulcus','bdFin9',DB],['Lateral sulcus','bdFin9',DB],['Meninges','bdFin9',DB],['Cauda equina','bdFin9',DB],['Brachial plexus','bdFin9',DB],
 ['Interventricular septum','bdFin10',DC],['Superior vena cava','bdFin10',DC],['Inferior vena cava','bdFin10',DC],
 ['Plicae circulares','bdFin11',DD],['Caecum','bdFin11',DD],['Rectum','bdFin11',DD],['Portal triad','bdFin11',DD],['Sinusoids','bdFin11',DD],
 ['Common bile duct','bdFin11',DD],['Pancreatic duct','bdFin11',DD],['Islets of Langerhans','bdFin11',DD],['Peritoneum','bdFin11',DD],
 ['Afferent arteriole','bdFin12',DE],['Glomerulus','bdFin12',DE],['Efferent arteriole','bdFin12',DE],['Peritubular capillaries','bdFin12',DE],
 ['Vasa recta','bdFin12',DE],['Loop of Henle','bdFin12',DE],['Collecting duct','bdFin12',DE],['Juxtaglomerular apparatus','bdFin12',DE],
 ['Ureter','bdFin12',DE],['Trigone','bdFin12',DE],['Internal urethral sphincter','bdFin12',DE],['External urethral sphincter','bdFin12',DE]
].map(r=>({name:r[0],domain:r[2],node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=n=>{try{const r=window.BodyReg.get(n);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':n}catch(e){return n}};
const P=(n,chip)=>part(n,note(n),chip||0);
EYX.N.bdFin8=['Tendon, ligament and joint soft tissues',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Pt=P('Tendon','Tendon',1);
 ad(new T.CylinderGeometry(.030,.026,.46,14),0xf0e8d8,-.60,.10,0,{op:.95,r:[0,0,.15]},Pt);
 [[-.70,.28],[-.66,.16],[-.62,.04]].forEach((q,i)=>{
  ad(new T.TorusGeometry(.030,.006,6,14),0xe8dcc0,q[0],q[1],0,{op:.9,r:[0,0,1.4]},Pt)});
 const Pl=P('Ligament','Ligament',1);
 tube([[-.20,.30,0],[-.10,.16,0],[.00,.02,0]],.020,0xf6e0a8,Pl,.95);
 tube([[-.20,.30,.06],[-.10,.16,.06],[.00,.02,.06]],.020,0xf6e0a8,Pl,.95);
 const Pfj=P('Fibrous joint','Fibrous joint',1);
 ad(new T.BoxGeometry(.24,.16,.16),0xe9e2cf,.36,.24,0,{op:.9},Pfj);
 ad(new T.BoxGeometry(.24,.16,.16),0xe9e2cf,.36,-.02,0,{op:.9},Pfj);
 tube([[.26,.16,.08],[.36,.20,.08],[.46,.16,.08]],.006,0xffffff,Pfj,.95);
 const Pad=P('Articular disc','Articular disc',1);
 ad(new T.CylinderGeometry(.11,.11,.025,20),0x9ad0f0,.36,-.10,0,{op:.85},Pad);
 const Pjc=P('Joint capsule','Joint capsule',1);
 ad(new T.SphereGeometry(1,18,14),0xe0d0f0,.36,.10,0,{s:[.19,.20,.15],op:.22},Pjc);
 lb([['Tendon',[-.74,.34,0]],['Ligament',[-.16,.36,0]],['Fibrous joint',[.50,.30,0]],
  ['Articular disc',[.50,-.16,0]],['Joint capsule',[.50,.10,.14]]]);
 return {t:'Tendon, ligament and joint soft tissues',s:'Cream = tendon with its sheath, gold = ligament, blue = articular disc, pale shell = joint capsule | schematic, not to scale',
  rd:3.0,rm:4.4,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdFin9=['Cerebral surface, meninges, cauda equina and brachial plexus',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o)=>ad(new T.SphereGeometry(1,18,14),col,x,y,z,{s:[sx,sy,sz],op:o},Q);
 const Pfr=P('Frontal lobe','Frontal lobe',1);
 bl(-.26,.34,.20,.18,.15,.24,0x6a9ae8,Pfr,.45);
 const Ppa=P('Parietal lobe','Parietal lobe',1);
 bl(.16,.38,.06,.16,.14,.20,0x56c26a,Ppa,.45);
 const Pte=P('Temporal lobe','Temporal lobe',1);
 bl(-.02,.16,.24,.16,.10,.16,0xf2a03c,Pte,.45);
 const Poc=P('Occipital lobe','Occipital lobe',1);
 bl(.34,.30,-.24,.13,.12,.14,0xe86f9a,Poc,.45);
 const Pcs=P('Central sulcus','Central sulcus',1);
 tube([[-.06,.52,.10],[.00,.44,.16],[.04,.30,.18]],.012,0xffffff,Pcs,.95);
 const Pls=P('Lateral sulcus','Lateral sulcus',1);
 tube([[-.24,.22,.28],[-.06,.18,.30],[.10,.20,.26]],.012,0xffffff,Pls,.95);
 const Pme=P('Meninges','Meninges',1);
 ad(new T.SphereGeometry(1,20,14),0xd8e8f8,-.02,.30,.04,{s:[.40,.30,.36],op:.13},Pme);
 ad(new T.SphereGeometry(1,20,14),0xc8d8e8,-.02,.30,.04,{s:[.37,.28,.33],op:.13},Pme);
 const Pce=P('Cauda equina','Cauda equina',1);
 [[-.06,-.06],[-.02,-.02],[.02,-.06],[.06,-.02]].forEach((q,i)=>{
  tube([[q[0],-.10,.02],[q[0]*1.2,-.30,.02],[q[0]*1.4,-.46,.02]],.008,0xffe08a,Pce,.95)});
 const Pbp=P('Brachial plexus','Brachial plexus',1);
 [[-.52,-.06],[-.46,-.02],[-.40,-.08]].forEach((q,i)=>{
  tube([[-.30,-.02,.06],[q[0],q[1],.08],[q[0]-.10,q[1]-.10,.08]],.010,0xffd24a,Pbp,.95)});
 lb([['Frontal lobe',[-.44,.50,.20]],['Parietal lobe',[.30,.52,.06]],['Temporal lobe',[-.10,.06,.30]],
  ['Occipital lobe',[.46,.42,-.24]],['Central sulcus',[.10,.56,.10]],['Lateral sulcus',[.16,.12,.28]],
  ['Meninges',[-.02,.62,.04]],['Cauda equina',[.16,-.46,.02]],['Brachial plexus',[-.66,-.16,.08]]]);
 return {t:'Cerebral surface, meninges, cauda equina and brachial plexus',s:'Left: cerebral lobes with the central and lateral sulci and the meninges. Right: cauda equina and the brachial plexus | schematic, not to scale',
  rd:4.2,rm:5.8,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdFin10=['Interventricular septum and the venae cavae',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Piv=P('Interventricular septum','Interventricular septum',1);
 ad(new T.CylinderGeometry(.55,.55,.60,22,1,true,-.30,.60),0xd85860,-.55,-.10,.10,{op:.55,r:[0,0,.10]},Piv);
 const heart=part('Heart (context)','Faint cardiac outline so the septum and the caval veins can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,14),0xd8505a,0,-.20,.10,{s:[.40,.55,.34],op:.10},heart);
 const Psv=P('Superior vena cava','Superior vena cava',1);
 tube([[.10,.86,-.10],[.10,.52,-.06],[.12,.30,0]],.060,0x4a76c8,Psv,.9);
 const Pivc=P('Inferior vena cava','Inferior vena cava',1);
 tube([[.10,-.70,-.06],[.10,-.36,-.02],[.12,-.16,0]],.065,0x4a76c8,Pivc,.9);
 lb([['Interventricular septum',[-.86,.20,.10]],['Superior vena cava',[.28,1.00,-.10]],
  ['Inferior vena cava',[.28,-.86,-.06]]]);
 return {t:'Interventricular septum and the venae cavae',s:'Right ventricular side of the septum, with the superior and inferior venae cavae entering the right atrium | blue = veins | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.18],tg:[0,0,0]}}];
EYX.N.bdFin11=['Digestive details: gut folds, ducts and portal triad',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Ppl=P('Plicae circulares','Plicae circulares',1);
 [.40,.28,.16,.04].forEach((y,i)=>{
  ad(new T.TorusGeometry(.10,.014,6,20,Math.PI),0xf0c0b0,-.70,y,0,{op:.9,r:[0,Math.PI/2,0]},Ppl)});
 ad(new T.CylinderGeometry(.10,.10,.52,18,1,true),0xe8a882,-.70,.22,0,{op:.25,r:[0,0,0]},Ppl);
 const Pca=P('Caecum','Caecum',1);
 ad(new T.SphereGeometry(1,16,12),0xe8a882,-.20,.10,0,{s:[.10,.10,.10],op:.5},Pca);
 const Pre=P('Rectum','Rectum',1);
 ad(new T.CylinderGeometry(.075,.060,.36,16,1,true),0xd88878,.10,-.30,0,{op:.55},Pre);
 ad(new T.TorusGeometry(.078,.012,6,18),0xe0a0a8,.10,-.16,0,{op:.9,r:[Math.PI/2,0,0]},Pre);
 const Ppt=P('Portal triad','Portal triad',1);
 tube([[.36,.30,0],[.48,.24,.04]],.020,0x8a5a3a,Ppt,.95);
 tube([[.36,.24,.04],[.48,.20,.06]],.016,0x4a76c8,Ppt,.95);
 tube([[.36,.18,.04],[.48,.16,.06]],.014,0xe85058,Ppt,.95);
 const Psi=P('Sinusoids','Sinusoids',1);
 [[.60,.30],[.66,.24],[.72,.18]].forEach((q,i)=>{
  tube([[q[0],q[1],.04],[q[0]+.06,q[1]-.02,.04]],.012,0xf0b0a0,Psi,.9)});
 const Pcb=P('Common bile duct','Common bile duct',1);
 tube([[.36,.10,.02],[.48,.02,.04],[.58,-.06,.04]],.014,0x8ab060,Pcb,.95);
 const Ppd=P('Pancreatic duct','Pancreatic duct',1);
 tube([[.60,.10,-.02],[.68,.04,.0],[.72,-.02,.02]],.012,0xd8c070,Ppd,.95);
 const Pil=P('Islets of Langerhans','Islets of Langerhans',1);
 [[.62,.16],[.68,.12]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,10,8),0xf0e0a0,q[0],q[1],-.02,{s:[.018,.014,.014],op:.95},Pil)});
 const Ppe=P('Peritoneum','Peritoneum',1);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.55),0xf0e8c8,0,.10,0,{s:[.34,.30,.20],op:.18,r:[Math.PI,0,0]},Ppe);
 lb([['Plicae circulares',[-.90,.34,0]],['Caecum',[-.36,.10,0]],['Rectum',[.24,-.34,0]],
  ['Portal triad',[.62,.34,.04]],['Sinusoids',[.84,.30,.04]],['Common bile duct',[.70,-.10,.04]],
  ['Pancreatic duct',[.86,-.04,.02]],['Peritoneum',[.00,.40,.20]]]);
 return {t:'Digestive details: gut folds, ducts and portal triad',s:'Gut folds and rectum on the left, portal triad with its ducts and sinusoids on the right, peritoneum as a pale sheet | schematic, not to scale',
  rd:3.8,rm:5.4,cam:[-1.25,.18],tg:[0,.05,0]}}];
EYX.N.bdFin12=['Nephron vessels and lower urinary tract',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const Paf=P('Afferent arteriole','Afferent arteriole',1);
 tube([[-.90,.24,0],[-.74,.20,.02],[-.62,.16,.02]],.016,0xe85058,Paf,.95);
 const Pgl=P('Glomerulus','Glomerulus',1);
 ad(new T.SphereGeometry(1,16,12),0xe87078,-.54,.16,.02,{s:[.055,.050,.050],op:.9},Pgl);
 [[-.58,.20],[-.50,.12]].forEach((q,i)=>tube([[q[0],q[1],.02],[q[0]+.04,q[1]-.04,.02]],.008,0xf0a0a8,Pgl,.9));
 const Pef=P('Efferent arteriole','Efferent arteriole',1);
 tube([[-.46,.18,.02],[-.36,.24,.02],[-.28,.28,.02]],.012,0xd84852,Pef,.95);
 const Ppc=P('Peritubular capillaries','Peritubular capillaries',1);
 [[-.40,.06],[-.30,.00],[-.20,.06]].forEach((q,i)=>{
  tube([[q[0],q[1],.06],[q[0]+.06,q[1]-.04,.06],[q[0]+.12,q[1],.06]],.008,0x9a6fd0,Ppc,.9)});
 const Pvr=P('Vasa recta','Vasa recta',1);
 [[.06],[.12],[.18]].forEach((x,i)=>{
  tube([[x[0],.10,0],[x[0],-.16,.02],[x[0],-.40,.02]],.007,i%2?0x4a76c8:0xe85058,Pvr,.9)});
 const Plh=P('Loop of Henle','Loop of Henle',1);
 tube([[-.10,.06,0],[-.06,-.20,.02],[-.10,-.44,.02],[.00,-.48,.02],[.04,-.20,.02]],.010,0xe8a060,Plh,.95);
 const Pcd=P('Collecting duct','Collecting duct',1);
 tube([[.04,-.20,.02],[.10,-.10,.02],[.16,.06,.02],[.20,.22,.02]],.012,0xd88050,Pcd,.95);
 const Pjg=P('Juxtaglomerular apparatus','Juxtaglomerular apparatus',1);
 ad(new T.SphereGeometry(1,12,10),0xffd24a,-.44,.12,.04,{s:[.026,.020,.020],op:.95},Pjg);
 const Pur=P('Ureter','Ureter',1);
 tube([[.30,-.10,.02],[.42,-.30,.02],[.50,-.50,.02]],.020,0xe8c0a0,Pur,.95);
 const Ptr=P('Trigone','Trigone',1);
 tube([[.42,-.62,.02],[.52,-.56,.02],[.62,-.62,.02],[.42,-.62,.02]],.008,0xffffff,Ptr,.9);
 const Piu=P('Internal urethral sphincter','Internal urethral sphincter',1);
 ad(new T.TorusGeometry(.032,.010,6,16),0xe0a0a8,.52,-.68,.02,{op:.9,r:[Math.PI/2,0,0]},Piu);
 const Peu=P('External urethral sphincter','External urethral sphincter',1);
 ad(new T.TorusGeometry(.042,.012,6,16),0xc0504a,.52,-.76,.02,{op:.9,r:[Math.PI/2,0,0]},Peu);
 lb([['Afferent arteriole',[-1.02,.28,0]],['Glomerulus',[-.54,.28,.02]],['Efferent arteriole',[-.20,.34,.02]],
  ['Peritubular capillaries',[-.30,-.06,.06]],['Vasa recta',[.24,.16,0]],['Loop of Henle',[-.16,-.52,.02]],
  ['Collecting duct',[.26,.28,.02]],['Juxtaglomerular apparatus',[-.40,.06,.04]],['Ureter',[.60,-.34,.02]],
  ['Trigone',[.62,-.52,.02]],['Internal sphincter',[.66,-.68,.02]],['External sphincter',[.66,-.78,.02]]]);
 return {t:'Nephron vessels and lower urinary tract',s:'One nephron with its vessels and the loop of Henle, then the ureter, trigone and both urethral sphincters | red = arterioles, purple = peritubular capillaries, orange = tubules | schematic, not to scale',
  rd:3.4,rm:4.8,cam:[-1.25,.18],tg:[0,-.10,0]}}];
})();
