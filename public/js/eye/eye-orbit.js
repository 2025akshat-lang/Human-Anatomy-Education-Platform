/* Human Atlas - EYE module: eye-orbit.js  (v2: 8 movements, lacrimal apparatus, orbital vessels, orbital nerves, squint/ptosis/nystagmus, squint + oculoplastic surgery) */
(()=>{const {T,V3,EYX,RN,fx,part}=window.AtlasDetail;
{
const SPH=(a,m,r)=>[r*Math.sin(a)*Math.cos(m),r*Math.sin(a)*Math.sin(m),r*Math.cos(a)];
/* ---------- MUSCLES (right eye, oblique view) ---------- */
EYX.N.muscles=['Extraocular muscles',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,M={},
  PG=part('Globe','Eyeball (right eye, seen from the front-lateral side).',1),
  mu=(key,name,info,pts,col,r,lk)=>{const P=part(name,info,1,lk);M[key]={P,m:tb(pts,r||.1,col,P,.95),col};return P},
  RD=0xc0504a,OR=0xd9803a;
 sp(0,0,0,1,1,1,0xf2eee6,PG,.92);sp(0,0,.97,.3,.3,.05,0x4aa3a8,PG,.98);
 mu('sr','Superior rectus','Origin: annulus of Zinn. Insertion: superior sclera. Action: ELEVATES (+ adducts, intorts). Nerve: CN III (superior division).',[[0,.22,-2.8],[0,.5,-1.8],SPH(2.5,1.5708,1.1),SPH(1.8,1.5708,1.08),SPH(1.0,1.5708,1.05)],RD);
 mu('ir','Inferior rectus','Origin: annulus of Zinn. Insertion: inferior sclera. Action: DEPRESSES (+ adducts, extorts). Nerve: CN III (inferior division). Trapped in blow-out fractures.',[[0,-.22,-2.8],[0,-.5,-1.8],SPH(2.5,-1.5708,1.1),SPH(1.8,-1.5708,1.08),SPH(1.0,-1.5708,1.05)],RD);
 mu('lr','Lateral rectus','Origin: annulus of Zinn. Insertion: lateral sclera. Action: ABDUCTS. Nerve: CN VI (abducens): LR6. Palsy = convergent squint (tap for squints).',[[.22,0,-2.8],[.5,0,-1.8],SPH(2.5,0,1.1),SPH(1.8,0,1.08),SPH(1.0,0,1.05)],RD,.1,'E:squint');
 mu('mr','Medial rectus','Origin: annulus of Zinn. Insertion: medial sclera (5.5 mm behind the limbus, nearest). Action: ADDUCTS (strongest rectus). Nerve: CN III (inferior division). Tap for squint surgery.',[[-.22,0,-2.8],[-.5,0,-1.8],SPH(2.5,3.1416,1.1),SPH(1.8,3.1416,1.08),SPH(1.0,3.1416,1.05)],RD,.1,'E:squintsurg');
 mu('so','Superior oblique','Origin: sphenoid (near the annulus). Runs forward through the TROCHLEA (pulley), then back-laterally under the superior rectus. Action: INTORTS, depresses (when adducted), abducts. Nerve: CN IV (trochlear): SO4.',[[-.2,.2,-2.8],[-.45,.75,-1.4],[-.6,.98,.2],[-.62,1.0,.78],[-.2,1.06,.3],[.4,.95,-.05],[.81,.56,-.34]],OR,.075);
 mu('io','Inferior oblique','Origin: maxilla (orbital floor, anterior-medial). Passes under the globe to the posterior-lateral sclera. Action: EXTORTS, elevates (when adducted), abducts. Nerve: CN III (inferior division).',[[-.62,-.95,.7],[-.2,-1.12,.05],[.35,-1.0,-.3],[.59,-.74,-.43]],OR,.075);
 mu('lv','Levator palpebrae superioris','Origin: lesser wing of sphenoid. Inserts into the upper eyelid tarsus. Elevates the upper lid. Nerve: CN III (superior division). Palsy = ptosis (tap for ptosis).',[[0,.45,-2.6],[0,1.25,-.8],[0,1.45,.7],[0,1.1,1.25]],0xe8a0a0,.07,'E:squint');
 sp(-.62,1.0,.78,.07,.07,.04,0xf2e08a,PG,.95);
 const PZ=part('Annulus of Zinn (common tendinous ring)','Fibrous ring at the orbital apex: origin of the four recti. INSIDE the ring: optic nerve + ophthalmic artery, CN III (both divisions), CN VI, nasociliary nerve. OUTSIDE (above): lacrimal + frontal nerves, trochlear nerve, superior ophthalmic vein. Tap for the orbital nerves.',1,'E:orbnerves');ad(new T.TorusGeometry(.3,.05,8,24),0xe8dcc0,0,0,-2.8,{op:.95},PZ);
 const PO=part('Optic nerve (CN II)','Passes through the optic canal and the annulus of Zinn. Tap for the visual pathway.',1,'E:nerve');tb([[0,0,-.98],[0,0,-1.8],[0,0,-3.7]],.11,0xf2e08a,PO,.95);
 const PAo=part('Ophthalmic artery','First branch of the internal carotid; enters the orbit through the optic canal below the optic nerve. Tap for the full blood supply.',1,'E:orbvessels');tb([[.35,-.35,-3.6],[.25,-.3,-2.6],[.15,-.1,-1.5],[.1,-.05,-1.0]],.04,0xd03030,PAo,.95);
 const P3=part('Oculomotor nerve (CN III)','Superior division: SR + levator. Inferior division: MR, IR, IO + parasympathetic to the ciliary ganglion (pupil + accommodation). Palsy = "down and out" eye + ptosis + dilated pupil.',1,'E:orbnerves');
 const P4=part('Trochlear nerve (CN IV)','Thinnest, longest intracranial course; the only nerve leaving the brainstem dorsally. Supplies the superior oblique.',1,'E:orbnerves');
 const P6=part('Abducens nerve (CN VI)','Supplies the lateral rectus; long course = vulnerable to raised intracranial pressure. Palsy = cannot abduct, convergent squint.',1,'E:orbnerves');
 const J=[0,0,-3.3];
 tb([J,[0,.3,-2.2],[0,.66,-.9]],.02,0xf2e08a,P3,.95);tb([J,[0,-.3,-2.2],[0,-.66,-.9]],.02,0xf2e08a,P3,.95);tb([J,[-.3,0,-2.2],[-.66,0,-.9]],.02,0xf2e08a,P3,.95);tb([[0,-.5,-2.3],[-.3,-.9,-.2],[-.4,-1.02,.3]],.02,0xf2e08a,P3,.95);
 tb([[-.1,.3,-3.4],[-.4,.8,-1.8],[-.5,.98,-.3]],.02,0x8bd28b,P4,.95);tb([[.1,0,-3.4],[.5,0,-2.4],[.75,0,-1.4]],.02,0x7fb2ff,P6,.95);
 const PB=part('Orbital walls (bones)','Bony pyramid: roof = frontal, floor = maxilla + zygomatic + palatine, medial = ethmoid + lacrimal, lateral = zygomatic + greater wing of sphenoid. Tap for bones + foramina.',1,'E:orbit');
 bx(0,1.6,-1.2,2.4,.06,3.8,0xe9dfa8,PB,.13);bx(0,-1.6,-1.2,2.4,.06,3.8,0xd8c3a0,PB,.13);bx(1.5,0,-1.2,.06,3.2,3.8,0xe0d0c0,PB,.13);bx(-1.5,0,-1.2,.06,3.2,3.8,0xd0e0d0,PB,.13);
 /* 8 movements: 4 ductions/gazes + vergences + torsions */
 EYX.gz=0;const GZ=[
  ['Look RIGHT: right eye ABDUCTS (LR), left eye ADDUCTS (MR) = yoked pair',['lr']],
  ['Look LEFT: right eye ADDUCTS (MR), left eye abducts (LR)',['mr']],
  ['Look UP: ELEVATION by SR + IO (both eyes)',['sr','io']],
  ['Look DOWN: DEPRESSION by IR + SO (both eyes)',['ir','so']],
  ['Convergence: both medial recti ADDUCT (near object)',['mr']],
  ['Divergence: both lateral recti ABDUCT (back to far gaze)',['lr']],
  ['Intorsion: top of the eye rotates nasally = SR + SO',['sr','so']],
  ['Extorsion: top of the eye rotates temporally = IR + IO',['ir','io']]];
 EYX.btn.eygz=b=>{EYX.gz=(EYX.gz+1)%GZ.length;b.textContent=GZ[EYX.gz][0].split(':')[0]};
 fx.push(s=>{const a=GZ[EYX.gz][1],w=.5+.5*Math.sin(s*5);Object.keys(M).forEach(k=>M[k].m.material.color.setHex(a.includes(k)?(w>.5?0xff9a8a:0xff5a4a):M[k].col));txt(GZ[EYX.gz][0]+' (use the button to change gaze direction)')});
 lb([['SR',[0,1.05,-1.3]],['IR',[0,-1.05,-1.3]],['LR',[1.0,0,-1.8]],['MR',[-1.0,0,-1.8]],['SO',[-.35,1.25,.0]],['IO',[-.2,-1.3,.2]],['Trochlea',[-.9,1.2,.8]],['Optic nerve',[.4,.3,-3.4]],['Annulus of Zinn',[.7,.5,-2.8]],['Levator',[.5,1.5,.7]],['Ophthalmic artery',[.7,-.5,-2.2]]]);
 return {t:'Extraocular muscles + nerves',s:'Gaze button: 8 directions show the active muscles | LR6 SO4 AO3',rd:8,rm:12.5,cam:[.6,.25],tg:[0,0,-1],ex:'<button id="eygz" class="on">Look RIGHT</button>'}}];

/* ---------- ORBIT: bones + foramina ---------- */
EYX.N.orbit=['Orbit bones',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,
  PF=part('Frontal bone (roof)','Orbital roof + supraorbital margin; holds the lacrimal gland fossa and the trochlear pit. Supraorbital notch/foramen: supraorbital nerve (V1).',1),
  PZ=part('Zygomatic bone (lateral wall + rim)','Strong lateral rim + part of the lateral wall (with the greater wing of sphenoid). Zygomatic fracture can flatten the cheek and cause diplopia.',1),
  PM=part('Maxilla + palatine (floor)','Thin floor over the maxillary sinus: "blow-out" fracture lets the inferior rectus/orbital fat herniate = diplopia on up-gaze, infraorbital numbness.',1),
  PE=part('Ethmoid + lacrimal (medial wall)','Lamina papyracea (paper-thin ethmoid) = easy spread of sinus infection (orbital cellulitis). Lacrimal bone holds the lacrimal sac fossa.',1),
  PS=part('Sphenoid (apex + lesser/greater wings)','Forms the apex with the optic canal (lesser wing) and the superior orbital fissure between the two wings.',1),
  PA=part('Optic canal','CN II + ophthalmic artery (in the lesser wing of sphenoid). Tap for the orbital blood supply.',1,'E:orbvessels'),
  PB=part('Superior orbital fissure','CN III, IV, VI, ophthalmic division V1 (lacrimal, frontal, nasociliary) + superior ophthalmic vein. Injury = ophthalmoplegia + ptosis + dilated pupil. Tap for the orbital nerves.',1,'E:orbnerves'),
  PI=part('Inferior orbital fissure','Maxillary nerve V2 (zygomatic branch), infraorbital vessels, inferior ophthalmic vein tributaries; continues as the infraorbital canal.',1,'E:orbnerves'),
  PN=part('Infraorbital foramen','Exit of the infraorbital nerve (V2) on the maxilla ~1 cm below the rim: sensation of cheek + upper lip.',1,'E:orbnerves'),
  PL=part('Nasolacrimal canal','Tears drain: puncta > canaliculi > lacrimal sac > nasolacrimal duct > inferior meatus of the nose. Blocked duct = watering eye (epiphora). Tap for the lacrimal apparatus.',1,'E:lacrimal'),
  plate=(a,b,w,col,P,vert)=>{const m=ad(new T.BoxGeometry(w,.08,1),col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{op:.55},P);m.lookAt(V3(b));if(vert)m.rotateZ(Math.PI/2);m.scale.z=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return m};
 plate([0,.95,1.2],[0,.15,-2.8],1.7,0xe9dfa8,PF);plate([0,-.8,1.2],[0,-.15,-2.8],1.5,0xd8b890,PM);plate([-.85,0,1.2],[-.2,0,-2.8],1.4,0xb8e0c0,PE,1);plate([.9,0,1.2],[.25,0,-2.8],1.4,0xd8b8e8,PZ,1);
 bx(0,0,-2.9,.9,.9,.1,0xf0b0a0,PS,.6);
 ad(new T.TorusGeometry(.1,.025,8,20),0xffd24a,-.15,.2,-2.84,{op:1},PA);ad(new T.TorusGeometry(.1,.025,8,20),0x6fe0a0,.15,-.05,-2.84,{op:1,s:[2.2,.6,1]},PB);
 tb([[.55,-.5,-1.2],[.35,-.35,-2.0],[.25,-.25,-2.8]],.035,0x6fb0ff,PI,.95);ad(new T.TorusGeometry(.07,.02,8,16),0xff9f60,0,-1.0,1.25,{op:1},PN);ad(new T.TorusGeometry(.07,.02,8,16),0xffe36a,-.3,.97,1.25,{op:1},PF);
 tb([[-.75,-.35,1.0],[-.75,-.8,.9],[-.7,-1.5,.5]],.04,0x6fe0e8,PL,.95);
 lb([['Frontal',[0,1.2,.0]],['Zygomatic',[1.35,0,.2]],['Maxilla (floor)',[0,-1.2,.2]],['Ethmoid + lacrimal',[-1.5,.35,.3]],['Sphenoid',[0,.8,-2.9]],['Optic canal',[-.6,.5,-2.9]],['SOF',[.7,-.35,-2.9]],['IOF',[.8,-.65,-1.8]],['Infraorbital foramen',[0,-1.3,1.3]],['Nasolacrimal canal',[-1.1,-1.0,.9]]]);
 txt('Orbit = 7 bones: frontal, zygomatic, maxilla, sphenoid, ethmoid, lacrimal, palatine');
 return {t:'Orbit: 7 bones + openings',s:'Bony pyramid + foramina | Select a part to inspect it',rd:8,rm:12.5,cam:[.5,.3],tg:[0,0,-.8]}}];

/* ---------- LACRIMAL APPARATUS ---------- */
EYX.N.lacrimal=['Lacrimal apparatus',c=>{
 const {ad,tb,sp,poly,dc,lb,txt}=c,
  PEy=part('Eye surface + tear film','Tears (lipid + aqueous + mucin) are spread by each blink from the lateral side to the medial canthus. Basal tears come from accessory glands (Krause, Wolfring); reflex tears from the main gland.',1),
  PG=part('Lacrimal gland','Almond-sized gland in the lacrimal fossa of the frontal bone (superolateral orbit); orbital + palpebral lobes separated by the levator aponeurosis. Parasympathetic secretomotor supply via facial nerve > greater petrosal > pterygopalatine ganglion > zygomatic > lacrimal nerve (V1). Sjogren syndrome = dry eye.',1),
  PD=part('Gland ducts (~12)','Open into the superior conjunctival fornix laterally.',1),
  PP=part('Lacrimal puncta','Tiny (~0.3 mm) openings on a small papilla at the medial end of each lid margin, ~6 mm from the canthus. Punctal stenosis or eversion = watering.',1),
  PC=part('Canaliculi (upper + lower)','Each ~10 mm: short vertical part then horizontal; usually join as a common canaliculus before entering the sac. Pumped by orbicularis oculi (CN VII).',1),
  PS=part('Lacrimal sac','Lies in the lacrimal fossa between the anterior and posterior lacrimal crests; the medial palpebral ligament crosses in front. Infection = dacryocystitis (painful swelling below the medial canthus).',1),
  PN=part('Nasolacrimal duct','Membranous duct (~12-18 mm) opening below the inferior turbinate (valve of Hasner). Congenital blockage is common in infants (often opens by 1 year); treated by massage, probing, or DCR in adults.',1),
  PM=part('Inferior meatus (nose)','Tears finally drain into the nose: why crying gives a runny nose.',1);
 EYX.lk=false;EYX.btn.eylk=b=>{EYX.lk=!EYX.lk;b.textContent=EYX.lk?'Duct: BLOCKED':'Duct: normal';b.classList.toggle('on',EYX.lk)};
 ad(new T.CircleGeometry(1,40),0xf2eee6,0,0,0,{op:1,s:[2,.85,1]},PEy);ad(new T.CircleGeometry(1,32),0x4aa3a8,0,0,.01,{op:1,s:[.5,.5,1]},PEy);ad(new T.CircleGeometry(1,24),0x050507,0,0,.02,{op:1,s:[.18,.18,1]},PEy);
 sp(1.8,1.25,0,.55,.3,.18,0xe8a0b0,PG,.95);sp(1.25,.85,0,.3,.18,.12,0xf0b0c0,PG,.95);
 [[1.5,.9],[1.4,.85],[1.3,.8]].forEach((a,i)=>tb([[1.7-i*.05,1.0,0],[a[0],a[1]-.25,0],[1.2-i*.1,.45,0]],.014,0xd09090,PD,.95));
 sp(-1.55,.14,.02,.045,.045,.03,0x222222,PP,1);sp(-1.55,-.16,.02,.045,.045,.03,0x222222,PP,1);
 tb([[-1.55,.14,0],[-1.75,.1,0],[-2.1,-.35,0]],.025,0x6fe0e8,PC,.95);tb([[-1.55,-.16,0],[-1.8,-.3,0],[-2.1,-.4,0]],.025,0x6fe0e8,PC,.95);
 const sac=sp(-2.25,-.8,0,.22,.42,.2,0x7fc8ff,PS,.8);tb([[-2.25,-1.2,0],[-2.2,-1.7,0],[-2.0,-2.4,0]],.07,0x5fb8d8,PN,.9);sp(-1.9,-2.65,0,.5,.25,.2,0xf0a0a0,PM,.5);
 const cp=poly([[1.5,.85,.05],[.9,.45,.05],[.2,.1,.05],[-.7,0,.05],[-1.55,-.16,.05],[-2.05,-.4,.05],[-2.25,-.8,.05],[-2.2,-1.5,.05],[-2.0,-2.4,.05]]),D=[],W=[];
 for(let k=0;k<14;k++)D.push({m:dc(new T.SphereGeometry(.035,8,6),0x9fe0ff,0,0,0,{op:1}),u:k/14,k});
 [[-1.0,-.78],[-.8,-.82],[-1.2,-.82]].forEach(a=>W.push(dc(new T.SphereGeometry(.06,8,6),0x9fe0ff,a[0],a[1],.06,{op:.9})));
 let p=0,t0=0;fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;p+=((EYX.lk?1:0)-p)*.04;
  D.forEach(d=>{d.u=(d.u+dt*.09)%1;if(EYX.lk&&d.u>.74-(d.k%14)*.012&&d.u<.95)d.u=.74-(d.k%14)*.012;d.m.position.copy(cp.getPointAt(Math.min(.999,d.u)))});
  W.forEach(w=>w.scale.setScalar(.01+p));sac.scale.set(.22+.18*p,.42+.25*p,.2);sac.material.color.setHex(p>.5?0xe05a4a:0x7fc8ff);
  txt(EYX.lk?'Duct BLOCKED: tears back up = watering (epiphora), sac swells; infection = dacryocystitis. Infants: massage/probing; adults: DCR':'Gland > fornix > across the eye (blink) > puncta > canaliculi > sac > nasolacrimal duct > inferior meatus (nose)')});
 lb([['Lacrimal gland',[1.8,1.75,0]],['Gland ducts',[.9,1.1,0]],['Puncta',[-1.2,.7,0]],['Canaliculi',[-1.9,.45,0]],['Lacrimal sac',[-3.0,-.8,0]],['Nasolacrimal duct',[-3.2,-1.7,0]],['Inferior meatus',[-1.0,-2.9,0]]]);
 return {t:'Lacrimal apparatus',s:'Duct button: normal vs blocked (epiphora) | Select a part to inspect it',rd:7,rm:12,cam:[0,.05],tg:[-.3,-.6,0],ex:'<button id="eylk">Duct: normal</button>'}}];

