/* Human Atlas - HEART SCENE 02: Pericardium (schematic 3D, educational, not to scale; validation pending).
   Nested sacs (fibrous, serous parietal and visceral layers, epicardium), the cavity and its fluid film,
   transverse and oblique sinuses, reflections, attachments, ligaments, phrenic relationship, vessels, nerves,
   lymphatics, plus an enlarged mesothelium and histology inset.
   Registers EYX.N.hv02 + a Library card; marks the category-02 rows as status 'm' with node hv02. */
(function(){
if(!window.HeartReg)return;
const NODE="hv02";
const ROWS=[
{"id": "h02-fibrous-pericardium", "status": "m", "info": "The tough outer sac of dense connective tissue that encloses the heart and the roots of the great vessels and is anchored to the diaphragm and sternum.", "tags": ["pericardium", "fibrous"], "node": "hv02"},
{"id": "h02-serous-pericardium", "status": "m", "info": "The thin double-layered serous membrane inside the fibrous sac; its parietal layer lines the fibrous pericardium and its visceral layer covers the heart.", "tags": ["pericardium", "serous"], "node": "hv02"},
{"id": "h02-parietal-layer", "status": "m", "info": "The outer layer of the serous pericardium, applied to the inner surface of the fibrous pericardium, which with the visceral layer encloses the pericardial cavity.", "tags": ["pericardium", "serous"], "node": "hv02"},
{"id": "h02-visceral-layer", "status": "m", "info": "The inner layer of the serous pericardium, firmly attached to the surface of the heart, where it forms the epicardium.", "tags": ["pericardium", "epicardium"], "node": "hv02"},
{"id": "h02-epicardium", "status": "m", "info": "The outermost coat of the heart wall, which is the visceral layer of the serous pericardium together with the fat and vessels in its connective tissue.", "tags": ["epicardium", "pericardium"], "node": "hv02"},
{"id": "h02-pericardial-cavity", "status": "m", "info": "The thin, fluid-filled space between the parietal and visceral layers of the serous pericardium, which lets the heart move with very little friction.", "tags": ["pericardium", "cavity"], "node": "hv02"},
{"id": "h02-pericardial-fluid", "status": "m", "info": "A small amount of clear serous fluid in the pericardial cavity that lubricates the two layers as the heart beats and changes shape.", "tags": ["pericardium", "fluid"], "node": "hv02"},
{"id": "h02-transverse-pericardial-sinus", "status": "m", "info": "A narrow passage of pericardial cavity behind the ascending aorta and pulmonary trunk and in front of the atria, entered from the right side.", "tags": ["pericardium", "sinus"], "node": "hv02"},
{"id": "h02-oblique-pericardial-sinus", "status": "m", "info": "A blind recess of the pericardial cavity behind the left atrium, bounded by the pulmonary veins on either side and the inferior vena cava below.", "tags": ["pericardium", "sinus"], "node": "hv02"},
{"id": "h02-pericardial-reflections", "status": "m", "info": "The lines where the visceral layer turns back to become the parietal layer, forming the sinuses around the roots of the great vessels.", "tags": ["pericardium", "reflection"], "node": "hv02"},
{"id": "h02-superior-pericardial-attachment", "status": "m", "info": "Above, the fibrous pericardium blends with the outer coats of the aorta, pulmonary trunk and superior vena cava, and is attached to the sternum by ligaments.", "tags": ["pericardium", "attachment"], "node": "hv02"},
{"id": "h02-inferior-pericardial-attachment", "status": "m", "info": "Below, the fibrous pericardium is fused to the central tendon of the diaphragm and, through it, to the liver and stomach beneath.", "tags": ["pericardium", "attachment"], "node": "hv02"},
{"id": "h02-sternopericardial-ligaments", "status": "m", "info": "Two weak bands of fibrous tissue, upper and lower, that link the fibrous pericardium to the back of the sternum and help hold the heart in place.", "tags": ["pericardium", "ligament"], "node": "hv02"},
{"id": "h02-phrenicopericardial-relationship", "status": "m", "info": "The phrenic nerves and the pericardiacophrenic vessels run on the sides of the fibrous pericardium, between it and the mediastinal pleura.", "tags": ["pericardium", "relations"], "node": "hv02"},
{"id": "h02-pericardial-vascular-supply", "status": "m", "info": "The fibrous and parietal pericardium receive blood from the pericardiophrenic branches of the internal thoracic artery and from small branches of the descending aorta.", "tags": ["pericardium", "blood-supply"], "node": "hv02"},
{"id": "h02-pericardial-nerve-supply", "status": "m", "info": "The fibrous pericardium is sensitive to pain, carried by the phrenic nerves, while the serous layer is largely insensitive.", "tags": ["pericardium", "innervation"], "node": "hv02"},
{"id": "h02-pericardial-lymphatic-drainage", "status": "m", "info": "Lymph from the pericardium drains to the brachiocephalic and tracheobronchial nodes, and from its lower part to nodes on the diaphragm.", "tags": ["pericardium", "lymphatic"], "node": "hv02"},
{"id": "h02-pericardial-connective-tissue", "status": "m", "info": "The fibrous layer is dense irregular connective tissue with collagen and elastic fibres; the serous layer has a thin loose submesothelial layer.", "tags": ["pericardium", "histology"], "node": "hv02"},
{"id": "h02-pericardial-mesothelium", "status": "m", "info": "The free surface of the serous pericardium is a single layer of flat mesothelial cells that keeps the cavity smooth and produces serous fluid.", "tags": ["pericardium", "microscopic"], "node": "hv02"},
{"id": "h02-pericardial-histology", "status": "m", "info": "Under the microscope the serous pericardium is a mesothelial sheet on a thin connective tissue layer, and the fibrous pericardium is dense collagen with elastic fibres.", "tags": ["pericardium", "histology"], "node": "hv02"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Pericardium: layers, cavity and sinuses',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const shell=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,26,18),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const patch=(sx,sy,sz,p0,pl,t0,tl,col,x,y,z,Q,op,rot)=>ad(new T.SphereGeometry(1,22,12,p0,pl,t0,tl),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 /* the heart inside the sac (context) */
 const ctxp=part('Heart (context)','Muscle mass inside the sac, drawn faintly. Educational schematic.',0);
 shell(.10,-.40,.14,.60,1.05,.50,0xd8505a,ctxp,.14,[0,0,.18]);
 shell(-.46,.42,.12,.40,.40,.38,0x6a8ac8,ctxp,.12);
 shell(.34,.50,-.24,.38,.34,.34,0x6a8ac8,ctxp,.12);
 /* fibrous and serous sacs: nested, different radii and centres */
 const Pfi=P('Fibrous pericardium','h02-fibrous-pericardium',1);
 shell(0,-.22,.02,1.02,1.32,.88,0xd8c8a8,Pfi,.10);
 const Pse=P('Serous pericardium','h02-serous-pericardium',1);
 shell(.005,-.225,.015,.96,1.25,.83,0xe8dcc0,Pse,.12);
 const Ppa=P('Parietal layer','h02-parietal-layer',1);
 shell(.008,-.23,.018,.93,1.21,.80,0xf0e4c8,Ppa,.16);
 const Pvi=P('Visceral layer','h02-visceral-layer',1);
 shell(.03,-.30,.06,.74,1.10,.62,0xf6c8d0,Pvi,.18);
 const Pep=P('Epicardium','h02-epicardium',1);
 shell(.035,-.305,.065,.71,1.07,.60,0xf0a8b8,Pep,.22);
 /* cavity and fluid film between the layers */
 const Pca=P('Pericardial cavity','h02-pericardial-cavity',1);
 shell(.018,-.26,.038,.84,1.16,.71,0x9ad8f0,Pca,.13);
 const Pfl=P('Pericardial fluid','h02-pericardial-fluid',1);
 shell(.024,-.275,.048,.795,1.125,.665,0xb8e8f8,Pfl,.16);
 /* transverse and oblique sinuses */
 const Pts=P('Transverse pericardial sinus','h02-transverse-pericardial-sinus',1);
 tube([[-.44,.62,-.16],[-.10,.70,-.10],[.26,.64,-.14],[.42,.50,-.22]],.055,0x7ac8e8,Pts,.45);
 const Pos=P('Oblique pericardial sinus','h02-oblique-pericardial-sinus',1);
 tube([[.06,.44,-.30],[.02,.20,-.40],[.00,-.06,-.42]],.050,0x6ab8e0,Pos,.45);
 const Pref=P('Pericardial reflections','h02-pericardial-reflections',1);
 tube([[-.46,.58,-.18],[-.20,.64,-.14],[.10,.62,-.18]],.016,0xffffff,Pref,.9);
 tube([[.10,.62,-.18],[.30,.56,-.24],[.42,.46,-.28]],.016,0xffffff,Pref,.9);
 /* attachments and ligaments */
 const Psu=P('Superior pericardial attachment','h02-superior-pericardial-attachment',1);
 ad(new T.TorusGeometry(.30,.016,8,30),0xffd070,-.02,1.06,-.04,{op:.95,r:[-Math.PI/2,0,0]},Psu);
 const Pin=P('Inferior pericardial attachment','h02-inferior-pericardial-attachment',1);
 ad(new T.TorusGeometry(.42,.016,8,30),0xffd070,.00,-1.50,.02,{op:.95,r:[-Math.PI/2,0,0]},Pin);
 const Plig=P('Sternopericardial ligaments','h02-sternopericardial-ligaments',1);
 tube([[-.20,.30,.86],[-.22,.34,1.10],[-.24,.36,1.30]],.018,0xd8c8a8,Plig,.95);
 tube([[-.14,-.30,.86],[-.16,-.32,1.10],[-.18,-.34,1.28]],.018,0xd8c8a8,Plig,.95);
 /* phrenic nerve running on the fibrous sac */
 const Pph=P('Phrenicopericardial relationship','h02-phrenicopericardial-relationship',1);
 tube([[-.72,.60,.24],[-.80,.20,.26],[-.76,-.30,.22],[-.66,-.80,.16]],.014,0xfff0a0,Pph,.95);
 /* vessels, nerves, lymphatics */
 const Pvs=P('Pericardial vascular supply','h02-pericardial-vascular-supply',1);
 tube([[-.30,.90,.50],[-.36,.66,.62],[-.42,.40,.70]],.012,0xe8606a,Pvs,.9);
 tube([[.36,.80,.40],[.42,.56,.54],[.46,.32,.62]],.010,0xe8606a,Pvs,.9);
 const Pns=P('Pericardial nerve supply','h02-pericardial-nerve-supply',1);
 tube([[-.60,.30,.60],[-.48,.10,.70],[-.34,-.10,.74]],.008,0xffffff,Pns,.9);
 tube([[.54,.20,.52],[.44,.00,.64],[.32,-.20,.70]],.008,0xffffff,Pns,.9);
 const Ply=P('Pericardial lymphatic drainage','h02-pericardial-lymphatic-drainage',1);
 tube([[-.20,-.90,.40],[-.34,-1.10,.30],[-.44,-1.24,.18]],.010,0x8ae0c0,Ply,.9);
 tube([[.24,-.94,.34],[.34,-1.14,.24],[.40,-1.28,.12]],.010,0x8ae0c0,Ply,.9);
 /* connective tissue and mesothelium on the cut edge of the sac */
 const Pct=P('Pericardial connective tissue','h02-pericardial-connective-tissue',1);
 patch(.98,1.26,.84,-.30,.60,1.10,.34,0xd8c090,0,-.22,.02,Pct,.55);
 const Pme=P('Pericardial mesothelium','h02-pericardial-mesothelium',1);
 patch(.93,1.21,.80,-.30,.60,1.10,.34,0xfff0d0,0,-.22,.02,Pme,.5);
 /* enlarged inset: mesothelium and histology layers */
 const frame=part('Micro inset (about 1200x)','The box on the right is enlarged about 1200 times: flat mesothelial cells about 20 micrometres wide over a thin collagen layer.',0);
 ad(new T.BoxGeometry(1.35,.86,.03),0x0e1420,1.62,-.28,.66,{op:.35},frame);
 const Phist=P('Pericardial histology','h02-pericardial-histology',1);
 ad(new T.BoxGeometry(1.10,.10,.02),0xfff0d0,1.62,.16,.64,{op:.85},Phist);
 ad(new T.BoxGeometry(1.10,.14,.02),0xe8d0a0,1.62,.02,.64,{op:.8},Phist);
 ad(new T.BoxGeometry(1.10,.10,.02),0xd0b080,1.62,-.10,.64,{op:.8},Phist);
 [[1.24,.16],[1.40,.16],[1.56,.16],[1.72,.16],[1.88,.16],[2.04,.16]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.070,.070,.012,6),0xfff8e8,q[0],q[1],.66,{op:.9,r:[Math.PI/2,0,0]},Phist)});
 lb([['Fibrous pericardium',[-.90,.90,.30]],['Serous pericardium',[-.94,.40,.30]],['Parietal layer',[-.90,-.10,.30]],
  ['Visceral layer / epicardium',[.90,-.30,.20]],['Pericardial cavity',[.90,-.70,.10]],['Fluid film',[.86,-1.00,.00]],
  ['Transverse sinus',[-.30,.84,-.10]],['Oblique sinus',[-.24,.10,-.50]],['Reflections',[.10,.76,-.20]],
  ['Superior attachment',[-.30,1.20,-.04]],['Inferior attachment',[.10,-1.66,.02]],['Sternopericardial ligaments',[-.36,.44,1.30]],
  ['Phrenic nerve',[-.92,.10,.26]],['Vascular supply',[-.56,.96,.50]],['Nerve supply',[-.70,.40,.60]],
  ['Lymphatics',[-.54,-1.34,.20]],['Connective tissue',[.66,.20,.86]],['Mesothelium',[.66,-.06,.86]],
  ['Histology inset 1200x',[1.62,.56,.66]]]);
 return {t:'Pericardium: layers, cavity and sinuses',s:'Cut-away sac, anterior wall removed | tan = fibrous and serous layers (nested, different radii), cyan = cavity and fluid, gold rings = attachments | histology inset on the right is enlarged about 1200x | schematic, not to scale',
  rd:6.6,rm:8.8,cam:[-1.25,.25],tg:[0,-.25,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Pericardium: layers, cavity and sinuses (schematic)','hv02',0xd8c8a8,'Fibrous and serous sacs, parietal and visceral layers, cavity and fluid, sinuses, ligaments, histology inset');
}
HeartReg.define(ROWS);
})();
