/* Human Atlas - HEART SCENE 15: Heart wall histology (schematic 3D, educational, not to scale; validation pending).
   An enlarged block of ventricular wall (about 400x): endocardium with endothelium, subendothelial layer and
   subendocardial connective tissue, the myocardium, and the epicardial surface with mesothelium and subepicardial
   connective tissue, plus collagen, elastic fibres, capillaries, fibroblasts, adipocytes, nerves and matrix.
   Registers EYX.N.hv15 + a Library card; marks the category-15 rows as status 'm' with node hv15. */
(function(){
if(!window.HeartReg)return;
const NODE="hv15";
const ROWS=[
{"id": "h15-endocardium", "status": "m", "info": "The smooth inner lining of the heart chambers and valves, made of endothelium over connective tissue and continuous with the lining of blood vessels.", "tags": ["histology", "lining"], "node": "hv15"},
{"id": "h15-endothelium", "status": "m", "info": "The single layer of flat cells lining the endocardium and all blood vessels; it keeps the surface smooth and resists clotting.", "tags": ["histology", "microscopic"], "parent": "h15-endocardium", "node": "hv15"},
{"id": "h15-subendothelial-layer", "status": "m", "info": "The thin loose connective tissue layer of the endocardium just below the endothelium, containing fine collagen and elastic fibres.", "tags": ["histology", "connective-tissue"], "parent": "h15-endocardium", "node": "hv15"},
{"id": "h15-subendocardial-connective-tissue", "status": "m", "info": "The deeper loose layer of the endocardium that contains veins, nerves and the Purkinje network of the ventricles.", "tags": ["histology", "connective-tissue"], "parent": "h15-endocardium", "node": "hv15"},
{"id": "h15-myocardium", "status": "m", "info": "The middle and thickest layer of the heart wall, made of bundles of cardiomyocytes joined end to end by intercalated discs.", "tags": ["histology", "myocardium"], "node": "hv15"},
{"id": "h15-mesothelium", "status": "m", "info": "The single layer of flat mesothelial cells on the outer surface of the epicardium, which keeps the surface smooth and moist.", "tags": ["histology", "microscopic"], "parent": "h15-epicardium", "node": "hv15"},
{"id": "h15-subepicardial-connective-tissue", "status": "m", "info": "The loose layer of the epicardium under the mesothelium, containing fat, coronary vessels and nerves.", "tags": ["histology", "connective-tissue"], "parent": "h15-epicardium", "node": "hv15"},
{"id": "h15-cardiac-collagen-fibres", "status": "m", "info": "Collagen in the heart wall that gives strength and prevents overstretching, forming a network around bundles of muscle cells.", "tags": ["histology", "connective-tissue"], "parent": "h15-cardiac-extracellular-matrix", "node": "hv15"},
{"id": "h15-cardiac-elastic-fibres", "status": "m", "info": "Elastic fibres in the endocardium and around vessels that let the heart wall recoil during the cardiac cycle.", "tags": ["histology", "connective-tissue"], "parent": "h15-cardiac-extracellular-matrix", "node": "hv15"},
{"id": "h15-cardiac-capillaries", "status": "m", "info": "Very fine vessels in the heart wall that lie close to each cardiomyocyte to supply it with oxygen.", "tags": ["histology", "capillary"], "node": "hv15"},
{"id": "h15-cardiac-fibroblasts", "status": "m", "info": "Connective tissue cells that make collagen and other matrix in the heart wall and increase in number after injury.", "tags": ["histology", "cell"], "node": "hv15"},
{"id": "h15-cardiac-adipocytes", "status": "m", "info": "Fat cells stored mainly in the subepicardial layer, especially along the coronary grooves, and in small amounts between muscle bundles.", "tags": ["histology", "cell"], "parent": "h15-subepicardial-connective-tissue", "node": "hv15"},
{"id": "h15-cardiac-nerve-fibres", "status": "m", "info": "Nerve bundles running in the epicardium and myocardium that carry autonomic fibres to muscle and vessels.", "tags": ["histology", "nerve"], "node": "hv15"},
{"id": "h15-cardiac-extracellular-matrix", "status": "m", "info": "The material between heart cells, made of collagen, elastin, glycoproteins and proteoglycans, that supports the cells and helps them work together.", "tags": ["histology", "connective-tissue"], "node": "hv15"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Heart wall histology: endocardium to epicardium',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 /* three wall layers, nested slabs with different centres and depths */
 const Pen=P('Endocardium','h15-endocardium',1);
 slab(2.60,.30,.24,0xf0c0c8,0,-.62,.14,Pen,.55);
 const Pet=P('Endothelium','h15-endothelium',1);
 slab(2.56,.06,.06,0xfff0f4,0,-.49,.24,Pet,.95);
 const Psub=P('Subendothelial layer','h15-subendothelial-layer',1);
 slab(2.54,.09,.10,0xe8d8e0,0,-.55,.20,Psub,.75);
 const Psct=P('Subendocardial connective tissue','h15-subendocardial-connective-tissue',1);
 slab(2.52,.13,.16,0xd8c8d8,0,-.63,.14,Psct,.6);
 const Pmy=P('Myocardium','h15-myocardium',1);
 slab(2.60,1.05,.34,0xd8606a,0,.02,.02,Pmy,.42);
 const Pmes=P('Mesothelium','h15-mesothelium',1);
 slab(2.56,.06,.06,0xfff4f8,0,.62,.20,Pmes,.95);
 const Psep=P('Subepicardial connective tissue','h15-subepicardial-connective-tissue',1);
 slab(2.54,.12,.12,0xe8dcc8,0,.54,.16,Psep,.6);
 /* fibres inside the myocardium */
 const Pcol=P('Cardiac collagen fibres','h15-cardiac-collagen-fibres',1);
 [[-.90,-.30,.18],[-.60,-.44,.18],[-.30,-.34,.18],[.00,-.46,.18],[.30,-.32,.18],[.60,-.44,.18],[.90,-.34,.18]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.10,q[1]+.06,q[2]],[q[0]+.20,q[1]-.02,q[2]]],.010,0xf0d8a0,Pcol,.9)});
 const Pel=P('Cardiac elastic fibres','h15-cardiac-elastic-fibres',1);
 [[-.84,.28,.18],[-.44,.36,.18],[-.04,.26,.18],[.36,.38,.18],[.76,.28,.18]].forEach((q,i)=>{
  tb([[q[0],q[1],q[2]],[q[0]+.12,q[1]-.04,q[2]],[q[0]+.24,q[1]+.02,q[2]]],.006,0xa8e0c0,Pel,.9)});
 const Pcap=P('Cardiac capillaries','h15-cardiac-capillaries',1);
 [[-.70,.06,.18],[-.10,.02,.18],[.50,.08,.18]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.30,q[1]-.04,q[2]],[q[0]+.60,q[1]+.02,q[2]]],.020,0x7ac0e8,Pcap,.9)});
 /* cells between the fibres */
 const Pfb=P('Cardiac fibroblasts','h15-cardiac-fibroblasts',1);
 [[-.40,.20,.20],[.20,.16,.20],[.70,-.10,.20]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,8),0xc0a0d8,q[0],q[1],q[2],{s:[.075,.030,.045],op:.95,r:[0,0,.4+i*.3]},Pfb)});
 const Pad=P('Cardiac adipocytes','h15-cardiac-adipocytes',1);
 [[-.80,.44,.14],[.86,.46,.14]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xfff0c0,q[0],q[1],q[2],{s:[.085,.075,.070],op:.9},Pad)});
 const Pnf=P('Cardiac nerve fibres','h15-cardiac-nerve-fibres',1);
 [[-.96,-.10,.22],[-.50,-.16,.22],[.10,-.08,.22]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.14,q[1]-.05,q[2]],[q[0]+.28,q[1]+.01,q[2]]],.007,0xfff0b0,Pnf,.95);
  ad(new T.SphereGeometry(1,8,6),0xfff0b0,q[0]+.14,q[1]-.05,q[2],{s:[.018,.018,.018],op:.95},Pnf)});
 const Pecm=P('Cardiac extracellular matrix','h15-cardiac-extracellular-matrix',1);
 slab(2.50,.98,.20,0xb8d8e8,0,.02,-.02,Pecm,.14);
 lb([['Endothelium',[-1.34,-.44,.24]],['Subendothelial layer',[-1.34,-.60,.22]],['Subendocardial connective tissue',[-1.34,-.76,.16]],
  ['Myocardium',[1.34,.06,.02]],['Subepicardial connective tissue',[1.34,.52,.16]],['Mesothelium',[1.34,.66,.22]],
  ['Collagen fibres',[-1.34,-.24,.18]],['Elastic fibres',[-1.34,.34,.18]],['Capillaries',[.70,.16,.18]],
  ['Fibroblasts',[.20,.26,.20]],['Adipocytes',[.96,.60,.14]],['Nerve fibres',[-.96,-.20,.22]],['Matrix',[.90,-.24,-.06]]]);
 return {t:'Heart wall histology: endocardium to epicardium',s:'Enlarged block of ventricular wall, about 400x | pink slabs = endocardium and its layers, red = myocardium, pale = epicardial surface | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.28],tg:[0,.0,.06]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Heart wall histology: endocardium to epicardium (schematic, about 400x)','hv15',0xd8606a,'Endocardium, subendothelial and subendocardial layers, myocardium, epicardial surface, fibres, cells and matrix');
}
HeartReg.define(ROWS);
})();
