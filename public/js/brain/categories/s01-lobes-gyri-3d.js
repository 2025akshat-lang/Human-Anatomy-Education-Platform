/* Human Atlas - BRAIN v2.2 SCENE: Cerebral lobes and gyri (lateral view) (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bslobes + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s01-lobes-gyri-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz]; tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b01-frontal-pole","Frontal pole","frontal lobe",0x4a86e8,"e",[0,0.45,-1.0,1.25,0.8,0.95],0.28,0,0],
["b01-superior-parietal-lobule","Superior parietal lobule","parietal lobe",0x56c26a,"e",[0,0.9,0.65,1.25,0.7,0.75],0.28,0,0],
["b01-occipital-pole","Occipital pole","occipital lobe",0xe86f9a,"e",[0,0.3,1.8,1.2,0.6,0.45],0.3,1,[0,0.83,1.8]],
["b01-temporal-pole","Temporal pole","temporal lobe",0xf2a03c,"e",[0,-0.55,-0.05,1.2,0.35,1.3],0.28,1,[0,-0.22,-0.05]],
["b01-anterior-insular-cortex","Anterior insular cortex","insula",0xe8d84a,"e",[1.0,-0.1,-0.45,0.12,0.28,0.6],0.7,1,[1.0,0.17,-0.45]],
["b01-superior-frontal-gyrus","Superior frontal gyrus","frontal lobe",0x3a6fd0,"t",[[[1.35,0.95,-1.7],[1.35,1.3,-1.0],[1.35,1.4,-0.4]]],0.95,1,[1.35,1.42,-1.0],0.07],
["b01-middle-frontal-gyrus","Middle frontal gyrus","frontal lobe",0x4a86e8,"t",[[[1.35,0.55,-1.8],[1.35,0.9,-1.1],[1.35,1.1,-0.5]]],0.95,1,[1.35,1.02,-1.1],0.07],
["b01-inferior-frontal-gyrus","Inferior frontal gyrus","frontal lobe",0x7adbe8,"t",[[[1.35,0.05,-1.6],[1.35,0.3,-1.1],[1.35,0.45,-0.65]]],0.95,1,[1.35,0.42,-1.1],0.07],
["b01-precentral-gyrus","Precentral gyrus","frontal lobe",0xe84a4a,"t",[[[1.35,1.3,-0.3],[1.35,0.7,-0.45],[1.35,0.15,-0.6]]],0.95,1,[1.35,0.82,-0.45],0.08],
["b01-postcentral-gyrus","Postcentral gyrus","parietal lobe",0xf2d24a,"t",[[[1.35,1.3,0.05],[1.35,0.7,-0.05],[1.35,0.15,-0.2]]],0.95,1,[1.35,0.82,-0.05],0.08],
["b01-supramarginal-gyrus","Supramarginal gyrus","parietal lobe",0x56c26a,"t",[[[1.35,0.55,0.3],[1.35,0.95,0.35],[1.35,0.95,0.6]]],0.95,1,[1.35,1.07,0.35],0.08],
["b01-angular-gyrus","Angular gyrus","parietal lobe",0x3cd6a0,"t",[[[1.35,0.6,0.9],[1.35,0.95,1.0],[1.35,0.9,1.2]]],0.95,1,[1.35,1.07,1.0],0.08],
["b01-superior-temporal-gyrus","Superior temporal gyrus","temporal lobe",0xf26a5a,"t",[[[1.35,-0.15,-1.4],[1.35,0,-0.5],[1.35,0.2,0.4],[1.35,0.4,1.0]]],0.95,1,[1.35,0.32,0.4],0.07],
["b01-middle-temporal-gyrus","Middle temporal gyrus","temporal lobe",0xf2a03c,"t",[[[1.35,-0.45,-1.35],[1.35,-0.3,-0.4],[1.35,-0.1,0.5],[1.35,0.15,1.2]]],0.95,1,[1.35,0.02,0.5],0.07],
["b01-inferior-temporal-gyrus","Inferior temporal gyrus","temporal lobe",0xe8d84a,"t",[[[1.35,-0.75,-1.2],[1.35,-0.65,-0.3],[1.35,-0.5,0.6],[1.35,-0.3,1.3]]],0.95,1,[1.35,-0.38,0.6],0.065],
["b01-transverse-temporal-gyri","Transverse temporal gyri","temporal lobe",0xc058d6,"t",[[[1.35,0.0,-0.4],[1.35,0.05,-0.1]]],0.95,1,[1.35,0.17,-0.1],0.06],
["b01-lateral-occipital-cortex","Lateral occipital cortex","occipital lobe",0xe86f9a,"t",[[[1.35,0.8,1.5],[1.35,0.4,1.8],[1.35,-0.1,1.6]]],0.95,1,[1.35,0.52,1.8],0.08],
["b01-sylvian-point-region","Sylvian point region","landmark",0xffffff,"t",[[[1.35,-0.05,-1.3],[1.35,0.1,-0.5],[1.35,0.35,0.3],[1.35,0.5,0.9]]],0.9,0,0,0.025],
["b01-postcentral-sulcus","Postcentral sulcus","landmark",0xdddddd,"t",[[[1.35,1.3,0.25],[1.35,0.7,0.15],[1.35,0.2,0.0]]],0.9,0,0,0.02],
["b01-precentral-sulcus","Precentral sulcus","landmark",0xdddddd,"t",[[[1.35,1.1,-0.7],[1.35,0.5,-0.8]]],0.9,0,0,0.02],
["b01-intraparietal-sulcus","Intraparietal sulcus","landmark",0xdddddd,"t",[[[1.35,0.8,0.4],[1.35,1.0,0.8],[1.35,0.8,1.3]]],0.9,0,0,0.02]
];
EYX.N.bslobes=['Cerebral lobes and gyri (lateral view)',c=>{
 const {sp,tb,dc,lb}=c;
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.3,0,{op:.06,s:[1.3,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e'){const g=d[5];sp(g[0],g[1],g[2],g[3],g[4],g[5],d[3],P,d[6])}else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  if(d[8])L.push([d[1],d[8]])});
 lb(L);
 EYX.blsh=true;
 EYX.btn.blshb=b=>{EYX.blsh=!EYX.blsh;shell.material.opacity=EYX.blsh?.06:.01;b.textContent=EYX.blsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.blsh)};
 return {t:'Cerebral lobes and gyri (lateral view)',s:'Left of screen = front | blue = frontal, green/yellow = parietal, orange = temporal, pink = occipital, red = motor strip',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[1, 0.35, 0],ex:'<button id="blshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Cerebral lobes and gyri (lateral view) (schematic)','bslobes',0x4a86e8,'Lobes, major gyri, central strip, insula and the Sylvian region');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b01-angular-gyrus", "b01-anterior-insular-cortex", "b01-frontal-pole", "b01-inferior-frontal-gyrus", "b01-inferior-temporal-gyrus", "b01-intraparietal-sulcus", "b01-lateral-occipital-cortex", "b01-middle-frontal-gyrus", "b01-middle-temporal-gyrus", "b01-occipital-pole", "b01-postcentral-gyrus", "b01-postcentral-sulcus", "b01-precentral-gyrus", "b01-precentral-sulcus", "b01-superior-frontal-gyrus", "b01-superior-parietal-lobule", "b01-superior-temporal-gyrus", "b01-supramarginal-gyrus", "b01-sylvian-point-region", "b01-temporal-pole", "b01-transverse-temporal-gyri"].map(id=>({id:id,status:'m',node:'bslobes'})))}}catch(e){console.warn('s01-lobes-gyri-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s01-lobes-gyri-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bslobes;if(!N||typeof N[1]!=='function')return console.warn('s01-lobes-gyri-3d.js: bslobes scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b01-pars-opercularis","Pars opercularis","frontal lobe",0x7adbe8,"t",[[[1.4,0.2,-1.05],[1.4,0.32,-0.9],[1.4,0.42,-0.72]]],0.95,1,[1.4,0.5,-0.9],0.06],
["b01-pars-triangularis","Pars triangularis","frontal lobe",0x6ac8e0,"t",[[[1.4,0.12,-1.28],[1.4,0.24,-1.15],[1.4,0.34,-1.0]]],0.95,1,[1.4,0.42,-1.18],0.06],
["b01-pars-orbitalis","Pars orbitalis","frontal lobe",0x5ab8d8,"t",[[[1.4,-0.05,-1.45],[1.4,0.06,-1.38],[1.4,0.16,-1.28]]],0.95,0,0,0.055],
["b01-frontal-operculum","Frontal operculum","frontal lobe",0x8ae8f0,"t",[[[1.42,0.3,-0.85],[1.42,0.4,-0.7],[1.42,0.48,-0.55]]],0.95,0,0,0.05],
["b01-paracentral-lobule","Paracentral lobule","medial surface",0x56c26a,"e",[0.5,1.42,-0.2,0.34,0.18,0.4],0.9,1,[0.5,1.62,-0.2]],
["b01-medial-frontal-gyrus","Medial frontal gyrus","medial surface",0x4a86e8,"t",[[[0.45,1.2,-1.2],[0.45,1.35,-0.7],[0.45,1.32,-0.25]]],0.95,1,[0.45,1.45,-0.7],0.06],
["b01-anterior-cingulate-gyrus","Anterior cingulate gyrus","medial surface",0x3cc4d6,"t",[[[0.35,0.8,-1.05],[0.35,0.9,-0.5],[0.35,0.86,0.0]]],0.95,1,[0.35,1.0,-0.5],0.06],
["b01-posterior-cingulate-gyrus","Posterior cingulate gyrus","medial surface",0x56c26a,"t",[[[0.35,0.9,0.1],[0.35,0.95,0.6],[0.35,0.8,1.0]]],0.95,1,[0.35,1.05,0.6],0.06],
["b01-cingulate-isthmus","Cingulate isthmus","medial surface",0x6fe0a0,"t",[[[0.35,0.78,1.05],[0.38,0.68,1.25],[0.42,0.58,1.4]]],0.95,0,0,0.045],
["b01-subcallosal-area","Subcallosal area","medial surface",0x8ad6a0,"e",[0.3,0.18,-1.35,0.12,0.12,0.12],0.95,0,0],
["b01-paraterminal-gyrus","Paraterminal gyrus","medial surface",0xa8e8b8,"e",[0.28,0.34,-1.3,0.1,0.14,0.1],0.95,0,0],
["b01-orbitofrontal-cortex","Orbitofrontal cortex","frontal lobe",0x3a6fd0,"e",[0.9,-0.2,-1.45,0.35,0.12,0.32],0.55,1,[0.9,-0.42,-1.45]],
["b01-gyrus-rectus","Gyrus rectus","frontal lobe",0x4a86e8,"t",[[[0.35,-0.25,-1.65],[0.35,-0.22,-1.4],[0.35,-0.2,-1.15]]],0.95,1,[0.35,-0.42,-1.4],0.06],
["b01-medial-orbital-gyrus","Medial orbital gyrus","frontal lobe",0x5a96e8,"t",[[[0.6,-0.24,-1.6],[0.6,-0.21,-1.35],[0.6,-0.18,-1.1]]],0.95,0,0,0.055],
["b01-lateral-orbital-gyrus","Lateral orbital gyrus","frontal lobe",0x6aa6f0,"t",[[[0.95,-0.22,-1.55],[0.95,-0.18,-1.3],[0.95,-0.14,-1.05]]],0.95,0,0,0.055],
["b01-posterior-orbital-gyrus","Posterior orbital gyrus","frontal lobe",0x7ab6f8,"t",[[[1.2,-0.18,-1.3],[1.25,-0.12,-1.15],[1.3,-0.05,-1.0]]],0.95,0,0,0.055],
["b01-olfactory-sulcus","Olfactory sulcus","sulcus",0xdddddd,"t",[[[0.47,-0.28,-1.6],[0.47,-0.26,-1.35],[0.47,-0.24,-1.1]]],0.9,0,0,0.022],
["b01-orbital-sulci","Orbital sulci","sulcus",0xcccccc,"t",[[[0.75,-0.28,-1.55],[0.75,-0.24,-1.3],[0.75,-0.2,-1.1]],[[1.05,-0.26,-1.4],[1.05,-0.22,-1.2],[1.05,-0.18,-1.05]]],0.9,0,0,0.02],
["b01-superior-frontal-sulcus","Superior frontal sulcus","sulcus",0xdddddd,"t",[[[1.4,1.15,-1.55],[1.4,1.22,-1.0],[1.4,1.18,-0.5]]],0.9,0,0,0.022],
["b01-inferior-frontal-sulcus","Inferior frontal sulcus","sulcus",0xdddddd,"t",[[[1.4,0.55,-1.5],[1.4,0.62,-1.2],[1.4,0.6,-0.95]]],0.9,0,0,0.022],
["b01-parietal-operculum","Parietal operculum","parietal lobe",0x56c26a,"t",[[[1.42,0.62,-0.35],[1.42,0.7,-0.2],[1.42,0.75,-0.05]]],0.95,0,0,0.05],
["b01-inferior-parietal-lobule","Inferior parietal lobule","parietal lobe",0x3cd6a0,"t",[[[1.4,0.82,0.3],[1.4,0.9,0.7],[1.4,0.82,1.05]]],0.95,1,[1.4,1.02,0.7],0.07],
["b01-precuneus","Precuneus","medial surface",0x56c26a,"e",[0.5,0.98,0.9,0.34,0.3,0.4],0.85,1,[0.5,1.28,0.9]],
["b01-cuneus","Cuneus","medial surface",0xe86f9a,"e",[0.5,0.72,1.6,0.28,0.22,0.32],0.85,1,[0.5,0.98,1.6]],
["b01-lingual-gyrus","Lingual gyrus","occipital lobe",0xe87aa8,"t",[[[1.3,0.1,1.8],[1.32,0.22,1.6],[1.34,0.3,1.4]]],0.95,0,0,0.05],
["b01-fusiform-gyrus","Fusiform gyrus","temporal lobe",0xd9a03a,"t",[[[1.35,-0.5,1.3],[1.35,-0.38,1.0],[1.35,-0.32,0.7]]],0.95,1,[1.35,-0.62,1.0],0.06],
["b01-collateral-sulcus","Collateral sulcus","sulcus",0xdddddd,"t",[[[1.3,-0.42,1.5],[1.3,-0.36,1.1],[1.3,-0.34,0.85]]],0.9,0,0,0.02],
["b01-occipitotemporal-sulcus","Occipitotemporal sulcus","sulcus",0xcccccc,"t",[[[1.35,-0.62,1.4],[1.35,-0.52,1.0],[1.35,-0.45,0.75]]],0.9,0,0,0.02],
["b01-superior-occipital-gyrus","Superior occipital gyrus","occipital lobe",0xf08ab0,"t",[[[1.35,0.78,1.65],[1.35,0.68,1.8],[1.35,0.58,1.92]]],0.95,0,0,0.05],
["b01-middle-occipital-gyrus","Middle occipital gyrus","occipital lobe",0xe87aa8,"t",[[[1.35,0.42,1.85],[1.35,0.34,1.92],[1.35,0.26,1.96]]],0.95,0,0,0.05],
["b01-inferior-occipital-gyrus","Inferior occipital gyrus","occipital lobe",0xe06a98,"t",[[[1.35,0.06,1.86],[1.35,0.0,1.9],[1.35,-0.05,1.92]]],0.95,0,0,0.05],
["b01-transverse-occipital-sulcus","Transverse occipital sulcus","sulcus",0xdddddd,"t",[[[1.35,0.66,1.6],[1.35,0.56,1.72],[1.35,0.48,1.8]]],0.9,0,0,0.02],
["b01-superior-temporal-sulcus","Superior temporal sulcus","sulcus",0xdddddd,"t",[[[1.35,0.05,-1.2],[1.35,0.25,-0.5],[1.35,0.45,0.3]]],0.9,0,0,0.022],
["b01-middle-temporal-sulcus","Middle temporal sulcus","sulcus",0xcccccc,"t",[[[1.35,-0.35,-1.2],[1.35,-0.15,-0.3],[1.35,0.1,0.6]]],0.9,0,0,0.02],
["b01-inferior-temporal-sulcus","Inferior temporal sulcus","sulcus",0xbbbbbb,"t",[[[1.35,-0.62,-1.0],[1.35,-0.45,-0.2],[1.35,-0.3,0.6]]],0.9,0,0,0.02],
["b01-planum-temporale","Planum temporale","temporal lobe",0xe8d84a,"e",[1.4,0.12,-0.1,0.05,0.06,0.22],0.95,1,[1.4,0.3,-0.1]],
["b01-planum-polare","Planum polare","temporal lobe",0xf2c85a,"e",[1.4,-0.1,-1.22,0.05,0.06,0.16],0.95,0,0],
["b01-temporal-operculum","Temporal operculum","temporal lobe",0xf26a5a,"t",[[[1.42,-0.05,-0.9],[1.42,0.02,-0.72],[1.42,0.08,-0.55]]],0.95,0,0,0.05],
["b01-uncus","Uncus","limbic lobe",0xd878e8,"e",[1.15,-0.62,0.15,0.16,0.14,0.18],0.95,1,[1.15,-0.82,0.15]],
["b01-perirhinal-cortex","Perirhinal cortex","limbic lobe",0x8a5fc0,"e",[1.28,-0.55,0.95,0.12,0.09,0.2],0.9,0,0],
["b01-ectorhinal-cortex","Ectorhinal cortex","limbic lobe",0x7a4fb0,"e",[1.3,-0.52,1.25,0.11,0.09,0.16],0.9,0,0],
["b01-insular-short-gyri","Insular short gyri","insula",0xe8d84a,"t",[[[1.02,0.05,-0.5],[1.02,0.0,-0.38],[1.02,-0.02,-0.28]]],0.95,0,0,0.045],
["b01-insular-long-gyrus","Insular long gyrus","insula",0xf2c85a,"t",[[[1.02,-0.14,-0.2],[1.02,-0.08,-0.05],[1.02,0.0,0.06]]],0.95,0,0,0.045],
["b01-central-insular-sulcus","Central insular sulcus","insula",0xdddddd,"t",[[[1.03,0.06,-0.42],[1.03,0.02,-0.3],[1.03,-0.02,-0.22]]],0.9,0,0,0.02],
["b01-circular-sulcus-of-insula","Circular sulcus of insula","insula",0xcccccc,"t",[[[1.0,0.28,-0.62],[1.0,-0.28,-0.5],[1.0,-0.3,0.0],[1.0,0.28,0.05],[1.0,0.28,-0.62]]],0.9,0,0,0.022],
["b01-frontal-aslant-tract-region","Frontal aslant tract region","white matter",0x6a7be8,"t",[[[1.15,0.45,-1.25],[1.15,0.6,-1.05],[1.15,0.72,-0.85]]],0.85,0,0,0.04],
["b01-temporopolar-cortex","Temporopolar cortex","temporal lobe",0xf2a03c,"e",[1.35,-0.5,-1.2,0.1,0.16,0.14],0.95,0,0],
["b01-posterior-insular-cortex","Posterior insular cortex","insula",0xe8b84a,"e",[1.03,-0.12,0.0,0.045,0.13,0.2],0.95,1,[1.03,0.05,0.0]]
];
const DEEP_B01 = new Set(["b01-anterior-insular-cortex", "b01-transverse-temporal-gyri"]);
const B01_GLB_URL = "./organs/models/brain-b01-lateral.glb";
/* Fit of the GLB into the scene: length along the scene z axis, centre, and orientation (see tune notes in docs/BRAIN_GLB.md). */
const B01_FIT = { length: 3.0, cx: 0, cy: 0.3, cz: 0, rotY: Math.PI, mirrorX: true };
const base=N[1];
const _origN1 = function(c){
  const o = base(c);
  try {
    const T = window.THREE, GL = window.GLBLite;
    if (!GL || !T || !c || !c.EG) return o;               /* no reader available: keep the schematic */
    o.tg = [B01_FIT.cx, B01_FIT.cy, B01_FIT.cz];            /* orbit around the brain's own centre, so it turns in place */
    const schem = c.EG.children.slice();
    const byName = {};
    schem.forEach((m) => { const P = m.userData && m.userData.p; if (P && P.n) byName[P.n.toLowerCase()] = P; });
    GL.load(B01_GLB_URL).then((g) => {
      g.root.updateMatrixWorld(true);
      const bb = new T.Box3().setFromObject(g.root), size = bb.getSize(new T.Vector3()), mid = bb.getCenter(new T.Vector3());
      const k = B01_FIT.length / Math.max(size.z, 1e-6);
      const fit = new T.Matrix4().makeTranslation(B01_FIT.cx, B01_FIT.cy, B01_FIT.cz)
        .multiply(new T.Matrix4().makeRotationY(B01_FIT.rotY))
        .multiply(new T.Matrix4().makeScale(B01_FIT.mirrorX ? -k : k, k, k))
        .multiply(new T.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z));
      const deep = [], cent = {};
      g.meshes.forEach((e) => {
        const geo = e.mesh.geometry.clone();
        geo.applyMatrix4(e.mesh.matrixWorld);
        geo.applyMatrix4(fit);
        if (B01_FIT.mirrorX && geo.index) {               /* a mirror flips the faces: restore the winding */
          const ix = geo.index.array;
          for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
        }
        geo.computeVertexNormals();
        const key = e.name.replace(/^b01-/, "").replace(/-/g, " ");
        { const pa = geo.attributes.position, n = pa.count, v = new T.Vector3();
          for (let i = 0; i < n; i++) v.add(new T.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i)));
          cent[key] = v.multiplyScalar(1 / Math.max(n, 1)); }
        const P = byName[key] || byName[key.replace(/ cortex$/, "")];
        const m = P ? c.ad(geo, 0xffffff, 0, 0, 0, { op: 0.97 }, P) : c.dc(geo, 0xffffff, 0, 0, 0, { op: 0.97 });
        m.material.vertexColors = true;
        m.material.roughness = 0.7;
        m.material.needsUpdate = true;
        if (DEEP_B01.has(e.name)) { m.visible = false; deep.push(m); }
      });
      /* move each label to the centre of its real gyrus (labels were placed for the old schematic) */
      try {
        const AD = window.AtlasDetail;
        if (AD && AD.moveLabel) {
          c.EG.updateMatrixWorld(true);
          Object.keys(byName).forEach((k) => {
            const q = cent[k];
            if (q) AD.moveLabel(byName[k].n, c.EG.localToWorld(q.clone()));
          });
        }
      } catch (err) { console.warn("s01: label move skipped", err); }
      /* the schematic ellipsoids/tubes are replaced; keep only the soft outline shell */
      schem.forEach((m) => {
        if (m.userData && m.userData.p) { m.visible = false; m.raycast = function () {}; }
      });
      o.b01DeepMeshes = deep;
    }).catch((e) => console.warn("s01-lobes-gyri-3d.js: GLB upgrade fallback", e));
  } catch (e) {
    console.warn("s01-lobes-gyri-3d.js: GLB upgrade fallback", e);
  }
  return o;
};
N[1] = _origN1;
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b01-pars-opercularis","b01-pars-triangularis","b01-pars-orbitalis","b01-frontal-operculum","b01-paracentral-lobule","b01-medial-frontal-gyrus","b01-anterior-cingulate-gyrus","b01-posterior-cingulate-gyrus","b01-cingulate-isthmus","b01-subcallosal-area","b01-paraterminal-gyrus","b01-orbitofrontal-cortex","b01-gyrus-rectus","b01-medial-orbital-gyrus","b01-lateral-orbital-gyrus","b01-posterior-orbital-gyrus","b01-olfactory-sulcus","b01-orbital-sulci","b01-superior-frontal-sulcus","b01-inferior-frontal-sulcus","b01-parietal-operculum","b01-inferior-parietal-lobule","b01-precuneus","b01-cuneus","b01-lingual-gyrus","b01-fusiform-gyrus","b01-collateral-sulcus","b01-occipitotemporal-sulcus","b01-superior-occipital-gyrus","b01-middle-occipital-gyrus","b01-inferior-occipital-gyrus","b01-transverse-occipital-sulcus","b01-superior-temporal-sulcus","b01-middle-temporal-sulcus","b01-inferior-temporal-sulcus","b01-planum-temporale","b01-planum-polare","b01-temporal-operculum","b01-uncus","b01-perirhinal-cortex","b01-ectorhinal-cortex","b01-insular-short-gyri","b01-insular-long-gyrus","b01-central-insular-sulcus","b01-circular-sulcus-of-insula","b01-frontal-aslant-tract-region","b01-temporopolar-cortex","b01-posterior-insular-cortex"].map(id=>({id:id,status:'m',node:'bslobes'})))}}catch(e){console.warn('s01-lobes-gyri-3d.js: define failed (additions)',e)}
})();
})();
