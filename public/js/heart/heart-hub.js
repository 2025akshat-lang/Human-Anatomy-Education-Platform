/* Human Atlas - HEART atlas hub and catalogue screens */
(function(){
const {EYX,part}=window.AtlasDetail,reg=window.HeartReg;
if(!reg){console.error('Heart atlas hub requires HeartReg');return}
EYX.hhub=EYX.hhub||{page:{}};
EYX.hhub.page=EYX.hhub.page||{};
const COLORS={p:0x858b91,i:0x579bd4,m:0x55a978},
 statusName={p:'planned',i:'info',m:'modelled'},categoryList=reg.categories();
EYX.N.hhub=['Heart atlas',c=>{
 const {bx,lb,txt}=c,rows=Math.ceil(categoryList.length/2),labels=[],counts=reg.counts();
 categoryList.forEach((category,index)=>{
  const code=category.code,count=counts.perCategory[code],total=count.p+count.i+count.m,
   x=index%2?.98:-.98,y=((rows-1)/2-Math.floor(index/2))*.64,
   color=count.m?COLORS.m:count.i?COLORS.i:COLORS.p,
   info='Category: '+category.name+'<br>Structures: '+total+'<br>Modelled: '+count.m+' · Info: '+count.i+' · Planned: '+count.p;
  const P=part(category.name,info,0,'E:hc'+code);
  bx(x,y,0,1.9,.48,.06,color,P,.96);
  labels.push([category.name,[x,y+.04,.1]],[count.m+' / '+count.i+' / '+total,[x,y-.16,.1]]);
 });
 lb(labels,'#ffffff');
 txt('Grey = planned · blue = info · green = modelled. Each category count is modelled / info / total.');
 return {t:'Heart atlas',s:categoryList.length+' categories · '+counts.total+' catalogue rows | choose a category',rd:11.5,rm:16,cam:[0,.05],tg:[0,0,0]};
}];
categoryList.forEach(category=>{
 const code=category.code,id='hc'+code;
 EYX.N[id]=[category.name,c=>{
  const {bx,lb,txt}=c,structures=reg.byCategory(code),pageCount=Math.max(1,Math.ceil(structures.length/12));
  let page=EYX.hhub.page[code]||0;
  page=Math.max(0,Math.min(page,pageCount-1));
  EYX.hhub.page[code]=page;
  const pageItems=structures.slice(page*12,(page+1)*12),labels=[];
  pageItems.forEach((structure,index)=>{
   const col=index%2,row=Math.floor(index/2),x=col?1.05:-1.05,y=(2.5-row)*.72,
    status=structure.status,color=COLORS[status]||COLORS.p,
    description=structure.info||'Description pending (validation pending, educational schematic)',
    parent=typeof structure.parent==='string'?reg.get(structure.parent):null,
    synonym=typeof structure.synonymOf==='string'?reg.get(structure.synonymOf):null,
    tags=Array.isArray(structure.tags)?structure.tags.join(', '):'',
    node=typeof structure.node==='string'?(structure.node.indexOf('E:')===0?structure.node:'E:'+structure.node):'',
    info='Category: '+category.name+'<br>'+(structure.paired?'Paired: left + right':'Unpaired')+'<br>Status: '+(statusName[status]||'planned')+'<br>'+description+
     (parent?'<br>Parent: '+parent.name:'')+
     (synonym?'<br>Same as: '+synonym.name:'')+
     (tags?'<br>Tags: '+tags:'');
   const P=part(structure.name,info,0,node||undefined);
   bx(x,y,0,2,.48,.06,color,P,.96);
   labels.push([structure.name,[x,y+.03,.1]]);
  });
  lb(labels,'#ffffff');
  const start=structures.length?page*12+1:0,end=Math.min((page+1)*12,structures.length);
  txt('Page '+(page+1)+' of '+pageCount+' · '+start+'–'+end+' of '+structures.length+' · cards are educational schematics; validation pending.');
  EYX.btn.hhp=()=>{if(page>0){EYX.hhub.page[code]=page-1;EYX.show(id)}};
  EYX.btn.hhn=()=>{if(page<pageCount-1){EYX.hhub.page[code]=page+1;EYX.show(id)}};
  const previous=page===0?' disabled':'',next=page>=pageCount-1?' disabled':'';
  return {t:category.name,s:'Heart atlas · '+structures.length+' structures',rd:8.5,rm:11.5,cam:[0,.05],tg:[0,0,0],ex:'<button id="hhp"'+previous+'>Previous</button><button id="hhn"'+next+'>Next</button>'};
 }];
});
EYX.libAdd('Heart atlas ('+reg.counts().total+' rows)','hhub',0xc0394a,'20 categories: surface, chambers, valves, vessels, conduction, histology, embryology');
})();
