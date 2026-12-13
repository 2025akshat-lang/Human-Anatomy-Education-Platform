/* Placenta and umbilical cord: standalone 3D view (three.js r128). Opened by js/placenta/placenta-open.js. */
(()=>{
const EMBED=new URLSearchParams(location.search).has('embed');
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const IC={
 journey:'<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h8a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h8"/>',
 circuit:'<circle cx="12" cy="4" r="2.5"/><path d="M12 6.5V21M12 11c-5-3-7 1-4 3M12 11c5-3 7 1 4 3M8 21h8"/>',
 whole:'<ellipse cx="12" cy="16" rx="9" ry="5"/><path d="M12 14c0-4 5-3 5-7s-4-4-5-2"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 cord:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="8" r="3"/><circle cx="8.5" cy="14.5" r="2"/><circle cx="15.5" cy="14.5" r="2"/>',
 villus:'<path d="M7 21v-5C3 12 5 8 8 9c0-8 8-8 8 0 3-1 5 3 1 7v5M10 21v-7a2 2 0 014 0v7"/>',
 brain:'<path d="M12 5c-2-3-7-1-6 2-3 1-3 6 0 7-1 4 4 6 6 3 2 3 7 1 6-3 3-1 3-6 0-7 1-3-4-5-6-2zM12 5v12"/>',
 heart:'<path d="M12 21C5 16 3 12 3 8.500C3 4 9 3 12 7c3-4 9-3 9 1.500C21 12 19 16 12 21z"/>',
 food:'<path d="M12 8c-6-4-10 3-7 9 2 4 4 4 7 3 3 1 5 1 7-3 3-6-1-13-7-9zM12 8c0-3 1-5 4-5"/>',
 waste:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
 signals:'<path d="M12 3l7 4v8l-7 4-7-4V7z"/><circle cx="12" cy="11" r="2.500"/>',
 oxygen:'<circle cx="9" cy="12" r="6"/><circle cx="16" cy="12" r="5"/>',
 all:'<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/>',
 flow:'<path d="M12 3s7 8 7 12a7 7 0 01-14 0c0-4 7-12 7-12z"/>',
 membrane:'<path d="M3 15a9 9 0 0118 0M6 16a6 6 0 0112 0M3 19h18"/>',
 flip:'<path d="M4 9a8 8 0 0114-3l2 2M20 4v4h-4M20 15a8 8 0 01-14 3l-2-2M4 20v-4h4"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',pause:'<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
 prev:'<path d="M18 5l-9 7 9 7zM6 5v14"/>',next:'<path d="M6 5l9 7-9 7zM18 5v14"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',reset:'<path d="M4 12a8 8 0 108-8 9 9 0 00-6 3L4 9M4 4v5h5"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>'};
const btn=(id,ic,label,attr)=>'<button class="ib" '+(id?'id="'+id+'" ':'')+(attr||'')+' aria-label="'+label+'">'+svg(IC[ic])+'<span>'+label+'</span></button>';
const T=window.THREE,$=s=>document.querySelector(s),stage=$('#stage');
if(!T){$('#info').textContent='The 3D library did not load. Check the connection and reload.';return}
const V=(x,y,z)=>new T.Vector3(x,y,z),PI2=Math.PI*2;
let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('#info').textContent='This browser could not start 3D graphics.';return}
R.setPixelRatio(Math.min(devicePixelRatio,2));stage.prepend(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(40,1,.1,100),root=new T.Group();S.add(root);
S.add(new T.HemisphereLight(0xfff1ea,0x301820,.75));
const d1=new T.DirectionalLight(0xffffff,.65);d1.position.set(4,6,5);S.add(d1);
const d2=new T.DirectionalLight(0x9fc8ff,.3);d2.position.set(-5,-3,-4);S.add(d2);
const d3=new T.DirectionalLight(0xffe6df,.45);d3.position.set(1,-6,3);S.add(d3);

let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mat=(c,o={})=>new T.MeshPhongMaterial(Object.assign({color:c,shininess:38,specular:0x333333},o,o.opacity<1?{transparent:true,depthWrite:false}:{}));
let parts,cur,pick,anim,sel=-1;
function mesh(geo,m,i,parent){const x=new T.Mesh(geo,m);x.userData.i=i;(parent||cur).add(x);if(i>=0)pick.push(x);return x}
/* tube whose radius tapers from r0 to r1 */
function tube(pts,r0,r1,color,i,parent,o){
  const c=new T.CatmullRomCurve3(pts),N=Math.max(12,pts.length*8),M=10,g=new T.TubeGeometry(c,N,1,M,false),p=g.attributes.position;
  for(let a=0;a<=N;a++){const q=c.getPointAt(a/N),r=r0+(r1-r0)*a/N;for(let b=0;b<=M;b++){const k=a*(M+1)+b;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}
  g.computeVertexNormals();return mesh(g,mat(color,o),i,parent);
}
const ball=(r,color,x,y,z,i,parent,o,s)=>{const m=mesh(new T.SphereGeometry(r,14,10),mat(color,o),i,parent);m.position.set(x,y,z);if(s)m.scale.set(...s);return m};

/* ---------- discoid placenta ---------- */
const RAD=2,edge=a=>1+.035*Math.sin(3*a+1)+.02*Math.sin(7*a);
const prof=u=>Math.pow(Math.max(0,1-Math.pow(u,4)),.5);
const COT=[];(()=>{COT.push([0,0]);for(let k=0;k<6;k++)COT.push([.72*Math.cos(k*1.047+.3),.72*Math.sin(k*1.047+.3)]);for(let k=0;k<11;k++)COT.push([1.5*Math.cos(k*.571),1.5*Math.sin(k*.571)])})();
const groove=(x,z)=>{let a=9,b=9;for(const c of COT){const d=Math.hypot(x-c[0]-.07*Math.sin(5*z),z-c[1]-.07*Math.sin(6*x));if(d<a){b=a;a=d}else if(d<b)b=d}return Math.min(1,(b-a)/.16)};
/* face: +1 fetal (top), -1 maternal (bottom) */
function discFace(face,th,color,cot,i,parent,o){
  const NR=64,NA=200,pos=[],col=[],idx=[],base=new T.Color(color),dark=base.clone().multiplyScalar(.45);
  for(let r=0;r<=NR;r++)for(let a=0;a<=NA;a++){const u=r/NR,t=a/NA*PI2,x=Math.cos(t)*u*RAD*edge(t),z=Math.sin(t)*u*RAD*edge(t);
    let y=face*th*prof(u),k=base.clone();
    if(cot){const g=groove(x,z);y+=face*(.13*Math.sqrt(g))*prof(u);k=dark.clone().lerp(base,g)}
    k.multiplyScalar(.93+.14*rnd());pos.push(x,y,z);col.push(k.r,k.g,k.b)}
  for(let r=0;r<NR;r++)for(let a=0;a<NA;a++){const p=r*(NA+1)+a,q=p+NA+1;face>0?idx.push(p,p+1,q,p+1,q+1,q):idx.push(p,q,p+1,p+1,q,q+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  return mesh(g,mat(0xffffff,Object.assign({vertexColors:true,side:T.DoubleSide},o)),i,parent);
}
const INS=[.3,.12];
const topY=(x,z,th)=>th*prof(Math.min(1,Math.hypot(x,z)/RAD));
function surfaceVessels(th,iA,iV,parent){
  seed=41;
  const branch=(x,z,dir,len,r,depth,lift,color,i)=>{
    const pts=[];let px=x,pz=z,d=dir;
    for(let s=0;s<=4;s++){pts.push(V(px,topY(px,pz,th)+lift+r*.4,pz));if(s<4){d+=(rnd()-.5)*.55;const nx=px+Math.cos(d)*len/4,nz=pz+Math.sin(d)*len/4;if(Math.hypot(nx,nz)>RAD*.93)break;px=nx;pz=nz}}
    if(pts.length<2)return;tube(pts,r,r*.6,color,i,parent);
    if(depth>0){const e=pts[pts.length-1];[-1,1].forEach(s=>branch(e.x,e.z,d+s*(.45+rnd()*.3),len*.72,r*.6,depth-1,lift,color,i))}
  };
  for(let k=0;k<6;k++)branch(INS[0],INS[1],k*1.047+.1,.72,.06,3,.005,0xc03540,iV);
  for(let k=0;k<6;k++)branch(INS[0],INS[1],k*1.047+.45,.72,.043,3,.055,0x3f6fd0,iA);
}
/* cord: three vessels spiralling inside Wharton jelly */
const flows=[];
function cord(pts,i,parent,jellyI){
  const c=new T.CatmullRomCurve3(pts),N=110,f=c.computeFrenetFrames(N,false),turns=4.5;
  const path=(phase,off)=>Array.from({length:N+1},(_,k)=>{const t=k/N,a=t*turns*PI2+phase;return c.getPointAt(t).addScaledVector(f.normals[k],Math.cos(a)*off).addScaledVector(f.binormals[k],Math.sin(a)*off)});
  const v=path(0,.085),a1=path(2.3,.14),a2=path(3.98,.14);
  tube(v,.11,.11,0xd23a45,i[0],parent);tube(a1,.066,.066,0x3f6fd0,i[1],parent);tube(a2,.066,.066,0x3f6fd0,i[1],parent);
  tube(pts,.27,.25,0xe9ded0,jellyI,parent,{opacity:.34,shininess:90});
  return{v,a1,a2};
}
/* moving dots; dir 1 goes along the path, -1 goes against it */
function flow(path,dir,color,n,r,parent){
  const c=new T.CatmullRomCurve3(path);
  for(let k=0;k<n;k++){const m=new T.Mesh(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({color}));(parent||cur).add(m);flows.push({m,c,dir,o:k/n})}
}
const fetalOpt={opacity:.2,shininess:120,side:T.DoubleSide};
function amnion(y,th,i,parent){const g=discFace(1,th,0xdfeaf0,false,i,parent,fetalOpt);g.position.y=y;g.scale.set(1.03,1,1.03);return g}

/* ---------- views ---------- */
let opt={stream:'all',membrane:true,flow:true,side:'fetal',gap:1};
const VIEWS={
whole:{r:8.4,th:.5,ph:.62,parts:[
 ['Fetal surface (chorionic plate)','Smooth side facing the baby.',[-1.1,.34,.8]],
 ['Umbilical vein','Rich blood to the baby.',[.55,1.55,.2]],
 ['Umbilical arteries','Used blood back to the placenta.',[1.15,2.2,-.3]],
 ["Wharton's jelly",'Soft jelly that protects the vessels.',[.2,1.0,.25]],
 ['Cord insertion','Usually near the centre.',[.3,.55,.12]],
 ['Fetal membranes','Sac around the baby.',[-2.25,.0,.3]],
 ['Maternal surface (cotyledons)','Rough side with 15 to 20 cotyledons.',[.4,-.55,.9]]],
 build(){
  discFace(1,.34,0xa9606c,false,0);discFace(-1,.36,0xb0464f,true,6);
  surfaceVessels(.34,2,1);
  const paths=cord([V(.3,.3,.12),V(.34,.95,.15),V(.75,1.55,.25),V(.55,2.15,-.15),V(1.1,2.3,-.35),V(1.75,2.05,.05)],[1,2],cur,3);
  if(opt.flow){flow(paths.v,1,0xffb4b4,14,.045);flow(paths.a1,-1,0xa9c8ff,10,.035);flow(paths.a2,-1,0xa9c8ff,10,.035)}
  ball(.3,0xd9b9b4,.3,.3,.12,4,cur,{},[1,.45,1]);
  if(opt.membrane){
    amnion(.05,.36,0);
    const g=new T.RingGeometry(1.94,2.6,120,4),p=g.attributes.position;
    for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),d=Math.hypot(x,y),t=Math.atan2(y,x),w=(d-1.94)/.66;p.setXYZ(k,x*edge(t),-w*.35+w*.12*Math.sin(9*t),y*edge(t))}
    g.computeVertexNormals();mesh(g,mat(0xd8c4cc,{opacity:.3,side:T.DoubleSide}),5);
  }
 }},
layers:{r:13.8,th:.35,ph:.2,parts:[
 ['Amnion','Thin innermost membrane.',[-1.6,3.95,.6]],
 ['Umbilical cord','2 arteries and 1 vein, about 50 to 60 cm.',[1.0,2.95,.3]],
 ['Chorionic plate','Cord vessels spread across it.',[-1.7,1.55,.7]],
 ['Stem (anchoring) villi','Thick trunks of the villous tree.',[1.35,.25,.5]],
 ['Terminal villi','Fine tips where exchange happens.',[-1.3,-1.25,.8]],
 ['Intervillous space',"Filled with mother's blood.",[1.75,-2.15,.6]],
 ['Basal plate (decidua basalis)','Side attached to the uterus.',[-1.75,-3.35,.8]],
 ['Spiral arteries',"Pour mother's blood onto the villi.",[.75,-3.2,1.05]]],
 build(){
  const G=[];const lv=(y,k)=>{const g=new T.Group();g.userData={y,k};cur.add(g);G.push(g);return g};
  const am=lv(3.7,0);const a=amnion(0,.3,0,am);a.material.opacity=.42;
  const co=lv(1.6,1);const paths=cord([V(.3,.2,.12),V(.4,.8,.2),V(.9,1.2,.2),V(.55,1.65,-.1),V(1.1,1.95,-.2)],[1,1],co,1);
  if(opt.flow){flow(paths.v,1,0xffb4b4,9,.045,co);flow(paths.a1,-1,0xa9c8ff,7,.035,co);flow(paths.a2,-1,0xa9c8ff,7,.035,co)}
  const cp=lv(1.45,2);discFace(1,.14,0xc98790,false,2,cp);discFace(-1,.1,0xa9606c,false,2,cp);
  const old=cur;surfaceVessels(.14,2,2,cp);
  const st=lv(.45,3),tv=lv(-.85,4);seed=99;
  const tips=[];
  const tree=(p,dx,dz,len,r,depth,g,i)=>{
    const e=V(p.x+dx*len,p.y-len*.75,p.z+dz*len),m=p.clone().lerp(e,.5).add(V((rnd()-.5)*.15,.05,(rnd()-.5)*.15));
    tube([p,m,e],r,r*.65,i===3?0xc4747e:0xd99aa0,i,g);
    if(!depth){tips.push(e);return}
    for(let k=0;k<3;k++){const t=k*2.1+rnd()*1.5;tree(e,Math.cos(t)*.8,Math.sin(t)*.8,len*.66,r*.62,depth-1,g,i)}
  };
  const SP=[[0,0],[1.15,.15],[-1.1,.3],[.2,1.15],[-.15,-1.15],[.95,-.85],[-.85,-.75],[.9,.95],[-.9,1.0]];
  SP.forEach(s=>tree(V(s[0],.65,s[1]),s[0]*.1,s[1]*.1,.6,.11,1,st,3));
  tips.length=0;SP.forEach(s=>tree(V(s[0],.55,s[1]),0,0,.38,.055,2,tv,4));
  const n=tips.length*5,im=new T.InstancedMesh(new T.SphereGeometry(.052,8,6),mat(0xe8a9ae),n),o=new T.Object3D();
  for(let k=0;k<n;k++){const p=tips[Math.floor(k/5)];o.position.set(p.x+(rnd()-.5)*.16,p.y+(rnd()-.5)*.16,p.z+(rnd()-.5)*.16);o.scale.set(1,1+rnd()*.7,1);o.updateMatrix();im.setMatrixAt(k,o.matrix)}
  im.userData.i=4;tv.add(im);pick.push(im);
  const iv=lv(-2.1,5);[1,-1].forEach(f=>discFace(f,.24,0x8d1220,false,5,iv,{opacity:.55,shininess:100}));
  const rbc=new T.SphereGeometry(.055,10,8);
  for(let k=0;k<130;k++){const t=rnd()*PI2,u=Math.sqrt(rnd())*1.85,m=mesh(rbc,mat(0xd8303c),5,iv);m.position.set(Math.cos(t)*u,(rnd()-.5)*.42,Math.sin(t)*u);m.scale.y=.45;m.rotation.set(rnd(),rnd(),rnd());m.userData.bob=rnd()*6}
  const bp=lv(-3.4,6);discFace(1,.16,0xa84a56,true,6,bp);discFace(-1,.2,0x6e2530,false,6,bp);
  [[.75,.75],[-.6,.55],[.55,-.6],[-.9,-.4],[0,.1],[1.3,-.1]].forEach(([x,z],k)=>{
    const pts=Array.from({length:40},(_,j)=>{const t=j/39;return V(x+Math.cos(t*22)*.11,-.4+t*.95,z+Math.sin(t*22)*.11)});
    tube(pts,.04,.035,0xe0424b,7,bp);if(opt.flow)flow(pts,1,0xffd0d0,5,.035,bp);
    tube([V(x+.34,.22,z-.1),V(x+.4,-.1,z-.12),V(x+.55,-.4,z-.2)],.045,.055,0x3f6fd0,6,bp)});
  cur=old;
  anim=t=>{G.forEach(g=>g.position.y=g.userData.y*opt.gap+(g.userData.k===1?.0:0)-(1-opt.gap)*(g.userData.k===1?0:0));
    iv.children.forEach(m=>{if(m.userData.bob!==undefined)m.position.x+=Math.sin(t*1.3+m.userData.bob)*.0009})};
  cur.userData.G=G;
 }},
cord:{r:7.6,th:.55,ph:.3,parts:[
 ['Amniotic epithelium','Outer covering of the cord.',[-1.02,.75,1.02]],
 ["Wharton's jelly",'Soft jelly that protects the vessels.',[-.15,-.72,1.1]],
 ['Umbilical vein','Rich blood to the baby.',[0,.42,1.55]],
 ['Umbilical arteries','Two vessels, deoxygenated blood.',[.55,-.3,1.55]]],
 build(){
  const ring=(ro,ri,len,color,i,x,y,z,o)=>{const s=new T.Shape();s.absarc(0,0,ro,0,PI2,false);if(ri){const h=new T.Path();h.absarc(0,0,ri,0,PI2,true);s.holes.push(h)}
    const m=mesh(new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false,curveSegments:48}),mat(color,o),i);m.position.set(x,y,z-len/2);return m};
  ring(1.3,1.2,2,0xd9a7b0,0,0,0,0);
  const holes=[[0,.42,.5],[-.55,-.3,.34],[.55,-.3,.34]],s=new T.Shape();s.absarc(0,0,1.2,0,PI2,false);
  holes.forEach(h=>{const p=new T.Path();p.absarc(h[0],h[1],h[2],0,PI2,true);s.holes.push(p)});
  const j=mesh(new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:false,curveSegments:48}),mat(0xeaded0),1);j.position.z=-1;
  holes.forEach((h,k)=>{const v=k===0,ri=v?.37:.11,i=v?2:3,z=.3;
    ring(h[2],ri,2.6,v?0xb8404c:0x35569f,i,h[0],h[1],z);
    ring(ri+.025,ri,2.62,v?0xf0b8b8:0xbcd0f5,i,h[0],h[1],z);
    ring(ri,0,2.2,v?0x8d1220:0x14285c,i,h[0],h[1],0);
    if(opt.flow){const p=[V(h[0],h[1],v?1.65:2.25),V(h[0],h[1],v?2.25:1.65)];flow([p[0],p[1]],1,v?0xff8f96:0x8fb4ff,5,v?.09:.045)}});
 }},
 journey:{r:7.5,th:.12,ph:.05,parts:[],build(){buildJourney()}},
 circuit:{r:15.4,th:.12,ph:.04,parts:[
 ["Mother's blood (uterine vessels)","Brings oxygen and food. Never mixes with the baby's blood.",[-.55,-5.55,.3]],
 ['Placenta',"Works as the baby's lung, gut and kidney.",[-2.05,-4.3,.6]],
 ['Umbilical vein','One wide vein, oxygen-rich.',[-.55,-3.1,1.05]],
 ['Liver and ductus venosus','Part of the blood skips the liver.',[-1.2,-.55,.65]],
 ['Heart and foramen ovale','Rich blood crosses to the left side.',[-.55,1.15,.85]],
 ['Brain','Gets the better oxygenated blood.',[0,4.45,1.0]],
 ['Lungs and ductus arteriosus','Lungs are fluid-filled, so most blood skips them.',[1.55,1.7,.55]],
 ['Gut','Not used for feeding before birth.',[.95,-1.55,.45]],
 ['Kidneys and bladder','Urine goes into the amniotic fluid.',[1.15,-.95,-.3]],
 ['Umbilical arteries','Two thick-walled arteries.',[.55,-3.2,.95]]],
 build(){
  seed=23;
  const see=(o)=>({opacity:o,side:T.DoubleSide,shininess:70});
  /* lumpy solid used for brain, lungs, liver, kidneys */
  const organ=(c,pos,sc,i,fn,o)=>{const g=new T.SphereGeometry(1,64,48),p=g.attributes.position,v=V(0,0,0);
    for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);v.multiplyScalar(fn?fn(v):1);p.setXYZ(k,v.x*sc[0],v.y*sc[1],v.z*sc[2])}
    g.computeVertexNormals();const m=mesh(g,mat(c,o),i);m.position.set(...pos);return m};
  /* brain */
  const gyri=v=>1+.055*Math.sin(13*v.x+3*Math.sin(9*v.y))*Math.sin(12*v.y+3*Math.sin(8*v.z))+.04*Math.sin(15*v.z+4*v.x);
  [-.5,.5].forEach(x=>organ(0xe0a95a,[x,4.35,0],[.56,.78,.9],5,gyri,see(.72)));
  organ(0xc07a48,[0,3.65,-.5],[.62,.32,.4],5,v=>1+.05*Math.sin(30*v.y),see(.8));
  tube([V(0,4.0,-.2),V(0,3.6,-.2),V(0,3.15,-.3)],.2,.11,0xc9885a,5,cur,see(.75));
  /* heart: four chambers in a thin sac */
  ball(.36,0x7a5bb0,-.36,1.45,.08,4,cur,see(.6));ball(.34,0xb04a78,.34,1.55,-.08,4,cur,see(.6));
  ball(.42,0x6b62b8,-.22,.9,.3,4,cur,see(.6),[1,1.2,.9]);ball(.45,0xc0455f,.34,.88,.08,4,cur,see(.6),[1,1.25,.9]);
  organ(0xd88a8a,[0,1.15,.08],[.82,.95,.68],4,v=>v.y<0?1+v.y*.14:1,see(.16));
  const fo=mesh(new T.TorusGeometry(.14,.035,10,24),mat(0xffd27a),4);fo.position.set(0,1.5,.05);fo.rotation.y=1.57;
  /* lungs, liver, gut, kidneys, bladder */
  [-1,1].forEach(x=>organ(0xd9a7b4,[x*1.45,1.4,-.15],[.55,1.0,.55],6,v=>(1-.22*Math.max(0,-x*v.x))*(1-.14*v.y)*(1+.02*Math.sin(16*v.x)*Math.sin(16*v.y)),see(.3)));
  organ(0x9b4a3c,[-.62,-.55,.05],[1.25,.62,.62],3,v=>1+.28*Math.max(0,-v.x)*(1-v.y*v.y)-.18*Math.max(0,v.x),see(.42));
  const gut=[];for(let k=0;k<=90;k++){const t=k/90;gut.push(V(.55+.42*Math.sin(t*31),-1.15-t*1.05+.12*Math.sin(t*63),.12+.28*Math.cos(t*31)))}
  tube(gut,.095,.095,0xd99a86,7,cur,see(.6));
  [-1,1].forEach(x=>organ(0x8e3b34,[x*.9,-1.0,-.55],[.24,.42,.22],8,v=>1-.3*Math.max(0,-x*v.x)*(1-v.y*v.y),see(.8)));
  ball(.3,0xd8c66a,0,-2.55,.15,8,cur,see(.6),[1,.85,.9]);
  /* placenta with chorionic vessels and villous surface */
  const pl=new T.Group();pl.position.set(-1.0,-4.55,0);pl.scale.setScalar(.62);cur.add(pl);
  const keep=cur;cur=pl;discFace(1,.3,0xb8606c,false,1);discFace(-1,.34,0x97303c,true,1);surfaceVessels(.3,1,1,pl);cur=keep;seed=31;
  /* vessels */
  const P=a=>a.map(q=>V(...q));
  const vs=(a,r,c,i,o)=>{const pts=P(a);tube(pts,r,r,c,i,cur,o);return pts};
  const RICH=0xe0343f,MIX=0xa8479c,LOW=0x3f6fd0,glass={opacity:.62,shininess:90};
  const mArt=vs([[1.6,-6.1,0],[.5,-6.0,.1],[-.5,-5.55,.1],[-1.0,-4.9,.05],[-1.05,-4.62,0]],.11,RICH,0,glass);
  const mVein=vs([[-1.35,-4.65,0],[-1.6,-5.1,0],[-2.0,-5.75,0],[-2.6,-6.0,0]],.12,LOW,0,glass);
  const uv=vs([[-.85,-4.3,.1],[-.75,-3.75,.55],[-.25,-3.2,1.0],[-.3,-2.6,.95],[-.12,-2.1,.75],[-.3,-1.35,.55],[-.55,-.7,.4]],.1,RICH,2,glass);
  const dv=vs([[-.55,-.7,.4],[-.42,-.35,.3],[-.32,-.02,.1]],.07,RICH,3,glass);
  [[[-.55,-.7,.4],[-1.05,-.55,.25],[-1.55,-.6,.1]],[[-.55,-.7,.4],[-.9,-.3,.2],[-1.25,-.2,.05]],[[-.55,-.7,.4],[-.15,-.55,.3],[.2,-.45,.1]]].forEach(a=>vs(a,.035,MIX,3,glass));
  const hv=vs([[-1.25,-.35,.05],[-.75,-.2,.05],[-.32,-.02,.1]],.045,MIX,3,glass);
  const ivcLow=vs([[-.3,-2.35,-.3],[-.34,-1.2,-.25],[-.32,-.02,.1]],.11,LOW,3,glass);
  const ivc=vs([[-.32,-.02,.1],[-.36,.6,.08],[-.38,1.35,.1]],.13,0xc43a60,4,glass);
  const fop=vs([[-.38,1.35,.1],[0,1.5,.05],[.34,1.55,-.05]],.09,RICH,4,glass);
  const lv=vs([[.34,1.55,-.05],[.36,1.05,.05],[.32,.75,.1],[.1,1.2,0],[.02,2.05,.1]],.1,RICH,4,glass);
  const arch=vs([[.02,2.05,.1],[.04,2.45,.05],[.28,2.5,-.2],[.38,2.15,-.45]],.12,MIX,4,glass);
  const car=[-1,1].map(x=>vs([[.04,2.4,.05],[x*.28,2.85,.05],[x*.3,3.35,.05],[x*.42,3.9,.3],[x*.52,4.6,.35]],.06,MIX,5,glass));
  [-1,1].forEach(x=>{vs([[x*.3,3.9,.3],[x*.75,4.15,.5],[x*.85,4.55,.3]],.028,MIX,5);vs([[x*.3,3.75,.2],[x*.55,4.2,-.45],[x*.4,4.8,-.4]],.028,MIX,5)});
  const svc=vs([[0,4.75,-.25],[-.12,3.9,-.35],[-.45,3.1,-.15],[-.55,2.3,0],[-.4,1.5,.1]],.1,LOW,5,glass);
  const rv=vs([[-.4,1.5,.1],[-.34,.95,.35],[-.15,.72,.45],[-.1,1.3,.55],[-.02,1.95,.42]],.1,0x5a5fc4,4,glass);
  const da=vs([[-.02,1.95,.42],[.18,2.18,.1],[.38,1.95,-.45]],.085,0x7a52b4,6,glass);
  const desc=vs([[.38,2.15,-.45],[.38,1.3,-.55],[.22,.1,-.55],[.14,-1.2,-.45],[.12,-2.1,-.3]],.11,0x8a4aa6,6,glass);
  [-1,1].forEach(x=>{vs([[-.02,1.95,.42],[x*.55,1.85,.2],[x*1.2,1.55,0]],.05,LOW,6,glass);vs([[x*1.25,1.25,.05],[x*.8,1.35,-.15],[.34,1.55,-.1]],.04,MIX,6,glass);
    vs([[x*1.2,1.55,0],[x*1.65,1.9,-.1]],.025,LOW,6);vs([[x*1.2,1.55,0],[x*1.6,1.0,-.1]],.025,LOW,6);
    vs([[.14,-.85,-.5],[x*.45,-.95,-.55],[x*.72,-1.0,-.55]],.04,MIX,8,glass);vs([[x*.72,-1.1,-.5],[x*.4,-1.2,-.4],[-.32,-.9,-.25]],.04,LOW,8,glass)});
  vs([[.14,-1.2,-.4],[.35,-1.4,-.1],[.55,-1.55,.2]],.04,MIX,7,glass);
  vs([[.55,-1.6,.25],[.2,-1.15,.3],[-.2,-.8,.3],[-.55,-.7,.4]],.06,LOW,7,glass);
  const ure=[-1,1].map(x=>vs([[x*.8,-1.25,-.5],[x*.55,-1.9,-.35],[x*.2,-2.5,0]],.025,0xd8c66a,8));
  const um=[-1,1].map(x=>vs([[.12,-2.1,-.3],[x*.5,-2.35,-.15],[x*.4,-2.7,.45],[x*.1,-2.35,.8],[.1,-2.8,1.0],[-.05,-3.3,.9+x*.1],[-.65,-3.8,.55+x*.06],[-1.1,-4.25,.12]],.05,LOW,9,glass));
  tube(P([[-.12,-2.15,.75],[-.3,-2.65,.95],[-.2,-3.2,.98],[-.72,-3.78,.56],[-.95,-4.28,.12]]),.24,.24,0xe9ded0,2,cur,{opacity:.2,shininess:90});
  /* what travels where */
  const SP=.75,run=(path,color,size,every)=>{const c=new T.CatmullRomCurve3(path),L=c.getLength(),n=Math.max(2,Math.round(L/every));
    for(let k=0;k<n;k++){const m=new T.Mesh(new T.SphereGeometry(size,10,8),new T.MeshBasicMaterial({color,depthTest:false,transparent:true,opacity:.95}));m.renderOrder=3;cur.add(m);flows.push({m,c,dir:1,o:k/n,s:SP/L})}};
  const J=(...a)=>a.reduce((o,x)=>o.concat(o.length&&o[o.length-1].distanceTo(x[0])<.05?x.slice(1):x),[]);
  const R_=a=>a.slice().reverse(),want=k=>opt.stream==='all'||opt.stream===k;
  const toHeart=J(uv,dv,ivc,fop,lv);
  if(want('oxygen')){const c=0xff5a5f;run(J(mArt,uv),c,.07,.75);run(toHeart.slice(uv.length-1),c,.07,.75);run(car[0],c,.07,.75);run(car[1],c,.07,.75);run(arch,c,.07,.75)}
  if(want('food')){const c=0xffd23f,off=a=>a.map(v=>v.clone().add(V(.06,.03,.08)));run(off(J(mArt,uv)),c,.062,.9);run(off(toHeart.slice(uv.length-1)),c,.062,.9);run(off(car[1]),c,.062,.9);run(off([V(-.55,-.7,.4),V(-1.05,-.55,.25),V(-1.55,-.6,.1)]),c,.062,.5)}
  if(want('waste')){const c=0x5fe0ff;run(svc,c,.062,.8);run(J(rv,da,desc),c,.062,.8);um.forEach(u=>run(J(u,R_(uv).slice(-1),mVein),c,.062,.85));ure.forEach(u=>run(u,0xf2e28a,.045,.5))}
  if(want('signals')){const c=0xd58cff,off=a=>a.map(v=>v.clone().add(V(-.09,-.02,.06)));run(off(mVein),c,.075,.55);run(off(J(uv,dv,ivc)),c,.075,1.0)}
  const cor=vs([[.02,2.05,.1],[.2,1.85,.45],[.42,1.45,.78],[.46,1.0,.78],[.34,.55,.62]],.035,RICH,4);
  cur.userData.paths={mArt,mVein,uv,dv,ivc,fop,lv,arch,car,svc,rv,da,desc,um,cor,R_,J};
  const names=[['Brain',0,5.4,0],['Lungs',-1.9,2.4,0],['Heart',.95,.55,.6],['Liver',-1.75,-1.15,.3],['Gut',1.25,-2.05,.3],['Kidney',-1.65,-1.75,-.3],['Placenta',-2.2,-5.1,0]];
  lab(names);
 }},
 villus:{r:11,th:.35,ph:.12,parts:[
 ['Syncytiotrophoblast','Outer layer with microvilli. Makes hormones.',[-1.3,1.0,.25]],
 ['Cytotrophoblast','Cells that renew the outer layer.',[-.85,-.35,-.55]],
 ['Villous stroma','Loose connective tissue.',[.15,-1.45,-.75]],
 ['Fetal capillary loops','Pick up oxygen and leave red.',[.55,1.15,.35]],
 ['Hofbauer cell','Fetal macrophage.',[-.55,-.95,.15]],
 ['Maternal blood','Flows around the villus.',[2.35,.2,.3]],
 ['Syncytial knot','Cluster of nuclei, more near term.',[1.32,-.55,-.45]]],
 build(){
  seed=5;
  const lump=(y,a)=>1+.06*Math.sin(3*a+y*2.3)+.045*Math.sin(y*4.1+a*2);
  /* villus outline from base to rounded tip */
  const prof2=[[.75,-2.9],[.82,-2.3],[1.05,-1.6],[1.38,-.8],[1.5,0],[1.42,.8],[1.15,1.5],[.72,2.02],[.3,2.26],[.001,2.32]];
  const curve=new T.SplineCurve(prof2.map(p=>new T.Vector2(...p))),O=curve.getPoints(44);
  const A0=.95,A1=PI2-.95; /* wedge facing the viewer is cut away */
  const at=(p,a,d)=>{const r=Math.max(0,p.x-d)*lump(p.y,a);return V(Math.sin(a)*r,p.y-(p.y>1.5?d*.6:0),Math.cos(a)*r)};
  const grid=(na,nb,f,color,i,o)=>{const pos=[],idx=[];for(let a=0;a<=na;a++)for(let b=0;b<=nb;b++){const q=f(a/na,b/nb);pos.push(q.x,q.y,q.z)}
    for(let a=0;a<na;a++)for(let b=0;b<nb;b++){const k=a*(nb+1)+b,l=k+nb+1;idx.push(k,l,k+1,k+1,l,l+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    return mesh(g,mat(color,Object.assign({side:T.DoubleSide},o)),i)};
  const sh=(d,color,i,o)=>grid(90,O.length-1,(u,v)=>at(O[Math.round(v*(O.length-1))],A0+(A1-A0)*u,d),color,i,o);
  sh(0,0x9b5c99,0);sh(.17,0xb474ae,0);sh(.3,0xe9c3c2,2);
  [A0,A1].forEach(a=>{grid(1,O.length-1,(u,v)=>at(O[Math.round(v*(O.length-1))],a,.17*u),0xc58cc0,0);grid(1,O.length-1,(u,v)=>at(O[Math.round(v*(O.length-1))],a,.17+.13*u),0xf3d9d6,2)});
  /* microvilli brush border */
  const nm=2200,mv=new T.InstancedMesh(new T.CylinderGeometry(.011,.015,.11,4),mat(0xc885c4),nm),o=new T.Object3D(),up=V(0,1,0);
  for(let k=0;k<nm;k++){const p=O[2+Math.floor(rnd()*(O.length-3))],a=A0+rnd()*(A1-A0),q=at(p,a,-.045),n=V(q.x,p.y>1.3?(p.y-1.3)*1.3:0,q.z).normalize();o.position.copy(q);o.quaternion.setFromUnitVectors(up,n);o.updateMatrix();mv.setMatrixAt(k,o.matrix)}
  mv.userData.i=0;cur.add(mv);pick.push(mv);
  /* cytotrophoblast cells and their nuclei */
  for(let j=0;j<9;j++)for(let k=0;k<9;k++){if(rnd()<.3)continue;const p=O[5+j*4],a=A0+.2+(A1-A0-.4)*(k+(j%2)*.5)/9,q=at(p,a,.36);
    const c=ball(.15,0xd58fd0,q.x,q.y,q.z,1,cur,{},[1,1,.5]);c.lookAt(0,q.y,0);const n=at(p,a,.45);ball(.06,0x552660,n.x,n.y,n.z,1)}
  [A0,A1].forEach(a=>[10,17,25,33].forEach(k=>{const q=at(O[k],a,.25);ball(.1,0xd58fd0,q.x,q.y,q.z,1,cur,{},[1,1.4,1]);ball(.042,0x552660,q.x*1.03,q.y,q.z*1.03+.03,1)}));
  [[14,1.7],[22,3.5],[30,4.6],[12,4.0]].forEach(([k,a])=>{const q=at(O[k],a,-.02);for(let j=0;j<7;j++)ball(.09,0x6d3570,q.x+(rnd()-.5)*.22,q.y+(rnd()-.5)*.28,q.z+(rnd()-.5)*.22,6)});
  /* stroma fibres */
  for(let k=0;k<70;k++){const a=rnd()*PI2,u=Math.sqrt(rnd())*.8,y=-2+rnd()*3.3,q=V(Math.sin(a)*u,y,Math.cos(a)*u-.2);tube([q,q.clone().add(V((rnd()-.5)*.35,(rnd()-.5)*.35,(rnd()-.5)*.35))],.012,.008,0xcf9a9a,2)}
  /* fetal vessels: arteriole up, coiled sinusoids, venule down */
  const art=[V(-.28,-3.3,0),V(-.3,-2,.05),V(-.45,-1,.05),V(-.4,-.2,0)],vein=[V(.4,-.2,0),V(.45,-1,.05),V(.3,-2,.05),V(.28,-3.3,0)];
  tube(art,.15,.11,0x3f6fd0,3);tube(vein,.12,.17,0xd8303c,3);
  [[.0,1],[2.1,-1],[4.2,1]].forEach(([ph0,sg],j)=>{const pts=[art[3]];for(let k=1;k<40;k++){const t=k/40,env=Math.sin(Math.PI*t),a=ph0+t*11*sg,r=.25+.72*env+(k%2)*.02;
      pts.push(V(-.4+.8*t+Math.cos(a)*r*.55*env,-.2+env*(1.35+j*.12)+.22*Math.sin(a*1.7),Math.sin(a)*r*.8*env-.05))}
    pts.push(vein[0]);const h=pts.length>>1;tube(pts.slice(0,h+1),.085,.085,0x5a62c8,3,cur,{opacity:.8});tube(pts.slice(h),.085,.085,0xc8424f,3,cur,{opacity:.8});
    if(opt.flow){const c=new T.CatmullRomCurve3(art.slice(0,3).concat(pts,vein.slice(1))),L=c.getLength();for(let k=0;k<16;k++){const m=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:0xffc2c6,depthTest:false,transparent:true,opacity:.85}));m.renderOrder=3;cur.add(m);flows.push({m,c,dir:1,o:k/16,s:.9/L})}}});
  ball(.27,0xb9a35a,-.55,-.95,.1,4,cur,{},[1.15,1,.9]);ball(.1,0x6d5a24,-.5,-.9,.34,4);
  for(let k=0;k<9;k++){const a=k*.7;ball(.07,0xd8c27a,-.55+Math.cos(a)*.3,-.95+Math.sin(a)*.27,.1,4)}
  /* neighbouring villus buds and the stem */
  tube([V(0,-2.7,0),V(0,-3.3,0),V(-.1,-4,-.2)],.74,.9,0x9b5c99,0,cur,{opacity:.35});
  [[[-.7,-2.6,-.3],[-1.7,-2.0,-.8],[-2.2,-1.0,-1.1],.42],[[.7,-2.7,-.3],[1.8,-2.3,-.9],[2.3,-1.4,-1.3],.38],[[-.2,-2.8,-.7],[-.4,-1.6,-1.9],[.1,-.2,-2.1],.4]].forEach(([a,b,c,r])=>{tube([V(...a),V(...b),V(...c)],r*.8,r,0x8f548e,0);ball(r,0x8f548e,...c,0)});
  /* maternal red cells circulating around */
  const disc=new T.SphereGeometry(.13,14,10),red=[];
  for(let k=0;k<90;k++){const m=mesh(disc,mat(0xc4232f),5);m.scale.z=.45;m.userData.o={a:rnd()*PI2,r:1.95+rnd()*.75,y:-2.6+rnd()*5.4,v:.12+rnd()*.14};red.push(m)}
  anim=t=>red.forEach(m=>{const q=m.userData.o,a=q.a+(opt.flow?t*q.v:0);m.position.set(Math.sin(a)*q.r,q.y+.1*Math.sin(a*3),Math.cos(a)*q.r*(Math.cos(a)>0?1.08:1));if(Math.cos(a)>.6&&Math.abs(q.y)<1.8)m.position.x+=m.position.x<0?-1:1;m.rotation.set(a,a*1.7,0)});
  anim(0);
  if(opt.flow)[[1.2,1.9],[.3,1.5],[-.6,4.4],[1.3,4.6],[.2,3.2]].forEach(([y,a])=>{const out=V(Math.sin(a)*2.2,y,Math.cos(a)*2.2),inn=V(Math.sin(a)*.55,y*.8,Math.cos(a)*.55),up_=V(0,.14,0);
    flow([out.clone().add(up_),inn.clone().add(up_)],1,0xff6b73,4,.06);flow([out.clone().sub(up_),inn.clone().sub(up_)],-1,0x6fa0ff,4,.06)});
 }}
};

