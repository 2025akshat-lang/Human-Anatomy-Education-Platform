/* Human Atlas - EYE module: eye-retina.js  (v2: + fovea/FAZ, retinal circulation, visual cycle, adaptation, colour vision, acuity/field, retinal + optic nerve diseases, lesion field defects) */
(()=>{const {T,V3,EYX,RN,fx,part}=window.AtlasDetail;
{
const k01=x=>Math.max(0,Math.min(1,x));
const IP=(a,x)=>{if(x<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(x<=a[i][0]){const t=(x-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*t}return a[a.length-1][1]},
 GS=(w,m,s)=>Math.exp(-Math.pow((w-m)/s,2)),WX=w=>-2.3+(w-400)/300*4.6,
 WL=w=>{let r=0,g=0,b=0;if(w<440){r=-(w-440)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=-(w-510)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=-(w-645)/65}else r=1;return [r,g,b]},
 HX=a=>(Math.round(k01(a[0])*255)<<16)|(Math.round(k01(a[1])*255)<<8)|Math.round(k01(a[2])*255);
/* ---------- RETINA: layers (light enters from the TOP, goes through everything) ---------- */
EYX.N.retina=['Retina',c=>{
 const {ad,tb,sp,bx,cy,dc,lb,txt}=c,
  PV=part('Vitreous','Vitreous gel sits on the inner limiting membrane. Light enters the retina from here.',1),
  PIL=part('Inner limiting membrane (ILM)','Basement membrane formed by Muller-cell end-feet: boundary between retina and vitreous. Peeled during macular-hole surgery.',1),
  PN=part('RNFL (nerve fibre layer)','Unmyelinated ganglion-cell axons run along the surface to the optic disc, then myelinate behind the lamina cribrosa.',1,'E:fundus'),
  PG=part('GCL: ganglion cells','Output neurons (~1.2 million): fire action potentials. ON and OFF types. Tap for the ON/OFF circuit.',1,'E:onoff'),
  PI=part('IPL (inner plexiform)','Synapses of bipolar, amacrine and ganglion cells. Sublamina b = ON (inner), sublamina a = OFF (outer).',1),
  PB=part('INL: bipolar cells + nuclei','Bipolar cells relay photoreceptor > ganglion (ON/OFF types). INL also holds the nuclei of horizontal, amacrine and Muller cells. Tap for ON/OFF processing.',1,'E:onoff'),
  PHc=part('Horizontal cells','Lateral inhibition (feedback to photoreceptors) gives centre-surround receptive fields and contrast enhancement.',1),
  PAm=part('Amacrine cells','Inhibitory interneurons in the IPL: modulate bipolar-ganglion transmission, direction selectivity, rod pathway (AII amacrine cell).',1),
  PO=part('OPL (outer plexiform)','Photoreceptor terminals synapse onto bipolar + horizontal cells (glutamate).',1),
  PNL=part('ONL: photoreceptor nuclei','Cell bodies of rods and cones.',1),
  PEL=part('Outer limiting membrane (ELM)','Not a true membrane: zonulae adherentes between Muller cells and photoreceptor inner segments; boundary between nuclei and segments.',1),
  PRd=part('Rods','~120 million: dim light, black-white, very sensitive (single photon), absent from the fovea. Tap for the rod cell.',1,'E:photo'),
  PCn=part('Cones','~6 million (L, M, S): colour + fine detail, dense in the fovea. Tap for the photoreceptor.',1,'E:photo'),
  PRp=part('RPE + Bruch + choroid','Retinal pigment epithelium: absorbs light, recycles retinoid (visual cycle), phagocytoses shed disc tips daily, forms the outer blood-retina barrier. Detachment separates retina from the RPE. Tap for the visual cycle.',1,'E:vcycle'),
  PM=part('Muller glia','Radial glial cells: K+ buffering, structural support from ILM to ELM.',1);
 const L=[['VITREOUS',3.2,.5,0x9fd0ff,PV],['ILM',2.92,.04,0xffa0c0,PIL],['RNFL',2.82,.14,0x6fa8e8,PN],['GCL',2.55,.3,0x4a78c8,PG],['IPL',2.0,.7,0x2f4f98,PI],['INL',1.3,.5,0x2a4a8a,PB],['OPL',.85,.14,0x3a5aa8,PO],['ONL',.45,.6,0x243a78,PNL],['ELM',.1,.05,0x8fb8ff,PEL],['IS',-.15,.4,0x2a5a98,PRd],['OS',-.7,.7,0x1f4a88,PRd],['RPE',-1.2,.2,0x8a5a3a,PRp],['CHOROID',-1.55,.4,0x7a2a2a,PRp]];
 L.forEach(a=>bx(0,a[1],-.15,2.7,a[2],.05,a[3],a[4],.35));
 const RX=[-1.2,-.96,-.48,-.24,.24,.48,.96,1.2],CX=[-.72,0,.72];
 RX.forEach(x=>{cy(x,-.15,0,.045,.4,0x6fc4ff,PRd,.9);cy(x,-.7,0,.045,.7,0x4aa8f0,PRd,.9);sp(x,.45,0,.06,.1,.06,0x2b3f7a,PRd,.95);cy(x,.68,0,.008,.4,0x6fa8e8,PRd,.8);sp(x,.88,0,.05,.04,.05,0x6fc4ff,PRd,.95)});
 CX.forEach(x=>{sp(x,-.1,0,.09,.2,.09,0xa78bfa,PCn,.95);ad(new T.CylinderGeometry(.01,.075,.7,16),0x8f6df0,x,-.7,0,{op:.95},PCn);sp(x,.5,0,.09,.13,.09,0x4a3a98,PCn,.95);sp(x,.88,0,.1,.04,.1,0xa78bfa,PCn,.95)});
 [-1.0,-.3,.4,1.0].forEach(x=>{sp(x,1.3,0,.09,.14,.09,0x7fb2ff,PB,.95);tb([[x,1.2,0],[x+(x<0?.1:-.1),.98,0]],.012,0x7fb2ff,PB,.8);tb([[x,1.42,0],[x,2.1,0]],.012,0x7fb2ff,PB,.8)});
 [-.7,.7].forEach(x=>sp(x,.98,0,.2,.04,.07,0x40c8c0,PHc,.95));[-.4,.9].forEach(x=>sp(x,1.62,0,.06,.06,.06,0xc890ff,PAm,.95));
 [-1.2,-.6,0,.6,1.2].forEach(x=>{sp(x,2.55,0,.13,.13,.1,0x8aa0d0,PG,.95);tb([[x,2.62,0],[x,2.82,0],[1.35,2.82,0]],.012,0x8aa0d0,PN,.8);tb([[x,2.45,0],[x,2.1,0]],.01,0x8aa0d0,PG,.7)});
 tb([[-1.1,2.95,0],[-1.1,.1,0]],.02,0xff9fbf,PM,.6);
 for(let i=0;i<8;i++){bx(-1.15+i*.33,-1.2,0,.31,.2,.4,0x8a5a3a,PRp,.92);sp(-1.15+i*.33,-1.12,.2,.025,.025,.025,0x2b1a10,PRp,1)}
 bx(0,-1.2,0,2.7,.02,.3,0xd0c0a0,PRp,.9);
 const HB=[['Fovea + macula (FAZ)','fovea',0xffd24a],['Retinal + choroidal blood supply','retcirc',0xff6a5a],['Retinal diseases','retdis',0xd05050],['Visual cycle','vcycle',0xffa040],['Adaptation + Purkinje','adapt',0x7fb2ff],['Colour vision','colour',0x9fe08a],['Acuity, contrast + field','acuity',0xc8a0ff]];
 HB.forEach((h,i)=>sp(1.85,-1.4+i*.6,0,.1,.1,.1,h[2],part(h[0],'Tap to open: '+h[0]+'.',1,'E:'+h[1]),1));
 const D=[];for(let k=0;k<14;k++)D.push(dc(new T.SphereGeometry(.04,8,6),0xffe36a,-1.2+(k%7)*.4,0,0,{op:1}));
 fx.push(s=>{D.forEach((d,k)=>{const u=((s*.25+k/14)%1);d.position.y=3.5-u*4.3;d.position.x=-1.2+(k%7)*.4+Math.sin(s*2+k)*.04});txt('Light enters from above and passes through all retinal layers to reach the rods and cones (inverted retina).')});
 lb([...L.filter((a,i)=>i!=1&&i!=8).map(a=>[a[0],[-1.55,a[1],.05]]),['ILM',[-2.3,2.95,.05]],['ELM',[-2.3,.1,.05]],...HB.map((h,i)=>[h[0],[3.6,-1.4+i*.6,0]])]);
 return {t:'Retina: 10 layers',s:'Rod/Cone > Bipolar > Ganglion | Points on the side: fovea, circulation, diseases, cycle',rd:6.5,rm:10.5,cam:[0,.03],tg:[.5,.9,0]}}];

/* ---------- FOVEA + MACULA: pit (section) and FAZ (en face) ---------- */
EYX.N.fovea=['Fovea + macula',c=>{
 const {ad,tb,sp,bx,cy,lb,txt}=c,S=[],E=[],s=m=>{S.push(m);return m},e=m=>{E.push(m);return m},CI=r=>new T.CircleGeometry(r,48),RG=(a,b)=>new T.RingGeometry(a,b,48),
  PM=part('Macula lutea','Central retina ~5.5 mm, yellow from xanthophyll (lutein + zeaxanthin: absorb blue light, protect against photo-oxidation). Ganglion cell layer is 2+ cells thick. Parts: foveola 0.35 mm, fovea 1.5 mm, parafovea, perifovea.',1),
  PF=part('Foveola + foveal pit','Central ~0.35 mm: only cones, no rods, no vessels. Inner layers are pushed aside so light hits the cones directly. Macular hole forms here.',1),
  PP=part('Parafovea (thickest retina)','Ganglion layer 6-8 cells thick (cells displaced from the pit). Hard exudates + cystoid oedema collect here.',1),
  PH=part('Henle fibre layer','Cone axons run radially outward in the OPL: explains the star-shaped macular exudates and petaloid cystoid macular oedema.',1),
  PC=part('Foveal cones','Slender, densest at the foveola (~150,000-200,000 per mm2); each connects to its own midget bipolar/ganglion cell = highest acuity. L and M only (no S cones in the central foveola).',1),
  PRd=part('Rods (absent at the fovea)','Rods begin ~0.2 mm from the foveal centre and peak at ~20 degrees eccentricity: why a dim star disappears when looked at directly.',1),
  PIn=part('Inner layers (displaced)','RNFL to OPL are pushed aside around the pit, thickest at the parafoveal rim.',1),
  PR=part('RPE + choroid','Taller, denser RPE cells at the fovea. The choriocapillaris alone feeds the avascular foveola. Drusen between RPE and Bruch = AMD.',1),
  PFZ=part('Foveal avascular zone (FAZ)','~0.5 mm capillary-free centre: no blood between light and cones. Enlarged or irregular FAZ in diabetic macular ischaemia and vein occlusion (seen on OCT angiography).',1),
  PCp=part('Perifoveal capillary ring','Capillary arcade around the FAZ (superficial + deep plexuses from the central retinal artery).',1),
  PXa=part('Xanthophyll pigment','Lutein + zeaxanthin in Henle fibres: yellow filter against blue light; low levels are a risk factor for AMD.',1);
 EYX.fz=EYX.fz||false;EYX.btn.eyfz=b=>{EYX.fz=!EYX.fz;b.textContent=EYX.fz?'View: en face (FAZ)':'View: section'};
 const il=[];for(let x=-2.4;x<=2.41;x+=.2)il.push([x,2.75-1.45*Math.exp(-Math.pow(x/.55,2)),0]);s(tb(il,.025,0xffa0c0,PIn,.95));
 [-1,1].forEach(sg=>{s(bx(sg*1.7,1.9,0,1.4,1.6,.5,0x4a78c8,PIn,.5));s(bx(sg*.8,1.85,0,.4,1.5,.5,0x3a68b8,PP,.55));s(bx(sg*.45,1.55,0,.3,.9,.5,0x4a78c8,PIn,.5))});
 s(bx(0,.8,0,4.8,.6,.5,0x243a78,PH,.5));
 for(let i=-4;i<=4;i++)s(cy(i*.075,-.25,0,.028,1.3,0xa78bfa,PC,.95));
 for(let j=0;j<5;j++)[-1,1].forEach(sg=>{const x=sg*(.5+j*.4);s(cy(x,-.25,0,.05,1.3,0xa78bfa,PC,.95));s(cy(x+sg*.18,-.2,0,.04,1.1,0x4aa8f0,PRd,.9))});
 [-.3,-.2,-.1,.1,.2,.3].forEach(x=>[-1,1].forEach(sg=>s(tb([[x,.9,0],[x+sg*.5,1.0,0],[x*4+sg*1.2,.95,0]],.012,0xffb890,PH,.9))));
 s(bx(0,-1.05,0,4.8,.18,.5,0x8a5a3a,PR,.9));s(bx(0,-1.45,0,4.8,.5,.5,0x7a2a2a,PR,.6));
 e(ad(CI(1.9),0xd9603b,0,0,0,{op:.97},PM));e(ad(CI(1.0),0xe0b030,0,0,.01,{op:.28},PXa));e(ad(RG(.6,1.1),0xb8452c,0,0,.015,{op:.4},PP));e(ad(CI(.3),0xa83a22,0,0,.02,{op:1},PF));
 const ring=(r,n)=>{const p=[];for(let i=0;i<=n;i++){const a=i/n*6.2832;p.push([r*Math.cos(a),r*Math.sin(a),.04])}return p};
 e(tb(ring(.42,28),.022,0xd01020,PFZ,.95));e(tb(ring(.7,32),.018,0xd01020,PCp,.9));
 for(let k=0;k<12;k++){const a=k/12*6.2832,ca=Math.cos(a),sa=Math.sin(a);e(tb([[.7*ca,.7*sa,.04],[1.1*ca-.1*sa,1.1*sa+.1*ca,.04],[1.6*ca,1.6*sa,.04]],.014,0xd01020,PCp,.9))}
 fx.push(s2=>{S.forEach(m=>m.visible=!EYX.fz);E.forEach(m=>m.visible=!!EYX.fz);txt(EYX.fz?'En face: macula ~5.5 mm, fovea 1.5 mm, FAZ ~0.5 mm = capillary-free (OCT angiography)':'Foveal pit: inner layers pushed aside, only slender cones, Henle fibres fan outward')});
 lb([['Foveola (pit)',[0,3.0,0]],['Parafovea',[-1.7,2.95,0]],['Henle fibres',[2.7,.95,0]],['Cones',[2.7,-.3,0]],['RPE',[2.7,-1.05,0]],['Choroid',[2.7,-1.5,0]],['FAZ (en face)',[0,-2.4,0]]]);
 return {t:'Fovea, macula + FAZ',s:'Button: cross-section vs en face (FAZ) | Select a part to inspect it',rd:8,rm:13,cam:[0,.03],tg:[0,.7,0],ex:'<button id="eyfz">View: section</button>'}}];

/* ---------- RETINAL + CHOROIDAL CIRCULATION ---------- */
EYX.N.retcirc=['Retinal + choroidal supply',c=>{
 const {ad,tb,sp,bx,dc,lb,txt}=c,
  PIn=part('Inner retina (central retinal artery territory)','Inner two thirds (RNFL to inner nuclear layer) are fed by the central retinal artery through 3 capillary plexuses. CRAO turns it pale and swollen; a cherry-red spot appears at the thin fovea because the choroid shows through.',1,'E:fundus'),
  POu=part('Outer retina (choroid territory)','Photoreceptors + ONL receive oxygen by diffusion from the choriocapillaris across Bruch membrane + RPE (highest oxygen consumption in the body). No vessels between light and photoreceptors.',1),
  PRp=part('RPE + Bruch membrane','Outer blood-retinal barrier: tight junctions between RPE cells control what reaches the photoreceptors.',1,'E:vcycle'),
  PCC=part('Choriocapillaris','Fenestrated, lobular capillary layer under Bruch membrane with very high flow. The fovea depends on it completely. Loss = geographic atrophy (AMD).',1),
  PCh=part('Choroid (Sattler + Haller layers)','Medium (Sattler) and large (Haller) vessels from the short posterior ciliary arteries, drained by the vortex veins. Choroidal ischaemia (e.g. giant cell arteritis) = outer retinal infarcts.',1),
  PA=part('Retinal arterioles (superficial plexus)','Central retinal artery branches run in the RNFL; capillary plexuses lie at the RNFL/GCL, IPL/INL and INL/OPL borders.',1,'E:fundus'),
  PV=part('Retinal venules','Drain the plexuses into the central retinal vein.',1,'E:fundus'),
  PB1=part('Inner blood-retinal barrier','Tight junctions of retinal capillary endothelium + pericytes + Muller/astrocyte end-feet. Breakdown in diabetes = macular oedema (fluorescein leakage).',1),
  PCl=part('Cilioretinal artery (~20% of eyes)','Branch of the short posterior ciliary arteries supplying part of the macula; spared in CRAO, which saves central vision.',1);
 EYX.rc=EYX.rc||0;const RN2=['Normal','CRAO','Choroidal ischaemia'];EYX.btn.eyrc=b=>{EYX.rc=(EYX.rc+1)%3;b.textContent=RN2[EYX.rc]};
 const inn=bx(0,1.7,0,4.2,1.4,.4,0x4a78c8,PIn,.35),out=bx(0,-.2,0,4.2,1.7,.4,0x2f5aa8,POu,.35);bx(0,-1.2,0,4.2,.2,.4,0x8a5a3a,PRp,.8);const cc=bx(0,-1.5,0,4.2,.12,.4,0xff6a5a,PCC,.85),ch=bx(0,-2.1,0,4.2,.9,.4,0x7a2a2a,PCh,.45);
 const IV=[],CV=[];
 [2.2,1.7,1.15].forEach(y=>{IV.push(tb([[-2,y,0],[2,y,0]],.035,0xd01020,PA,.95));IV.push(tb([[-2,y-.1,0],[2,y-.1,0]],.035,0x4a7fe0,PV,.95))});
 [-1.5,-.4,.7].forEach(x=>{IV.push(tb([[x,2.2,0],[x,1.15,0]],.02,0xd01020,PA,.9))});
 IV.push(tb([[-2.3,2.7,0],[-2.0,2.2,0]],.06,0xd01020,PA,.95));sp(-2.05,1.45,0,.09,.09,.09,0xffd24a,PB1,1);
 [-1.8,-.8,.2,1.2].forEach((x,i)=>CV.push(tb([[x,-2.3,0],[x+.5,-2.2,0],[x+1.0,-2.3,0]],.1-.02*(i%2),0x9a2020,PCh,.95)));
 for(let k=0;k<4;k++)CV.push(tb([[-2.1+k*1.4,-1.75,0],[-1.4+k*1.4,-1.75,0]],.05,0xc03030,PCh,.95));
 const cil=tb([[1.7,-1.9,0],[1.9,-1.0,0],[1.9,.4,0],[1.6,1.7,0],[1.3,2.1,0]],.04,0xff3030,PCl,.95);
 const Do=[],Di=[];for(let k=0;k<12;k++){Do.push(dc(new T.SphereGeometry(.035,8,6),0xffe36a,0,0,0,{op:1}));Di.push(dc(new T.SphereGeometry(.035,8,6),0xffe36a,0,0,0,{op:1}))}
 fx.push(s=>{const m=EYX.rc;inn.material.color.setHex(m==1?0xe8e8e8:0x4a78c8);inn.material.opacity=m==1?.75:.35;out.material.color.setHex(m==2?0xe8e8e8:0x2f5aa8);out.material.opacity=m==2?.75:.35;
  IV.forEach(v=>v.material.color.setHex(m==1?0x6a2a30:v.material.color.getHex()==0x6a2a30?0xd01020:v.material.color.getHex()));CV.forEach((v,i)=>v.material.color.setHex(m==2?0x5a3a3a:i<4?0x9a2020:0xc03030));cc.material.color.setHex(m==2?0x5a3a3a:0xff6a5a);
  Do.forEach((d,k)=>{d.visible=m!=2;const u=((s*.3+k/12)%1);d.position.set(-1.9+(k%6)*.75,-1.45+u*1.3,0)});Di.forEach((d,k)=>{d.visible=m!=1;const u=((s*.3+k/12)%1);d.position.set(-1.7+(k%6)*.7,1.15-u*.7,0)});
  txt(['Normal: inner retina from the central retinal artery, outer retina (photoreceptors) from the choriocapillaris by diffusion','CRAO: inner retina infarcted (pale, swollen), photoreceptors survive on choroidal supply: cherry-red spot, painless blindness','Choroidal ischaemia: outer retina starves first; photoreceptors die even though retinal vessels look normal'][m])});
 lb([['Retinal arteriole',[-2.9,2.2,0]],['Retinal venule',[-2.9,1.6,0]],['Deep plexus',[-2.9,1.15,0]],['Avascular outer retina',[-3.2,-.2,0]],['RPE (outer barrier)',[-3.0,-1.2,0]],['Choriocapillaris',[-3.0,-1.55,0]],['Choroidal vessels',[-3.0,-2.2,0]],['Cilioretinal artery',[2.8,.4,0]],['Inner barrier',[-2.0,1.0,0]]]);
 return {t:'Retinal + choroidal circulation',s:'Button: normal / CRAO / choroidal ischaemia | Select a part to inspect it',rd:8,rm:13,cam:[0,.03],tg:[0,.1,0],ex:'<button id="eyrc" class="on">Normal</button>'}}];

/* ---------- VISUAL CYCLE (retinoid cycle), night blindness ---------- */
EYX.N.vcycle=['Visual cycle',c=>{
 const {ad,tb,sp,bx,cy,dc,poly,lb,txt}=c,
  PRod=part('Rod outer segment','Disc membranes with rhodopsin (opsin + 11-cis retinal). A photon turns 11-cis into all-trans = photobleaching. Tap for the phototransduction cascade.',1,'E:cascade'),
  PRpe=part('RPE cell','Recycles retinoids with LRAT, RPE65 (isomerohydrolase) and RDH5; also eats shed disc tips. RPE65 mutations = Leber congenital amaurosis (treated by gene therapy).',1),
  P1=part('11-cis retinal','Chromophore bound to opsin in the dark (bent form).',1),
  P2=part('All-trans retinal','Straight form released after light (photobleaching); reduced by RDH8 using NADPH.',1),
  P3=part('All-trans retinol (vitamin A)','Leaves the rod and crosses the subretinal space with IRBP to the RPE.',1),
  P4=part('Retinyl esters','LRAT esterifies retinol: storage form inside the RPE.',1),
  P5=part('11-cis retinol','RPE65 hydrolyses + isomerises retinyl esters (the rate-limiting step).',1),
  P6=part('11-cis retinal (regenerated)','RDH5 oxidises 11-cis retinol; IRBP carries it back to the rod to regenerate rhodopsin (complete dark recovery ~30-45 min).',1),
  PVA=part('Dietary vitamin A (retinol-RBP4)','Blood retinol bound to RBP4/transthyretin enters the RPE (STRA6). Deficiency: night blindness (nyctalopia) > Bitot spots > xerophthalmia > keratomalacia.',1),
  PGa=part('Rhodopsin gauge','Fraction of rhodopsin still unbleached; rod sensitivity depends on it.',1);
 EYX.vc=EYX.vc||0;const VN=['Dark (regenerating)','Bright light','Vitamin A deficiency'];EYX.btn.eyvc=b=>{EYX.vc=(EYX.vc+1)%3;b.textContent=VN[EYX.vc]};
 const POS=[[-1.6,1.2],[-1.6,-.5],[-.3,-1.3],[1.0,-1.1],[2.2,0],[1.0,1.3]],SC=[0xffd24a,0xff7a4a,0xffb86a,0xd09050,0xffe08a,0xffd24a],PP=[P1,P2,P3,P4,P5,P6];
 bx(-1.7,.1,-.1,2.3,3.4,.05,0x2f5aa8,PRod,.25);bx(1.6,0,-.1,2.9,3.4,.05,0x8a5a3a,PRpe,.25);for(let k=0;k<7;k++)cy(-2.4,2.0-k*.25,0,.4,.07,0x6fc4ff,PRod,.9);
 POS.forEach((p,i)=>sp(p[0],p[1],0,.14,.14,.14,SC[i],PP[i],1));sp(2.9,-1.9,0,.12,.12,.12,0xffa040,PVA,1);tb([[2.9,-1.9,0],[2.5,-1.4,0],[1.2,-1.15,0]],.02,0xffa040,PVA,.8);
 const cp=poly([...POS.map(p=>[p[0],p[1],.05]),[POS[0][0],POS[0][1],.05]]),DT=[];for(let k=0;k<12;k++)DT.push(dc(new T.SphereGeometry(.05,8,6),0xffffff,0,0,0,{op:1}));
 bx(3.5,.2,0,.3,2.4,.2,0x555555,PGa,.6);const fill=bx(3.5,-1,0,.3,1,.2,0x4a9fe8,PGa,.95);
 let r=1,u0=0,t0=0;fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;const st=EYX.vc,bl=[0,.14,.14][st],su=[1,1,.12][st],rg=.09*su*(1-r);r=k01(r+(-bl*r+rg)*dt);u0=(u0+dt*(.03+(bl*r+rg)*1.6))%1;
  DT.forEach((d,k)=>{const u=(u0+k/12)%1;d.position.copy(cp.getPointAt(Math.min(.999,u)));d.material.color.setHex(SC[Math.floor(u*6)%6])});
  fill.scale.y=Math.max(.02,r*2.4);fill.position.y=-1+fill.scale.y/2;fill.material.color.setHex(r>.5?0x4a9fe8:0xe0402f);
  txt(['Dark: unbleached rhodopsin is rebuilt; 11-cis retinal supply is plentiful, full recovery ~30-45 min','Bright light: rhodopsin bleaches faster than the cycle can rebuild it: rods saturate (cones take over)','Vitamin A deficiency: not enough retinol to rebuild rhodopsin = NIGHT BLINDNESS (nyctalopia), then Bitot spots + xerophthalmia'][st])});
 lb([['11-cis retinal (in rod)',[-3.3,1.25,0]],['All-trans retinal',[-3.2,-.5,0]],['RDH8 + NADPH',[-2.4,-1.1,0]],['All-trans retinol (IRBP)',[-1.3,-1.75,0]],['LRAT > retinyl ester',[.4,-1.6,0]],['RPE65',[1.9,-.7,0]],['11-cis retinol',[2.9,0,0]],['RDH5',[2.2,.9,0]],['11-cis retinal (IRBP)',[-.2,1.75,0]],['Vitamin A from blood',[2.9,-2.3,0]],['Rhodopsin',[3.5,1.6,0]]]);
 return {t:'Visual (retinoid) cycle',s:'Button: dark / bright light / vitamin A deficiency (night blindness)',rd:9,rm:14,cam:[0,.03],tg:[.3,0,0],ex:'<button id="eyvc" class="on">Dark (regenerating)</button>'}}];

/* ---------- ADAPTATION: dark, light, scotopic/mesopic/photopic, Purkinje ---------- */
EYX.N.adapt=['Adaptation + Purkinje',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,GR=[[],[],[]],g=(i,m)=>{GR[i].push(m);return m},
  PRs=part('Scotopic range (rods only)','Below ~0.003 cd/m2 (starlight, moonless): rods only, black-white, low acuity, no foveal vision.',1),
  PMs=part('Mesopic range (rods + cones)','~0.003-3 cd/m2 (dusk, street light): both work; the Purkinje shift happens here; night driving.',1),
  PPh=part('Photopic range (cones)','Above ~3 cd/m2 (daylight): cones, colour, high acuity.',1),
  PDA=part('Dark adaptation','After bright light: cones recover first (plateau in ~5-10 min), then rods take over at the rod-cone break and keep improving to ~30-40 min as rhodopsin regenerates (needs vitamin A). Pupil dilation adds only a little.',1,'E:vcycle'),
  PLA=part('Light adaptation','Dark to bright: seconds to a few minutes. Pupil constricts, rods saturate and cones take over, photopigment bleaches, neural gain falls. Brief glare + dazzle meanwhile.',1),
  PRC=part('Rod-cone break','Point where the rod curve passes below the cone plateau (~8-10 min): from here rods control sensitivity.',1),
  PAx=part('Chart axes','Threshold (log units) against time in the dark.',1),
  PPk=part('Purkinje shift','Peak sensitivity shifts from ~555 nm (cones, day) to ~507 nm (rods, dim): at dusk reds turn dark while blues and greens look brighter.',1),
  PRed=part('Red object','Looks bright in daylight (L cones), but nearly black at dusk because rods are insensitive to long wavelengths.',1),
  PBl=part('Blue object','Dull in daylight, relatively brighter at dusk (rod peak 507 nm).',1);
 EYX.ad2=EYX.ad2||0;const AN=['Dark adaptation','Light adaptation','Purkinje shift'];EYX.btn.eyad=b=>{EYX.ad2=(EYX.ad2+1)%3;b.textContent=AN[EYX.ad2]};
 bx(-1.5,3.3,0,1.6,.25,.1,0x2f5aa8,PRs,.9);bx(0,3.3,0,1.4,.25,.1,0x8a6fd0,PMs,.9);bx(1.5,3.3,0,1.6,.25,.1,0xf0a030,PPh,.9);const ptr=sp(1.5,3.0,0,.1,.1,.1,0xffffff,PDA,1);
 const XT=t=>-2.3+t*.105,XL=t=>-2.3+t*.8,CONE=[[0,2.3],[1,1.85],[2,1.6],[4,1.42],[6,1.34],[8,1.3],[40,1.28]],ROD=[[3,2.9],[5,2.2],[6,1.9],[8,1.45],[9,1.3],[12,.9],[16,.4],[20,.1],[30,-.25],[40,-.45]],LA=[[0,-.4],[.5,.6],[1,1.0],[2,1.35],[4,1.55],[5,1.6]];
 [0,1].forEach(i=>{g(i,tb([[-2.4,-1.2,0],[2.2,-1.2,0]],.015,0x888888,PAx,.9));g(i,tb([[-2.4,-1.2,0],[-2.4,3.0,0]],.015,0x888888,PAx,.9))});
 g(0,tb([0,1,2,4,6,8,12,20,40].map(t=>[XT(t),IP(CONE,t),0]),.035,0xf0a030,PDA,.95));g(0,tb([3,5,6,8,9,12,16,20,30,40].map(t=>[XT(t),IP(ROD,t),0]),.035,0x4a9fe8,PDA,.95));g(0,sp(XT(8.6),1.31,0,.09,.09,.09,0xff3030,PRC,1));const cD=g(0,sp(0,2,0,.09,.09,.09,0xffffff,PDA,1));
 g(1,tb([0,.5,1,2,4,5].map(t=>[XL(t),IP(LA,t),0]),.035,0x40c060,PLA,.95));const cL=g(1,sp(0,0,0,.09,.09,.09,0xffffff,PLA,1));
 g(2,tb([[-2.4,-1.0,0],[2.4,-1.0,0]],.015,0x888888,PAx,.9));
 const pw=[],sw=[];for(let w=400;w<=700;w+=12.5){pw.push([WX(w),-1.0+GS(w,555,55)*2.6,0]);sw.push([WX(w),-1.0+GS(w,507,45)*2.6,0])}
 g(2,tb(pw,.035,0xf0a030,PPk,.95));g(2,tb(sw,.035,0x4a9fe8,PPk,.95));g(2,tb([[WX(507),1.7,0],[WX(555),1.7,0]],.02,0xffffff,PPk,.9));
 for(let w=400;w<=700;w+=25)g(2,sp(WX(w),-1.15,0,.05,.05,.03,HX(WL(w)),PPk,1));
 const red=g(2,sp(-1.2,-2.1,0,.4,.4,.2,0xd03030,PRed,1)),blu=g(2,sp(1.2,-2.1,0,.4,.4,.2,0x3050d0,PBl,1));
 fx.push(s=>{const v=EYX.ad2;GR.forEach((a,i)=>a.forEach(m=>m.visible=i==v));let px=1.5,msg='';
  if(v==0){const t=Math.min((s*2)%46,40),th=Math.min(IP(CONE,t),t<3?9:IP(ROD,t));cD.position.set(XT(t),th,0);px=1.5-3.3*Math.sqrt(t/40);msg=t<8?'Cone phase (0-8 min): cones recover first, threshold plateaus':t<12?'Rod-cone break (~8-10 min): rods now take over':'Rod phase: rhodopsin regenerates, sensitivity keeps rising to ~30-40 min'}
  else if(v==1){const t=Math.min((s*.8)%6.5,5);cL.position.set(XL(t),IP(LA,t),0);px=-1.5+3*Math.sqrt(t/5);msg='Light adaptation: threshold rises within seconds to minutes (pupil, rod saturation, pigment bleaching, neural gain)'}
  else{const b=.5+.5*Math.cos(s*.6);px=-1.6+3.1*b;const rb=.08+.82*b,bb=.35+.45*(1-b);red.material.color.setRGB(rb,.1*rb,.1*rb);blu.material.color.setRGB(.1*bb,.15*bb,bb);msg=b>.5?'Daylight: cones, peak 555 nm: red looks bright, blue dull':'Dusk: rods, peak 507 nm: red turns near-black, blue looks brighter (Purkinje shift)'}
  ptr.position.x+=(px-ptr.position.x)*.2;txt(msg)});
 lb([['Scotopic',[-1.5,3.7,0]],['Mesopic',[0,3.7,0]],['Photopic',[1.5,3.7,0]]]);
 return {t:'Adaptation + Purkinje shift',s:'Button: dark adaptation / light adaptation / Purkinje shift',rd:9,rm:14,cam:[0,.03],tg:[0,.7,0],ex:'<button id="eyad" class="on">Dark adaptation</button>'}}];

/* ---------- COLOUR VISION + colour blindness + afterimages ---------- */
EYX.N.colour=['Colour vision',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,GR=[[],[]],g=(i,m)=>{GR[i].push(m);return m},
  PS=part('S cones (short, ~420 nm, blue)','~5-10% of cones, absent from the central foveola. OPN1SW gene on chromosome 7: tritan defects (rare, blue-yellow). Also affected early in glaucoma, diabetes, AMD.',1),
  PM=part('M cones (medium, ~530 nm, green)','OPN1MW gene on the X chromosome. Missing/abnormal = deutan defect (commonest colour blindness).',1),
  PL=part('L cones (long, ~560 nm, red)','OPN1LW gene on the X chromosome. Missing/abnormal = protan defect. L:M ratio is roughly 2:1.',1),
  PR=part('Rods (~498 nm)','Rods do not contribute to colour; their spectral curve is shown for comparison.',1),
  PW=part('Selected wavelength','Each wavelength excites S, M and L cones in a different ratio: the brain compares the three = trichromacy.',1),
  PB=part('Cone response bars','Relative output of S, M and L cones for the selected wavelength. A missing cone type gives a flat bar and a collapsed colour space.',1),
  PSw=part('Perceived colour','Left: normal trichromat. Right: what the chosen type of colour deficiency sees (approximate simulation). Red-green deficiency: ~8% of males, ~0.5% of females (X-linked recessive). Achromatopsia = no functional cones (photophobia, nystagmus, poor acuity). Tap tests for Ishihara.',1,'E:test'),
  PAI=part('Afterimage + opponent processing','Stare at a colour: those cones adapt (fatigue). On a neutral background the opponent channel rebounds, so you see the complementary colour (red > cyan). Opponent channels: red-green, blue-yellow, black-white.',1);
 EYX.cw=EYX.cw||0;EYX.cv=EYX.cv||0;EYX.cm=EYX.cm||0;const WS=[450,490,530,560,590,630],VN=['Normal','Protan (L missing)','Deutan (M missing)','Tritan (S missing)'],MN=['Cone responses','Afterimage'];
 EYX.btn.eycw=b=>{EYX.cw=(EYX.cw+1)%WS.length;b.textContent=WS[EYX.cw]+' nm'};EYX.btn.eycv=b=>{EYX.cv=(EYX.cv+1)%4;b.textContent=VN[EYX.cv]};EYX.btn.eycm=b=>{EYX.cm=(EYX.cm+1)%2;b.textContent=MN[EYX.cm]};
 const MT=[null,[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]],
  CV=[[420,38,0x4a6fe0,PS],[531,50,0x40c060,PM],[559,56,0xe05050,PL],[498,45,0x999999,PR]];
 CV.forEach(a=>{const p=[];for(let w=400;w<=700;w+=12.5)p.push([WX(w),.3+GS(w,a[0],a[1])*2.0,0]);g(0,tb(p,.035,a[2],a[3],.95))});
 g(0,tb([[-2.4,.3,0],[2.4,.3,0]],.015,0x888888,PW,.9));for(let w=400;w<=700;w+=25)g(0,sp(WX(w),.1,0,.045,.045,.03,HX(WL(w)),PW,1));
 const sel=g(0,bx(0,1.5,0,.03,2.4,.05,0xffffff,PW,.9)),bars=[0,1,2].map(i=>g(0,bx(-1.8+i*.6,-1.5,0,.4,1,.2,[0x4a6fe0,0x40c060,0xe05050][i],[PS,PM,PL][i],.95))),sw0=g(0,sp(1.0,-1.7,0,.5,.5,.3,0xffffff,PSw,1)),sw=g(0,sp(2.1,-1.7,0,.5,.5,.3,0xffffff,PSw,1));
 ad(new T.PlaneGeometry(5,3.2),0x808080,0,.6,-.05,{op:.9},PAI);GR[1].push(0);GR[1].pop();
 const sq=ad(new T.PlaneGeometry(1.8,1.8),0xe03030,0,.6,0,{op:1},PAI),f1=ad(new T.BoxGeometry(.3,.03,.02),0x111111,0,.6,.02,{op:1},PAI),f2=ad(new T.BoxGeometry(.03,.3,.02),0x111111,0,.6,.02,{op:1},PAI);sq.material.transparent=true;
 fx.push(s=>{const m=EYX.cm;GR[0].forEach(x=>x.visible=m==0);[sq,f1,f2].forEach(x=>x.visible=m==1);
  if(m==0){const w=WS[EYX.cw],R=[GS(w,420,38),GS(w,531,50),GS(w,559,56)],miss=EYX.cv?EYX.cv-1:-1;sel.position.x=WX(w);
   bars.forEach((b,i)=>{const h=i==2-0&&false?0:.1+R[i]*1.4;const dead=(miss==0&&i==2)||(miss==1&&i==1)||(miss==2&&i==0);b.scale.y=dead?.08:h;b.position.y=-2.0+b.scale.y/2;b.material.color.setHex(dead?0x555555:[0x4a6fe0,0x40c060,0xe05050][i])});
   const base=WL(w);sw0.material.color.setHex(HX(base));let o=base;if(EYX.cv){const M=MT[EYX.cv];o=[0,1,2].map(i=>M[i][0]*base[0]+M[i][1]*base[1]+M[i][2]*base[2])}sw.material.color.setHex(HX(o));
   txt(w+' nm: S '+Math.round(R[0]*100)+'% | M '+Math.round(R[1]*100)+'% | L '+Math.round(R[2]*100)+'% of peak. '+(EYX.cv?VN[EYX.cv]+' sees the right swatch':'Normal trichromacy: the ratio of S:M:L codes the hue'))}
  else{const t=s%10;if(t<5){sq.material.color.setHex(0xe03030);sq.material.opacity=1;txt('Stare at the cross for 5 s: red-sensitive (L) cones adapt')}else{sq.material.color.setHex(0x30e0e0);sq.material.opacity=.55*(1-(t-5)/5);txt('Afterimage: the opponent channel rebounds, so you see CYAN (complement of red)')}}});
 lb([['S',[WX(420),2.6,0]],['M',[WX(531),2.6,0]],['L',[WX(559),2.6,0]],['Rods',[WX(498),2.9,0]],['Normal',[1.0,-2.5,0]],['Perceived',[2.1,-2.5,0]]]);
 return {t:'Colour vision',s:'Buttons: wavelength, colour deficiency type, afterimage mode',rd:8,rm:13,cam:[0,.03],tg:[0,.4,0],ex:'<button id="eycw">450 nm</button><button id="eycv">Normal</button><button id="eycm" class="on">Cone responses</button>'}}];

/* ---------- ACUITY, CONTRAST SENSITIVITY, VISUAL FIELD ---------- */
EYX.N.acuity=['Acuity, contrast + field',c=>{
 const {ad,tb,sp,bx,txt}=c,GR=[[],[],[]],g=(i,m)=>{GR[i].push(m);return m},
  PAc=part('Visual acuity (Snellen)','Ability to resolve fine detail: 6/6 (20/20) = resolving 1 arc-minute detail (a 5-arcmin letter). Limited by the cone mosaic (~30 cycles per degree) at the foveola. Falls quickly with eccentricity: ~6/60 at 20 degrees. Tap for the chart test.',1,'E:test'),
  PBs=part('Blind spot (optic disc)','No receptors ~15 degrees temporal to fixation: a hole in the acuity curve.',1,'E:fundus'),
  PFv=part('Fovea (peak acuity)','Densest cones, 1:1 wiring: highest acuity.',1,'E:fovea'),
  PCS=part('Contrast sensitivity function','Band-pass curve: best at ~3-6 cycles/degree, falling at low frequencies (lateral inhibition) and at high frequencies (optics + cone spacing, cut-off ~50-60 cpd). Loss with normal 6/6 acuity occurs in cataract, glaucoma, optic neuritis and amblyopia (Pelli-Robson test).',1),
  PCL=part('Reduced contrast sensitivity','Typical loss in cataract / optic neuritis: curve lowered and shifted to lower frequencies.',1),
  PAL=part('Acuity limit (6/6 = 30 cpd)','The finest grating still resolved at full contrast.',1),
  PFR=part('Right eye visual field','About 100 degrees temporal, 60 nasal, 60 up, 75 down. Hill of vision: sensitivity peaks at fixation and falls toward the periphery, with the blind spot 15 degrees temporal. Mapped by perimetry (tap tests).',1,'E:test'),
  PFL=part('Left eye visual field','Mirror image of the right eye.',1,'E:test'),
  PBo=part('Binocular overlap (~120 degrees)','Central region seen by both eyes: stereopsis (depth) + redundancy. The outer crescents are monocular.',1);
 EYX.ac=EYX.ac||0;const AN=['Visual acuity','Contrast sensitivity','Visual field'];EYX.btn.eyac=b=>{EYX.ac=(EYX.ac+1)%3;b.textContent=AN[EYX.ac]};
 [0,1].forEach(i=>{g(i,tb([[-2.4,-1.0,0],[2.4,-1.0,0]],.015,0x888888,PAc,.9));g(i,tb([[-2.4,-1.0,0],[-2.4,2.6,0]],.015,0x888888,PAc,.9))});
 const ac=e=>-1+3.4/(1+Math.abs(e)/2.5);
 g(0,tb([-30,-20,-14,-10,-7,-5,-3.5,-2.5,-1.5,-.75,0,.75,1.5,2.5,3.5,5,7,10,12].map(e=>[e*.075,ac(e),0]),.04,0x4a9fe8,PAc,.95));g(0,tb([18,20,30].map(e=>[e*.075,ac(e),0]),.04,0x4a9fe8,PAc,.95));
 g(0,bx(1.125,.7,0,.45,3.5,.05,0x111111,PBs,.5));g(0,sp(0,2.4,0,.1,.1,.1,0xffd24a,PFv,1));
 const S=f=>2.6*(.0192+.114*f)*Math.exp(-Math.pow(.114*f,1.1)),FX=f=>-2.2+(Math.log10(f)-Math.log10(.5))/(Math.log10(60)-Math.log10(.5))*4.4,FL=[.5,1,2,3,4,6,8,10,15,20,30,40,50,60];
 g(1,tb(FL.map(f=>[FX(f),-1+S(f)*3.2,0]),.04,0x4a9fe8,PCS,.95));g(1,tb(FL.map(f=>[FX(f),-1+S(f*1.8)*2.2,0]),.04,0xe0503a,PCL,.95));g(1,sp(FX(30),-1+S(30)*3.2,0,.1,.1,.1,0xffffff,PAL,1));
 const fld=(sx,col,P)=>{const p=[];for(let a=0;a<=6.4;a+=.2){const ca=Math.cos(a),sa=Math.sin(a);p.push([ca*(ca*sx>0?2.0:1.2),.7+sa*(sa>0?1.2:1.5),0])}return tb(p,.035,col,P,.95)};
 g(2,fld(1,0x4a9fe8,PFR));g(2,fld(-1,0xe8a040,PFL));g(2,ad(new T.PlaneGeometry(2.4,2.4),0x9fe08a,0,.7,-.02,{op:.18},PBo));
 g(2,sp(.3,.67,0,.09,.09,.04,0x111111,PFR,1));g(2,sp(-.3,.67,0,.09,.09,.04,0x111111,PFL,1));g(2,tb([[-.15,.7,0],[.15,.7,0]],.015,0xffffff,PFR,.9));g(2,tb([[0,.55,0],[0,.85,0]],.015,0xffffff,PFR,.9));
 fx.push(s=>{GR.forEach((a,i)=>a.forEach(m=>m.visible=i==EYX.ac));txt(['Acuity is highest at the fovea and falls steeply; the blind spot is a hole 15 degrees temporal','Contrast sensitivity peaks at ~3-6 cpd; the red curve = cataract / optic neuritis (loss despite 6/6 acuity)','Visual fields: blue = right eye, orange = left eye, green = binocular overlap (~120 degrees)'][EYX.ac])});
 return {t:'Acuity, contrast sensitivity + visual field',s:'Button: acuity / contrast sensitivity / visual field',rd:8,rm:13,cam:[0,.03],tg:[0,.5,0],ex:'<button id="eyac" class="on">Visual acuity</button>'}}];

/* ---------- RETINAL + OPTIC NERVE DISEASES (fundus view) + night blindness-related albinism, trauma ---------- */
EYX.N.retdis=['Retina + optic nerve diseases',c=>{
 const {ad,tb,sp,txt}=c,PB=part('Normal fundus','Reference: orange-red retina, round pink disc (cup:disc ~0.3), dark macula, arteries thinner than veins. Use Next/Prev to compare with a disease.',1),
  CI=r=>new T.CircleGeometry(r,32),RG=(a,b)=>new T.RingGeometry(a,b,32),BXg=(w,h)=>new T.BoxGeometry(w,h,.004),C=[],D=[.75,-.1],M=[-.5,-.05],
  mk=(name,sum,desc)=>{const g={name,sum,p:part(name,desc,1),ms:[]};C.push(g);return g},
  A=(g,geo,col,x,y,z,o)=>{const m=ad(geo,col,x,y,z,o,g.p);g.ms.push(m);return m},
  Q=(g,x,y,r,col,op)=>A(g,CI(r),col,x,y,.036,{op:op||.9}),
  H=(g,x,y,w,h,col)=>A(g,CI(1),col||0xa01010,x,y,.037,{op:.92,s:[w,h,1]}),
  DT=(g,x,y,r,col)=>{const m=sp(x,y,.037,r,r,r*.6,col,g.p,.95);g.ms.push(m);return m};
 ad(CI(1.6),0xd9603b,0,0,0,{op:.97},PB);ad(RG(1.5,1.6),0x7a2a1a,0,0,.01,{op:.9},PB);ad(CI(.3),0xf2c9a0,D[0],D[1],.02,{op:1},PB);ad(CI(.14),0xfff0cf,D[0],D[1],.03,{op:1},PB);ad(CI(.34),0xb8452c,M[0],M[1],.02,{op:.9},PB);ad(CI(.06),0x7a2a14,M[0],M[1],.03,{op:1},PB);
 const arc=(sg,o)=>[[D[0],D[1],.04],[D[0]-.3,D[1]+sg*(.5+o),.04],[D[0]-1.0,D[1]+sg*(.95+o),.04],[-.45,D[1]+sg*(.55+o*.4),.04],[-1.2,D[1]+sg*(.5+o),.04]];
 [1,-1].forEach(sg=>{tb(arc(sg,0),.025,0xb71c1c,PB,.98);tb(arc(sg,.07),.035,0x6a1020,PB,.98);tb([[D[0],D[1],.04],[D[0]+.45,D[1]+sg*.35,.04],[D[0]+.8,D[1]+sg*.5,.04]],.022,0xb71c1c,PB,.98);tb([[D[0],D[1],.04],[D[0]+.4,D[1]+sg*.45,.04],[D[0]+.7,D[1]+sg*.7,.04]],.03,0x6a1020,PB,.98)});
 let g=mk('Diabetic retinopathy','Diabetic retinopathy: microaneurysms, dot-blot haemorrhages, hard exudates, cotton-wool spots, neovascularisation, macular oedema','Microvascular damage (pericyte loss): microaneurysms > dot-blot haemorrhages > hard exudates, cotton-wool spots, venous beading (NPDR) > new vessels on the disc/elsewhere (proliferative: vitreous haemorrhage, traction detachment). Diabetic macular oedema is the commonest cause of vision loss. Treatment: control, laser, anti-VEGF.');
 for(let k=0;k<10;k++)DT(g,M[0]+Math.cos(k*1.7)*(.3+k%3*.15),M[1]+Math.sin(k*1.7)*(.3+k%3*.12),.025,0x701010);[[-.9,.5],[-.2,.6],[-.3,-.6]].forEach(a=>H(g,a[0],a[1],.09,.07));for(let k=0;k<8;k++)DT(g,M[0]+Math.cos(k*.8)*.55,M[1]+Math.sin(k*.8)*.5,.03,0xf2e68a);[[-.9,.2],[-.3,.55],[.1,-.45]].forEach(a=>A(g,CI(1),0xf6f0e8,a[0],a[1],.037,{op:.85,s:[.14,.07,1]}));Q(g,M[0],M[1],.5,0xf0d0a0,.2);
 g=mk('Hypertensive retinopathy','Hypertensive retinopathy: arteriolar narrowing, AV nicking, flame haemorrhages, cotton-wool spots, disc oedema (malignant)','Keith-Wagener-Barker grades: generalised arteriolar narrowing (silver/copper wiring) > AV nipping > flame haemorrhages + cotton-wool spots + hard exudates (star) > grade IV papilloedema = malignant hypertension (emergency).');
 [[-.9,.6],[-.3,.7],[-.7,-.55],[.1,.5]].forEach(a=>H(g,a[0],a[1],.13,.03));[[-.8,.3],[.1,-.5]].forEach(a=>A(g,CI(1),0xf6f0e8,a[0],a[1],.037,{op:.85,s:[.14,.07,1]}));for(let k=0;k<6;k++){const a=k*1.05;A(g,BXg(.05,.01),0xf2e68a,M[0]+Math.cos(a)*.3,M[1]+Math.sin(a)*.3,.037,{op:.95,r:[0,0,a]})}Q(g,D[0],D[1],.42,0xf0a080,.45);
 g=mk('Retinal detachment','Retinal detachment: grey elevated, undulating retina, tear (horseshoe), flashes + floaters + curtain','Rhegmatogenous (tear: posterior vitreous detachment, myopia), tractional (diabetic) or exudative. Flashes, floaters, then a dark curtain; macula-on = emergency. Treatment: laser/cryo for tears, scleral buckle, vitrectomy, gas/oil.');
 Q(g,-.1,.8,.9,0xb8b0b8,.6);A(g,new T.RingGeometry(.08,.14,24,1,0,4.2),0xc02020,-.6,1.0,.04,{op:1});for(let k=0;k<5;k++)A(g,BXg(.6,.02),0xe8e0e8,-.1,.5+k*.15,.037,{op:.6,r:[0,0,k*.15-.3]});
 g=mk('Retinitis pigmentosa','Retinitis pigmentosa: bone-spicule pigment in the periphery, attenuated vessels, waxy pale disc, night blindness + tunnel vision','Rod-cone dystrophy (RHO, USH2A and others): night blindness first, then tunnel vision. Bone-spicule pigmentation, arteriolar attenuation, waxy pallor of the disc; ERG extinguished. Associated: Usher syndrome. Cystoid oedema + cataract treatable.');
 A(g,RG(1.0,1.55),0x5a3a2a,0,0,.036,{op:.4});for(let k=0;k<22;k++){const a=k*.9,r=1.05+(k%4)*.12;A(g,BXg(.1,.02),0x111111,Math.cos(a)*r,Math.sin(a)*r,.037,{op:.95,r:[0,0,a+1.1]})}Q(g,D[0],D[1],.33,0xf5e0c0,.9);
 g=mk('Age-related macular degeneration','AMD: drusen at the macula; wet AMD = choroidal neovascular membrane + haemorrhage; central vision loss','Dry: drusen, RPE changes, geographic atrophy (slow). Wet (neovascular): CNV under the macula with subretinal fluid/haemorrhage = fast central loss, metamorphopsia (Amsler grid). Peripheral vision spared. Treatment: anti-VEGF injections; AREDS supplements for intermediate dry AMD.');
 for(let k=0;k<12;k++)DT(g,M[0]+Math.cos(k*2.1)*(.12+k%4*.07),M[1]+Math.sin(k*2.1)*(.12+k%3*.08),.03,0xf2e08a);Q(g,M[0]+.05,M[1],.18,0x7a8a6a,.8);H(g,M[0]-.15,M[1]-.15,.14,.07);
 g=mk('CRAO','CRAO: pale oedematous retina with cherry-red spot; sudden painless loss; narrowed arteries','Central retinal artery occlusion (embolus from carotid/heart, giant cell arteritis): sudden painless vision loss, RAPD, pale retina, cherry-red spot, cattle-trucking. Emergency: look for GCA (ESR/CRP) and embolic source.');
 Q(g,0,0,1.55,0xf0e0d0,.55);Q(g,M[0],M[1],.1,0xc02010,1);
 g=mk('CRVO','CRVO: dilated tortuous veins, widespread flame haemorrhages, disc oedema ("blood and thunder")','Central retinal vein occlusion: sudden or progressive blurring, disc oedema, dilated tortuous veins, haemorrhages in all four quadrants. Risks: hypertension, diabetes, glaucoma, thrombophilia; complications: macular oedema, neovascular glaucoma.');
 for(let k=0;k<18;k++)H(g,Math.cos(k*1.3)*(.4+k%5*.18),Math.sin(k*1.3)*(.35+k%4*.2),.1,.04);Q(g,D[0],D[1],.4,0xf0a080,.5);Q(g,0,0,1.5,0xd02010,.12);
 g=mk('Macular hole','Macular hole: round full-thickness defect at the fovea with a cuff; central blur + distortion','Full-thickness defect at the foveola (vitreous traction, idiopathic or trauma): central scotoma, metamorphopsia. OCT shows the hole. Treatment: vitrectomy with ILM peeling + gas tamponade (face-down positioning).');
 A(g,RG(.1,.16),0xf2e08a,M[0],M[1],.037,{op:.9});Q(g,M[0],M[1],.1,0x7a1a10,1);
 g=mk('Retinopathy of prematurity','ROP: demarcation ridge between vascularised + avascular retina in a preterm infant; plus disease = tortuous vessels','Abnormal vessel growth at the border of immature retina (low birth weight, prematurity, high oxygen). Stages 1-5: line, ridge, ridge with new vessels, partial then total detachment. Screen premature infants; treat with laser or anti-VEGF.');
 A(g,RG(1.05,1.12),0xf5d0c0,0,0,.037,{op:.95});Q(g,0,0,1.55,0xe8c0a0,.28);A(g,RG(1.12,1.6),0xe8c0a0,0,0,.034,{op:.5});for(let k=0;k<10;k++)A(g,BXg(.15,.02),0xd02020,Math.cos(k*.63)*1.0,Math.sin(k*.63)*1.0,.038,{op:.9,r:[0,0,k*.63+1.5]});
 g=mk('Glaucoma (optic disc)','Glaucoma: enlarged cup (0.8), thin neuroretinal rim, vessels bayonet over the cup edge','Progressive optic neuropathy, usually with raised IOP: cup enlarges, rim thins (ISNT rule broken), notching, bayoneting, splinter haemorrhage. Visual field: arcuate scotoma then tunnel vision; central vision lost last. Tap aqueous flow for the mechanism.');
 Q(g,D[0]-.03,D[1]-.02,.25,0xfff0cf,1);A(g,BXg(.3,.04),0xfff0cf,D[0]-.1,D[1]-.2,.037,{op:1,r:[0,0,.6]});
 g=mk('Optic neuritis','Optic neuritis: pain on eye movement, reduced acuity + colour (red desaturation), RAPD; disc swollen or normal (retrobulbar)','Demyelinating inflammation (multiple sclerosis in the young): painful, reduced acuity, colour desaturation, central scotoma, RAPD. Disc swollen in ~1/3 (papillitis), normal in retrobulbar neuritis ("patient sees nothing, doctor sees nothing"). IV methylprednisolone speeds recovery; MRI for MS risk.');
 Q(g,D[0],D[1],.36,0xf08060,.65);
 g=mk('Optic atrophy','Optic atrophy: pale, sharply defined disc with reduced vessels; permanent loss of vision/field/colour','End stage of axonal loss: disc pallor with a clear margin, reduced vessels, RAPD, reduced colour + field. Causes: compression, glaucoma, ischaemia, toxic/nutritional, hereditary (Leber, dominant), post-neuritis.');
 Q(g,D[0],D[1],.32,0xf8f8f0,.97);
 g=mk('Papilloedema','Papilloedema: bilateral swollen disc with blurred margins, venous engorgement + haemorrhages from raised ICP','Disc swelling from raised intracranial pressure: bilateral, blurred margins, hyperaemia, venous engorgement, loss of venous pulsation, haemorrhages. Early: normal vision, enlarged blind spot; transient visual obscurations. Urgent neuroimaging (tumour, IIH, venous thrombosis).');
 Q(g,D[0],D[1],.5,0xf0a080,.75);[[.5,.4],[1.2,-.5],[.2,.65]].forEach(a=>H(g,a[0],a[1],.12,.035));A(g,CI(1),0xf6f0e8,1.2,.2,.037,{op:.85,s:[.12,.06,1]});
 g=mk('Ischaemic optic neuropathy','AION: sudden painless loss, pale swollen (sectoral) disc with flame haemorrhage; arteritic (GCA) vs non-arteritic','Anterior ischaemic optic neuropathy: infarct of the optic nerve head from short posterior ciliary artery insufficiency. Sudden painless, altitudinal field loss, pale swollen disc. Arteritic (giant cell arteritis, age>50, ESR/CRP up, jaw claudication) needs urgent steroids to save the other eye; non-arteritic = "disc at risk".');
 Q(g,D[0],D[1]+.05,.34,0xf5d0b0,.9);Q(g,D[0],D[1]-.15,.2,0xf08060,.6);H(g,D[0]+.35,D[1]+.25,.12,.035);H(g,D[0]-.3,D[1]+.3,.1,.03);
 g=mk('Ocular albinism','Ocular albinism: pale fundus with visible choroidal vessels, foveal hypoplasia, iris transillumination, nystagmus','X-linked (GPR143) or oculocutaneous: low melanin = hypopigmented fundus with visible choroidal vessels, foveal hypoplasia (poor acuity), misrouting at the chiasma (nystagmus, strabismus), iris transillumination, photophobia.');
 Q(g,0,0,1.58,0xf0c090,.7);Q(g,M[0],M[1],.36,0xf0c090,.95);for(let k=0;k<9;k++)A(g,BXg(1.2,.02),0xd8704a,Math.cos(k*.7)*.6,Math.sin(k*.7)*.6,.038,{op:.7,r:[0,0,k*.7+.3]});
 g=mk('Ocular trauma (posterior)','Ocular trauma: commotio retinae (Berlin oedema), choroidal rupture, vitreous haemorrhage','Blunt trauma: commotio retinae (retinal whitening, usually recovers), choroidal rupture (crescent concentric to the disc), vitreous haemorrhage, retinal tears/dialysis at the ora, optic nerve avulsion. Open globe: protect with a shield, no pressure, urgent repair.');
 Q(g,-.8,-.5,.5,0xf0f0f0,.5);A(g,new T.RingGeometry(.35,.4,24,1,.6,2.2),0xf5e8c0,D[0]-.05,D[1],.037,{op:.95});Q(g,.2,.7,.7,0x701010,.5);
 EYX.rd=EYX.rd||0;const nm=()=>C[EYX.rd].name+' >';
 EYX.btn.eyrx=b=>{EYX.rd=(EYX.rd+1)%C.length;b.textContent=nm()};EYX.btn.eyrp=()=>{EYX.rd=(EYX.rd+C.length-1)%C.length;const e=document.getElementById('eyrx');if(e)e.textContent=nm()};
 fx.push(s=>{C.forEach((g,i)=>g.ms.forEach(m=>m.visible=i==EYX.rd));txt(C[EYX.rd].sum)});
 return {t:'Retina + optic nerve diseases',s:'Next/Prev: 17 conditions | Select the abnormal area in the fundus',rd:5.8,rm:10,cam:[0,.03],tg:[0,0,0],ex:'<button id="eyrp">&lt; Prev</button><button id="eyrx" class="on">'+nm()+'</button>'}}];

/* ---------- PHOTO: rod cell, dark vs light ---------- */
EYX.N.photo=['Rod cell',c=>{
 const {ad,tb,sp,cy,dc,lb,txt}=c,
  P1=part('Synaptic spherule','Releases glutamate continuously in the dark (tonic); less in light. Synapses onto ON/OFF bipolar + horizontal cells.',1,'E:onoff'),
  P2=part('Nucleus (ONL)','Cell body region of the rod.',1),
  P3=part('Inner segment','Mitochondria (ATP), ER, Na+/K+ ATPase: pumps Na+ out and K+ in; K+ leaves through leak channels.',1),
  P4=part('Connecting cilium','Modified 9+0 cilium: only route for proteins from inner to outer segment.',1),
  P5=part('Outer segment: stacked discs','~1000 discs, each packed with RHODOPSIN (~10^8 molecules). New discs form at the base; tips are shed and eaten by the RPE (renewed ~10 days). Tap for the molecular cascade.',1,'E:cascade'),
  P6=part('Dark current','In the dark cGMP keeps CNG channels open: Na+ + Ca2+ enter the outer segment, K+ leaves the inner segment. Vm ~ -40 mV (partly depolarised).',1,'E:cascade'),
  P7=part('Voltage gauge','Light HYPERPOLARISES the rod to ~ -65 mV (graded, no spikes), which REDUCES glutamate release. Photoreceptors are the only sensory cells that hyperpolarise to their stimulus.',1);
 EYX.pl=false;EYX.btn.eypl=b=>{EYX.pl=!EYX.pl;b.textContent=EYX.pl?'Light: ON':'Dark state';b.classList.toggle('on',EYX.pl)};
 sp(0,3.1,0,.28,.22,.28,0x6fc4ff,P1,.95);tb([[0,2.9,0],[0,2.4,0]],.025,0x6fc4ff,P1,.9);sp(0,2.0,0,.3,.4,.3,0x2b3f7a,P2,.95);tb([[0,1.6,0],[0,1.4,0]],.03,0x6fc4ff,P2,.9);
 sp(0,.8,0,.36,.62,.36,0x4a9fe8,P3,.9);for(let k=0;k<6;k++)sp(Math.sin(k*1.1)*.16,.4+k*.18,Math.cos(k*1.1)*.16,.05,.03,.03,0xffb86a,P3,.95);
 tb([[0,.2,0],[0,-.05,0]],.035,0xdfefff,P4,.95);cy(0,-1.15,0,.33,2.2,0x3d7fd8,P5,.35);
 for(let k=0;k<13;k++)cy(0,-.25-k*.16,0,.3,.05,0x6fc4ff,P5,.95);
 const gauge=ad(new T.BoxGeometry(.3,1,.2),0xffb060,1.5,0,0,{op:.95},P7);
 const Na=[],K=[],G=[];for(let k=0;k<14;k++)Na.push({m:dc(new T.SphereGeometry(.045,8,6),0xffd24a,0,0,0,{op:1}),u:k/14,y:-.4-(k%7)*.28,s:k%2?1:-1});
 for(let k=0;k<8;k++)K.push({m:dc(new T.SphereGeometry(.045,8,6),0xc890ff,0,0,0,{op:1}),u:k/8,s:k%2?1:-1});
 for(let k=0;k<10;k++)G.push({m:dc(new T.SphereGeometry(.035,8,6),0x9fffd0,0,0,0,{op:1}),u:k/10,s:k%2?1:-1});
 const ph=dc(new T.SphereGeometry(.09,12,10),0xffffff,0,0,0,{op:1});let v=0,t0=0;
 fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;v+=((EYX.pl?1:0)-v)*.05;const dark=1-v;
  Na.forEach(a=>{a.u=(a.u+dt*.35)%1;a.m.visible=dark>.35;a.m.position.set(a.s*(1.1-.75*a.u),a.y,0)});
  K.forEach(a=>{a.u=(a.u+dt*.3)%1;a.m.position.set(a.s*(.4+.9*a.u),.8,0)});
  G.forEach(a=>{a.u=(a.u+dt*(.15+.35*dark))%1;a.m.visible=a.u<dark+.15;a.m.position.set(a.s*(.3+.7*a.u),3.1-.5*a.u,0)});
  ph.visible=v>.5;ph.position.set(0,3.6-((s*1.2)%1)*4.5,0);
  const h=.5+.95*v;gauge.scale.y=h;gauge.position.y=-.3+h/2;gauge.material.color.setHex(v>.5?0x4a9fe8:0xffb060);
  txt(EYX.pl?'LIGHT: rhodopsin > transducin > PDE6, cGMP falls, channels close, Vm -65 mV, glutamate DOWN':'DARK: cGMP high, CNG open, Na+/Ca2+ IN (dark current), Vm -40 mV, glutamate released continuously')});
 lb([['Synaptic spherule',[1.0,3.1,0]],['Nucleus',[.9,2.0,0]],['Inner segment',[.95,.8,0]],['Connecting cilium',[1.2,.1,0]],['Outer segment',[-1.05,-1.2,0]],['Dark current',[-1.15,-.5,0]],['Vm',[1.5,-1.0,0]]]);
 return {t:'Rod photoreceptor',s:'Dark / Light button: dark current + glutamate | Select a part to inspect it',rd:8.5,rm:13,cam:[0,.03],tg:[.2,.55,0],ex:'<button id="eypl">Dark state</button>'}}];

