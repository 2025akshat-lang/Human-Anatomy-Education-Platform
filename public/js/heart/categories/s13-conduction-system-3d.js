/* Human Atlas - HEART SCENE 13: Cardiac conduction system (schematic 3D, educational, not to scale; validation pending).
   Nodes and bundle drawn as yellow conducting tissue on a faint heart outline: transitional cells at the AV node,
   right and left bundle branches, anterior and posterior fascicles, Purkinje fibres and the subendocardial network,
   internodal pathways, Bachmann bundle, conduction diagrams, plus an enlarged nodal-cellular inset.
   Registers EYX.N.hv13 + a Library card; marks the category-13 rows as status 'm' with node hv13. */
(function(){
if(!window.HeartReg)return;
const NODE="hv13";
const ROWS=[
{"id": "h13-av-nodal-transitional-cells", "status": "m", "info": "Cells between the atrial myocardium and the compact AV node; they slow and filter impulses entering the node.", "tags": ["conduction", "microscopic"], "parent": "h13-av-node", "node": "hv13"},
{"id": "h13-right-bundle-branch", "status": "m", "info": "Continuation of the bundle of His down the right side of the interventricular septum; it reaches the right ventricle partly through the moderator band.", "tags": ["conduction", "bundle-branch"], "parent": "h13-bundle-of-his", "node": "hv13"},
{"id": "h13-left-bundle-branch", "status": "m", "info": "Arises from the bundle of His, passes through the membranous septum onto the left side of the septum, and fans out into fascicles.", "tags": ["conduction", "bundle-branch"], "parent": "h13-bundle-of-his", "node": "hv13"},
{"id": "h13-left-anterior-fascicle", "status": "m", "info": "Fascicle of the left bundle branch running toward the anterolateral wall and the anterior papillary muscle of the left ventricle.", "tags": ["conduction", "fascicle"], "parent": "h13-left-bundle-branch", "node": "hv13"},
{"id": "h13-left-posterior-fascicle", "status": "m", "info": "Fascicle of the left bundle branch running toward the posterior papillary muscle and inferior wall; broader and shorter than the anterior fascicle.", "tags": ["conduction", "fascicle"], "parent": "h13-left-bundle-branch", "node": "hv13"},
{"id": "h13-purkinje-fibres", "status": "m", "info": "Large, pale-staining conducting cells forming a network under the endocardium that spreads the impulse quickly through the ventricular muscle.", "tags": ["conduction", "ventricle"], "parent": "h13-subendocardial-conducting-network", "node": "hv13"},
{"id": "h13-subendocardial-conducting-network", "status": "m", "info": "Network of Purkinje fibres in the subendocardial layer of the ventricular walls, linking the bundle branches to the working cardiomyocytes.", "tags": ["conduction", "microscopic"], "node": "hv13"},
{"id": "h13-internodal-conduction-pathways", "status": "m", "info": "Proposed preferential atrial routes (anterior, middle, posterior) from the SA node to the AV node; whether they are discrete tracts is still debated.", "tags": ["conduction", "atrium"], "node": "hv13"},
{"id": "h13-bachmann-bundle", "status": "m", "info": "Band of atrial muscle crossing the roof of the atria that carries the impulse from the right atrium to the left atrium.", "tags": ["conduction", "atrium"], "node": "hv13"},
{"id": "h13-interatrial-conduction", "status": "m", "info": "Spread of the impulse from the right to the left atrium, mainly through Bachmann bundle with other minor routes.", "tags": ["conduction", "function"], "node": "hv13"},
{"id": "h13-atrioventricular-conduction", "status": "m", "info": "Passage of the impulse from atria to ventricles through the AV node and bundle of His, the normal electrical link across the fibrous skeleton.", "tags": ["conduction", "function"], "node": "hv13"},
{"id": "h13-ventricular-conduction", "status": "m", "info": "Rapid spread through the bundle branches and Purkinje network so the ventricles contract in a coordinated way from apex toward base.", "tags": ["conduction", "function"], "node": "hv13"},
{"id": "h13-conduction-system-anatomical-relationships", "status": "m", "info": "The SA node lies at the junction of the SVC and right atrium, the AV node in Koch triangle, and the bundle of His passes through the membranous septum near the aortic valve.", "tags": ["conduction", "relations"], "node": "hv13"},
{"id": "h13-nodal-cellular-architecture", "status": "m", "info": "Nodal cells are small and pale with few myofibrils, set in a connective tissue network, and have fewer gap junctions than working cardiomyocytes.", "tags": ["conduction", "microscopic"], "node": "hv13"},
{"id": "h13-conducting-cardiomyocytes", "status": "m", "info": "Specialised muscle cells that carry impulses rather than doing most of the pumping work; Purkinje cells are the largest of them.", "tags": ["conduction", "cell"], "node": "hv13"},
{"id": "h13-electrical-activation-pathways", "status": "m", "info": "Order of activation: SA node, atria, AV node, bundle of His, bundle branches, Purkinje fibres, then ventricular myocardium.", "tags": ["conduction", "function"], "node": "hv13"}
];
if(window.AtlasDetail&&window.AtlasDetail.EYX){
const {T,EYX,part}=window.AtlasDetail;
const info=id=>{try{const s=window.HeartReg.get(id);return s&&s.info?s.info:''}catch(e){return ''}};
EYX.N[NODE]=['Conduction system: nodes, bundles and Purkinje fibres',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const P=(n,id,chip)=>{const q=part(n,info(id)||n,chip||0);q._id=id;return q};
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const bulb=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const arrow=(pts,col,Q,r)=>tube(pts,r||.012,col,Q,.9);
 /* faint outline + the parts already shown in the cutaway as context */
 const ctxp=part('Heart outline (context)','Chambers drawn faintly so the conducting path can be followed. Educational schematic.',0);
 ad(new T.SphereGeometry(1,20,14),0xd8606a,-.22,-.55,.32,{s:[.44,.74,.42],op:.09,r:[0,0,.12]},ctxp);
 ad(new T.SphereGeometry(1,20,14),0xd8606a,.34,-.60,.04,{s:[.42,.80,.40],op:.09,r:[0,0,.16]},ctxp);
 ad(new T.SphereGeometry(1,20,14),0x6a8ac8,-.50,.36,.14,{s:[.44,.46,.40],op:.08},ctxp);
 ad(new T.SphereGeometry(1,20,14),0x6a8ac8,.34,.48,-.26,{s:[.40,.36,.36],op:.08},ctxp);
 const Psa=part('SA node (context)','Pacemaker in the right atrial wall, shown in the Heart cutaway; the internodal pathways and Bachmann bundle start here.',0);
 bulb(-.52,.58,.14,.055,.05,.045,0xffe066,Psa,.95);
 const Pav=part('AV node (context)','At the centre of Koch triangle; it delays the impulse before the bundle of His.',0);
 bulb(-.30,.02,-.02,.045,.045,.04,0xffd24a,Pav,.95);
 const Phis=part('Bundle of His (context)','Runs in the membranous septum and divides into the two bundle branches.',0);
 tube([[-.28,-.02,.00],[-.20,-.14,.02],[-.12,-.24,.04]],.020,0xffd24a,Phis,.95);
 /* transitional cells around the AV node */
 const Ptr=P('AV nodal transitional cells','h13-av-nodal-transitional-cells',1);
 [[-.36,.06,-.06],[-.32,.08,-.10],[-.26,.06,-.06],[-.34,-.02,-.10]].forEach((q,i)=>{
  bulb(q[0],q[1],q[2],.022,.020,.018,0xfff0a0,Ptr,.9)});
 /* bundle branches down the septum */
 const Prb=P('Right bundle branch','h13-right-bundle-branch',1);
 tube([[-.12,-.24,.04],[-.06,-.52,.10],[-.02,-.86,.14],[-.02,-1.16,.16]],.016,0xffe066,Prb,.95);
 const Plb=P('Left bundle branch','h13-left-bundle-branch',1);
 tube([[-.12,-.24,.04],[.02,-.44,.06],[.12,-.66,.08],[.18,-.86,.10]],.018,0xffd24a,Plb,.95);
 const Plaf=P('Left anterior fascicle','h13-left-anterior-fascicle',1);
 tube([[.12,-.66,.08],[.24,-.74,.18],[.34,-.84,.26]],.012,0xffe066,Plaf,.95);
 const Plpf=P('Left posterior fascicle','h13-left-posterior-fascicle',1);
 tube([[.12,-.66,.08],[.22,-.80,-.04],[.32,-.96,-.10]],.012,0xffc83a,Plpf,.95);
 /* Purkinje fibres and the subendocardial network */
 const Ppk=P('Purkinje fibres','h13-purkinje-fibres',1);
 [[.34,-.84,.26],[.32,-.96,-.10],[-.02,-1.16,.16]].forEach((q,i)=>{
  for(let k=0;k<3;k++){
   tube([[q[0],q[1],q[2]],[q[0]+.06-k*.05,q[1]-.06,q[2]+.06-k*.05],[q[0]+.04-k*.06,q[1]-.12,q[2]+.02-k*.04]],.006,0xfff2a8,Ppk,.9)}});
 const Psub=P('Subendocardial conducting network','h13-subendocardial-conducting-network',1);
 [[.30,-1.00,.12],[.16,-1.16,.06],[-.10,-1.10,.10]].forEach((q,i)=>{
  tube([[q[0],q[1],q[2]],[q[0]-.08,q[1]-.04,q[2]+.06],[q[0]-.16,q[1]-.02,q[2]+.02]],.005,0xfff8c8,Psub,.85)});
 /* internodal pathways and the interatrial route */
 const Pin=P('Internodal conduction pathways','h13-internodal-conduction-pathways',1);
 tube([[-.50,.52,.12],[-.44,.36,.10],[-.38,.18,.06],[-.32,.04,.00]],.010,0xffe066,Pin,.9);
 tube([[-.50,.50,.16],[-.40,.34,.20],[-.32,.10,.14],[-.30,.02,.02]],.008,0xffc83a,Pin,.9);
 const Pbach=P('Bachmann bundle','h13-bachmann-bundle',1);
 tube([[-.48,.56,.10],[-.20,.68,.02],[.10,.66,-.10],[.34,.58,-.22]],.014,0xffe066,Pbach,.95);
 const Pia=P('Interatrial conduction','h13-interatrial-conduction',1);
 arrow([[-.36,.58,.06],[.00,.68,-.04],[.30,.62,-.18]],0xfff0a0,Pia,.010);
 /* conduction diagrams: AV delay and ventricular spread */
 const Pavc=P('Atrioventricular conduction','h13-atrioventricular-conduction',1);
 tb([[-.30,.02,-.02],[-.24,-.10,.00],[-.16,-.20,.02]],.014,0x9ae0c0,Pavc,.9);
 ad(new T.ConeGeometry(.024,.06,10),0x9ae0c0,-.16,-.22,.02,{op:.95,r:[.9,0,0]},Pavc);
 tb([[-.40,.02,-.02],[-.36,-.06,-.04]],.010,0x9ae0c0,Pavc,.8);
 const Pvc=P('Ventricular conduction','h13-ventricular-conduction',1);
 arrow([[-.10,-.30,.06],[-.06,-.70,.12],[-.04,-1.06,.14]],0x9ae0c0,Pvc,.010);
 arrow([[-.10,-.30,.06],[.08,-.56,.08],[.18,-.80,.10]],0x9ae0c0,Pvc,.010);
 /* anatomical relationships: labels tied to the aortic root, tricuspid annulus and membranous septum */
 const Prel=P('Conduction system anatomical relationships','h13-conduction-system-anatomical-relationships',1);
 tube([[-.30,.02,-.02],[-.20,.18,.00],[-.08,.34,.02]],.008,0x8ad0ff,Prel,.9);
 ad(new T.ConeGeometry(.020,.05,10),0x8ad0ff,-.08,.36,.02,{op:.95,r:[.6,0,0]},Prel);
 tube([[-.30,.02,-.02],[-.44,-.06,-.04],[-.52,-.10,-.06]],.008,0xffe08a,Prel,.9);
 ad(new T.ConeGeometry(.020,.05,10),0xffe08a,-.54,-.11,-.06,{op:.95,r:[0,0,1.57]},Prel);
 tube([[-.20,-.14,.02],[-.16,-.20,.14],[-.12,-.26,.24]],.008,0x9ae0a0,Prel,.9);
 /* enlarged nodal inset: nodal cells, transitional cells and conducting cardiomyocytes */
 const frame=part('Micro inset (about 1000x)','The box on the right is enlarged about 1000 times: nodal cells about 5 micrometres across beside a conducting cardiomyocyte about 15 micrometres wide.',0);
 ad(new T.BoxGeometry(1.30,.80,.03),0x0e1420,1.62,.36,.62,{op:.35},frame);
 const Pnca=P('Nodal cellular architecture','h13-nodal-cellular-architecture',1);
 [[1.16,.52,.60],[1.26,.46,.60],[1.36,.54,.60],[1.24,.36,.60],[1.34,.30,.60]].forEach((q,i)=>{
  bulb(q[0],q[1],q[2],.026,.022,.018,0xfff0a0,Pnca,.9,[0,0,i*.5])});
 const Pcc=P('Conducting cardiomyocytes','h13-conducting-cardiomyocytes',1);
 [[1.56,.50,.60],[1.72,.42,.60],[1.88,.50,.60]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.026,.026,.16,12,1),0xffe066,q[0],q[1],q[2],{op:.95,r:[0,0,1.2]},Pcc)});
 const Pea=P('Electrical activation pathways','h13-electrical-activation-pathways',1);
 arrow([[-.52,.58,.16],[-.44,.40,.20],[-.36,.16,.16]],0xff9a6a,Pea,.010);
 arrow([[-.30,.06,-.04],[-.18,-.16,.02],[-.10,-.40,.06]],0xff9a6a,Pea,.010);
 arrow([[-.02,-.90,.14],[.10,-1.00,.16],[.22,-1.06,.14]],0xff9a6a,Pea,.010);
 lb([['SA node (context)',[-.62,.72,.14]],['AV node (context)',[-.44,-.08,-.02]],['Bundle of His',[-.20,-.30,.04]],
  ['Transitional cells',[-.44,.16,-.12]],['Right bundle branch',[.06,-.60,.16]],['Left bundle branch',[.24,-.56,.10]],
  ['Anterior fascicle',[.44,-.76,.28]],['Posterior fascicle',[.42,-1.02,-.10]],['Purkinje fibres',[.44,-1.00,.26]],
  ['Subendocardial network',[-.26,-1.20,.12]],['Internodal pathways',[-.60,.34,.18]],['Bachmann bundle',[-.14,.80,.02]],
  ['Interatrial conduction',[.20,.78,-.18]],['AV conduction',[-.06,-.30,.02]],['Ventricular conduction',[.10,-1.12,.14]],
  ['Relationships',[.04,.44,.02]],['Nodal inset 1000x',[1.62,.84,.62]],['Conducting cardiomyocytes',[1.90,.66,.60]]]);
 return {t:'Conduction system: nodes, bundles and Purkinje fibres',s:'Anterior view on a faint heart outline | yellow = conducting tissue, green = conduction diagrams, orange = activation arrows | nodal inset on the right is enlarged about 1000x | schematic, not to scale',
  rd:6.2,rm:8.4,cam:[-1.2,.30],tg:[.1,-.30,.1]}}];
if(window.AtlasDetail){window.AtlasDetail.__rows=window.AtlasDetail.__rows||{};window.AtlasDetail.__rows[NODE]=ROWS.map(r=>r.id)}
if(EYX.libAdd)EYX.libAdd('Conduction system: nodes, bundles and Purkinje fibres (schematic)','hv13',0xffd24a,'AV node with transitional cells, bundle branches, fascicles, Purkinje network, internodal and Bachmann routes');
}
HeartReg.define(ROWS);
})();