/* ---------- journey: keyframed path of one thing, step by step ---------- */
const DEST={brain:['Brain',0xff5a5f],heart:['Heart',0xff8a5c],food:['Food',0xffd23f],waste:['Waste',0x5fe0ff],signals:['Hormone',0xd58cff]};
const jr={to:'brain',p:0,play:true,legs:[]};
function legsFor(to,q){
  const {mArt,mVein,uv,dv,ivc,fop,lv,arch,car,svc,rv,da,desc,um,cor,R_,J}=q,v=(x,y,z)=>V(x,y,z);
  const cross=[mArt[mArt.length-1],v(-1,-4.45,.05),uv[0]],liverIn=uv.slice(4);
  const supply=[[mArt,"Mother's blood",'Starts in the mother'],[cross,'Placenta','Crosses to baby blood'],[uv.slice(0,5),'Umbilical vein','Travels up the cord']];
  const toHeart=[[ivc,'Inferior vena cava','Up to the heart'],[J(fop,lv.slice(0,3)),'Foramen ovale','Right side to left side'],[J(lv.slice(2),arch.slice(0,2)),'Aorta','Heart pumps it out']];
  const toBrain=[car[1],'Brain','Delivered to the brain'],viaDuct=[J(liverIn,dv),'Ductus venosus','Skips past the liver'];
  if(to==='brain')return[...supply,viaDuct,...toHeart,toBrain];
  if(to==='heart')return[...supply,viaDuct,...toHeart,[cor,'Coronary artery','Feeds the heart muscle']];
  if(to==='food')return[...supply,[J(liverIn,[v(-.55,-.7,.4),v(-1.05,-.55,.25),v(-1.55,-.6,.1)]),'Liver','Liver takes food first'],
    [J([v(-1.55,-.6,.1),v(-1.05,-.55,.25),v(-.55,-.7,.4)],dv),'Ductus venosus','Rest moves on'],...toHeart,[desc,'Whole body','Food for every organ']];
  if(to==='waste')return[[R_(car[1]),'Brain','Cells make waste'],[svc,'Superior vena cava','Back to the heart'],[rv,'Right ventricle','Pumped out again'],
    [da,'Ductus arteriosus','Skips the lungs'],[desc.slice(1),'Aorta','Down the body'],[um[0],'Umbilical artery','Out through the cord'],
    [[um[0][um[0].length-1],v(-1,-4.45,.05),mVein[0]],'Placenta','Crosses to the mother'],[mVein,"Mother's vein",'Mother removes it']];
  return[[[uv[0],v(-1,-4.45,.05),mVein[0]],'Placenta','Makes hormones'],[mVein,"Mother's body",'Most go to the mother'],
    [uv.slice(0,5),'Umbilical vein','Some go to the baby'],viaDuct,...toHeart,[car[1],'Baby brain','Sent by blood, not nerves']];
}
function buildJourney(){
  const keep=opt.stream;opt.stream='none';VIEWS.circuit.build();opt.stream=keep;
  const col=DEST[jr.to][1];
  jr.legs=legsFor(jr.to,cur.userData.paths).map(([pts,name,line])=>({c:new T.CatmullRomCurve3(pts),name,line}));
  const top=o=>new T.MeshBasicMaterial(Object.assign({color:col,depthTest:false,depthWrite:false,transparent:true},o));
  const trail=jr.legs.map(l=>{const g=new T.TubeGeometry(l.c,60,.05,6,false),m=new T.Mesh(g,top({opacity:.85}));m.renderOrder=3;cur.add(m);return g});
  const ball_=(r,o)=>{const m=new T.Mesh(new T.SphereGeometry(r,18,14),top(o));m.renderOrder=5;cur.add(m);return m};
  const core=ball_(.13,{color:0xffffff}),halo=ball_(.27,{opacity:.55,blending:T.AdditiveBlending});
  let first=true,shown=-1;
  anim=(t,dt)=>{const n=jr.legs.length;if(jr.play){jr.p+=dt/2.4;if(jr.p>=n){jr.p=n;jr.play=false;playIcon()}}
    const i=Math.min(n-1,Math.floor(jr.p)),f=Math.min(1,jr.p-i),pos=jr.legs[i].c.getPointAt(f);
    core.position.copy(pos);halo.position.copy(pos);halo.scale.setScalar(1+.25*Math.sin(t*6));
    trail.forEach((g,k)=>g.setDrawRange(0,k<i?g.index.count:k>i?0:Math.floor(f*60)*36));
    target.lerp(pos,first?1:1-Math.exp(-dt*5));first=false;
    const s=$('#scrub');if(s)s.value=jr.p;if(shown!==i){shown=i;caption(i)}};
}
function caption(i){const l=jr.legs[i];if(l)$('#info').innerHTML='<b><i>'+(i+1)+'/'+jr.legs.length+'</i> '+l.name+'</b>'+l.line}
function playIcon(){const b=$('#pp');if(b){b.innerHTML=svg(IC[jr.play?'pause':'play']);b.setAttribute('aria-label',jr.play?'Pause':'Play')}}
function player(){const n=jr.legs.length,c=$('#chips');
  c.innerHTML='<button class="round" id="pv" aria-label="Previous step">'+svg(IC.prev)+'</button><button class="round main" id="pp"></button><button class="round" id="nx" aria-label="Next step">'+svg(IC.next)+'</button>'+
   '<div class="track"><div class="keys">'+Array.from({length:n+1},(_,k)=>'<i style="left:'+k/n*100+'%"></i>').join('')+'</div><input id="scrub" type="range" min="0" max="'+n+'" step="0.01" value="'+jr.p+'" aria-label="Timeline"></div>';
  playIcon();
  const go=p=>{jr.p=Math.max(0,Math.min(n,p));jr.play=false;playIcon()};
  $('#pp').onclick=()=>{if(jr.p>=n)jr.p=0;jr.play=!jr.play;playIcon()};
  $('#pv').onclick=()=>go(Math.ceil(jr.p)-1);$('#nx').onclick=()=>go(Math.floor(jr.p)+1);
  $('#scrub').oninput=e=>go(+e.target.value)}

