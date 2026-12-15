/* Human Atlas - BODY: head, neck, teeth and oral cavity (schematic 3D, educational, not to scale; validation pending).
   bdHn1 skull: scalp layers, calvaria, cranial base, lambdoid suture, pterion, the named foramina and canals,
   pterygopalatine and infratemporal fossae, inferior nasal concha.
   bdHn2 oral cavity and neck: vestibule, palate, floor of mouth, salivary glands and ducts, the tooth classes with
   dentin, pulp, root canal, gingiva and follicle, external carotid branches, pharynx, larynx, carotid sheath,
   sympathetic trunk and deep cervical nodes. */
(function(){
if(!window.BodyReg)return;
const D='Head, neck, teeth & oral cavity';
window.BodyReg.add([
 ['Scalp layers','bdHn1'],['Calvaria','bdHn1'],['Cranial base','bdHn1'],['Lambdoid suture','bdHn1'],['Pterion','bdHn1'],
 ['Optic canal','bdHn1'],['Foramen rotundum','bdHn1'],['Foramen ovale','bdHn1'],['Foramen spinosum','bdHn1'],
 ['Internal acoustic meatus','bdHn1'],['Jugular foramen','bdHn1'],['Hypoglossal canal','bdHn1'],['Carotid canal','bdHn1'],
 ['Stylomastoid foramen','bdHn1'],['Mandibular foramen','bdHn1'],['Pterygopalatine fossa','bdHn1'],['Infratemporal fossa','bdHn1'],
 ['Inferior nasal concha','bdHn1'],
 ['Oral vestibule','bdHn2'],['Hard palate','bdHn2'],['Soft palate','bdHn2'],['Floor of mouth','bdHn2'],
 ['Major salivary glands','bdHn2'],['Parotid duct','bdHn2'],['Submandibular duct','bdHn2'],['Permanent incisors','bdHn2'],
 ['Permanent canines','bdHn2'],['Premolars','bdHn2'],['Molars','bdHn2'],['Deciduous dentition','bdHn2'],['Dentin','bdHn2'],
 ['Dental pulp','bdHn2'],['Root canal system','bdHn2'],['Gingiva','bdHn2'],['Dental follicle','bdHn2'],
 ['External carotid branches','bdHn2'],['Pharynx','bdHn2'],['Larynx','bdHn2'],['Carotid sheath','bdHn2'],
 ['Cervical sympathetic trunk','bdHn2'],['Deep cervical lymph nodes','bdHn2']
].map(r=>({name:r[0],domain:D,node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
const BONE=0xe9e2cf,BONE2=0xd8cfb8;
EYX.N.bdHn1=['Skull: calvaria, base and foramina',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const ring=(R,t,col,x,y,z,Q,op,rot)=>ad(new T.TorusGeometry(R,t,8,24),col,x,y,z,{op:op||.95,r:rot},Q);
 const Psc=P('Scalp layers','Scalp layers',1);
 ad(new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.5),0xe8c0b0,0,.10,0,{s:[.62,.52,.66],op:.22},Psc);
 ad(new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.5),0xf6d8c8,0,.08,0,{s:[.58,.48,.62],op:.30},Psc);
 const Pcal=P('Calvaria','Calvaria',1);
 ad(new T.SphereGeometry(1,26,16,0,Math.PI*2,0,Math.PI*.5),BONE,0,.04,0,{s:[.54,.46,.58],op:.55},Pcal);
 const Pbase=P('Cranial base','Cranial base',1);
 ad(new T.CylinderGeometry(.56,.50,.12,26),BONE2,0,-.04,0,{op:.85},Pbase);
 ad(new T.BoxGeometry(.44,.04,.30),0xd0c8b0,0,-.02,.02,{op:.6},Pbase);
 const Plam=P('Lambdoid suture','Lambdoid suture',1);
 tube([[-.40,.10,-.42],[-.16,.18,-.54],[.10,.18,-.54],[.34,.12,-.44]],.012,0xffffff,Plam,.95);
 const Ppte=P('Pterion','Pterion',1);
 ad(new T.SphereGeometry(1,10,8),0xffd24a,.30,.20,.20,{s:[.035,.030,.030],op:.95},Ppte);
 /* foramina as small rings on the cranial base */
 const FOR=[['Optic canal',.10,.06,-.30,.045],['Foramen rotundum',.16,.05,-.20,.030],['Foramen ovale',.20,.05,-.12,.032],
  ['Foramen spinosum',.24,.05,-.08,.022],['Internal acoustic meatus',.30,.04,-.02,.038],['Jugular foramen',.32,.03,.10,.040],
  ['Hypoglossal canal',.26,.03,.14,.026],['Carotid canal',.22,.03,.06,.030],['Stylomastoid foramen',.34,.02,.04,.020]];
 FOR.forEach((f,i)=>{
  const Q=P(f[0],f[0],i<5?1:0);
  ring(f[4],.008,0xffe08a,f[1],f[2],f[3],Q,[-Math.PI/2,0,0]);
  ad(new T.CylinderGeometry(f[4],f[4],.06,14,1,true),0xc8b898,f[1],f[2]-.02,f[3],{op:.6},Q)});
 const Ppf=P('Pterygopalatine fossa','Pterygopalatine fossa',1);
 ad(new T.BoxGeometry(.10,.10,.08),0xd8c8a8,.20,-.02,-.16,{op:.6},Ppf);
 const Pif=P('Infratemporal fossa','Infratemporal fossa',1);
 ad(new T.BoxGeometry(.14,.12,.12),0xd0c0a0,.30,-.06,-.06,{op:.5},Pif);
 const Pcon=P('Inferior nasal concha','Inferior nasal concha',1);
 ad(new T.SphereGeometry(1,14,10),BONE,.06,-.10,.30,{s:[.06,.030,.045],op:.9,r:[0,.2,.1]},Pcon);
 const Pman=P('Mandibular foramen','Mandibular foramen',1);
 ring(.022,.006,0xffe08a,.34,-.16,.16,Pman,[0,Math.PI/2,0]);
 tube([[.34,-.16,.16],[.30,-.20,.20],[.26,-.22,.24]],.014,BONE2,Pman,.9);
 lb([['Scalp layers',[-.70,.30,-.10]],['Calvaria',[.10,.56,.0]],['Cranial base',[-.30,-.10,.30]],
  ['Lambdoid suture',[-.20,.24,-.56]],['Pterion',[.40,.28,.20]],['Optic canal',[.10,.16,-.32]]]);
 return {t:'Skull: calvaria, base and foramina',s:'Left lateral view of the cranial base | cream = bone, gold rings = the named foramina and canals, yellow dot = pterion | schematic, not to scale',
  rd:4.4,rm:6.0,cam:[-1.25,.30],tg:[.10,.05,0]}}];
EYX.N.bdHn2=['Oral cavity, teeth and neck',c=>{
 const {sp,tb,dc,lb,ad}=c;
 const tube=(pts,r,col,Q,op)=>tb(pts,r,col,Q,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,Q,op,rot)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:op,r:rot},Q);
 const Pal=P('Hard palate','Hard palate',1);
 ad(new T.BoxGeometry(.44,.05,.28),0xe8dcc0,0,.34,.02,{op:.85},Pal);
 const Pso=P('Soft palate','Soft palate',1);
 blob(0,.32,-.16,.14,.045,.12,0xf0b0b8,Pso,.9,[.4,0,0]);
 const Pve=P('Oral vestibule','Oral vestibule',1);
 ad(new T.TorusGeometry(.20,.030,8,26,Math.PI),0xf6c8d0,0,.26,.12,{op:.6,r:[Math.PI/2,0,0]},Pve);
 const Pfl=P('Floor of mouth','Floor of mouth',1);
 ad(new T.BoxGeometry(.34,.03,.24),0xf0c8c0,0,.10,.04,{op:.7},Pfl);
 /* teeth: incisors, canines, premolars, molars in the upper arch */
 const TOOTH=[['Permanent incisors',-.16,.24,.20,.030,.075,'bd',1],['Permanent incisors',-.09,.24,.22,.028,.070,'bd',0],
  ['Permanent canines',-.02,.24,.23,.026,.080,'bd',1],['Premolars',.06,.24,.22,.028,.065,'bd',0],['Premolars',.13,.24,.20,.028,.065,'bd',0],
  ['Molars',.20,.23,.17,.034,.060,'bd',1],['Molars',.25,.22,.13,.034,.055,'bd',0]];
 const toothParts={};
 TOOTH.forEach(t=>{
  const key=t[0];
  if(!toothParts[key])toothParts[key]=P(key,key,1);
  const Q=toothParts[key];
  ad(new T.CylinderGeometry(t[4],t[4]*.7,t[5],12),0xfff8e8,t[1],t[2],t[3],{op:.95},Q);
  ad(new T.CylinderGeometry(t[4]*.55,t[4]*.45,t[5]*.8,10),0xffe8c0,t[1],t[2],t[3],{op:.9},Q);
 });
 const Pdec=P('Deciduous dentition','Deciduous dentition',1);
 [[-.12,.20,.24],[.02,.20,.25],[.14,.19,.20]].forEach((q,i)=>{
  ad(new T.CylinderGeometry(.020,.016,.045,10),0xfff0d8,q[0],q[1],q[2],{op:.9},Pdec)});
 const Pden=P('Dentin','Dentin',1);
 ad(new T.CylinderGeometry(.032,.024,.070,12),0xffe8c0,-.16,.24,.20,{op:.6},Pden);
 const Ppl=P('Dental pulp','Dental pulp',1);
 ad(new T.CylinderGeometry(.012,.010,.055,10),0xf08090,-.16,.24,.20,{op:.95},Ppl);
 const Proc=P('Root canal system','Root canal system',1);
 tube([[-.16,.19,.20],[-.16,.14,.20],[-.16,.10,.21]],.006,0xf0a0b0,Proc,.95);
 const Pgin=P('Gingiva','Gingiva',1);
 ad(new T.TorusGeometry(.20,.018,6,24,Math.PI),0xf0a0a8,0,.26,.10,{op:.85,r:[Math.PI/2,0,0]},Pgin);
 const Pfol=P('Dental follicle','Dental follicle',1);
 ad(new T.SphereGeometry(1,12,10),0xd8e8f0,.25,.22,.13,{s:[.040,.030,.030],op:.6},Pfol);
 /* salivary glands and ducts */
 const Pgl=P('Major salivary glands','Major salivary glands',1);
 blob(-.30,.16,.02,.10,.07,.06,0xe8b080,Pgl,.9,[0,.3,0]);
 blob(.02,.02,.16,.07,.045,.05,0xe8a070,Pgl,.9);
 blob(-.04,-.02,.20,.055,.035,.04,0xe09868,Pgl,.9);
 const Ppd=P('Parotid duct','Parotid duct',1);
 tube([[-.28,.18,.10],[-.16,.24,.16],[-.04,.26,.20]],.014,0xffe0b0,Ppd,.95);
 const Psd=P('Submandibular duct','Submandibular duct',1);
 tube([[.02,.04,.16],[-.02,.12,.14],[-.06,.20,.12]],.012,0xffd8a0,Psd,.95);
 /* neck: pharynx, larynx, vessels, sheath, trunk, nodes */
 const Pph=P('Pharynx','Pharynx',1);
 ad(new T.CylinderGeometry(.14,.11,.44,18,1,true),0xf0b0b8,0,-.10,-.10,{op:.35},Pph);
 const Pla=P('Larynx','Larynx',1);
 ad(new T.CylinderGeometry(.085,.070,.22,16,1,true),0xc8d8e8,0,-.22,.10,{op:.5},Pla);
 ad(new T.TorusGeometry(.070,.012,6,18),0xd8e0f0,0,-.16,.10,{op:.9,r:[Math.PI/2,0,0]},Pla);
 const Pec=P('External carotid branches','External carotid branches',1);
 tube([[.30,-.10,-.02],[.34,.04,.02],[.36,.18,.06]],.020,0xe85058,Pec,.95);
 tube([[.34,.06,.02],[.44,.10,.10]],.012,0xe85058,Pec,.95);
 tube([[.36,.16,.06],[.44,.20,.02]],.012,0xe85058,Pec,.95);
 const Psh=P('Carotid sheath','Carotid sheath',1);
 ad(new T.CylinderGeometry(.075,.070,.44,16,1,true),0xf0e0c0,.30,-.10,-.02,{op:.22},Psh);
 const Pst=P('Cervical sympathetic trunk','Cervical sympathetic trunk',1);
 tube([[.20,-.30,-.06],[.20,-.10,-.06],[.20,.10,-.06]],.012,0xffe08a,Pst,.95);
 const Pnd=P('Deep cervical lymph nodes','Deep cervical lymph nodes',1);
 [[.24,-.16,.06],[.26,-.26,.06],[.22,-.34,.08]].forEach((q,i)=>{
  blob(q[0],q[1],q[2],.030,.022,.020,0xd8b860,Pnd,.95)});
 lb([['Hard palate',[-.30,.42,.02]],['Soft palate',[-.30,.30,-.20]],['Oral vestibule',[.30,.34,.12]],
  ['Floor of mouth',[-.30,.04,.06]],['Teeth',[.20,.32,.16]],['Dentin / pulp',[-.30,.30,.20]]]);
 return {t:'Oral cavity, teeth and neck',s:'Left lateral view | teeth = cream with dentin and pulp, glands = tan, ducts = pale tubes, vessels = red, nodes = gold | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.22],tg:[0,.05,.05]}}];
})();
