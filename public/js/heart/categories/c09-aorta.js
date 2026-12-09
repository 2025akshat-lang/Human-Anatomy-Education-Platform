/* Human Atlas - HEART category 09: Aorta. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c09: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h09-aortic-root","status":"i","info":"The short segment of aorta at its origin, containing the aortic valve, the sinuses of Valsalva and the coronary ostia.","tags":["aorta","root"]},
{"id":"h09-aortic-annulus","status":"i","info":"The fibrous ring at the base of the aortic root where the cusps attach; the surgical annulus is a virtual ring drawn through the cusp bases.","tags":["aorta","annulus"],"parent":"h09-aortic-root"},
{"id":"h09-aortic-sinuses","status":"i","info":"The three bulges of the aortic root behind the cusps, two of which give rise to the coronary arteries.","tags":["aorta","sinus"],"parent":"h09-aortic-root"},
{"id":"h09-sinus-of-valsalva","status":"i","info":"Another name for each of the three sinuses of the aortic root, formed by the outward bulge of the wall behind a cusp.","tags":["aorta","sinus"],"parent":"h09-aortic-sinuses"},
{"id":"h09-ascending-aorta","status":"i","info":"The first part of the aorta, about 5 cm long, running up from the aortic root inside the pericardium to the start of the arch.","tags":["aorta","ascending"],"parent":"h09-aortic-root"},
{"id":"h09-aortic-arch","status":"i","info":"The curved part of the aorta that passes over the left pulmonary artery and gives off the three large arteries to the head, neck and arms.","tags":["aorta","arch"]},
{"id":"h09-descending-thoracic-aorta","status":"i","info":"The part of the aorta running down behind the heart in the posterior mediastinum, giving branches to the chest wall and esophagus.","tags":["aorta","descending"],"parent":"h09-aortic-arch"},
{"id":"h09-aortic-isthmus","status":"i","info":"The slight narrowing of the aorta just beyond the left subclavian artery, at the attachment of the ligamentum arteriosum.","tags":["aorta","landmark"],"parent":"h09-aortic-arch"},
{"id":"h09-right-coronary-ostium","status":"i","info":"The opening of the right coronary artery in the right aortic sinus, near the upper part of the sinus.","tags":["aorta","ostium"],"parent":"h09-aortic-root"},
{"id":"h09-left-coronary-ostium","status":"i","info":"The opening of the left coronary artery in the left aortic sinus, just below the sinotubular junction.","tags":["aorta","ostium"],"parent":"h09-aortic-root"},
{"id":"h09-brachiocephalic-trunk","status":"i","info":"The first and largest branch of the aortic arch, dividing into the right subclavian and right common carotid arteries.","tags":["aorta","branch"],"parent":"h09-aortic-arch"},
{"id":"h09-left-common-carotid-artery","status":"i","info":"The second branch of the aortic arch, ascending in the neck to divide into the internal and external carotid arteries.","tags":["aorta","branch"],"parent":"h09-aortic-arch"},
{"id":"h09-left-subclavian-artery","status":"i","info":"The third branch of the aortic arch, passing to the left arm and giving off the vertebral artery on the way.","tags":["aorta","branch"],"parent":"h09-aortic-arch"},
{"id":"h09-ligamentum-arteriosum","status":"i","info":"The fibrous remnant of the fetal ductus arteriosus, joining the pulmonary trunk to the aortic arch near the isthmus.","tags":["aorta","fetal-remnant"],"parent":"h09-aortic-isthmus"},
{"id":"h09-aortic-wall","status":"i","info":"The wall of the aorta has three coats: an inner intima, a thick elastic media and an outer adventitia, giving it elastic recoil.","tags":["aorta","wall"]},
{"id":"h09-aortic-elastic-lamellae","status":"i","info":"Concentric sheets of elastic tissue in the aortic media that stretch in systole and recoil in diastole to keep blood flowing.","tags":["aorta","microscopic"],"parent":"h09-aortic-media"},
{"id":"h09-aortic-vasa-vasorum","status":"i","info":"Small vessels in the outer part of the aortic wall that supply its own tissue, because the wall is too thick to be fed by diffusion.","tags":["aorta","microscopic"],"parent":"h09-aortic-adventitia"}
]);
})();
