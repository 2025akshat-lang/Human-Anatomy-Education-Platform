/* Human Atlas - BRAIN v2.2 SCENE: Brodmann areas (lateral map) (schematic 3D, educational, not to scale; validation pending).
   Registers EYX.N.bsbrod + a Library card; marks matching registry ids as status 'm'. Load via categories/index.js. */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s02-brodmann-areas-3d.js: AtlasDetail missing');
const {T,EYX,part}=window.AtlasDetail;
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
/*SURF-BEGIN*/
/* Real lateral brain, traced from the Kenhub map: a 6-px cell grid of a 1280x840 crop. Each row is run-length text: a letter = Brodmann area
   (see NAMES), '.' = outside the brain, then the run length. Areas were cut with a watershed along the map's own sulcus/border lines, so
   borders follow the real gyri. The cortex is ONE surface over that outline, domed by distance-to-edge, with soft gyral relief;
   borders between areas are drawn dark. */
const NAMES=["6", "4", "3", "1", "2", "5", "7", "8", "9", "10", "46", "44", "45", "43", "52", "41", "42", "22", "21", "20", "38", "11", "47", "37", "39", "40", "19", "18", "17"];
const ROWS=[".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".82A20.1B10.100", ".81A21B18.93", ".75A27B21.90", ".71A31B26.85", ".70H1A31B30F1.80", ".71H1A30B29F4.1F1.76", ".59H13A30B29F13.69", ".56H16A30B29C1F1C1F11.68", ".55H17A30B22C11F14.64", ".54H19A30B19C13F15.63", ".53H20A30B18C11D3F19.59", ".52H21A30B16C10D6E1F19.58", ".51H22A30B15C8D8E2F21.56", ".48H26A29B14C7D9E4F22.54", ".45H29A29B13C6D11E4F23.53", ".41H33A29B13C5D11E6F23G1.51", ".38H37A28B12C4D12E7F21G6.48", ".38H37A29B11C4D12E8F18G8.48", ".36H39A29B10C4D12E9F17G10.47", ".33I3H39A29B9C3D13E10F15G12.47", ".31I7H38A28B8C3D13E10F14G15.46", ".28I12H36A28B5C4D13E12F12G18.45", ".27I18H31A28B1C6D14E13F10G23.42", ".25I27H25A26C6D15E13F8G27.41", ".24I30H23A24C6D16E19F1G30.40", ".23K1I35H18A23C5D16E15G39.38", ".22K2I39H14A22C4D17E14G1E2G40.36", ".21K3I43H11A20C4D16E15G4E1G39.36", ".21K3I47H7A19N1C2D16E14G8E1G38.36", ".20K4I48N4H2A18N1C1N2D14E15G9E1G39.35", ".19K5I48N11A13N3D12E17G51.34", ".18K6I49N15A6N5D10E18G53a1.32", ".17K7I49N15A5N5D8E21G51a5.30", ".15K13I45N15A5N4D5N1P1E23G50a7.29", ".14K11I1K2I13K1I32N14A4N5D3N1P3E24G48a8.29", ".13K11I15K4I31N13A4N5D3N1P4E16Z6E4G45a10.28", ".13K12I14K5I30N13A4N5D1N2P9Z26G39a13.27", ".12K13I13K7I30N12A3N5D1N2P7Z35G32a15.26", ".11K14I13K7I30N13A2N7P7Z39G28a16.26", ".10K16I11K10I28N22P6Z43G24a17.26", ".9K20I7K12I27N21P4N1P1Z47G20a18.26", ".9K23I2K14I27N20P3N2P1Z49G17a21.25", ".8K40I27N19P3N1P3Z50G15a22.25", ".7K40I28L1N17P3N2P3Z50G14a24.24", ".6K41I28N18P3N1P4Z50G13a25.24", ".6J4K1J1K34I29N19P1N1P5Z50G12a27.23", ".6J15K25I28L1N21P5Z49G12a28.23", ".5J20K20I8L4I13L4N23P4Z49G11a30.22", ".5J19K20I6L9I7L8N23P4Z48G1Y9a34.20", ".4J20K21I3K1L11I4L9N24P4Z47Y12a33.20", ".4J19K22I1K1L26N25P3Z45Y15a33.19", ".4J19K24L25N26P3Z45Y16a32.19", ".4J19K21M3L25N26P3Z42Y19a32.19", ".4J19K20M4L25N26P3Z40Y22a31.19", ".4J19K18M6L25N27P2Z39Y24a31.18", ".3J21K16M7L24N28P2Z1P2Z36Y24a32.17", ".3J20K17M8L23N28P10Z30Y26a31b1.16", ".3J20K16M9L23N5L2N21P13Z26Y27a30b2.16", ".3J21K15M10L22N3L3N16O7P17Z21Y28a29b3.15", ".3J21K15M12L20N3L2N9O16P18Z19Y28a29b3.15", ".3J21K14M13L20N2L2N10O15P17Q3Z18Y28a24b8.15", ".3J22K13M14L19N1L2N9O16P17Q7Z14Y29a22b10.15", ".3J22K13M14L21N6O18P18Q13Z9Y30a21b9.16", ".3J23K10M17L19N7O10P24Q12Z3Y2Z7Y30a20b11.15", ".4J23K7M20L17N7O10P24Q13Y6Z6Y30a19b12.15", ".4J23K4M24L14N5O14P1O6P15Q14Y9Z3Y31a19b12.15", ".4J24M28L13N1O20Q5O2P11Q16Y43a16b15.15", ".5J20V2W1M29L10U6O12R1O3Q14P1Q21Y43a16b14.15", ".5J17V7W1M28L5U2L1U8O10R4O1Q37Y41a14b1a2b15.14", ".6J12V12W1M28L3U2L1U10O8R6O2Q37Y39a13b2a1b17.13", ".6J9V16W1M26L2U2L2U11O7R10Q37Y38a13b19.14", ".6J5V21W1M1W1M22L2U2L1U14O4R14Q35Y38a9b23.14", ".7J2V23W3M22U19O3R17Q34X1Y36a7b26.13", ".7V23W6M19U22O2R20Q14R1Q17X1Y9X8Y18a6b27.13", ".7V20W9M18U22O2R24Q7R5Q18X1Y7X9Y19a4b28.13", ".7V18W12M16U23R39Q18X2Y4X10Y17b2Y3b29.13", ".7V18W13M14U23R40Q19X2Y1X12Y17b34.13", ".8V15W16M11U25R39Q19X16Y17b34.13", ".9V13W18M7U27R40Q15X20Y16b35.13", ".10V12W21U30R36Q1R4Q14X22Y15b36.12", ".11V11W23U27R37Q2R3Q12X24Y15b36.12", ".12V11W23U25R39Q2R1Q11X26Y14b37.12", ".13V10W22U26R40Q12X27Y14b36.13", ".14V10W17U29R3S8R31Q10X28Y13b33c4.13", ".16V9W14U30R1S15R28Q7X30Y13b31c6.13", ".17V3.1V5W11U31S21R24Q5X32Y12b32c6.13", ".21V6W13U27S29R15Q5X34Y12b31c7.13", ".21V8W2V1W3U3W2U26S49Q1X34Y12b31c7.13", ".22V9W2V1U31S51Q1X34Y10b31c7.14", ".23V7W2V2U30S53Q1X34Y9b13c7b11c7.14", ".27V2W1V4U29S55Q1X34Y8b11c10b10c7.14", ".28V6U28S57X35Y8b12c10b7c8.14", ".32V2U27S59X35Y8b13c11b3c8.15", ".38U22S61X36Y6b13c23.14", ".39U21S62X36Y3X1Y2b13c21.15", ".39U20S64X36Y2X1Y2b13c21.15", ".39U19S65X39Y3b12c21.15", ".39U18S67X38Y4b11c21.15", ".40U16S69X38Y4b10c21.15", ".40U15S71X38Y4b9c21.15", ".40U16S71X35c1X2Y4b8c21.15", ".41U16S71X34c3X1Y3b8c21.15", ".41U18S70X32c7b8c22.15", ".42U19S68X33c8b6c21.16", ".43U18S5T1S63X32c9b5c20.17", ".44U18S3T1S65X32c11b2c20.17", ".45U17S2T1S54X11S1X32c11b2c20.17", ".47U15T3S53X45c32.18", ".48U14T5S49X48c31.18", ".48U13T8S45T3X46c31.19", ".49U11T12S40T5X46c30.20", ".50U9T16S15T10S8T10X45c29.21", ".52U6T21S8T31X46c27.22", ".53U2.1U1T62X46c26.22", ".57T62X21.1X15.9X1c24.23", ".63T57X17.31c20.25", ".66T54X14.35c18.26", ".71T38.13X1.49c15.26", ".76T19.1T4.1T3.72c6.31", ".81T7.125", ".213", ".213", ".213", ".213", ".213", ".213", ".213", ".213"];
const C6=6;
const FOOT=(()=>{const o={};NAMES.forEach(n=>o[n]=1);return o})();
const buildBrain=()=>{
 const C=C6,NR=ROWS.length,K=4.6/1186,CS=C*K,cin=[],asg=[];let NC=0;
 const dec=s=>{const a=[];s.replace(/(.)(\d+)/g,(m,ch,n)=>{for(let i=0;i<+n;i++)a.push(ch==='.'?null:NAMES[(ch<='Z'?ch.charCodeAt(0)-64:ch.charCodeAt(0)-70)-1])});return a};
 ROWS.forEach(s=>{const a=dec(s);asg.push(a);NC=Math.max(NC,a.length)});NC+=2;
 for(let r=0;r<NR;r++){const a=new Uint8Array(NC);asg[r].forEach((v,c)=>{if(v)a[c]=1});cin.push(a);while(asg[r].length<NC)asg[r].push(null)}
 const IN=(r,c)=>r>=0&&c>=0&&r<NR&&c<NC&&cin[r][c]===1;
 /* vertices (r,c) sit on cell corners; interior vertex = all 4 cells inside */
 const VR=NR+1,VC=NC+1,vin=new Uint8Array(VR*VC),dist=new Float32Array(VR*VC).fill(1e9);
 for(let r=0;r<VR;r++)for(let c=0;c<VC;c++)if(IN(r-1,c-1)||IN(r-1,c)||IN(r,c-1)||IN(r,c)){vin[r*VC+c]=1;if(!(IN(r-1,c-1)&&IN(r-1,c)&&IN(r,c-1)&&IN(r,c)))dist[r*VC+c]=0}
 const rel=(a,b,d)=>{const i=a*VC+b;if(a>=0&&b>=0&&a<VR&&b<VC&&vin[i]&&dist[i]>d)dist[i]=d};
 for(let r=0;r<VR;r++)for(let c=0;c<VC;c++){const i=r*VC+c;if(!vin[i])continue;let d=dist[i];
  if(r>0&&c>0)d=Math.min(d,dist[(r-1)*VC+c-1]+1.414);if(r>0)d=Math.min(d,dist[(r-1)*VC+c]+1);if(r>0&&c<VC-1)d=Math.min(d,dist[(r-1)*VC+c+1]+1.414);if(c>0)d=Math.min(d,dist[r*VC+c-1]+1);dist[i]=d}
 for(let r=VR-1;r>=0;r--)for(let c=VC-1;c>=0;c--){const i=r*VC+c;if(!vin[i])continue;let d=dist[i];
  if(r<VR-1&&c<VC-1)d=Math.min(d,dist[(r+1)*VC+c+1]+1.414);if(r<VR-1)d=Math.min(d,dist[(r+1)*VC+c]+1);if(r<VR-1&&c>0)d=Math.min(d,dist[(r+1)*VC+c-1]+1.414);if(c<VC-1)d=Math.min(d,dist[r*VC+c+1]+1);dist[i]=d}
 const relief=(z,y)=>0.5+0.5*Math.sin(7.0*z+2.0*y)*Math.sin(5.0*y-1.5*z+1.3);
 const pos=[],vid=new Int32Array(VR*VC).fill(-1);
 for(let r=0;r<VR;r++)for(let c=0;c<VC;c++){const i=r*VC+c;if(!vin[i])continue;
  const z=(c*C-610.5)*K,y=1.6-(r*C-69+0)*K-0.0,t=Math.min(1,dist[i]*CS/1.0),x=1.3*Math.sqrt(Math.max(0,1-(1-t)*(1-t)))+0.01+0.02*relief(z,y)*t;
  vid[i]=pos.length/3;pos.push(x,y,z)}
 const A=(r,c)=>(r<0||c<0||r>=NR||c>=NC)?null:asg[r][c];
 const idx={},V=(r,c)=>vid[r*VC+c],push=(k,r,c)=>{(idx[k]||(idx[k]=[])).push(V(r,c),V(r,c+1),V(r+1,c+1),V(r,c),V(r+1,c+1),V(r+1,c))};
 for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=asg[r][c];if(k===null)continue;
  let edge=false;for(const d of [[0,1],[1,0],[0,-1],[-1,0]]){const n=A(r+d[0],c+d[1]);if(n!==null&&n!==k&&k<n)edge=true}
  push(edge?'#line':k,r,c)}
 const nrm=new Array(pos.length).fill(0);
 for(const k in idx){const I=idx[k];for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,
  ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],
  fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;for(const p of [a,b,c]){nrm[p]+=fx;nrm[p+1]+=fy;nrm[p+2]+=fz}}}
 for(let i=0;i<nrm.length;i+=3){const l=Math.hypot(nrm[i],nrm[i+1],nrm[i+2])||1;nrm[i]/=l;nrm[i+1]/=l;nrm[i+2]/=l}
 /* label anchor per area = the area's own vertex nearest its centre, pushed slightly out of the surface */
 const cent={};for(const k in idx){if(k==='#line')continue;const I=idx[k],seen=new Set();let mz=0,my=0,n=0;
  for(const v of I)if(!seen.has(v)){seen.add(v);mz+=pos[v*3+2];my+=pos[v*3+1];n++}
  mz/=n;my/=n;let best=-1,bd=1e9;seen.forEach(v=>{const d=(pos[v*3+2]-mz)**2+(pos[v*3+1]-my)**2;if(d<bd){bd=d;best=v}});
  cent[k]=[pos[best*3]+nrm[best*3]*0.07,pos[best*3+1]+nrm[best*3+1]*0.07,pos[best*3+2]+nrm[best*3+2]*0.07]}
 return {pos:pos,nrm:nrm,idx:idx,cent:cent}};
