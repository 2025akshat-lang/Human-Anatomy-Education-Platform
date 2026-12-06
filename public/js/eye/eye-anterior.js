/* Human Atlas - EYE module: eye-anterior.js  (v2: + lids, limbus, near response, anterior diseases, cataract types, uveoscleral route) */
(()=>{const {T,V3,EYX,RN,fx,part}=window.AtlasDetail;
/* ---- shared helpers for the front-view nodes (lids / antdis) ---- */
const CUB=(y1,n)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push([-2*u*u*u-3*u*u*t+3*u*t*t+2*t*t*t,3*u*t*y1])}return p},
 SHP=up=>{const s=new T.Shape(),y=up?.68:-.83,e=up?2.2:-2.2;s.moveTo(-3.2,0);s.lineTo(-2,0);s.bezierCurveTo(-1,y,1,y,2,0);s.lineTo(3.2,0);s.lineTo(3.2,e);s.lineTo(-3.2,e);s.lineTo(-3.2,0);return new T.ShapeGeometry(s,24)};
{
/* ---------- EYELIDS + CONJUNCTIVA: front of the eye ---------- */
EYX.N.lids=['Eyelids + conjunctiva',c=>{
 const {ad,tb,sp,lb,txt}=c,
  PEb=part('Eyebrow','Arch of hairs above the orbit: shields the eye from sweat and glare. Moved by frontalis (raises) and corrugator/orbicularis (lower), all CN VII; skin sensation from the supraorbital nerve (CN V1).',1),
  PUL=part('Upper eyelid','Larger, mobile lid. Levator palpebrae superioris (CN III) + Muller muscle (sympathetic) lift it; orbicularis oculi (CN VII) closes it. Firm tarsal plate gives it shape. Covers ~1-2 mm of the upper cornea.',1,'E:muscles'),
  PLL=part('Lower eyelid','Smaller lid with little movement; held up by the tarsal plate and lower-lid retractors. Laxity gives ectropion (margin turns out) or entropion (turns in, lashes rub the cornea).',1),
  PLm=part('Eyelid margin','Free edge ~2 mm wide: lashes in front, meibomian gland openings behind them (oil for the tear film lipid layer). Inflamed = blepharitis; blocked gland = chalazion.',1),
  PLs=part('Eyelashes','~100-150 upper and 50-75 lower, in 2-3 rows, no muscle. Glands of Zeis (oil) and Moll (sweat) open at their base; infection of these = external stye. Touching a lash triggers the blink reflex.',1),
  PMc=part('Medial canthus + caruncle','Nasal junction of the lids; medial palpebral ligament anchors the tarsi. Caruncle (pink mound) + plica semilunaris sit in the corner; lacrimal puncta lie just beside it. Tap for the lacrimal drainage.',1,'E:lacrimal'),
  PLc=part('Lateral canthus','Temporal junction of the lids, anchored by the lateral palpebral ligament to the orbital rim; sits slightly higher than the medial canthus.',1),
  PBc=part('Bulbar conjunctiva','Thin transparent mucous membrane over the sclera up to the limbus; loosely attached so it slides over the globe. Its vessels are visible: redness = conjunctival injection.',1),
  PPc=part('Palpebral conjunctiva','Lines the back of the lids, tightly attached to the tarsus; folds into the fornices and becomes bulbar conjunctiva (conjunctival sac). Goblet cells make mucin; follicles/papillae appear in conjunctivitis.',1),
  PSc=part('Sclera (visible part)','White opaque collagen coat seen between the lids. Looks yellow in jaundice, blue in thin-sclera conditions.',1),
  PLb=part('Limbus','Transition ring between cornea and sclera (~1-1.5 mm): limbal stem cells renew the corneal epithelium. Tap to open.',1,'E:limbus'),
  PCo=part('Cornea (front)','Clear dome over the iris and pupil. Tap to open its layers.',1,'E:cornea'),
  PIr=part('Iris + pupil','Coloured diaphragm with the pupil at the centre. Tap to open the muscles.',1,'E:iris'),
  G=[],gu=m=>{if(m&&m.position)G.push({m,y:m.position.y});return m},UP=CUB(.68,48),LO=CUB(-.83,48);
 ad(new T.PlaneGeometry(7,5),0xd9a07a,0,0,-.08,{op:1},PUL);
 ad(new T.CircleGeometry(1,48),0xf2eee6,0,0,-.05,{op:1,s:[2.1,.9,1]},PSc);
 ad(new T.CircleGeometry(1,48),0xff9a9a,0,0,-.045,{op:.16,s:[2.1,.9,1]},PBc);
 for(let k=0;k<8;k++){const sd=k%2?1:-1;ad(new T.BoxGeometry(.7,.012,.004),0xd04040,sd*1.35,(k-3.5)*.07,-.04,{op:.8,r:[0,0,sd*(k-3.5)*.08]},PBc)}
 ad(new T.CircleGeometry(.57,40),0x4aa3a8,0,0,-.03,{op:1},PIr);ad(new T.CircleGeometry(.2,32),0x050507,0,0,-.02,{op:1},PIr);
 ad(new T.RingGeometry(.55,.63,48),0x7a8fa0,0,0,-.025,{op:.6},PLb);ad(new T.CircleGeometry(.6,40),0xcfe8ff,0,0,-.015,{op:.13},PCo);
 gu(ad(SHP(true),0xe0aa86,0,0,0,{op:1},PUL));ad(SHP(false),0xe6b490,0,0,.01,{op:1},PLL);
 gu(tb(UP.map(p=>[p[0],p[1],.03]),.03,0xb87355,PLm,.95));tb(LO.map(p=>[p[0],p[1],.03]),.03,0xb87355,PLm,.95);
 gu(tb(UP.map(p=>[p[0],p[1]-.05,.025]),.02,0xd96a6a,PPc,.9));tb(LO.map(p=>[p[0],p[1]+.05,.035]),.02,0xd96a6a,PPc,.9);
 for(let k=0;k<28;k++){const p=UP[Math.round((k+1)/29*48)],a=-p[0]*.22;gu(ad(new T.BoxGeometry(.012,.24,.004),0x2a1a14,p[0]-Math.sin(a)*.12,p[1]+Math.cos(a)*.12,.04,{op:1,r:[0,0,a]},PLs))}
 for(let k=0;k<14;k++){const p=LO[Math.round((k+1)/15*48)],a=p[0]*.15;ad(new T.BoxGeometry(.012,.14,.004),0x2a1a14,p[0]+Math.sin(a)*.07,p[1]-Math.cos(a)*.07,.04,{op:1,r:[0,0,a]},PLs)}
 tb([[-2.3,1.5,.03],[-1.2,1.85,.03],[.6,2.0,.03],[2.4,1.7,.03]],.09,0x3a2a20,PEb,.95);
 sp(-1.82,-.02,.02,.16,.1,.06,0xe08a8a,PMc,.95);sp(2.0,0,.02,.07,.07,.05,0xc98a6a,PLc,.95);
 let bt=-1,t0=0;EYX.btn.eybl=()=>{bt=0};
 fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;if(bt>=0){bt+=dt;if(bt>.45)bt=-1}const ph=bt<0?0:Math.sin(bt/.45*Math.PI);
  G.forEach(o=>o.m.position.y=o.y-1.15*ph);
  txt(bt>=0?'Blink: orbicularis oculi (CN VII) closes, levator (CN III) relaxes; spreads tears + clears debris':'Palpebral fissure ~30 x 10 mm. Blink ~15-20/min spreads the tear film')});
 lb([['Eyebrow',[-1.5,2.25,0]],['Upper eyelid',[2.4,1.2,0]],['Lower eyelid',[2.4,-1.4,0]],['Eyelashes',[1.3,.95,0]],['Lid margin',[-1.0,-.95,0]],['Medial canthus',[-2.5,.4,0]],['Lateral canthus',[2.5,.3,0]],['Bulbar conjunctiva',[1.3,-.45,0]],['Limbus',[.62,.1,0]],['Iris + pupil',[0,-.12,0]]]);
 return {t:'Eyelids, conjunctiva + front of the eye',s:'Blink button: eyelids close | Select a part to inspect it',rd:7,rm:12,cam:[0,.05],tg:[0,0,0],ex:'<button id="eybl" class="on">Blink</button>'}}];

