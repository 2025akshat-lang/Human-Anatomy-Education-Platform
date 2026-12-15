/* Human Atlas - BODY: respiratory system (schematic 3D, educational, not to scale; validation pending).
   bdRes1 upper airway: external nose, nasal meatuses, the three pharyngeal parts, cricoid and arytenoid cartilages,
   vocal folds and laryngeal ventricles.
   bdRes2 chest: carina and the bronchial tree, pulmonary hilum, pleura and its recesses, respiratory muscles,
   plus an enlarged alveolar inset with type I and type II pneumocytes. */
(function(){
if(!window.BodyReg)return;
const D='Respiratory system';
window.BodyReg.add([
 ['External nose','bdRes1'],['Nasal meatuses','bdRes1'],['Nasopharynx','bdRes1'],['Oropharynx','bdRes1'],['Laryngopharynx','bdRes1'],
 ['Cricoid cartilage','bdRes1'],['Arytenoid cartilages','bdRes1'],['Vocal folds','bdRes1'],['Laryngeal ventricles','bdRes1'],
 ['Carina','bdRes2'],['Pulmonary hilum','bdRes2'],['Pleura','bdRes2'],['Pleural recesses','bdRes2'],['Respiratory muscles','bdRes2'],
 ['Type I pneumocytes','bdRes2'],['Type II pneumocytes','bdRes2']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const AIR=0x9ad0e8,CART=0xb8d0e0,MUC=0xf0b0b8;
EYX.N.bdRes1=['Upper airway and larynx',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pn=P('External nose','External nose',1);
 ad(new T.ConeGeometry(.10,.24,14),0xf0d0c0,0,.90,.10,{op:.85,r:[.5,0,0]},Pn);
 const Pme=P('Nasal meatuses','Nasal meatuses',1);
 [.86,.80,.74].forEach((y,i)=>{
  ad(new T.BoxGeometry(.14,.025,.16),AIR,0,y,.02,{op:.35,r:[.3,0,0]},Pme)});
 const Pnp=P('Nasopharynx','Nasopharynx',1);
 ad(new T.CylinderGeometry(.095,.090,.20,16,1,true),MUC,0,.62,-.04,{op:.35},Pnp);
 const Pop=P('Oropharynx','Oropharynx',1);
 ad(new T.CylinderGeometry(.100,.095,.20,16,1,true),0xe8a0a8,0,.40,-.02,{op:.35},Pop);
 const Plp=P('Laryngopharynx','Laryngopharynx',1);
 ad(new T.CylinderGeometry(.095,.080,.18,16,1,true),0xe098a0,0,.20,-.02,{op:.35},Plp);
 const Pcr=P('Cricoid cartilage','Cricoid cartilage',1);
 ad(new T.TorusGeometry(.075,.018,8,22),CART,0,.02,.06,{op:.95,r:[Math.PI/2,0,0]},Pcr);
 ad(new T.CylinderGeometry(.075,.075,.03,18,1,true),CART,0,-.01,.06,{op:.9},Pcr);
 const Par=P('Arytenoid cartilages','Arytenoid cartilages',1);
 [[-.03,.10,.04],[.03,.10,.04]].forEach((q,i)=>{
  ad(new T.ConeGeometry(.020,.045,10),CART,q[0],q[1],q[2],{op:.95},Par)});
 const Pvf=P('Vocal folds','Vocal folds',1);
 [[-.02],[.02]].forEach((x,i)=>{
  tube([[x[0],.10,.05],[x[0]+(i?-.02:.02),.06,.05],[x[0]+(i?-.04:.04),.02,.05]],.012,0xfff0f0,Pvf,.95)});
 const Plv=P('Laryngeal ventricles','Laryngeal ventricles',1);
 [[-.02],[.02]].forEach((x,i)=>{
  ad(new T.SphereGeometry(1,10,8),0x9ac0d8,x[0],.06,.02,{s:[.012,.016,.010],op:.9},Plv)});
 ad(new T.CylinderGeometry(.060,.050,.34,16,1,true),AIR,0,.40,.02,{op:.18},part('Air column (context)','Faint column showing the airway from the nose to the trachea. Educational schematic.',0));
 lb([['External nose',[.16,1.00,.12]],['Nasal meatuses',[-.20,.86,.02]],['Nasopharynx',[-.20,.66,-.04]],
  ['Oropharynx',[-.20,.40,-.02]],['Laryngopharynx',[-.20,.20,-.02]],['Cricoid cartilage',[-.18,.00,.08]]]);
 return {t:'Upper airway and larynx',s:'Left lateral view | pink = mucosa, pale blue = cartilage, white = vocal folds | schematic, not to scale',
  rd:3.4,rm:4.8,cam:[-1.25,.20],tg:[0,.40,0]}}];
EYX.N.bdRes2=['Bronchial tree, pleura and alveoli',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pcar=P('Carina','Carina',1);
 ad(new T.SphereGeometry(1,12,10),0xe8d0a0,0,.62,0,{s:[.035,.030,.030],op:.95},Pcar);
 const Pbt=part('Bronchial tree (context)','Airways drawn faintly so the carina, hilum and pleura can be placed. Educational schematic.',0);
 tube([[0,.62,0],[0,.80,0]],.045,AIR,Pbt,.4);
 tube([[0,.62,0],[-.26,.56,.02],[-.46,.44,.04],[-.58,.28,.02]],.026,AIR,Pbt,.45);
 tube([[0,.62,0],[.26,.56,.02],[.46,.44,.04],[.58,.28,.02]],.026,AIR,Pbt,.45);
 const Phi=P('Pulmonary hilum','Pulmonary hilum',1);
 ad(new T.TorusGeometry(.055,.014,8,18),0xffd24a,-.26,.54,.02,{op:.9,r:[0,Math.PI/2,0]},Phi);
 ad(new T.TorusGeometry(.055,.014,8,18),0xffd24a,.26,.54,.02,{op:.9,r:[0,Math.PI/2,0]},Phi);
 const Ppl=P('Pleura','Pleura',1);
 ad(new T.SphereGeometry(1,22,16),0x9ad8f0,-.36,.28,.02,{s:[.26,.40,.24],op:.14},Ppl);
 ad(new T.SphereGeometry(1,22,16),0x9ad8f0,.36,.28,.02,{s:[.26,.40,.24],op:.14},Ppl);
 const Prc=P('Pleural recesses','Pleural recesses',1);
 ad(new T.SphereGeometry(1,16,10),0x7ac0e8,-.40,-.12,.02,{s:[.10,.09,.09],op:.28},Prc);
 ad(new T.SphereGeometry(1,16,10),0x7ac0e8,.40,-.12,.02,{s:[.10,.09,.09],op:.28},Prc);
 const Prm=P('Respiratory muscles','Respiratory muscles',1);
 [[-.30,-.06],[.00,-.10],[.30,-.06]].forEach((q,i)=>{
  tube([[q[0]-.10,q[1],.16],[q[0],q[1]+.06,.18],[q[0]+.10,q[1],.16]],.020,0xc0504a,Prm,.95)});
 ad(new T.SphereGeometry(1,20,12),0xc0504a,0,-.30,.06,{s:[.34,.06,.18],op:.45},Prm);
 /* enlarged alveolar inset */
 const frame=part('Alveolar inset (about 1500x)','The box on the right is enlarged about 1500 times: an alveolus about 200 micrometres across, lined by flat type I cells and rounded type II cells.',0);
 ad(new T.BoxGeometry(1.10,.86,.03),0x0e1420,1.10,.40,.40,{op:.35},frame);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.62),0xf6d8e0,1.10,.34,.42,{s:[.30,.26,.28],op:.35},frame);
 const P1=P('Type I pneumocytes','Type I pneumocytes',1);
 [[.94,.44],[1.06,.48],[1.20,.44],[1.32,.40]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.055,.055,.010,6),0xbfe8f8,q[0],q[1],.46,{op:.9,r:[Math.PI/2,0,i*.4]},P1)});
 const P2=P('Type II pneumocytes','Type II pneumocytes',1);
 [[.98,.30],[1.14,.26],[1.30,.32]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),0xffc0d0,q[0],q[1],.44,{s:[.028,.024,.022],op:.95},P2)});
 lb([['Carina',[.12,.72,0]],['Pulmonary hilum',[-.40,.62,.02]],['Pleura',[-.66,.40,.02]],
  ['Pleural recesses',[-.56,-.20,.02]],['Respiratory muscles',[.00,-.42,.10]],['Inset 1500x',[1.10,.92,.40]]]);
 return {t:'Bronchial tree, pleura and alveoli',s:'Front view of both lungs | pale blue = pleura, gold rings = hila, red = respiratory muscles; alveolar inset on the right is enlarged about 1500x | schematic, not to scale',
  rd:5.0,rm:6.8,cam:[-1.25,.18],tg:[.30,.20,.10]}}];
})();
