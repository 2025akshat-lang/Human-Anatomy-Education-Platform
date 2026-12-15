/* Human Atlas - BODY: digestive system (schematic 3D, educational, not to scale; validation pending).
   bdDig1 the alimentary tube: lips, cheeks, oesophagus with its constrictions, gastric rugae, pylorus, jejunum,
   ileum, villi and crypts, ileocecal valve, appendix, anal canal with both sphincters.
   bdDig2 organs and peritoneum: cystic duct, pancreatic acini, greater and lesser omentum, mesentery, peritoneal recesses. */
(function(){
if(!window.BodyReg)return;
const D='Digestive system';
window.BodyReg.add([
 ['Lips','bdDig1'],['Cheeks','bdDig1'],['Oesophagus','bdDig1'],['Oesophageal constrictions','bdDig1'],['Gastric rugae','bdDig1'],
 ['Pylorus','bdDig1'],['Jejunum','bdDig1'],['Ileum','bdDig1'],['Intestinal villi','bdDig1'],['Intestinal crypts','bdDig1'],
 ['Ileocecal valve','bdDig1'],['Appendix','bdDig1'],['Anal canal','bdDig1'],['Internal anal sphincter','bdDig1'],
 ['External anal sphincter','bdDig1'],
 ['Cystic duct','bdDig2'],['Pancreatic acini','bdDig2'],['Greater omentum','bdDig2'],['Lesser omentum','bdDig2'],
 ['Mesentery','bdDig2'],['Peritoneal recesses','bdDig2']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const GUT=0xe8a882,GUT2=0xd89870,MUC=0xf0c0b0;
EYX.N.bdDig1=['Alimentary tube and its wall',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pl=P('Lips','Lips',1);
 ad(new T.TorusGeometry(.060,.016,8,22,Math.PI),0xe89098,0,1.20,.10,{op:.95,r:[Math.PI/2,0,0]},Pl);
 const Pch=P('Cheeks','Cheeks',1);
 [[-.14],[.14]].forEach((x,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xf0b8b0,x[0],1.16,.06,{s:[.045,.055,.035],op:.7},Pch)});
 const Poe=P('Oesophagus','Oesophagus',1);
 tube([[0,1.08,.06],[0,.80,.02],[0,.44,-.02]],.055,GUT,Poe,.9);
 const Pco=P('Oesophageal constrictions','Oesophageal constrictions',1);
 [1.00,.72,.48].forEach((y,i)=>{
  ad(new T.TorusGeometry(.052,.010,6,18),0xf0d0a0,0,y,.02,{op:.9,r:[Math.PI/2,0,0]},Pco)});
 const Pst=part('Stomach (context)','Faint stomach outline so the rugae and pylorus can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,14),GUT,-.10,.20,.02,{s:[.16,.18,.13],op:.35},Pst);
 const Pru=P('Gastric rugae','Gastric rugae',1);
 [.28,.22,.16,.10].forEach((y,i)=>{
  tube([[-.20,y,.10],[-.10,y+.01,.12],[.00,y,.10]],.012,MUC,Pru,.9)});
 const Ppy=P('Pylorus','Pylorus',1);
 ad(new T.TorusGeometry(.045,.012,8,18),0xf0c070,.04,.08,.02,{op:.95,r:[0,.5,0]},Ppy);
 const Pje=P('Jejunum','Jejunum',1);
 tube([[.05,.06,.02],[.16,.00,.04],[.20,-.14,.02]],.040,GUT2,Pje,.95);
 [[-.02],[.10]].forEach((q,i)=>{
  tube([[.06,-.18,.0],[.14,-.22,.04],[.10,-.28,.0]],.030,GUT2,Pje,.9)});
 const Pil=P('Ileum','Ileum',1);
 tube([[.20,-.20,.02],[.10,-.30,.02],[-.02,-.34,.02]],.034,GUT2,Pil,.95);
 const Pvi=P('Intestinal villi','Intestinal villi',1);
 [-.10,0,.10].forEach((x,i)=>{
  tube([[x,-.42,.10],[x,-.36,.10]],.010,MUC,Pvi,.95);
  ad(new T.SphereGeometry(1,10,8),MUC,x,-.36,.10,{s:[.014,.018,.012],op:.95},Pvi)});
 const Pcr=P('Intestinal crypts','Intestinal crypts',1);
 [-.08,0,.08].forEach((x,i)=>{
  tube([[x,-.42,.06],[x,-.48,.06]],.007,0xd89870,Pcr,.9)});
 const Piv=P('Ileocecal valve','Ileocecal valve',1);
 ad(new T.TorusGeometry(.030,.008,6,16),0xf0e0b0,.10,-.36,.02,{op:.95,r:[0,.6,0]},Piv);
 const Pap=P('Appendix','Appendix',1);
 tube([[.12,-.40,.02],[.20,-.48,.00],[.24,-.56,.02]],.016,GUT2,Pap,.95);
 const Pac=P('Anal canal','Anal canal',1);
 tube([[0,-.60,.02],[0,-.72,.02]],.028,0xd88878,Pac,.9);
 const Pia=P('Internal anal sphincter','Internal anal sphincter',1);
 ad(new T.TorusGeometry(.032,.010,6,18),0xe0a0a8,0,-.66,.02,{op:.9,r:[Math.PI/2,0,0]},Pia);
 const Pea=P('External anal sphincter','External anal sphincter',1);
 ad(new T.TorusGeometry(.042,.012,6,18),0xc0504a,0,-.74,.02,{op:.9,r:[Math.PI/2,0,0]},Pea);
 lb([['Lips',[.12,1.24,.10]],['Cheeks',[-.24,1.16,.06]],['Oesophagus',[-.16,.78,.02]],
  ['Constrictions',[-.18,.50,.02]],['Gastric rugae',[-.30,.24,.10]],['Pylorus',[.16,.10,.02]]]);
 return {t:'Alimentary tube and its wall',s:'Tube opened from mouth to anal canal | pink = mucosa and villi, orange = muscle wall, rings = sphincters and constrictions | schematic, not to scale',
  rd:4.2,rm:5.8,cam:[-1.25,.18],tg:[0,.10,0]}}];
EYX.N.bdDig2=['Organs, ducts and peritoneum',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const Pgb=part('Gallbladder and liver (context)','Faint organ outlines so the ducts and peritoneal sheets can be placed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,14),0x8a5a3a,-.34,.40,-.10,{s:[.30,.16,.20],op:.18},Pgb);
 ad(new T.SphereGeometry(1,16,12),0x6a8a4a,-.14,.28,.0,{s:[.07,.11,.06],op:.5},Pgb);
 const Pcd=P('Cystic duct','Cystic duct',1);
 tube([[-.14,.30,.02],[-.04,.26,-.02],[.06,.22,-.02]],.016,0x8ab060,Pcd,.95);
 tube([[.06,.22,-.02],[.16,.18,-.02]],.014,0x8ab060,Pcd,.95);
 const Pac=P('Pancreatic acini','Pancreatic acini',1);
 ad(new T.SphereGeometry(1,20,12),0xd8c070,.40,.10,-.06,{s:[.24,.09,.10],op:.5},Pac);
 for(let i=0;i<6;i++){
  ad(new T.SphereGeometry(1,10,8),0xe8d090,.26+i*.055,.10,-.06,{s:[.018,.014,.014],op:.9},Pac)}
 const Pgo=P('Greater omentum','Greater omentum',1);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.5),0xf0e0a0,0,-.06,.10,{s:[.34,.26,.10],op:.28,r:[.2,0,0]},Pgo);
 const Plo=P('Lesser omentum','Lesser omentum',1);
 ad(new T.BoxGeometry(.26,.20,.02),0xf0e8b0,-.06,.20,-.06,{op:.3,r:[.3,0,.2]},Plo);
 const Pme=P('Mesentery','Mesentery',1);
 ad(new T.BoxGeometry(.34,.26,.02),0xf6e8b8,.10,-.24,.06,{op:.26,r:[.2,.3,.4]},Pme);
 const Prc=P('Peritoneal recesses','Peritoneal recesses',1);
 ad(new T.SphereGeometry(1,14,10),0x9ad8f0,.30,-.14,.10,{s:[.075,.055,.050],op:.30},Prc);
 ad(new T.SphereGeometry(1,14,10),0x9ad8f0,-.30,.02,.06,{s:[.060,.045,.045],op:.30},Prc);
 lb([['Liver (context)',[-.46,.54,-.10]],['Gallbladder',[-.16,.16,.02]],['Cystic duct',[.10,.30,-.02]],
  ['Pancreatic acini',[.60,.16,-.06]],['Greater omentum',[.10,-.30,.16]],['Lesser omentum',[-.20,.30,-.06]]]);
 return {t:'Organs, ducts and peritoneum',s:'Upper abdomen from the front | green = biliary ducts, tan = pancreas, pale sheets = omenta and mesentery, blue = recesses | schematic, not to scale',
  rd:3.8,rm:5.4,cam:[-1.25,.18],tg:[.10,.10,0]}}];
})();