/* ---------- LIMBUS: cornea-sclera junction ---------- */
EYX.N.limbus=['Limbus',c=>{
 const {tb,sp,bx,lb}=c,
  Pc=part('Cornea (clear, avascular)','Regular collagen lamellae, NO blood vessels: nourished by tears, aqueous and limbal vessels.',1,'E:cornea'),
  Ps=part('Sclera (opaque)','Collagen bundles arranged irregularly = white and opaque. Blends with the cornea at the limbus.',1),
  Pe=part('Corneal epithelium','Thin transparent epithelium (5-6 cells) that becomes the thicker limbal epithelium.',1),
  PLE=part('Limbal epithelium','Thicker, pigmented in some people; continuous with the conjunctival epithelium.',1),
  PSC=part('Limbal stem cells','Basal cells in the palisades of Vogt that renew the corneal epithelium and act as a barrier against conjunctival ingrowth. Lost in chemical burns or Stevens-Johnson syndrome = limbal stem cell deficiency (vascularised, opaque cornea).',1),
  PPV=part('Palisades of Vogt','Radial fibrovascular ridges at the limbus (best seen superiorly + inferiorly) that shelter the stem cells.',1),
  PCj=part('Conjunctiva','Thin mucous membrane ending at the limbus, continuous with the corneal epithelium. A pterygium is conjunctival tissue growing across the limbus onto the cornea.',1),
  PEs=part('Episclera','Thin vascular layer on the sclera; inflamed = episcleritis (vessels blanch with phenylephrine).',1),
  PVs=part('Limbal vascular arcades','Capillary loops from the anterior ciliary arteries that stop at the limbus. Vessels crossing into the cornea mean disease (neovascularisation).',1),
  PTm=part('Trabecular meshwork','Lies in the iridocorneal angle just behind the limbus: main aqueous outflow route. Tap for aqueous flow.',1,'E:aqueous'),
  PSl=part('Canal of Schlemm','Ring canal beside the meshwork, drains into episcleral veins.',1,'E:aqueous'),
  PDm=part('Descemet membrane (ends)','Ends at Schwalbe line, the anterior border of the trabecular meshwork.',1),
  PAq=part('Anterior chamber','Aqueous-filled space behind the cornea.',1,'E:aqueous');
 bx(-1.3,0,0,2.6,1.1,.8,0xdcefff,Pc,.55);bx(1.3,0,0,2.6,1.1,.8,0xf2eee6,Ps,.95);bx(-1.3,.6,0,2.6,.1,.8,0xd8f0ff,Pe,.9);bx(0,.64,0,.7,.2,.8,0xf2d9a0,PLE,.95);
 for(let i=0;i<5;i++){sp(-.3+i*.15,.55,0,.06,.06,.06,0xffd15a,PSC,1);bx(-.3+i*.15,.42,0,.04,.25,.7,0xf0c080,PPV,.9)}
 bx(1.45,.7,0,2.3,.07,.8,0xffb0b0,PCj,.75);bx(1.45,.6,0,2.3,.1,.8,0xe27a7a,PEs,.9);
 tb([[.3,.82,.1],[1.0,.84,.1],[1.8,.82,.1],[2.5,.84,.1]],.02,0xd04040,PVs,.95);tb([[.5,.82,.1],[.55,.95,.1],[.65,.82,.1]],.02,0xd04040,PVs,.95);tb([[1.2,.84,.1],[1.25,.97,.1],[1.35,.84,.1]],.02,0xd04040,PVs,.95);
 sp(.1,-.38,0,.25,.22,.28,0xd9a441,PTm,.95);sp(.4,-.35,0,.1,.07,.1,0x2f6fe0,PSl,.95);tb([[-2.6,-.5,0],[-.3,-.5,0],[-.05,-.4,0]],.03,0xf2e6a0,PDm,.95);
 bx(-1.3,-.7,0,2.6,.3,.8,0xbfe8ff,PAq,.25);
 lb([['Cornea (no vessels)',[-1.8,.9,0]],['Sclera',[1.9,-.25,0]],['Limbal stem cells',[-.1,1.1,0]],['Palisades of Vogt',[-.6,.1,0]],['Conjunctiva',[2.0,1.0,0]],['Episclera',[2.0,.4,0]],['Limbal vessels',[1.2,1.2,0]],['Trabecular meshwork',[-.45,-.85,0]],['Schlemm canal',[.9,-.55,0]],['Descemet ends',[-1.8,-.5,0]]]);
 return {t:'Limbus: cornea meets sclera',s:'Stem cells, vessels, conjunctiva, and drainage angle | Select a part to inspect it',rd:6,rm:10,cam:[0,.1],tg:[0,.1,0]}}];

/* ---------- NEAR RESPONSE: accommodation + convergence + miosis ---------- */
EYX.N.near=['Near response',c=>{
 const {ad,bx,sp,dc,lb,txt}=c,
  PO=part('Object','Moves between far and near: tap the button.',1),
  PEy=part('Eyeballs (convergence)','Medial recti (CN III) contract, lateral recti relax: both visual axes point at the object so its image falls on both foveas. Near point of convergence ~6-10 cm; weakness = convergence insufficiency (strain, double vision).',1,'E:muscles'),
  PIr=part('Iris','Near-triad miosis: sphincter pupillae (CN III) constricts, deepening focus and cutting spherical aberration.',1,'E:iris'),
  PPu=part('Pupil (miosis)','Constricts ~2 mm for near. Argyll Robertson pupil: reacts to near but NOT to light (light-near dissociation).',1,'E:plr'),
  PLn=part('Lens (accommodation)','Ciliary muscle contracts (CN III), zonules slacken, lens rounds: power rises from ~15 D to as much as ~30 D in youth. Tap for the mechanism.',1,'E:lens'),
  PMR=part('Medial rectus (contracting)','Adducts the eye (CN III). Thickens and shortens as the object comes near.',1,'E:muscles'),
  PLR=part('Lateral rectus (relaxing)','Abducts the eye (CN VI); relaxes during convergence.',1,'E:muscles');
 EYX.nr=false;EYX.btn.eynr=b=>{EYX.nr=!EYX.nr;b.textContent=EYX.nr?'Object: near':'Object: far'};
 const ob=sp(0,5.5,0,.12,.12,.12,0xffe36a,PO,1),
  E=[-1,1].map(s=>{ad(new T.CircleGeometry(.6,32),0xf2eee6,s*1.2,0,0,{op:1},PEy);
   return {s,ir:ad(new T.CircleGeometry(1,24),0x4aa3a8,0,0,.01,{op:.97,s:[.26,.26,1]},PIr),pu:ad(new T.CircleGeometry(1,24),0x050507,0,0,.02,{op:1,s:[.17,.17,1]},PPu),
   ln:ad(new T.CircleGeometry(1,24),0xf5e8b0,0,0,.015,{op:.95,s:[.28,.06,1]},PLn),mr:bx(s*.48,-.05,.01,.12,.55,.1,0xc0504a,PMR,.95),lr:bx(s*1.92,-.05,.01,.12,.55,.1,0xc0504a,PLR,.95),
   ray:dc(new T.BoxGeometry(.012,1,.01),0xffe36a,0,0,0,{op:.8})}});
 let u=0;fx.push(s=>{u+=((EYX.nr?1:0)-u)*.05;const d=5.5-3.9*u;ob.position.y=d;
  E.forEach(e=>{const ph=Math.atan2(-e.s*1.2,d),sn=Math.sin(ph),cs=Math.cos(ph),cx=e.s*1.2;
   e.ir.position.set(cx+.5*sn,.5*cs,.01);e.pu.position.set(cx+.55*sn,.55*cs,.02);e.pu.scale.set(.17-.09*u,.17-.09*u,1);
   e.ln.position.set(cx+.2*sn,.2*cs,.015);e.ln.scale.set(.28-.02*u,.06+.07*u,1);e.ln.rotation.z=-ph;e.mr.scale.x=1+.9*u;e.lr.scale.x=1-.5*u;
   const px=cx+.6*sn,py=.6*cs,dx=-px,dy=d-py,L=Math.hypot(dx,dy);e.ray.position.set(px+dx/2,py+dy/2,0);e.ray.scale.y=L;e.ray.rotation.z=-Math.atan2(dx,dy)});
  txt(EYX.nr?'NEAR: 1) medial recti converge both eyes, 2) ciliary muscle contracts = lens rounds, 3) pupil constricts. All via CN III (Edinger-Westphal + oculomotor nuclei)':'FAR: eyes nearly parallel, ciliary muscle relaxed (lens flat), pupil larger')});
 lb([['Right eye',[1.2,-.95,0]],['Left eye',[-1.2,-.95,0]],['Medial recti',[0,-.65,0]]]);
 return {t:'Near response (triad)',s:'Object button: convergence + accommodation + miosis',rd:9,rm:14,cam:[0,.15],tg:[0,2.4,0],ex:'<button id="eynr">Object: far</button>'}}];

