/* Human Atlas - EYE module: eye-clinical.js  (theory hub, physics, refractive errors, clinical tests, embryology, biochemistry, pharmacology, surgery) */
(()=>{const {T,V3,EYX,RN,fx,part}=window.AtlasDetail;
{
const k01=x=>Math.max(0,Math.min(1,x)),B=(id,t,cl)=>'<button id="'+id+'" class="'+(cl||'')+'">'+t+'</button>',
 ARC=(cx,cy,r,a0,a1,n)=>{const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a),0])}return p};

/* ---------- HUB ---------- */
EYX.N.theory=['Theory, tests + treatment',c=>{
 const {sp,lb,txt}=c,H=[['Physics of the eye','physics',0xffd24a],['Refractive errors','refract',0x7fb2ff],['Clinical tests','test',0x9fe08a],['Embryology','embryo',0xff9fbf],['Biochemistry','biochem',0xffa040],['Pharmacology','pharm',0xc8a0ff],['Ophthalmic surgery','surgery',0xe0a0a0]];
 H.forEach((h,i)=>{const a=i/7*6.2832;sp(Math.cos(a)*2,Math.sin(a)*2,0,.35,.35,.2,h[2],part(h[0],'Tap to open: '+h[0]+'.',1,'E:'+h[1]),1)});
 lb(H.map((h,i)=>{const a=i/7*6.2832;return [h[0],[Math.cos(a)*2,Math.sin(a)*2-.6,0]]}));txt('Select a topic; each point opens a node.');
 return {t:'Theory, tests + treatment',s:'Physics | refractive errors | tests | embryology | biochemistry | drugs | surgery',rd:6,rm:10,cam:[0,.05],tg:[0,0,0]}}];

/* ---------- PHYSICS OF THE EYE ---------- */
EYX.N.physics=['Physics of the eye',c=>{
 const {ad,tb,sp,lb,txt}=c,view=EYX.pv||0,f=2,h=.8,
  PL=part('Convex lens (cornea + lens)','The eye is a compound convex lens system (~60 D): cornea ~43 D + crystalline lens ~15-20 D (changes with accommodation). It forms a REAL, INVERTED, reduced image on the retina; the brain re-inverts it.',1),
  PAx=part('Principal axis','Line through the optical centre, perpendicular to the lens surfaces (eye: optic axis; the visual axis differs by ~5 degrees).',1),
  PF=part('Principal focus (F)','Point where rays parallel to the axis meet after refraction. Focal length f = 1/P (metres); reduced eye ~17 mm.',1),
  PC=part('Optical centre','Centre of the lens: a ray through it passes undeviated.',1),
  PO=part('Object','Source of rays; use the button to move it.',1),
  PI=part('Image','Real inverted image when the object is beyond F; virtual erect magnified image when inside F (magnifying glass).',1),
  PR=part('Refraction + refractive index','Light bends at each interface (Snell: n1 sin i = n2 sin r). Indices: air 1.00, cornea 1.376, aqueous 1.336, lens ~1.39-1.41 (higher at the nucleus = GRIN), vitreous 1.336. Most bending happens at the air-cornea surface (~43 D).',1),
  PP=part('Power of a lens (dioptre)','P = 1/f (f in metres); 1 D = focal length 1 m. Whole eye ~59-60 D (cornea 43 + lens 15-20). Thin lenses in contact add: P = P1 + P2.',1),
  PN=part('Near point, far point + accommodation','Far point: emmetrope = infinity. Near point: ~7-10 cm in a child, ~25 cm (least distance of distinct vision) in young adults, receding with age. Power of accommodation = 1/near - 1/far (m): ~14 D at 10 yrs, ~5 D at 40, ~1 D at 60 (presbyopia).',1),
  PSa=part('Spherical aberration','Marginal rays focus closer than paraxial rays = blur. The eye reduces it with a flatter corneal periphery (aspheric), the GRIN lens, and the pupil blocking peripheral rays (also the Stiles-Crawford effect).',1),
  PCa=part('Chromatic aberration','Short wavelengths refract more: blue focuses in front, red behind (~2 D across the visible spectrum). Used in the red-green duochrome test to balance refraction.',1),
  PBv=part('Binocular single vision','Two eyes view an object from slightly different positions (interpupillary distance ~63 mm); both foveas are aligned, the images are fused in the cortex. Gives a wider field and better contrast.',1),
  PSt=part('Stereoscopic vision','Retinal disparity (difference in the two images) of objects nearer/farther than fixation is read by disparity-tuned neurons in V1/V2: depth. Stereoacuity can reach ~20-40 arc seconds; lost in strabismus/amblyopia.',1),
  PDp=part('Depth perception','Binocular cue: stereopsis, convergence. Monocular cues: relative size, interposition, perspective, motion parallax, shading.',1);
 tb([[-6.5,0,0],[6.5,0,0]],.012,0x888888,PAx,.8);ad(new T.CircleGeometry(1,32),0x7fb2ff,0,0,0,{op:.35,s:[.18,1.3,1]},PL);sp(0,0,0,.05,.05,.05,0xffffff,PC,1);
 [-1,1].forEach(s=>sp(s*f,0,0,.06,.06,.06,0xffd24a,PF,1));sp(-6,-1.7,0,.1,.1,.1,0xc8a0ff,PN,1);sp(-5.2,-1.7,0,.1,.1,.1,0xffa040,PP,1);sp(-4.4,-1.7,0,.1,.1,.1,0x7fb2ff,PR,1);
 const ray=(pts,col,P,op)=>tb(pts,.012,col,P,op||.9),UN=[6,4,3,1.4],u=UN[EYX.pu||0];let msg;
 if(view==0){
  tb([[-u,0,0],[-u,h,0]],.03,0xffe36a,PO,1);ad(new T.ConeGeometry(.09,.22,12),0xffe36a,-u,h+.1,0,{op:1},PO);
  const v=1/(1/f-1/u),hi=-h*v/u,xe=6.2,Y1=x=>h*(1-x/f),Y2=x=>-h*x/u;
  ray([[-u,h,0],[0,h,0],[xe,Y1(xe),0]],0xff7a6a,PI);ray([[-u,h,0],[0,0,0],[xe,Y2(xe),0]],0x6fe0a0,PI);
  if(u>f){const yl=-h*f/(u-f);ray([[-u,h,0],[0,yl,0],[xe,yl,0]],0x7fb2ff,PI);tb([[v,0,0],[v,hi,0]],.03,0xff9f43,PI,1);ad(new T.ConeGeometry(.09,.22,12),0xff9f43,v,hi-.1,0,{op:1,r:[0,0,3.1416]},PI)}
  else{tb([[v,0,0],[v,hi,0]],.03,0xff9f43,PI,.45);ray([[0,h,0],[v,hi,0]],0xff7a6a,PI,.3);ray([[0,0,0],[v,hi,0]],0x6fe0a0,PI,.3)}
  msg=['Object beyond 2F: real, inverted, DIMINISHED image between F and 2F (the eye: far object, small inverted retinal image)','Object at 2F: real, inverted image of the same size at 2F','Object between F and 2F: real, inverted, MAGNIFIED image beyond 2F','Object inside F: virtual, erect, magnified image (magnifying glass); 1/v - 1/u = 1/f'][EYX.pu||0];
  lb([['Object',[-u,1.3,0]],['F',[f,-.4,0]],["F'",[-f,-.4,0]],['Convex lens',[0,1.6,0]],['Near/far point',[-6,-2.2,0]],['Power (D)',[-5.2,-2.2,0]],['Refractive index',[-4.4,-2.2,0]]])}
 else if(view==1){[-1.2,-.8,-.4,.4,.8,1.2].forEach(hh=>{const xf=2-.35*hh*hh,xe=xf+1.6;ray([[-5,hh,0],[0,hh,0],[xe,hh*(1-xe/xf),0]],0xffe36a,PSa)});sp(1.78,0,0,.06,.06,.06,0xffffff,PSa,1);msg='Spherical aberration: marginal rays focus closer to the lens than central rays (circle of least confusion between). Small pupil, aspheric cornea + GRIN lens reduce it';lb([['Marginal focus',[1.5,-.5,0]],['Paraxial focus',[2.1,.4,0]]])}
 else if(view==2){[[0x4a6fff,1.88],[0x40e060,2.0],[0xff4040,2.1]].forEach(a=>[-.8,.8].forEach(hh=>{const xe=a[1]+1.6;ray([[-5,hh,0],[0,hh,0],[xe,hh*(1-xe/a[1]),0]],a[0],PCa)}));msg='Chromatic aberration: blue focuses in front, red behind (~2 D). Duochrome test: red + green halves read equally clear = balanced refraction';lb([['Blue focus',[1.7,.5,0]],['Green',[2.0,-.5,0]],['Red focus',[2.4,.5,0]]])}
 else{[-1,1].forEach(s=>{ad(new T.CircleGeometry(.45,24),0xf2eee6,s*1.3,0,0,{op:1},PBv);ad(new T.CircleGeometry(.14,16),0x111111,s*1.3,.4,.01,{op:1},PBv);tb([[s*1.3,.4,0],[0,4.5,0]],.02,0xffe36a,PDp,.9);tb([[s*1.3,.4,0],[0,2.6,0]],.02,0xff9f43,PDp,.9)});sp(0,4.5,0,.18,.18,.18,0xffe36a,PSt,1);sp(0,2.6,0,.18,.18,.18,0xff9f43,PSt,1);msg='Binocular vision: the near object (orange) makes a larger convergence angle than the far one (yellow); the difference in the two retinal images = disparity = depth (stereopsis)';lb([['Right eye',[-1.3,-.7,0]],['Left eye',[1.3,-.7,0]],['Fixation point',[.9,4.5,0]],['Nearer object',[.9,2.6,0]]])}
 txt(msg);const NM=['Image formation','Spherical aberration','Chromatic aberration','Binocular vision'];
 EYX.btn.eyph=()=>{EYX.pv=((EYX.pv||0)+1)%4;EYX.show('physics')};EYX.btn.eypu=()=>{EYX.pu=((EYX.pu||0)+1)%4;EYX.show('physics')};
 return {t:'Physics of the eye: '+NM[view],s:'Button: change view | Object button: change distance (image formation)',rd:view==3?10:11,rm:17,cam:[0,.05],tg:[view==3?0:0,view==3?2:0,0],ex:B('eyph',NM[view],'on')+(view==0?B('eypu','Object: '+['far','2F','between F-2F','inside F'][EYX.pu||0]):'')}}];

