/* Human Atlas - HEART SCENE 01: External heart anatomy (schematic 3D, educational, not to scale; validation pending).
   Whole heart outline with base and apex, the four surfaces and four borders, margins, sulci and the crux,
   plus diagram elements for orientation, axis, inclination, rotation, contours and relations.
   Registers EYX.N.hv01 + a Library card; marks the category-01 rows as status 'm' with node hv01. */
(function(){
if(!window.HeartReg)return;
const NODE="hv01";
const ROWS=[
{"id": "h01-base-of-heart", "status": "m", "info": "The flattened upper part of the heart, formed mainly by the two atria and the great vessels entering and leaving it; it faces upward, backward and to the right.", "tags": ["surface", "orientation"], "node": "hv01"},
{"id": "h01-apex-of-heart", "status": "m", "info": "The rounded lower tip of the heart, formed by the left ventricle, lying in the left fifth intercostal space just medial to the midclavicular line.", "tags": ["surface", "apex"], "node": "hv01"},
{"id": "h01-sternocostal-surface", "status": "m", "info": "The front surface of the heart facing the sternum and ribs, formed mostly by the right ventricle with part of the right atrium and left ventricle.", "tags": ["surface", "anterior"], "node": "hv01"},
{"id": "h01-diaphragmatic-surface", "status": "m", "info": "The underside of the heart resting on the central tendon of the diaphragm, formed mainly by the left ventricle with part of the right ventricle.", "tags": ["surface", "inferior"], "node": "hv01"},
{"id": "h01-right-pulmonary-surface", "status": "m", "info": "The convex right side of the heart that lies against the medial surface of the right lung, formed largely by the right atrium.", "tags": ["surface", "lateral"], "node": "hv01"},
{"id": "h01-left-pulmonary-surface", "status": "m", "info": "The left side of the heart facing the left lung, formed mainly by the left ventricle, and covered by pericardium over most of its extent.", "tags": ["surface", "lateral"], "node": "hv01"},
{"id": "h01-superior-border", "status": "m", "info": "The upper border of the heart, formed by both atria and the roots of the great vessels, lying behind the sternum at the level of the second costal cartilage.", "tags": ["border", "orientation"], "node": "hv01"},
{"id": "h01-inferior-border", "status": "m", "info": "The lower border of the heart, formed mainly by the right ventricle with the acute margin at its right end, resting on the diaphragm.", "tags": ["border", "inferior"], "node": "hv01"},
{"id": "h01-right-border", "status": "m", "info": "The right border of the heart, formed by the right atrium, running from the superior vena cava above to the inferior vena cava below.", "tags": ["border", "right-heart"], "node": "hv01"},
{"id": "h01-left-border", "status": "m", "info": "The left border of the heart, formed mainly by the left ventricle with a small upper part from the left auricle, running down to the apex.", "tags": ["border", "left-heart"], "node": "hv01"},
{"id": "h01-acute-margin", "status": "m", "info": "The sharp lower edge of the heart between the sternocostal and diaphragmatic surfaces, formed by the right ventricle.", "tags": ["border", "right-ventricle"], "node": "hv01"},
{"id": "h01-obtuse-margin", "status": "m", "info": "The rounded left edge of the heart between the sternocostal and left pulmonary surfaces, formed by the left ventricle and the left auricle.", "tags": ["border", "left-ventricle"], "node": "hv01"},
{"id": "h01-coronary-sulcus", "status": "m", "info": "The groove that circles the heart between the atria and ventricles; it carries the right coronary artery, the circumflex artery and the coronary sinus.", "tags": ["groove", "surface"], "node": "hv01"},
{"id": "h01-anterior-interventricular-sulcus", "status": "m", "info": "The groove on the front of the heart between the two ventricles, containing the anterior interventricular artery and the great cardiac vein.", "tags": ["groove", "anterior"], "node": "hv01"},
{"id": "h01-posterior-interventricular-sulcus", "status": "m", "info": "The groove on the back of the heart between the ventricles, running from the coronary sulcus toward the apex and holding the posterior interventricular vessels.", "tags": ["groove", "posterior"], "node": "hv01"},
{"id": "h01-atrioventricular-groove", "status": "m", "info": "Another name for the coronary sulcus, the ring-like groove that separates the atria above from the ventricles below and carries the main coronary vessels.", "tags": ["groove", "surface"], "node": "hv01"},
{"id": "h01-crux-of-heart", "status": "m", "info": "The point on the back of the heart where the coronary sulcus meets the posterior interventricular sulcus, overlying the junction of all four chambers.", "tags": ["landmark", "posterior"], "node": "hv01"},
{"id": "h01-cardiac-silhouette", "status": "m", "info": "The outline of the heart on a frontal chest radiograph, with a right border from the right atrium and a left border from the auricle and left ventricle.", "tags": ["imaging", "contour"], "node": "hv01"},
{"id": "h01-anatomical-orientation", "status": "m", "info": "In the body the heart sits obliquely, so its base points up, back and to the right while the apex points down, forward and to the left.", "tags": ["orientation", "surface"], "node": "hv01"},
{"id": "h01-cardiac-axis", "status": "m", "info": "The long axis of the heart, running from the middle of the base to the apex and directed downward, forward and to the left.", "tags": ["orientation", "axis"], "node": "hv01"},
{"id": "h01-pericardial-attachment", "status": "m", "info": "The heart lies inside the fibrous pericardium, which blends with the outer coats of the great vessels at the base and is fixed below to the diaphragm.", "tags": ["relations", "pericardium"], "node": "hv01"},
{"id": "h01-cardiac-notch-relationship", "status": "m", "info": "The cardiac notch is the concave area of the left lung that accommodates the heart, so the left lung lies against the left pulmonary surface of the heart.", "tags": ["relations", "surface"], "node": "hv01"},
{"id": "h01-apex-position", "status": "m", "info": "The apex lies in the left fifth intercostal space about 9 cm from the midline, behind the cardiac notch of the left lung.", "tags": ["landmark", "apex"], "node": "hv01"},
{"id": "h01-base-orientation", "status": "m", "info": "The base of the heart faces upward, backward and to the right, and is formed by the atria, chiefly the left atrium, with the great vessels.", "tags": ["orientation", "atrium"], "node": "hv01"},
{"id": "h01-heart-mediastinal-position", "status": "m", "info": "The heart lies in the middle mediastinum inside the pericardium, with about two thirds of its mass to the left of the midline.", "tags": ["relations", "orientation"], "node": "hv01"},
{"id": "h01-cardiac-inclination", "status": "m", "info": "The heart is tilted so that its long axis runs obliquely; a more vertical heart is often seen in tall, thin people and a more transverse one in short, stout people.", "tags": ["orientation", "axis"], "node": "hv01"},
{"id": "h01-cardiac-rotation", "status": "m", "info": "The heart is described as rotated because the right ventricle lies most anteriorly and the left atrium most posteriorly, giving atrial and ventricular borders on the two sides.", "tags": ["orientation", "relations"], "node": "hv01"},
{"id": "h01-right-cardiac-contour", "status": "m", "info": "On a frontal radiograph the right heart border is formed by the right atrium, with the superior vena cava above it and the inferior vena cava below.", "tags": ["imaging", "contour"], "node": "hv01"},
{"id": "h01-left-cardiac-contour", "status": "m", "info": "The left heart border on a frontal radiograph is formed, from above down, by the aortic knuckle, the pulmonary trunk, the left auricle and the left ventricle.", "tags": ["imaging", "contour"], "node": "hv01"},
{"id": "h01-superior-cardiac-contour", "status": "m", "info": "The upper part of the cardiac shadow is made by the great vessels at the base, chiefly the superior vena cava on the right and the aorta on the left.", "tags": ["imaging", "contour"], "node": "hv01"},
{"id": "h01-inferior-cardiac-contour", "status": "m", "info": "The lower border of the cardiac shadow rests on the diaphragm and is formed mostly by the right ventricle, with the apex at its left end.", "tags": ["imaging", "contour"], "node": "hv01"},
{"id": "h01-anterior-cardiac-relations", "status": "m", "info": "In front, the heart relates to the sternum, the costal cartilages and both pleurae; only a small part of the right ventricle lies directly behind the sternum.", "tags": ["relations", "anterior"], "node": "hv01"},
{"id": "h01-posterior-cardiac-relations", "status": "m", "info": "Behind the heart lie the esophagus, the descending thoracic aorta, the thoracic duct and the vertebral column, with the left atrium nearest to them.", "tags": ["relations", "posterior"], "node": "hv01"},
{"id": "h01-cardiac-surface-landmarks", "status": "m", "info": "The grooves and borders of the heart mark the chambers beneath them, so the sulci are used to find the coronary vessels and the chamber junctions.", "tags": ["landmark", "surface"], "node": "hv01"},
{"id": "h01-external-anatomical-segmentation", "status": "m", "info": "The surface of the heart is divided by its sulci into atrial and ventricular parts, and the ventricles are further separated by the interventricular grooves.", "tags": ["surface", "segmentation"], "node": "hv01"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['External heart: surfaces, borders and axes',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const patch=(sx,sy,sz,p0,pl,t0,tl,col,x,y,z,Q,op,rot)=>ad(new T.SphereGeometry(1,22,12,p0,pl,t0,tl),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const arrow=(pts,col,Q,r)=>{
  tube(pts,r||.014,col,Q,.95);
  const e=pts[pts.length-1],b=pts[pts.length-2];
  ad(new T.ConeGeometry((r||.014)*3,(r||.014)*9,10),col,e[0],e[1],e[2],{op:.95,r:[Math.atan2(Math.hypot(e[0]-b[0],e[2]-b[2]),e[1]-b[1]),0,0]},Q)};
 /* body outline (context only) */
 const ctxp=part('Heart body (context)','Muscle mass drawn faintly; the surfaces, borders and sulci below are drawn on it. Educational schematic.',0);
 ad(new T.SphereGeometry(1,26,18),0xd8505a,.10,-.40,.16,{s:[.60,1.10,.50],op:.13,r:[0,0,.20]},ctxp);
 ad(new T.SphereGeometry(1,22,16),0x6a8ac8,-.46,.42,.12,{s:[.44,.44,.40],op:.12},ctxp);
 ad(new T.SphereGeometry(1,22,16),0x6a8ac8,.34,.52,-.24,{s:[.40,.36,.36],op:.12},ctxp);
 /* base and apex */
 const Pb=P('Base of heart','h01-base-of-heart',1);
 ad(new T.CylinderGeometry(.44,.36,.06,26,1,true),0x9ab8e0,-.06,.86,-.06,{op:.55,r:[.10,0,.16]},Pb);
 const Pa=P('Apex of heart','h01-apex-of-heart',1);
 ad(new T.ConeGeometry(.09,.26,16,1),0xf08a92,.52,-1.52,.34,{op:.95,r:[Math.PI,0,.16]},Pa);
 /* four surfaces */
 const Pst=P('Sternocostal surface','h01-sternocostal-surface',1);
 patch(.58,1.04,.48,-Math.PI*.42,Math.PI*.84,Math.PI*.16,Math.PI*.58,0xe86870,.10,-.42,.20,Pst,.30,[0,0,.20]);
 const Pdi=P('Diaphragmatic surface','h01-diaphragmatic-surface',1);
 patch(.54,.66,.46,Math.PI*.10,Math.PI*.80,Math.PI*.62,Math.PI*.30,0xc84852,.06,-.70,-.06,Pdi,.34,[0,0,.20]);
 const Prp=P('Right pulmonary surface','h01-right-pulmonary-surface',0);
 patch(.48,.86,.42,Math.PI*.86,Math.PI*.42,Math.PI*.30,Math.PI*.42,0xd85862,-.34,-.34,-.06,Prp,.32,[0,0,.20]);
 const Plp=P('Left pulmonary surface','h01-left-pulmonary-surface',0);
 patch(.48,.86,.42,-Math.PI*.28,Math.PI*.42,Math.PI*.30,Math.PI*.42,0xd85862,.50,-.34,-.14,Plp,.32,[0,0,.20]);
 /* four borders */
 const Psu=P('Superior border','h01-superior-border',1);
 tube([[-.62,.80,.16],[-.30,.94,.06],[.06,.98,-.02],[.38,.86,-.16]],.022,0xf0c060,Psu,.95);
 const Pinf=P('Inferior border','h01-inferior-border',1);
 tube([[-.46,-.52,.34],[.00,-.86,.40],[.34,-1.22,.38],[.50,-1.44,.34]],.022,0xf0c060,Pinf,.95);
 const Prb=P('Right border','h01-right-border',1);
 tube([[-.62,.80,.16],[-.72,.40,.14],[-.66,-.10,.22],[-.46,-.52,.34]],.022,0xe8b050,Prb,.95);
 const Plb=P('Left border','h01-left-border',1);
 tube([[.38,.86,-.16],[.58,.44,-.04],[.60,-.10,.12],[.50,-1.44,.34]],.022,0xe8b050,Plb,.95);
 /* margins */
 const Pam=P('Acute margin','h01-acute-margin',1);
 tube([[-.70,.34,.16],[-.70,.06,.24],[-.60,-.30,.32]],.020,0xff9a6a,Pam,.95);
 const Pom=P('Obtuse margin','h01-obtuse-margin',1);
 tube([[.58,.40,-.02],[.64,.06,.10],[.58,-.34,.24]],.020,0xff9a6a,Pom,.95);
 /* sulci and grooves */
 const Pcs=P('Coronary sulcus','h01-coronary-sulcus',1);
 tube([[-.70,.30,.16],[-.40,.36,.28],[.00,.38,.34],[.40,.34,.16],[.60,.28,-.06],[.50,.24,-.32]],.026,0x8a5a5a,Pcs,.9);
 const Pais=P('Anterior interventricular sulcus','h01-anterior-interventricular-sulcus',1);
 tube([[.06,.36,.36],[.16,.00,.44],[.28,-.50,.46],[.42,-1.20,.38]],.022,0x8a5a5a,Pais,.9);
 const Pis=P('Posterior interventricular sulcus','h01-posterior-interventricular-sulcus',1);
 tube([[-.44,.10,-.34],[-.20,-.40,-.34],[.06,-.94,-.26],[.30,-1.34,-.10]],.022,0x8a5a5a,Pis,.9);
 const Pavg=P('Atrioventricular groove','h01-atrioventricular-groove',1);
 tube([[-.66,.20,.20],[-.30,.24,.32],[.10,.26,.30],[.48,.22,.02],[.54,.18,-.24]],.018,0xb07a7a,Pavg,.85);
 const Pcrux=P('Crux of heart','h01-crux-of-heart',1);
 ad(new T.SphereGeometry(1,14,10),0xffe08a,.06,-.20,-.34,{s:[.05,.05,.05],op:.95},Pcrux);
 /* silhouette, axis and the concept rows as diagram elements */
 const Psil=P('Cardiac silhouette','h01-cardiac-silhouette',1);
 patch(.70,1.16,.58,0,Math.PI*2,0,Math.PI,0x9ab0c8,.02,-.40,.14,Psil,.10,[0,0,.20]);
 const Porient=P('Anatomical orientation','h01-anatomical-orientation',1);
 arrow([[.02,-1.20,.20],[.02,.90,.10]],0x8ad0ff,Porient,.012);
 ad(new T.CylinderGeometry(.05,.05,.008,16),0x8ad0ff,.02,-1.20,.20,{op:.9,r:[Math.PI/2,0,0]},Porient);
 const Pax=P('Cardiac axis','h01-cardiac-axis',1);
 arrow([[-.34,.66,-.10],[.34,-1.10,.28]],0xff8a5a,Pax,.016);
 const Pincl=P('Cardiac inclination','h01-cardiac-inclination',1);
 tube([[-.10,.66,.30],[.10,.40,.40],[.34,.06,.44]],.010,0xffd070,Pincl,.9);
 ad(new T.ConeGeometry(.024,.06,10),0xffd070,.36,.02,.44,{op:.95,r:[1.1,0,0]},Pincl);
 const Prot=P('Cardiac rotation','h01-cardiac-rotation',1);
 ad(new T.TorusGeometry(.52,.010,6,40,Math.PI*1.3),0xffe08a,.10,-.30,.10,{op:.8,r:[Math.PI/2,0,.4]},Prot);
 const Ppos=P('Apex position','h01-apex-position',1);
 arrow([[.52,-1.52,.34],[.78,-1.42,.42]],0xff9a6a,Ppos,.010);
 const Pbase=P('Base orientation','h01-base-orientation',1);
 arrow([[-.06,.86,-.06],[-.34,.96,-.34]],0x9ab8e0,Pbase,.010);
 const Pmed=P('Heart mediastinal position','h01-heart-mediastinal-position',1);
 tube([[-.86,.70,-.20],[.86,.70,-.20]],.008,0xffffff,Pmed,.5);
 tube([[-.86,-1.30,-.20],[.86,-1.30,-.20]],.008,0xffffff,Pmed,.5);
 const Pnotch=P('Cardiac notch relationship','h01-cardiac-notch-relationship',1);
 tube([[.66,-.30,.10],[.86,-.30,.10],[.86,-.90,.10],[.66,-.90,.10]],.008,0xffb0b0,Pnotch,.9);
 /* contours */
 const Prc=P('Right cardiac contour','h01-right-cardiac-contour',1);
 tube([[-.62,.80,.16],[-.74,.50,.12],[-.72,.10,.18]],.014,0x9ae0c0,Prc,.95);
 const Plc=P('Left cardiac contour','h01-left-cardiac-contour',1);
 tube([[.38,.86,-.16],[.60,.50,-.02],[.64,.06,.10]],.014,0x9ae0c0,Plc,.95);
 const Psc=P('Superior cardiac contour','h01-superior-cardiac-contour',0);
 tube([[-.62,.80,.16],[-.10,.96,.02],[.38,.86,-.16]],.014,0x7ad0b0,Psc,.95);
 const Pic=P('Inferior cardiac contour','h01-inferior-cardiac-contour',0);
 tube([[-.46,-.52,.34],[.02,-1.02,.42],[.50,-1.44,.34]],.014,0x7ad0b0,Pic,.95);
 /* relations and segmentation */
 const Pant=P('Anterior cardiac relations','h01-anterior-cardiac-relations',1);
 arrow([[-.10,-.10,.44],[-.10,.10,.66],[-.10,.30,.80]],0x8ad0ff,Pant,.010);
 arrow([[.26,-.60,.44],[.30,-.40,.66],[.34,-.20,.80]],0x8ad0ff,Pant,.010);
 const Ppost=P('Posterior cardiac relations','h01-posterior-cardiac-relations',1);
 arrow([[-.20,-.30,-.36],[-.24,-.10,-.58],[-.28,.10,-.76]],0xffb070,Ppost,.010);
 arrow([[.20,-.60,-.30],[.26,-.40,-.54],[.30,-.20,-.74]],0xffb070,Ppost,.010);
 const Plm=P('Cardiac surface landmarks','h01-cardiac-surface-landmarks',1);
 [[-.70,.34,.16],[.58,.40,-.02],[-.46,-.52,.34],[.50,-1.44,.34],[.06,-.20,-.34]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,8),0xffffff,q[0],q[1],q[2],{s:[.028,.028,.028],op:.9},Plm)});
 const Pseg=P('External anatomical segmentation','h01-external-anatomical-segmentation',1);
 patch(.56,1.00,.46,-Math.PI*.40,Math.PI*.40,Math.PI*.20,Math.PI*.55,0xf2c85a,.10,-.40,.20,Pseg,.16,[0,0,.20]);
 patch(.50,.80,.42,Math.PI*.50,Math.PI*.40,Math.PI*.30,Math.PI*.42,0x8ad0ff,.34,-.50,-.02,Pseg,.16,[0,0,.20]);
 patch(.46,.70,.40,Math.PI*1.10,Math.PI*.40,Math.PI*.34,Math.PI*.40,0xff9a9a,-.40,-.40,-.04,Pseg,.16,[0,0,.20]);
 lb([['Base',[-.40,1.02,-.06]],['Apex',[.66,-1.62,.34]],['Sternocostal surface',[.02,-.20,.50]],
  ['Diaphragmatic surface',[.06,-.90,-.16]],['Right pulmonary surface',[-.50,-.40,-.10]],['Left pulmonary surface',[.66,-.30,-.20]],
  ['Superior border',[-.16,1.06,.06]],['Inferior border',[.06,-1.06,.44]],['Acute margin',[-.82,-.20,.30]],
  ['Obtuse margin',[.74,-.30,.26]],['Coronary sulcus',[.30,.50,.20]],['Anterior IV sulcus',[.10,.10,.52]],
  ['Posterior IV sulcus',[-.30,-.20,-.44]],['Crux',[.06,-.34,-.44]],['Cardiac axis',[.44,-1.20,.28]],
  ['Inclination',[.44,.14,.50]],['Rotation',[-.56,-.10,.10]],['Silhouette',[-.60,.10,.34]],
  ['Relations (anterior)',[-.10,.44,.86]],['Relations (posterior)',[-.30,.20,-.80]],['Landmarks',[-.84,.46,.20]]]);
 return {t:'External heart: surfaces, borders and axes',s:'Anterior-oblique view | gold lines = borders and sulci, pale patches = surfaces, arrows = axis, orientation and relations | schematic, not to scale',
  rd:6.0,rm:8.0,cam:[-1.25,.28],tg:[0,-.30,.10]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('External heart: surfaces, borders and axes (schematic)','hv01',0xe86870,'Base and apex, four surfaces, borders, margins, sulci, crux, silhouette, axis and relations');
}
HeartReg.define(ROWS);
})();