/* ---------- CASCADE: rhodopsin > transducin > PDE6 ---------- */
EYX.N.cascade=['Phototransduction',c=>{
 const {ad,tb,sp,bx,cy,dc,lb,txt}=c,
  P1=part('Disc membrane (bilayer)','Stacked membrane discs: the huge surface area holds ~10^8 rhodopsin molecules, so a single photon can be detected.',1),
  P2=part('Rhodopsin (opsin + 11-cis retinal)','7-transmembrane GPCR. A photon isomerises 11-cis to all-trans retinal = R* (metarhodopsin II). Rhodopsin kinase + arrestin switch it off. Tap for the visual cycle that rebuilds it.',1,'E:vcycle'),
  P3=part('Transducin (Gt)','G protein: R* swaps GDP for GTP on Galpha-t; each R* activates ~100s of transducins = AMPLIFICATION.',1),
  P4=part('PDE6 (phosphodiesterase)','Activated when Galpha-t-GTP removes its inhibitory gamma subunit. Hydrolyses cGMP to 5\u2032-GMP extremely fast.',1),
  P5=part('cGMP','Second messenger kept high in the dark by guanylate cyclase; holds CNG channels OPEN. Light makes it fall.',1),
  P6=part('CNG channel','Cyclic-nucleotide-gated cation channel in the plasma membrane: open with cGMP (Na+/Ca2+ in); closes when cGMP drops = hyperpolarisation.',1),
  P7=part('Plasma membrane','Outer segment surface, separate from the discs; carries the CNG channels + Na+/Ca2+ exchanger.',1);
 EYX.pa=false;EYX.btn.eypa=b=>{EYX.pa=!EYX.pa;b.textContent=EYX.pa?'Paused':'Playing';b.classList.toggle('on',!EYX.pa)};
 [1.1,-.4].forEach(y=>{bx(-.05,y,0,2.6,.07,.6,0x3d7fd8,P1,.9);bx(-.05,y-.12,0,2.6,.07,.6,0x3d7fd8,P1,.9);bx(-.05,y-.06,0,2.6,.05,.58,0x16306a,P1,.5)});
 bx(1.45,.3,0,.1,3,.6,0x3d7fd8,P7,.85);
 const ch=[.9,.2,-.5].map(y=>cy(1.45,y,0,.11,.3,0x6fe0a0,P6,.95,[0,0,1.5708]));
 const rho=[-.9,-.3,.4].map(x=>{const g=[-.06,0,.06].map(o=>cy(x+o,1.0,0,.03,.22,0x5a8fe0,P2,.95));const r=sp(x,1.0,.0,.04,.04,.04,0xffa040,P2,1);return {g,r,x}});
 const gt=sp(-.3,.72,0,.1,.1,.1,0x9fd0ff,P3,.95),gta=sp(-.3,.72,.12,.07,.07,.07,0xffb060,P3,1),gb=sp(-.2,.68,-.05,.06,.05,.06,0x7fb2ff,P3,.95);
 const pd=[.45,.62].map(x=>sp(x,.5,0,.09,.09,.09,0x7a8aa8,P4,.95));
 const cg=[];const rn=RN(11);for(let k=0;k<16;k++)cg.push({m:sp(-1.1+rn()*2.2,-.3+rn()*1.1,0,.045,.045,.045,0x6fe0a0,P5,.95),x:-1.1+rn()*2.2,y:-.3+rn()*1.1,r:rn(),p:rn()*6});
 const Na=[];for(let k=0;k<8;k++)Na.push({m:dc(new T.SphereGeometry(.04,8,6),0xffd24a,0,0,0,{op:1}),u:k/8,y:[.9,.2,-.5][k%3]});
 const ph=dc(new T.SphereGeometry(.1,12,10),0xffffff,-.3,3,0,{op:1});let tt=0,t0=0;
 const ST=['Dark: cGMP high, CNG channels open, Na+/Ca2+ flow in (-40 mV)','Photon hits rhodopsin: 11-cis to all-trans retinal = R* (metarhodopsin II)','R* activates transducin: GDP to GTP, Galpha-t-GTP is released','Galpha-t-GTP binds PDE6 > PDE6 ACTIVE','PDE6 hydrolyses cGMP to 5\u2032-GMP: cGMP level falls','CNG channels CLOSE: Na+/Ca2+ stop > hyperpolarisation (-65 mV) > less glutamate','Recovery: rhodopsin kinase + arrestin quench R*; guanylate cyclase rebuilds cGMP'];
 fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;if(!EYX.pa)tt=(tt+dt)%14;const p=tt;
  const act=p>3&&p<12.5,gm=act?k01((p-3.6)/1.6):0,pdeOn=p>6.8&&p<12.8,cf=p<7.2?1:p<9.5?1-.85*k01((p-7.2)/2.3):p<12.5?.15:.15+.85*k01((p-12.5)/1.5),open=cf>.45;
  ph.visible=p>2&&p<3.2;ph.position.set(-.3,3-(p-2)/1.2*1.9,0);
  rho[1].r.material.color.setHex(act?0xff5a20:0xffa040);rho[1].r.scale.setScalar(act?.065:.04);
  gt.position.set(-.3+.75*gm*0,.72-.0,0);gta.visible=act;gta.position.set(-.3+(.75*gm),.72-.2*gm,.12);gta.scale.setScalar(.07);
  pd.forEach(m=>m.material.color.setHex(pdeOn?0xff9a30:0x7a8aa8));
  cg.forEach(g=>{const x=g.m.userData.on;g.m.position.set(g.x+Math.sin(s*.8+g.p)*.05,g.y+Math.cos(s*.7+g.p)*.05,0);const dead=g.r>cf;g.m.material.color.setHex(dead?0x777777:0x6fe0a0);g.m.material.opacity=dead?.5:.95});
  ch.forEach(m=>m.material.color.setHex(open?0x6fe0a0:0xd84a4a));
  Na.forEach(a=>{a.u=(a.u+dt*.5)%1;a.m.visible=open;a.m.position.set(2.0-.7*a.u,a.y,0)});
  txt(ST[p<2?0:p<3.2?1:p<5.2?2:p<7.2?3:p<9.5?4:p<12.5?5:6])});
 lb([['Rhodopsin',[-.9,1.45,0]],['Transducin',[-.95,.55,0]],['PDE6',[.55,.15,0]],['cGMP',[-1.0,-.1,0]],['CNG channel',[1.9,.55,0]],['Disc',[-1.4,1.3,0]],['Na+ Ca2+',[2.0,-.2,0]]]);
 return {t:'Phototransduction cascade',s:'Rhodopsin > Transducin > PDE6 > cGMP down > channels close',rd:6.5,rm:10.5,cam:[0,.03],tg:[.3,.5,0],ex:'<button id="eypa" class="on">Playing</button>'}}];