/*SURF-END*/
/* Draws the shared brain surface once, then each area as the slice of that surface it owns.
   Areas that are not on the lateral surface (insula, medial areas, 12, 48-51) keep a small blob, sunk inside so nothing sticks out. */
let BRAIN=null;
const mkPatch=(c)=>{const {ad,sp}=c;if(!BRAIN)BRAIN=buildBrain();
 const PA=new T.Float32BufferAttribute(BRAIN.pos,3),NA=new T.Float32BufferAttribute(BRAIN.nrm,3);
 const mesh=(key,col,Q,op)=>{const I=BRAIN.idx[key];if(!I||!I.length)return;
  const all=I.slice();for(let i=0;i<I.length;i+=3)all.push(I[i],I[i+2],I[i+1]); /* back faces too */
  const geo=new T.BufferGeometry();geo.setAttribute('position',PA);geo.setAttribute('normal',NA);geo.setIndex(all);ad(geo,col,0,0,0,{op:op},Q)};
 const f=(g,col,Q,op,key)=>{
  if(key==='3a'||key==='3b')return; /* sub-bands of area 3: shown as part of area 3 */
  if(FOOT[key]&&ad){mesh(key,col,Q,op);return}
  sp(Math.min(g[0],0.45),g[1],g[2],g[3],g[4],g[5],col,Q,op)};
 f.base=(Q)=>{if(ad)mesh('#line',0x1b2430,Q,0.97)};
 f.label=(key)=>(ad&&BRAIN.cent[key])||null;
 return f};