/* ---------- ANTERIOR SEGMENT DISEASES (front view) ---------- */
EYX.N.antdis=['Anterior segment diseases',c=>{
 const {ad,sp,txt}=c,PB=part('Normal front of the eye','Reference: clear cornea, round central pupil, white sclera, thin lid margins. Use Next/Prev to compare with a condition.',1),C=[],
  mk=(name,sum,desc)=>{const g={name,sum,p:part(name,desc,1),ms:[]};C.push(g);return g},
  A=(g,geo,col,x,y,z,o)=>{const m=ad(geo,col,x,y,z,o,g.p);g.ms.push(m);return m},
  S=(g,x,y,z,r,col,op)=>{const m=sp(x,y,z,r,r,r*.7,col,g.p,op);g.ms.push(m);return m},
  CI=r=>new T.CircleGeometry(r,32),RG=(a,b)=>new T.RingGeometry(a,b,40),BX=(w,h)=>new T.BoxGeometry(w,h,.004),UP=CUB(.68,40),LO=CUB(-.83,40);
 ad(new T.PlaneGeometry(7,5),0xd9a07a,0,0,-.08,{op:1},PB);ad(CI(1),0xf2eee6,0,0,-.05,{op:1,s:[2.1,.9,1]},PB);ad(CI(.57),0x4aa3a8,0,0,-.03,{op:1},PB);ad(CI(.2),0x050507,0,0,-.02,{op:1},PB);
 ad(RG(.55,.63),0x7a8fa0,0,0,-.025,{op:.6},PB);ad(CI(.6),0xcfe8ff,0,0,-.015,{op:.13},PB);ad(SHP(true),0xe0aa86,0,0,0,{op:1},PB);ad(SHP(false),0xe6b490,0,0,.01,{op:1},PB);
 let g=mk('Conjunctivitis','Conjunctivitis: red eye + discharge, cornea clear, pupil normal, vision normal','Inflamed conjunctiva (viral, bacterial, allergic). Diffuse redness, discharge, gritty feeling; papillae (allergic/bacterial) or follicles (viral). Cornea clear, pupil normal, vision usually normal.');
 A(g,CI(1),0xe04a4a,0,0,-.04,{op:.3,s:[2.05,.88,1]});for(let k=0;k<16;k++){const sd=k%2?1:-1;A(g,BX(.8,.014),0xc02020,sd*1.3,(k%8-3.5)*.09,-.035,{op:.8,r:[0,0,sd*(k%8-3.5)*.1]})}S(g,-1.7,-.12,.03,.07,0xe8e0a0,.9);S(g,-1.6,-.06,.03,.05,0xe8e0a0,.9);
 g=mk('Keratitis','Keratitis: hazy cornea + ciliary flush ring, pain, photophobia, watering','Corneal inflammation: bacterial, viral (HSV dendritic ulcer), fungal, Acanthamoeba, or non-infective. Pain, photophobia, watering, ciliary flush, reduced vision.');
 A(g,CI(.58),0xdfe6ea,0,0,-.012,{op:.5});A(g,RG(.64,.82),0xd03a3a,0,0,-.012,{op:.4});
 g=mk('Corneal ulcer','Corneal ulcer: white infiltrate with epithelial defect; hypopyon in severe cases','Loss of epithelium with stromal infiltrate, stains with fluorescein. Severe: hypopyon (pus level in the anterior chamber), thinning, perforation. Urgent treatment prevents scarring.');
 A(g,CI(.16),0xf4eec0,.17,-.14,-.01,{op:.95});A(g,new T.CircleGeometry(.56,24,Math.PI*1.2,Math.PI*.6),0xf7f2c8,0,0,-.011,{op:.9});A(g,RG(.64,.8),0xd03a3a,0,0,-.012,{op:.3});
 g=mk('Corneal opacity','Corneal opacity: white scar (nebula, macula, leucoma by density)','Scar after ulcer, trauma or inflammation: nebula (faint), macula (moderate), leucoma (dense; adherent leucoma if iris is stuck). Bowman layer damage never regenerates. Visual loss if central: treated by keratoplasty.');
 A(g,CI(.3),0xe8eef2,-.12,.08,-.012,{op:.35});A(g,CI(.2),0xf8f8f8,-.12,.08,-.01,{op:.92});
 g=mk('Keratoconus','Keratoconus: inferior conical thinning, irregular astigmatism, Fleischer ring','Progressive thinning + conical bulging (usually inferotemporal), irregular astigmatism, Fleischer iron ring, Vogt striae, Munson sign, scissor reflex on retinoscopy. Treated with cross-linking, rigid lenses, ring segments, keratoplasty.');
 A(g,RG(.14,.2),0xb9743a,.2,-.2,-.01,{op:.85});A(g,CI(.07),0xffffff,.2,-.2,-.008,{op:.6});
 g=mk('Dry eye syndrome','Dry eye: punctate staining of the cornea (fluorescein), unstable tear film','Aqueous-deficient or evaporative (meibomian gland dysfunction). Gritty, burning, fluctuating vision, tear break-up time < 10 s, Schirmer < 10 mm in 5 min, punctate keratopathy.');
 for(let k=0;k<16;k++)S(g,-.35+((k*37)%10)/14,-.12-((k*53)%7)/20,-.008,.025,0x7be07b,.95);
 g=mk('Blepharitis','Blepharitis: red thickened lid margins with scales at the lash roots','Chronic lid-margin inflammation: anterior (staphylococcal/seborrhoeic: crusts, collarettes) or posterior (meibomian gland dysfunction). Red margins, madarosis, trichiasis; treat with lid hygiene + warm compresses.');
 [UP,LO].forEach(P=>P.forEach((p,i)=>{if(i%2==0){S(g,p[0],p[1],.05,.05,0xc0504a,.95);if(i%6==0)S(g,p[0],p[1]+(P==UP?.06:-.06),.06,.025,0xf2eee0,.95)}}));
 g=mk('Stye (hordeolum)','Stye: painful red swelling at the lid margin, often with a pus point','External hordeolum: acute staphylococcal infection of a gland of Zeis or Moll at the lash base. Tender red swelling pointing at the margin; warm compresses; internal hordeolum involves a meibomian gland.');
 A(g,CI(.4),0xe07a6a,.8,.5,.005,{op:.3});S(g,.8,.42,.03,.2,0xd86a5a,.95);S(g,.8,.47,.05,.05,0xfff0a0,1);
 g=mk('Chalazion','Chalazion: painless firm lid nodule away from the margin','Chronic lipogranulomatous inflammation from a blocked meibomian gland. Painless firm lump in the lid body, usually pointing to the conjunctival side. Warm compresses; incision + curettage or steroid injection if persistent.');
 S(g,-.7,.95,.03,.26,0xe6b08e,.95);A(g,CI(.3),0xe8a890,-.7,.95,.012,{op:.35});
 g=mk('Scleritis','Scleritis: severe boring pain, violaceous deep redness that does not blanch','Deep scleral inflammation, often with rheumatoid arthritis or vasculitis. Violaceous hue, severe pain, tender globe; vessels do NOT blanch with phenylephrine. Complications: scleral thinning (scleromalacia), perforation. Needs systemic treatment.');
 A(g,CI(.5),0xa63a68,1.25,0,-.035,{op:.55});A(g,BX(.5,.03),0x7a2050,1.25,.1,-.03,{op:.9});A(g,BX(.5,.03),0x7a2050,1.25,-.1,-.03,{op:.9});
 g=mk('Episcleritis','Episcleritis: sectoral bright-red radial vessels, mild pain, blanch with phenylephrine','Benign inflammation of the episclera: sectoral redness with bright red radial vessels that blanch with phenylephrine, mild discomfort, self-limiting. Unlike scleritis, no deep pain or violaceous tint.');
 A(g,CI(.4),0xe85a4a,-1.3,.05,-.035,{op:.4});for(let k=0;k<5;k++)A(g,BX(.5,.02),0xe03020,-1.3,(k-2)*.07,-.03,{op:.9,r:[0,0,(k-2)*.05]});
 g=mk('Anterior uveitis','Anterior uveitis: ciliary flush, keratic precipitates, small irregular pupil (synechiae)','Iritis: ciliary flush, cells + flare in the aqueous, keratic precipitates, small irregular pupil from posterior synechiae, photophobia, pain. HLA-B27 association. Topical steroids + cycloplegics (atropine) prevent synechiae.');
 A(g,RG(.6,.8),0xd03a3a,0,0,-.012,{op:.4});for(let k=0;k<8;k++)S(g,(k-3.5)*.1,-.2-(k%3)*.05,-.01,.018,0xffffff,1);
 A(g,RG(.1,.2),0x4aa3a8,0,0,-.015,{op:.97});for(let k=0;k<3;k++){const a=k*2.1+.4;A(g,BX(.07,.03),0x2f7f86,Math.cos(a)*.17,Math.sin(a)*.17,-.013,{op:.95,r:[0,0,a]})}
 EYX.dx=EYX.dx||0;const nm=()=>C[EYX.dx].name+' >';
 EYX.btn.eydx=b=>{EYX.dx=(EYX.dx+1)%C.length;b.textContent=nm()};EYX.btn.eydp=()=>{EYX.dx=(EYX.dx+C.length-1)%C.length;const e=document.getElementById('eydx');if(e)e.textContent=nm()};
 fx.push(s=>{C.forEach((g,i)=>g.ms.forEach(m=>m.visible=i==EYX.dx));txt(C[EYX.dx].sum)});
 return {t:'Anterior segment diseases',s:'Next/Prev: 12 conditions | Select the affected area',rd:7,rm:12,cam:[0,.05],tg:[0,0,0],ex:'<button id="eydp">&lt; Prev</button><button id="eydx" class="on">'+nm()+'</button>'}}];

