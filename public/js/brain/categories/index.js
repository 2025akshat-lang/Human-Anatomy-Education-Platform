/* Human Atlas - BRAIN v2.2 category detail loader */
(function(){
var BRAIN_CATEGORY_FILES=[
  'c01-lobes-gyri-sulci.js',
  'c02-brodmann-areas.js',
  'c03-cortical-layers-columns.js',
  'c04-thalamic-nuclei.js',
  'c05-hypothalamus.js',
  'c06-basal-forebrain-ganglia.js',
  'c07-hippocampus-amygdala.js',
  'c08-callosum-commissures-association.js',
  'c09-projection-tracts-internal-capsule.js',
  'c10-ascending-sensory-pathways.js',
  'c11-cerebellum-connections.js',
  'c12-midbrain-structures-nuclei.js',
  'c13-pons-structures-nuclei.js',
  'c14-medulla-oblongata.js',
  'c15-cranial-nerve-nuclei-roots.js',
  'c16-meninges-dural-folds-venous-sinuses.js',
  'c17-ventricular-system-csf.js',
  'c18-cerebral-arterial-system.js',
  'c19-cerebral-veins-deep-drainage.js',
  'c20-functional-networks-named-regions.js',
  'c21-reticular-neuromodulatory.js',
  'c22-olfactory-gustatory-limbic.js',
  'c23-pineal-habenular-epithalamic.js',
  'c24-white-matter-deep-landmarks.js',
  'c25-brain-development-congenital.js',
  'c26-cellular-histological-components.js',
  'c27-surface-landmarks-fissures.js',
  's04-thalamus-3d.js'
];
document.write(BRAIN_CATEGORY_FILES.map(function(file){
 return '<script src="./js/brain/categories/'+file+'"><\/script>';
}).join(''));
})();