EYX.brodSurf=mkPatch;
/* [registryId|null, name, group, colour, 'e'|'t', geometry, opacity, chip, labelPos, tubeRadius] ; ellipsoid geometry=[x,y,z,rx,ry,rz] (fallback only); tube geometry=[polyline,...] ; x lateral, y up, z posterior */
const D=[
["b02-brodmann-area-4","Brodmann area 4","Brodmann map",0xe84a4a,"e",[1.35,0.75,-0.4,0.07,0.5,0.12],0.9,1,[1.35,1.2,-0.4]],
["b02-brodmann-area-6","Brodmann area 6","Brodmann map",0xf2a03c,"e",[1.35,0.85,-0.8,0.07,0.5,0.2],0.9,1,[1.35,1.3,-0.8]],
["b02-brodmann-area-8","Brodmann area 8","Brodmann map",0xf2d24a,"e",[1.35,1.0,-1.2,0.07,0.3,0.2],0.9,1,[1.35,1.29,-1.2]],
["b02-brodmann-area-9","Brodmann area 9","Brodmann map",0x56c26a,"e",[1.35,0.85,-1.55,0.07,0.3,0.22],0.9,1,[1.35,1.14,-1.55]],
["b02-brodmann-area-46","Brodmann area 46","Brodmann map",0x3cd6a0,"e",[1.35,0.5,-1.7,0.07,0.2,0.2],0.9,1,[1.35,0.71,-1.7]],
["b02-brodmann-area-10","Brodmann area 10","Brodmann map",0x7adbe8,"e",[1.35,0.45,-2.0,0.07,0.3,0.12],0.9,1,[1.35,0.74,-2.0]],
["b02-brodmann-area-44","Brodmann area 44","Brodmann map",0x4a86e8,"e",[1.35,0.1,-1.1,0.07,0.14,0.1],0.9,1,[1.35,0.26,-1.1]],
["b02-brodmann-area-45","Brodmann area 45","Brodmann map",0x2f5cd0,"e",[1.35,0.05,-1.4,0.07,0.14,0.12],0.9,1,[1.35,0.21,-1.4]],
["b02-brodmann-area-47","Brodmann area 47","Brodmann map",0x9a6fd0,"e",[1.35,-0.15,-1.65,0.07,0.12,0.14],0.9,1,[1.35,-0.0,-1.65]],
["b02-brodmann-area-3","Brodmann area 3","Brodmann map",0xf26a5a,"e",[1.35,0.8,-0.05,0.07,0.45,0.05],0.9,1,0],
["b02-brodmann-area-1","Brodmann area 1","Brodmann map",0xe86f9a,"e",[1.35,0.8,0.03,0.07,0.45,0.04],0.9,1,0],
["b02-brodmann-area-2","Brodmann area 2","Brodmann map",0xc058d6,"e",[1.35,0.8,0.12,0.07,0.45,0.05],0.9,1,0],
["b02-brodmann-area-5","Brodmann area 5","Brodmann map",0x56c26a,"e",[1.35,1.15,0.45,0.07,0.18,0.16],0.9,1,[1.35,1.34,0.45]],
["b02-brodmann-area-7","Brodmann area 7","Brodmann map",0x3cc4d6,"e",[1.35,1.1,0.7,0.07,0.25,0.2],0.9,1,[1.35,1.35,0.7]],
["b02-brodmann-area-40","Brodmann area 40","Brodmann map",0x4aa8e8,"e",[1.35,0.65,0.6,0.07,0.18,0.2],0.9,1,[1.35,0.84,0.6]],
["b02-brodmann-area-39","Brodmann area 39","Brodmann map",0xe8d84a,"e",[1.35,0.7,1.1,0.07,0.2,0.22],0.9,1,[1.35,0.91,1.1]],
["b02-brodmann-area-19","Brodmann area 19","Brodmann map",0xf2a03c,"e",[1.35,0.7,1.55,0.07,0.3,0.22],0.9,1,[1.35,0.99,1.55]],
["b02-brodmann-area-18","Brodmann area 18","Brodmann map",0xe8863a,"e",[1.35,0.4,1.85,0.07,0.3,0.15],0.9,1,[1.35,0.69,1.85]],
["b02-brodmann-area-17","Brodmann area 17","Brodmann map",0xe84a4a,"e",[1.35,0.2,2.0,0.07,0.15,0.1],0.9,1,[1.35,0.37,2.0]],
["b02-brodmann-area-41","Brodmann area 41","Brodmann map",0x9a6fd0,"e",[1.35,-0.02,-0.25,0.07,0.07,0.1],0.9,1,0],
["b02-brodmann-area-42","Brodmann area 42","Brodmann map",0xc058d6,"e",[1.35,0.05,0.05,0.07,0.06,0.12],0.9,1,0],
["b02-brodmann-area-22","Brodmann area 22","Brodmann map",0xf26a5a,"e",[1.35,-0.25,0.1,0.07,0.1,0.5],0.9,1,[1.35,-0.12,0.1]],
["b02-brodmann-area-21","Brodmann area 21","Brodmann map",0xf2a03c,"e",[1.35,-0.5,0.0,0.07,0.1,0.8],0.9,1,[1.35,-0.37,0.0]],
["b02-brodmann-area-20","Brodmann area 20","Brodmann map",0xe8d84a,"e",[1.35,-0.8,-0.1,0.07,0.08,0.9],0.9,1,[1.35,-0.69,-0.1]],
["b02-brodmann-area-37","Brodmann area 37","Brodmann map",0x56c26a,"e",[1.35,-0.5,1.2,0.07,0.2,0.25],0.9,1,[1.35,-0.29,1.2]],
["b02-brodmann-area-38","Brodmann area 38","Brodmann map",0x7adbe8,"e",[1.35,-0.4,-1.55,0.07,0.15,0.15],0.9,1,[1.35,-0.23,-1.55]],
["b02-brodmann-area-43","Brodmann area 43","Brodmann map",0xb8c0d0,"e",[1.35,0.1,-0.55,0.07,0.08,0.1],0.9,1,0],
["b02-brodmann-area-11","Brodmann area 11","Brodmann map",0x4a86e8,"e",[1.35,-0.25,-1.8,0.07,0.1,0.12],0.9,1,0]
];
EYX.N.bsbrod=['Brodmann areas (lateral map)',c=>{
 const {sp,tb,dc,lb}=c,patch=mkPatch(c);
 patch.base(part('Cerebral cortex (context)','Borders between Brodmann areas on the lateral cortex. Educational schematic.',0));
 const shell=dc(new T.SphereGeometry(1,32,22),0xdfe6f2,0,0.3,0,{op:.06,s:[1.3,1.3,2.3]});
 const L=[];
 D.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e')patch(d[5],d[3],P,d[6],(d[0]||'').replace('b02-brodmann-area-',''));else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  {const lp=patch.label((d[0]||'').replace('b02-brodmann-area-',''));if(lp)L.push([d[1],lp])}});
 lb(L);
 EYX.bbrsh=true;
 EYX.btn.bbrshb=b=>{EYX.bbrsh=!EYX.bbrsh;shell.material.opacity=EYX.bbrsh?.06:.01;b.textContent=EYX.bbrsh?'Outline: ON':'Outline: OFF';b.classList.toggle('on',EYX.bbrsh)};
 return {t:'Brodmann areas (lateral map)',s:'Left of screen = front | tap an area | colours group neighbouring areas (motor, sensory, language, visual)',rd:7.5,rm:10,cam:[-1.45, 0.2],tg:[1, 0.35, 0],ex:'<button id="bbrshb" class="on">Outline: ON</button>'}}];
