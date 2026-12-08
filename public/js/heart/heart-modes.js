/* Human Atlas - HEART module: mode tags. 4D Inside = structure maps and catalogue cards; 5D Function = beating, flow, conduction, development.
   Hub and category cards are 4D. Add each new 3D scene id here (hs* = structure scene 4D, or F = 5D Function). */
(function(){
if(!window.AtlasModes)return console.warn('heart-modes: AtlasModes missing');
var S='4D',F={m:'5D',g:'Function'};
var tags={hhub:S};
for(var i=1;i<=20;i++)tags['hc'+(i<10?'0':'')+i]=S;
AtlasModes.tag(tags);
})();