/* ---------- ORBITAL BLOOD SUPPLY (right eye, oblique view) ---------- */
EYX.N.orbvessels=['Orbital blood supply',c=>{
 const {ad,tb,sp,lb,txt}=c,AR=[],VN=[],A=m=>{AR.push(m);return m},V=m=>{VN.push(m);return m},
  PG=part('Globe','Eyeball (right eye). Blood supply: central retinal artery (inner retina) + ciliary arteries (choroid, uvea, optic nerve head, sclera).',1),
  PO=part('Optic nerve (CN II)','Supplied by pial branches, the central retinal artery and the short posterior ciliary arteries.',1,'E:nerve'),
  PCh=part('Choroidal circulation','From the short + long posterior ciliary arteries into the choriocapillaris: very high blood flow, feeds the photoreceptors and fovea. A cilioretinal artery (~20% of eyes) can spare the macula in CRAO.',1),
  PICA=part('Internal carotid artery','Gives off the ophthalmic artery just after leaving the cavernous sinus. Carotid emboli > amaurosis fugax (transient monocular blindness).',1),
  PAo=part('Ophthalmic artery','Enters the orbit through the optic canal below the optic nerve, then crosses above it. Branches: central retinal, ciliary (short, long, anterior), lacrimal, supraorbital, supratrochlear, ethmoidal, muscular, dorsal nasal.',1),
  PCRA=part('Central retinal artery','Enters the optic nerve ~1 cm behind the globe and supplies the inner retina. END artery: occlusion (CRAO) = sudden painless vision loss with a cherry-red spot. Tap for the fundus.',1,'E:fundus'),
  PCRV=part('Central retinal vein','Leaves with the artery and drains into the superior ophthalmic vein or cavernous sinus. Occlusion (CRVO) = "blood and thunder" fundus.',1,'E:fundus'),
  PSP=part('Short posterior ciliary arteries (6-20)','Pierce the sclera around the optic nerve to supply the choroid and the optic nerve head.',1),
  PON=part('Optic nerve head supply (circle of Zinn-Haller)','Prelaminar/laminar head from the SPCAs; retrolaminar from pial branches. SPCA insufficiency = ischaemic optic neuropathy (non-arteritic or arteritic from giant cell arteritis).',1),
  PLP=part('Long posterior ciliary arteries (2)','Medial + lateral: run in the suprachoroidal space along the horizontal meridian to the ciliary body and iris.',1),
  PAC=part('Anterior ciliary arteries (~7)','From the muscular arteries to the recti; pierce the sclera near the insertions and join the major arterial circle. Operating on 3+ recti at once risks anterior segment ischaemia.',1),
  PMA=part('Major arterial circle of the iris','Formed by the LPCAs + ACAs in the ciliary body; feeds the iris and ciliary processes.',1),
  PSV=part('Superior ophthalmic vein','Main orbital vein: runs with the artery, leaves via the superior orbital fissure into the cavernous sinus. Joins the angular vein and has NO valves: facial infection (danger area) can spread to the cavernous sinus.',1),
  PIV=part('Inferior ophthalmic vein','Runs along the floor; joins the SOV or drains to the pterygoid plexus through the inferior orbital fissure.',1),
  PVV=part('Vortex veins (4)','Exit just behind the equator and drain the choroid, ciliary body and iris into the ophthalmic veins.',1),
  PCS=part('Cavernous sinus','Receives the ophthalmic veins; contains CN III, IV, V1, V2, VI + the ICA. Thrombosis = proptosis, chemosis, ophthalmoplegia.',1);
 EYX.vs=EYX.vs||0;const VM=['Arteries + veins','Arteries only','Veins only'];EYX.btn.eyvs=b=>{EYX.vs=(EYX.vs+1)%3;b.textContent=VM[EYX.vs]};
 sp(0,0,0,1,1,1,0xf2eee6,PG,.3);sp(0,0,0,.97,.97,.97,0x6a2f2a,PCh,.3);sp(0,0,.97,.3,.3,.05,0x4aa3a8,PG,.98);tb([[0,0,-.98],[0,0,-1.8],[0,0,-3.7]],.11,0xf2e08a,PO,.6);
 A(sp(.5,-.3,-4.0,.18,.18,.18,0xb02020,PICA,.9));
 A(tb([[.5,-.3,-3.9],[.3,-.25,-2.9],[.3,-.1,-1.9],[.05,.22,-1.4],[-.35,.3,-.9],[-.6,.45,-.2],[-.75,.65,.7]],.045,0xd03030,PAo,.95));
 A(tb([[.1,.12,-1.8],[0,0,-1.75],[0,0,-1.0]],.03,0xff3030,PCRA,1));V(tb([[0,-.03,-1.0],[0,-.03,-1.7],[-.05,-.2,-2.0],[0,.1,-2.6]],.03,0x4a7fe0,PCRV,1));
 for(let k=0;k<6;k++){const m=k*1.05;A(tb([[.2,.1,-1.8],SPH(2.95,m,1.1),SPH(2.75,m,1.0)],.018,0xff7a5a,PSP,.95))}
 A(ad(new T.TorusGeometry(.15,.02,8,16),0xff8060,0,0,-1.0,{op:.95},PON));
 [0,Math.PI].forEach(m=>{const p=[];for(let a=2.85;a>=1.29;a-=.31)p.push(SPH(a,m,.96));A(tb(p,.022,0xffb040,PLP,.95))});
 [0,1.5708,3.1416,4.7124].forEach(m=>A(tb([SPH(2.2,m,1.25),SPH(1.4,m,1.06),SPH(1.0,m,1.02)],.02,0xff9a4a,PAC,.95)));
 A(ad(new T.TorusGeometry(.5,.02,8,24),0xff9a4a,0,0,.87,{op:.95},PMA));
 V(tb([[-.8,.9,1.1],[-.5,1.0,.3],[-.1,.75,-1.4],[.15,.3,-2.8],[.1,.1,-3.6]],.05,0x4a7fe0,PSV,.95));V(tb([[.3,-.8,.8],[.2,-1.0,-.5],[.15,-.5,-2.0],[.15,.1,-2.9]],.035,0x6a9ff0,PIV,.95));
 [.785,2.36,3.93,5.5].forEach(m=>V(tb([SPH(1.75,m,.98),SPH(2.1,m,1.3),SPH(2.4,m,1.9)],.03,0x4a7fe0,PVV,.95)));
 V(sp(.1,.1,-3.9,.3,.25,.25,0x3a5fc0,PCS,.8));
 fx.push(s=>{AR.forEach(m=>m.visible=EYX.vs!=2);VN.forEach(m=>m.visible=EYX.vs!=1);
  txt('ICA > ophthalmic artery > central retinal (inner retina) + ciliary arteries (choroid, uvea, nerve head) | veins: vortex + central retinal > ophthalmic veins > cavernous sinus')});
 lb([['ICA',[.9,-.5,-4.0]],['Ophthalmic artery',[.8,-.45,-2.9]],['Central retinal artery',[.35,.35,-1.5]],['Short ciliary',[-.5,.9,-1.3]],['Long ciliary',[.3,1.2,.4]],['Anterior ciliary',[-1.25,.4,1.0]],['Major arterial circle',[.0,.85,1.15]],['Vortex vein',[1.4,.9,-.6]],['Sup. ophthalmic vein',[-1.1,1.0,-.4]],['Cavernous sinus',[.8,.4,-3.9]]]);
 return {t:'Orbital blood supply',s:'Button: arteries / veins | ICA > ophthalmic artery > ciliary + retinal',rd:8.5,rm:13,cam:[.6,.25],tg:[0,0,-1.2],ex:'<button id="eyvs" class="on">'+VM[EYX.vs]+'</button>'}}];

