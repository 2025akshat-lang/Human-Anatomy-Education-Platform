/* Human Atlas - HEART category 07: Cardiac valves. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c07: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h07-anterior-tricuspid-leaflet","status":"i","info":"The largest tricuspid leaflet, hanging down from the annulus between the inflow and outflow parts of the right ventricle.","tags":["valve","leaflet"],"parent":"h07-tricuspid-valve"},
{"id":"h07-posterior-tricuspid-leaflet","status":"i","info":"The tricuspid leaflet attached to the inferior part of the annulus, often with scalloped edges, and receiving chordae from the posterior papillary muscle.","tags":["valve","leaflet"],"parent":"h07-tricuspid-valve"},
{"id":"h07-septal-tricuspid-leaflet","status":"i","info":"The tricuspid leaflet attached to the septal wall near the membranous septum and the AV node; it is the least mobile of the three.","tags":["valve","leaflet"],"parent":"h07-tricuspid-valve"},
{"id":"h07-tricuspid-annulus","status":"i","info":"The fibrous ring at the junction of the right atrium and right ventricle, to which the three tricuspid leaflets are attached.","tags":["valve","annulus"],"parent":"h07-tricuspid-valve"},
{"id":"h07-anterior-mitral-leaflet","status":"i","info":"The larger, sail-like mitral leaflet attached to the aortic root; it separates the inflow of the left ventricle from its outflow.","tags":["valve","leaflet"],"parent":"h07-mitral-valve"},
{"id":"h07-posterior-mitral-leaflet","status":"i","info":"The narrower mitral leaflet attached to the posterior annulus, usually divided into three scallops and less mobile than the anterior one.","tags":["valve","leaflet"],"parent":"h07-mitral-valve"},
{"id":"h07-mitral-annulus","status":"i","info":"The fibrous ring around the left atrioventricular opening that gives attachment to the mitral leaflets and is part of the fibrous skeleton.","tags":["valve","annulus"],"parent":"h07-mitral-valve"},
{"id":"h07-right-coronary-cusp","status":"i","info":"The aortic valve cusp that lies anteriorly and holds the origin of the right coronary artery in its sinus.","tags":["valve","cusp"],"parent":"h07-aortic-valve"},
{"id":"h07-left-coronary-cusp","status":"i","info":"The aortic cusp on the left from whose sinus the left coronary artery arises, lying close to the pulmonary trunk.","tags":["valve","cusp"],"parent":"h07-aortic-valve"},
{"id":"h07-non-coronary-cusp","status":"i","info":"The aortic cusp lying posteriorly and to the right, with no coronary artery arising from it, next to the interatrial septum.","tags":["valve","cusp"],"parent":"h07-aortic-valve"},
{"id":"h07-aortic-valve-commissures","status":"i","info":"The three lines where neighbouring aortic cusps meet the wall of the aortic root, along which the cusps are attached.","tags":["valve","commissure"],"parent":"h07-aortic-valve"},
{"id":"h07-aortic-valve-annulus","status":"i","info":"The ring of fibrous tissue at the base of the aortic root to which the aortic cusps are attached in a crown-like line.","tags":["valve","annulus"],"parent":"h07-aortic-valve"},
{"id":"h07-anterior-pulmonary-cusp","status":"i","info":"The pulmonary valve cusp lying most anteriorly, nearest the sternum; the pulmonary valve has three similar semilunar cusps.","tags":["valve","cusp"],"parent":"h07-pulmonary-valve"},
{"id":"h07-right-pulmonary-cusp","status":"i","info":"The pulmonary cusp placed to the right and slightly behind the anterior cusp, related to the aortic root.","tags":["valve","cusp"],"parent":"h07-pulmonary-valve"},
{"id":"h07-left-pulmonary-cusp","status":"i","info":"The pulmonary cusp on the left side of the pulmonary valve, lying close to the left auricle and the left coronary artery.","tags":["valve","cusp"],"parent":"h07-pulmonary-valve"},
{"id":"h07-pulmonary-valve-annulus","status":"i","info":"The fibrous ring at the junction of the right ventricular outflow tract and the pulmonary trunk, to which the three pulmonary cusps attach.","tags":["valve","annulus"],"parent":"h07-pulmonary-valve"},
{"id":"h07-valve-coaptation","status":"i","info":"The meeting of the leaflet edges or cusp margins when a valve closes, forming a seal that prevents backflow.","tags":["valve","function"]},
{"id":"h07-valve-opening-geometry","status":"i","info":"The shape the valve takes when open: the mitral opening is roughly oval, the aortic and pulmonary openings roughly triangular, and the tricuspid opening large.","tags":["valve","geometry"]},
{"id":"h07-valve-closing-geometry","status":"i","info":"The shape a valve takes when closed, with leaflets folding against each other and semilunar cusps meeting in the middle of the vessel.","tags":["valve","geometry"]}
]);
})();
