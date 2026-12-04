/* Human Atlas - EYE module: eye-lab.js */
(()=>{const q=new URLSearchParams(location.search);if(q.get('lab')!=='eye')return;addEventListener('load',()=>setTimeout(()=>{window.openDV({userData:{name:'Eye',info:'lab'}},q.get('live')==='1');const id=q.get('node');if(id&&window.AtlasDetail.EYX.N[id]){window.AtlasDetail.EYX.st=['root',id];window.AtlasDetail.EYX.show(id)}},50))})();