/* ---------- ORBITAL NERVES (right eye, oblique view) ---------- */
EYX.N.orbnerves=['Orbital nerves',c=>{
 const {ad,tb,sp,lb,txt}=c,GR=[[],[],[],[]],g=(i,m)=>{GR[i].push(m);return m},J=[0,0,-3.3],NM=['Motor (III, IV, VI)','Sensory (V1, V2)','Autonomic','Facial (VII)'],
  PG=part('Globe','Eyeball (right eye).',1),PO=part('Optic nerve (CN II)','Special sensory (vision); not a motor nerve.',1,'E:nerve'),PZ=part('Annulus of Zinn','Ring at the apex; many nerves pass through it.',1),
  P3=part('Oculomotor nerve (CN III)','Superior division: SR + levator. Inferior division: MR, IR, IO + parasympathetic root to the ciliary ganglion. Palsy: down-and-out eye, ptosis, dilated pupil.',1),
  P4=part('Trochlear nerve (CN IV)','Supplies the superior oblique; passes OUTSIDE the annulus. Palsy: vertical diplopia, head tilt.',1),
  P6=part('Abducens nerve (CN VI)','Supplies the lateral rectus; long course makes it vulnerable to raised intracranial pressure. Palsy: convergent squint.',1,'E:squint'),
  PLa=part('Lacrimal nerve (V1)','Sensation of the lacrimal gland + upper lateral lid; carries the secretomotor fibres from the zygomatic branch of V2 to the gland.',1),
  PFr=part('Frontal nerve (V1)','Largest V1 branch; runs above the levator. Splits into the supraorbital (forehead + scalp) and supratrochlear nerves.',1),
  PNc=part('Nasociliary nerve (V1)','Passes inside the annulus. Gives the long ciliary nerves, the sensory root of the ciliary ganglion, ethmoidal and infratrochlear nerves. Hutchinson sign (vesicles on the nose tip) warns of ocular herpes zoster.',1),
  PLc=part('Long ciliary nerves (2)','Run on the globe to the cornea, iris and ciliary body: corneal sensation (afferent of the corneal reflex) + sympathetic fibres to the dilator pupillae.',1),
  PV2=part('Infraorbital nerve (V2)','Enters through the inferior orbital fissure, runs in the floor groove, exits at the infraorbital foramen: lower lid, cheek, upper lip. Numb after blow-out fractures.',1),
  PCg=part('Ciliary ganglion','Parasympathetic ganglion ~1 cm behind the globe, lateral to the optic nerve. Parasympathetic root from CN III, sensory root from the nasociliary; sympathetic fibres pass through without synapsing. Tap for the light reflex.',1,'E:plr'),
  PSc=part('Short ciliary nerves (6-10)','Ganglion to globe: parasympathetic to the sphincter pupillae + ciliary muscle, plus sensory and vasomotor fibres.',1,'E:plr'),
  PSy=part('Sympathetic supply','Hypothalamus > spinal cord T1 > superior cervical ganglion > carotid plexus > ophthalmic plexus. Supplies the dilator pupillae, Muller muscle (upper lid) and facial sweat glands. Lesion = Horner syndrome (miosis, partial ptosis, anhidrosis).',1),
  POr=part('Orbicularis oculi','Sphincter muscle of the lids: palpebral part (blink) + orbital part (forced closure). Nerve: CN VII.',1),
  PVII=part('Facial nerve (CN VII)','Temporal + zygomatic branches supply orbicularis oculi. Palsy: lagophthalmos, poor blink, exposure keratitis, Bell phenomenon, lower-lid ectropion. Also carries lacrimal secretomotor fibres (greater petrosal nerve).',1);
 EYX.nv=EYX.nv||0;EYX.btn.eynv=b=>{EYX.nv=(EYX.nv+1)%4;b.textContent=NM[EYX.nv]};
 sp(0,0,0,1,1,1,0xf2eee6,PG,.5);sp(0,0,.97,.3,.3,.05,0x4aa3a8,PG,.98);tb([[0,0,-.98],[0,0,-1.8],[0,0,-3.7]],.11,0xf2e08a,PO,.6);ad(new T.TorusGeometry(.3,.05,8,24),0xe8dcc0,0,0,-2.8,{op:.95},PZ);
 sp(.4,0,-1.9,.1,.08,.1,0xffd15a,PCg,1);
 g(0,tb([J,[0,.3,-2.2],[0,.66,-.9]],.02,0xf2e08a,P3,.95));g(0,tb([J,[0,-.3,-2.2],[0,-.66,-.9]],.02,0xf2e08a,P3,.95));g(0,tb([J,[-.3,0,-2.2],[-.66,0,-.9]],.02,0xf2e08a,P3,.95));g(0,tb([[0,-.5,-2.3],[-.3,-.9,-.2],[-.4,-1.02,.3]],.02,0xf2e08a,P3,.95));
 g(0,tb([[-.1,.3,-3.4],[-.4,.8,-1.8],[-.5,.98,-.3]],.02,0x8bd28b,P4,.95));g(0,tb([[.1,0,-3.4],[.5,0,-2.4],[.75,0,-1.4]],.02,0x7fb2ff,P6,.95));
 g(1,tb([[.35,.15,-3.3],[.9,.55,-1.5],[1.1,.85,.4]],.02,0xffa050,PLa,.95));
 g(1,tb([[-.05,.3,-3.3],[0,.9,-1.5],[0,1.05,.4],[.15,1.15,1.3]],.025,0xffa050,PFr,.95));g(1,tb([[0,1.05,.4],[-.3,1.1,1.3]],.02,0xffa050,PFr,.95));
 g(1,tb([J,[-.2,.1,-2.0],[-.5,.5,-.7],[-.6,.8,.3]],.022,0xffd070,PNc,.95));
 [.8,3.9].forEach(m=>g(1,tb([[-.2,.1,-1.5],SPH(2.9,m,1.15),SPH(1.1,m,1.0)],.012,0xffd070,PLc,.95)));
 g(1,tb([[.3,-.4,-3.2],[.5,-.85,-1.8],[.5,-1.0,-.2],[.1,-1.15,1.3]],.025,0xff8040,PV2,.95));
 g(2,tb([[0,-.35,-2.4],[.2,-.25,-2.1],[.4,0,-1.9]],.02,0xffc84a,PCg,.95));
 for(let k=0;k<6;k++){const m=k*1.05;g(2,tb([[.4,0,-1.9],SPH(2.9,m,1.15),SPH(2.75,m,1.0)],.012,0xf2e08a,PSc,.95))}
 g(2,tb([[-.4,-.3,-3.9],[-.1,-.1,-2.8],[.2,.12,-2.0],[.4,.12,-1.2]],.02,0x7fb2ff,PSy,.95));g(2,tb([[.4,.12,-1.2],[.2,.8,-.2],[0,1.3,.9]],.015,0x7fb2ff,PSy,.95));
 g(3,ad(new T.TorusGeometry(1.45,.1,8,32),0xc0504a,0,0,1.4,{op:.5,s:[1,.7,1]},POr));
 g(3,tb([[3.0,-.8,.6],[2.3,-.4,1.1],[1.6,-.2,1.4]],.03,0xd080e0,PVII,.95));g(3,tb([[2.3,-.4,1.1],[1.8,.7,1.4],[.8,1.1,1.5]],.025,0xd080e0,PVII,.95));g(3,tb([[2.3,-.4,1.1],[1.5,-.9,1.4],[.2,-1.0,1.5]],.025,0xd080e0,PVII,.95));
 const TX=['Motor: CN III (SR, MR, IR, IO, levator), CN IV (SO), CN VI (LR). LR6 SO4 AO3','Sensory: V1 (lacrimal, frontal, nasociliary + long ciliary) and V2 (infraorbital). Cornea = V1','Autonomic: parasympathetic (E-W > CN III > ciliary ganglion > short ciliary) = constrictor + accommodation | sympathetic (T1) = dilator + Muller','Facial: orbicularis oculi closes the lids. Palsy = cannot close the eye = exposure keratitis'];
 fx.push(s=>{GR.forEach((a,i)=>a.forEach(m=>m.visible=i==EYX.nv));txt(TX[EYX.nv])});
 lb([['Optic nerve',[.4,.3,-3.4]],['Annulus of Zinn',[.7,.5,-2.8]],['Ciliary ganglion',[.9,.1,-1.9]]]);
 return {t:'Orbital nerves',s:'Button: motor / sensory / autonomic / facial | Select a nerve to inspect it',rd:8.5,rm:13,cam:[.6,.25],tg:[0,0,-1.2],ex:'<button id="eynv" class="on">'+NM[EYX.nv]+'</button>'}}];