if(EYX.libAdd)EYX.libAdd('Brodmann areas (lateral map) (schematic)','bsbrod',0xe84a4a,'Lateral Brodmann areas: motor, sensory, language, auditory, visual, prefrontal');
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b02-brodmann-area-1", "b02-brodmann-area-10", "b02-brodmann-area-11", "b02-brodmann-area-17", "b02-brodmann-area-18", "b02-brodmann-area-19", "b02-brodmann-area-2", "b02-brodmann-area-20", "b02-brodmann-area-21", "b02-brodmann-area-22", "b02-brodmann-area-3", "b02-brodmann-area-37", "b02-brodmann-area-38", "b02-brodmann-area-39", "b02-brodmann-area-4", "b02-brodmann-area-40", "b02-brodmann-area-41", "b02-brodmann-area-42", "b02-brodmann-area-43", "b02-brodmann-area-44", "b02-brodmann-area-45", "b02-brodmann-area-46", "b02-brodmann-area-47", "b02-brodmann-area-5", "b02-brodmann-area-6", "b02-brodmann-area-7", "b02-brodmann-area-8", "b02-brodmann-area-9"].map(id=>({id:id,status:'m',node:'bsbrod'})))}}catch(e){console.warn('s02-brodmann-areas-3d.js define failed',e)}