/* ---------- CATARACT TYPES (view through the dilated pupil) ---------- */
EYX.N.cataract=['Cataract types',c=>{
 const {ad,sp,txt}=c,PB=part('Clear lens (normal)','Transparent lens fibres + crystallin proteins: red reflex bright and even, sharp retinal image.',1),C=[],
  mk=(name,sum,desc)=>{const g={name,sum,p:part(name,desc,1),ms:[]};C.push(g);return g},
  A=(g,geo,col,x,y,z,o)=>{const m=ad(geo,col,x,y,z,o,g.p);g.ms.push(m);return m},
  CI=r=>new T.CircleGeometry(r,40),RG=(a,b)=>new T.RingGeometry(a,b,48);
 ad(RG(1.3,2.3),0x4aa3a8,0,0,0,{op:.97},PB);ad(CI(1.3),0xcfe6f0,0,0,.01,{op:.35},PB);ad(RG(1.28,1.31),0xffffff,0,0,.012,{op:.5},PB);
 let g=mk('Nuclear cataract (age-related)','Nuclear: central yellow-brown hardening; blur + myopic shift ("second sight")','Age-related: the oldest central fibres yellow and harden. Gradual blur, myopic shift (temporary better reading), glare, colour dulling. Most common cause of reversible blindness worldwide; treated by phacoemulsification + IOL.');
 A(g,CI(.7),0xb8801f,0,0,.02,{op:.8});A(g,CI(.4),0x8a5a14,0,0,.025,{op:.85});
 g=mk('Cortical cataract (age-related)','Cortical: white spokes from the periphery; glare, vision spared until the centre is involved','Age-related: wedge-shaped white spokes from the periphery as cortical fibres swell and liquefy. Glare and monocular diplopia; central vision spared early; common in diabetes.');
 for(let k=0;k<12;k++){const a=k/12*6.2832;A(g,new T.BoxGeometry(.14,.8,.004),0xf5f5f0,Math.sin(a)*.85,Math.cos(a)*.85,.02,{op:.85,r:[0,0,-a]})}
 g=mk('Posterior subcapsular cataract','PSC: small dense plaque at the back of the lens; glare, poor reading, worse in bright light','Dense plaque under the posterior capsule: causes glare and poor near vision, worse in bright light (pupil constricts). Linked to steroids, diabetes, radiation, uveitis and age; progresses fast.');
 A(g,CI(.38),0xf0f0f0,0,0,.02,{op:.95});for(let k=0;k<10;k++){const a=k*.63,m=sp(Math.sin(a)*.5,Math.cos(a)*.5,.03,.04,.04,.03,0xffffff,g.p,.9);if(m)g.ms.push(m)}
 g=mk('Congenital cataract','Congenital: lamellar/zonular ring or total opacity; leucocoria + amblyopia risk','Present at birth/infancy: lamellar (zonular) ring with riders, total, or polar types. Causes: idiopathic, inherited, rubella/TORCH, galactosaemia. White pupil reflex (leucocoria); dense ones need surgery in the first weeks-months to avoid amblyopia.');
 A(g,RG(.5,.75),0xf2f2f2,0,0,.02,{op:.8});for(let k=0;k<4;k++){const a=k*1.5708+.785;A(g,new T.BoxGeometry(.1,.25,.004),0xf2f2f2,Math.sin(a)*.82,Math.cos(a)*.82,.02,{op:.85,r:[0,0,-a]})}
 g=mk('Traumatic cataract','Traumatic: rosette (flower-shaped) opacity after blunt or penetrating injury','After blunt, penetrating, electric or radiation injury: classic rosette (flower-shaped) opacity, may be delayed. Check for capsule rupture, zonular damage and associated angle/retinal injury.');
 for(let k=0;k<6;k++){const a=k/6*6.2832;A(g,CI(1),0xf6f6f6,Math.sin(a)*.3,Math.cos(a)*.3,.02,{op:.85,s:[.33,.14,1],r:[0,0,-a+1.5708]})}
 g=mk('Secondary cataract (PCO)','Secondary: haze + Elschnig pearls on the posterior capsule after surgery (also cataract from uveitis, steroids, diabetes)','Opacity after cataract surgery: posterior capsule opacification (lens epithelial cells regrow, Elschnig pearls) in ~20-30%. Also "secondary" cataract from uveitis, steroids, diabetes. PCO is cleared by Nd:YAG laser capsulotomy.');
 A(g,RG(1.22,1.3),0x9aa0a8,0,0,.02,{op:.9});A(g,CI(1.2),0xf0f0f0,0,0,.018,{op:.3});for(let k=0;k<14;k++){const a=k*.9,r=.35+(k%4)*.2;const m=sp(Math.sin(a)*r,Math.cos(a)*r,.03,.06,.06,.04,0xf6f6f6,g.p,.9);if(m)g.ms.push(m)}
 EYX.ct=EYX.ct||0;const nm=()=>C[EYX.ct].name+' >';
 EYX.btn.eyct=b=>{EYX.ct=(EYX.ct+1)%C.length;b.textContent=nm()};EYX.btn.eycp=()=>{EYX.ct=(EYX.ct+C.length-1)%C.length;const e=document.getElementById('eyct');if(e)e.textContent=nm()};
 fx.push(s=>{C.forEach((g,i)=>g.ms.forEach(m=>m.visible=i==EYX.ct));txt(C[EYX.ct].sum)});
 return {t:'Cataract types',s:'Next/Prev: lens opacity patterns | tap karke clinical detail',rd:6,rm:10,cam:[0,.05],tg:[0,0,0],ex:'<button id="eycp">&lt; Prev</button><button id="eyct" class="on">'+nm()+'</button>'}}];
}
{
/* ---------- CORNEA: 5 layers ---------- */
EYX.N.cornea=['Cornea',c=>{
 const {ad,tb,sp,bx,cy,lb}=c,
  P1=part('Tear film','Lipid + aqueous + mucin layer (~7 um): smooth optical surface, oxygen supply, lubrication. Dry eye = unstable film.',1),
  P2=part('Epithelium','5-6 cell layers (surface squamous, wing, basal columnar). Very rich in free nerve endings (CN V1); regenerates in ~7 days, so abrasions heal fast.',1),
  P3=part('Bowman layer','Acellular condensed collagen (~12 um). Does NOT regenerate: scars here leave permanent haze.',1),
  P4=part('Stroma (lamellae)','~90% of thickness (~500 um): 200+ stacked collagen lamellae kept at regular spacing by proteoglycans = transparency. Tap to see why it is clear.',1,'E:stroma'),
  P5=part('Descemet membrane','Thick basement membrane of the endothelium (thickens with age). Breaks here cause acute hydrops.',1),
  P6=part('Endothelium','Single layer of hexagonal cells with Na+/K+ pumps: keeps the stroma dehydrated (clear). Cells do NOT regenerate: Fuchs dystrophy / transplant (DMEK).',1),
  P7=part('Corneal nerves','Ophthalmic division of trigeminal (CN V1): stromal trunks > sub-basal plexus > epithelium. Source of the blink + tearing reflex.',1),
  P8=part('Limbus (corneal edge)','Peripheral transition to the sclera: limbal stem cells, vessels, drainage angle. Tap to open.',1,'E:limbus'),
  P9=part('Corneal diseases','Keratitis, ulcer, opacity, keratoconus, dry eye. Tap to compare each with the normal eye.',1,'E:antdis');
 bx(0,2.04,0,3,.08,1.2,0x9ad7ff,P1,.4);
 for(let i=0;i<6;i++){const x=-1.25+i*.5;bx(x,1.88,0,.46,.08,.4,0xd8f0ff,P2,.8);sp(x,1.7,0,.2,.1,.18,0xbfe3f5,P2,.85);bx(x,1.54,0,.3,.2,.3,0x9fd0ea,P2,.85)}
 bx(0,1.4,0,3,.1,1.2,0xf3eac2,P3,.9);
 for(let k=0;k<12;k++){const y=1.28-k*.1,odd=k%2;bx(0,y,0,3,.07,1.2,odd?0xe8dcb0:0xd9cc98,P4,.55);for(let j=0;j<5;j++){if(odd)cy(-1.2+j*.6,y,0,.014,1.2,0x8a7a4a,P4,.9,[1.5708,0,0]);else cy(0,y,-.45+j*.22,.014,3,0x8a7a4a,P4,.9,[0,0,1.5708])}}
 [-.8,.2,1.1].forEach(x=>sp(x,.72,0,.14,.03,.1,0xffffff,P4,.9));
 bx(0,.05,0,3,.1,1.2,0xf2e6a0,P5,.95);
 for(let i=0;i<7;i++)cy(-1.35+i*.45,-.1,0,.19,.16,0xd9a0a0,P6,.92);
 bx(0,-.35,0,3,.34,1.2,0xbfe8ff,P1,.18);
 tb([[1.7,.8,.1],[.9,.9,.1],[.2,1.2,.1]],.025,0xf2e08a,P7,.95);tb([[.2,1.2,.1],[.2,1.5,.1],[.2,1.85,.1]],.02,0xf2e08a,P7,.95);tb([[-1.4,1.47,.1],[1.4,1.47,.1]],.015,0xf2e08a,P7,.9);
 bx(1.7,.85,0,.22,2.6,1.2,0xd9a441,P8,.5);sp(0,2.35,0,.12,.12,.12,0xd05050,P9,1);
 lb([['Tear film',[-1.9,2.05,0]],['Epithelium',[-1.9,1.7,0]],['Bowman',[-1.9,1.4,0]],['Stroma',[-1.9,.8,0]],['Descemet',[-1.9,.05,0]],['Endothelium',[-1.9,-.12,.3]],['Aqueous',[-1.9,-.45,0]],['Limbus',[1.95,2.2,0]],['Corneal diseases',[0,2.65,0]]]);
 return {t:'Cornea: 5 layers',s:'Epithelium > Bowman > Stroma > Descemet > Endothelium | Select the stroma to view transparency',rd:5.6,rm:9,cam:[.35,.2],tg:[0,.9,0]}}];

/* ---------- STROMA: collagen lattice, why it is transparent ---------- */
EYX.N.stroma=['Stroma',c=>{
 const {cy,sp,dc}=c,ed=()=>EYX.ed,
  P1=part('Collagen fibrils (~30 nm)','Type I/V collagen fibrils of uniform diameter, packed in a near-crystalline lattice (~60 nm apart): scattered waves cancel each other, only forward light survives.',1),
  P2=part('Proteoglycans (keratan sulfate)','Hold the fibrils at a fixed spacing and bind water. Lose the spacing and light scatters.',1),
  P3=part('Keratocytes','Flat stromal cells packed with transparent crystallin proteins; they also repair the matrix.',1),
  P4=part('Light + scatter','Normal: regular lattice (spacing < half the wavelength) gives destructive interference of scattered light = clear. Oedema (endothelial pump failure): lakes of fluid, irregular spacing = scatter = cloudy cornea, halos around lights.',1);
 EYX.ed=false;EYX.btn.eyed=b=>{EYX.ed=!EYX.ed;b.textContent=EYX.ed?'Oedema: ON':'Oedema: OFF';b.classList.toggle('on',EYX.ed)};
 const F=[],rn=RN(5);for(let i=0;i<9;i++)for(let j=0;j<7;j++){const x=-1.6+i*.4+(j%2)*.2,y=-1.2+j*.4,m=cy(x,y,0,.07,1,0xc9b36a,P1,.95,[1.5708,0,0]);F.push({m,x,y,jx:(rn()-.5)*.28,jy:(rn()-.5)*.28})}
 [[-.9,.0],[.9,-.2]].forEach(a=>sp(a[0],a[1],0,.1,.1,.1,0xcfe0ff,P3,.8));
 for(let k=0;k<4;k++)sp(-1.3+k*.85,-1.45,0,.28,.07,.1,0x8fb8d0,P2,.7);
 const D=[];for(let k=0;k<26;k++)D.push({m:dc(new T.SphereGeometry(.035,8,6),0xffe36a,0,0,0,{op:1}),x:-2.2-rn()*3,y:-1.3+rn()*2.6,vy:0,sp:.9+rn()*.4});
 let u=0,t0=0;fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;u+=((ed()?1:0)-u)*.06;
  F.forEach(f=>f.m.position.set(f.x*(1+.12*u)+f.jx*u,f.y*(1+.12*u)+f.jy*u,0));
  D.forEach(d=>{d.x+=dt*d.sp;if(d.x>2.3){d.x=-2.4;d.y=-1.3+Math.random()*2.6;d.vy=0}if(u>.5&&Math.abs(d.x%.8)<.04)d.vy+=(Math.random()-.5)*.6;d.y+=d.vy*dt;d.m.position.set(d.x,d.y,.15)});
  c.txt(ed()?'Oedema: lattice disordered, light scatters in all directions = cloudy cornea':'Regular lattice: scattered waves cancel, light passes straight = transparent')});
 c.lb([['Collagen fibril (end-on)',[-1.5,1.65,0]],['Keratocyte',[-.9,.35,0]],['Proteoglycan',[-1.3,-1.7,0]],['Light',[-2.1,1.1,0]]]);
 return {t:'Stroma: why the cornea is clear',s:'Collagen lattice end-on | Use the oedema button to view light scattering',rd:5.6,rm:9,cam:[0,.05],tg:[0,0,0],ex:'<button id="eyed">Oedema: OFF</button>'}}];

