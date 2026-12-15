/* Human Atlas - BODY: remaining muscles and muscle tissue (schematic 3D, educational, not to scale; validation pending).
   bdFin5 head, neck and trunk muscles with origin, belly and insertion. bdFin6 limb muscles.
   bdFin7 muscle tissue: smooth muscle, cardiac muscle and the neuromuscular junction. */
(function(){
if(!window.BodyReg)return;
const D='Muscular system';
window.BodyReg.add([
 ['Frontalis','bdFin5'],['Orbicularis oculi','bdFin5'],['Masseter','bdFin5'],['Temporalis','bdFin5'],['Lateral pterygoid','bdFin5'],
 ['Sternocleidomastoid','bdFin5'],['Trapezius','bdFin5'],['Diaphragm','bdFin5'],['Pectoralis major','bdFin5'],['Serratus anterior','bdFin5'],
 ['Latissimus dorsi','bdFin5'],['Rectus abdominis','bdFin5'],['External oblique','bdFin5'],['Internal oblique','bdFin5'],
 ['Transversus abdominis','bdFin5'],['Erector spinae','bdFin5'],
 ['Rotator cuff','bdFin6'],['Deltoid','bdFin6'],['Biceps brachii','bdFin6'],['Brachialis','bdFin6'],['Triceps brachii','bdFin6'],
 ['Hamstrings','bdFin6'],['Gastrocnemius','bdFin6'],['Soleus','bdFin6'],['Tibialis anterior','bdFin6'],
 ['Smooth muscle','bdFin7'],['Cardiac muscle','bdFin7'],['Neuromuscular junction','bdFin7']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=n=>{try{const r=window.BodyReg.get(n);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':n}catch(e){return n}};
const P=(n,chip)=>part(n,note(n),chip||0);
const MUS=0xc0504a,MUS2=0xd9706a,TEN=0xf0e8d8;
EYX.N.bdFin5=['Head, neck and trunk muscles',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const mus=(pts,col,Q,r)=>{tb(pts,r||.026,col,Q,.95);
  const m=pts[Math.floor(pts.length/2)];
  ad(new T.SphereGeometry(1,14,12),col,m[0],m[1],m[2],{s:[(r||.026)*2.1,(r||.026)*2.8,(r||.026)*1.9],op:.92},Q)};
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,14,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const body=part('Body outline (context)','Faint outline so the muscles can be placed. Educational schematic.',0);
 bl(0,.80,0,.30,.34,.28,0xe8d0c8,body,.10);
 ad(new T.CylinderGeometry(.30,.26,1.20,18,1,true),0xe8d0c8,0,.10,0,{op:.07},body);
 const Pfr=P('Frontalis','Frontalis',1);
 bl(0,.94,.22,.11,.075,.035,MUS,Pfr,.9);
 const Poo=P('Orbicularis oculi','Orbicularis oculi',1);
 ad(new T.TorusGeometry(.055,.014,6,20),MUS2,-.09,.88,.24,{op:.95,r:[.1,0,0]},Poo);
 ad(new T.TorusGeometry(.055,.014,6,20),MUS2,.09,.88,.24,{op:.95,r:[.1,0,0]},Poo);
 const Pma=P('Masseter','Masseter',1);
 bl(-.20,.74,.16,.055,.075,.040,MUS,Pma,.9,[0,.3,0]);
 bl(.20,.74,.16,.055,.075,.040,MUS,Pma,.9,[0,-.3,0]);
 const Pte=P('Temporalis','Temporalis',1);
 bl(-.24,.88,.06,.070,.060,.045,MUS2,Pte,.85,[0,.3,0]);
 bl(.24,.88,.06,.070,.060,.045,MUS2,Pte,.85,[0,-.3,0]);
 const Plp=P('Lateral pterygoid','Lateral pterygoid',1);
 mus([[-.16,.72,.22],[-.10,.70,.28]],MUS,Plp,.018);
 mus([[.16,.72,.22],[.10,.70,.28]],MUS,Plp,.018);
 const Pscm=P('Sternocleidomastoid','Sternocleidomastoid',1);
 mus([[-.20,.66,.10],[-.14,.50,.14],[-.06,.34,.18]],MUS,Pscm,.030);
 mus([[.20,.66,.10],[.14,.50,.14],[.06,.34,.18]],MUS,Pscm,.030);
 const Ptr=P('Trapezius','Trapezius',1);
 mus([[-.28,.60,-.14],[0,.66,-.16],[.28,.60,-.14]],MUS2,Ptr,.040);
 mus([[-.28,.60,-.14],[-.20,.36,-.18]],MUS2,Ptr,.030);
 mus([[.28,.60,-.14],[.20,.36,-.18]],MUS2,Ptr,.030);
 const Ppm=P('Pectoralis major','Pectoralis major',1);
 bl(-.12,.34,.20,.13,.10,.045,MUS,Ppm,.9,[0,.2,0]);
 bl(.12,.34,.20,.13,.10,.045,MUS,Ppm,.9,[0,-.2,0]);
 const Psa=P('Serratus anterior','Serratus anterior',1);
 [[-.20,.26],[.20,.26],[-.20,.16],[.20,.16]].forEach((q,i)=>{
  mus([[q[0],q[1],.18],[q[0]*.7,q[1]-.04,.14]],MUS2,Psa,.016)});
 const Pld=P('Latissimus dorsi','Latissimus dorsi',1);
 mus([[-.24,.34,-.18],[0,.20,-.20],[.24,.34,-.18]],MUS,Pld,.045);
 const Pra=P('Rectus abdominis','Rectus abdominis',1);
 ad(new T.BoxGeometry(.16,.40,.06),MUS2,0,-.04,.18,{op:.85},Pra);
 [-.12,0,.12].forEach((y,i)=>ad(new T.BoxGeometry(.17,.012,.07),0xf0e0d0,0,y-.02,.18,{op:.8},Pra));
 const Peo=P('External oblique','External oblique',1);
 ad(new T.BoxGeometry(.10,.34,.05),MUS,-.12,-.06,.16,{op:.8,r:[0,.2,.2]},Peo);
 ad(new T.BoxGeometry(.10,.34,.05),MUS,.12,-.06,.16,{op:.8,r:[0,-.2,-.2]},Peo);
 const Pio=P('Internal oblique','Internal oblique',1);
 ad(new T.BoxGeometry(.09,.30,.04),MUS2,-.11,-.06,.12,{op:.75,r:[0,.2,-.2]},Pio);
 ad(new T.BoxGeometry(.09,.30,.04),MUS2,.11,-.06,.12,{op:.75,r:[0,-.2,.2]},Pio);
 const Pta=P('Transversus abdominis','Transversus abdominis',1);
 ad(new T.BoxGeometry(.22,.28,.03),0xd8a0a0,0,-.06,.10,{op:.6},Pta);
 const Pes=P('Erector spinae','Erector spinae',1);
 mus([[-.06,-.10,-.18],[-.06,-.40,-.20]],MUS2,Pes,.030);
 mus([[.06,-.10,-.18],[.06,-.40,-.20]],MUS2,Pes,.030);
 const Pdi=P('Diaphragm','Diaphragm',1);
 ad(new T.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI*.5),MUS,.00,.06,.02,{s:[.30,.14,.24],op:.55,r:[Math.PI,0,0]},Pdi);
 lb([['Frontalis',[-.20,1.02,.22]],['Orbicularis oculi',[.24,.92,.24]],['Masseter',[-.30,.74,.16]],
  ['Temporalis',[.32,.92,.06]],['Sternocleidomastoid',[-.28,.44,.16]],['Trapezius',[.00,.72,-.18]],
  ['Pectoralis major',[-.30,.40,.20]],['Serratus anterior',[.32,.20,.18]],['Rectus abdominis',[-.20,-.10,.20]],
  ['External oblique',[.30,-.06,.16]],['Diaphragm',[.00,-.02,.16]]]);
 return {t:'Head, neck and trunk muscles',s:'Front view with the back muscles faintly behind | red and pink = muscle bellies, pale cords = tendons | schematic, not to scale',
  rd:4.6,rm:6.2,cam:[-1.25,.18],tg:[0,.20,0]}}];
EYX.N.bdFin6=['Limb muscles',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const mus=(pts,col,Q,r)=>{tb(pts,r||.026,col,Q,.95);
  const m=pts[Math.floor(pts.length/2)];
  ad(new T.SphereGeometry(1,14,12),col,m[0],m[1],m[2],{s:[(r||.026)*2.1,(r||.026)*2.8,(r||.026)*1.9],op:.92},Q)};
 const bl=(x,y,z,sx,sy,sz,col,Q,o,r)=>ad(new T.SphereGeometry(1,14,12),col,x,y,z,{s:[sx,sy,sz],op:o,r:r},Q);
 const Prc=P('Rotator cuff','Rotator cuff',1);
 [[-.10,.66,.10],[.10,.66,.10],[-.04,.58,.14],[.06,.58,-.12]].forEach((q,i)=>{
  mus([[q[0],q[1],q[2]],[0,.54,.04]],MUS,Prc,.016)});
 const Pde=P('Deltoid','Deltoid',1);
 bl(-.28,.48,.10,.075,.085,.070,MUS2,Pde,.9,[0,0,.3]);
 const Pbb=P('Biceps brachii','Biceps brachii',1);
 mus([[-.30,.40,.10],[-.32,.24,.12],[-.32,.08,.10]],MUS,Pbb,.028);
 const Pbr=P('Brachialis','Brachialis',1);
 mus([[-.26,.26,.08],[-.28,.12,.08]],MUS2,Pbr,.020);
 const Ptr=P('Triceps brachii','Triceps brachii',1);
 mus([[-.32,.40,-.06],[-.34,.22,-.06],[-.34,.06,-.04]],MUS2,Ptr,.026);
 const Pha=P('Hamstrings','Hamstrings',1);
 mus([[-.20,-.16,.04],[-.22,-.36,.02],[-.22,-.54,.02]],MUS,Pha,.030);
 mus([[-.10,-.16,-.04],[-.12,-.36,-.06],[-.12,-.54,-.06]],MUS2,Pha,.026);
 const Pga=P('Gastrocnemius','Gastrocnemius',1);
 bl(-.18,-.66,-.04,.055,.075,.045,MUS,Pga,.9);
 const Pso=P('Soleus','Soleus',1);
 bl(-.18,-.78,-.02,.048,.060,.040,MUS2,Pso,.9);
 const Pta=P('Tibialis anterior','Tibialis anterior',1);
 mus([[-.10,-.62,.06],[-.10,-.76,.06],[-.10,-.90,.05]],MUS2,Pta,.024);
 lb([['Rotator cuff',[-.20,.76,.10]],['Deltoid',[-.40,.52,.10]],['Biceps brachii',[-.44,.30,.12]],
  ['Brachialis',[-.40,.12,.08]],['Triceps brachii',[-.44,.20,-.06]],['Hamstrings',[-.36,-.36,.02]],
  ['Gastrocnemius',[-.32,-.66,-.04]],['Soleus',[-.32,-.80,-.02]],['Tibialis anterior',[.02,-.76,.06]]]);
 return {t:'Limb muscles',s:'Left arm and left leg from the front and back | muscle bellies with their origin and insertion paths | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.18],tg:[-.15,-.20,0]}}];
EYX.N.bdFin7=['Smooth muscle, cardiac muscle and the motor end plate',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const Psm=P('Smooth muscle','Smooth muscle',1);
 [[-.60,.20],[.00,.20],[-.30,.10]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.040,.040,.50,14),0xf0a8b0,q[0],q[1],0,{op:.85,r:[0,0,1.35+i*.1]},Psm);
  ad(new T.SphereGeometry(1,12,10),0xe89098,q[0]-.10,q[1]-.10,0,{s:[.030,.024,.024],op:.9},Psm)});
 const Pcm=P('Cardiac muscle','Cardiac muscle',1);
 [[-.55,-.26],[.10,-.26]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.045,.045,.60,14),0xe8808a,q[0],q[1],0,{op:.9,r:[0,0,1.5]},Pcm);
  ad(new T.TorusGeometry(.048,.008,6,16),0xffd24a,q[0],q[1],0,{op:.95,r:[0,0,1.5]},Pcm)});
 ad(new T.CylinderGeometry(.045,.045,.60,14),0xf0a0a8,.10,-.20,.06,{op:.9,r:[0,0,1.5]},Pcm);
 const Pnm=P('Neuromuscular junction','Neuromuscular junction',1);
 tb([[.30,.30,0],[.42,.14,.02],[.52,-.02,.02]],.012,0xffe08a,Pnm,.95);
 [[.46,.06],[.52,-.02],[.58,-.10]].forEach((q,i)=>{
  ad(new T.SphereGeometry(1,12,10),0xffd24a,q[0],q[1],.02,{s:[.026,.020,.020],op:.95},Pnm);
  tb([[q[0],q[1],.02],[q[0]+.03,q[1]-.06,.02]],.006,0xffd24a,Pnm,.9)});
 ad(new T.CylinderGeometry(.055,.055,.40,14),0xe8808a,.52,-.30,.02,{op:.6,r:[0,0,1.4]},Pnm);
 lb([['Smooth muscle',[-.62,.40,0]],['Cardiac muscle',[-.20,-.40,0]],['Motor neuron',[.24,.38,0]],
  ['Motor end plates',[.66,-.12,.02]]]);
 return {t:'Smooth muscle, cardiac muscle and the motor end plate',s:'Enlarged about 600x | pink = smooth muscle cells, red = cardiac muscle with intercalated discs, yellow = motor nerve and end plates | schematic, not to scale',
  rd:2.8,rm:4.2,cam:[-1.25,.16],tg:[0,0,0]}}];
})();