/* ---------- REFRACTIVE ERRORS + CORRECTIONS ---------- */
EYX.N.refract=['Refractive errors',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,R=2.15,ci=EYX.rf||0,cr=!!EYX.rk,
  CD=[['Emmetropia',R,null,'Emmetropia: parallel rays focus exactly on the retina; far point = infinity'],
   ['Myopia',R-.7,'concave','Myopia: eye too long or too strong, focus IN FRONT of the retina: blurred distance vision. Corrected by a CONCAVE (minus) lens; far point is closer than infinity'],
   ['Hypermetropia',R+.7,'convex','Hypermetropia: eye too short or too weak, focus BEHIND the retina. Accommodation compensates in the young. CONVEX (plus) lens corrects; risks: accommodative esotropia, angle closure'],
   ['Presbyopia (near object)',R+.6,'convex','Presbyopia: the lens stiffens (~40+), accommodation fails; near rays focus BEHIND the retina. Reading glasses = convex; bifocal or progressive lenses'],
   ['Astigmatism',[R-.45,R+.45],'cyl','Astigmatism: unequal curvature in two meridians (Sturm conoid): two focal lines, blur at all distances. CYLINDRICAL lens, toric contact lens/IOL, or surgery'],
   ['Aphakia',R+1.3,'convex','Aphakia: no lens (after cataract removal without IOL, or trauma): ~10-12 D lost, focus far behind the retina. Thick convex spectacles (magnify ~25-30%), contact lens or IOL'],
   ['Pseudophakia (IOL)',R,null,'Pseudophakia: IOL in the capsular bag after cataract surgery: sharp focus, but a monofocal IOL has fixed focus (near glasses needed); multifocal/EDOF/accommodating IOLs reduce this']],
  k=CD[ci],PE=part('Eye (side view)','Axial length ~24 mm; total power ~60 D.',1),PRt=part('Retina','Image plane. A sharp image needs the focus exactly here.',1),PCo=part('Cornea','~43 D: two thirds of the power.',1),
  PLn=part(ci==5?'No lens (aphakia)':ci==6?'IOL (pseudophakia)':'Lens','Crystalline lens ~15-20 D, can change shape (accommodation).',1,'E:lens'),PRy=part(k[0],k[3],1),PSp=part('Spectacle correction','Concave (minus) = diverges; convex (plus) = converges; cylinder = corrects one meridian.',1);
 ad(new T.CircleGeometry(1,40),0xf2eee6,.85,0,-.05,{op:.15,s:[1.3,1.3,1]},PE);tb(ARC(.85,0,1.3,-.9,.9,20),.03,0xe8a0a0,PRt,.95);tb(ARC(.85,0,1.3,2.5,3.78,10),.04,0xbfe6ff,PCo,.9);
 if(ci!=5)ad(new T.CircleGeometry(1,24),ci==6?0x9fc0e0:0xf5e8b0,.1,0,0,{op:.9,s:[.12,.5,1]},PLn);if(ci==6){tb([[.1,.5,0],[.1,.75,0]],.015,0x9fc0e0,PLn,.9);tb([[.1,-.5,0],[.1,-.75,0]],.015,0x9fc0e0,PLn,.9)}
 const cor=cr&&k[2],kk=cor=='concave'?1.25:.8,fo=Array.isArray(k[1])?k[1]:[k[1]],cols=[0xffe36a,0x7fb2ff];
 fo.forEach((xf0,si)=>{const xf=cor?R:xf0;[-.6,-.3,0,.3,.6].forEach(hh=>{if(si&&Math.abs(hh)>.4)return;const sy=ci==3?hh*1.5:hh,pts=[[-2.8,sy,0]];
   if(cor){pts.push([-1.1,ci==3?hh*1.196:hh,0],[0,hh*kk,0],[R,0,0])}else{pts.push([0,hh,0]);if(xf>0)pts.push([R,hh*(1-R/xf),0])}
   tb(pts,.012,cols[si],PRy,.9)});if(!cor)sp(xf,0,0,.05,.05,.05,0xffffff,PRy,1)});
 if(cor){if(cor=='convex')ad(new T.CircleGeometry(1,24),0x7fb2ff,-1.1,0,0,{op:.5,s:[.1,.75,1]},PSp);else bx(-1.1,0,0,.14,1.5,.1,0x7fb2ff,PSp,.5)}
 [['Anisometropia','Different refractive power in the two eyes (>1 D): spectacles cause aniseikonia; untreated in children = amblyopia (worst with hypermetropic anisometropia). Contact lenses, IOL or surgery help.',0xff9f43],['Aniseikonia','Unequal retinal image size between the eyes (~1% per dioptre of spectacle anisometropia): headaches, poor fusion; above ~5% it is intolerable. Contact lenses reduce it.',0xe0a0a0],['Bifocal lenses','Distance + near segment (flat-top): image jump at the line. Presbyopia.',0xa0c8e0],['Progressive lenses','Power increases smoothly through a corridor, no visible line; peripheral distortion; needs adaptation.',0x9fe08a],['Contact lenses','Soft, rigid gas-permeable (best in keratoconus/irregular cornea), toric. Risks: dry eye, microbial keratitis (overnight wear, water exposure), neovascularisation.',0xc8a0ff],['Refractive surgery','LASIK, PRK, SMILE (cornea) or phakic ICL/lens exchange. Screen for keratoconus; tap for surgery.',0xffd24a]].forEach((a,i)=>sp(-2.5+i*1.0,2.8,0,.12,.12,.12,a[2],part(a[0],a[1],1,i==5?'E:surgery':undefined),1));
 EYX.btn.eyrf=()=>{EYX.rf=((EYX.rf||0)+1)%CD.length;EYX.show('refract')};EYX.btn.eyrk=()=>{EYX.rk=!EYX.rk;EYX.show('refract')};
 txt(k[3]+(cor?' | CORRECTED: '+(cor=='cyl'?'cylindrical lens':cor+' lens')+' brings the focus onto the retina':''));
 lb([['Cornea',[-.9,.9,0]],['Retina',[2.3,.8,0]],['Focus',[(Array.isArray(k[1])?R:k[1]),-.3,0]],['Anisometropia',[-2.5,3.2,0]],['Aniseikonia',[-1.5,3.2,0]],['Bifocal',[-.5,3.2,0]],['Progressive',[.5,3.2,0]],['Contact lens',[1.5,3.2,0]],['Refractive surgery',[2.5,3.2,0]]]);
 return {t:'Refractive errors: '+k[0],s:'Button 1: condition | Button 2: correction on/off',rd:8,rm:14,cam:[0,.05],tg:[.2,.9,0],ex:B('eyrf',k[0]+' >','on')+B('eyrk','Correction: '+(cr?'ON':'OFF'),cr?'on':'')}}];

