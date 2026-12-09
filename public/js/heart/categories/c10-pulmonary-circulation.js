/* Human Atlas - HEART category 10: Pulmonary circulation. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c10: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h10-right-pulmonary-artery","status":"i","info":"The longer branch of the pulmonary trunk, passing behind the ascending aorta and superior vena cava to reach the right lung.","tags":["pulmonary","artery"],"parent":"h10-pulmonary-trunk"},
{"id":"h10-left-pulmonary-artery","status":"i","info":"The shorter branch of the pulmonary trunk, running to the left lung above the left main bronchus and joined to the aorta by the ligamentum arteriosum.","tags":["pulmonary","artery"],"parent":"h10-pulmonary-trunk"},
{"id":"h10-right-superior-pulmonary-artery-branches","status":"i","info":"Branches of the right pulmonary artery going to the upper and middle lobes of the right lung.","tags":["pulmonary","branch"],"parent":"h10-right-pulmonary-artery"},
{"id":"h10-right-inferior-pulmonary-artery-branches","status":"i","info":"Branches of the right pulmonary artery supplying the lower lobe of the right lung, running alongside the bronchi.","tags":["pulmonary","branch"],"parent":"h10-right-pulmonary-artery"},
{"id":"h10-left-superior-pulmonary-artery-branches","status":"i","info":"Branches of the left pulmonary artery to the upper lobe of the left lung, including the branch to the lingula.","tags":["pulmonary","branch"],"parent":"h10-left-pulmonary-artery"},
{"id":"h10-left-inferior-pulmonary-artery-branches","status":"i","info":"Branches of the left pulmonary artery to the lower lobe of the left lung, following the segmental bronchi.","tags":["pulmonary","branch"],"parent":"h10-left-pulmonary-artery"},
{"id":"h10-pulmonary-arterial-tree","status":"i","info":"The branching system of pulmonary arteries that carries oxygen-poor blood from the right ventricle to both lungs, dividing down to the alveoli.","tags":["pulmonary","artery"],"parent":"h10-pulmonary-trunk"},
{"id":"h10-pulmonary-arterioles","status":"i","info":"Small arteries in the lung with thin muscle coats; they narrow when alveolar oxygen falls, diverting blood to better-ventilated areas.","tags":["pulmonary","microscopic"],"parent":"h10-pulmonary-arterial-tree"},
{"id":"h10-pulmonary-capillaries","status":"i","info":"Very fine vessels in the alveolar walls where blood takes up oxygen and gives off carbon dioxide across a thin barrier.","tags":["pulmonary","capillary"],"parent":"h10-pulmonary-arterial-tree"},
{"id":"h10-pulmonary-venules","status":"i","info":"Small veins that collect oxygen-rich blood from the pulmonary capillaries and join to form the pulmonary veins.","tags":["pulmonary","vein"],"parent":"h10-pulmonary-veins"},
{"id":"h10-pulmonary-venous-ostia","status":"i","info":"The four openings of the pulmonary veins in the back wall of the left atrium, two from each lung.","tags":["pulmonary","ostium"],"parent":"h10-pulmonary-veins"},
{"id":"h10-pulmonary-vascular-connections","status":"i","info":"The pulmonary arteries run beside the bronchi, while the pulmonary veins run in the septa between lung segments and drain to the left atrium.","tags":["pulmonary","relations"]},
{"id":"h10-pulmonary-circulation-pathway","status":"i","info":"Right ventricle, pulmonary valve, pulmonary trunk, pulmonary arteries, arterioles, lung capillaries, venules, pulmonary veins and left atrium.","tags":["pulmonary","pathway"]}
]);
})();
