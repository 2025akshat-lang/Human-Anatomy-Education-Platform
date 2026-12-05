/* Human Atlas - BRAIN v2.2 category 22: Olfactory, gustatory and limbic connections (28 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c22: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b22-piriform-cortex", "status": "i", "info": "Primary olfactory cortex on the uncus and limen insulae; three-layered cortex that receives the lateral olfactory tract and projects to the orbitofrontal cortex, amygdala, entorhinal cortex and thalamus.", "tags": ["olfactory", "cortex"]},
{"id": "b22-olfactory-bulb-glomerular-layer", "status": "i", "info": "Outermost layer of the olfactory bulb: round glomeruli where olfactory nerve axons contact the dendrites of mitral and tufted cells and periglomerular cells.", "tags": ["olfactory-bulb", "layer"]},
{"id": "b22-olfactory-bulb-external-plexiform-layer", "status": "i", "info": "Layer beneath the glomeruli containing tufted cells and the dendrites of mitral and granule cells, which interact through dendro-dendritic synapses.", "tags": ["olfactory-bulb", "layer"]},
{"id": "b22-olfactory-bulb-mitral-cell-layer", "status": "i", "info": "Thin layer made of a single row of mitral cell bodies.", "tags": ["olfactory-bulb", "layer"]},
{"id": "b22-olfactory-bulb-internal-plexiform-layer", "status": "i", "info": "Thin layer beneath the mitral cell layer containing axons of mitral and tufted cells and granule cell processes.", "tags": ["olfactory-bulb", "layer"]},
{"id": "b22-olfactory-bulb-granule-cell-layer", "status": "i", "info": "Innermost layer of the olfactory bulb, packed with granule cells. New granule cells are added in adulthood in animals; the extent in humans is debated.", "tags": ["olfactory-bulb", "layer"]},
{"id": "b22-mitral-cells", "status": "i", "info": "Main projection neurons of the olfactory bulb; their axons form the lateral olfactory tract to the piriform cortex and related areas.", "tags": ["olfactory-bulb", "cells"]},
{"id": "b22-tufted-cells", "status": "i", "info": "Smaller projection neurons of the olfactory bulb, found mainly in the external plexiform layer; project to the anterior olfactory nucleus and olfactory cortex.", "tags": ["olfactory-bulb", "cells"]},
{"id": "b22-granule-cells-of-olfactory-bulb", "status": "i", "info": "Inhibitory interneurons without axons that form dendro-dendritic synapses with mitral and tufted cells, shaping the bulb's output.", "tags": ["olfactory-bulb", "cells"]},
{"id": "b22-medial-olfactory-stria", "status": "i", "info": "Fibre bundle from the olfactory tract toward the medial forebrain and septal area; small and poorly defined in humans.", "tags": ["olfactory", "tract"]},
{"id": "b22-lateral-olfactory-stria", "status": "i", "info": "Main olfactory pathway: the lateral olfactory tract carries mitral and tufted cell axons to the piriform cortex, amygdala and entorhinal cortex.", "tags": ["olfactory", "tract"]},
{"id": "b22-anterior-perforated-substance", "status": "i", "info": "Area at the base of the forebrain between the olfactory trigone and the optic tract, pierced by small striate branches of the anterior and middle cerebral arteries.", "tags": ["surface", "landmark"]},
{"id": "b22-orbitofrontal-olfactory-cortex", "status": "i", "info": "Secondary olfactory cortex in the posterior orbitofrontal cortex; involved in conscious smell identification and in combining smell with taste.", "tags": ["olfactory", "cortex"]},
{"id": "b22-gustatory-cortex", "status": "i", "info": "Primary taste cortex in the anterior insula and adjoining frontal operculum; receives taste information from the thalamus (ventral posteromedial nucleus, parvocellular part).", "tags": ["gustatory", "cortex"]},
{"id": "b22-rostral-insula", "status": "i", "info": "Front part of the insula; part of the taste cortex and also involved in interoception.", "tags": ["gustatory", "cortex"]},
{"id": "b22-frontal-operculum-gustatory-region", "status": "i", "info": "Region of the frontal operculum next to the anterior insula that forms part of the primary taste cortex.", "tags": ["gustatory", "cortex"]},
{"id": "b22-mammillotegmental-tract", "status": "i", "info": "Bundle from the mammillary bodies to the tegmental nuclei of the midbrain.", "tags": ["limbic", "tract"]},
{"id": "b22-habenulointerpeduncular-tract", "status": "i", "info": "Alternative name for the fasciculus retroflexus: fibres from the habenula to the interpeduncular nucleus.", "tags": ["limbic", "tract"]},
{"id": "b22-stria-medullaris-thalami", "status": "i", "info": "Fibre bundle along the upper medial edge of the thalamus carrying septal, basal forebrain and hypothalamic fibres to the habenula.", "tags": ["limbic", "tract"]},
{"id": "b22-fornix-precommissural-fibres", "status": "i", "info": "Part of the fornix that passes in front of the anterior commissure to reach the septal nuclei and nearby basal forebrain.", "tags": ["limbic", "tract"]},
{"id": "b22-fornix-postcommissural-fibres", "status": "i", "info": "Part of the fornix that passes behind the anterior commissure to reach the mammillary bodies and anterior thalamus.", "tags": ["limbic", "tract"]},
{"id": "b22-cingulum-hippocampal-segment", "status": "i", "info": "Part of the cingulum bundle that runs in the hippocampal and parahippocampal region toward the temporal lobe. Naming of the segments varies between authors.", "tags": ["limbic", "tract"]},
{"id": "b22-cingulum-parahippocampal-segment", "status": "i", "info": "Part of the cingulum bundle within the parahippocampal gyrus, linking the cingulate region with the medial temporal lobe. Naming of the segments varies between authors.", "tags": ["limbic", "tract"]},
{"id": "b22-septohippocampal-pathway", "status": "i", "info": "Connections between the septal nuclei (medial septum and diagonal band) and the hippocampus, running in the fornix; involved in hippocampal theta rhythm.", "tags": ["limbic", "tract"]},
{"id": "b22-amygdalohypothalamic-pathway", "status": "i", "info": "Fibres from the amygdala to the hypothalamus, travelling in the stria terminalis and the ventral amygdalofugal pathway.", "tags": ["limbic", "tract"]},
{"id": "b22-hippocampal-entorhinal-pathway", "status": "i", "info": "Return pathway from the CA1 field and subiculum to the entorhinal cortex.", "tags": ["limbic", "tract"]},
{"id": "b22-entorhinal-hippocampal-pathway", "status": "i", "info": "Input pathway from the entorhinal cortex to the hippocampal formation, mainly through the perforant pathway.", "tags": ["limbic", "tract"]},
{"id": "b22-papez-circuit-components", "status": "i", "info": "Memory-related loop: hippocampus, fornix, mammillary bodies, mammillothalamic tract, anterior thalamic nuclei, cingulate gyrus, parahippocampal gyrus and back to the hippocampus.", "tags": ["limbic", "circuit"]}
]);
})();
