/* Human Atlas - HEART category 13: Cardiac conduction system (blueprint no. 251-270). REFERENCE EXAMPLE: match this style.
   SA node, AV node, bundle of His are already built (heart-baseline.js); SA nodal artery is an alias. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c13: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id": "h13-av-nodal-transitional-cells", "status": "i", "info": "Cells between the atrial myocardium and the compact AV node; they slow and filter impulses entering the node.", "tags": ["conduction", "microscopic"], "parent": "h13-av-node"},
{"id": "h13-right-bundle-branch", "status": "i", "info": "Continuation of the bundle of His down the right side of the interventricular septum; it reaches the right ventricle partly through the moderator band.", "tags": ["conduction", "bundle-branch"], "parent": "h13-bundle-of-his"},
{"id": "h13-left-bundle-branch", "status": "i", "info": "Arises from the bundle of His, passes through the membranous septum onto the left side of the septum, and fans out into fascicles.", "tags": ["conduction", "bundle-branch"], "parent": "h13-bundle-of-his"},
{"id": "h13-left-anterior-fascicle", "status": "i", "info": "Fascicle of the left bundle branch running toward the anterolateral wall and the anterior papillary muscle of the left ventricle.", "tags": ["conduction", "fascicle"], "parent": "h13-left-bundle-branch"},
{"id": "h13-left-posterior-fascicle", "status": "i", "info": "Fascicle of the left bundle branch running toward the posterior papillary muscle and inferior wall; broader and shorter than the anterior fascicle.", "tags": ["conduction", "fascicle"], "parent": "h13-left-bundle-branch"},
{"id": "h13-purkinje-fibres", "status": "i", "info": "Large, pale-staining conducting cells forming a network under the endocardium that spreads the impulse quickly through the ventricular muscle.", "tags": ["conduction", "ventricle"], "parent": "h13-subendocardial-conducting-network"},
{"id": "h13-subendocardial-conducting-network", "status": "i", "info": "Network of Purkinje fibres in the subendocardial layer of the ventricular walls, linking the bundle branches to the working cardiomyocytes.", "tags": ["conduction", "microscopic"]},
{"id": "h13-internodal-conduction-pathways", "status": "i", "info": "Proposed preferential atrial routes (anterior, middle, posterior) from the SA node to the AV node; whether they are discrete tracts is still debated.", "tags": ["conduction", "atrium"]},
{"id": "h13-bachmann-bundle", "status": "i", "info": "Band of atrial muscle crossing the roof of the atria that carries the impulse from the right atrium to the left atrium.", "tags": ["conduction", "atrium"]},
{"id": "h13-interatrial-conduction", "status": "i", "info": "Spread of the impulse from the right to the left atrium, mainly through Bachmann bundle with other minor routes.", "tags": ["conduction", "function"]},
{"id": "h13-atrioventricular-conduction", "status": "i", "info": "Passage of the impulse from atria to ventricles through the AV node and bundle of His, the normal electrical link across the fibrous skeleton.", "tags": ["conduction", "function"]},
{"id": "h13-ventricular-conduction", "status": "i", "info": "Rapid spread through the bundle branches and Purkinje network so the ventricles contract in a coordinated way from apex toward base.", "tags": ["conduction", "function"]},
{"id": "h13-conduction-system-anatomical-relationships", "status": "i", "info": "The SA node lies at the junction of the SVC and right atrium, the AV node in Koch triangle, and the bundle of His passes through the membranous septum near the aortic valve.", "tags": ["conduction", "relations"]},
{"id": "h13-nodal-cellular-architecture", "status": "i", "info": "Nodal cells are small and pale with few myofibrils, set in a connective tissue network, and have fewer gap junctions than working cardiomyocytes.", "tags": ["conduction", "microscopic"]},
{"id": "h13-conducting-cardiomyocytes", "status": "i", "info": "Specialised muscle cells that carry impulses rather than doing most of the pumping work; Purkinje cells are the largest of them.", "tags": ["conduction", "cell"]},
{"id": "h13-electrical-activation-pathways", "status": "i", "info": "Order of activation: SA node, atria, AV node, bundle of His, bundle branches, Purkinje fibres, then ventricular myocardium.", "tags": ["conduction", "function"]}
]);
})();
