/* Human Atlas - BRAIN v2.2 category 19: Cerebral veins and deep venous drainage (30 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c19: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b19-superior-cerebral-veins", "status": "i", "info": "About 8-12 veins on the upper and medial surfaces of each hemisphere that drain into the superior sagittal sinus.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-inferior-cerebral-veins", "status": "i", "info": "Veins of the lower surface of the hemisphere that drain into nearby sinuses such as the transverse and cavernous sinuses.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-superficial-middle-cerebral-vein", "status": "i", "info": "Runs along the lateral fissure draining the lateral hemisphere surface; usually ends in the sphenoparietal or cavernous sinus and links to the veins of Trolard and Labbe.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-deep-middle-cerebral-vein", "status": "i", "info": "Drains the insula and adjoining opercula; joins the anterior cerebral and striate veins to form the basal vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-sylvian-veins", "status": "i", "info": "Veins running in the lateral (Sylvian) fissure, usually the superficial middle cerebral vein and its tributaries.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-vein-of-trolard", "status": "i", "info": "Superior anastomotic vein joining the superficial middle cerebral vein to the superior sagittal sinus; size varies and may be dominant on one side.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-vein-of-labb", "status": "i", "info": "Inferior anastomotic vein joining the superficial middle cerebral vein to the transverse sinus; size varies between people.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-striate-veins", "status": "i", "info": "Small veins from the basal ganglia and internal capsule region that drain into the basal vein, often via the deep middle cerebral vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-thalamostriate-vein", "status": "i", "info": "Vein running in the groove between the thalamus and caudate nucleus; joins the septal vein at the interventricular foramen to form the internal cerebral vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-superior-thalamostriate-vein", "status": "i", "info": "Descriptive name for the main (superior) thalamostriate vein draining the caudate and adjoining white matter into the internal cerebral vein.", "tags": ["cerebral", "vein", "deep"], "parent": "b19-thalamostriate-vein"},
{"id": "b19-inferior-thalamostriate-vein", "status": "i", "info": "Descriptive name for small inferior veins of the striatal region that drain downward toward the basal vein. Terminology varies between authors.", "tags": ["cerebral", "vein", "deep"], "parent": "b19-thalamostriate-vein"},
{"id": "b19-septal-veins", "status": "i", "info": "Veins draining the septum pellucidum and adjoining frontal white matter; join the thalamostriate vein at the interventricular foramen.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-internal-cerebral-vein", "status": "i", "info": "Paired vein running backward in the roof of the third ventricle; the two unite behind the splenium to form the great cerebral vein (of Galen).", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-anterior-septal-vein", "status": "i", "info": "Vein running along the front of the septum pellucidum to join the internal cerebral vein at the interventricular foramen.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-terminal-vein", "status": "i", "info": "Alternative name for the thalamostriate vein.", "tags": ["cerebral", "vein", "deep"], "synonymOf": "b19-thalamostriate-vein"},
{"id": "b19-choroidal-veins", "status": "i", "info": "Veins of the choroid plexus of the lateral ventricle, draining to the thalamostriate and internal cerebral veins.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-basal-vein", "status": "i", "info": "Vein of Rosenthal: formed by the anterior cerebral, deep middle cerebral and striate veins; curves around the midbrain to drain into the great cerebral vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-anterior-cerebral-veins", "status": "i", "info": "Veins accompanying the anterior cerebral artery that drain the medial frontal lobe and corpus callosum into the basal vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-middle-cerebral-veins", "status": "i", "info": "Group name for the veins of the lateral hemisphere surface and insula, divided into superficial and deep middle cerebral veins.", "tags": ["cerebral", "vein", "superficial"]},
{"id": "b19-posterior-cerebral-veins", "status": "i", "info": "Veins of the occipital and posterior temporal region that drain toward the basal vein and great cerebral vein.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-precentral-cerebellar-vein", "status": "i", "info": "Midline vein in the groove between the cerebellum and the roof of the brainstem; drains into the great cerebral vein.", "tags": ["cerebellar", "vein"]},
{"id": "b19-superior-vermian-vein", "status": "i", "info": "Vein of the upper vermis draining to the great cerebral vein or straight sinus.", "tags": ["cerebellar", "vein"]},
{"id": "b19-inferior-vermian-vein", "status": "i", "info": "Vein of the lower vermis draining mainly to the straight or transverse sinus.", "tags": ["cerebellar", "vein"]},
{"id": "b19-superior-petrosal-vein", "status": "i", "info": "Also called the vein of Dandy; drains parts of the pons and cerebellum into the superior petrosal sinus, near the trigeminal nerve.", "tags": ["cerebellar", "vein"]},
{"id": "b19-transverse-pontine-veins", "status": "i", "info": "Veins crossing the surface of the pons that drain into the petrosal and neighbouring veins.", "tags": ["brainstem", "vein"]},
{"id": "b19-medullary-veins", "status": "i", "info": "Small veins running through white matter toward the ventricles. In brainstem texts the term can instead mean veins of the medulla oblongata, so check the context.", "tags": ["cerebral", "vein"]},
{"id": "b19-radial-medullary-veins", "status": "i", "info": "Deep white-matter veins running at right angles to the ventricle wall and draining into subependymal veins.", "tags": ["cerebral", "vein", "deep"], "parent": "b19-medullary-veins"},
{"id": "b19-subependymal-veins", "status": "i", "info": "Veins lying along the ventricle walls (such as the septal, thalamostriate and caudate veins) that collect blood from the deep white matter.", "tags": ["cerebral", "vein", "deep"]},
{"id": "b19-subcortical-veins", "status": "i", "info": "Small veins of the white matter just under the cortex that link superficial cortical veins with the deeper medullary veins.", "tags": ["cerebral", "vein"]},
{"id": "b19-cortical-bridging-veins", "status": "i", "info": "Superficial cerebral veins that cross the subdural space to enter a dural venous sinus; tears here are a common cause of subdural haematoma.", "tags": ["cerebral", "vein", "superficial"]}
]);
})();