/* ---------- IRIS: muscles + pupil size ---------- */
EYX.N.iris=['Iris + pupil',c=>{
 const {ad,tb,lb,txt}=c,
  PPu=part('Pupil (2-8 mm)','Hole in the iris: 2 mm in bright light (less light, deeper focus) to 8 mm in the dark. Size is set by two opposing muscles.',1),
  PSp=part('Sphincter pupillae','Circular smooth muscle at the pupil margin. Parasympathetic (CN III > ciliary ganglion > short ciliary nerves, M3 receptors): contracts = MIOSIS.',1,'E:plr'),
  PDi=part('Dilator pupillae','Radial smooth muscle fibres (myoepithelial). Sympathetic (T1 > superior cervical ganglion > long ciliary nerves, alpha-1): contracts = MYDRIASIS.',1),
  PSt=part('Iris stroma','Pigmented connective tissue with vessels; melanin amount sets eye colour (blue = little melanin, brown = a lot). Gold ring = collarette.',1),
  PPe=part('Posterior pigment epithelium','Always dark brown, blocks stray light. Transillumination defects show iris damage.',1),
  PNp=part('Parasympathetic nerves (CN III)','Edinger-Westphal nucleus > CN III > ciliary ganglion > short ciliary nerves. Tap for the light-reflex pathway.',1,'E:plr'),
  PNs=part('Sympathetic nerves','Hypothalamus > spinal cord T1 > superior cervical ganglion > long ciliary nerves. Interruption = Horner syndrome (small pupil, ptosis).',1),
  PLm=part('Limbus + sclera','Junction of cornea and sclera; houses stem cells + the drainage angle. Tap to open the limbus.',1,'E:limbus');
 ad(new T.RingGeometry(1,1.5,64),0xf2eee6,0,0,0,{op:.97},PLm);ad(new T.CircleGeometry(1,64),0x1a1210,0,0,-.01,{op:1},PPe);ad(new T.CircleGeometry(1,64),0x4aa3a8,0,0,.02,{op:.97},PSt);
 const go=ad(new T.RingGeometry(1,1.45,56),0xd9a441,0,0,.03,{op:.97},PSt),pu=ad(new T.CircleGeometry(1,44),0x050507,0,0,.045,{op:1},PPu),sph=ad(new T.TorusGeometry(1,.05,10,56),0xb5483a,0,0,.05,{op:.97},PSp),SP=[];
 for(let k=0;k<40;k++)SP.push(ad(new T.BoxGeometry(.012,1,.01),0x1f6f78,0,0,.035,{op:.85},PDi));
 [-.5,0,.5].forEach(a=>tb([[Math.sin(a)*1.45,Math.cos(a)*1.45,.05],[Math.sin(a)*1.1,Math.cos(a)*1.1,.06],[Math.sin(a)*.75,Math.cos(a)*.75,.06]],.025,0xf2e08a,PNp,.95));
 [2.2,3.4,4.3].forEach(a=>tb([[Math.sin(a)*1.45,Math.cos(a)*1.45,.05],[Math.sin(a)*1.05,Math.cos(a)*1.05,.06],[Math.sin(a)*.95,Math.cos(a)*.95,.06]],.022,0x7fb2ff,PNs,.95));
 let pr=EYX.br?.167:.667;
 fx.push(s=>{const tp=EYX.br?.167:.667;pr+=(tp-pr)*.07;go.scale.set(pr,pr,1);pu.scale.set(pr,pr,1);sph.scale.set(pr*1.1,pr*1.1,1);
  SP.forEach((m,k)=>{const a=k/40*6.2832,r0=pr*1.2,L=.97-r0,r=r0+L/2;m.position.set(Math.cos(a)*r,Math.sin(a)*r,.035);m.scale.y=L;m.rotation.z=a-1.5708});
  txt(EYX.br?'Bright light: sphincter contracts (CN III) > pupil ~2 mm (miosis)':'Dark: dilator contracts (sympathetic) > pupil up to 8 mm (mydriasis)')});
 EYX.btn.eybr=b=>{EYX.br=!EYX.br;b.textContent=EYX.br?'Bright':'Dark'};
 lb([['Pupil',[0,0,.2]],['Sphincter',[.0,.95,.1]],['Dilator (radial)',[-1.0,-.4,.1]],['Collarette',[.95,-.3,.1]],['Sclera',[1.25,-.95,0]],['Parasympathetic',[-.55,1.45,0]],['Sympathetic',[.9,-1.2,0]]]);
 return {t:'Iris + pupil muscles',s:'Bright/Dark button: sphincter vs dilator | Select a part to inspect it',rd:3.4,rm:5.4,cam:[0,.08],tg:[0,0,0],ex:'<button id="eybr" class="on">'+(EYX.br?'Bright':'Dark')+'</button>'}}];

