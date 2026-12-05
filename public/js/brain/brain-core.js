/* Human Atlas - BRAIN v2.2 structure registry */
(function(){
const catalogue=window.BrainCatalogue;
if(!catalogue||!Array.isArray(catalogue.structures)||!catalogue.categories){console.error('BrainReg requires BrainCatalogue');return}
const categoryNames=catalogue.categories,records=[],byId=new Map(),seen=new Set();
catalogue.structures.forEach(row=>{
 const [id,catCode,name,paired,status]=row;
 if(seen.has(id))console.error('Duplicate BrainCatalogue id:',id);
 seen.add(id);
 if(!Object.prototype.hasOwnProperty.call(categoryNames,catCode))console.error('Unknown BrainCatalogue category:',id,catCode);
 const item={id,catCode,category:categoryNames[catCode],name,paired:paired===1,status};
 records.push(item);
 if(!byId.has(id))byId.set(id,item);
});
const categories=()=>Object.keys(categoryNames).map(code=>({code,name:categoryNames[code]}));
const all=()=>records;
const get=id=>byId.get(id);
const byCategory=code=>records.filter(item=>item.catCode===String(code));
const counts=()=>{
 const perCategory={};
 Object.keys(categoryNames).forEach(code=>{perCategory[code]={p:0,i:0,m:0}});
 let planned=0,info=0,modelled=0;
 records.forEach(item=>{
  if(item.status==='p')planned++;
  else if(item.status==='i')info++;
  else if(item.status==='m')modelled++;
  if(perCategory[item.catCode]&&Object.prototype.hasOwnProperty.call(perCategory[item.catCode],item.status))perCategory[item.catCode][item.status]++;
 });
 return {total:records.length,planned,info,modelled,perCategory};
};
const define=arr=>{
 if(!Array.isArray(arr))return;
 arr.forEach(detail=>{
  if(!detail||typeof detail.id!=='string')return;
  const item=byId.get(detail.id);
  if(!item){console.warn('BrainReg.define ignored unknown id:',detail.id);return}
  if(typeof detail.info==='string')item.info=detail.info;
  if(typeof detail.parent==='string')item.parent=detail.parent;
  if(Array.isArray(detail.tags))item.tags=detail.tags.slice();
  if(detail.status==='i'||detail.status==='m')item.status=detail.status;
  if(typeof detail.node==='string')item.node=detail.node;
 });
};
const instances=structure=>{
 const item=typeof structure==='string'?get(structure):structure;
 if(!item)return [];
 return item.paired===true||item.paired===1?['Left '+item.name,'Right '+item.name]:[item.name];
};
window.BrainReg={all,get,byCategory,categories,counts,define,instances};
})();