/* ---------- CLINICAL TESTS ---------- */
EYX.N.test=['Clinical tests',c=>{
 const {ad,sp,lb,txt}=c,PEy=part('Eye (examination)','Centre: the eye being examined. Dots around it = tests: tap one for what it measures, how and when.',1),
  TS=[['Visual acuity test',0,'Monocular distance acuity with best correction; a pinhole improves refractive causes (not retinal or optic nerve). Counting fingers, hand movements and light perception for poor vision.'],
   ['Snellen chart',0,'Letters read at 6 m (20 ft): 6/6 = normal; numerator = test distance, denominator = distance at which a normal eye reads that line. LogMAR/ETDRS charts are more precise.'],
   ['Ishihara colour test',0,'Pseudoisochromatic plates for red-green defects (screening); Farnsworth D-15/100-hue for severity and blue-yellow; anomaloscope is the gold standard.'],
   ['Pupil examination',0,'Size, shape, direct + consensual response, near response; swinging-flashlight test finds a RAPD (optic nerve disease). Argyll Robertson, Adie tonic pupil, Horner.'],
   ['Cover test',0,'Tropia (manifest): movement of the uncovered eye on covering the other; phoria (latent): movement on alternate cover. Prism cover test measures the angle; Hirschberg + Krimsky use the corneal reflex.'],
   ['Slit-lamp examination',1,'Binocular biomicroscope with an adjustable slit beam: lids, conjunctiva, cornea, anterior chamber (cells + flare), iris, lens. With a +90 D or Hruby lens it views the fundus; fluorescein stains corneal defects.'],
   ['Direct ophthalmoscopy',2,'Hand-held: upright VIRTUAL image, ~15x magnification, small field (~5-10 degrees). Red reflex, disc, macula; better with dilatation.'],
   ['Indirect ophthalmoscopy',2,'Head-mounted with a 20/28 D condensing lens: inverted REAL image, ~3-5x, wide field (~40-50 degrees), stereoscopic; best for the periphery, RD, ROP (with scleral indentation).'],
   ['Tonometry',1,'Measures IOP (normal 10-21 mmHg): Goldmann applanation (gold standard, 3.06 mm area, fluorescein, corrected for corneal thickness), non-contact air puff, Schiotz, rebound (iCare), Tono-Pen.'],
   ['Retinoscopy',0,'Objective refraction: streak of light, watch the reflex: WITH movement = hypermetropia/emmetropia/low myopia (add plus), AGAINST = myopia (add minus); working distance 66 cm = 1.5 D; cycloplegia in children.'],
   ['Perimetry',2,'Maps the visual field: confrontation, Goldmann kinetic, automated static (Humphrey 24-2/30-2) for glaucoma and neurological lesions; check reliability indices and the pattern deviation plot.'],
   ['Gonioscopy',1,'A mirrored lens views the iridocorneal angle: open, narrow or closed (Shaffer/Spaeth grading). Distinguishes open- from angle-closure glaucoma; finds angle new vessels and recession.'],
   ['Fundus photography',2,'Colour, red-free or autofluorescence images for documentation, tele-screening (diabetic retinopathy, ROP) and follow-up.'],
   ['OCT',2,'Optical coherence tomography: low-coherence interferometry, micron-resolution cross-sections of the macula, RNFL + disc, and the anterior segment: oedema, holes, AMD fluid, glaucoma loss. Non-contact.'],
   ['OCT angiography',2,'Dye-free map of retinal and choroidal blood flow (motion contrast) in layers: FAZ, neovascularisation, non-perfusion.'],
   ['Fluorescein angiography',2,'IV sodium fluorescein, blue light, yellow-green emission: choroidal flush, arterial, venous, late phases; shows leakage, staining, pooling, non-perfusion. ICG for the choroid. Side effects: nausea, rarely anaphylaxis.'],
   ['Corneal topography',1,'Maps corneal curvature (Placido or Scheimpflug): keratoconus, astigmatism, screening before refractive surgery.'],
   ['Pachymetry',1,'Central corneal thickness (~540 um): corrects tonometry, screens for ectasia before LASIK, shows endothelial function.'],
   ['Electroretinography',3,'Mass retinal response: a-wave (photoreceptors), b-wave (bipolar/Muller); full-field, multifocal, pattern. RP, cone dystrophy, toxic retinopathies.'],
   ['Visual evoked potential',3,'Occipital response (P100) to a pattern reversal: delay = optic nerve/pathway demyelination (optic neuritis); objective acuity in infants.'],
   ['B-scan ultrasonography',3,'Posterior segment ultrasound through opaque media (dense cataract, vitreous haemorrhage): detached retina, tumours, foreign bodies. A-scan gives axial length for IOL power.']],
  GC=[0x9fe08a,0x7fb2ff,0xffd24a,0xc8a0ff];
 ad(new T.CircleGeometry(1,40),0xf2eee6,0,0,0,{op:1},PEy);ad(new T.CircleGeometry(.45,32),0x4aa3a8,0,0,.01,{op:1},PEy);ad(new T.CircleGeometry(.17,24),0x050507,0,0,.02,{op:1},PEy);
 const pos=TS.map((t,i)=>{const a=i/TS.length*6.2832-1.5708;return [Math.cos(a),Math.sin(a)]});
 TS.forEach((t,i)=>sp(pos[i][0]*2.8,pos[i][1]*2.8,0,.14,.14,.1,GC[t[1]],part(t[0],t[2],1),1));
 lb(TS.map((t,i)=>[t[0],[pos[i][0]*3.9,pos[i][1]*3.3,0]]));txt('Green = function/refraction | blue = anterior segment | yellow = posterior segment/imaging | purple = electrophysiology/ultrasound');
 return {t:'Clinical examination + diagnostic tests',s:'21 tests: select a point to view the method and purpose',rd:11,rm:16,cam:[0,.05],tg:[0,0,0]}}];