/* ---------- PLR: pupillary light reflex pathway ---------- */
EYX.N.plr=['Light reflex',c=>{
 const {ad,tb,sp,dc,poly,lb,txt}=c,
  PA=part('Afferent limb: retina > CN II','Ganglion cells (melanopsin RGCs + others) > optic nerve > chiasma > optic tract > pretectal nucleus (NOT the lateral geniculate).',1),
  PP=part('Pretectal nucleus','Midbrain relay: sends signals to BOTH Edinger-Westphal nuclei (via the posterior commissure), so both pupils react.',1),
  PE=part('Edinger-Westphal nucleus','Parasympathetic nucleus of CN III in the midbrain.',1),
  PF=part('Efferent limb: CN III > ciliary ganglion','Preganglionic fibres > ciliary ganglion (in the orbit) > short ciliary nerves > sphincter pupillae. Compressed CN III (uncal herniation, aneurysm) = fixed dilated pupil.',1),
  PD=part('Direct vs consensual reflex','Light in ONE eye constricts BOTH pupils: direct = same eye, consensual = other eye.',1),
  PR=part('Swinging-flashlight test (RAPD)','Alternate the light between eyes: an eye with optic-nerve damage dilates when lit (relative afferent pupillary defect).',1);
 EYX.side=1;EYX.btn.eysd=b=>{EYX.side=-EYX.side;b.textContent='Light on: '+(EYX.side>0?'right':'left')+' eye'};
 const eyes=[-1,1].map(s=>({s,sp:sp(s*1.3,-1.9,0,.55,.55,.2,0xf2eee6,PA,.95),pu:null}));
 eyes.forEach(e=>{e.pu=ad(new T.CircleGeometry(1,24),0x0a0a0c,e.s*1.3,-2.12,.22,{op:1,s:[.2,.2,1]},PA)});
 [-1,1].forEach(s=>{tb([[s*1.15,-1.4,0],[s*.7,-1.0,0],[0,-.6,0]],.07,0x8fc8ff,PA,.95);tb([[0,-.6,0],[s*.4,-.1,0],[s*.45,.7,0]],.07,0x8fc8ff,PA,.95);
  sp(s*.45,.7,0,.2,.2,.2,0x7cc4ff,PP,.95);tb([[s*.45,.7,0],[s*.3,1.1,0],[s*.2,1.5,0]],.03,0xf2e08a,PP,.9);tb([[s*.45,.7,0],[0,1.15,0],[-s*.2,1.5,0]],.03,0xf2e08a,PP,.9);
  sp(s*.2,1.5,0,.17,.17,.17,0xffd15a,PE,.95);tb([[s*.2,1.5,0],[s*1.4,.9,0],[s*1.75,-.3,0],[s*1.6,-1.0,0]],.04,0xf2e08a,PF,.95);sp(s*1.6,-1.0,0,.1,.1,.1,0xffd15a,PF,.95);tb([[s*1.6,-1.0,0],[s*1.45,-1.55,0]],.03,0xf2e08a,PF,.95)});
 tb([[-.45,.7,0],[0,.85,0],[.45,.7,0]],.03,0x7cc4ff,PP,.9);
 const mk2=(pts,col)=>({cp:poly(pts),d:[0,1,2,3,4].map(()=>dc(new T.SphereGeometry(.04,8,6),col,0,0,0,{op:1}))}),
  aff=[1,-1].map(s=>mk2([[s*1.15,-1.4,0],[s*.7,-1.0,0],[0,-.6,0],[s*.4,-.1,0],[s*.45,.7,0]].map(a=>[a[0],a[1],.08]),0x8fe0ff)),
  eff=[1,-1].map(s=>mk2([[s*.45,.7,.08],[s*.3,1.1,.08],[s*.2,1.5,.08],[s*1.4,.9,.08],[s*1.75,-.3,.08],[s*1.6,-1.0,.08],[s*1.45,-1.55,.08]],0xffe36a));
 let p=.9;fx.push(s=>{const k=EYX.side>0?0:1;aff.forEach((a,i)=>a.d.forEach((d,j)=>{d.visible=i==k;d.position.copy(a.cp.getPointAt((s*.25+j/5)%1))}));
  eff.forEach(a=>a.d.forEach((d,j)=>d.position.copy(a.cp.getPointAt((s*.25+j/5)%1))));p+=(.2-p)*.04;eyes.forEach(e=>e.pu.scale.set(.2,.2,1));
  txt('Light in '+(EYX.side>0?'right':'left')+' eye > afferent CN II > both pretectal nuclei > both E-W nuclei > CN III > BOTH pupils constrict')});
 lb([['Retina / CN II',[-2.0,-1.0,0]],['Optic chiasma',[0,-.9,0]],['Pretectal nucleus',[-1.05,.45,0]],['Edinger-Westphal',[0,1.85,0]],['CN III',[2.15,.5,0]],['Ciliary ganglion',[2.1,-1.05,0]],['Pupil (both)',[0,-2.5,0]]]);
 return {t:'Pupillary light reflex',s:'Light in one eye constricts both pupils (direct and consensual reflexes)',rd:7,rm:11,cam:[0,.05],tg:[0,-.2,0],ex:'<button id="eysd" class="on">Light on: right eye</button>'}}];