/* ---------- ui ---------- */
function lab(a){a.forEach(([t,x,y,z])=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='600 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#05090d';g.strokeText(t,128,32);g.fillStyle='#eaf2f3';g.fillText(t,128,32);
  const m=new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}),sp=new T.Sprite(m);sp.scale.set(1.7,.425,1);sp.position.set(x,y,z);sp.renderOrder=4;cur.add(sp)})}
let view='journey',th=0,ph=0,r=10,tth=0,tph=0,tr=10;const target=V(0,0,0);
const fit=base=>base*Math.max(1,.78/C.aspect);
function home(){const d=VIEWS[view];tth=d.th;tph=d.ph;tr=fit(view==='layers'?d.r*(.62+.38*opt.gap):d.r);target.set(0,view==='whole'?.6:view==='layers'?.1:view==='circuit'?-.3:view==='villus'?-.3:0,0);if(view==='whole'&&opt.side==='maternal'){tph=-1.25;target.y=0;tth=0}}
function select(i){sel=i;const p=VIEWS[view].parts;
  if(view==='journey')return;
  $('#info').innerHTML=i<0?(view==='circuit'?'<b>'+STREAMS[opt.stream][0]+'</b>'+STREAMS[opt.stream][1]:'<b>Tap a number</b>Schematic model, not to scale.'):'<b>'+(i+1)+'. '+p[i][0]+'</b>'+p[i][1];
  document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));
  cur.traverse(m=>{if(m.material&&m.material.emissive)m.material.emissive.setHex(i>=0&&m.userData.i===i&&!(view==='whole'&&i===6)?0x3a3412:0)})}
