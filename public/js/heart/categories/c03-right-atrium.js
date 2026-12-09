/* Human Atlas - HEART category 03: Right atrium. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c03: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h03-right-auricle","status":"i","info":"The ear-shaped pouch of the right atrium that overlaps the root of the aorta; its inner surface is raised into pectinate muscles.","tags":["chamber","auricle"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-sinus-venarum","status":"i","info":"The smooth-walled posterior part of the right atrium into which the superior vena cava, inferior vena cava and coronary sinus open.","tags":["chamber","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-pectinate-muscles","status":"i","info":"Ridge-like bundles of muscle on the inner surface of the right auricle that give it a comb-like appearance.","tags":["muscle","auricle"],"parent":"h03-right-auricle"},
{"id":"h03-crista-terminalis","status":"i","info":"The vertical muscular ridge on the inner wall of the right atrium that separates the smooth sinus venarum behind from the pectinate part in front.","tags":["muscle","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-sulcus-terminalis","status":"i","info":"The shallow groove on the outer surface of the right atrium that marks the line of the crista terminalis inside.","tags":["groove","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-fossa-ovalis","status":"i","info":"The oval depression on the septal wall of the right atrium, the remnant of the foramen ovale that carried blood before birth.","tags":["septum","fetal-remnant"],"parent":"h03-interatrial-septum"},
{"id":"h03-limbus-of-fossa-ovalis","status":"i","info":"The raised muscular rim around the fossa ovalis, forming its upper, lower and left margins.","tags":["septum","landmark"],"parent":"h03-fossa-ovalis"},
{"id":"h03-interatrial-septum","status":"i","info":"The wall between the right and left atria; its right surface shows the fossa ovalis and its left surface the flap-like valve of the foramen ovale.","tags":["septum","atrium"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-opening-of-svc","status":"i","info":"The wide opening of the superior vena cava in the upper part of the right atrium; it has no valve and directs blood downward and backward.","tags":["opening","vein"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-opening-of-ivc","status":"i","info":"The opening of the inferior vena cava in the lower part of the right atrium, guarded by a fold of membrane called the Eustachian valve.","tags":["opening","vein"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-opening-of-coronary-sinus","status":"i","info":"The opening of the coronary sinus in the lower part of the right atrium, between the inferior vena cava and the tricuspid opening, guarded by a thin valve.","tags":["opening","vein"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-coronary-sinus-valve","status":"i","info":"A thin crescent-shaped fold, also called the valve of Thebesius, at the opening of the coronary sinus in the right atrium.","tags":["valve","right-heart"],"parent":"h03-opening-of-coronary-sinus"},
{"id":"h03-eustachian-valve","status":"i","info":"A fold of endocardium at the opening of the inferior vena cava that in the fetus guides blood toward the foramen ovale.","tags":["valve","fetal-remnant"],"parent":"h03-opening-of-ivc"},
{"id":"h03-thebesian-valves","status":"i","info":"Small valve-like folds at the openings of the smallest cardiac veins that drain heart muscle directly into the right atrium.","tags":["valve","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-right-atrioventricular-opening","status":"i","info":"The large oval opening between the right atrium and right ventricle, guarded by the tricuspid valve.","tags":["opening","valve"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-right-atrial-wall","status":"i","info":"The wall of the right atrium, thin and muscular, with a smooth posterior part and a ridged appendage, and the interatrial septum as its medial wall.","tags":["wall","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-right-atrial-appendage","status":"i","info":"The pouch-like extension of the right atrium in front of the superior vena cava opening, whose inner surface is ridged by pectinate muscles.","tags":["chamber","appendage"],"parent":"h03-right-auricle"},
{"id":"h03-intervenous-tubercle","status":"i","info":"A small rounded ridge on the inner wall of the right atrium between the openings of the two venae cavae, prominent in the fetus.","tags":["landmark","right-heart"],"parent":"h03-right-atrial-chamber"},
{"id":"h03-koch-triangle","status":"i","info":"The small triangle in the right atrium bounded by the tricuspid opening, the coronary sinus opening and the tendon of Todaro, where the AV node lies.","tags":["landmark","conduction"],"parent":"h03-right-atrial-chamber"}
]);
})();
