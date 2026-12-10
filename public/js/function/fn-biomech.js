/* Human Atlas - 5D FUNCTION: joint biomechanics (elbow, knee, lever classes).
   Approximate educational model (typical adult values, rounded); not for clinical use. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX||!window.AtlasFunction)return console.warn('fn-biomech: bridge missing');
const {T,EYX,fx,part}=window.AtlasDetail;
const DEG=Math.PI/180,G=9.81;
const place=(m,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-3;m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);m.rotation.z=-Math.atan2(dx,dy);m.scale.y=L};
/* ---------- generic hinge joint (limb hanging, flexor works against gravity + hand/foot load) ---------- */
const HINGE={
 fnelbow:{title:'Elbow: flexion mechanics',unit:'Elbow',s:1,top:2.4,bot:2.3,rom:145,peak:95,wide:55,
  upper:['Humerus','Fixed segment. Condyles form the hinge with the ulna (trochlea) and radius (capitulum).'],
  lower:['Forearm (radius + ulna)','Moving segment. The ulna hinges on the humerus; the radius rotates for pronation and supination.'],
  fl:{n:'Biceps brachii (flexor)',i:'Short and long heads cross the elbow and insert on the radial tuberosity, close to the joint (short moment arm). Shortens while the elbow bends; lengthens under control while it straightens.',side:1,top:[.45,1.85],ins:.55,off:.3,col:0xe0574a},
  ex:{n:'Triceps brachii (extensor)',i:'Three heads insert on the olecranon behind the joint. It extends the elbow and is the antagonist of the biceps.',side:-1,top:[-.45,1.85],ins:.0,off:.3,col:0x4a86e8},
  m0:1.6,c0:.15,Ld:.33,arm:.04,loads:[0,2,5],ld:'kg in the hand',axisTxt:'Hinge axis through the trochlea: one degree of freedom (flexion 0 to about 145 degrees).'},
 fnknee:{title:'Knee: flexion mechanics',unit:'Knee',s:-1,top:2.5,bot:2.4,rom:135,peak:40,wide:50,
  upper:['Femur','Fixed segment. Medial and lateral condyles articulate with the tibial plateau.'],
  lower:['Shank (tibia + fibula)','Moving segment. Flexes backwards; the patella glides in front of the femoral condyles.'],
  fl:{n:'Hamstrings (flexor)',i:'Biceps femoris, semitendinosus and semimembranosus pass behind the knee and flex it. Most force is available when the knee is fairly straight.',side:-1,top:[-.45,1.95],ins:.5,off:.3,col:0xe0574a},
  ex:{n:'Quadriceps (extensor)',i:'Four heads join in the quadriceps tendon, run over the patella and insert on the tibial tuberosity. The patella lengthens the moment arm.',side:1,top:[.45,1.95],ins:.55,off:.3,col:0x4a86e8},
  m0:4.3,c0:.19,Ld:.43,arm:.035,loads:[0,2,5],ld:'kg at the ankle',axisTxt:'Mainly a hinge (flexion 0 to about 135 degrees) with a small rotation when the knee is bent.'}
};
Object.keys(HINGE).forEach(id=>{const H=HINGE[id];
 EYX.N[id]=[H.title,c=>{
  const {ad,sp,tb,cy,bx,lb,txt}=c,
   PU=part(H.upper[0],H.upper[1],1),PL=part(H.lower[0],H.lower[1],1),PF=part(H.fl.n,H.fl.i,1),PE=part(H.ex.n,H.ex.i,1),
   PJ=part(H.unit+' joint axis',H.axisTxt,1),PLd=part('Load','Weight held in the hand or at the ankle. Heavier load = more muscle force, because the muscle pulls on a short lever arm.',1),
   PG=part('Torque graph','Curve = relative flexor torque available at each joint angle (bell shaped). The marker shows the current angle.',1,'E:fnlever');
  const bone=0xe9dfc8;
  /* upper segment (static) */
  cy(0,H.top/2+.05,0,.2,H.top,bone,PU,.95);sp(0,H.top+.05,0,.3,.26,.3,bone,PU,.95);
  /* joint knobs */
  sp(0,0,0,.3,.3,.3,0xf2d24a,PJ,.95);
  /* lower segment (moves) */
  const low=ad(new T.CylinderGeometry(.16,.16,1,18),bone,0,0,0,{op:.95},PL),foot=sp(0,0,0,.24,.2,.24,bone,PL,.95);
  /* muscles: cylinder between 2 moving points + belly */
  const mk=(M,P)=>({cyl:ad(new T.CylinderGeometry(.075,.075,1,14),M.col,0,0,0,{op:.9},P),bel:sp(0,0,0,.2,.2,.2,M.col,P,.9)}),mf=mk(H.fl,PF),me=mk(H.ex,PE);
  /* load */
  const ld=sp(0,0,0,.2,.2,.2,0xf2a03c,PLd,.95),ldl=ad(new T.CylinderGeometry(.015,.015,1,6),0xf2a03c,0,0,0,{op:.8},PLd);
  /* graph (right side) */
  const gx=3.3,gy=.2,gw=2.6,gh=1.9,N=30,cur=[];
  tb([[gx,gy,0],[gx,gy+gh+.1,0]],.02,0x9aa0ac,PG,.9);tb([[gx,gy,0],[gx+gw+.1,gy,0]],.02,0x9aa0ac,PG,.9);
  for(let k=0;k<=N;k++){const a=H.rom*k/N,v=Math.exp(-Math.pow((a-H.peak)/H.wide,2));cur.push([gx+gw*k/N,gy+gh*v,0])}
  tb(cur,.03,0xf2d24a,PG,.95);
  const mark=sp(gx,gy,0,.09,.09,.09,0xff5a4a,PG,1);
  lb([[H.upper[0],[.55,H.top*.6+(H.unit==='Knee'?0.15:0),0]],['Joint axis',[.45,.0,0]],[H.fl.n,[H.fl.side*1.2,1.9,0]],[H.ex.n,[H.ex.side*1.2,1.3,0]],['Torque available',[gx+gw/2,gy+gh+.35,0]],['Joint angle (deg)',[gx+gw/2,gy-.3,0]]]);
  let t0=0,ang=0,dir=1,run=true,li=0,hold=0;
  EYX.btn.fnpl=b=>{run=!run;b.textContent=run?'Pause':'Play';b.classList.toggle('on',run)};
  EYX.btn.fnld=b=>{li=(li+1)%H.loads.length;b.textContent='Load: '+H.loads[li]+' kg'};
  EYX.btn.fnlv=b=>{EYX.go('fnlever')};
  fx.push(s=>{
   const dt=Math.min(.05,Math.max(0,s-t0));t0=s;
   let w=0;if(run){if(hold>0)hold-=dt;else{w=dir*38;ang+=w*dt;if(ang>=H.rom){ang=H.rom;dir=-1;hold=.6}else if(ang<=0){ang=0;dir=1;hold=.6}}}
   const th=ang*DEG,sd=H.s,d=[sd*Math.sin(th),-Math.cos(th)],p=[Math.cos(th),sd*Math.sin(th)],J=[0,0];
   const end=[d[0]*H.bot,d[1]*H.bot];place(low,J,end);foot.position.set(end[0],end[1],0);
   const pt=(k,o)=>[J[0]+d[0]*k+p[0]*o,J[1]+d[1]*k+p[1]*o];
   const lbp=pt(H.bot*.95,0);ld.position.set(lbp[0],lbp[1]-.1,0);const lsz=.12+.06*H.loads[li];ld.scale.set(lsz,lsz,lsz);ld.visible=H.loads[li]>0;
   place(ldl,[lbp[0],lbp[1]],[lbp[0],lbp[1]-.1-.8*(H.loads[li]>0?1:0)]);ldl.visible=H.loads[li]>0;
   /* muscles */
   const fa=H.fl.top,fb=pt(H.fl.ins,H.fl.side*H.fl.off*1.0),ea=H.ex.top,eb=pt(H.ex.ins,H.ex.side*H.ex.off);
   place(mf.cyl,fa,fb);place(me.cyl,ea,eb);
   const flexing=w>0,lowering=w<0,actF=run?(flexing?1:lowering?.55:.7):.4,actE=0.12;
   const col=(M,a)=>new T.Color(M.col).multiplyScalar(.4+.6*a);
   const bf=[(fa[0]+fb[0])/2,(fa[1]+fb[1])/2],be=[(ea[0]+eb[0])/2,(ea[1]+eb[1])/2],lf=Math.hypot(fa[0]-fb[0],fa[1]-fb[1]);
   mf.bel.position.set(bf[0],bf[1],0);mf.bel.scale.set(.1+.07*actF,Math.max(.25,lf*.28),.15+.1*actF);mf.bel.rotation.z=mf.cyl.rotation.z;mf.bel.material.color.copy(col(H.fl,actF));mf.cyl.material.color.copy(col(H.fl,actF));
   me.bel.position.set(be[0],be[1],0);me.bel.scale.set(.1,Math.max(.25,Math.hypot(ea[0]-eb[0],ea[1]-eb[1])*.28),.14);me.bel.rotation.z=me.cyl.rotation.z;me.bel.material.color.copy(col(H.ex,actE));me.cyl.material.color.copy(col(H.ex,actE));
   /* graph marker */
   const v=Math.exp(-Math.pow((ang-H.peak)/H.wide,2));mark.position.set(gx+gw*ang/H.rom,gy+gh*v,0);
   /* numbers: gravity torque of segment + load about the joint, muscle force = torque / moment arm */
   const sn=Math.sin(th),tq=(H.m0*G*H.c0+H.loads[li]*G*H.Ld)*sn,r=H.arm*(.6+.4*Math.sin(Math.min(Math.PI,(ang+25)*DEG*1.1))),F=r>0?tq/r:0;
   const mode=!run?'paused':flexing?'flexor shortens (concentric)':lowering?'flexor lengthens under load (eccentric)':'holding';
   txt(H.unit+' '+Math.round(ang)+' deg | '+mode+' | load torque '+tq.toFixed(1)+' N.m | flexor force about '+Math.round(F)+' N | torque capacity '+Math.round(v*100)+'%');
  });
  return {t:H.title,s:'',rd:12,rm:17,cam:[0,.04],tg:[1.6,.5,0],ex:'<button id="fnpl" class="on">Pause</button><button id="fnld">Load: 0 kg</button><button id="fnlv">Lever classes</button>'}}];
});
/* ---------- lever classes ---------- */
const LV=[
 {n:'Class 1 lever',x:'Fulcrum between effort and load (see-saw). Example: the head on the atlas, effort from the neck extensors. Mechanical advantage can be above or below 1.',F:0,E:-2.0,L:1.2,ed:-1,ld:-1,ex:'Head on the neck',col:0x4a86e8},
 {n:'Class 2 lever',x:'Load between fulcrum and effort. Example: rising on the toes, the ball of the foot is the fulcrum and the calf pulls on the heel. Mechanical advantage is always above 1 (force is saved).',F:0,E:3.0,L:1.2,ed:1,ld:-1,ex:'Standing on tiptoe (calf raise)',col:0x56c26a},
 {n:'Class 3 lever',x:'Effort between fulcrum and load. Example: the biceps pulls close to the elbow while the load is in the hand. Mechanical advantage is below 1 (speed and range are gained, force is lost). Most limb muscles work this way.',F:0,E:1.0,L:3.0,ed:1,ld:-1,ex:'Elbow flexion (biceps)',col:0xf2a03c}
];
EYX.N.fnlever=['Lever classes in the body',c=>{
 const {ad,sp,tb,cy,bx,lb,txt}=c,PB=part('Bone (lever arm)','The rigid bone acts as the lever bar that turns about the joint.',1),PFu=part('Fulcrum (joint)','The joint axis: the point the lever turns about.',1),PE=part('Effort (muscle pull)','Muscle force acting through its insertion on the bone.',1),PL=part('Load (resistance)','Body weight or held weight to be moved.',1);
 let ci=0,t0=0,tt=0;
 const beam=ad(new T.BoxGeometry(1,.18,.3),0xe9dfc8,0,0,0,{op:.95},PB),ful=ad(new T.ConeGeometry(.35,.6,4),0xf2d24a,0,-.4,0,{op:.95},PFu),
  ea=ad(new T.CylinderGeometry(.04,.04,1,8),0xe0574a,0,0,0,{op:.95},PE),eh=ad(new T.ConeGeometry(.12,.28,10),0xe0574a,0,0,0,{op:.95},PE),
  la=ad(new T.CylinderGeometry(.04,.04,1,8),0x4a86e8,0,0,0,{op:.95},PL),lh=ad(new T.ConeGeometry(.12,.28,10),0x4a86e8,0,0,0,{op:.95},PL),lbx=bx(0,0,0,.4,.4,.4,0x4a86e8,PL,.95);
 EYX.btn.lvnx=b=>{ci=(ci+1)%LV.length;b.textContent=LV[ci].n};
 const arrow=(sh,hd,x,yT,yH)=>{const dir=yH>yT?1:-1,len=Math.abs(yH-yT);sh.position.set(x,(yT+yH)/2-dir*.14,0);sh.scale.y=Math.max(.05,len-.28);hd.position.set(x,yH-dir*.14,0);hd.rotation.z=dir>0?0:Math.PI};
 fx.push(s=>{const dt=Math.min(.05,Math.max(0,s-t0));t0=s;tt+=dt;const V=LV[ci],a=.08*Math.sin(tt*1.2);
  const ca=Math.cos(a),sa=Math.sin(a),P=u=>[u*ca-1.2,u*sa];
  const lo=Math.min(V.F,V.E,V.L)-.4,hi=Math.max(V.F,V.E,V.L)+.4,mid=(lo+hi)/2,bl=hi-lo;
  const m=P(mid);beam.position.set(m[0],m[1],0);beam.scale.x=bl;beam.rotation.z=a;
  const f=P(V.F);ful.position.set(f[0],f[1]-.45,0);
  const e=P(V.E),l=P(V.L);
  if(V.ed>0)arrow(ea,eh,e[0],e[1]-1.5,e[1]-.12);else arrow(ea,eh,e[0],e[1]+1.5,e[1]+.12);
  lbx.position.set(l[0],l[1]+.34,0);arrow(la,lh,l[0],l[1]+1.7,l[1]+.56);
  const EA=Math.abs(V.E-V.F),LA=Math.abs(V.L-V.F),MA=EA/LA;
  txt(V.n+' | '+V.ex+' | effort arm '+EA.toFixed(1)+', load arm '+LA.toFixed(1)+' | mechanical advantage '+MA.toFixed(2)+(MA>1?' (force saved)':MA<1?' (speed and range gained)':' (equal)'));
 });
 return {t:'Lever classes in the body',s:'',rd:9,rm:13,cam:[0,.03],tg:[0,.3,0],ex:'<button id="lvnx">Class 1 lever</button>'}}];
AtlasFunction.register({node:'fnelbow',match:/^(Humerus|Radius|Ulna|Biceps brachii|Triceps brachii|Elbow complex)$/});
AtlasFunction.register({node:'fnknee',match:/^(Femur|Tibia|Patella|Hamstrings|Biceps femoris|Quadriceps|Knee joint)$/});
if(window.AtlasModes)AtlasModes.tag({fnelbow:{m:'5D',g:'Function'},fnknee:{m:'5D',g:'Function'},fnlever:{m:'5D',g:'Function'}});
})();
