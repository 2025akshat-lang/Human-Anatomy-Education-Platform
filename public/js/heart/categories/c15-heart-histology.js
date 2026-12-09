/* Human Atlas - HEART category 15: Heart histology. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c15: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h15-endocardium","status":"i","info":"The smooth inner lining of the heart chambers and valves, made of endothelium over connective tissue and continuous with the lining of blood vessels.","tags":["histology","lining"]},
{"id":"h15-endothelium","status":"i","info":"The single layer of flat cells lining the endocardium and all blood vessels; it keeps the surface smooth and resists clotting.","tags":["histology","microscopic"],"parent":"h15-endocardium"},
{"id":"h15-subendothelial-layer","status":"i","info":"The thin loose connective tissue layer of the endocardium just below the endothelium, containing fine collagen and elastic fibres.","tags":["histology","connective-tissue"],"parent":"h15-endocardium"},
{"id":"h15-subendocardial-connective-tissue","status":"i","info":"The deeper loose layer of the endocardium that contains veins, nerves and the Purkinje network of the ventricles.","tags":["histology","connective-tissue"],"parent":"h15-endocardium"},
{"id":"h15-myocardium","status":"i","info":"The middle and thickest layer of the heart wall, made of bundles of cardiomyocytes joined end to end by intercalated discs.","tags":["histology","myocardium"]},
{"id":"h15-mesothelium","status":"i","info":"The single layer of flat mesothelial cells on the outer surface of the epicardium, which keeps the surface smooth and moist.","tags":["histology","microscopic"],"parent":"h15-epicardium"},
{"id":"h15-subepicardial-connective-tissue","status":"i","info":"The loose layer of the epicardium under the mesothelium, containing fat, coronary vessels and nerves.","tags":["histology","connective-tissue"],"parent":"h15-epicardium"},
{"id":"h15-cardiac-collagen-fibres","status":"i","info":"Collagen in the heart wall that gives strength and prevents overstretching, forming a network around bundles of muscle cells.","tags":["histology","connective-tissue"],"parent":"h15-cardiac-extracellular-matrix"},
{"id":"h15-cardiac-elastic-fibres","status":"i","info":"Elastic fibres in the endocardium and around vessels that let the heart wall recoil during the cardiac cycle.","tags":["histology","connective-tissue"],"parent":"h15-cardiac-extracellular-matrix"},
{"id":"h15-cardiac-capillaries","status":"i","info":"Very fine vessels in the heart wall that lie close to each cardiomyocyte to supply it with oxygen.","tags":["histology","capillary"]},
{"id":"h15-cardiac-fibroblasts","status":"i","info":"Connective tissue cells that make collagen and other matrix in the heart wall and increase in number after injury.","tags":["histology","cell"]},
{"id":"h15-cardiac-adipocytes","status":"i","info":"Fat cells stored mainly in the subepicardial layer, especially along the coronary grooves, and in small amounts between muscle bundles.","tags":["histology","cell"],"parent":"h15-subepicardial-connective-tissue"},
{"id":"h15-cardiac-nerve-fibres","status":"i","info":"Nerve bundles running in the epicardium and myocardium that carry autonomic fibres to muscle and vessels.","tags":["histology","nerve"]},
{"id":"h15-cardiac-extracellular-matrix","status":"i","info":"The material between heart cells, made of collagen, elastin, glycoproteins and proteoglycans, that supports the cells and helps them work together.","tags":["histology","connective-tissue"]}
]);
})();