/* ---------- EMBRYOLOGY ---------- */
EYX.N.embryo=['Embryology',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,st=EYX.em||0,
  PNe=part('Neuroectoderm (forebrain)','Gives the optic vesicle > optic cup: neural retina, RPE, iris epithelium + sphincter/dilator muscles, ciliary epithelium, optic nerve (a CNS tract, with meninges).',1),
  PSu=part('Surface ectoderm','Gives the lens, corneal epithelium, conjunctiva, eyelid epidermis, lacrimal glands.',1),
  PCr=part('Neural crest mesenchyme','Gives corneal stroma + endothelium, sclera, choroid stroma, iris stroma, ciliary muscle, trabecular meshwork. Failure = anterior segment dysgenesis (Peters anomaly).',1),
  PMe=part('Mesoderm','Extraocular muscles and vascular endothelium.',1),
  PLn=part('Lens placode > lens vesicle > lens','Surface ectoderm thickens (induced by the optic vesicle), invaginates and pinches off as the lens vesicle; posterior cells elongate into primary lens fibres; the anterior cells stay as epithelium.',1),
  PCu=part('Optic cup (two layers)','The vesicle invaginates: OUTER layer = RPE, INNER layer = neural retina (the potential space between them is where retinal detachment occurs).',1),
  PFi=part('Choroidal (optic) fissure','Groove on the inferonasal cup: carries the hyaloid artery; closes by week 7. Failure = COLOBOMA (keyhole pupil, inferonasal).',1),
  PHy=part('Hyaloid artery','Supplies the lens + vitreous; regresses by ~month 8; the proximal part remains as the central retinal artery. Persistence = persistent fetal vasculature; remnants = Mittendorf dot, Bergmeister papilla.',1),
  PCo=part('Cornea + anterior chamber','Surface ectoderm forms the epithelium; neural crest forms stroma + endothelium; the anterior chamber opens by cleavage.',1),
  PIr=part('Cup rim > iris + ciliary body','The rim of the cup grows forward over the lens: its two layers become the iris epithelium and ciliary epithelium; neural crest gives the stroma.',1),
  PEl=part('Eyelid folds','Surface ectoderm folds fuse at ~week 10 and reopen at ~month 5-7; failure = cryptophthalmos / premature opening.',1),
  PRv=part('Retinal vascularisation','Retinal vessels grow from the disc outward: nasal periphery complete by ~36 weeks, temporal by ~40: premature babies have an incomplete vascular retina = ROP.',1),
  CG=[['Anophthalmia / microphthalmia','Absent or small globe (SOX2, PAX6, infections: rubella, toxoplasmosis).'],['Coloboma','Failed fissure closure: keyhole pupil, retinal/choroidal/optic disc defect; CHARGE association.'],['Aniridia','PAX6 mutation: absent/hypoplastic iris, foveal hypoplasia, glaucoma, WAGR (Wilms tumour).'],['Peters anomaly','Central corneal opacity with iris/lens adhesion: neural crest defect.'],['Persistent fetal vasculature','Failed hyaloid regression: leucocoria, microphthalmia, cataract.'],['Congenital cataract','Lens opacity at birth; early surgery prevents amblyopia.'],['Congenital glaucoma','Trabeculodysgenesis: buphthalmos (large cornea), epiphora, photophobia, Haab striae.']];
 const SN=['Optic vesicle (week 4)','Lens placode (week 4-5)','Optic cup + lens vesicle (week 5-6)','Lens fibres + cornea (week 7-8)','Fetal eye (month 3-9)'];
 if(st<4){bx(-2.4,0,0,.5,3.4,.5,0x8fb8ff,PNe,.7);bx(2.5,0,0,.25,3.4,.5,0xffa0a0,PSu,.8);for(let k=0;k<8;k++)sp(-1.0+(k%4)*.9,(k<4?1.7:-1.7)+(k%2)*.1,0,.07,.07,.07,0xf2e08a,PCr,.9)}
 if(st==0){sp(-.2,0,0,.9,.8,.6,0x6fa8e8,PNe,.85);tb([[-2.2,0,0],[-1.0,0,0]],.35,0x6fa8e8,PNe,.85)}
 if(st==1){sp(.4,0,0,1.1,.95,.6,0x6fa8e8,PNe,.85);tb([[-2.2,0,0],[-.6,0,0]],.35,0x6fa8e8,PNe,.85);bx(2.3,0,0,.6,1.4,.5,0xff6a6a,PLn,.95)}
 if(st>=2&&st<4){ad(new T.SphereGeometry(1.1,32,16,0,6.2832,Math.PI*.35,Math.PI*.65),0x8a5a3a,.2,0,0,{op:.8,r:[0,0,-1.5708]},PCu);ad(new T.SphereGeometry(.95,32,16,0,6.2832,Math.PI*.35,Math.PI*.65),0x6fa8e8,.2,0,0,{op:.9,r:[0,0,-1.5708]},PCu);tb([[-2.2,0,0],[-1.0,0,0]],.3,0x6fa8e8,PNe,.85);tb([[-1.6,0,0],[-.2,0,0],[.9,0,0]],.05,0xff4040,PHy,.95);bx(.2,-1.1,0,.35,.12,.3,0x333333,PFi,.95)}
 if(st==2){sp(1.2,0,0,.35,.35,.35,0xf5e8b0,PLn,.95);[1,-1].forEach(s=>bx(2.5,s*1.0,0,.25,1.5,.5,0xffa0a0,PSu,.85));bx(2.5,0,0,.12,.8,.5,0xffc0c0,PSu,.9)}
 if(st==3){sp(.85,0,0,.55,.55,.55,0xf5e8b0,PLn,.95);sp(.85,0,0,.3,.3,.3,0xe6c75a,PLn,.9);tb([[1.7,.8,0],[1.9,.3,0],[1.95,0,0],[1.9,-.3,0],[1.7,-.8,0]],.06,0xbfe6ff,PCo,.9);sp(1.4,0,0,.3,.55,.4,0xbfe8ff,PCo,.3);ad(new T.SphereGeometry(1.3,32,16,0,6.2832,Math.PI*.35,Math.PI*.65),0xd9a0a0,.2,0,0,{op:.3,r:[0,0,-1.5708]},PCr);
  [1,-1].forEach(s=>{sp(1.15,s*.85,0,.12,.12,.12,0x40c8c0,PIr,.95);tb([[-1.0,s*.5,0],[.2,s*1.2,0],[1.4,s*1.0,0]],.07,0xc0504a,PMe,.9);bx(2.2,s*1.25,0,.2,.5,.4,0xffa0a0,PEl,.9)})}
 if(st==4){sp(0,0,0,1.2,1.2,1.2,0xf2eee6,PCr,.4);sp(.85,0,0,.35,.3,.3,0xf5e8b0,PLn,.95);tb(ARC(0,0,1.15,-.9,.9,14),.04,0xe8a0a0,PRv,.95);tb([[1.0,.8,0],[1.15,.3,0],[1.2,0,0],[1.15,-.3,0],[1.0,-.8,0]],.05,0xbfe6ff,PCo,.9);[1,-1].forEach(s=>sp(.85,s*.5,0,.07,.07,.07,0x40c8c0,PIr,.95));tb([[-.9,-.1,0],[-2.4,-.1,0]],.18,0xf2e08a,PNe,.9);tb([[-1.1,0,0],[.7,0,0]],.03,0xff4040,PHy,.3)}
 CG.forEach((a,i)=>sp(-3.6+i*1.2,-2.7,0,.13,.13,.13,0xe0a0a0,part(a[0],a[1],1),1));
 EYX.btn.eyem=()=>{EYX.em=((EYX.em||0)+1)%5;EYX.show('embryo')};
 txt(['Optic vesicle grows out of the forebrain (neuroectoderm) towards the surface ectoderm','Contact induces the lens placode (surface ectoderm thickens); the vesicle starts to invaginate','Optic cup (RPE outside, retina inside) + free lens vesicle; the hyaloid artery runs through the choroidal fissure','Lens fibres fill the vesicle; cornea, anterior chamber, iris rim, choroid/sclera and muscles form','Fetal eye: all structures present; retinal vessels reach the periphery by ~36-40 weeks; hyaloid regresses'][st]);
 lb([...CG.map((a,i)=>[a[0],[-3.6+i*1.2,-3.1,0]]),['Brain (forebrain)',[-2.4,1.9,0]],['Surface ectoderm',[2.5,1.9,0]]]);
 return {t:'Embryology: '+SN[st],s:'Button: developmental stage | Points below: congenital abnormalities',rd:9,rm:14,cam:[0,.05],tg:[-.3,-.3,0],ex:B('eyem',SN[st]+' >','on')}}];

