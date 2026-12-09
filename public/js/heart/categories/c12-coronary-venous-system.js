/* Human Atlas - HEART category 12: Coronary venous system. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c12: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h12-coronary-sinus","status":"i","info":"The wide vein in the posterior part of the coronary sulcus that collects most of the heart's venous blood and opens into the right atrium.","tags":["vein","coronary"]},
{"id":"h12-great-cardiac-vein","status":"i","info":"The vein that runs up the front interventricular sulcus beside the anterior interventricular artery and continues into the coronary sinus.","tags":["vein","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-middle-cardiac-vein","status":"i","info":"The vein running up the posterior interventricular sulcus with the posterior interventricular artery to end in the coronary sinus.","tags":["vein","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-small-cardiac-vein","status":"i","info":"A small vein along the acute margin of the right ventricle that drains into the coronary sinus near its opening.","tags":["vein","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-anterior-cardiac-veins","status":"i","info":"Small veins on the front of the right ventricle that open directly into the right atrium instead of the coronary sinus.","tags":["vein","right-heart"]},
{"id":"h12-posterior-vein-of-left-ventricle","status":"i","info":"A vein on the back of the left ventricle that ascends in the coronary sulcus to join the coronary sinus.","tags":["vein","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-oblique-vein-of-left-atrium","status":"i","info":"A small vein on the back of the left atrium that runs down to join the coronary sinus; it is the remnant of the left superior vena cava.","tags":["vein","fetal-remnant"],"parent":"h12-coronary-sinus"},
{"id":"h12-marshall-vein","status":"i","info":"The oblique vein of the left atrium, named after Marshall; it is a vestige of the left common cardinal vein of the embryo.","tags":["vein","fetal-remnant"],"parent":"h12-oblique-vein-of-left-atrium"},
{"id":"h12-thebesian-veins","status":"i","info":"Very small veins that open directly into the heart chambers, mostly the right atrium and ventricle, without passing through the coronary sinus.","tags":["vein","microscopic"]},
{"id":"h12-coronary-sinus-ostium","status":"i","info":"The opening of the coronary sinus into the right atrium, guarded by a thin crescentic valve.","tags":["ostium","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-coronary-venous-tributaries","status":"i","info":"The veins draining into the coronary sinus: the great, middle and small cardiac veins, the posterior vein of the left ventricle and the oblique vein.","tags":["vein","coronary"],"parent":"h12-coronary-sinus"},
{"id":"h12-cardiac-venous-drainage","status":"i","info":"Most venous blood of the heart reaches the right atrium through the coronary sinus, with the rest draining through anterior cardiac veins and the smallest cardiac veins.","tags":["vein","drainage"]},
{"id":"h12-venous-drainage-territories","status":"i","info":"The great cardiac vein drains the front of both ventricles and the left atrium, the middle cardiac vein the back of the septum, and the small cardiac vein the right ventricle.","tags":["vein","territory"]},
{"id":"h12-coronary-venous-anastomoses","status":"i","info":"Connections between neighbouring cardiac veins, and between cardiac veins and the smallest cardiac veins, which give alternative routes for drainage.","tags":["vein","anastomosis"]},
{"id":"h12-cardiac-venous-microcirculation","status":"i","info":"The venules and small veins inside the heart muscle that collect blood from the capillary beds and join the larger cardiac veins.","tags":["vein","microscopic"]}
]);
})();
