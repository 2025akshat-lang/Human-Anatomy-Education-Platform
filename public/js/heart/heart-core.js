/* Human Atlas - HEART structure registry */
(function(){
const catalogue=window.HeartCatalogue;
if(!catalogue||!Array.isArray(catalogue.structures)||!catalogue.categories){console.error('HeartReg requires HeartCatalogue');return}
const categoryNames=catalogue.categories,records=[],byId=new Map(),seen=new Set();
catalogue.structures.forEach(row=>{
 const [id,catCode,name,paired,status]=row;
 if(seen.has(id))console.error('Duplicate HeartCatalogue id:',id);
 seen.add(id);
 if(!Object.prototype.hasOwnProperty.call(categoryNames,catCode))console.error('Unknown HeartCatalogue category:',id,catCode);
 const item={id,catCode,category:categoryNames[catCode],name,paired:paired===1,status};
 records.push(item);
 if(!byId.has(id))byId.set(id,item);
});
const categories=()=>Object.keys(categoryNames).sort().map(code=>({code,name:categoryNames[code]}));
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
const definitions=new Map();
const definitionKeys=['info','parent','tags','synonymOf','status','node'];
const normalizeDefinition=detail=>{
 const normalized={};
 definitionKeys.forEach(key=>{
  if(!Object.prototype.hasOwnProperty.call(detail,key))return;
  const value=detail[key];
  if(key==='info'&&typeof value==='string')normalized.info=value;
  else if((key==='parent'||key==='synonymOf'||key==='node')&&typeof value==='string')normalized[key]=value;
  else if(key==='tags'&&Array.isArray(value))normalized.tags=value.slice();
  else if(key==='status'&&['p','i','m'].includes(value))normalized.status=value;
 });
 return normalized;
};
const sameDefinition=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const define=arr=>{
 if(!Array.isArray(arr))return;
 arr.forEach(detail=>{
  if(!detail||typeof detail.id!=='string')return;
  const item=byId.get(detail.id);
  if(!item){console.warn('HeartReg.define ignored unknown id:',detail.id);return}
  const incoming=normalizeDefinition(detail),previous=definitions.get(detail.id);
  const normalized=previous?Object.assign({},previous,incoming):incoming;
  if(previous){
   const promotion=previous.status==='p'&&['i','m'].includes(incoming.status)||previous.status==='i'&&incoming.status==='m';
   const conflicts=definitionKeys.filter(key=>Object.prototype.hasOwnProperty.call(previous,key)&&Object.prototype.hasOwnProperty.call(incoming,key)&&JSON.stringify(previous[key])!==JSON.stringify(incoming[key])&&!(key==='status'&&promotion));
   if(conflicts.length)console.warn('HeartReg.define replacing existing definition:',detail.id,conflicts.join(', '));
   if(sameDefinition(previous,normalized))return;
  }
  if(typeof normalized.parent==='string'&&!byId.has(normalized.parent))console.warn('HeartReg.define unknown parent id:',detail.id,normalized.parent);
  definitions.set(detail.id,normalized);
  definitionKeys.forEach(key=>{
   if(!Object.prototype.hasOwnProperty.call(normalized,key))return;
   item[key]=key==='tags'?normalized.tags.slice():normalized[key];
  });
 });
};
const instances=structure=>{
 const item=typeof structure==='string'?get(structure):structure;
 if(!item)return [];
 return item.paired===true||item.paired===1?['Left '+item.name,'Right '+item.name]:[item.name];
};
window.HeartReg={all,get,byCategory,categories,counts,define,instances};
})();
