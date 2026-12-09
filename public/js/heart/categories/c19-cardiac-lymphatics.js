/* Human Atlas - HEART category 19: Cardiac lymphatic system. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c19: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h19-subendocardial-lymphatics","status":"i","info":"Lymphatic vessels in the layer just under the endocardium, the deepest of the heart's lymphatic networks.","tags":["lymphatic","microscopic"]},
{"id":"h19-myocardial-lymphatics","status":"i","info":"Fine lymphatic vessels running between the bundles of heart muscle, which remove excess fluid from the muscle layer.","tags":["lymphatic","microscopic"]},
{"id":"h19-subepicardial-lymphatics","status":"i","info":"A rich network of lymphatics under the epicardium that drains the outer part of the heart wall.","tags":["lymphatic","epicardial"]},
{"id":"h19-epicardial-lymphatic-vessels","status":"i","info":"Larger lymphatics on the surface of the heart that collect from the subepicardial network.","tags":["lymphatic","epicardial"],"parent":"h19-subepicardial-lymphatics"},
{"id":"h19-cardiac-collecting-lymphatics","status":"i","info":"The larger lymph vessels that gather lymph from the heart and carry it toward the mediastinal nodes.","tags":["lymphatic","collecting"]},
{"id":"h19-lymphatic-capillaries","status":"i","info":"Blind-ended fine vessels in the heart wall that take up excess tissue fluid and return it to the circulation.","tags":["lymphatic","capillary"]},
{"id":"h19-lymphatic-endothelial-cells","status":"i","info":"Thin overlapping endothelial cells of lymphatics, with loose junctions that let fluid enter easily.","tags":["lymphatic","endothelium"],"parent":"h19-lymphatic-capillaries"},
{"id":"h19-lymphatic-drainage-pathways","status":"i","info":"Cardiac lymph drains to the tracheobronchial and brachiocephalic nodes, and from the heart's surface to nodes in the mediastinum.","tags":["lymphatic","pathway"],"parent":"h19-cardiac-collecting-lymphatics"},
{"id":"h19-cardiac-lymphatic-connections","status":"i","info":"The lymphatics of the heart join the larger mediastinal lymph trunks before lymph returns to the venous system.","tags":["lymphatic","pathway"],"parent":"h19-cardiac-collecting-lymphatics"},
{"id":"h19-regional-cardiac-lymphatic-anatomy","status":"i","info":"Lymphatics from the right side of the heart pass to nodes on the right of the mediastinum, and those from the left side to the left.","tags":["lymphatic","relations"]}
]);
})();