/* ---------- BIOCHEMISTRY ---------- */
EYX.N.biochem=['Biochemistry',c=>{
 const {ad,tb,sp,bx,cy,dc,poly,lb,txt}=c,vw=EYX.bc||0,VN=['Vitamin A pathway','Ca2+ feedback','Metabolism + oxidative stress','Inherited retinal diseases'];
 EYX.btn.eybc=()=>{EYX.bc=((EYX.bc||0)+1)%4;EYX.show('biochem')};let ex=B('eybc',VN[vw]+' >','on'),msg='',fxf=null;
 if(vw==0){
  const N=[['Beta-carotene (diet)',-3,2.2,0xffa040,'Provitamin A from carrots + leafy vegetables: cleaved in the intestine to two retinal molecules.'],['Retinol (intestine)',-1,2.2,0xffb86a,'Preformed vitamin A (liver, dairy) + retinol from carotene: absorbed with fat, esterified into chylomicrons.'],['Retinyl ester (liver store)',1,2.2,0xd09050,'Stored in hepatic stellate cells (months of reserve); released as retinol bound to RBP4.'],['Retinol-RBP4 (blood)',2.8,.8,0xffa040,'Retinol carried bound to retinol-binding protein 4 + transthyretin; taken up by the RPE via STRA6.'],['RPE: visual cycle',2.8,-1,0x8a5a3a,'LRAT, RPE65, RDH5 regenerate 11-cis retinal for rhodopsin. Tap the visual cycle for details.'],['Rhodopsin (11-cis retinal)',.8,-2,0x4a9fe8,'Vision: photon isomerises 11-cis to all-trans retinal.'],['Retinoic acid (nucleus)',-2,-.4,0xe0a0a0,'Retinal is oxidised to retinoic acid: binds RAR/RXR nuclear receptors = gene transcription for epithelial differentiation (conjunctiva, cornea), embryogenesis, immunity. Excess is teratogenic.']];
  const P=N.map(n=>part(n[0],n[4],1,n[0].startsWith('RPE')?'E:vcycle':undefined));N.forEach((n,i)=>sp(n[1],n[2],0,.22,.22,.16,n[3],P[i],1));
  const path=[0,1,2,3,4,5].map(i=>[N[i][1],N[i][2],.05]);tb(path,.03,0xffb86a,P[3],.7);tb([[2.8,.8,0],[0,.1,0],[-2,-.4,0]],.02,0xe0a0a0,P[6],.6);
  const cp=poly(path),D=[];for(let k=0;k<12;k++)D.push(dc(new T.SphereGeometry(.05,8,6),0xffffff,0,0,0,{op:1}));fxf=s=>D.forEach((d,k)=>d.position.copy(cp.getPointAt((s*.1+k/12)%1)));
  part('Vitamin A deficiency','Night blindness > conjunctival xerosis + Bitot spots > corneal xerosis > keratomalacia (WHO XN, X1A/B, X2, X3A/B, XS, XF). Treat: oral vitamin A 200,000 IU on days 0, 1, 14 (children >1 yr).',1);
  lb(N.map(n=>[n[0],[n[1],n[2]-.5,0]]));msg='Diet (beta-carotene, retinol) > gut > liver store > blood (RBP4) > RPE > rhodopsin; retinal > retinoic acid > gene expression. Deficiency = night blindness + xerophthalmia'}
 else if(vw==1){
  EYX.bl=EYX.bl||false;ex+=B('eybl2','Light: '+(EYX.bl?'ON':'OFF'),EYX.bl?'on':'');EYX.btn.eybl2=b=>{EYX.bl=!EYX.bl;b.textContent='Light: '+(EYX.bl?'ON':'OFF');b.classList.toggle('on',EYX.bl)};
  const P1=part('NCKX exchanger','Na+/Ca2+,K+ exchanger keeps extruding Ca2+; in light the Ca2+ entry stops, so intracellular Ca2+ FALLS (~500 to <50 nM).',1),P2=part('GCAP','Guanylate cyclase activating proteins: low Ca2+ releases Ca2+ from GCAP, which then ACTIVATES guanylate cyclase to rebuild cGMP (mutations: cone dystrophy).',1),P3=part('Recoverin','Ca2+-bound recoverin inhibits rhodopsin kinase; at low Ca2+ it lets go, so R* is phosphorylated and shut off faster.',1),P4=part('Calmodulin on CNG','Lower Ca2+ raises the CNG channel affinity for cGMP: channels reopen at lower cGMP (light adaptation).',1),P5=part('CNG channel','Passes Na+ + Ca2+ in the dark; closes in the light.',1),P6=part('Photoreceptor Ca2+ feedback (summary)','Light > cGMP falls > CNG close > Ca2+ falls > GCAP stimulates cyclase, recoverin releases kinase, calmodulin sensitises CNG: the cell recovers and shifts its operating range (LIGHT ADAPTATION).',1);
  bx(-.8,0,0,3.6,3.4,.1,0x3d7fd8,P6,.25);[[-2,.8,P5,0x6fe0a0],[-1.6,-.8,P1,0xff9f60],[-.2,1.2,P2,0xffd24a],[.4,-.9,P3,0xc890ff],[-1.0,.1,P4,0x9fd0ff]].forEach(a=>sp(a[0],a[1],0,.25,.25,.2,a[3],a[2],1));
  const bars=[0x4a9fe8,0x40c060,0xffa040].map((col,i)=>bx(2.4+i*.6,0,0,.4,1,.2,col,P6,.95));let v=0;fxf=()=>{v+=((EYX.bl?1:0)-v)*.05;const ca=1-.8*v,gc=.25+.75*(1-ca),cg=.5+.5*(1-v)*.0+.35*(1-v)+.15*gc*v;[ca,gc,cg].forEach((h,i)=>{bars[i].scale.y=Math.max(.05,h*2);bars[i].position.y=-1+bars[i].scale.y/2})};
  lb([['NCKX',[-1.6,-1.3,0]],['CNG',[-2,1.3,0]],['GCAP',[-.2,1.7,0]],['Recoverin',[.4,-1.4,0]],['Calmodulin',[-1.0,.6,0]],['Ca2+',[2.4,1.3,0]],['Cyclase',[3.0,1.3,0]],['cGMP',[3.6,1.3,0]]]);msg='Light lowers Ca2+: GCAP boosts cGMP synthesis, recoverin releases rhodopsin kinase, calmodulin sensitises CNG = recovery + light adaptation'}
 else if(vw==2){
  EYX.ao=EYX.ao||false;ex+=B('eyao','Antioxidants: '+(EYX.ao?'ON':'OFF'),EYX.ao?'on':'');EYX.btn.eyao=b=>{EYX.ao=!EYX.ao;b.textContent='Antioxidants: '+(EYX.ao?'ON':'OFF');b.classList.toggle('on',EYX.ao)};
  const N=[['Choroid (O2 + glucose)',-2.6,-1.5,0x7a2a2a,'Highest blood flow per tissue weight; delivers oxygen and glucose to the RPE + photoreceptors.'],['RPE',-.9,-1.5,0x8a5a3a,'Transports glucose and retinol, recycles DHA, phagocytoses discs; accumulates lipofuscin (A2E) with age: oxidative stress source.'],['Photoreceptor',.9,-.3,0x4a9fe8,'Aerobic glycolysis + oxidative phosphorylation (inner segment mitochondria): the highest oxygen consumption of any tissue; discs rich in polyunsaturated DHA = easy to oxidise.'],['Muller cell',2.6,.9,0xff9fbf,'Takes up lactate and glutamate, buffers K+, supplies glutathione; supports neurons.'],['Light + O2 + DHA',-.9,1.6,0xffe36a,'Photo-oxidation: blue light + oxygen + PUFA in discs + A2E generate reactive oxygen species (ROS).']],P=N.map(n=>part(n[0],n[4],1));
  N.forEach((n,i)=>sp(n[1],n[2],0,.3,.3,.22,n[3],P[i],1));tb([[-2.6,-1.5,0],[-.9,-1.5,0],[.9,-.3,0]],.03,0xffe36a,P[1],.7);tb([[.9,-.3,0],[2.6,.9,0]],.03,0xff9fbf,P[3],.7);
  const PA=part('Antioxidant defence','Lutein + zeaxanthin (macular pigment, filter blue light), vitamins C + E, glutathione, superoxide dismutase, catalase. AREDS2 formula for intermediate AMD: vitamin C 500 mg, E 400 IU, zinc 80 mg, copper 2 mg, lutein 10 mg + zeaxanthin 2 mg.',1);sp(.9,1.6,0,.3,.3,.22,0x9fe08a,PA,1);const ros=bx(3.6,0,0,.5,1,.2,0xe0402f,PA,.95);
  let r=.9;fxf=()=>{const tg=EYX.ao?.25:.9;r+=(tg-r)*.05;ros.scale.y=r*2.2;ros.position.y=-1.5+ros.scale.y/2;ros.material.color.setHex(r>.55?0xe0402f:0x9fe08a)};
  lb([...N.map(n=>[n[0],[n[1],n[2]-.55,0]]),['Antioxidants',[.9,1.1,0]],['ROS',[3.6,-1.9,0]]]);msg='Retinal metabolism: highest O2 demand + PUFA + light = oxidative stress, a driver of AMD and retinal degeneration. Antioxidants lower the ROS load'}
 else{
  const G=[['RHO (rhodopsin)',-1.8,.9,'Autosomal dominant RP (e.g. P23H misfolded opsin, ER stress); also CSNB.'],['PDE6B',-1.4,-.4,'Autosomal recessive RP: PDE6 loss, cGMP accumulates, cell death.'],['CNGA1/CNGB1',2.0,.2,'Rod CNG channel: autosomal recessive RP. CNGA3/CNGB3 (cone channel) = achromatopsia.'],['ABCA4',-2.0,-1.3,'Stargardt disease: flippase for retinal at the disc rim; bisretinoid (A2E) buildup, juvenile macular dystrophy.'],['PRPH2 (peripherin)',-1.9,2.1,'Disc-rim structural protein: RP, macular/pattern dystrophy.'],['USH2A',.6,2.4,'Usher syndrome type 2 + non-syndromic RP (cilium + hearing loss).'],['RPGR',1.9,1.8,'X-linked RP (cilium protein): severe, early.'],['CEP290',-.5,2.6,'Ciliopathy: Leber congenital amaurosis, Joubert, Senior-Loken.'],['RPE65',2.6,-1.3,'LCA2 / early-onset RP: visual cycle block (voretigene gene therapy, an approved treatment).'],['BEST1',3.2,-.5,'Best vitelliform macular dystrophy: RPE chloride channel, egg-yolk lesion, abnormal EOG.'],['RS1 (retinoschisin)',-3.2,.4,'X-linked retinoschisis: split retina in the macula in boys (Muller/bipolar adhesion).'],['MT-ND4 (mtDNA)',-3.0,-.9,'LHON: mitochondrial complex I (11778 etc.), sudden painless central vision loss in young men.'],['CHM (REP1)',3.2,.9,'Choroideremia: X-linked RPE/choroid degeneration; night blindness then tunnel vision.']];
  ad(new T.CircleGeometry(1,24),0x3d7fd8,0,.2,-.1,{op:.2,s:[1.3,2.4,1]},part('Photoreceptor + RPE (schematic)','Where the gene products work. ~300 genes cause inherited retinal disease; genetic testing + counselling; gene therapy exists for RPE65.',1));
  for(let k=0;k<7;k++)cy(0,-.8+k*.25,0,.4,.07,0x6fc4ff,part('Discs','Outer segment discs: rhodopsin, PDE6, CNG, ABCA4.',1),.9);
  G.forEach(g=>sp(g[1],g[2],0,.14,.14,.1,0xe0a0a0,part(g[0],g[3],1),1));lb(G.map(g=>[g[0],[g[1],g[2]+.35,0]]));msg='Inherited retinal diseases by gene/protein: rod (RHO, PDE6, CNG), cone, RPE (RPE65, BEST1), cilium (USH2A, RPGR, CEP290), mitochondrial (LHON)'}
 if(fxf)fx.push(s=>{fxf(s);txt(msg)});else txt(msg);
 return {t:'Biochemistry: '+VN[vw],s:'Button: change pathway',rd:9,rm:14,cam:[0,.05],tg:[0,.2,0],ex}}];