const STREAMS={all:['All','Red oxygen, yellow food, blue waste, purple hormone.'],oxygen:['Oxygen','From mother to baby brain.'],
 food:['Food','To the liver first, then the body.'],waste:['Waste','From baby to mother.'],signals:['Hormone','Placenta to mother and baby.']};
function tools(){const t=$('#tools');let h=btn('fl','flow','Flow','aria-pressed="'+opt.flow+'"');
  if(view==='journey')h=Object.keys(DEST).map(k=>btn('',k==='food'?'food':k,DEST[k][0],'data-j="'+k+'" aria-pressed="'+(jr.to===k)+'"')).join('');
  if(view==='circuit')h=Object.keys(STREAMS).map(k=>btn('',k,STREAMS[k][0],'data-s="'+k+'" aria-pressed="'+(opt.stream===k)+'"')).join('');
  if(view==='whole')h+=btn('mb','membrane','Sac','aria-pressed="'+opt.membrane+'"')+btn('sd','flip','Flip');
  if(view==='layers')h+='<input id="gap" type="range" min="0.3" max="1" step="0.01" value="'+opt.gap+'" aria-label="Separate layers">';
  t.innerHTML=h;
  t.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{jr.to=b.dataset.j;jr.p=0;jr.play=true;show('journey')});
  t.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{opt.stream=b.dataset.s;show(view,true);select(-1)});
  if($('#fl'))$('#fl').onclick=()=>{opt.flow=!opt.flow;show(view,true)};
  if($('#mb'))$('#mb').onclick=()=>{opt.membrane=!opt.membrane;show(view,true)};
  if($('#sd'))$('#sd').onclick=()=>{opt.side=opt.side==='fetal'?'maternal':'fetal';tools();home();select(opt.side==='maternal'?6:0)};
  if($('#gap'))$('#gap').oninput=e=>{opt.gap=+e.target.value;tr=fit(VIEWS.layers.r*(.62+.38*opt.gap))}}
