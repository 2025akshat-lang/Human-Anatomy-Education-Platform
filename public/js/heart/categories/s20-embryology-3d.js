/* Human Atlas - HEART SCENE 20: Cardiac embryology (schematic 3D, educational, not to scale; validation pending).
   Five stages the reader can step through with the buttons: (1) cardiogenic fields and cords, (2) the primitive heart
   tube and looping, (3) aortic sac, dorsal aortae and the cushions, (4) septation, (5) fetal shunts, the postnatal
   transition and the later development of the coronary vessels, conduction tissue and valves.
   Registers EYX.N.hv20 + a Library card; marks the category-20 rows as status 'm' with node hv20. */
(function(){
if(!window.HeartReg)return;
const NODE="hv20";
const ROWS=[
{"id": "h20-cardiogenic-mesoderm", "status": "m", "info": "The part of the splanchnic mesoderm in the embryo that gives rise to the heart, first appearing as paired regions.", "tags": ["embryology", "mesoderm"], "node": "hv20"},
{"id": "h20-primary-heart-field", "status": "m", "info": "The first group of mesodermal cells, on both sides of the embryo, that forms the early heart tube.", "tags": ["embryology", "mesoderm"], "parent": "h20-cardiogenic-mesoderm", "node": "hv20"},
{"id": "h20-secondary-heart-field", "status": "m", "info": "A second group of cells behind the primary field that adds to the outflow tract and the right ventricle.", "tags": ["embryology", "mesoderm"], "parent": "h20-cardiogenic-mesoderm", "node": "hv20"},
{"id": "h20-cardiogenic-cords", "status": "m", "info": "Paired cords of cells that form in the cardiogenic mesoderm before they hollow out to make tubes.", "tags": ["embryology", "structure"], "parent": "h20-cardiogenic-mesoderm", "node": "hv20"},
{"id": "h20-endocardial-tubes", "status": "m", "info": "The paired tubes formed when the cardiogenic cords hollow out; they later fuse to make a single heart tube.", "tags": ["embryology", "structure"], "parent": "h20-cardiogenic-cords", "node": "hv20"},
{"id": "h20-primitive-heart-tube", "status": "m", "info": "The single straight tube formed by fusion of the endocardial tubes, with the future chambers arranged in series along it.", "tags": ["embryology", "structure"], "parent": "h20-endocardial-tubes", "node": "hv20"},
{"id": "h20-cardiac-looping", "status": "m", "info": "The bending and twisting of the straight heart tube that brings the chambers into their final relative positions.", "tags": ["embryology", "process"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-bulbus-cordis", "status": "m", "info": "The upper part of the early heart tube that gives rise to the right ventricle and the outflow tract.", "tags": ["embryology", "structure"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-primitive-ventricle", "status": "m", "info": "The middle chamber of the early heart tube; it enlarges and becomes the left ventricle of the mature heart.", "tags": ["embryology", "structure"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-primitive-atrium", "status": "m", "info": "The chamber behind the primitive ventricle in the early heart tube, which develops into both atria.", "tags": ["embryology", "structure"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-sinus-venosus", "status": "m", "info": "The collecting chamber at the venous end of the early heart tube, which becomes part of the right atrium and the coronary sinus.", "tags": ["embryology", "structure"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-truncus-arteriosus", "status": "m", "info": "The most distal part of the early heart tube, divided by the aorticopulmonary septum into the aorta and the pulmonary trunk.", "tags": ["embryology", "structure"], "parent": "h20-bulbus-cordis", "node": "hv20"},
{"id": "h20-conotruncal-region", "status": "m", "info": "The outflow part of the developing heart, made of the conus and truncus, which is divided into two separate vessels.", "tags": ["embryology", "outflow"], "parent": "h20-truncus-arteriosus", "node": "hv20"},
{"id": "h20-aortic-sac", "status": "m", "info": "The widened end of the truncus arteriosus from which the aortic arch and its branches develop.", "tags": ["embryology", "vessel"], "parent": "h20-truncus-arteriosus", "node": "hv20"},
{"id": "h20-dorsal-aortae", "status": "m", "info": "The paired arteries running along the embryo that fuse and remodel to form parts of the aorta.", "tags": ["embryology", "vessel"], "parent": "h20-aortic-sac", "node": "hv20"},
{"id": "h20-atrioventricular-canal", "status": "m", "info": "The narrow channel between the primitive atrium and ventricle, later divided into the two atrioventricular openings.", "tags": ["embryology", "structure"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-endocardial-cushions", "status": "m", "info": "Swollen pads of tissue in the atrioventricular canal and outflow tract that fuse to divide these channels and help form the valves.", "tags": ["embryology", "structure"], "parent": "h20-atrioventricular-canal", "node": "hv20"},
{"id": "h20-atrial-septation", "status": "m", "info": "The formation of the interatrial septum by two overlapping partitions, which leaves the foramen ovale open before birth.", "tags": ["embryology", "septation"], "parent": "h20-primitive-atrium", "node": "hv20"},
{"id": "h20-ventricular-septation", "status": "m", "info": "Formation of the interventricular septum by a muscular ridge growing up from the apex, with a membranous part closing the top.", "tags": ["embryology", "septation"], "parent": "h20-primitive-ventricle", "node": "hv20"},
{"id": "h20-outflow-tract-septation", "status": "m", "info": "The division of the common outflow tract into the aorta and the pulmonary trunk by the spiral aorticopulmonary septum.", "tags": ["embryology", "septation"], "parent": "h20-conotruncal-region", "node": "hv20"},
{"id": "h20-aorticopulmonary-septum", "status": "m", "info": "The spiral partition in the truncus arteriosus that separates aortic from pulmonary blood flow.", "tags": ["embryology", "septum"], "parent": "h20-truncus-arteriosus", "node": "hv20"},
{"id": "h20-foramen-ovale-development", "status": "m", "info": "The opening between the atria before birth, formed by the overlap of the septum primum and septum secundum, letting blood bypass the lungs.", "tags": ["embryology", "septation"], "parent": "h20-atrial-septation", "node": "hv20"},
{"id": "h20-ductus-arteriosus", "status": "m", "info": "The fetal vessel joining the pulmonary trunk to the descending aorta, letting blood bypass the lungs; it becomes the ligamentum arteriosum.", "tags": ["embryology", "fetal"], "parent": "h20-conotruncal-region", "node": "hv20"},
{"id": "h20-ductus-venosus", "status": "m", "info": "The fetal vessel carrying oxygen-rich blood from the umbilical vein to the inferior vena cava, bypassing the liver.", "tags": ["embryology", "fetal"], "node": "hv20"},
{"id": "h20-fetal-circulation", "status": "m", "info": "The pattern of blood flow before birth, in which the placenta supplies oxygen and the lungs, liver and heart are partly bypassed by shunts.", "tags": ["embryology", "fetal"], "node": "hv20"},
{"id": "h20-postnatal-circulation-transition", "status": "m", "info": "At birth the shunts close, pulmonary blood flow rises and the circulation changes from placental to pulmonary.", "tags": ["embryology", "fetal"], "parent": "h20-fetal-circulation", "node": "hv20"},
{"id": "h20-coronary-artery-development", "status": "m", "info": "The coronary arteries grow from vessels on the surface of the heart and connect to the aorta as the aortic root forms.", "tags": ["embryology", "vessel"], "node": "hv20"},
{"id": "h20-coronary-vein-development", "status": "m", "info": "The cardiac veins develop from the sinus venosus and from veins on the heart surface, forming the coronary sinus system.", "tags": ["embryology", "vessel"], "node": "hv20"},
{"id": "h20-cardiac-conduction-development", "status": "m", "info": "The conduction system develops from specialised heart muscle cells that are set aside early in the heart tube.", "tags": ["embryology", "conduction"], "parent": "h20-primitive-heart-tube", "node": "hv20"},
{"id": "h20-heart-valve-development", "status": "m", "info": "The valves form from the endocardial cushions and from tissue that is remodelled at the atrioventricular canal and outflow tract.", "tags": ["embryology", "valve"], "parent": "h20-endocardial-cushions", "node": "hv20"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Cardiac embryology: five stages',c=>{
 const {sp,tb,dc,lb,ad,txt}=c;
 const STAGE=[[],[],[],[],[]];let stage=0;
 const P=(n,id,chip,st)=>{const q=part(n,info(id)||n,chip||0);q._id=id;if(st!==undefined)STAGE[st].push(q);return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const cyl=(r1,r2,h,col,x,y,z,Q,op,rot)=>ad(new T.CylinderGeometry(r1,r2,h,18,1),col,x,y,z,{op:op,r:rot},Q);
 const blob=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const slab=(w,h,d,col,x,y,z,Q,op,rot)=>ad(new T.BoxGeometry(w,h,d),col,x,y,z,{op:op,r:rot},Q);
 const ring=(R,t,col,x,y,z,Q,op,rot)=>ad(new T.TorusGeometry(R,t,8,26),col,x,y,z,{op:op,r:rot},Q);

 /* ---------- stage 1: cardiogenic mesoderm, fields and cords ---------- */
 const Pcm=P('Cardiogenic mesoderm','h20-cardiogenic-mesoderm',1,0);
 slab(1.90,.60,.24,0xf0c0a0,0,.10,.0,Pcm,.45);
 const Ppf=P('Primary heart field','h20-primary-heart-field',1,0);
 blob(-.34,.16,.06,.34,.16,.12,0xf0a0a8,Ppf,.6);
 const Psf=P('Secondary heart field','h20-secondary-heart-field',1,0);
 blob(.34,.22,-.02,.30,.14,.11,0xf6b8b8,Psf,.6);
 const Pcord=P('Cardiogenic cords','h20-cardiogenic-cords',1,0);
 tube([[-.62,.14,.10],[-.30,.18,.12],[.02,.20,.10],[.34,.24,.06],[.62,.26,.02]],.055,0xe8606a,Pcord,.9);
 const Pet=P('Endocardial tubes','h20-endocardial-tubes',1,0);
 tube([[-.56,.02,.16],[-.20,.06,.18],[.16,.08,.16]],.032,0x7ac0e8,Pet,.9);
 tube([[-.56,-.10,.16],[-.20,-.06,.18],[.16,-.04,.16]],.032,0x7ac0e8,Pet,.9);

 /* ---------- stage 2: primitive tube and looping ---------- */
 const Pht=P('Primitive heart tube','h20-primitive-heart-tube',1,1);
 tube([[-.10,-.60,.20],[-.06,-.30,.16],[.02,-.02,.10],[.10,.26,.02],[.06,.54,-.06]],.105,0xe8606a,Pht,.55);
 const Ploop=P('Cardiac looping','h20-cardiac-looping',1,1);
 tube([[.02,-.02,.10],[.22,.06,.16],[.30,.26,.06],[.16,.40,-.06],[-.02,.46,-.10]],.030,0xffd24a,Ploop,.95);
 const Psv=P('Sinus venosus','h20-sinus-venosus',1,1);
 blob(-.10,-.66,.22,.14,.12,.10,0x6a9ad8,Psv,.9);
 const Pat=P('Primitive atrium','h20-primitive-atrium',1,1);
 blob(-.06,-.34,.16,.13,.10,.10,0x8ab0e8,Pat,.9);
 const Pven=P('Primitive ventricle','h20-primitive-ventricle',1,1);
 blob(.04,.02,.08,.15,.16,.12,0xe87078,Pven,.9);
 const Pbul=P('Bulbus cordis','h20-bulbus-cordis',1,1);
 blob(.10,.30,.00,.12,.13,.11,0xf08a92,Pbul,.9);
 const Ptr=P('Truncus arteriosus','h20-truncus-arteriosus',1,1);
 tube([[.08,.44,-.04],[.06,.62,-.10],[.04,.80,-.16]],.055,0xe8606a,Ptr,.9);
 const Pcon=P('Conotruncal region','h20-conotruncal-region',1,1);
 ring(.075,.012,0xffe08a,.08,.50,-.06,Pcon,.9,[.4,0,0]);

 /* ---------- stage 3: aortic sac, dorsal aortae, canal and cushions ---------- */
 const Pas=P('Aortic sac','h20-aortic-sac',1,2);
 blob(.02,.92,-.16,.16,.10,.12,0xe8606a,Pas,.9);
 const Pda=P('Dorsal aortae','h20-dorsal-aortae',1,2);
 tube([[.02,.98,-.18],[.10,1.10,-.40],[.06,.80,-.66],[-.02,.40,-.72]],.032,0xd84a54,Pda,.9);
 tube([[.02,.98,-.18],[-.10,1.06,-.42],[-.10,.76,-.66],[-.06,.40,-.72]],.032,0xd84a54,Pda,.9);
 const Pcan=P('Atrioventricular canal','h20-atrioventricular-canal',1,2);
 ring(.135,.020,0xc9d86a,-.02,-.18,.14,Pcan,.95,[.2,0,0]);
 const Pcus=P('Endocardial cushions','h20-endocardial-cushions',1,2);
 blob(-.02,-.18,.22,.075,.055,.055,0xffe0f0,Pcus,.9);
 blob(-.02,-.18,.06,.075,.055,.055,0xffe0f0,Pcus,.9);

 /* ---------- stage 4: septation ---------- */
 const Pas2=P('Atrial septation','h20-atrial-septation',1,3);
 slab(.03,.34,.34,0xffd24a,-.06,-.34,.16,Pas2,.75);
 const Pfo=P('Foramen ovale development','h20-foramen-ovale-development',1,3);
 ring(.085,.014,0xffe08a,-.06,-.30,.16,Pfo,.95,[0,Math.PI/2,0]);
 slab(.012,.10,.10,0xfff0b0,-.02,-.30,.16,Pfo,.9);
 const Pvs=P('Ventricular septation','h20-ventricular-septation',1,3);
 slab(.03,.46,.40,0xf0a060,.06,.02,.08,Pvs,.75);
 const Pts=P('Outflow tract septation','h20-outflow-tract-septation',1,3);
 slab(.03,.34,.26,0xffb070,.08,.40,-.04,Pts,.7,[.3,0,0]);
 const Paps=P('Aorticopulmonary septum','h20-aorticopulmonary-septum',1,3);
 tube([[.06,.52,-.06],[.02,.68,-.12],[.06,.84,-.16]],.026,0xfff0a0,Paps,.95);

 /* ---------- stage 5: shunts, transition, later development ---------- */
 const Pdart=P('Ductus arteriosus','h20-ductus-arteriosus',1,4);
 tube([[.14,.86,-.10],[.10,.94,-.36],[.04,.86,-.60]],.028,0xf2a03c,Pdart,.95);
 const Pdven=P('Ductus venosus','h20-ductus-venosus',1,4);
 tube([[-.12,-.72,.20],[-.16,-.52,.02],[-.10,-.30,-.10]],.024,0x9a6fd0,Pdven,.95);
 const Pfc=P('Fetal circulation','h20-fetal-circulation',1,4);
 tube([[-.10,-.66,.24],[-.08,-.30,.22],[.00,.10,.16],[.06,.52,.06],[.10,.86,-.06]],.014,0x9ae0c0,Pfc,.9);
 tube([[.14,.88,-.10],[.16,.70,-.28],[.08,.50,-.52]],.014,0x9ae0c0,Pfc,.9);
 const Ppn=P('Postnatal circulation transition','h20-postnatal-circulation-transition',1,4);
 tube([[.08,.92,-.18],[.20,1.00,-.22]],.012,0xff6a6a,Ppn,.95);
 tube([[.20,1.00,-.22],[.08,.84,-.14]],.012,0xff6a6a,Ppn,.95);
 tube([[-.10,-.30,-.10],[.02,-.24,-.02]],.012,0xff6a6a,Ppn,.95);
 tube([[.02,-.24,-.02],[-.08,-.34,-.14]],.012,0xff6a6a,Ppn,.95);
 const Pcav=P('Coronary artery development','h20-coronary-artery-development',1,4);
 tube([[.10,.60,-.02],[.26,.40,.10],[.30,.10,.20],[.26,-.24,.24]],.014,0xe85058,Pcav,.95);
 const Pcvv=P('Coronary vein development','h20-coronary-vein-development',1,4);
 tube([[.02,.52,-.10],[-.16,.36,-.02],[-.22,.06,.02],[-.16,-.28,.06]],.012,0x4a76c8,Pcvv,.95);
 const Pcd=P('Cardiac conduction development','h20-cardiac-conduction-development',1,4);
 [[-.06,-.30,.16],[.00,-.10,.12],[.04,.10,.08],[.06,.30,.02]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.030,.026,.024,0xffd24a,Pcd,.95)});
 const Pvd=P('Heart valve development','h20-heart-valve-development',1,4);
 ring(.120,.014,0xc9d86a,-.02,-.18,.14,Pvd,.95,[.2,0,0]);
 ring(.070,.012,0xd85a5a,.06,.44,-.04,Pvd,.95,[.3,0,0]);

 /* stage switching */
 const apply=()=>{STAGE.forEach((arr,i)=>arr.forEach(q=>q.m.forEach(m=>{m.visible=(i===stage)})))};
 apply();
 const NAMES=['cardiogenic fields and cords','primitive heart tube and looping','aortic sac, dorsal aortae and cushions','septation','fetal shunts, transition and later development'];
 const jump=n=>{stage=n;apply();
  for(let k=0;k<5;k++){const e=document.getElementById('hemb'+(k+1));if(e)e.classList.toggle('on',k===n)}
  txt('Stage '+(n+1)+' of 5: '+NAMES[n]+'. Use the stage buttons to step through the sequence.')};
 [1,2,3,4,5].forEach(n=>{EYX.btn['hemb'+n]=()=>jump(n-1)});
 txt('Stage 1 of 5: '+NAMES[0]+'. Use the stage buttons to step through the sequence.');
 lb([['Cardiogenic mesoderm',[-.90,.34,.10]],['Primary heart field',[-.52,.34,.10]],['Secondary heart field',[.52,.40,.02]],
  ['Cardiogenic cords',[.00,.40,.10]],['Endocardial tubes',[-.52,-.24,.18]],['Heart tube',[-.24,-.44,.24]],
  ['Looping',[.44,.16,.16]],['Sinus venosus',[-.24,-.80,.24]],['Primitive atrium',[-.24,-.44,.20]],
  ['Primitive ventricle',[-.16,.06,.20]],['Bulbus cordis',[.28,.34,.02]],['Truncus arteriosus',[.24,.86,-.14]],
  ['Aortic sac',[.24,1.04,-.16]],['Dorsal aortae',[.22,.90,-.66]],['AV canal',[-.26,-.06,.20]],
  ['Cushions',[-.26,-.28,.30]],['Atrial septum',[-.28,-.34,.20]],['Foramen ovale',[-.30,-.16,.20]],
  ['Ventricular septum',[.26,.10,.20]],['Outflow septum',[.28,.52,-.02]],['Aorticopulmonary septum',[.24,.90,-.20]],
  ['Ductus arteriosus',[.30,.96,-.36]],['Ductus venosus',[-.34,-.60,.10]],['Fetal circulation',[-.28,-.10,.30]],
  ['Postnatal transition',[.34,1.04,-.24]],['Coronary arteries',[.40,-.10,.24]],['Coronary veins',[-.40,-.10,.06]],
  ['Conduction tissue',[.20,.34,.02]],['Valves',[.24,.56,-.02]]]);
 return {t:'Cardiac embryology: five stages',s:'Step through the stages with the buttons | stage 1 fields and cords, stage 2 tube and looping, stage 3 arches and cushions, stage 4 septation, stage 5 shunts, transition and later development | schematic, not to scale',
  rd:5.4,rm:7.2,cam:[-1.25,.26],tg:[0,.10,-.10],
  ex:'<button id="hemb1" class="on">Stage 1</button><button id="hemb2">Stage 2</button><button id="hemb3">Stage 3</button><button id="hemb4">Stage 4</button><button id="hemb5">Stage 5</button>'}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Cardiac embryology: five stages (schematic)','hv20',0xf0a0a8,'Cardiogenic fields, heart tube and looping, aortic sac, cushions, septation, fetal shunts and postnatal transition');
}
HeartReg.define(ROWS);
})();