/* ---------- PHARMACOLOGY ---------- */
EYX.N.pharm=['Pharmacology',c=>{
 const {ad,sp,bx,lb,txt}=c,
  DR=[['No drug','Baseline','-',3,1,0,'Normal pupil ~3 mm, accommodation intact, IOP ~15 mmHg'],
   ['Tropicamide 1%','Antimuscarinic: mydriatic + short cycloplegic','Blocks M3 on sphincter + ciliary muscle',7.5,.35,0,'Onset 15-20 min, lasts 4-6 h: routine fundus dilatation'],
   ['Phenylephrine 2.5%','Alpha-1 agonist: mydriatic only','Contracts the dilator pupillae',7,1,0,'No cycloplegia; avoid 10% in hypertension/infants; blanches episcleral vessels'],
   ['Cyclopentolate 1%','Antimuscarinic: cycloplegic','Blocks M3',7.5,.1,0,'Cycloplegic refraction in children; lasts ~24 h'],
   ['Atropine 1%','Antimuscarinic: long cycloplegic','Blocks M3 for days',8,0,0,'Lasts 7-14 days: uveitis, amblyopia penalisation, low-dose myopia control; systemic toxicity risk in infants'],
   ['Pilocarpine 2%','Muscarinic agonist: miotic','Contracts sphincter + ciliary muscle (opens meshwork)',1.5,1,-20,'Miosis, accommodative spasm (brow ache, dim vision); angle-closure glaucoma after IOP is lowered'],
   ['Timolol 0.5%','Beta-blocker','Reduces aqueous production',3,1,-25,'No pupil effect; bronchospasm, bradycardia'],
   ['Latanoprost 0.005%','Prostaglandin F2-alpha analogue','Increases uveoscleral outflow',3,1,-30,'First line, once at night; iris darkening, lash growth, periocular pigmentation, CMO'],
   ['Brimonidine 0.2%','Alpha-2 agonist','Reduces production + increases uveoscleral outflow',2.5,1,-20,'Mild miosis; allergy, drowsiness (avoid in infants)'],
   ['Dorzolamide 2%','Carbonic anhydrase inhibitor (topical)','Reduces aqueous production',3,1,-18,'Stinging, bitter taste; sulfonamide allergy; acetazolamide is the systemic form']],
  CL=[['Mydriatics','Dilate the pupil: tropicamide, phenylephrine; fundus exam, surgery. Risk: angle closure in narrow angles.'],['Cycloplegics','Paralyse accommodation: cyclopentolate, atropine; refraction in children, uveitis pain relief.'],['Miotics','Pilocarpine, carbachol: constrict the pupil; glaucoma, intraocular surgery.'],['Antiglaucoma drugs','Prostaglandins, beta-blockers, alpha-2 agonists, CAIs (topical + oral), rho-kinase inhibitors, miotics, osmotics (mannitol) for emergencies.'],['Ophthalmic antibiotics','Chloramphenicol, moxifloxacin, tobramycin, gentamicin; fortified drops for corneal ulcer; intracameral cefuroxime/moxifloxacin prophylaxis; intravitreal for endophthalmitis.'],['Antivirals','Aciclovir ointment, ganciclovir gel for HSV keratitis; oral valaciclovir for zoster ophthalmicus; trifluridine.'],['Antifungals','Natamycin (filamentous), voriconazole, amphotericin B (yeasts) for fungal keratitis.'],['Corticosteroid drops','Prednisolone, dexamethasone, fluorometholone: uveitis, allergy, post-op. Risks: raised IOP, cataract, infection spread (HSV, fungal), delayed healing.'],['Artificial tears','Carboxymethylcellulose, hyaluronate, lipid-based drops, gels; punctal plugs, ciclosporin, lifitegrast for dry eye.'],['Anti-VEGF drugs','Ranibizumab, aflibercept, faricimab, bevacizumab (off-label): wet AMD, diabetic macular oedema, vein occlusion, ROP.'],['Intravitreal injections','Via the pars plana 3.5-4 mm behind the limbus with aseptic technique; risks endophthalmitis, IOP spike, RD, cataract; also steroid implants.'],['Ocular drug delivery','Topical drops (<5% reaches the eye: tear turnover, corneal barrier); other routes: ointment, subconjunctival, sub-Tenon, intracameral, intravitreal, implants, punctal inserts, nanocarriers. Blood-ocular barriers limit systemic drugs.']];
 ad(new T.CircleGeometry(1,40),0xf2eee6,0,0,0,{op:1,s:[1.15,1.15,1]},part('Eye (front)','The drug button changes pupil size, accommodation and IOP for the selected drug.',1));
 const ir=ad(new T.CircleGeometry(.75,40),0x4aa3a8,0,0,.01,{op:1},part('Iris','Sphincter (M3, CN III) constricts; dilator (alpha-1, sympathetic) dilates.',1)),pu=ad(new T.CircleGeometry(1,40),0x050507,0,0,.02,{op:1,s:[.2,.2,1]},part('Pupil','Size in mm is set by sphincter vs dilator balance.',1));
 const PA=part('Accommodation gauge','Ciliary muscle function: antimuscarinics reduce it (cycloplegia).',1),PI=part('IOP gauge','Intraocular pressure (normal 10-21 mmHg).',1),ab=bx(-4.2,0,0,.4,1,.2,0x4a9fe8,PA,.95),ib=bx(4.2,0,0,.4,1,.2,0x4fb060,PI,.95);
 CL.forEach((a,i)=>{const t=i/CL.length*6.2832-1.5708;sp(Math.cos(t)*2.7,Math.sin(t)*2.7,0,.13,.13,.1,0xc8a0ff,part(a[0],a[1],1),1)});
 lb([...CL.map((a,i)=>{const t=i/CL.length*6.2832-1.5708;return [a[0],[Math.cos(t)*3.5,Math.sin(t)*3.3,0]]}),['Accommodation',[-4.2,-1.4,0]],['IOP',[4.2,-1.4,0]]]);
 EYX.dg=EYX.dg||0;const nm=()=>DR[EYX.dg][0]+' >';EYX.btn.eydg=b=>{EYX.dg=(EYX.dg+1)%DR.length;b.textContent=nm()};EYX.btn.eydq=()=>{EYX.dg=(EYX.dg+DR.length-1)%DR.length;const e=document.getElementById('eydg');if(e)e.textContent=nm()};
 let pr=.18,ac=1,io=15;fx.push(s=>{const d=DR[EYX.dg];pr+=(d[3]*.06-pr)*.08;ac+=(d[4]-ac)*.08;io+=(15*(1+d[5]/100)-io)*.08;pu.scale.set(pr,pr,1);ab.scale.y=Math.max(.05,ac*2);ab.position.y=-1+ab.scale.y/2;ib.scale.y=Math.max(.05,io/15*1.5);ib.position.y=-1+ib.scale.y/2;ib.material.color.setHex(io>21?0xe0402f:0x4fb060);
  txt(d[0]+' | '+d[1]+' | '+d[2]+' | pupil ~'+d[3]+' mm, IOP ~'+Math.round(io)+' mmHg. '+d[6])});
 return {t:'Ocular pharmacology',s:'Prev/Next: drug | Points: drug classes and delivery',rd:10,rm:15,cam:[0,.05],tg:[0,0,0],ex:B('eydq','&lt; Prev')+B('eydg',nm(),'on')}}];