/* ---------- SQUINT, NYSTAGMUS, PTOSIS (front view, patient faces the viewer) ---------- */
EYX.N.squint=['Squint + related',c=>{
 const {ad,lb,txt}=c,
  PS=part('Eyes (strabismus)','Strabismus = misaligned visual axes. Tropia = manifest, phoria = latent (cover test). Concomitant (same angle in all gazes: childhood, accommodative esotropia with hypermetropia) vs incomitant/paralytic (angle varies with gaze). In children: suppression > AMBLYOPIA, so treat early (glasses, patching, surgery); in adults: diplopia. Tap for squint surgery.',1,'E:squintsurg'),
  PL=part('Eyelids (ptosis)','Ptosis = drooping upper lid. Congenital (poor levator), aponeurotic (age), neurogenic (CN III, Horner), myogenic (myasthenia), mechanical. Assess margin-reflex distance + levator function. Tap for surgery.',1,'E:squintsurg'),
  PB=part('Hirschberg corneal light reflex','Shine a torch: the reflex sits centrally in both pupils when aligned. In the deviated eye it falls off-centre (esotropia: temporal side; exotropia: nasal side); ~1 mm shift is ~7 degrees.',1),
  CI=r=>new T.CircleGeometry(r,32),
  CD=[['Normal (orthophoria)','Normal: eyes aligned, corneal light reflexes central in both pupils',[0,0],[0,0],.38,.38,.13,false],
   ['Esotropia','Esotropia (convergent squint): left eye turns IN, reflex falls temporal. Commonest in children (accommodative with hypermetropia)',[0,0],[-.3,0],.38,.38,.13,false],
   ['Exotropia','Exotropia (divergent squint): left eye turns OUT, reflex falls nasal. Intermittent exotropia (distance, fatigue) is commonest',[0,0],[.3,0],.38,.38,.13,false],
   ['Hypertropia','Hypertropia: left eye higher = vertical diplopia in adults. Causes: SO palsy, skew deviation, thyroid eye disease',[0,0],[0,.3],.38,.38,.13,false],
   ['CN III palsy (right)','Right CN III palsy: eye DOWN + OUT, complete ptosis, dilated fixed pupil. Painful with dilated pupil = aneurysm; pupil-sparing = often diabetic',[-.3,-.3],[0,0],-.1,.38,.26,false],
   ['CN IV palsy (right)','Right CN IV palsy: eye slightly UP, vertical diplopia worse on down-gaze (reading, stairs); head tilt to the LEFT (away)',[0,.15],[0,0],.38,.38,.13,false],
   ['CN VI palsy (right)','Right CN VI palsy: cannot abduct = convergent squint, horizontal diplopia worse on right gaze, face turned to the right',[.3,0],[0,0],.38,.38,.13,false],
   ['Nystagmus','Nystagmus: rhythmic involuntary oscillation (slow drift + fast reset = jerk; equal speed = pendular). Congenital or acquired (vestibular, cerebellar, drugs)',[0,0],[0,0],.38,.38,.13,true],
   ['Ptosis (right)','Right ptosis: upper lid covers the pupil edge. Check Horner (miosis), CN III (dilated pupil, squint), myasthenia (fatigable)',[0,0],[0,0],.08,.38,.13,false]],
  cur={rx:0,ry:0,lx:0,ly:0,er:.38,el:.38,pr:.13},E=[];
 EYX.sq=EYX.sq||0;const nm=()=>CD[EYX.sq][0]+' >';
 EYX.btn.eysq=b=>{EYX.sq=(EYX.sq+1)%CD.length;b.textContent=nm()};EYX.btn.eysp=()=>{EYX.sq=(EYX.sq+CD.length-1)%CD.length;const e=document.getElementById('eysq');if(e)e.textContent=nm()};
 ad(new T.PlaneGeometry(7,4.4),0xd9a07a,0,0,-.1,{op:1},PL);
 [-1,1].forEach(s=>{const cx=s*1.4;ad(CI(.8),0xf2eee6,cx,0,0,{op:1},PS);
  E.push({s,cx,ir:ad(CI(1),0x4aa3a8,cx,0,.01,{op:1,s:[.34,.34,1]},PS),pu:ad(CI(1),0x050507,cx,0,.02,{op:1,s:[.13,.13,1]},PS),
   up:ad(new T.PlaneGeometry(2.1,1.6),0xe0aa86,cx,1.2,.1,{op:1},PL)});
  ad(CI(1),0xffffff,cx+.03,.04,.03,{op:1,s:[.035,.035,1]},PB);ad(new T.PlaneGeometry(2.1,1.6),0xe6b490,cx,-1.42,.1,{op:1},PL)});
 fx.push(s=>{const k=CD[EYX.sq],f=.1;let ox=0;if(k[7]){const ph=(s*2.5)%1;ox=.16*(ph<.8?ph/.8:(1-ph)/.2)-.08}
  cur.rx+=(k[2][0]-cur.rx)*f;cur.ry+=(k[2][1]-cur.ry)*f;cur.lx+=(k[3][0]-cur.lx)*f;cur.ly+=(k[3][1]-cur.ly)*f;cur.er+=(k[4]-cur.er)*f;cur.el+=(k[5]-cur.el)*f;cur.pr+=(k[6]-cur.pr)*f;
  const R=E[0],Lf=E[1];R.ir.position.set(R.cx+cur.rx+ox,cur.ry,.01);R.pu.position.set(R.cx+cur.rx+ox,cur.ry,.02);R.pu.scale.set(cur.pr,cur.pr,1);R.up.position.y=cur.er+.8;
  Lf.ir.position.set(Lf.cx+cur.lx+ox,cur.ly,.01);Lf.pu.position.set(Lf.cx+cur.lx+ox,cur.ly,.02);Lf.up.position.y=cur.el+.8;txt(k[1])});
 lb([['Right eye',[-1.4,-1.25,0]],['Left eye',[1.4,-1.25,0]],['Light reflex (Hirschberg)',[0,.7,0]]]);
 return {t:'Squint, nystagmus + ptosis',s:'Prev/Next: change condition | patient faces forward (right eye appears on the viewer’s left)',rd:7,rm:11,cam:[0,.05],tg:[0,0,0],ex:'<button id="eysp">&lt; Prev</button><button id="eysq" class="on">'+nm()+'</button>'}}];