/* ---------- ON/OFF bipolar processing ---------- */
EYX.N.onoff=['ON/OFF circuit',c=>{
 const {ad,tb,sp,bx,dc,poly,lb,txt}=c,
  P1=part('Cone terminal (glutamate)','Releases glutamate in the DARK; light hyperpolarises the cone, so glutamate release DROPS.',1),
  P2=part('ON bipolar cell','Receptor: mGluR6 (metabotropic) > TRPM1 channel. Glutamate CLOSES TRPM1, so light (less glutamate) DEPOLARISES the cell = sign-inverting. Axon ends in IPL sublamina b (inner).',1),
  P3=part('OFF bipolar cell','Receptors: AMPA/kainate (ionotropic, excitatory). Glutamate DEPOLARISES it, so light HYPERPOLARISES it = sign-conserving. Axon ends in sublamina a (outer).',1),
  P4=part('Horizontal cell','Lateral inhibition (feedback to photoreceptors) gives centre-surround receptive fields and contrast enhancement.',1),
  P5=part('IPL sublaminae a / b','Sublamina a (outer) = OFF; sublamina b (inner) = ON. Two parallel pathways code light increments and decrements.',1),
  P6=part('ON ganglion cell','Fires faster when light turns ON in its centre.',1),
  P7=part('OFF ganglion cell','Fires faster when light turns OFF (dark spot / light decrement).',1),
  P8=part('Optic nerve fibres','Ganglion-cell axons converge at the optic disc. Tap to see the fundus + disc.',1,'E:fundus');
 EYX.ls=false;EYX.btn.eyls=b=>{EYX.ls=!EYX.ls;b.textContent=EYX.ls?'Light: ON':'Light: OFF';b.classList.toggle('on',EYX.ls)};
 const cone=sp(0,-1.5,0,.5,.18,.2,0xa78bfa,P1,.95);tb([[0,-1.65,0],[0,-2.4,0]],.08,0xa78bfa,P1,.9);
 [-1.2,1.2].forEach(x=>sp(x,-1.5,0,.3,.12,.15,0x6a58a8,P1,.6));
 sp(0,-1.15,0,1.0,.05,.1,0x40c8c0,P4,.9);
 const onb=sp(-.45,0,0,.15,.22,.15,0x40e0d0,P2,.95),ofb=sp(.45,0,0,.15,.22,.15,0xff9f60,P3,.95);
 tb([[-.45,-.2,0],[-.3,-.9,0],[-.05,-1.4,0]],.02,0x40e0d0,P2,.9);sp(-.05,-1.42,0,.07,.07,.07,0x40e0d0,P2,1);tb([[-.45,.2,0],[-.45,1.0,0],[-.45,1.85,0]],.02,0x40e0d0,P2,.9);sp(-.45,1.9,0,.09,.07,.09,0x40e0d0,P2,1);
 tb([[.45,-.2,0],[.4,-.9,0],[.25,-1.4,0]],.02,0xff9f60,P3,.9);bx(.25,-1.4,0,.3,.04,.1,0xff9f60,P3,.95);tb([[.45,.2,0],[.45,.8,0],[.45,1.3,0]],.02,0xff9f60,P3,.9);sp(.45,1.35,0,.09,.07,.09,0xff9f60,P3,1);
 bx(0,1.35,-.1,1.6,.03,.1,0xffb890,P5,.7);bx(0,1.9,-.1,1.6,.03,.1,0x90f0e8,P5,.7);
 const gon=sp(-.45,2.6,0,.18,.18,.12,0x40e0d0,P6,.95),gof=sp(.45,2.6,0,.18,.18,.12,0xff9f60,P7,.95);
 tb([[-.45,2.45,0],[-.45,1.9,0]],.015,0x40e0d0,P6,.8);tb([[.45,2.45,0],[.45,1.35,0]],.015,0xff9f60,P7,.8);
 const ax=poly([[-.45,2.7,0],[-.45,3.3,0],[-.2,3.7,0]]),ax2=poly([[.45,2.7,0],[.45,3.3,0],[.2,3.7,0]]);tb([[-.45,2.7,0],[-.45,3.3,0],[-.2,3.7,0]],.02,0xf2e08a,P8,.9);tb([[.45,2.7,0],[.45,3.3,0],[.2,3.7,0]],.02,0xf2e08a,P8,.9);
 const gl=[];for(let k=0;k<14;k++)gl.push({m:dc(new T.SphereGeometry(.03,8,6),0x9fffd0,0,0,0,{op:1}),u:k/14,s:k%2?1:-1});
 const sk=[0,1,2].map(k=>({a:dc(new T.SphereGeometry(.05,8,6),0x40ffe0,0,0,0,{op:1}),b:dc(new T.SphereGeometry(.05,8,6),0xffb060,0,0,0,{op:1}),o:k/3}));
 let v=0,t0=0;fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;v+=((EYX.ls?1:0)-v)*.06;const dark=1-v;
  cone.material.opacity=.45+.5*dark;onb.material.opacity=.4+.55*v;ofb.material.opacity=.4+.55*dark;gon.material.opacity=.4+.55*v;gof.material.opacity=.4+.55*dark;
  gl.forEach(g=>{g.u=(g.u+dt*(.15+.45*dark))%1;g.m.visible=g.u<dark+.1;g.m.position.set(g.s*.5*g.u,-1.4+.9*g.u,0)});
  sk.forEach(k=>{const u=((s*.7+k.o)%1);k.a.visible=v>.5;k.b.visible=v<.5;k.a.position.copy(ax.getPointAt(u));k.b.position.copy(ax2.getPointAt(u))});
  txt(EYX.ls?'LIGHT: cone hyperpolarised, less glutamate > ON bipolar DEPOLARISES > ON ganglion FIRES; OFF bipolar hyperpolarises, OFF ganglion quiet':'DARK: cone releases glutamate > ON bipolar hyperpolarised (mGluR6), OFF bipolar depolarised (AMPA) > OFF ganglion fires')});
 lb([['Cone terminal',[-1.2,-1.8,0]],['Horizontal cell',[1.0,-1.0,0]],['ON bipolar (mGluR6)',[-1.1,.1,0]],['OFF bipolar (AMPA)',[1.1,.1,0]],['Sublamina a (OFF)',[1.3,1.4,0]],['Sublamina b (ON)',[-1.3,1.95,0]],['ON ganglion',[-1.15,2.65,0]],['OFF ganglion',[1.15,2.65,0]]]);
 return {t:'ON / OFF signal processing',s:'Light button: ON pathway vs OFF pathway | Select a part to inspect it',rd:9,rm:14,cam:[0,.03],tg:[0,.7,0],ex:'<button id="eyls">Light: OFF</button>'}}];