/* ---------- LENS: accommodation ---------- */
EYX.N.lens=['Lens',c=>{
 const {ad,tb,sp,bx,cy,dc,lb,txt}=c,
  PCp=part('Lens capsule','Elastic basement-membrane bag (type IV collagen); the zonules pull on it. Cataract surgery keeps the capsule to hold the new lens.',1),
  PCo=part('Cortex','Newer, softer, transparent lens fibres; added throughout life.',1),
  PNu=part('Nucleus','Oldest, densest fibres (embryonic core); yellows and hardens with age = nuclear cataract + presbyopia. Tap to compare cataract types.',1,'E:cataract'),
  PEp=part('Anterior epithelium + fibres','Cuboidal cells under the anterior capsule elongate at the equator into fibres which lose their nuclei = transparent. No blood vessels; fed by aqueous.',1),
  PZ=part('Zonular fibres (suspensory ligament)','Fibrillin strands from the ciliary processes to the lens equator. Taut when the ciliary muscle is relaxed.',1),
  PCm=part('Ciliary muscle','Smooth muscle ring (parasympathetic CN III, M3). Contracts = ring narrows = zonules slacken. Tap for aqueous production + drainage.',1,'E:aqueous'),
  PNr=part('Near response (triad)','Accommodation + convergence + miosis work together for near vision. Tap to open.',1,'E:near');
 EYX.near=false;EYX.btn.eyne=b=>{EYX.near=!EYX.near;b.textContent=EYX.near?'Near vision':'Far vision'};
 const cap=sp(0,0,0,.32,.93,.5,0xe8d890,PCp,.35),cor=sp(0,0,0,.27,.84,.45,0xf5e8b0,PCo,.6),nuc=sp(0,0,0,.15,.5,.3,0xe6c75a,PNu,.85);
 const ep=[];for(let k=-5;k<=5;k++)ep.push(sp(-.3,k*.12,0,.03,.03,.03,0xffffff,PEp,.95));
 const zs=[],cb=[];[1,-1].forEach(s=>{cb.push(sp(-.1,s*1.95,0,.3,.28,.4,0x9a6a4a,PCm,.95));[-.12,0,.12].forEach(o=>zs.push({s,o,m:cy(0,0,0,.012,1,0xe8e0c8,PZ,.9)}))});
 tb([[-.35,.3,0],[-.5,0,0],[-.35,-.3,0]],.01,0xffffff,PEp,.5);sp(-.55,1.0,0,.07,.07,.07,0xff9f43,PNr,1);
 let u=0;fx.push(s=>{u+=((EYX.near?1:0)-u)*.06;const ax=.3+.15*u,ay=.93-.1*u;cap.scale.set(ax+.02,ay,.5);cor.scale.set(ax-.03,ay-.09,.45);nuc.scale.set(.15+.06*u,.5,.3);
  ep.forEach((m,i)=>{const y=(i-5)*.12*(ay/.93),x=-(ax+.02)*Math.sqrt(Math.max(0,1-(y/ay)*(y/ay)));m.position.set(x,y,0)});
  cb.forEach((m,i)=>{const sg=i?-1:1;m.position.set(-.1-.15*u,sg*(1.95-.5*u),0)});
  zs.forEach(z=>{const a=[0,z.s*ay*.97+z.o*.3,0],b=[-.1-.15*u+z.o*.5,z.s*(1.95-.5*u)-z.s*.1,0],L=Math.hypot(b[0]-a[0],b[1]-a[1]);z.m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);z.m.scale.set(1,L,1);z.m.rotation.z=Math.atan2(b[0]-a[0],a[1]-b[1])+(b[1]<a[1]?0:0);z.m.material.opacity=.95-.5*u});
  const pw=Math.round(15+15*u),fl=Math.round(1000/pw);
  txt((EYX.near?'Near: ciliary muscle contracts (CN III), zonules slack, lens ROUNDS (up to ~30 D in youth)':'Far: ciliary muscle relaxed, zonules TAUT, lens flat (~15 D). Presbyopia = lens too stiff to round')+' | lens ~'+pw+' D, focal length ~'+fl+' mm')});
 lb([['Capsule',[.55,.75,0]],['Cortex',[.5,.2,0]],['Nucleus',[.35,-.25,0]],['Epithelium',[-.8,.4,0]],['Zonules',[-.75,1.5,0]],['Ciliary muscle',[-.6,2.3,0]],['Near triad',[-.9,1.0,0]]]);
 return {t:'Lens + accommodation',s:'Near/Far button: ciliary muscle + zonules + lens shape',rd:6,rm:10,cam:[.3,.12],tg:[0,0,0],ex:'<button id="eyne">Far vision</button>'}}];