/* ---------- OPHTHALMIC SURGERY ---------- */
EYX.N.surgery=['Ophthalmic surgery',c=>{
 const {ad,tb,sp,bx,lb,txt}=c,PB=part('Eye (horizontal section)','Cornea at the left. Use Next/Prev to see each procedure.',1),C=[],
  mk=(n,sum,d,lk)=>{const g={n,sum,p:part(n,d,1,lk),ms:[]};C.push(g);return g},
  T1=(g,pts,r,col,op)=>{const m=tb(pts,r,col,g.p,op||.95);if(m)g.ms.push(m);return m},S1=(g,x,y,z,sx,sy,sz,col,op)=>{const m=sp(x,y,z,sx,sy,sz,col,g.p,op||.95);g.ms.push(m);return m},B1=(g,x,y,z,w,h,d,col,op)=>{const m=bx(x,y,z,w,h,d,col,g.p,op||.9);g.ms.push(m);return m},
  arc=(R,a0,a1,n)=>ARC(0,0,R,a0*Math.PI/180,a1*Math.PI/180,n);
 tb(arc(1,-146,146,40),.035,0xf2eee6,PB,.98);tb(arc(.915,-118,118,36),.03,0xe8a0a0,PB,.85);tb([[-.829,.559,0],[-.915,.3,0],[-.96,0,0],[-.915,-.3,0],[-.829,-.559,0]],.035,0xbfe6ff,PB,.7);
 const lens=sp(-.45,0,0,.13,.27,.22,0xf5e8b0,PB,.8);bx(-.6,.35,0,.04,.5,.12,0x4aa3a8,PB,.96);bx(-.6,-.35,0,.04,.5,.12,0x4aa3a8,PB,.96);sp(.08,0,0,.86,.86,.55,0xdff0ff,PB,.14);
 const bm=(g,y0)=>T1(g,[[-1.9,y0,0],[-.95,y0*.9,0]],.02,0xffe36a);
 let g=mk('LASIK','LASIK: corneal flap (microkeratome/femtosecond), excimer laser reshapes the stroma, flap replaced','Flap (~100-120 um) lifted, excimer (193 nm) ablates stroma: flatter for myopia, steeper for hypermetropia. Needs a stable refraction, adequate thickness (residual bed >=250-300 um) and normal topography. Risks: dry eye, flap complications, ectasia, halos.');
 T1(g,[[-.77,.52,.06],[-.85,.28,.06],[-.89,0,.06],[-.85,-.28,.06]],.01,0xffffff);S1(g,-.77,.52,.06,.03,.03,.03,0xffd24a);bm(g,.12);B1(g,-.9,0,.06,.04,.45,.05,0xff9f43);
 g=mk('PRK','PRK: epithelium removed, excimer laser on the surface, bandage lens; slower recovery, no flap','Surface ablation: epithelium removed, laser reshapes Bowman layer/stroma, bandage contact lens, epithelium regrows in ~4 days. Painful early recovery, haze risk (mitomycin C), but no flap: good for thin corneas, contact-sport and military jobs.');
 T1(g,[[-.829,.559,.06],[-.9,.3,.06],[-.94,.1,.06]],.012,0xffffff);T1(g,[[-.94,-.1,.06],[-.9,-.3,.06],[-.829,-.559,.06]],.012,0xffffff);bm(g,0);B1(g,-.955,0,.06,.03,.2,.05,0xff9f43);
 g=mk('SMILE','SMILE: femtosecond laser cuts a lenticule inside the stroma, removed through a small incision; flapless','Small-incision lenticule extraction: lenticule (~120 um) dissected and removed through a 2-4 mm incision. Flapless: less dry eye, better biomechanics; for myopia/astigmatism.');
 S1(g,-.88,0,.06,.03,.3,.12,0x9fe0ff);T1(g,[[-.88,.1,.06],[-.8,.45,.06],[-.72,.62,.06]],.012,0xffffff);B1(g,-.72,.62,.06,.05,.06,.05,0xffffff);
 g=mk('Phacoemulsification','Phaco: small incision, capsulorhexis, ultrasound breaks up the cataract, aspiration','Clear corneal incision 2.2-2.8 mm, viscoelastic, continuous curvilinear capsulorhexis (~5.5 mm), hydrodissection, ultrasound emulsification (~40 kHz) of the nucleus, cortex aspiration, IOL in the bag. Risks: posterior capsule rupture, endophthalmitis (~1 in 1000-2000), CME, PCO.');
 T1(g,[[-1.6,.5,0],[-1.0,.38,0],[-.55,.1,0]],.03,0x999999);S1(g,-.55,.1,0,.05,.05,.05,0xffe36a);for(let k=0;k<6;k++)S1(g,-.45+Math.cos(k)*.1,Math.sin(k*1.7)*.15,.05,.03,.03,.03,0xe6c75a);
 g=mk('IOL implantation','IOL: foldable lens placed in the capsular bag through the incision; haptics centre it','Monofocal (fixed distance), toric (astigmatism), multifocal/EDOF (less spectacle need, halos/glare), accommodating. Power from biometry (axial length + keratometry) with SRK/T, Haigis, Barrett formulas; sulcus or scleral fixation if the capsule is lost.');
 g.ms.push(ad(new T.CircleGeometry(1,24),0x9fc0e0,-.45,0,.05,{op:.9,s:[.05,.34,1]},g.p));T1(g,[[-.45,.3,0],[-.45,.65,0]],.015,0x9fc0e0);T1(g,[[-.45,-.3,0],[-.45,-.65,0]],.015,0x9fc0e0);
 g=mk('Corneal transplant (PK / DALK)','Penetrating keratoplasty: full-thickness button sutured; DALK keeps the host endothelium','PK: full-thickness donor button, ~16 sutures, years of healing; DALK (deep anterior lamellar) for keratoconus/stromal scars keeps the host endothelium so rejection is rarer. Rejection: red eye, KPs, graft oedema; treat with steroids. Donor tissue from eye banks.');
 T1(g,[[-.829,.559,.06],[-.915,.3,.06],[-.96,0,.06],[-.915,-.3,.06],[-.829,-.559,.06]],.045,0x9fe0ff);[.559,-.559].forEach(y=>S1(g,-.829,y,.08,.04,.04,.04,0x222222));
 g=mk('DMEK / DSAEK (endothelial)','Endothelial keratoplasty: only Descemet + endothelium replaced, held by an air bubble','For Fuchs dystrophy / bullous keratopathy: donor Descemet membrane + endothelium (DMEK, ~15 um) or with stroma (DSAEK) unfolded in the anterior chamber and held up by an air or gas bubble (patient lies flat). Faster recovery, lower rejection than PK.');
 T1(g,[[-.82,.4,.04],[-.9,.2,.04],[-.92,0,.04],[-.9,-.2,.04],[-.82,-.4,.04]],.015,0xf2e6a0);S1(g,-.75,.0,.05,.1,.25,.12,0xffffff,.45);
 g=mk('Trabeculectomy','Trabeculectomy: guarded scleral flap fistula lets aqueous drain to a conjunctival bleb','Partial-thickness scleral flap, sclerostomy + peripheral iridectomy, flap sutured; antimetabolite (mitomycin C) reduces scarring. Aqueous drains under the conjunctiva as a filtering bleb. Risks: hypotony, bleb leak, blebitis/endophthalmitis, cataract.');
 B1(g,-.78,.82,.05,.18,.04,.08,0xc8c8c8);S1(g,-.7,.97,.05,.22,.1,.1,0xffc0c0,.7);T1(g,[[-.7,.35,0],[-.78,.7,0],[-.7,.92,0]],.015,0x9fe0ff);
 g=mk('Glaucoma drainage implant','Tube shunt (Ahmed/Baerveldt): silicone tube from the anterior chamber to an equatorial plate','Valved (Ahmed) or non-valved (Baerveldt) tube shunts for refractory/neovascular glaucoma and failed trabeculectomy: the tube enters the anterior chamber (or sulcus), the plate sits behind the equator under the conjunctiva; aqueous drains into a capsule around the plate. Risks: tube/plate exposure, hypotony, diplopia, corneal decompensation.');
 T1(g,[[-.75,.9,.05],[-.7,.62,.05],[-.6,.36,.05]],.035,0xdddddd);B1(g,.25,1.08,.05,.55,.05,.14,0xc0c0c0);T1(g,[[-.75,.92,.05],[-.2,1.07,.05]],.02,0xdddddd);
 g=mk('Vitrectomy','Pars plana vitrectomy: three ports (infusion, light pipe, cutter) remove the vitreous','Three 23/25/27G ports 3.5-4 mm behind the limbus: cutter, light pipe, infusion. Indications: vitreous haemorrhage, retinal detachment, macular hole/epiretinal membrane, diabetic traction. Gas (SF6/C3F8: no flying, no nitrous oxide) or silicone oil tamponade; cataract progression is common.');
 T1(g,[[-.1,1.6,0],[-.1,.75,0],[.2,.3,0]],.04,0xaaaaaa);T1(g,[[.35,1.5,0],[.25,.8,0],[.1,.5,0]],.025,0xffe36a);T1(g,[[-.1,-1.6,0],[-.1,-.8,0]],.035,0x9fe0ff);
 g=mk('Retinal laser photocoagulation','Laser photocoagulation: burns spots on the retina (PRP, focal/grid, barrage around tears)','Argon/532 nm laser: panretinal (PRP, ~1200-1600 spots) in proliferative diabetic retinopathy/ischaemia reduces the VEGF drive; focal/grid for macular oedema; barrage or cryopexy around retinal tears seals the retina. Side effects: peripheral field + night vision loss.');
 for(let k=0;k<14;k++){const a=(k<7?1:-1)*(1.0+(k%7)*.09);S1(g,.915*Math.cos(a),.915*Math.sin(a),.04,.03,.03,.03,0xff9f43)}[[.85,-.1],[.8,.05],[.88,.12]].forEach(a=>S1(g,a[0],a[1],.04,.025,.025,.025,0xffd24a));
 g=mk('Retinal detachment repair','RD repair: scleral buckle, pneumatic retinopexy or vitrectomy with gas/oil, plus laser/cryo to the tear','Scleral buckle (young phakic eyes, indents the wall under the break), pneumatic retinopexy (gas bubble + cryo, superior breaks), vitrectomy with gas or silicone oil (pseudophakic, complex, PVR). Positioning matters; cryopexy/laser seals the tear.');
 T1(g,arc(.78,30,95,12),.03,0xff9fbf);S1(g,.51,.88,0,.09,.09,.09,0xaaaaaa);S1(g,.35,.35,0,.3,.3,.28,0xffffff,.35);
 g=mk('Squint + oculoplastic surgery','Muscle recession/resection, ptosis repair, DCR and others: tap to open','Strabismus surgery and oculoplastic procedures are shown in the orbit module (recession/resection animation, ptosis repair, blepharoplasty, entropion/ectropion, DCR, orbital fracture, enucleation).','E:squintsurg');
 S1(g,0,1.4,0,.15,.15,.12,0xc0504a);
 EYX.sg=EYX.sg||0;const nm=()=>C[EYX.sg].n+' >';EYX.btn.eysg=b=>{EYX.sg=(EYX.sg+1)%C.length;b.textContent=nm()};EYX.btn.eysq2=()=>{EYX.sg=(EYX.sg+C.length-1)%C.length;const e=document.getElementById('eysg');if(e)e.textContent=nm()};
 fx.push(s=>{C.forEach((x,i)=>x.ms.forEach(m=>m.visible=i==EYX.sg));lens.visible=EYX.sg!=4;txt(C[EYX.sg].sum)});
 lb([['Cornea',[-1.25,.7,0]],['Lens',[-.45,-.5,0]],['Retina',[.8,.85,0]]]);
 return {t:'Ophthalmic surgery',s:'Prev/Next: 12 procedures | Select a step to inspect it',rd:6,rm:11,cam:[0,.05],tg:[-.2,.2,0],ex:B('eysq2','&lt; Prev')+B('eysg',nm(),'on')}}];
}

})();
