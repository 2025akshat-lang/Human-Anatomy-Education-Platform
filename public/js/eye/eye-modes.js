/* Human Atlas - EYE module: mode tags. 4D Inside = structure; 5D Function = process / physics / logic; Applied = clinical content (5D). */
(function(){
if(!window.AtlasModes)return console.warn('eye-modes: AtlasModes missing');
var S='4D',F={m:'5D',g:'Function'},A={m:'5D',g:'Applied'};
AtlasModes.tag({
 root:S,lids:S,limbus:S,cornea:S,stroma:S,iris:S,lens:S,retina:S,fovea:S,photo:S,fundus:S,nerve:S,
 orbit:S,muscles:S,lacrimal:S,orbvessels:S,orbnerves:S,retcirc:S,
 near:F,plr:F,aqueous:F,vcycle:F,adapt:F,colour:F,acuity:F,cascade:F,onoff:F,physics:F,embryo:F,biochem:F,
 refract:A,test:A,pharm:A,surgery:A,theory:A,antdis:A,cataract:A,retdis:A,squint:A,squintsurg:A
});
})();
