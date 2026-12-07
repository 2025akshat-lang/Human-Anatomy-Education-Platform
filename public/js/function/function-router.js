/* Human Atlas - 5D FUNCTION router.
   In 5D, tapping a structure that has a registered function module opens that module instead of the static detail view.
   Needs window.AtlasModes (modes.js) and window.AtlasDetail.open (bridge line in human-atlas-3d.html).
   Load BEFORE the function modules (they call AtlasFunction.register). It wraps openDV on window load, so it sits outside all other routing wrappers. */
(function(){
'use strict';
var REG=[];
function register(spec){if(spec&&spec.node&&spec.match instanceof RegExp)REG.push(spec);}
function find(name){for(var i=0;i<REG.length;i++)if(REG[i].match.test(name))return REG[i];return null;}
window.AtlasFunction={register:register,find:find,list:function(){return REG.slice()},version:1};
function install(){
 var prev=window.openDV;
 if(typeof prev!=='function'){return console.warn('function-router: openDV missing')}
 window.openDV=function(m,lv){
  try{
   if(window.AtlasModes&&AtlasModes.isLive()&&m&&m.userData){
    var f=find(m.userData.name||'');
    if(f&&window.AtlasDetail&&typeof window.AtlasDetail.open==='function'){window.AtlasDetail.open(m,f.node);return}
   }
  }catch(e){console.warn('function-router failed, using default view',e)}
  return prev(m,lv);
 };
}
if(document.readyState==='complete')install();else addEventListener('load',install);
})();
