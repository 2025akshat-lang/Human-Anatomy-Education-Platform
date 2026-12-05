/* Human Atlas - BRAIN v2.2 category 23: Pineal, habenular and epithalamic structures (9 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c23: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b23-epithalamus", "status": "i", "info": "Dorsal-posterior part of the diencephalon made up of the habenula, the pineal gland and the habenular and posterior commissures.", "tags": ["diencephalon", "region"]},
{"id": "b23-pinealocytes", "status": "i", "info": "Main cells of the pineal gland; make melatonin from serotonin, with release timed by light-dark signals relayed through sympathetic nerves.", "tags": ["pineal", "cells"]},
{"id": "b23-pineal-glial-cells", "status": "i", "info": "Astrocyte-like interstitial cells between the pinealocytes that support the gland.", "tags": ["pineal", "cells"]},
{"id": "b23-pineal-stalk", "status": "i", "info": "Short stalk joining the pineal gland to the roof of the diencephalon; its two layers contain the habenular commissure (above) and the posterior commissure (below).", "tags": ["pineal"]},
{"id": "b23-habenula", "status": "i", "info": "Small paired nucleus complex at the back of the thalamus, in front of the pineal gland; receives the stria medullaris and projects through the fasciculus retroflexus to the midbrain.", "tags": ["epithalamus", "nucleus"], "parent": "b23-epithalamus"},
{"id": "b23-medial-habenular-nucleus", "status": "i", "info": "Medial part of the habenula; projects mainly to the interpeduncular nucleus through the fasciculus retroflexus.", "tags": ["epithalamus", "nucleus"], "parent": "b23-habenula"},
{"id": "b23-lateral-habenular-nucleus", "status": "i", "info": "Lateral part of the habenula; projects to midbrain regions such as the ventral tegmental area and raphe nuclei, and is linked with aversive and reward-related signals.", "tags": ["epithalamus", "nucleus"], "parent": "b23-habenula"},
{"id": "b23-fasciculus-retroflexus", "status": "i", "info": "Bundle (habenulo-interpeduncular tract) running from the habenula past the red nucleus to the interpeduncular nucleus in the midbrain.", "tags": ["epithalamus", "tract"]},
{"id": "b23-subcommissural-organ", "status": "i", "info": "Ependymal gland below the posterior commissure at the entrance of the cerebral aqueduct; secretes glycoproteins into the CSF. It is most developed in the fetus and function in adults is unclear.", "tags": ["epithalamus", "gland"]}
]);
})();
