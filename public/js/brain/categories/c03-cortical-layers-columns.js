/* Human Atlas - BRAIN v2.2 category 03: Cortical layers and columns (33 structures).
   Adds description + parent + tags to ids already in brain-catalogue.js via BrainReg.define. status 'i' = info only (no 3D yet).
   Nomenclature and boundaries differ between atlases: educational schematic, validation pending (verify against FIPAT Terminologia Neuroanatomica). */
(function(){
if(!window.BrainReg)return console.warn('c03: BrainReg missing (load brain-core.js first)');
BrainReg.define([
{"id": "b03-molecular-layer-of-neocortex", "status": "i", "info": "Layer I, the outermost cortical layer: very few neurons, mostly dendrites of pyramidal cells and axon terminals (including feedback and thalamic inputs).", "tags": ["cortex", "layer"]},
{"id": "b03-external-granular-layer", "status": "i", "info": "Layer II: small pyramidal and stellate neurons; mainly makes and receives connections with other cortical areas.", "tags": ["cortex", "layer"]},
{"id": "b03-external-pyramidal-layer", "status": "i", "info": "Layer III: medium-sized pyramidal neurons; a major source and target of cortico-cortical and callosal connections.", "tags": ["cortex", "layer"]},
{"id": "b03-internal-granular-layer", "status": "i", "info": "Layer IV: densely packed stellate cells; the main target of thalamic input. Thick in sensory cortex and very thin or absent in motor cortex (agranular).", "tags": ["cortex", "layer"]},
{"id": "b03-internal-pyramidal-layer", "status": "i", "info": "Layer V: large pyramidal neurons that project to subcortical targets such as the striatum, brainstem and spinal cord; largest in the motor cortex.", "tags": ["cortex", "layer"]},
{"id": "b03-multiform-layer", "status": "i", "info": "Layer VI: neurons of varied shapes (fusiform and pyramidal); sends fibres mainly back to the thalamus, and to the claustrum.", "tags": ["cortex", "layer"]},
{"id": "b03-layer-i-of-cortex", "status": "i", "info": "Roman-numeral name for the molecular layer of the neocortex.", "tags": ["cortex", "layer"], "synonymOf": "b03-molecular-layer-of-neocortex"},
{"id": "b03-layer-ii-of-cortex", "status": "i", "info": "Roman-numeral name for the external granular layer.", "tags": ["cortex", "layer"], "synonymOf": "b03-external-granular-layer"},
{"id": "b03-layer-iii-of-cortex", "status": "i", "info": "Roman-numeral name for the external pyramidal layer.", "tags": ["cortex", "layer"], "synonymOf": "b03-external-pyramidal-layer"},
{"id": "b03-layer-iv-of-cortex", "status": "i", "info": "Roman-numeral name for the internal granular layer, the main thalamic input layer.", "tags": ["cortex", "layer"], "synonymOf": "b03-internal-granular-layer"},
{"id": "b03-layer-v-of-cortex", "status": "i", "info": "Roman-numeral name for the internal pyramidal layer, which holds the large output neurons.", "tags": ["cortex", "layer"], "synonymOf": "b03-internal-pyramidal-layer"},
{"id": "b03-layer-vi-of-cortex", "status": "i", "info": "Roman-numeral name for the multiform layer, the deepest layer next to the white matter.", "tags": ["cortex", "layer"], "synonymOf": "b03-multiform-layer"},
{"id": "b03-cortical-minicolumn", "status": "i", "info": "Narrow vertical chain of neurons running across layers II to VI, roughly 30-50 micrometres wide; often treated as a basic cortical unit. Exact size varies by area.", "tags": ["cortex", "column"]},
{"id": "b03-cortical-macrocolumn", "status": "i", "info": "Group of minicolumns about 0.5-1 mm wide that share similar inputs (the hypercolumn of visual cortex is an example). The column concept is debated.", "tags": ["cortex", "column"]},
{"id": "b03-cortical-barrel", "status": "i", "info": "Cluster of layer IV cells in rodent somatosensory cortex that represents one whisker. Described in rodents; humans do not have whisker barrels.", "tags": ["cortex", "column"]},
{"id": "b03-stria-of-gennari", "status": "i", "info": "Thick band of myelinated fibres in layer IV of the primary visual cortex (area 17), visible without a microscope; gives the 'striate cortex' its name.", "tags": ["cortex", "myelin"]},
{"id": "b03-baillarger-outer-band", "status": "i", "info": "Horizontal band of myelinated fibres in layer IV of the cortex, formed by thalamocortical fibres; enlarged in the visual cortex as the stria of Gennari.", "tags": ["cortex", "myelin"]},
{"id": "b03-baillarger-inner-band", "status": "i", "info": "Horizontal band of myelinated fibres in layer V (deep part) of the cortex, formed mainly by cortico-cortical and other horizontal fibres.", "tags": ["cortex", "myelin"]},
{"id": "b03-betz-cell-layer", "status": "i", "info": "Layer V of the primary motor cortex (area 4), which contains giant pyramidal Betz cells among smaller pyramidal neurons.", "tags": ["cortex", "layer", "motor"]},
{"id": "b03-giant-pyramidal-cell-population", "status": "i", "info": "Population of unusually large layer V pyramidal neurons, best known as Betz cells of the precentral gyrus; contribute fibres to the corticospinal and corticobulbar tracts.", "tags": ["cortex", "cells"]},
{"id": "b03-cortical-neuropil", "status": "i", "info": "Dense meshwork of dendrites, axons, glial processes and synapses that fills the space between neuronal cell bodies in the cortex.", "tags": ["cortex", "tissue"]},
{"id": "b03-subplate-remnant", "status": "i", "info": "The subplate is a temporary fetal layer beneath the developing cortex; in adults only scattered remnant neurons remain in the superficial white matter.", "tags": ["cortex", "development"]},
{"id": "b03-marginal-zone-remnant", "status": "i", "info": "The marginal zone is the outermost embryonic cortical layer; it develops into layer I, and its early Cajal-Retzius cells largely disappear after birth.", "tags": ["cortex", "development"]},
{"id": "b03-hippocampal-molecular-layer", "status": "i", "info": "Outer layer of the hippocampus proper (stratum lacunosum-moleculare and radiatum), where perforant path and Schaffer collateral fibres meet the apical dendrites of pyramidal cells.", "tags": ["hippocampus", "layer"]},
{"id": "b03-hippocampal-pyramidal-layer", "status": "i", "info": "Layer (stratum pyramidale) of the hippocampus proper that contains the cell bodies of pyramidal neurons in CA1 to CA3.", "tags": ["hippocampus", "layer"]},
{"id": "b03-hippocampal-polymorphic-layer", "status": "i", "info": "Layer (stratum oriens) beneath the pyramidal layer, next to the alveus; holds basal dendrites of pyramidal cells and interneurons.", "tags": ["hippocampus", "layer"]},
{"id": "b03-dentate-molecular-layer", "status": "i", "info": "Outer layer of the dentate gyrus, containing the dendrites of granule cells; receives perforant path fibres from the entorhinal cortex.", "tags": ["dentate", "layer"]},
{"id": "b03-dentate-granular-layer", "status": "i", "info": "Middle layer of the dentate gyrus: tightly packed granule cell bodies.", "tags": ["dentate", "layer"]},
{"id": "b03-dentate-polymorphic-layer", "status": "i", "info": "Inner layer of the dentate gyrus (the hilus) holding mossy cells and interneurons.", "tags": ["dentate", "layer"]},
{"id": "b03-purkinje-cell-layer", "status": "i", "info": "Single row of large Purkinje cell bodies between the molecular and granular layers; Purkinje cells are the only output neurons of the cerebellar cortex and are inhibitory (GABA).", "tags": ["cerebellum", "layer"]},
{"id": "b03-cerebellar-molecular-layer", "status": "i", "info": "Outer layer of the cerebellar cortex: parallel fibres, Purkinje cell dendrites, and stellate and basket cells.", "tags": ["cerebellum", "layer"]},
{"id": "b03-cerebellar-granular-layer", "status": "i", "info": "Inner layer of the cerebellar cortex: very numerous small granule cells plus Golgi cells, arranged around mossy fibre glomeruli.", "tags": ["cerebellum", "layer"]},
{"id": "b03-cerebellar-white-matter-core", "status": "i", "info": "Central white matter of each cerebellar folium (medullary core) carrying Purkinje cell axons and the afferent and efferent fibres.", "tags": ["cerebellum", "white-matter"]}
]);
})();
