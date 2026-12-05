/* Human Atlas - BRAIN v2.2 category 17: Ventricular system and CSF spaces (36 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c17: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b17-frontal-horn-of-lateral-ventricle", "status": "i", "info": "Front part of the lateral ventricle, in front of the interventricular foramen; bounded by the genu of the corpus callosum, the septum pellucidum and the head of the caudate nucleus.", "tags": ["lateral-ventricle", "part"]},
{"id": "b17-body-of-lateral-ventricle", "status": "i", "info": "Part of the lateral ventricle from the interventricular foramen to the splenium; roof is the corpus callosum and floor is the caudate body and thalamus.", "tags": ["lateral-ventricle", "part"]},
{"id": "b17-atrium-of-lateral-ventricle", "status": "i", "info": "Widened junction (trigone) where the body, occipital horn and temporal horn meet; contains the glomus of the choroid plexus, often calcified in adults.", "tags": ["lateral-ventricle", "part"]},
{"id": "b17-occipital-horn-of-lateral-ventricle", "status": "i", "info": "Backward extension of the lateral ventricle into the occipital lobe; its medial wall bulges as the calcar avis. Size varies and it can be small or absent.", "tags": ["lateral-ventricle", "part"]},
{"id": "b17-temporal-horn-of-lateral-ventricle", "status": "i", "info": "Part of the lateral ventricle curving down and forward into the temporal lobe; the hippocampus lies in its floor and the amygdala at its tip.", "tags": ["lateral-ventricle", "part"]},
{"id": "b17-inferior-horn-of-lateral-ventricle", "status": "i", "info": "Formal anatomical name for the temporal horn of the lateral ventricle.", "tags": ["lateral-ventricle", "part"], "synonymOf": "b17-temporal-horn-of-lateral-ventricle"},
{"id": "b17-interventricular-foramen", "status": "i", "info": "Opening on each side that joins a lateral ventricle to the third ventricle, between the fornix and the thalamus; choroid plexus is continuous through it.", "tags": ["ventricle", "opening"]},
{"id": "b17-foramen-of-monro", "status": "i", "info": "Eponym for the interventricular foramen.", "tags": ["ventricle", "opening"], "synonymOf": "b17-interventricular-foramen"},
{"id": "b17-third-ventricle-roof", "status": "i", "info": "Thin roof made of tela choroidea with choroid plexus, lying under the fornix.", "tags": ["third-ventricle", "wall"]},
{"id": "b17-third-ventricle-floor", "status": "i", "info": "Floor formed by hypothalamic structures: optic chiasm, tuber cinereum with infundibulum, mammillary bodies and the upper midbrain tegmentum.", "tags": ["third-ventricle", "wall"]},
{"id": "b17-third-ventricle-lateral-wall", "status": "i", "info": "Side wall formed by the thalamus above and the hypothalamus below, separated by the hypothalamic sulcus.", "tags": ["third-ventricle", "wall"]},
{"id": "b17-interthalamic-adhesion", "status": "i", "info": "Band of grey matter (massa intermedia) bridging the third ventricle between the two thalami; absent in a minority of people.", "tags": ["third-ventricle", "structure"]},
{"id": "b17-suprapineal-recess", "status": "i", "info": "Small extension of the third ventricle above the pineal gland, between the habenular commissure and the tela choroidea.", "tags": ["third-ventricle", "recess"]},
{"id": "b17-infundibular-recess", "status": "i", "info": "Funnel-shaped extension of the third ventricle into the infundibulum, above the pituitary stalk.", "tags": ["third-ventricle", "recess"]},
{"id": "b17-optic-recess", "status": "i", "info": "Small recess of the third ventricle just above the optic chiasm.", "tags": ["third-ventricle", "recess"]},
{"id": "b17-aqueductal-inlet", "status": "i", "info": "Opening of the cerebral aqueduct from the back of the third ventricle, below the posterior commissure.", "tags": ["cerebral-aqueduct"]},
{"id": "b17-aqueductal-outlet", "status": "i", "info": "Lower end of the cerebral aqueduct where it opens into the fourth ventricle.", "tags": ["cerebral-aqueduct"]},
{"id": "b17-fourth-ventricle-roof", "status": "i", "info": "Tent-shaped roof formed by the superior medullary velum, the cerebellum and the inferior medullary velum with its choroid plexus.", "tags": ["fourth-ventricle", "wall"]},
{"id": "b17-fourth-ventricle-floor", "status": "i", "info": "Diamond-shaped floor (rhomboid fossa) formed by the back of the pons and medulla, bearing cranial nerve nuclei and landmarks such as the facial colliculus.", "tags": ["fourth-ventricle", "wall"]},
{"id": "b17-median-aperture-of-fourth-ventricle", "status": "i", "info": "Midline opening in the lower roof of the fourth ventricle that lets CSF pass into the cisterna magna.", "tags": ["ventricle", "opening"]},
{"id": "b17-lateral-aperture-of-fourth-ventricle", "status": "i", "info": "Opening at the tip of each lateral recess of the fourth ventricle that lets CSF into the subarachnoid space beside the pons and medulla.", "tags": ["ventricle", "opening"]},
{"id": "b17-foramen-of-magendie", "status": "i", "info": "Eponym for the median aperture of the fourth ventricle.", "tags": ["ventricle", "opening"], "synonymOf": "b17-median-aperture-of-fourth-ventricle"},
{"id": "b17-foramen-of-luschka", "status": "i", "info": "Eponym for the lateral aperture of the fourth ventricle.", "tags": ["ventricle", "opening"], "synonymOf": "b17-lateral-aperture-of-fourth-ventricle"},
{"id": "b17-central-canal", "status": "i", "info": "Narrow CSF-filled canal continuing from the fourth ventricle through the lower medulla and the length of the spinal cord; often closed or only partly open in adults.", "tags": ["csf", "space"]},
{"id": "b17-choroidal-fissure", "status": "i", "info": "Cleft along the medial wall of the lateral ventricle between the fornix and thalamus, where the tela choroidea and choroid plexus attach.", "tags": ["lateral-ventricle", "cleft"]},
{"id": "b17-tela-choroidea", "status": "i", "info": "Double fold of pia mater that forms the roof of the third ventricle and carries the choroid plexus into the ventricles.", "tags": ["ventricle", "membrane"]},
{"id": "b17-choroid-plexus-of-fourth-ventricle", "status": "i", "info": "Choroid plexus in the roof of the fourth ventricle, with a part that extends out through the lateral recesses.", "tags": ["choroid-plexus"]},
{"id": "b17-choroid-plexus-of-third-ventricle", "status": "i", "info": "Choroid plexus in the roof of the third ventricle, continuous with that of the lateral ventricles through the interventricular foramina.", "tags": ["choroid-plexus"]},
{"id": "b17-choroid-plexus-of-lateral-ventricle", "status": "i", "info": "Fringed tissue in the body, atrium and temporal horn of the lateral ventricle; the largest source of CSF. Absent from the frontal and occipital horns.", "tags": ["choroid-plexus"]},
{"id": "b17-ependymal-lining", "status": "i", "info": "Single layer of ciliated cells lining the ventricles and central canal; the cilia help move CSF.", "tags": ["csf", "tissue"]},
{"id": "b17-subependymal-zone", "status": "i", "info": "Cell layer beneath the ependyma; in the fetus it is the germinal matrix, and in adults it holds neural stem cells in animals, with the amount in humans still debated.", "tags": ["csf", "tissue"]},
{"id": "b17-cisterna-magna", "status": "i", "info": "Largest cistern, below the cerebellum and behind the medulla (cerebellomedullary cistern); receives CSF from the median aperture.", "tags": ["subarachnoid", "cistern"]},
{"id": "b17-lumbar-cistern", "status": "i", "info": "Enlarged subarachnoid space below the end of the spinal cord (about L1-L2) down to S2, containing the cauda equina; the usual site for lumbar puncture.", "tags": ["subarachnoid", "cistern"]},
{"id": "b17-subarachnoid-space", "status": "i", "info": "Space between the arachnoid and pia mater, filled with CSF and crossed by arachnoid trabeculae and blood vessels.", "tags": ["csf", "space"]},
{"id": "b17-cerebrospinal-fluid-pathways", "status": "i", "info": "Flow route: lateral ventricles, interventricular foramina, third ventricle, cerebral aqueduct, fourth ventricle, its apertures, subarachnoid space, then arachnoid villi into the venous sinuses.", "tags": ["csf", "pathway"]},
{"id": "b17-arachnoid-villi", "status": "i", "info": "Small protrusions of arachnoid into the dural venous sinuses (mainly the superior sagittal sinus); larger ones are called arachnoid granulations; CSF drains through them into the blood.", "tags": ["csf", "structure"]}
]);
})();
