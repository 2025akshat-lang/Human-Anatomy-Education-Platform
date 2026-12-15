/* Human Atlas - BODY: embryology stages (schematic 3D, educational, not to scale; validation pending).
   bdEmb1 four stages with buttons: (1) gametes, fertilisation and cleavage, (2) blastocyst, implantation and the
   bilaminar / trilaminar disc, (3) gastrulation, neurulation, neural crest, somites and pharyngeal arches,
   (4) fetal membranes, umbilical vessels, aortic arches, gut tube, gonads, limb buds, face and palate, vertebrae.
   Only the current stage is visible, and the on-screen text names exactly what that stage shows. */
(function(){
if(!window.BodyReg)return;
window.BodyReg.add([
 ['Gamete formation','bdEmb1'],['Oocyte','bdEmb1'],['Spermatozoon','bdEmb1'],['Fertilisation','bdEmb1'],['Cleavage','bdEmb1'],
 ['Morula','bdEmb1'],['Blastocyst','bdEmb1'],['Implantation','bdEmb1'],['Bilaminar disc','bdEmb1'],['Trilaminar disc','bdEmb1'],
 ['Gastrulation','bdEmb1'],['Neurulation','bdEmb1'],['Neural crest','bdEmb1'],['Somites','bdEmb1'],['Pharyngeal arches','bdEmb1'],
 ['Fetal membranes','bdEmb1'],['Umbilical vessels','bdEmb1'],['Aortic arches','bdEmb1'],['Gut tube development','bdEmb1'],
 ['Gonadal development','bdEmb1'],['Limb bud development','bdEmb1'],['Face and palate development','bdEmb1'],['Vertebral development','bdEmb1']
].map(r=>({name:r[0],domain:'Embryology, histology & cellular anatomy',node:r[1],status:'m'})));
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return;
const {T,EYX,part}=window.AtlasDetail;
const note=id=>{try{const r=window.BodyReg.get(id);return r?r.name+' ('+r.domain+'). Educational schematic; validation pending.':id}catch(e){return id}};
const P=(n,id,chip)=>part(n,note(id),chip||0);
EYX.N.bdEmb1=['Embryology: four stages',c=>{
 const {sp,tb,dc,lb,ad,txt}=c;
 const ST=[[],[],[],[]];let stage=0;
 const Q=(n,id,chip,st)=>{const q=P(n,id,chip);if(st!==undefined)ST[st].push(q);return q};
 const tube=(pts,r,col,qq,op)=>tb(pts,r,col,qq,op||.95);
 const blob=(x,y,z,sx,sy,sz,col,qq,op)=>ad(new T.SphereGeometry(1,16,12),col,x,y,z,{s:[sx,sy,sz],op:op},qq);
 /* stage 1 */
 const s1a=Q('Oocyte','Oocyte',1,0);
 blob(-.30,.20,.0,.11,.11,.11,0xf0c0b8,s1a,.85);
 const s1b=Q('Spermatozoon','Spermatozoon',1,0);
 tube([[-.90,.10,.0],[-.60,.16,.0],[-.44,.19,.0]],.016,0x9ac0e8,s1b,.9);
 blob(-.90,.10,.0,.035,.028,.028,0x7aa8d8,s1b,.95);
 const s1c=Q('Fertilisation','Fertilisation',1,0);
 ad(new T.TorusGeometry(.125,.010,6,22),0xffd24a,-.30,.20,.0,{op:.9,r:[Math.PI/2,0,0]},s1c);
 const s1d=Q('Cleavage','Cleavage',1,0);
 [[.00,.24],[.10,.16],[.10,.30]].forEach((q,i)=>blob(q[0],q[1],0,.055,.055,.055,0xf0c0b8,s1d,.85));
 const s1e=Q('Morula','Morula',1,0);
 for(let i=0;i<6;i++)blob(.36+(i%3)*.075,.18+Math.floor(i/3)*.075,0,.040,.040,.040,0xf0c8c0,s1e,.85);
 const s1f=Q('Gamete formation','Gamete formation',0,0);
 tube([[-.90,-.16,.0],[-.60,-.10,.0],[-.44,-.06,.0]],.010,0xffe08a,s1f,.9);
 /* stage 2 */
 const s2a=Q('Blastocyst','Blastocyst',1,1);
 ad(new T.SphereGeometry(1,20,14),0xbfe0f0,.10,.24,.0,{s:[.16,.16,.16],op:.30},s2a);
 blob(.10,.36,.0,.055,.030,.030,0xf0c8c0,s2a,.9);
 const s2b=Q('Implantation','Implantation',1,1);
 ad(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI*.5),0xf0b0b8,.10,.44,.0,{s:[.30,.20,.20],op:.35,r:[Math.PI,0,0]},s2b);
 const s2c=Q('Bilaminar disc','Bilaminar disc',1,1);
 ad(new T.BoxGeometry(.26,.014,.20),0xf6e0a0,.10,.20,.0,{op:.85},s2c);
 ad(new T.BoxGeometry(.26,.014,.20),0xf0c8a0,.10,.17,.0,{op:.85},s2c);
 const s2d=Q('Trilaminar disc','Trilaminar disc',1,1);
 ad(new T.BoxGeometry(.26,.012,.20),0x9ae0c0,.10,.06,.0,{op:.85},s2d);
 ad(new T.BoxGeometry(.26,.012,.20),0xf6e0a0,.10,.03,.0,{op:.85},s2d);
 ad(new T.BoxGeometry(.26,.012,.20),0xe8a0a0,.10,.00,.0,{op:.85},s2d);
 const s2e=Q('Fetal membranes','Fetal membranes',0,1);
 ad(new T.TorusGeometry(.24,.014,6,26),0x9ac0e8,.10,.24,.0,{op:.6,r:[Math.PI/2,0,0]},s2e);
 /* stage 3 */
 const s3a=Q('Gastrulation','Gastrulation',1,2);
 ad(new T.BoxGeometry(.26,.020,.18),0x9ae0c0,.10,.30,.0,{op:.7},s3a);
 tube([[.10,.30,.0],[.10,.24,.0],[.10,.18,.0]],.010,0x6ac0a0,s3a,.95);
 const s3b=Q('Neurulation','Neurulation',1,2);
 ad(new T.CylinderGeometry(.030,.030,.28,14,1,true),0xf0c8a0,.10,.06,.0,{op:.6,r:[0,0,Math.PI/2]},s3b);
 ad(new T.TorusGeometry(.045,.010,6,18),0xf0c8a0,.10,.06,.0,{op:.9,r:[0,Math.PI/2,0]},s3b);
 const s3c=Q('Neural crest','Neural crest',1,2);
 tube([[.10,.06,.05],[.18,.10,.06],[.26,.14,.06]],.008,0xffd24a,s3c,.95);
 tube([[.10,.06,-.05],[.18,.10,-.06],[.26,.14,-.06]],.008,0xffd24a,s3c,.95);
 const s3d=Q('Somites','Somites',1,2);
 [.24,.16,.08,.00].forEach((y,i)=>{
  blob(-.06,y,-.10,.045,.030,.030,0xe8a0a0,s3d,.85)});
 const s3e=Q('Pharyngeal arches','Pharyngeal arches',1,2);
 [.22,.14,.06].forEach((y,i)=>{
  ad(new T.TorusGeometry(.060,.014,6,16,Math.PI),0xf0b0a0,.34,y,.0,{op:.85,r:[0,Math.PI/2,0]},s3e)});
 /* stage 4 */
 const s4a=Q('Umbilical vessels','Umbilical vessels',1,3);
 tube([[-.30,.20,.0],[-.10,.14,.0],[.06,.10,.0]],.014,0xe85058,s4a,.95);
 tube([[-.30,.16,.02],[-.10,.10,.02],[.06,.06,.02]],.014,0x4a76c8,s4a,.95);
 const s4b=Q('Aortic arches','Aortic arches',1,3);
 [.26,.18,.10].forEach((y,i)=>{
  ad(new T.TorusGeometry(.070,.012,6,18,Math.PI),0xe87078,.24,y,-.04,{op:.9,r:[0,Math.PI/2,0]},s4b)});
 const s4c=Q('Gut tube development','Gut tube development',1,3);
 tube([[.00,.24,-.08],[.00,.10,-.08],[.00,-.04,-.06]],.030,0xe8a882,s4c,.9);
 const s4d=Q('Gonadal development','Gonadal development',1,3);
 blob(-.14,-.06,-.06,.055,.040,.040,0xf0c0b8,s4d,.85);
 const s4e=Q('Limb bud development','Limb bud development',1,3);
 [[-.24,.06],[.30,.06]].forEach((q,i)=>{
  tube([[q[0],q[1],.0],[q[0]+(i?-.06:.06),q[1]-.10,.02],[q[0]+(i?-.10:.10),q[1]-.20,.02]],.026,0xf0c8a0,s4e,.9)});
 const s4f=Q('Face and palate development','Face and palate development',1,3);
 blob(.00,.34,.06,.10,.055,.055,0xf6d8c0,s4f,.85);
 blob(.00,.32,.10,.045,.030,.030,0xf0c8a0,s4f,.9);
 const s4g=Q('Vertebral development','Vertebral development',1,3);
 [.14,.06,-.02].forEach((y,i)=>{
  ad(new T.TorusGeometry(.028,.008,6,14),0xe8e0cc,-.30,y,-.04,{op:.9,r:[Math.PI/2,0,0]},s4g)});
 /* stage switching: only the current stage is visible, and the text names it */
 const NAMES=['gametes, fertilisation, cleavage and the morula',
  'blastocyst, implantation, the bilaminar and trilaminar discs and the fetal membranes',
  'gastrulation, neurulation, neural crest, somites and pharyngeal arches',
  'umbilical vessels, aortic arches, gut tube, gonads, limb buds, face and palate, vertebrae'];
 const apply=()=>ST.forEach((arr,i)=>arr.forEach(q=>q.m.forEach(m=>{m.visible=(i===stage)})));
 const say=()=>txt('Stage '+(stage+1)+' of 4: '+NAMES[stage]+'. Only this stage is drawn; use the stage buttons.');
 const jump=n=>{stage=n;apply();say();
  for(let k=0;k<4;k++){const e=document.getElementById('bemb'+(k+1));if(e)e.classList.toggle('on',k===n)}};
 apply();say();
 [1,2,3,4].forEach(n=>{EYX.btn['bemb'+n]=()=>jump(n-1)});
 return {t:'Embryology: four stages',s:'Step through the four stages with the buttons | stage 1 gametes and cleavage, stage 2 implantation and the discs, stage 3 gastrulation and neurulation, stage 4 organ primordia | schematic, not to scale',
  rd:4.0,rm:5.6,cam:[-1.25,.18],tg:[0,.15,0],
  ex:'<button id="bemb1" class="on">Stage 1</button><button id="bemb2">Stage 2</button><button id="bemb3">Stage 3</button><button id="bemb4">Stage 4</button>'}}];
})();
