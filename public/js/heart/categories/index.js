/* Human Atlas - HEART category detail + 3D scene loader. Add new files to HEART_CATEGORY_FILES (cNN = info, sNN = 3D scene). */
(function(){
var HEART_CATEGORY_FILES=[
  'c01-external-heart-anatomy.js',
  'c02-pericardium.js',
  'c03-right-atrium.js',
  'c04-left-atrium.js',
  'c05-right-ventricle.js',
  'c06-left-ventricle.js',
  'c07-cardiac-valves.js',
  'c08-septa.js',
  'c09-aorta.js',
  'c10-pulmonary-circulation.js',
  'c11-coronary-arterial-system.js',
  'c12-coronary-venous-system.js',
  'c13-conduction-system.js',
  'c14-cardiac-nerve-supply.js',
  'c15-heart-histology.js',
  'c16-cardiac-cellular-anatomy.js',
  'c17-sarcomere-level-anatomy.js',
  'c18-blood-supply-microanatomy.js',
  'c19-cardiac-lymphatics.js',
  'c20-cardiac-embryology.js'
];
document.write(HEART_CATEGORY_FILES.map(function(file){
 return '<script src="./js/heart/categories/'+file+'"><\/script>';
}).join(''));
})();