/* ---------- AQUEOUS: production, drainage (trabecular + uveoscleral), glaucoma ---------- */
EYX.N.aqueous=['Aqueous flow',c=>{
 const {ad,tb,sp,bx,dc,poly,lb,txt}=c,
  P1=part('Ciliary processes (production)','Epithelium of the ciliary processes secretes aqueous humour (~2.5 uL/min) from plasma: carbonic anhydrase + Na+/K+ ATPase. Drugs (timolol, dorzolamide) lower this.',1),
  P2=part('Posterior chamber','Narrow space between the iris and lens, filled with fresh aqueous.',1),
  P3=part('Pupil (flow bottleneck)','Aqueous squeezes between pupil margin and lens. Pupil block pushes the iris forward = acute angle-closure glaucoma (eye emergency).',1),
  P4=part('Anterior chamber','Between cornea and iris; aqueous nourishes the avascular cornea + lens.',1),
  P5=part('Trabecular meshwork','Sieve at the iridocorneal angle: ~90% of outflow (conventional route), pressure-dependent. Clogging = primary open-angle glaucoma.',1),
  P6=part('Canal of Schlemm','Ring canal collecting aqueous > collector channels > episcleral veins.',1),
  P7=part('IOP gauge (10-21 mmHg)','Intraocular pressure balances production against outflow. Raised IOP damages optic-nerve axons (cupping) = glaucoma, the leading cause of irreversible blindness.',1),
  P8=part('Uveoscleral pathway','Unconventional route (~10%): aqueous passes between ciliary muscle bundles into the suprachoroidal space and out through the sclera. Pressure-independent; prostaglandin analogues (latanoprost) increase it.',1),
  P9=part('Vitreous chamber','Large space behind the lens filled with vitreous humour (~80% of the globe volume). Not part of the aqueous circuit.',1);
 EYX.blk=false;EYX.btn.eybk=b=>{EYX.blk=!EYX.blk;b.textContent=EYX.blk?'Outflow: BLOCKED':'Outflow: normal';b.classList.toggle('on',EYX.blk)};
 tb([[-1.55,0,0],[-1.45,1.0,0],[-1.0,1.7,0]],.05,0xbfe6ff,P4,.7);tb([[-1.0,1.7,0],[-.4,2.05,0]],.07,0xf2eee6,P4,.95);
 sp(-1.05,.8,0,.5,.95,.5,0xbfe8ff,P4,.2);sp(-.3,0,0,.3,.95,.45,0xf5e8b0,P2,.7);sp(.55,0,0,.55,.9,.5,0xdff0ff,P9,.12);
 tb([[-.7,1.4,0],[-.75,.8,0],[-.76,.38,0]],.05,0x4aa3a8,P3,.95);sp(-.45,1.55,0,.22,.2,.25,0x9a6a4a,P1,.95);
 bx(-.88,1.6,0,.1,.22,.2,0xd9a441,P5,.95);sp(-.78,1.78,0,.1,.07,.1,0x2f6fe0,P6,.95);tb([[-.78,1.8,0],[-.55,2.15,0],[-.2,2.5,0]],.04,0x2f6fe0,P6,.95);
 tb([[-.85,1.55,-.12],[-.55,1.7,-.12],[-.1,1.95,-.12],[.4,2.2,-.12]],.035,0xe0a05a,P8,.95);
 const path=[[-.45,1.45,.05],[-.55,1.05,.05],[-.68,.55,.05],[-.75,.34,.05],[-.95,.6,.05],[-1.02,1.1,.05],[-.92,1.5,.05],[-.86,1.62,.05],[-.78,1.78,.05],[-.55,2.15,.05]],cp=poly(path),D=[],
  cp2=poly([[-.85,1.55,-.07],[-.55,1.7,-.07],[-.1,1.95,-.07],[.4,2.2,-.07]]),D2=[];
 for(let k=0;k<16;k++)D.push({m:dc(new T.SphereGeometry(.035,8,6),0x9fe0ff,0,0,0,{op:1}),u:k/16});
 for(let k=0;k<5;k++)D2.push({m:dc(new T.SphereGeometry(.03,8,6),0xffc080,0,0,0,{op:1}),u:k/5});
 const gauge=bx(1.5,.0,0,.28,1,.2,0x4fb060,P7,.95),base=bx(1.5,-.0,0,.4,.05,.3,0x888888,P7,.9);
 let p=0,t0=0;fx.push(s=>{const dt=Math.min(.1,s-t0);t0=s;p+=((EYX.blk?1:0)-p)*.03;
  D.forEach(d=>{const slow=d.u>.6?1-.95*p:1;d.u=(d.u+dt*.12*slow)%1;if(EYX.blk&&d.u>.58&&d.u<.62)d.u=.58;d.m.position.copy(cp.getPointAt(Math.min(.999,d.u)))});
  D2.forEach(d=>{d.u=(d.u+dt*.06)%1;d.m.position.copy(cp2.getPointAt(Math.min(.999,d.u)))});
  const iop=15+25*p,h=.4+iop/40*1.8;gauge.scale.y=h;gauge.position.y=-.2+h/2;gauge.material.color.setHex(p>.5?0xe0402f:0x4fb060);
  txt(EYX.blk?'Outflow BLOCKED: IOP up to ~40 mmHg > optic-nerve cupping > peripheral field loss (glaucoma)':'Normal outflow: ~90% trabecular + ~10% uveoscleral, IOP ~15 mmHg')});
 lb([['Ciliary processes',[-.2,1.15,0]],['Posterior chamber',[.45,.7,0]],['Pupil',[-.5,.0,0]],['Anterior chamber',[-1.9,.5,0]],['Trabecular meshwork',[-1.95,1.7,0]],['Schlemm canal',[-.2,1.95,0]],['Uveoscleral route',[.7,2.35,0]],['Vitreous chamber',[.55,-.8,0]],['IOP',[1.5,-.5,0]]]);
 return {t:'Aqueous humour: flow + glaucoma',s:'Ciliary body > pupil > angle > trabecular meshwork / uveoscleral > veins',rd:6,rm:10,cam:[0,.05],tg:[0,1.0,0],ex:'<button id="eybk">Outflow: normal</button>'}}];
}

})();
