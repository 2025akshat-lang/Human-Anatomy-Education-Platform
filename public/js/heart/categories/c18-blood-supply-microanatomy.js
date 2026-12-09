/* Human Atlas - HEART category 18: Cardiac blood supply microanatomy. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c18: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h18-coronary-arterioles","status":"i","info":"Small arteries in the heart wall with one or two layers of smooth muscle that control flow into the capillary beds.","tags":["microscopic","arteriole"],"parent":"h11-coronary-microcirculation"},
{"id":"h18-terminal-arterioles","status":"i","info":"The last arterioles before the capillaries, with a single muscle layer that can close the vessel completely.","tags":["microscopic","arteriole"],"parent":"h18-coronary-arterioles"},
{"id":"h18-precapillary-vessels","status":"i","info":"The very short vessels between terminal arterioles and capillaries, where flow into a capillary bed is controlled.","tags":["microscopic","capillary"],"parent":"h18-terminal-arterioles"},
{"id":"h18-capillary-networks","status":"i","info":"Dense meshes of capillaries between heart muscle cells that bring blood close to every cardiomyocyte.","tags":["microscopic","capillary"],"parent":"h18-precapillary-vessels"},
{"id":"h18-continuous-capillary-endothelium","status":"i","info":"The flat endothelial cells of heart capillaries, joined by tight junctions and without pores, forming a continuous lining.","tags":["microscopic","endothelium"],"parent":"h18-capillary-networks"},
{"id":"h18-capillary-basement-membrane","status":"i","info":"The thin layer of matrix around a capillary that supports the endothelial cells and the pericytes.","tags":["microscopic","capillary"],"parent":"h18-capillary-networks"},
{"id":"h18-pericytes","status":"i","info":"Flattened cells wrapped around capillaries and small venules that help keep them stable and control flow.","tags":["microscopic","cell"],"parent":"h18-capillary-networks"},
{"id":"h18-postcapillary-venules","status":"i","info":"Small veins just after the capillaries, where blood collects and where exchange and white cell traffic still occur.","tags":["microscopic","venule"],"parent":"h12-cardiac-venous-microcirculation"},
{"id":"h18-small-cardiac-veins","status":"i","info":"Small veins in the heart wall that collect blood from venules and join the larger cardiac veins.","tags":["microscopic","vein"],"parent":"h12-cardiac-venous-microcirculation"},
{"id":"h18-vascular-smooth-muscle-cells","status":"i","info":"Muscle cells in the wall of heart vessels that change their diameter and so control blood flow.","tags":["microscopic","cell"],"parent":"h18-coronary-arterioles"},
{"id":"h18-endothelial-cells","status":"i","info":"The flat cells lining all heart vessels; they control clotting, vessel tone and the passage of substances.","tags":["microscopic","endothelium"]},
{"id":"h18-vascular-elastic-laminae","status":"i","info":"Sheets of elastic tissue in the wall of arteries that let them stretch and recoil with each beat.","tags":["microscopic","vessel-wall"],"parent":"h18-coronary-arterioles"},
{"id":"h18-vascular-adventitial-cells","status":"i","info":"Cells in the outer coat of heart vessels, mainly fibroblasts, that make the supporting connective tissue.","tags":["microscopic","vessel-wall"],"parent":"h18-coronary-arterioles"},
{"id":"h18-myocardial-capillary-density","status":"i","info":"The heart has about one capillary for each muscle cell, one of the highest capillary densities in the body.","tags":["microscopic","capillary"],"parent":"h18-capillary-networks"},
{"id":"h18-microvascular-anastomoses","status":"i","info":"Small connections between neighbouring capillary beds and arterioles that give alternative routes for blood flow.","tags":["microscopic","anastomosis"],"parent":"h18-capillary-networks"}
]);
})();
