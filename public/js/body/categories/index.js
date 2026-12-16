/* Human Atlas - BODY scene loader: lists every body scene file (outside brain and heart).
   Add new files to BODY_SCENE_FILES; each file registers its own EYX.N scene and BodyReg rows. */
(function(){
var BODY_DESCRIPTION_FILE='../body-descriptions.js';
var BODY_SCENE_FILES=[
  'gen/s01-planes-fascia-joints.js',
  'ske/s01-vertebrae-thorax-limbs-micro.js',
  'mus/s01-head-trunk-fibre.js',
  'hn/s01-skull-oral-neck.js',
  'cns/s01-spinal-cord-plexuses.js',
  'cv/s01-arteries-lymphatics.js',
  'res/s01-upper-airway-chest.js',
  'dig/s01-tube-organs-peritoneum.js',
  'uri/s01-urinary-endocrine-reproductive.js',
  'skin/s01-skin-eye-ear-receptors.js',
  'emb/s01-stages.js',
  'emb/s02-cell-tissues-microscopy.js',
  'surf/s01-surface-sections-imaging-clinical.js',
  'fin/s01-remaining-bones-airway.js',
  'fin/s02-remaining-muscles.js',
  'fin/s03-remaining-tissue-nerves-viscera.js',
  'fin/s04-remaining-repro-skin-cell.js'
];
document.write('<script src="./js/body/body-descriptions.js"><\/script>'+BODY_SCENE_FILES.map(function(file){
 return '<script src="./js/body/'+file+'"><\/script>';
}).join(''));
})();
