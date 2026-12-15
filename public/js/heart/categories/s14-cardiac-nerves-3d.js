/* Human Atlas - HEART SCENE 14: Cardiac nerve supply (schematic 3D, educational, not to scale; validation pending).
   Sympathetic and vagal cardiac nerves descending onto the great vessels, the superficial and deep cardiac plexuses,
   cardiac ganglia and the intrinsic nervous system on the heart, afferent and efferent fibres,
   and baroreceptor / chemoreceptor pathways as labelled diagram routes.
   Registers EYX.N.hv14 + a Library card; marks the category-14 rows as status 'm' with node hv14. */
(function(){
if(!window.HeartReg)return;
const NODE="hv14";
const ROWS=[
{"id": "h14-superficial-cardiac-plexus", "status": "m", "info": "A small nerve network in front of the aortic arch below it, formed mainly by the left superior cervical cardiac nerve and cardiac branches of the vagus.", "tags": ["nerve", "plexus"], "node": "hv14"},
{"id": "h14-deep-cardiac-plexus", "status": "m", "info": "The larger nerve network in front of the tracheal bifurcation behind the aortic arch, joined by cardiac nerves from both sides.", "tags": ["nerve", "plexus"], "node": "hv14"},
{"id": "h14-sympathetic-cardiac-nerves", "status": "m", "info": "Nerves from the cervical and upper thoracic sympathetic ganglia that reach the heart and increase its rate and force.", "tags": ["nerve", "sympathetic"], "node": "hv14"},
{"id": "h14-cervical-cardiac-nerves", "status": "m", "info": "Three pairs of nerves from the superior, middle and inferior cervical sympathetic ganglia, running down to the cardiac plexus.", "tags": ["nerve", "sympathetic"], "parent": "h14-sympathetic-cardiac-nerves", "node": "hv14"},
{"id": "h14-thoracic-cardiac-nerves", "status": "m", "info": "Branches from the upper four or five thoracic sympathetic ganglia that join the deep cardiac plexus.", "tags": ["nerve", "sympathetic"], "parent": "h14-sympathetic-cardiac-nerves", "node": "hv14"},
{"id": "h14-vagus-nerve-cardiac-branches", "status": "m", "info": "Branches of the vagus nerves that carry parasympathetic fibres to the heart and slow its rate.", "tags": ["nerve", "parasympathetic"], "node": "hv14"},
{"id": "h14-right-vagal-cardiac-branches", "status": "m", "info": "Cardiac branches of the right vagus nerve that join the deep cardiac plexus and act mainly on the sinuatrial node.", "tags": ["nerve", "parasympathetic"], "parent": "h14-vagus-nerve-cardiac-branches", "node": "hv14"},
{"id": "h14-left-vagal-cardiac-branches", "status": "m", "info": "Cardiac branches of the left vagus nerve that join the superficial cardiac plexus and act mainly on the atrioventricular node.", "tags": ["nerve", "parasympathetic"], "parent": "h14-vagus-nerve-cardiac-branches", "node": "hv14"},
{"id": "h14-cardiac-ganglia", "status": "m", "info": "Small clusters of nerve cells in the cardiac plexus and within the heart wall, where parasympathetic fibres relay to their target cells.", "tags": ["nerve", "ganglion"], "node": "hv14"},
{"id": "h14-intrinsic-cardiac-nervous-system", "status": "m", "info": "A network of nerves and ganglia within the heart wall that can coordinate local responses without direct control from the brain.", "tags": ["nerve", "microscopic"], "node": "hv14"},
{"id": "h14-cardiac-afferent-fibres", "status": "m", "info": "Nerve fibres carrying information from the heart to the brain, including pain fibres that travel with the sympathetic nerves.", "tags": ["nerve", "afferent"], "node": "hv14"},
{"id": "h14-cardiac-efferent-fibres", "status": "m", "info": "Nerve fibres carrying signals to the heart from sympathetic and parasympathetic centres, changing heart rate and force.", "tags": ["nerve", "efferent"], "node": "hv14"},
{"id": "h14-baroreceptor-pathways", "status": "m", "info": "Stretch-sensitive endings in the aorta and carotid arteries that signal blood pressure through the vagus and glossopharyngeal nerves to the brainstem.", "tags": ["nerve", "reflex"], "node": "hv14"},
{"id": "h14-chemoreceptor-pathways", "status": "m", "info": "Sensors in the carotid and aortic bodies that detect low oxygen and signal through the glossopharyngeal and vagus nerves to adjust heart and breathing rates.", "tags": ["nerve", "reflex"], "node": "hv14"},
{"id": "h14-cardiac-autonomic-connections", "status": "m", "info": "The heart receives both sympathetic and parasympathetic nerves, and its activity depends on the balance between the two.", "tags": ["nerve", "autonomic"], "node": "hv14"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Cardiac nerves and plexuses',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const bulb=(x,y,z,sx,sy,sz,col,Q,op)=>ad(new T.SphereGeometry(1,14,10),col,x,y,z,{s:[sx,sy,sz],op:op},Q);
 /* context: heart and great vessels */
 const ctxp=part('Heart and great vessels (context)','Faint outline so the nerves can be followed to their target. Educational schematic.',0);
 ad(new T.SphereGeometry(1,22,16),0xd8505a,.10,-.50,.14,{s:[.56,1.00,.46],op:.12,r:[0,0,.18]},ctxp);
 ad(new T.SphereGeometry(1,20,14),0x6a8ac8,-.46,.40,.12,{s:[.42,.40,.38],op:.10},ctxp);
 tube([[-.24,.60,.28],[-.16,.92,.18],[-.06,1.14,.08]],.070,0x8a9ac8,ctxp,.35);
 tube([[.02,1.02,-.06],[-.08,1.26,-.20],[-.22,1.34,-.38]],.065,0x8a9ac8,ctxp,.35);
 /* cervical and thoracic sympathetic cardiac nerves */
 const Pcn=P('Cervical cardiac nerves','h14-cervical-cardiac-nerves',1);
 [[-.60,.86,-.10],[-.54,.96,.06],[-.48,1.04,.20]].forEach((q,i)=>{
  tube([[q[0],1.42,q[2]-.04],[q[0]+.04,1.14,q[2]],[q[0]+.10,.92,q[2]+.02]],.014,0xffe08a,Pcn,.95)});
 const Ptn=P('Thoracic cardiac nerves','h14-thoracic-cardiac-nerves',1);
 [[-.70,.20,-.20],[-.66,.30,-.04],[-.62,.40,.10]].forEach((q,i)=>{
  tube([[q[0],.62,q[2]],[q[0]+.06,.56,q[2]+.04],[q[0]+.10,.50,q[2]+.06]],.012,0xffd070,Ptn,.95)});
 const Psym=P('Sympathetic cardiac nerves','h14-sympathetic-cardiac-nerves',1);
 tube([[-.80,1.10,-.10],[-.56,1.00,-.02],[-.36,.84,.02]],.018,0xfff0a0,Psym,.95);
 /* vagal cardiac branches */
 const Pvg=P('Vagus nerve cardiac branches','h14-vagus-nerve-cardiac-branches',1);
 tube([[.66,1.10,-.14],[.50,.94,-.04],[.32,.80,.04]],.016,0xbfd8ff,Pvg,.95);
 const Prv=P('Right vagal cardiac branches','h14-right-vagal-cardiac-branches',1);
 tube([[-.74,1.00,-.18],[-.60,.86,-.06],[-.46,.74,.02]],.012,0xc8e0ff,Prv,.95);
 const Plv=P('Left vagal cardiac branches','h14-left-vagal-cardiac-branches',1);
 tube([[.74,1.04,-.20],[.58,.90,-.08],[.42,.78,.00]],.012,0xc8e0ff,Plv,.95);
 /* plexuses */
 const Pdp=P('Deep cardiac plexus','h14-deep-cardiac-plexus',1);
 [[-.10,.98,-.02],[.02,1.02,-.08],[-.02,.90,.06],[.10,.94,.00]].forEach((q,i)=>{
  tube([[q[0]-.06,q[1],q[2]],[q[0],q[1]-.04,q[2]+.02],[q[0]+.06,q[1],q[2]]],.010,0xffe8b0,Pdp,.9)});
 const Psp=P('Superficial cardiac plexus','h14-superficial-cardiac-plexus',1);
 [[-.20,.72,.20],[-.10,.68,.26],[.00,.72,.22],[.10,.66,.24]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.05,q[1]-.05,q[2]+.02],[q[0]+.10,q[1],q[2]]],.010,0xfff0c0,Psp,.9)});
 /* ganglia and intrinsic nervous system on the heart */
 const Pgan=P('Cardiac ganglia','h14-cardiac-ganglia',1);
 [[-.28,.28,.30],[-.10,.10,.36],[.18,-.06,.34],[.34,-.30,.28],[-.40,-.10,.32]].forEach((q,i)=>{
  bulb(q[0],q[1],q[2],.030,.026,.024,0xffb040,Pgan,.95)});
 const Pint=P('Intrinsic cardiac nervous system','h14-intrinsic-cardiac-nervous-system',1);
 [[-.28,.24,.32],[-.10,.06,.38],[.18,-.10,.36]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]+.08,q[1]-.10,q[2]-.02],[q[0]+.16,q[1]-.18,q[2]-.04]],.006,0xffd8a0,Pint,.9);
  tube([[q[0],q[1],q[2]],[q[0]-.06,q[1]-.08,q[2]+.04],[q[0]-.12,q[1]-.16,q[2]+.02]],.006,0xffd8a0,Pint,.9)});
 /* afferent and efferent fibres */
 const Paff=P('Cardiac afferent fibres','h14-cardiac-afferent-fibres',1);
 tube([[.30,.06,.30],[.42,.36,.24],[.50,.70,.16]],.008,0x8ae0a0,Paff,.9);
 tube([[-.36,.02,.30],[-.48,.34,.22],[-.56,.68,.14]],.008,0x8ae0a0,Paff,.9);
 const Peff=P('Cardiac efferent fibres','h14-cardiac-efferent-fibres',1);
 tube([[-.06,.86,.10],[-.16,.52,.24],[-.26,.24,.32]],.008,0x8ac0ff,Peff,.9);
 tube([[.10,.82,.06],[.22,.44,.22],[.30,.04,.30]],.008,0x8ac0ff,Peff,.9);
 /* baroreceptor and chemoreceptor routes */
 const Pbar=P('Baroreceptor pathways','h14-baroreceptor-pathways',1);
 tube([[-.96,.98,-.20],[-.86,1.12,-.24],[-.72,1.22,-.28]],.010,0x9ae0c0,Pbar,.9);
 ad(new T.ConeGeometry(.022,.055,10),0x9ae0c0,-.70,1.24,-.28,{op:.95,r:[.8,0,0]},Pbar);
 bulb(-.98,.96,-.20,.045,.035,.035,0x9ae0c0,Pbar,.9);
 const Pche=P('Chemoreceptor pathways','h14-chemoreceptor-pathways',1);
 tube([[.96,.96,-.24],[.88,1.10,-.28],[.76,1.20,-.32]],.010,0xffb0c0,Pche,.9);
 ad(new T.ConeGeometry(.022,.055,10),0xffb0c0,.74,1.22,-.32,{op:.95,r:[.8,0,0]},Pche);
 bulb(.98,.94,-.24,.040,.030,.030,0xffb0c0,Pche,.9);
 /* autonomic connections: the two limbs meeting on the plexus */
 const Pcon=P('Cardiac autonomic connections','h14-cardiac-autonomic-connections',1);
 tube([[-.40,.86,.02],[-.24,.90,-.02],[-.06,.94,-.04]],.010,0xfff0a0,Pcon,.9);
 tube([[.34,.82,.02],[.18,.90,-.02],[.00,.94,-.04]],.010,0xc8e0ff,Pcon,.9);
 lb([['Superficial plexus',[-.34,.60,.30]],['Deep plexus',[.16,1.10,-.10]],['Sympathetic nerves',[-.94,1.10,-.08]],
  ['Cervical cardiac nerves',[-.72,1.46,-.10]],['Thoracic cardiac nerves',[-.80,.56,-.22]],['Vagus cardiac branches',[.84,1.10,-.14]],
  ['Right vagal branches',[-.84,.94,-.20]],['Left vagal branches',[.88,1.02,-.22]],['Cardiac ganglia',[.44,-.36,.28]],
  ['Intrinsic nervous system',[.34,-.24,.36]],['Afferent fibres',[.56,.74,.16]],['Efferent fibres',[-.36,.36,.30]],
  ['Baroreceptor pathway',[-1.06,1.06,-.20]],['Chemoreceptor pathway',[1.06,1.06,-.24]],['Autonomic connections',[.00,1.06,-.04]]]);
 return {t:'Cardiac nerves and plexuses',s:'Front view | yellow = sympathetic, pale blue = vagus, orange dots = ganglia, green = afferents, blue = efferents | arrows = baroreceptor and chemoreceptor routes | schematic, not to scale',
  rd:6.4,rm:8.6,cam:[-1.25,.30],tg:[0,.20,.05]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Cardiac nerves and plexuses (schematic)','hv14',0xffd070,'Sympathetic and vagal cardiac nerves, superficial and deep plexuses, ganglia, afferents and reflex routes');
}
HeartReg.define(ROWS);
})();
