/* Human Atlas - BRAIN v2.2 category 27: Additional brain surface landmarks and fissures (27 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c27: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b27-longitudinal-cerebral-fissure", "status": "i", "info": "Deep midline cleft separating the two cerebral hemispheres; holds the falx cerebri, and the corpus callosum lies at its floor.", "tags": ["fissure", "midline"]},
{"id": "b27-transverse-cerebral-fissure", "status": "i", "info": "Name for the cleft under the corpus callosum and fornix, above the thalamus and the roof of the third ventricle (fissure of Bichat). Some texts use it for the gap between cerebrum and cerebellum, so check which sense your atlas uses.", "tags": ["fissure"]},
{"id": "b27-posterior-perforated-substance", "status": "i", "info": "Area in the interpeduncular fossa between the cerebral peduncles, pierced by small arteries (from the posterior cerebral and posterior communicating arteries) that supply the thalamus and midbrain.", "tags": ["surface", "landmark"]},
{"id": "b27-callosal-sulcus", "status": "i", "info": "Groove on the medial surface between the corpus callosum and the cingulate gyrus.", "tags": ["sulcus", "medial"]},
{"id": "b27-marginal-ramus-of-cingulate-sulcus", "status": "i", "info": "Upturned back end of the cingulate sulcus that reaches the upper margin of the hemisphere behind the paracentral lobule; separates the paracentral lobule from the precuneus.", "tags": ["sulcus", "medial"]},
{"id": "b27-subparietal-sulcus", "status": "i", "info": "Groove on the medial parietal surface above the posterior cingulate gyrus; separates the precuneus from the cingulate gyrus.", "tags": ["sulcus", "medial"]},
{"id": "b27-calcarine-sulcus-anterior-part", "status": "i", "info": "Front part of the calcarine sulcus on the medial occipital lobe, running forward from its junction with the parieto-occipital fissure; primary visual cortex lines its banks and represents peripheral vision.", "tags": ["sulcus", "occipital"]},
{"id": "b27-calcarine-sulcus-posterior-part", "status": "i", "info": "Back part of the calcarine sulcus, running toward the occipital pole; primary visual cortex here represents central (foveal) vision.", "tags": ["sulcus", "occipital"]},
{"id": "b27-collateral-sulcus-anterior-part", "status": "i", "info": "Front part of the collateral sulcus on the underside of the temporal lobe, between the fusiform and parahippocampal gyri; continues forward as the rhinal sulcus in many brains.", "tags": ["sulcus", "temporal"]},
{"id": "b27-collateral-sulcus-posterior-part", "status": "i", "info": "Back part of the collateral sulcus on the underside of the temporal and occipital lobes, between the fusiform and lingual gyri.", "tags": ["sulcus", "occipital"]},
{"id": "b27-parieto-occipital-fissure", "status": "i", "info": "Deep fissure on the medial surface separating the precuneus (parietal) from the cuneus (occipital); meets the calcarine sulcus and notches the upper margin of the hemisphere.", "tags": ["fissure", "medial"]},
{"id": "b27-lunate-sulcus", "status": "i", "info": "Curved sulcus on the lateral surface of the occipital lobe; clear in apes where it marks the front edge of primary visual cortex, but small, variable or absent in humans.", "tags": ["sulcus", "occipital"]},
{"id": "b27-intraparietal-sulcus-anterior-part", "status": "i", "info": "Front part of the intraparietal sulcus, starting at or near the postcentral sulcus and separating the superior parietal lobule from the supramarginal gyrus.", "tags": ["sulcus", "parietal"]},
{"id": "b27-intraparietal-sulcus-posterior-part", "status": "i", "info": "Back part of the intraparietal sulcus, separating the superior parietal lobule from the angular gyrus and continuing toward the occipital lobe.", "tags": ["sulcus", "parietal"]},
{"id": "b27-superior-temporal-sulcus-anterior-part", "status": "i", "info": "Front part of the superior temporal sulcus, between the superior and middle temporal gyri, running toward the temporal pole.", "tags": ["sulcus", "temporal"]},
{"id": "b27-superior-temporal-sulcus-posterior-part", "status": "i", "info": "Back part of the superior temporal sulcus; curves up into the parietal lobe where it is surrounded by the angular gyrus.", "tags": ["sulcus", "temporal"]},
{"id": "b27-central-sulcus-of-insula", "status": "i", "info": "Groove across the insula that separates the short gyri in front from the long gyri behind.", "tags": ["sulcus", "insula"]},
{"id": "b27-precentral-insular-sulcus", "status": "i", "info": "Groove in the front part of the insula that separates short insular gyri.", "tags": ["sulcus", "insula"]},
{"id": "b27-postcentral-insular-sulcus", "status": "i", "info": "Groove in the back part of the insula that separates the long insular gyri.", "tags": ["sulcus", "insula"]},
{"id": "b27-anterior-limiting-sulcus-of-insula", "status": "i", "info": "Front part of the circular sulcus, between the insula and the frontal operculum.", "tags": ["sulcus", "insula"]},
{"id": "b27-posterior-limiting-sulcus-of-insula", "status": "i", "info": "Back part of the circular sulcus, between the insula and the temporal and parietal opercula.", "tags": ["sulcus", "insula"]},
{"id": "b27-rostral-sulcus", "status": "i", "info": "Short groove on the medial frontal surface in front of the rostrum and genu of the corpus callosum. Position varies between brains.", "tags": ["sulcus", "frontal"]},
{"id": "b27-subcallosal-sulcus", "status": "i", "info": "Shallow groove below the rostrum of the corpus callosum that bounds the subcallosal area.", "tags": ["sulcus", "frontal"]},
{"id": "b27-hippocampal-sulcus", "status": "i", "info": "Groove on the medial temporal surface between the dentate gyrus and the subiculum of the parahippocampal gyrus; also called the hippocampal fissure.", "tags": ["sulcus", "temporal"]},
{"id": "b27-rhinal-sulcus", "status": "i", "info": "Groove at the front of the temporal lobe, the forward continuation of the collateral sulcus; lies beside the entorhinal and perirhinal cortex.", "tags": ["sulcus", "temporal"]},
{"id": "b27-occipital-notch", "status": "i", "info": "Small indentation on the lower-lateral edge of the hemisphere in front of the occipital pole (preoccipital notch); used as an approximate temporal-occipital landmark.", "tags": ["surface", "landmark"]},
{"id": "b27-temporal-notch", "status": "i", "info": "Shallow indentation near the front of the temporal lobe used as a surface landmark. The term is used loosely and defined differently between sources.", "tags": ["surface", "landmark"]}
]);
})();