/* ---------- FUNDUS: optic disc, macula, blind spot ---------- */
EYX.N.fundus=['Fundus + optic disc',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,
  P1=part('Optic disc (blind spot)','Ganglion-cell axons leave and vessels enter here. NO rods/cones = blind spot, ~15 degrees temporal to fixation (~5x7 degrees). The brain fills the gap in. Tap for the visual pathway.',1,'E:nerve'),
  P2=part('Cup + rim','Central pale cup (cup:disc ratio ~0.3 normal). Glaucoma loses rim tissue: cup enlarges (0.8 = advanced). Use the button. Tap for retinal + optic nerve diseases.',1,'E:retdis'),
  P3=part('Macula + fovea','Macula (~5.5 mm) with the foveal pit at the centre: only cones, no vessels = sharpest vision. Dark/reddish because of RPE + xanthophyll pigment. Tap for the foveal anatomy.',1,'E:fovea'),
  P4=part('Retinal arteries','Central retinal artery (end artery of the ophthalmic artery) branches on the disc: superior + inferior temporal and nasal arcades. Occlusion (CRAO) = sudden painless blindness, cherry-red spot. Tap for the retinal circulation.',1,'E:retcirc'),
  P5=part('Retinal veins','Darker, wider than arteries; accompany them. Papilloedema = swollen disc from raised intracranial pressure.',1),
  P6=part('Retina (periphery)','Orange-red due to choroidal blood seen through the thin retina + RPE.',1),
  P7=part('Blind spot test','Close your LEFT eye, stare at the +, move the page closer/further (~25 cm): the dot vanishes when its image falls on the optic disc. Your brain fills the hole with the background.',1);
 EYX.cup=false;EYX.btn.eycp=b=>{EYX.cup=!EYX.cup;b.textContent=EYX.cup?'Cup:disc 0.8':'Cup:disc 0.3';b.classList.toggle('on',EYX.cup)};
 ad(new T.CircleGeometry(1.6,64),0xd9603b,0,0,0,{op:.97},P6);ad(new T.RingGeometry(1.5,1.6,64),0x7a2a1a,0,0,.01,{op:.9},P6);
 const D=[.75,-.1];ad(new T.CircleGeometry(.3,40),0xf2c9a0,D[0],D[1],.02,{op:1},P1);
 const cup=ad(new T.CircleGeometry(1,32),0xfff0cf,D[0],D[1],.03,{op:1,s:[.14,.14,1]},P2);
 ad(new T.CircleGeometry(.34,40),0xb8452c,-.5,-.05,.02,{op:.9},P3);sp(-.5,-.05,.03,.06,.06,.01,0x7a2a14,P3,1);
 const arc=(sg,dy,o)=>[[D[0],D[1],.04],[D[0]-.3,D[1]+sg*(.5+o),.04],[D[0]-1.0,D[1]+sg*(.95+o),.04],[-.45,D[1]+sg*(.55+o*.4),.04],[-1.2,D[1]+sg*(.5+o),.04]];
 [1,-1].forEach(sg=>{tb(arc(sg,0,0),.025,0xb71c1c,P4,.98);tb(arc(sg,0,.07),.035,0x6a1020,P5,.98);tb([[D[0],D[1],.04],[D[0]+.45,D[1]+sg*.35,.04],[D[0]+.8,D[1]+sg*.5,.04]],.022,0xb71c1c,P4,.98);tb([[D[0],D[1],.04],[D[0]+.4,D[1]+sg*.45,.04],[D[0]+.7,D[1]+sg*.7,.04]],.03,0x6a1020,P5,.98)});
 bx(0,-2.6,0,2.8,.55,.02,0xf8f8f8,P7,.98);bx(-1.05,-2.6,.02,.3,.04,.01,0x111111,P7,1);bx(-1.05,-2.6,.02,.04,.3,.01,0x111111,P7,1);ad(new T.CircleGeometry(.12,24),0x111111,.9,-2.6,.02,{op:1},P7);
 fx.push(s=>{const u=EYX.cup?.24:.14;cup.scale.x+=(u-cup.scale.x)*.08;cup.scale.y=cup.scale.x;txt(EYX.cup?'Glaucomatous cupping: cup:disc ~0.8, rim thinned, vessels bayonet over the edge':'Normal disc: cup:disc ~0.3. No photoreceptors on the disc = blind spot')});
 lb([['Optic disc',[1.2,.45,0]],['Cup',[.75,-.55,0]],['Macula / fovea',[-.5,-.55,0]],['Artery',[-.4,1.2,0]],['Vein',[.1,-1.2,0]],['Blind-spot test',[0,-3.0,0]]]);
 return {t:'Fundus: disc, macula, blind spot',s:'Left-eye fundus | cup button = glaucoma | select the disc to view the visual pathway',rd:5.8,rm:10,cam:[0,.03],tg:[0,-.5,0],ex:'<button id="eycp">Cup:disc 0.3</button>'}}];