function show(v,keep){
  view=v;if(cur){root.remove(cur);cur.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()})}
  cur=new T.Group();root.add(cur);pick=[];flows.length=0;anim=null;seed=7;const holder=cur;VIEWS[v].build();cur=holder;
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
  const p=VIEWS[v].parts;
  $('#chips').innerHTML='';$('#chips').hidden=v!=='journey';
  $('#pins').innerHTML=p.map((x,i)=>'<button class="pin" data-i="'+i+'" aria-label="'+x[0].replace(/"/g,'')+'">'+(i+1)+'</button>').join('');
  if(!keep)opt.side='fetal';tools();if(v==='journey')player();if(!keep){home();th=tth;ph=tph;r=tr;select(-1)}else select(sel)}
const choose=i=>select(sel===i?-1:i);
$('#pins').onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(+b.dataset.i)};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){opt.gap=1;show(b.dataset.v)}};
const zoom=f=>tr=Math.max(3,Math.min(34,tr*f));
$('#zi').onclick=()=>zoom(.82);$('#zo').onclick=()=>zoom(1.22);$('#rs').onclick=()=>{opt.side='fetal';tools();home()};
const el=R.domElement,pt=new Map();let moved=0,pd=0;const ray=new T.Raycaster();
const pinch=()=>{const a=[...pt.values()];return a.length<2?0:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])};
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)moved=0;pd=pinch()};
el.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(pt.size===1){tth-=dx*.01;tph=Math.max(-1.45,Math.min(1.45,tph+dy*.01))}else{const d=pinch();if(pd&&d)zoom(pd/d);pd=d}};
el.onpointerup=el.onpointercancel=e=>{if(e.type==='pointerup'&&pt.size===1&&moved<8&&view!=='journey'){const b=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},C);
  const hits=ray.intersectObjects(pick),h=hits.find(h=>!h.object.material.transparent)||hits[0];select(h?h.object.userData.i:-1)}pt.delete(e.pointerId);pd=pinch()};