/* ---- additions: structures that were info-only are now modelled (schematic 3D, educational; validation pending). ---- */
(function(){
if(!window.AtlasDetail||!window.AtlasDetail.EYX)return console.warn('s02-brodmann-areas-3d.js: AtlasDetail missing (additions)');
const {EYX,part}=window.AtlasDetail;
const N=EYX.N.bsbrod;if(!N||typeof N[1]!=='function')return console.warn('s02-brodmann-areas-3d.js: bsbrod scene missing (additions)');
const info=(id,fb)=>{try{const s=window.BrainReg&&window.BrainReg.get&&window.BrainReg.get(id);if(s&&s.info)return s.info}catch(e){}return fb};
const A=[
["b02-brodmann-area-3a","Brodmann area 3a","Brodmann map",0xf68a7a,"e",[1.35,0.8,-0.14,0.07,0.44,0.035],0.9,0,0],
["b02-brodmann-area-3b","Brodmann area 3b","Brodmann map",0xf05a4a,"e",[1.35,0.8,-0.09,0.07,0.44,0.032],0.9,0,0],
["b02-brodmann-area-12","Brodmann area 12","Brodmann map",0x3a76d8,"e",[1.35,-0.3,-1.75,0.07,0.1,0.1],0.9,0,0],
["b02-brodmann-area-48","Brodmann area 48","Brodmann map",0x8ad6c0,"e",[1.3,-0.05,-0.75,0.06,0.08,0.1],0.9,0,0],
["b02-brodmann-area-49","Brodmann area 49","Brodmann map",0x6fc0a8,"e",[1.25,-0.15,0.25,0.06,0.1,0.15],0.9,0,0],
["b02-brodmann-area-50","Brodmann area 50","Brodmann map",0x56a890,"e",[1.35,0.05,-0.45,0.07,0.07,0.1],0.9,0,0],
["b02-brodmann-area-51","Brodmann area 51","Brodmann map",0x3a9078,"e",[1.28,-0.28,-0.15,0.06,0.08,0.12],0.9,0,0],
["b02-brodmann-area-52","Brodmann area 52","Brodmann map",0x2a7860,"e",[1.28,-0.2,0.45,0.06,0.09,0.15],0.9,0,0],
["b02-brodmann-area-13","Brodmann area 13","Brodmann map",0xe8c04a,"e",[1.06,-0.05,-0.05,0.05,0.12,0.18],0.9,0,0],
["b02-brodmann-area-14","Brodmann area 14","Brodmann map",0xd8b03a,"e",[1.06,-0.22,-0.3,0.05,0.07,0.12],0.9,0,0],
["b02-brodmann-area-15","Brodmann area 15","Brodmann map",0xc8a02a,"e",[1.06,0.12,-0.45,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-16","Brodmann area 16","Brodmann map",0xb8901a,"e",[1.06,0.08,-0.2,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-23","Brodmann area 23","Brodmann map",0x2fb0c0,"e",[0.42,0.78,0.35,0.05,0.18,0.25],0.9,1,[0.42,0.6,0.35]],
["b02-brodmann-area-24","Brodmann area 24","Brodmann map",0x1f90a8,"e",[0.42,0.95,-0.55,0.05,0.2,0.3],0.9,1,[0.42,1.2,-0.55]],
["b02-brodmann-area-25","Brodmann area 25","Brodmann map",0x7ae0a0,"e",[0.36,0.25,-1.25,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-26","Brodmann area 26","Brodmann map",0x5ac080,"e",[0.42,0.58,1.12,0.05,0.08,0.1],0.9,0,0],
["b02-brodmann-area-27","Brodmann area 27","Brodmann map",0xb06ad0,"e",[0.62,0.2,1.25,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-28","Brodmann area 28","Brodmann map",0x9a4ac0,"e",[0.75,0.02,1.05,0.05,0.12,0.18],0.9,1,[0.75,-0.15,1.05]],
["b02-brodmann-area-29","Brodmann area 29","Brodmann map",0x3aa070,"e",[0.42,0.72,0.95,0.05,0.1,0.12],0.9,0,0],
["b02-brodmann-area-30","Brodmann area 30","Brodmann map",0x4ab080,"e",[0.42,0.78,0.75,0.05,0.1,0.14],0.9,0,0],
["b02-brodmann-area-31","Brodmann area 31","Brodmann map",0x3cc4d6,"e",[0.42,0.95,0.2,0.05,0.15,0.22],0.9,0,0],
["b02-brodmann-area-32","Brodmann area 32","Brodmann map",0x2a90a0,"e",[0.4,1.0,-0.9,0.05,0.15,0.2],0.9,0,0],
["b02-brodmann-area-33","Brodmann area 33","Brodmann map",0x8ae8b0,"e",[0.35,0.45,-1.15,0.05,0.1,0.1],0.9,0,0],
["b02-brodmann-area-34","Brodmann area 34","Brodmann map",0x7a58b0,"e",[0.8,0.15,1.15,0.05,0.08,0.12],0.9,0,0],
["b02-brodmann-area-35","Brodmann area 35","Brodmann map",0x6a48a0,"e",[0.85,-0.12,0.9,0.05,0.1,0.16],0.9,1,[0.85,-0.3,0.9]],
["b02-brodmann-area-36","Brodmann area 36","Brodmann map",0x5a3890,"e",[0.9,-0.15,1.2,0.05,0.12,0.16],0.9,0,0]
];
const base=N[1];
N[1]=c=>{const o=base(c);const {sp,tb}=c,patch=EYX.brodSurf?EYX.brodSurf(c):((g,col,Q,op)=>sp(g[0],g[1],g[2],g[3],g[4],g[5],col,Q,op));const L=[];
 A.forEach(d=>{const txt=(d[0]&&info(d[0]))||(d[1]+': '+d[2]+'. Educational schematic; description pending validation.'),P=part(d[1],txt+' [Group: '+d[2]+']',d[7]);
  if(d[4]==='e')patch(d[5],d[3],P,d[6],(d[0]||'').replace('b02-brodmann-area-',''));else d[5].forEach(p=>tb(p,d[9],d[3],P,d[6]));
  {const lp=patch.label((d[0]||'').replace('b02-brodmann-area-',''));if(lp)L.push([d[1],lp])}});
 if(L.length)c.lb(L);return o};
try{if(window.BrainReg&&window.BrainReg.define){window.BrainReg.define(["b02-brodmann-area-3a","b02-brodmann-area-3b","b02-brodmann-area-12","b02-brodmann-area-48","b02-brodmann-area-49","b02-brodmann-area-50","b02-brodmann-area-51","b02-brodmann-area-52","b02-brodmann-area-13","b02-brodmann-area-14","b02-brodmann-area-15","b02-brodmann-area-16","b02-brodmann-area-23","b02-brodmann-area-24","b02-brodmann-area-25","b02-brodmann-area-26","b02-brodmann-area-27","b02-brodmann-area-28","b02-brodmann-area-29","b02-brodmann-area-30","b02-brodmann-area-31","b02-brodmann-area-32","b02-brodmann-area-33","b02-brodmann-area-34","b02-brodmann-area-35","b02-brodmann-area-36"].map(id=>({id:id,status:'m',node:'bsbrod'})))}}catch(e){console.warn('s02-brodmann-areas-3d.js: define failed (additions)',e)}
})();
})();