/* ---------- SQUINT SURGERY + OCULOPLASTIC SURGERY ---------- */
EYX.N.squintsurg=['Squint + oculoplastic surgery',c=>{
 const {ad,sp,lb,txt}=c,
  PG=part('Globe (right eye, from above)','Nose side on the left. The eye starts turned IN (esotropia): the medial rectus pulls too much / the lateral rectus too little.',1),
  PM=part('Medial rectus','Inserts 5.5 mm behind the limbus (rectus insertions: MR 5.5, IR 6.5, LR 6.9, SR 7.7 mm = spiral of Tillaux). Tap for the muscle.',1,'E:muscles'),
  PLt=part('Lateral rectus','Abductor (CN VI). Tap for the muscle.',1,'E:muscles'),
  PRc=part('Recession (weakening)','Muscle detached and re-sutured further back on the sclera = weaker pull; e.g. MR recession for esotropia, LR recession for exotropia. Adjustable sutures allow fine tuning.',1),
  PRs=part('Resection (strengthening)','A piece of muscle/tendon is removed and the muscle re-attached at the original insertion = stronger pull; usually paired with recession of the antagonist (recess-resect).',1),
  PO1=part('Other squint procedures','Plication, posterior fixation (Faden), transposition (Jensen/Hummelsheim for CN VI palsy), inferior oblique weakening, adjustable sutures, botulinum toxin chemodenervation.',1),
  PP1=part('Ptosis repair','Levator resection/advancement (good levator function), frontalis sling (poor function), Muller muscle-conjunctival resection (mild ptosis, positive phenylephrine test).',1),
  PP2=part('Blepharoplasty','Removal of excess eyelid skin + fat (dermatochalasis): functional (field obstruction) or cosmetic.',1),
  PP3=part('Entropion / ectropion repair','Lid tightening (lateral tarsal strip), retractor reinsertion (involutional entropion), everting sutures; cicatricial types may need grafts.',1),
  PP4=part('Dacryocystorhinostomy (DCR)','New passage between the lacrimal sac and the nose (external or endoscopic) for nasolacrimal duct obstruction / dacryocystitis.',1),
  PP5=part('Orbital fracture repair','Implant over the floor defect when there is entrapment with diplopia, enophthalmos or a large defect; urgent in children with a trapdoor fracture.',1),
  PP6=part('Enucleation / evisceration','Enucleation: whole globe removed (tumour, blind painful eye, trauma), orbital implant + prosthesis. Evisceration: contents removed, sclera kept (not for suspected tumour).',1),
  CI=r=>new T.CircleGeometry(r,40);
 EYX.ss=EYX.ss||0;const SN=['Before: esotropia','MR recession','+ LR resection'];EYX.btn.eyss=b=>{EYX.ss=(EYX.ss+1)%3;b.textContent=SN[EYX.ss]};
 ad(CI(1),0xf2eee6,0,0,0,{op:1},PG);const ir=ad(CI(1),0x4aa3a8,0,.95,.02,{op:1,s:[.3,.3,1]},PG),pu=ad(CI(1),0x050507,0,.95,.03,{op:1,s:[.12,.12,1]},PG);
 const mr=ad(new T.BoxGeometry(.14,1,.06),0xc0504a,0,0,.05,{op:.95},PM),lr=ad(new T.BoxGeometry(.14,1,.06),0xc0504a,0,0,.05,{op:.95},PLt),
  im=sp(0,0,.1,.07,.07,.07,0xffd15a,PRc,1),il=sp(0,0,.1,.07,.07,.07,0xffd15a,PRs,1),cut=ad(new T.BoxGeometry(.3,.25,.06),0x888888,1.5,-.9,.05,{op:.9},PRs);
 const O1=[-.55,-3.4],O2=[.55,-3.4],pos=(o,ins,m)=>{const dx=ins[0]-o[0],dy=ins[1]-o[1];m.position.set(o[0]+dx/2,o[1]+dy/2,.05);m.scale.y=Math.hypot(dx,dy);m.rotation.z=-Math.atan2(dx,dy)};
 [[-2.7,2.7,0xe6c07a,PP1],[-1.6,2.7,0xe0a0a0,PP2],[-.5,2.7,0xa0c8e0,PP3],[.6,2.7,0x7fc8ff,PP4],[1.7,2.7,0xe9dfa8,PP5],[2.8,2.7,0xc0c0c0,PP6]].forEach(a=>sp(a[0],a[1],0,.22,.22,.22,a[2],a[3],1));
 let a1=62,th=-.45,tc=0;fx.push(s=>{const st=EYX.ss,ta=st>=1?95:62,tt=[-.45,-.28,-.05][st];a1+=(ta-a1)*.07;th+=(tt-th)*.07;tc+=((st>=2?1:0)-tc)*.07;
  const r=a1*Math.PI/180,I1=[-Math.sin(r)*1.02,Math.cos(r)*1.02],I2=[Math.sin(1.082)*1.02,Math.cos(1.082)*1.02];
  pos(O1,I1,mr);pos(O2,I2,lr);im.position.set(I1[0],I1[1],.1);il.position.set(I2[0],I2[1],.1);lr.scale.x=1+.5*tc;lr.material.color.setHex(tc>.5?0xe0402f:0xc0504a);cut.visible=tc>.3&&tc<.97;cut.position.x=1.5+tc*.6;
  ir.position.set(Math.sin(th)*.95,Math.cos(th)*.95,.02);pu.position.set(Math.sin(th)*.95,Math.cos(th)*.95,.03);
  txt(['Before: eye turned IN (esotropia). Surgery rebalances the pull of MR vs LR','MR recession: insertion moved back on the sclera = weaker adduction, eye turns out a little','Recess-resect: LR shortened (piece removed) = stronger abduction, eye now straight'][st])});
 lb([['Medial rectus',[-1.8,-1.5,0]],['Lateral rectus',[1.8,-1.5,0]],['Nose side',[-2.6,0,0]],['Ptosis repair',[-2.7,3.1,0]],['Blepharoplasty',[-1.6,3.1,0]],['Entropion / ectropion',[-.5,3.1,0]],['DCR',[.6,3.1,0]],['Orbital fracture',[1.7,3.1,0]],['Enucleation',[2.8,3.1,0]]]);
 return {t:'Squint + oculoplastic surgery',s:'Button: before > recession > recess-resect | Points above: oculoplastic procedures',rd:9,rm:14,cam:[0,-.2,0],ex:'<button id="eyss" class="on">'+SN[EYX.ss]+'</button>'}}];
}

})();
