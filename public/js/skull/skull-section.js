/* ============================================================================
 * Skull & cranial base  —  standalone section module
 * Split out of public/human-atlas-3d.html so it can be iterated on in isolation.
 *
 * Loaded as a classic script AFTER the main inline atlas script.
 * Entry point:  window.SkullSection(ctx)
 *   ctx = { T, add, part, tube, lab }
 *     T    - THREE namespace
 *     add  - (geo, color, x, y, z, opts, partObj) => THREE.Mesh
 *     part - (name, info, chip, variant) => part object (feeds the chip bar)
 *     tube - (points, radius, color, partObj, opacity) => THREE.Mesh
 *     lab  - ([[text,[x,y,z]], ...], cssColor) => adds HTML labels
 *
 * Everything this file touches goes through ctx, so nothing here can break
 * the rest of the atlas. Edit freely.
 * ==========================================================================*/
(function () {
  'use strict';

  function buildSkullSection(ctx) {
    var T = ctx.T, add = ctx.add, part = ctx.part, tube = ctx.tube, lab = ctx.lab;
    const B=0xe9e2cf,D=0xc9ad7c,S=0x775b3e,N=0xf2e08a,A=0xd8232f,
     P=[
     part('Frontal bone and anterior cranial fossa','Orbital plates support frontal lobes; frontal crest anchors falx cerebri. The supraorbital margin and frontal sinus are separated.',1),
     part('Parietal bones and calvarial sutures','Paired parietals form the vault. Coronal, sagittal and lambdoid sutures are shown as independent seams.',1),
     part('Temporal bones: squamous, petrous and mastoid parts','Petrous temporal houses middle/inner ear; carotid canal, internal acoustic meatus, jugular fossa and mastoid air-cell region are represented.',1),
     part('Occipital bone, foramen magnum and condyles','Basilar, lateral and squamous parts surround the foramen magnum; condyles articulate with atlas.',1),
     part('Sphenoid body, wings and sella turcica','Central cranial-base keystone with lesser/greater wings, optic canals, superior orbital fissure and pterygoid processes.',1),
     part('Ethmoid: cribriform plate, crista galli and labyrinths','Perforated cribriform plate transmits olfactory fila; perpendicular plate contributes to nasal septum.',1),
     part('Anterior cranial fossa','Frontal orbital plates, cribriform plate and lesser sphenoid wings support frontal lobes.',1),
     part('Middle cranial fossa','Sphenoid and temporal surfaces support temporal lobes and contain major neurovascular foramina.',1),
     part('Posterior cranial fossa','Deepest fossa houses cerebellum, pons and medulla.',1),
     part('Optic canals and superior orbital fissures','Optic nerve and ophthalmic artery use the canal; CN III, IV, V1 and VI plus ophthalmic veins use the fissure.',1),
     part('Foramina rotundum, ovale and spinosum','Transmit V2, V3 and middle meningeal vessels respectively through the sphenoid.',1),
     part('Carotid canals, jugular foramina and hypoglossal canals','Internal carotid artery enters the carotid canal; CN IX-XI and jugular bulb use jugular foramen; CN XII uses hypoglossal canal.',1),
     part('Orbits and bony walls','Roof, floor, medial and lateral walls converge toward the orbital apex; seven contributing bones are represented.',1),
     part('Dura and middle meningeal artery relation','Middle meningeal artery grooves the inner calvaria; pterion fracture can cause extradural haematoma.',1),
     part('Calvarial cross-section: outer table, diploë and inner table','Flat cranial bones have compact outer/inner tables around vascular cancellous diploë.',1)
     ],M=(g,c,x,y,z,o,p)=>add(g,c,x,y,z,o,P[p]),R=(p,r,x,y,z,rot,op)=>M(new T.TorusGeometry(r,.055,10,32),D,x,y,z,{r:rot,op:op||.9},p);
     /* exploded cranial vault */
     M(new T.SphereGeometry(1.55,48,30,-1.1,2.2,0,.82),0xe7d7b4,0,.75,0,{s:[1.05,.78,.92],op:.9},0);
     [-1,1].forEach(s=>M(new T.SphereGeometry(1.58,48,30,s<0?1.55:-.45,1.15,.35,1.15),0xd9c49b,s*.08,.55,-.05,{s:[1,.9,.95],op:.88},1));
     [-1,1].forEach(s=>{M(new T.SphereGeometry(1,30,20),0xcaa978,s*1.18,.05,-.12,{s:[.62,.72,.48],op:.92},2);M(new T.ConeGeometry(.16,.62,18),0xb99462,s*1.05,-.58,-.18,{r:[0,0,s*.28],op:.94},2)});
     M(new T.SphereGeometry(1.45,40,28,.8,1.55,1.4,1.15),0xc3a173,0,.15,-.65,{s:[1,.78,.7],op:.9},3);
     /* cranial base and fossae */
     M(new T.CylinderGeometry(1.42,1.15,.16,48),0xdfcba5,0,-.55,0,{s:[1,.5,.83],op:.95},6);
     M(new T.CylinderGeometry(1.12,1.35,.18,48),0xd0b182,0,-.72,-.05,{s:[1.12,.55,.9],op:.95},7);
     M(new T.CylinderGeometry(1.18,.78,.22,48),0xb89064,0,-.92,-.28,{s:[1,.65,.95],op:.95},8);
     /* sphenoid butterfly and sella */
     M(new T.BoxGeometry(.5,.28,.62),0xd9b879,0,-.55,.02,{op:.96},4);
     [-1,1].forEach(s=>{M(new T.ConeGeometry(.72,1.35,3),0xd9b879,s*.68,-.48,.02,{r:[0,0,s*1.57],s:[1,.22,1],op:.96},4);M(new T.CylinderGeometry(.12,.09,.78,18),0xc49861,s*.42,-1.15,.2,{op:.96},4)});
     M(new T.TorusGeometry(.28,.075,10,28,Math.PI),0x9e754d,0,-.45,.15,{r:[1.57,0,0],op:.98},4);
     /* ethmoid and cribriform foramina */
     M(new T.BoxGeometry(.72,.09,.35),0xe5d4a8,0,-.32,.55,{op:.96},5);M(new T.ConeGeometry(.11,.62,12),0xe5d4a8,0,.03,.55,{op:.96},5);
     for(let s=-1;s<=1;s+=2)for(let k=0;k<7;k++)M(new T.CylinderGeometry(.025,.025,.12,8),S,s*(.12+.055*k),-.31,.56,{r:[1.57,0,0],op:.95},5);
     /* major foramina */
     R(3,.31,0,-.92,-.58,[1.57,0,0],.98);[-1,1].forEach(s=>M(new T.SphereGeometry(1,18,12),D,s*.32,-.88,-.53,{s:[.3,.09,.5],op:.96},3));
     [-1,1].forEach(s=>{R(9,.1,s*.24,-.45,.42,[1.57,0,0]);M(new T.BoxGeometry(.08,.26,.42),S,s*.55,-.5,.26,{r:[0,0,s*.5],op:.9},9);
      [[.48,-.58,.18],[.68,-.7,.05],[.82,-.78,-.08]].forEach((q,k)=>R(10,.07-k*.012,s*q[0],q[1],q[2],[1.57,0,0]));
      R(11,.09,s*.72,-.9,-.42,[1.57,0,0]);R(11,.11,s*.48,-.98,-.62,[1.57,0,0]);R(11,.055,s*.27,-.91,-.58,[1.57,0,0]);
      M(new T.ConeGeometry(.46,1.2,24,1,true),0xd9c49b,s*.83,-.05,.72,{r:[1.57,0,0],s:[.8,1,1],op:.28},12)});
     /* sutures, dura and diploe */
     tube([[-1.2,.78,.12],[0,1.16,.2],[1.2,.78,.12]],.035,S,P[1],.98);tube([[0,-.12,.05],[0,1.45,.03]],.03,S,P[1],.98);
     tube([[-1.08,.28,-.62],[0,.65,-.88],[1.08,.28,-.62]],.03,S,P[1],.98);
     tube([[-1.22,.38,.02],[-.85,.72,.1],[-.35,.92,.15]],.035,A,P[13],.98);tube([[1.22,.38,.02],[.85,.72,.1],[.35,.92,.15]],.035,A,P[13],.98);
     M(new T.BoxGeometry(.85,.46,.16),0xe9e2cf,1.85,.55,0,{op:.96},14);M(new T.BoxGeometry(.85,.34,.18),0xc99b62,1.85,.55,.18,{op:.9},14);M(new T.BoxGeometry(.85,.42,.12),0xf0e8d4,1.85,.55,.34,{op:.96},14);
     lab([['Frontal / anterior fossa',[-1.55,1.35,0]],['Parietal vault',[1.55,1.3,0]],['Petrous temporal',[-1.65,.05,-.1]],['Foramen magnum',[0,-1.35,-.58]],['Sphenoid + sella',[0,-.18,.18]],['Cribriform plate',[.7,-.15,.58]],['Middle fossa',[1.5,-.75,0]],['Posterior fossa',[-1.45,-1,-.35]],['Orbital apex',[1.45,.05,.7]],['Diploë cross-section',[1.85,.95,.2]]],'#e5d4a8')
  }

  window.SkullSection = buildSkullSection;
})();
