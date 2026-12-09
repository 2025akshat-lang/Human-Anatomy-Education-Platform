/* Human Atlas - HEART category 08: Interatrial and interventricular septa. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c08: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h08-muscular-septum","status":"i","info":"The thick muscular part of the interventricular septum, making up most of it and carrying conducting fibres on its right side.","tags":["septum","muscle"],"parent":"h08-interventricular-septum"},
{"id":"h08-membranous-septum","status":"i","info":"The small thin fibrous part of the interventricular septum just below the aortic valve, between the right atrium and the left ventricle.","tags":["septum","fibrous"],"parent":"h08-interventricular-septum"},
{"id":"h08-atrioventricular-septal-region","status":"i","info":"The area where the lower interatrial septum meets the upper interventricular septum, containing the AV node and the bundle of His.","tags":["septum","conduction"]},
{"id":"h08-inlet-septum","status":"i","info":"The part of the ventricular septum beneath the tricuspid and mitral valves, between the inlet portions of the two ventricles.","tags":["septum","inlet"],"parent":"h08-muscular-septum"},
{"id":"h08-trabecular-septum","status":"i","info":"The central part of the ventricular septum, crossed on its right side by the septomarginal trabecula and the moderator band.","tags":["septum","trabeculae"],"parent":"h08-muscular-septum"},
{"id":"h08-outlet-septum","status":"i","info":"The upper part of the ventricular septum that separates the aortic and pulmonary outflows, also called the infundibular septum.","tags":["septum","outflow"],"parent":"h08-muscular-septum"},
{"id":"h08-septal-myocardium","status":"i","info":"The heart muscle within the interventricular septum, continuous with that of both ventricles and thicker toward the left side.","tags":["myocardium","septum"],"parent":"h08-muscular-septum"},
{"id":"h08-septal-endocardium","status":"i","info":"The lining on each face of the septum; on the right side it is crossed by the right bundle branch.","tags":["endocardium","septum"],"parent":"h08-interventricular-septum"},
{"id":"h08-septal-surface-landmarks","status":"i","info":"On the right, the septum shows the septomarginal trabecula and the membranous part; on the left it is smoother and bulges into the cavity.","tags":["landmark","septum"],"parent":"h08-interventricular-septum"},
{"id":"h08-septal-thickness","status":"i","info":"The ventricular septum is thickest near its middle and thins toward the apex and the membranous part; it is about as thick as the left ventricular wall.","tags":["septum","structure"],"parent":"h08-muscular-septum"},
{"id":"h08-septal-anatomical-relationships","status":"i","info":"The septum lies between the ventricles at an angle, related above to the aortic root and the membranous part and below to the apex.","tags":["septum","relations"],"parent":"h08-interventricular-septum"}
]);
})();
