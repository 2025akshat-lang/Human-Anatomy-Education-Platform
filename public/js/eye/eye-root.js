/* Human Atlas - EYE module: eye-root.js  (v2: 5 views, tunics, ora serrata, exploded, transparency, HI/EN, myopia/hypermetropia) */
(()=>{const {T,V3,EYX,RN,fx,part}=window.AtlasDetail;
const HI={'Sclera':'Shwetpatal (Sclera)','Cornea':'Kornia / Swachh mandal','Choroid (vascular layer)':'Rakt-patal (Choroid)','Retina':'Drishtipatal (Retina)','Iris + pupil':'Paritarika + Putli','Lens':'Netra lens','Ciliary body + zonules':'Romak kaay + Zonules','Aqueous humour':'Jalia dravya (Aqueous)','Vitreous humour':'Kaachabh dravya (Vitreous)','Fovea (macula)':'Garta / Peet bindu (Fovea)','Optic disc (blind spot)':'Andh bindu (Optic disc)','Optic nerve (CN II)':'Drik tantrika (CN II)','Extraocular muscles (6)':'Bahya netra pesiyan (6)','Ora serrata':'Ora serrata','Pupil':'Putli','Fovea':'Garta','Optic disc':'Andh bindu','Optic nerve':'Drik tantrika','Rectus muscle':'Rectus pesi','Inverted image':'Ulti image','Object':'Vastu'};
const PRN={'Sclera':'SKLEE-ruh','Cornea':'KOR-nee-uh','Choroid (vascular layer)':'KOR-oyd','Retina':'RET-in-uh','Iris + pupil':'EYE-ris PYOO-pil','Aqueous humour':'AY-kwee-us HYOO-mer','Vitreous humour':'VIT-ree-us HYOO-mer','Fovea (macula)':'FOH-vee-uh','Ora serrata':'OH-ruh seh-RAH-tuh','Ciliary body + zonules':'SIL-ee-air-ee ZON-yools'};
const TUN={'Sclera':'Fibrous','Cornea':'Fibrous','Choroid (vascular layer)':'Vascular','Ciliary body + zonules':'Vascular','Iris + pupil':'Vascular','Retina':'Nervous'},TC={Fibrous:0x5aa0ff,Vascular:0xd05050,Nervous:0xf2d65a};
const VW=[['ext','External'],['cross','Cross-section'],['expl','Exploded'],['micro','Microscopic'],['func','Functional']];
EYX.N.root=['Eye',c=>{
 const {ad,tb,sp,bx,dc,lb,poly,txt,EG}=c;
 let view=EYX.view;if((view=='ext')===!!EYX.on)view=EYX.on?'func':'ext';
 EYX.view=view;const on=view!='ext',fn=view=='func',xp=view=='expl',cd=EYX.cd||0,dd=[0,-.28,.28][cd];EYX.on=on;
 const L=n=>EYX.hi&&HI[n]?HI[n]:n,
  P=(n,d,l)=>part(L(n),d+(on&&EYX.tun&&TUN[n]?' | Tunic: '+TUN[n]+'.':'')+(EYX.hi&&PRN[n]?' | Uchcharan: '+PRN[n]:''),1,l),
  col=(n,b)=>on&&EYX.tun&&TUN[n]?TC[TUN[n]]:b,
  LB=a=>lb(a.map(r=>[L(r[0]),[r[1][0]+(xp?r[2]||0:0),r[1][1]+(xp?r[3]||0:0),r[1][2]]])),
  XP=[],X=(m,dx,dy)=>{if(xp&&m&&m.position)XP.push({m,b:m.position.clone(),dx,dy});return m},
  B=(id,t,cl)=>'<button id="'+id+'" class="'+(cl||'')+'">'+t+'</button>';
 /* ---- buttons ---- */
 VW.forEach(v=>EYX.btn['eyv_'+v[0]]=()=>{EYX.view=v[0];EYX.on=v[0]!='ext';EYX.show('root')});
 EYX.btn.eylt=()=>{EYX.view=EYX.on?'ext':'func';EYX.on=!EYX.on;EYX.show('root')};
 EYX.btn.eyhi=()=>{EYX.hi=!EYX.hi;EYX.show('root')};EYX.btn.eytr=()=>{EYX.tr=!EYX.tr;EYX.show('root')};EYX.btn.eytn=()=>{EYX.tun=!EYX.tun;EYX.show('root')};
 EYX.btn.eycd=()=>{EYX.cd=((EYX.cd||0)+1)%3;EYX.show('root')};
 EYX.btn.eybr=b=>{EYX.br=!EYX.br;b.textContent=EYX.br?'Bright':'Dim'};EYX.btn.eyvw=()=>{EYX.vert=!EYX.vert;EYX.show('root')};
 EYX.btn.eymc=()=>EYX.show('cornea');EYX.btn.eymr=()=>EYX.show('retina');EYX.btn.eyml=()=>EYX.show('lens');EYX.btn.eymi=()=>EYX.show('iris');
 let ex=VW.map(v=>B('eyv_'+v[0],v[1],view==v[0]?'on':'')).join('')+B('eyhi','Hindi/English',EYX.hi?'on':'');
 if(!on)ex+=B('eytr','Transparent: '+(EYX.tr?'ON':'OFF'),EYX.tr?'on':'');
 if(on&&!fn)ex+=B('eytn','Tunics: '+(EYX.tun?'ON':'OFF'),EYX.tun?'on':'');
 if(on)ex+=B('eybr',EYX.br?'Bright':'Dim','on')+B('eyvw',EYX.vert?'Vertical':'Horizontal','on');
 if(fn)ex+=B('eycd','Eye: '+['Normal','Myopia','Hypermetropia'][cd],cd?'on':'');
 if(view=='micro')ex+=B('eymc','Cornea layers')+B('eymr','Retina layers')+B('eyml','Lens fibres')+B('eymi','Iris muscles');
 const PM=P('Extraocular muscles (6)','Four recti + two obliques rotate the globe (LR6 SO4 AO3: lateral rectus CN VI, superior oblique CN IV, all others CN III). Tap to open muscles, nerves and orbit.','E:muscles');
 if(!on){
  const PLd=P('Eyelids + conjunctiva','Lids, lashes, brow, canthi, conjunctiva. Tap to open.','E:lids'),PTh=P('Theory, tests + treatment','Physics, refractive errors, clinical tests, embryology, biochemistry, pharmacology, surgery. Tap to open.','E:theory');
  bx(0,1.15,.1,1.6,.12,.2,0xe3b393,PLd,.9);bx(0,-1.15,.1,1.6,.12,.2,0xe3b393,PLd,.9);sp(1.8,1.3,0,.12,.12,.12,0xffd24a,PTh,1);
  const PS=P('Sclera','White fibrous coat (collagen): keeps the shape, anchors the six extraocular muscles; continuous with the cornea at the limbus.');
  const sc=sp(0,0,0,1,1,1,0xf2eee6,PS,.98);
  if(EYX.tr&&sc&&sc.material){sc.material.transparent=true;sc.material.opacity=.16;sc.material.depthWrite=false;
   sp(0,0,0,.95,.95,.95,0x6a2f2a,P('Choroid (vascular layer)','Dark vessel-rich layer under the sclera: nourishes the outer retina. Part of the uvea.'),.5);
   sp(0,0,0,.92,.92,.92,0xe8a0a0,P('Retina','Neural tunic lining the back of the eye. Tap to open the layers.','E:retina'),.4);
   sp(0,0,.4,.3,.3,.2,0xf5e8b0,P('Lens','Biconvex elastic lens behind the iris. Tap for accommodation.','E:lens'),.9)}
  const PC=P('Cornea','Clear avascular dome (~43 D, two thirds of focusing power), most sensitive tissue of the body (CN V1). Tap to open its 5 layers.','E:cornea');
  ad(new T.SphereGeometry(.62,32,16,0,6.2832,0,.9),0xcfe8ff,0,0,.5,{op:.3,r:[Math.PI/2,0,0]},PC);
  const PI=P('Iris + pupil','Coloured muscular diaphragm: sphincter pupillae (constricts, CN III) and dilator pupillae (dilates, sympathetic). Pupil 2 mm bright / 8 mm dark. Tap to open.','E:iris');
  ad(new T.CircleGeometry(.47,48),0x4aa3a8,0,0,.8,{op:.97},PI);
  const go=ad(new T.RingGeometry(1,1.45,48),0xd9a441,0,0,.805,{op:.97},PI),pu=ad(new T.CircleGeometry(1,40),0x050507,0,0,.81,{op:1},PI);
  go.scale.set(.28,.28,1);pu.scale.set(.28,.28,1);
  for(let k=0;k<28;k++){const a=k/28*6.283;ad(new T.BoxGeometry(.006,.2,.002),0x2f7f86,Math.cos(a)*.34,Math.sin(a)*.34,.802,{op:.8,r:[0,0,a-1.5708]},PI)}
  const PN=P('Optic nerve (CN II)','Bundle of ~1.2 million ganglion-cell axons leaving the back of the eye; carries vision to the brain. Tap to follow the visual pathway.','E:nerve');
  tb([[0,0,-.98],[0,-.05,-1.6],[0,-.1,-2.3]],.1,0xf2e08a,PN,.95);
  [0,1.5708,3.1416,4.7124].forEach(m=>{const p=[];for(let a=2.3;a>=.95;a-=.2)p.push([1.06*Math.sin(a)*Math.cos(m),1.06*Math.sin(a)*Math.sin(m),1.06*Math.cos(a)]);tb(p,.07,0xc0504a,PM,.92)});
  LB([['Sclera',[.95,.55,.3]],['Cornea',[-.55,.62,1.1]],['Iris + pupil',[0,-.58,.9]],['Optic nerve',[.15,.4,-1.8]],['Rectus muscle',[.9,-.2,-.6]],['Eyelids',[0,1.5,.1]],['Theory + tests',[1.8,1.55,0]]]);
  txt('Bahar se aankh. Views: Cross-section, Exploded, Microscopic, Functional. Transparent = andar ki layers');
  return {t:'Eye: external view',s:'View buttons se cross-section, exploded, microscopic | part par tap karein',rd:3.4,rm:5.2,cam:[0,.1],tg:[0,0,.2],ex}}
 /* ---- cross-section family: axis along x (rotated to vertical on phones) ---- */
 EG.rotation.z=EYX.vert?-1.5708:0;const SX=-2.4,TT=(-.93-SX)/(-.5-SX);
 const arc=(R,a0,a1,n)=>{const p=[];for(let i=0;i<=n;i++){const t=(a0+(a1-a0)*i/n)*Math.PI/180;p.push([R*Math.cos(t),R*Math.sin(t),0])}return p},
  PS=P('Sclera','White collagen coat; muscles insert here. Continues as the cornea in front.'),
  PCH=P('Choroid (vascular layer)','Dark vessel-rich layer: nourishes the outer retina, absorbs stray light. With ciliary body + iris = uvea.'),
  PR=P('Retina','Neural layer: ~120 million rods + ~6 million cones. Light passes through ALL layers to reach the photoreceptors at the back. Tap to open the layers.','E:retina'),
  PC=P('Cornea','Transparent dome, ~43 D: bends light most. Tap for the 5 layers.','E:cornea'),
  PI=P('Iris + pupil','Pupil 2 mm (bright) to 8 mm (dim): see the rays get blocked by the iris. Tap for the muscles.','E:iris'),
  PL=P('Lens','Biconvex, elastic (~17 D); changes shape for near vision. Tap for accommodation.','E:lens'),
  PCB=P('Ciliary body + zonules','Ciliary muscle + processes: make aqueous humour and pull on the zonules to reshape the lens. Tap for aqueous drainage.','E:aqueous'),
  PAQ=P('Aqueous humour','Clear fluid in the anterior + posterior chambers; drains through the trabecular meshwork. Blocked drainage = glaucoma.','E:aqueous'),
  PV=P('Vitreous humour','Clear gel (~80% of the globe) holding the retina against the choroid. Floaters = drifting clumps.'),
  PF=P('Fovea (macula)','Central pit: only cones, sharpest vision (visual axis). Macular degeneration = loss of central vision.','E:fundus'),
  PD=P('Optic disc (blind spot)','Axons leave and vessels enter here; NO photoreceptors = blind spot ~15 degrees temporal to fixation. Tap for the fundus view.','E:fundus'),
  PORA=P('Ora serrata','Serrated anterior edge of the neural retina where it ends and the ciliary body (pars plana) begins. Retinal dialysis / tears can occur here.'),
  PO=P('Object + light rays','Each object point sends rays; cornea + lens bend them to ONE point on the retina: a real, inverted, reversed image (the brain re-inverts it).');
 X(tb(arc(1,-146,146,40),.035,col('Sclera',0xf2eee6),PS,.98),.9,0);X(tb(arc(.955,-128,128,36),.025,col('Choroid (vascular layer)',0x6a2f2a),PCH,.85),.6,0);X(tb(arc(.915,-118,118,36),.03,col('Retina',0xe8a0a0),PR,.92),.35,0);
 X(tb([[-.829,.559,0],[-.915,.3,0],[-.96,0,0],[-.915,-.3,0],[-.829,-.559,0]],.03,col('Cornea',0xbfe6ff),PC,.65),-.9,0);
 [1,-1].forEach(s=>X(sp(-.43,s*.808,0,.045,.045,.045,0xffffff,PORA,1),.35,0));
 X(sp(.08,0,0,.86,.86,.55,0xdff0ff,PV,.14),.2,0);X(sp(-.74,0,0,.2,.5,.3,0xbfe8ff,PAQ,.25),-.7,0);X(sp(-.45,0,0,.13,.27,.22,0xf5e8b0,PL,.8),-.45,0);
 [1,-1].forEach(s=>{X(sp(-.46,s*.64,0,.14,.1,.1,col('Ciliary body + zonules',0x9a6a4a),PCB,.95),-.3,s*.4);X(tb([[-.46,s*.58,0],[-.45,s*.27,0]],.006,0xe8e0c8,PCB,.9),-.3,s*.4)});
 const iu=bx(-.6,.3,0,.04,1,.12,col('Iris + pupil',0x4aa3a8),PI,.96),idn=bx(-.6,-.3,0,.04,1,.12,col('Iris + pupil',0x4aa3a8),PI,.96);
 X(sp(.915,0,0,.03,.03,.03,0xf2d65a,PF,1),.35,0);X(sp(.875,-.267,0,.05,.05,.05,0xf2e08a,PD,1),.35,0);
 X(tb([[.88,-.27,0],[1.35,-.4,0],[1.95,-.5,0]],.1,0xf2e08a,PD,.95),1.1,0);
 const PN=P('Optic nerve (CN II)','Leaves the globe nasal to the fovea; ~1.2 million axons. Tap to follow the visual pathway.','E:nerve');X(tb([[1.5,-.43,0],[1.95,-.5,0],[2.3,-.55,0]],.11,0xf2e08a,PN,.95),1.1,0);
 X(tb([[1.7,.62,0],[1.0,.98,0],[.3,1.1,0],[-.2,1.03,0],[-.55,.86,0]],.07,0xc0504a,PM,.9),0,.55);X(tb([[1.7,-.85,0],[1.0,-1.0,0],[.3,-1.08,0],[-.2,-1.0,0],[-.5,-.87,0]],.07,0xc0504a,PM,.9),0,-.55);
 const rays=[],img=[];let gl=[];
 if(fn){
  tb([[SX,-.35,0],[SX,.35,0]],.02,0xffe36a,PO,1);ad(new T.ConeGeometry(.07,.16,12),0xffe36a,SX,.43,0,{op:1},PO);
  /* rays: 2 source points x 6 aperture heights; rays outside the pupil stop at the iris. dd<0 myopia (focus in front of retina), dd>0 hypermetropia (focus behind) */
  [[.35,0xffe36a],[-.35,0xff9f43]].forEach(([sy,cl])=>{const Iy=-sy*.45,Ix=Math.sqrt(.915*.915-Iy*Iy),Fx=Ix+dd;img.push([Fx,Iy,cl]);
   [-.5,-.3,-.1,.1,.3,.5].forEach(h=>{const C=[-.93,sy+(h-sy)*TT],Lp=[-.5,h*.8],yIr=Math.abs(C[1]+(Lp[1]-C[1])*.767),pts=[[SX,sy,0],[C[0],C[1],0],[Lp[0],Lp[1],0]];
    if(!dd)pts.push([Ix,Iy,0]);else{const t=(Ix-Lp[0])/(Fx-Lp[0]),Ry=Lp[1]+(Iy-Lp[1])*t;if(dd<0)pts.push([Fx,Iy,0]);pts.push([Ix,Ry,0])}
    const fp=poly(pts),cp=poly([[SX,sy,0],[C[0],C[1],0],[-.6,C[1]+(Lp[1]-C[1])*.767,0]]),mat=g=>dc(new T.TubeGeometry(g,30,.007,5),cl,0,0,0,{op:.7}),dots=[];
    for(let k=0;k<5;k++)dots.push(dc(new T.SphereGeometry(.022,8,6),cl,0,0,0,{op:1}));
    rays.push({yIr,fp,cp,full:mat(fp),cut:mat(cp),dots})})});
  gl=img.map(a=>dc(new T.SphereGeometry(.05,12,10),a[2],a[0],a[1],0,{op:.95}));tb([[img[0][0],img[0][1],0],[img[1][0],img[1][1],0]],.012,0xfff3a0,PO,.9)}
 let pr=EYX.br?.09:.33,uX=0;
 const CT=['Normal eye: rays focus exactly on the retina = sharp image','MYOPIA: eyeball too long / lens too strong, focus falls IN FRONT of the retina = blurred distance vision (concave lens corrects)','HYPERMETROPIA: eyeball too short / weak lens, focus falls BEHIND the retina = blurred near vision (convex lens corrects)'];
 fx.push(s=>{const tp=EYX.br?.09:.33;pr+=(tp-pr)*.08;const len=.58-pr;uX+=((xp?1:0)-uX)*.06;
  iu.scale.y=len;iu.position.y=pr+len/2;idn.scale.y=len;idn.position.y=-(pr+len/2);iu.position.x=idn.position.x=-.6-.35*uX;
  XP.forEach(o=>o.m.position.set(o.b.x+o.dx*uX,o.b.y+o.dy*uX,o.b.z));
  rays.forEach(r=>{const ok=r.yIr<pr;r.full.visible=ok;r.cut.visible=!ok;const q=ok?r.fp:r.cp;r.dots.forEach((d,i)=>d.position.copy(q.getPointAt((s*.35+i/5)%1)))});
  gl.forEach((g,i)=>g.scale.setScalar(1+.35*Math.sin(s*5+i)));
  txt(fn?(EYX.br?'Bright light: pupil ~2 mm, thin beam, less light. ':'Dim light: pupil up to 8 mm, wide beam, more light. ')+CT[cd]
   :xp?'Exploded view: sclera, choroid, retina, vitreous, lens, cornea, ciliary body, muscles alag. Part par tap karein'
   :view=='micro'?'Microscopic: Cornea / Retina / Lens / Iris buttons se histology kholein'
   :EYX.tun?'Tunics: FIBROUS (sclera + cornea) blue | VASCULAR/uvea (choroid + ciliary body + iris) red | NERVOUS (retina) yellow':'Cross-section: "Tunics" dabao ya part par tap karein')});
 const lbl=[['Cornea',[-1.12,.5,0],-.9,0],['Pupil',[-.72,.18,0],-.5,0],['Lens',[-.35,-.4,0],-.45,0],['Retina',[.78,.66,0],.35,0],['Ora serrata',[-.55,.95,0],.35,0]];
 if(EYX.tun&&!fn)lbl.push(['Fibrous tunic',[.1,-1.25,0],.9,0],['Vascular tunic (uvea)',[.1,-1.05,0],.6,0],['Nervous tunic',[.1,-.85,0],.35,0]);
 if(fn)lbl.push(['Fovea',[1.02,.14,0]],['Optic disc',[.95,-.55,0]],['Object',[SX,.66,0]],['Inverted image',[1.25,.3,0]]);
 LB(lbl);
 return {t:'Eye: '+VW.filter(v=>v[0]==view)[0][1],s:fn?'Roshni cornea + lens se bend hoke retina par ulti image banati hai | Eye button: normal/myopia/hypermetropia':'Tunics, ora serrata, exploded aur microscopic views',rd:xp?8:6.6,rm:xp?(EYX.vert?9.5:16):EYX.vert?7.6:14,cam:[0,.1],tg:EYX.vert?[0,.5,0]:[xp?.2:-.5,0,0],ex}}];

})();

