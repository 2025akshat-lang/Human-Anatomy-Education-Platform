/* Human Atlas - BODY: remaining bones and skull details (schematic 3D, educational, not to scale; validation pending).
   bdFin1 skull bones and sutures with the nasal cavity and paranasal sinuses, enamel, cementum, apical foramen
   and periodontal ligament. bdFin2 axial bones and bone classes. bdFin3 limb bones and the long bone cut-away
   with compact bone, Volkmann canal, periosteum, endosteum and articular cartilage.
   bdFin4 upper airway details: nasal septum, nasal conchae, paranasal sinuses, epiglottis and trachea. */
(function(){
if(!window.BodyReg)return;
const D1='Skeletal system',D2='Head, neck, teeth & oral cavity',D3='Respiratory system';
window.BodyReg.add([
 ['Nasal bone','bdFin1',D2],['Lacrimal bone','bdFin1',D2],['Zygomatic bone','bdFin1',D2],['Maxilla','bdFin1',D2],
 ['Mandible','bdFin1',D2],['Palatine bone','bdFin1',D2],['Vomer','bdFin1',D2],['Hyoid bone','bdFin1',D2],
 ['Coronal suture','bdFin1',D2],['Sagittal suture','bdFin1',D2],['Mental foramen','bdFin1',D2],['Nasal cavity','bdFin1',D2],
 ['Paranasal sinuses','bdFin1',D2],['Enamel','bdFin1',D2],['Cementum','bdFin1',D2],['Apical foramen','bdFin1',D2],
 ['Periodontal ligament','bdFin1',D2],
 ['Sacrum','bdFin2',D1],['Coccyx','bdFin2',D1],['Intervertebral disc','bdFin2',D1],['Sternum','bdFin2',D1],
 ['Clavicle','bdFin2',D1],['Scapula','bdFin2',D1],['Long bone','bdFin2',D1],['Short bone','bdFin2',D1],
 ['Flat bone','bdFin2',D1],['Irregular bone','bdFin2',D1],['Sesamoid bone','bdFin2',D1],
 ['Humerus','bdFin3',D1],['Radius','bdFin3',D1],['Ulna','bdFin3',D1],['Hip bone','bdFin3',D1],['Femur','bdFin3',D1],
 ['Patella','bdFin3',D1],['Tibia','bdFin3',D1],['Fibula','bdFin3',D1],['Talus','bdFin3',D1],['Calcaneus','bdFin3',D1],
 ['Compact bone','bdFin3',D1],['Volkmann canal','bdFin3',D1],['Periosteum','bdFin3',D1],['Endosteum','bdFin3',D1],
 ['Articular cartilage','bdFin3',D1],
 ['Nasal septum','bdFin4',D3],['Nasal conchae','bdFin4',D3],['Epiglottis','bdFin4',D3],['Trachea','bdFin4',D3]
].map(r=>({name:r[0],domain:r[2],node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=n=>{try{const r=window.BodyReg.get(n);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':n}catch(e){return n}};
const P=(n,chip)=>part(n,note(n),chip||0);
const BONE=0xe9e2cf,BONE2=0xdcd3bc,CART=0x9ad0f0;
EYX.N.bdFin1=['Skull bones, sutures and tooth detail',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const skull=part('Skull (context)','Faint cranial outline so the bones and sutures can be placed. Educational schematic.',0);
 bl(0,.30,0,.52,.46,.56,0xe8e0cc,skull,.10);
 const Pfr=P('Frontal bone region','Frontal bone region',0);
 bl(0,.44,.30,.34,.20,.20,BONE,Pfr,.45);
 const Pna=P('Nasal bone','Nasal bone',1);
 bl(0,.28,.40,.055,.075,.030,BONE2,Pna,.95);
 const Pla=P('Lacrimal bone','Lacrimal bone',1);
 bl(-.15,.30,.36,.035,.045,.025,BONE2,Pla,.95);
 bl(.15,.30,.36,.035,.045,.025,BONE2,Pla,.95);
 const Pzy=P('Zygomatic bone','Zygomatic bone',1);
 bl(-.26,.22,.32,.075,.050,.050,BONE,Pzy,.95);
 bl(.26,.22,.32,.075,.050,.050,BONE,Pzy,.95);
 const Pma=P('Maxilla','Maxilla',1);
 bl(0,.16,.34,.16,.070,.075,BONE,Pma,.9);
 const Pmd=P('Mandible','Mandible',1);
 tube([[-.20,.06,.30],[-.16,-.02,.34],[0,-.04,.36],[.16,-.02,.34],[.20,.06,.30]],.040,BONE,Pmd,.95);
 const Ppa=P('Palatine bone','Palatine bone',1);
 bl(0,.10,.26,.09,.030,.030,BONE2,Ppa,.9);
 const Pvo=P('Vomer','Vomer',1);
 ad(new T.BoxGeometry(.020,.12,.10),BONE2,0,.18,.34,{op:.95},Pvo);
 const Phy=P('Hyoid bone','Hyoid bone',1);
 tube([[-.10,-.16,.20],[0,-.14,.24],[.10,-.16,.20]],.014,BONE2,Phy,.95);
 const Pco=P('Coronal suture','Coronal suture',1);
 tube([[-.44,.44,.20],[-.22,.50,.30],[0,.52,.34],[.22,.50,.30],[.44,.44,.20]],.010,0xffffff,Pco,.95);
 const Psa=P('Sagittal suture','Sagittal suture',1);
 tube([[0,.52,.34],[0,.54,0],[0,.46,-.40]],.010,0xffffff,Psa,.95);
 const Pmf=P('Mental foramen','Mental foramen',1);
 ad(new T.TorusGeometry(.012,.004,6,12),0xffe08a,-.10,.02,.35,{op:.95,r:[0,.4,0]},Pmf);
 ad(new T.TorusGeometry(.012,.004,6,12),0xffe08a,.10,.02,.35,{op:.95,r:[0,-.4,0]},Pmf);
 const Pnc=P('Nasal cavity','Nasal cavity',1);
 ad(new T.BoxGeometry(.13,.16,.10),0x9ad0e8,0,.24,.33,{op:.30},Pnc);
 const Pps=P('Paranasal sinuses','Paranasal sinuses',1);
 [[-.18,.34,.30],[.18,.34,.30],[0,.36,.22]].forEach((q,i)=>bl(q[0],q[1],q[2],.055,.045,.045,0xbfe0f0,Pps,.30));
 /* tooth detail on one molar */
 const tooth=part('Molar (context)','One molar enlarged so enamel, cementum, the apical foramen and the periodontal ligament can be shown. Educational schematic.',0);
 ad(new T.CylinderGeometry(.070,.055,.16,14),0xfff8e8,.60,.10,.10,{op:.35},tooth);
 const Pen=P('Enamel','Enamel',1);
 ad(new T.CylinderGeometry(.072,.058,.09,14,1,true),0xfffdf4,.60,.16,.10,{op:.55},Pen);
 const Pce=P('Cementum','Cementum',1);
 ad(new T.CylinderGeometry(.058,.050,.10,14,1,true),0xe8d8a8,.60,.00,.10,{op:.7},Pce);
 const Paf=P('Apical foramen','Apical foramen',1);
 ad(new T.TorusGeometry(.012,.004,6,12),0xffd24a,.60,-.06,.10,{op:.95,r:[Math.PI/2,0,0]},Paf);
 const Ppl=P('Periodontal ligament','Periodontal ligament',1);
 ad(new T.CylinderGeometry(.075,.068,.12,16,1,true),0xf0b0c0,.60,.02,.10,{op:.35},Ppl);
 lb([['Nasal bone',[.16,.34,.42]],['Zygomatic bone',[-.40,.24,.32]],['Maxilla',[.30,.14,.36]],
  ['Mandible',[.30,.02,.34]],['Coronal suture',[0,.60,.30]],['Enamel',[.78,.20,.10]],['Cementum',[.78,.00,.10]]]);
 return {t:'Skull bones, sutures and tooth detail',s:'Front view | cream = bone, white lines = sutures, blue = nasal cavity and sinuses; one molar enlarged at the right | schematic, not to scale',
  rd:4.2,rm:5.8,cam:[-1.25,.20],tg:[.10,.25,.20]}}];
EYX.N.bdFin2=['Axial bones and bone classes',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const Psa=P('Sacrum','Sacrum',1);
 ad(new T.ConeGeometry(.16,.34,5),BONE,-.60,.10,0,{op:.95,r:[Math.PI,0,0]},Psa);
 [.20,.12,.04].forEach((y,i)=>ad(new T.TorusGeometry(.035,.008,6,14),BONE2,-.60,y,.02,{op:.9,r:[Math.PI/2,0,0]},Psa));
 const Pco=P('Coccyx','Coccyx',1);
 ad(new T.ConeGeometry(.045,.12,8),BONE2,-.60,-.14,0,{op:.95,r:[Math.PI,0,0]},Pco);
 const Piv=P('Intervertebral disc','Intervertebral disc',1);
 [.42,.30,.18].forEach((y,i)=>{
  ad(new T.CylinderGeometry(.090,.090,.045,18),0x9ad0f0,-.60,y,.02,{op:.75},Piv)});
 const Pst=P('Sternum','Sternum',1);
 ad(new T.BoxGeometry(.13,.42,.05),BONE,.00,.30,.22,{op:.95},Pst);
 ad(new T.ConeGeometry(.045,.10,8),BONE,.00,.04,.22,{op:.95,r:[Math.PI,0,0]},Pst);
 const Pcl=P('Clavicle','Clavicle',1);
 tube([[-.40,.56,.18],[-.10,.60,.22],[.20,.58,.22],[.34,.50,.18]],.022,BONE,Pcl,.95);
 const Psc=P('Scapula','Scapula',1);
 ad(new T.SphereGeometry(1,18,12,0,Math.PI*2,0,Math.PI*.5),BONE,.36,.40,.06,{s:[.14,.18,.03],op:.9,r:[0,.3,.2]},Psc);
 ad(new T.BoxGeometry(.03,.16,.03),BONE,.36,.44,.10,{op:.9,r:[0,0,.3]},Psc);
 /* bone classes */
 const Plb=P('Long bone','Long bone',1);
 ad(new T.CylinderGeometry(.030,.026,.40,12),BONE,-.20,-.34,.06,{op:.95,r:[0,0,.2]},Plb);
 bl(-.24,-.14,.06,.045,.035,.035,BONE2,Plb,.95);
 bl(-.16,-.54,.06,.045,.035,.035,BONE2,Plb,.95);
 const Psb=P('Short bone','Short bone',1);
 ad(new T.BoxGeometry(.075,.065,.070),BONE,.00,-.30,.06,{op:.95},Psb);
 ad(new T.BoxGeometry(.070,.060,.065),BONE2,.09,-.34,.06,{op:.95,r:[0,0,.3]},Psb);
 const Pfb=P('Flat bone','Flat bone',1);
 ad(new T.BoxGeometry(.16,.12,.020),BONE,.24,-.30,.06,{op:.95,r:[0,.3,.1]},Pfb);
 const Pib=P('Irregular bone','Irregular bone',1);
 bl(.42,-.28,.06,.065,.055,.045,BONE,Pib,.95,[0,.4,.2]);
 bl(.48,-.34,.02,.040,.035,.030,BONE2,Pib,.95);
 const Pse=P('Sesamoid bone','Sesamoid bone',1);
 bl(.58,-.30,.06,.030,.026,.020,BONE2,Pse,.95);
 lb([['Sacrum',[-.78,.20,0]],['Coccyx',[-.78,-.16,0]],['Intervertebral disc',[-.44,.30,.02]],
  ['Sternum',[.16,.36,.24]],['Clavicle',[-.20,.66,.20]],['Scapula',[.52,.48,.06]],
  ['Long bone',[-.32,-.40,.06]],['Short bone',[.00,-.40,.06]],['Flat bone',[.24,-.40,.06]]]);
 return {t:'Axial bones and bone classes',s:'Sacrum and coccyx with discs, sternum, clavicle and scapula, then one example of each bone class | cream = bone, blue = disc and cartilage | schematic, not to scale',
  rd:4.2,rm:5.8,cam:[-1.25,.20],tg:[0,.05,.05]}}];
EYX.N.bdFin3=['Limb bones and the long bone cut-away',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const long=(x,y,z,h,r,col,Q,rot)=>{ad(new T.CylinderGeometry(r,r*.8,h,14),col,x,y,z,{op:.95,r:rot},Q);
  bl(x,y+h/2,z,r*1.5,r*1.3,r*1.3,col,Q,.95); bl(x,y-h/2,z,r*1.6,r*1.2,r*1.2,col,Q,.95)};
 const Phu=P('Humerus','Humerus',1); long(-.90,.30,0,.46,.036,BONE,Phu,[0,0,.12]);
 const Pra=P('Radius','Radius',1); long(-.66,-.20,0,.40,.026,BONE2,Pra,[0,0,-.08]);
 const Pul=P('Ulna','Ulna',1); long(-.86,-.24,0,.42,.024,BONE,Pul,[0,0,.06]);
 const Phi=P('Hip bone','Hip bone',1);
 bl(-.20,.30,0,.13,.11,.05,BONE,Phi,.9,[0,.3,0]);
 const Pfe=P('Femur','Femur',1); long(-.20,-.16,0,.52,.042,BONE,Pfe,[0,0,.06]);
 const Ppa=P('Patella','Patella',1); bl(-.10,-.30,.06,.045,.050,.020,BONE2,Ppa,.95);
 const Pti=P('Tibia','Tibia',1); long(-.06,-.70,0,.46,.034,BONE,Pti,[0,0,-.04]);
 const Pfi=P('Fibula','Fibula',1); long(-.20,-.72,0,.44,.020,BONE2,Pfi,[0,0,.05]);
 const Pta=P('Talus','Talus',1); bl(-.10,-.98,0,.045,.040,.035,BONE2,Pta,.95);
 const Pca=P('Calcaneus','Calcaneus',1); bl(-.10,-1.06,.06,.060,.035,.045,BONE,Pca,.95);
 /* long bone cut-away */
 const cx=.60,cy=.10;
 const Pco=P('Compact bone','Compact bone',1);
 ad(new T.CylinderGeometry(.13,.13,.50,20,1,true),0xf0e8d4,cx,cy,0,{op:.55},Pco);
 const Ppe=P('Periosteum','Periosteum',1);
 ad(new T.CylinderGeometry(.14,.14,.52,20,1,true),0xf6b0b8,cx,cy,0,{op:.45},Ppe);
 const Pen=P('Endosteum','Endosteum',1);
 ad(new T.CylinderGeometry(.085,.085,.48,18,1,true),0x9ad0e8,cx,cy,0,{op:.55},Pen);
 const Pvo=P('Volkmann canal','Volkmann canal',1);
 [[-.03,.18],[.03,.02],[0,-.14]].forEach((q,i)=>{
  tube([[cx+q[0],cy+q[1],.10],[cx+q[0]+.02,cy+q[1]-.04,.02],[cx+q[0],cy+q[1]-.08,-.06]],.008,0xe85058,Pvo,.9)});
 const Par=P('Articular cartilage','Articular cartilage',1);
 ad(new T.CylinderGeometry(.135,.135,.030,20),0x9ae0c0,cx,cy+.27,0,{op:.75},Par);
 ad(new T.CylinderGeometry(.135,.135,.030,20),0x9ae0c0,cx,cy-.27,0,{op:.75},Par);
 lb([['Humerus',[-1.04,.40,0]],['Radius',[-.52,-.20,0]],['Ulna',[-1.00,-.24,0]],['Hip bone',[-.36,.38,0]],
  ['Femur',[-.34,-.16,0]],['Patella',[.02,-.32,.06]],['Tibia',[.06,-.70,0]],['Fibula',[-.34,-.72,0]],
  ['Compact bone',[.82,.20,0]],['Periosteum',[.82,.36,0]],['Volkmann canal',[.82,-.02,0]]]);
 return {t:'Limb bones and the long bone cut-away',s:'Left: humerus, radius and ulna, hip bone, femur, patella, tibia, fibula, talus and calcaneus. Right: a long bone cut away to show compact bone, periosteum, endosteum, Volkmann canals and articular cartilage | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.20],tg:[.10,-.30,0]}}];
EYX.N.bdFin4=['Nasal septum, conchae, epiglottis and trachea',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(p,r,col,Q,o)=>tb(p,r,col,Q,o||.95);
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const Pns=P('Nasal septum','Nasal septum',1);
 ad(new T.BoxGeometry(.020,.30,.16),0x9ad0e8,0,.52,.06,{op:.65},Pns);
 const Pnc=P('Nasal conchae','Nasal conchae',1);
 [[-.07,.60],[-.07,.50],[.07,.60],[.07,.50]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,14,10),0xbfe0f0,q[0],q[1],.10,{s:[.045,.022,.030],op:.8},Pnc)});
 const Pps=P('Paranasal sinuses','Paranasal sinuses',1);
 [[-.16,.66,.02],[.16,.66,.02],[0,.60,-.10]].forEach((q,i)=>{
  bl(q[0],q[1],q[2],.060,.050,.045,0xd8f0f8,Pps,.35)});
 const Pep=P('Epiglottis','Epiglottis',1);
 ad(new T.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI*.5),0xf0b0b8,0,.20,.06,{s:[.070,.055,.020],op:.85,r:[.6,0,0]},Pep);
 const Ptr=P('Trachea','Trachea',1);
 ad(new T.CylinderGeometry(.075,.075,.40,18,1,true),0xe8c8b8,0,-.10,.02,{op:.45},Ptr);
 [.06,-.02,-.10,-.18].forEach((y,i)=>{
  ad(new T.TorusGeometry(.078,.010,6,18,Math.PI*1.6),0xd8e0f0,0,y,.02,{op:.9,r:[Math.PI/2,0,0]},Ptr)});
 ad(new T.CylinderGeometry(.070,.070,.38,16,1,true),0x9ad0e8,0,-.10,.02,{op:.2},Ptr);
 lb([['Nasal septum',[.16,.54,.10]],['Nasal conchae',[-.24,.56,.10]],['Paranasal sinuses',[.28,.70,.02]],
  ['Epiglottis',[.16,.20,.08]],['Trachea',[.20,-.20,.02]]]);
 return {t:'Nasal septum, conchae, epiglottis and trachea',s:'Front view of the nasal cavity and airway | blue = airway, pale rings = cartilage, pink = epiglottis | schematic, not to scale',
  rd:3.0,rm:4.4,cam:[-1.25,.18],tg:[0,.30,.05]}}];
})();
