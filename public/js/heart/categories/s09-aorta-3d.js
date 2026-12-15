/* Human Atlas - HEART SCENE 09: Aorta (schematic 3D, educational, not to scale; validation pending).
   Root with sinuses and coronary ostia, ascending aorta, arch with its three branches, isthmus, descending aorta,
   ligamentum arteriosum, plus wall / elastic lamellae / vasa vasorum shown as nested layers.
   Registers EYX.N.hv09 + a Library card; marks the category-09 rows as status 'm' with node hv09. */
(function(){
if(!window.HeartReg)return;
const NODE="hv09";
const ROWS=[
{"id": "h09-aortic-root", "status": "m", "info": "The short segment of aorta at its origin, containing the aortic valve, the sinuses of Valsalva and the coronary ostia.", "tags": ["aorta", "root"], "node": "hv09"},
{"id": "h09-aortic-annulus", "status": "m", "info": "The fibrous ring at the base of the aortic root where the cusps attach; the surgical annulus is a virtual ring drawn through the cusp bases.", "tags": ["aorta", "annulus"], "parent": "h09-aortic-root", "node": "hv09"},
{"id": "h09-aortic-sinuses", "status": "m", "info": "The three bulges of the aortic root behind the cusps, two of which give rise to the coronary arteries.", "tags": ["aorta", "sinus"], "parent": "h09-aortic-root", "node": "hv09"},
{"id": "h09-sinus-of-valsalva", "status": "m", "info": "Another name for each of the three sinuses of the aortic root, formed by the outward bulge of the wall behind a cusp.", "tags": ["aorta", "sinus"], "parent": "h09-aortic-sinuses", "node": "hv09"},
{"id": "h09-ascending-aorta", "status": "m", "info": "The first part of the aorta, about 5 cm long, running up from the aortic root inside the pericardium to the start of the arch.", "tags": ["aorta", "ascending"], "parent": "h09-aortic-root", "node": "hv09"},
{"id": "h09-aortic-arch", "status": "m", "info": "The curved part of the aorta that passes over the left pulmonary artery and gives off the three large arteries to the head, neck and arms.", "tags": ["aorta", "arch"], "node": "hv09"},
{"id": "h09-descending-thoracic-aorta", "status": "m", "info": "The part of the aorta running down behind the heart in the posterior mediastinum, giving branches to the chest wall and esophagus.", "tags": ["aorta", "descending"], "parent": "h09-aortic-arch", "node": "hv09"},
{"id": "h09-aortic-isthmus", "status": "m", "info": "The slight narrowing of the aorta just beyond the left subclavian artery, at the attachment of the ligamentum arteriosum.", "tags": ["aorta", "landmark"], "parent": "h09-aortic-arch", "node": "hv09"},
{"id": "h09-right-coronary-ostium", "status": "m", "info": "The opening of the right coronary artery in the right aortic sinus, near the upper part of the sinus.", "tags": ["aorta", "ostium"], "parent": "h09-aortic-root", "node": "hv09"},
{"id": "h09-left-coronary-ostium", "status": "m", "info": "The opening of the left coronary artery in the left aortic sinus, just below the sinotubular junction.", "tags": ["aorta", "ostium"], "parent": "h09-aortic-root", "node": "hv09"},
{"id": "h09-brachiocephalic-trunk", "status": "m", "info": "The first and largest branch of the aortic arch, dividing into the right subclavian and right common carotid arteries.", "tags": ["aorta", "branch"], "parent": "h09-aortic-arch", "node": "hv09"},
{"id": "h09-left-common-carotid-artery", "status": "m", "info": "The second branch of the aortic arch, ascending in the neck to divide into the internal and external carotid arteries.", "tags": ["aorta", "branch"], "parent": "h09-aortic-arch", "node": "hv09"},
{"id": "h09-left-subclavian-artery", "status": "m", "info": "The third branch of the aortic arch, passing to the left arm and giving off the vertebral artery on the way.", "tags": ["aorta", "branch"], "parent": "h09-aortic-arch", "node": "hv09"},
{"id": "h09-ligamentum-arteriosum", "status": "m", "info": "The fibrous remnant of the fetal ductus arteriosus, joining the pulmonary trunk to the aortic arch near the isthmus.", "tags": ["aorta", "fetal-remnant"], "parent": "h09-aortic-isthmus", "node": "hv09"},
{"id": "h09-aortic-wall", "status": "m", "info": "The wall of the aorta has three coats: an inner intima, a thick elastic media and an outer adventitia, giving it elastic recoil.", "tags": ["aorta", "wall"], "node": "hv09"},
{"id": "h09-aortic-elastic-lamellae", "status": "m", "info": "Concentric sheets of elastic tissue in the aortic media that stretch in systole and recoil in diastole to keep blood flowing.", "tags": ["aorta", "microscopic"], "parent": "h09-aortic-media", "node": "hv09"},
{"id": "h09-aortic-vasa-vasorum", "status": "m", "info": "Small vessels in the outer part of the aortic wall that supply its own tissue, because the wall is too thick to be fed by diffusion.", "tags": ["aorta", "microscopic"], "parent": "h09-aortic-adventitia", "node": "hv09"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Aorta: root, arch and descending part',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const ringAt=(R,t,col,x,y,z,Q,rot)=>ad(new T.TorusGeometry(R,t,9,34),col,x,y,z,{op:.95,r:rot||[-Math.PI/2,0,0]},Q);
 const bulb=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,18,12),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const ROOT=[.12,.42,-.02];
 /* root and annulus */
 const Pr=P('Aortic root','h09-aortic-root',1);
 ad(new T.CylinderGeometry(.27,.23,.34,24,1,true),0xe8606a,ROOT[0],ROOT[1]+.02,ROOT[2],{op:.75,r:[.03,0,.06]},Pr);
 const Pa=P('Aortic annulus','h09-aortic-annulus',1);
 ringAt(.25,.028,0xf0c060,ROOT[0],ROOT[1]-.14,ROOT[2],Pa,[.03,0,0]);
 /* the three sinuses as bulges around the root, and one named sinus on its own */
 const Ps=P('Aortic sinuses','h09-aortic-sinuses',1);
 [[.22,.0,.10],[-.10,.0,.16],[-.02,.0,-.20]].forEach((d,i)=>{
  bulb(ROOT[0]+d[0],ROOT[1]+.10,ROOT[2]+d[2],.10,.09,.09,0xf27a84,Ps,.9,[0,0,.2*i])});
 const Pv=P('Sinus of Valsalva','h09-sinus-of-valsalva',1);
 bulb(ROOT[0]+.24,ROOT[1]+.13,ROOT[2]+.09,.085,.075,.075,0xffb0b8,Pv,.95,[0,0,.4]);
 /* ascending, arch, descending */
 const Pas=P('Ascending aorta','h09-ascending-aorta',1);
 tube([[ROOT[0],ROOT[1]+.16,ROOT[2]],[ROOT[0]-.01,.78,-.02],[.06,1.02,-.06]],.115,0xe8545e,Pas,.95);
 const Par=P('Aortic arch','h09-aortic-arch',1);
 tube([[.06,1.02,-.06],[-.04,1.24,-.16],[-.16,1.30,-.32],[-.24,1.16,-.50]],.105,0xd84852,Par,.95);
 const Pde=P('Descending thoracic aorta','h09-descending-thoracic-aorta',1);
 tube([[-.24,1.16,-.50],[-.26,.80,-.62],[-.27,.30,-.68],[-.28,-.20,-.70]],.095,0xc83c46,Pde,.95);
 const Pis=P('Aortic isthmus','h09-aortic-isthmus',1);
 ringAt(.085,.020,0xffd070,-.25,1.14,-.52,Pis,[1.35,.2,.3]);
 /* coronary ostia on the sinuses */
 const Pro=P('Right coronary ostium','h09-right-coronary-ostium',1);
 ringAt(.030,.010,0xffe0a0,ROOT[0]+.19,ROOT[1]+.07,ROOT[2]+.20,Pro,[.5,.4,0]);
 const Plo=P('Left coronary ostium','h09-left-coronary-ostium',0);
 ringAt(.030,.010,0xffe0a0,ROOT[0]-.14,ROOT[1]+.07,ROOT[2]+.12,Plo,[.5,-.4,0]);
 /* arch branches */
 const Pb=P('Brachiocephalic trunk','h09-brachiocephalic-trunk',1);
 tube([[.02,1.06,-.10],[-.02,1.30,-.06],[-.04,1.52,.0]],.058,0xe0606a,Pb,.95);
 const Pc=P('Left common carotid artery','h09-left-common-carotid-artery',1);
 tube([[-.06,1.16,-.18],[-.04,1.38,-.16],[-.02,1.58,-.14]],.050,0xd85862,Pc,.95);
 const Psc=P('Left subclavian artery','h09-left-subclavian-artery',1);
 tube([[-.14,1.24,-.30],[-.06,1.44,-.34],[.04,1.58,-.40]],.048,0xd05058,Psc,.95);
 /* ligamentum arteriosum: cord from the pulmonary trunk to the descending aorta */
 const Plig=P('Ligamentum arteriosum','h09-ligamentum-arteriosum',1);
 tube([[-.26,.98,.10],[-.28,1.04,-.16],[-.26,1.10,-.44]],.020,0xd8d0c0,Plig,.95);
 /* wall, lamellae and vasa vasorum on a cut segment of the descending aorta */
 const Pw=P('Aortic wall','h09-aortic-wall',1);
 ad(new T.CylinderGeometry(.108,.108,.42,24,1,true),0xb8444e,-.27,.44,-.68,{op:.35,r:[.10,0,.02]},Pw);
 const Pl=P('Aortic elastic lamellae','h09-aortic-elastic-lamellae',1);
 [.100,.086,.072,.058].forEach((r,i)=>{
  ad(new T.CylinderGeometry(r,r,.37-i*.01,22,1,true),0xf0d8a0+(i*0x000808),-.271,.44+i*.004,-.681,{op:.5,r:[.10,0,.02]},Pl)});
 const Pvv=P('Aortic vasa vasorum','h09-aortic-vasa-vasorum',1);
 [[-.14,.60,-.60],[-.10,.48,-.56],[-.16,.34,-.60]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.04,q[1]-.08,q[2]-.04],[q[0]+.02,q[1]-.16,q[2]-.08]],.010,0xff8a8a,Pvv,.9)});
 lb([['Aortic root',[.34,.44,.16]],['Annulus',[.34,.20,.16]],['Sinuses',[.40,.62,.24]],['Sinus of Valsalva',[.44,.52,.18]],
  ['Ascending aorta',[.24,.90,.06]],['Arch',[-.34,1.44,-.22]],['Descending aorta',[-.46,.60,-.66]],['Isthmus',[-.46,1.20,-.52]],
  ['R coronary ostium',[.42,.34,.30]],['L coronary ostium',[-.28,.30,.20]],['Brachiocephalic',[-.20,1.60,.0]],
  ['L common carotid',[.10,1.66,-.14]],['L subclavian',[.18,1.62,-.42]],['Ligamentum arteriosum',[-.46,1.06,.10]],
  ['Wall + lamellae',[-.46,.44,-.78]],['Vasa vasorum',[-.02,.36,-.62]]]);
 return {t:'Aorta: root, arch and descending part',s:'Front-left view | red = lumen, pale rings = annulus, ostia and isthmus, thin nested tubes = wall and elastic lamellae | schematic, not to scale',
  rd:5.8,rm:7.8,cam:[-1.25,.35],tg:[0,.6,-.2]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Aorta: root, arch and descending part (schematic)','hv09',0xe8545e,'Root with sinuses and coronary ostia, arch branches, isthmus, wall layers and vasa vasorum');
}
HeartReg.define(ROWS);
})();