el.addEventListener('wheel',e=>{e.preventDefault();zoom(1+e.deltaY*.001)},{passive:false});
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()}
new ResizeObserver(()=>{size();home()}).observe(stage);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;if(still)jr.play=false;
let last=0;
function loop(ms){requestAnimationFrame(loop);const t=ms/1000,k=.14,dt=Math.min(.05,t-last);last=t;th+=(tth-th)*k;ph+=(tph-ph)*k;r+=(tr-r)*k;
  C.position.set(target.x+r*Math.sin(th)*Math.cos(ph),target.y+r*Math.sin(ph),target.z+r*Math.cos(th)*Math.cos(ph));C.lookAt(target);
  anim&&anim(t,dt);
  flows.forEach(f=>{const u=((f.o+(still?0:t*(f.s||.12)))%1+1)%1;f.m.position.copy(f.c.getPointAt(f.dir>0?u:1-u))});
  R.render(S,C);
  const w=stage.clientWidth,h=stage.clientHeight,gk=view==='layers';
  document.querySelectorAll('.pin').forEach(b=>{const i=+b.dataset.i,a=VIEWS[view].parts[i][2],v=V(...a);
    if(gk)v.y*=opt.gap;v.project(C);
    const hide=(view==='whole'&&((i===6)!==(ph<-.15))&&(i===6||ph<-.15))||(view==='whole'&&i===5&&!opt.membrane);
    b.hidden=hide||v.z>1;b.style.left=(v.x+1)/2*w+'px';b.style.top=(1-v.y)/2*h+'px'})}
size();document.querySelectorAll('[data-ic]').forEach(b=>b.insertAdjacentHTML('afterbegin',svg(IC[b.dataset.ic])));
const close=()=>parent.postMessage({type:'placenta:close'},location.origin);
if(EMBED){document.body.classList.add('embed');$('#x').hidden=false;$('#x').onclick=close;addEventListener('keydown',e=>{e.key==='Escape'&&close()})}
size();show('journey');requestAnimationFrame(loop);
window.__preview={show,select,opt,home};
})();