/* ---------- NERVE: visual pathway + lesion field defects ---------- */
EYX.N.nerve=['Visual pathway',c=>{
 const {ad,tb,sp,bx,dc,poly,lb,txt}=c,
  P1=part('Optic nerve (CN II)','~1.2 million axons in four parts: intraocular (1 mm), intraorbital (25-30 mm, S-shaped), intracanalicular (~9 mm) and intracranial (~10 mm). Retina to chiasma ~50 mm. Damage = total blindness in that eye + RAPD. Optic neuritis (multiple sclerosis).',1),
  P2=part('Optic chiasma','NASAL retinal fibres (red) cross; TEMPORAL fibres (blue) stay. Pituitary tumour compresses it = bitemporal hemianopia.',1),
  P3=part('Optic tract','Carries fibres for the OPPOSITE visual field of both eyes. Lesion = contralateral homonymous hemianopia.',1),
  P4=part('Lateral geniculate nucleus','Thalamic relay with 6 layers (magno + parvo + konio cells); input is retinotopic.',1),
  P5=part('Optic radiations','Upper fibres (parietal) = inferior field; lower fibres loop through the temporal lobe (Meyer loop) = superior field: temporal lesion = "pie in the sky".',1),
  P6=part('Primary visual cortex (V1)','Calcarine sulcus of the occipital lobe; macula has a huge representation. Occipital infarct = homonymous hemianopia with macular sparing.',1),
  P7=part('Pituitary (relation)','Sits just below the chiasma in the sella turcica.',1),
  P8=part('Optic nerve head (disc)','Where the axons exit the eye and pass through the lamina cribrosa. Tap for the fundus view.',1,'E:fundus'),
  P9=part('Superior colliculus','Midbrain: receives retinotectal fibres; controls reflex saccades and orienting of the head and eyes to a visual stimulus.',1),
  P10=part('Pretectal area','Midbrain relay for the pupillary light reflex (fibres leave the tract before the LGN). Tap for the light-reflex pathway.',1,'E:plr'),
  P11=part('Edinger-Westphal nucleus','Parasympathetic nucleus of CN III: constricts the pupil and drives accommodation. Tap for the light reflex.',1,'E:plr'),
  P12=part('Visual association cortex (V2-V5)','Higher visual areas surrounding V1. Dorsal stream (V5/MT to parietal) = motion, "where/how"; ventral stream (V4 to temporal) = colour, form, faces, "what". Lesions: akinetopsia, achromatopsia, prosopagnosia.',1),
  P13=part('Occipital lobe','Posterior cerebral lobe that processes vision (V1 + association areas); supplied by the posterior cerebral artery (with a watershed MCA supply at the occipital pole = macular sparing).',1),
  PFc=part('Visual field charts','Left chart = left eye, right chart = right eye (as the patient sees). Black = lost field. Blind spot is temporal. Lesion site changes the pattern.',1),
  P14=part('Dorsal + ventral streams','Dorsal (where/how) goes up to the parietal lobe; ventral (what) goes down to the temporal lobe.',1);
 const RED=0xff7a6a,BLU=0x6fb0ff,paths=[];
 [-1,1].forEach(s=>{sp(s*.9,-2.0,0,.4,.4,.25,0xf2eee6,P1,.95);sp(s*.82,-1.68,0,.08,.08,.08,0xf2c9a0,P8,1);
  const nas=[[s*.8,-1.65,0],[s*.35,-1.1,0],[0,-.9,0],[-s*.35,-.4,0],[-s*.75,.6,0]],tem=[[s*1.0,-1.65,0],[s*.95,-1.0,0],[s*.85,-.1,0],[s*.75,.6,0]];
  tb(nas.slice(0,3),.045,RED,P1,.95);tb(nas.slice(2),.045,RED,P3,.95);tb(tem.slice(0,2),.045,BLU,P1,.95);tb(tem.slice(1),.045,BLU,P3,.95);
  sp(s*.75,.6,0,.2,.2,.2,0xc8a0ff,P4,.95);
  const rad=[[s*.75,.7,0],[s*1.4,1.1,0],[s*1.2,1.8,0],[s*.7,2.3,0]];tb(rad,.06,0xc8a0ff,P5,.95);sp(s*.55,2.4,0,.4,.2,.2,0xffb86a,P6,.95);
  tb([[s*.65,.35,0],[s*.45,.9,0],[s*.3,1.15,0]],.02,0xff9a4a,P9,.9);tb([[s*.65,.35,0],[s*.35,.8,0],[s*.2,.95,0]],.02,0x40c8c0,P10,.9);
  sp(s*.3,1.17,0,.1,.08,.08,0xff9a4a,P9,.95);sp(s*.2,.95,0,.07,.07,.07,0x40c8c0,P10,.95);sp(s*.12,1.35,0,.06,.06,.06,0xffd15a,P11,.95);
  sp(s*1.0,2.85,0,.3,.14,.12,0xe090ff,P12,.9);tb([[s*.6,2.55,0],[s*.9,2.78,0]],.02,0xe090ff,P12,.9);tb([[s*1.0,2.95,0],[s*1.6,3.4,0]],.02,0xe090ff,P14,.9);tb([[s*1.1,2.8,0],[s*1.9,2.4,0]],.02,0xe090ff,P14,.9);
  paths.push({cp:poly([...nas,[-s*.75,.7,0],[-s*1.4,1.1,0],[-s*1.2,1.8,0],[-s*.55,2.35,0]]),c:RED},{cp:poly([...tem,[s*1.4,1.1,0],[s*1.2,1.8,0],[s*.55,2.35,0]]),c:BLU})});
 sp(0,-.9,0,.16,.08,.1,0xffffff,P2,.8);sp(0,-.6,0,.22,.14,.14,0xffb0c0,P7,.9);sp(0,2.55,0,1.45,.65,.35,0xf0c0a0,P13,.12);
 /* lesion simulator: RIGHT side = left of the page (patient faces the bottom) */
 const LS=[['No lesion','Normal: each eye sees ~100 degrees temporal; the two fields overlap centrally',null,[]],
  ['Right optic nerve','Right optic nerve lesion: total loss of vision in the RIGHT eye (+ RAPD)',[-.85,-1.4],[[0,0,6.2832],null]],
  ['Chiasma','Chiasmal lesion (pituitary tumour): BITEMPORAL hemianopia',[0,-.9],[[-1.5708,3.1416],[1.5708,3.1416]]],
  ['Right optic tract','Right tract lesion: LEFT homonymous hemianopia (incongruous)',[-.5,-.1],[[1.5708,3.1416],[1.5708,3.1416]]],
  ['Right Meyer loop (temporal)','Right temporal lesion: LEFT superior quadrantanopia, "pie in the sky"',[-1.45,1.05],[[1.5708,1.5708],[1.5708,1.5708]]],
  ['Right parietal radiation','Right parietal lesion: LEFT inferior quadrantanopia, "pie on the floor"',[-1.3,1.85],[[3.1416,1.5708],[3.1416,1.5708]]],
  ['Right occipital cortex','Right V1 infarct (PCA): LEFT homonymous hemianopia WITH MACULAR SPARING',[-.55,2.4],[[1.5708,3.1416],[1.5708,3.1416]]]],
  LG=LS.map(()=>[]);
 [[-1.3,0xf4f4f4],[1.3,0xf4f4f4]].forEach((a,i)=>{ad(new T.CircleGeometry(.7,40),a[1],a[0],-3.7,0,{op:1},PFc);ad(new T.BoxGeometry(1.4,.015,.01),0x888888,a[0],-3.7,.01,{op:1},PFc);ad(new T.BoxGeometry(.015,1.4,.01),0x888888,a[0],-3.7,.01,{op:1},PFc);ad(new T.CircleGeometry(.07,16),0x111111,a[0]+(i?-.3:.3),-3.75,.02,{op:1},PFc)});
 LS.forEach((l,i)=>{const P=part(l[0],l[1],1);if(l[2])LG[i].push(ad(new T.TorusGeometry(.16,.035,8,16),0xff3030,l[2][0],l[2][1],.05,{op:1},P));
  [0,1].forEach(e=>{const m=l[3][e];if(m)LG[i].push(ad(new T.CircleGeometry(.7,40,m[0],m[1]),0x111111,[-1.3,1.3][e],-3.7,.015,{op:1},P))});
  if(i==6)[-1.3,1.3].forEach(x=>LG[i].push(ad(new T.CircleGeometry(.16,20),0xf4f4f4,x,-3.7,.025,{op:1},P)))});
 EYX.ln=EYX.ln||0;EYX.btn.eyln=b=>{EYX.ln=(EYX.ln+1)%LS.length;b.textContent=LS[EYX.ln][0]};
 const D=paths.map(p=>[0,1,2,3,4,5].map(()=>dc(new T.SphereGeometry(.035,8,6),p.c,0,0,0,{op:1})));
 fx.push(s=>{paths.forEach((p,i)=>D[i].forEach((d,j)=>d.position.copy(p.cp.getPointAt((s*.12+j/6)%1))));LG.forEach((a,i)=>a.forEach(m=>m.visible=i==EYX.ln));txt(EYX.ln?LS[EYX.ln][1]:'Left visual field > right brain, right field > left brain: nasal fibres cross at the chiasma. Lesion button: field defects')});
 lb([['Eye',[-1.8,-2.0,0]],['Optic nerve',[-1.7,-1.2,0]],['Chiasma',[0,-1.25,0]],['Pituitary',[.1,-.4,0]],['Optic tract',[-1.1,0,0]],['LGN',[-1.35,.6,0]],['Radiations',[-1.9,1.35,0]],['V1',[0,2.8,0]],['Sup. colliculus',[.95,1.15,0]],['Pretectal',[.95,.8,0]],['Edinger-Westphal',[.95,1.5,0]],['Assoc. cortex (V2-V5)',[1.7,3.1,0]],['Occipital lobe',[1.9,2.1,0]],['R eye field',[-1.3,-4.5,0]],['L eye field',[1.3,-4.5,0]]]);
 return {t:'Visual pathway + field defects',s:'Lesion button: select a site; view the visual field below | right side = left side of the page',rd:9,rm:14,cam:[0,.03],tg:[0,-.3,0],ex:'<button id="eyln" class="on">No lesion</button>'}}];
}

})();
