/* Human Atlas - BRAIN v2.2 category detail loader */
(function(){
var BRAIN_CATEGORY_FILES=['c01-lobes-gyri-sulci.js','c04-thalamic-nuclei.js','c05-hypothalamus.js','c06-basal-forebrain-ganglia.js','c07-hippocampus-amygdala.js'];
document.write(BRAIN_CATEGORY_FILES.map(function(file){
 return '<script src="./js/brain/categories/'+file+'"><\/script>';
}).join(''));
})();
