/* Human Atlas - HEART baseline: (1) structures ALREADY built in the Heart cutaway of human-atlas-3d.html (status 'm', tag existing-viewer),
   (2) blueprint rows that repeat an earlier row (synonymOf). Do not rebuild or duplicate these. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('heart-baseline: HeartReg missing');
HeartReg.define([
{"id": "h03-right-atrial-chamber", "status": "m", "info": "Receives O2-poor blood from the SVC, IVC and coronary sinus; the SA node lies in its wall. Blue chamber in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h04-left-atrial-chamber", "status": "m", "info": "Receives O2-rich blood through four pulmonary veins; smooth-walled. Red chamber in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h05-right-ventricular-cavity", "status": "m", "info": "Thin-walled chamber that pumps O2-poor blood to the lungs at low pressure. Blue chamber in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h06-left-ventricular-cavity", "status": "m", "info": "Thickest-walled chamber; pumps O2-rich blood to the body at high pressure and forms the apex. Red chamber in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h06-interventricular-septum", "status": "m", "info": "Muscular wall separating the right and left ventricles; its upper part is thin and membranous. Shown in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h07-tricuspid-valve", "status": "m", "info": "Three-cusped valve between the right atrium and right ventricle, held by chordae tendineae and papillary muscles.", "tags": ["existing-viewer"]},
{"id": "h07-mitral-valve", "status": "m", "info": "Two-cusped valve between the left atrium and left ventricle, also held by chordae tendineae.", "tags": ["existing-viewer"]},
{"id": "h07-aortic-valve", "status": "m", "info": "Semilunar valve with three cusps between the left ventricle and aorta; the coronary arteries arise just above it.", "tags": ["existing-viewer"]},
{"id": "h07-pulmonary-valve", "status": "m", "info": "Semilunar valve with three cusps between the right ventricle and pulmonary trunk; stops backflow into the ventricle.", "tags": ["existing-viewer"]},
{"id": "h07-chordae-tendineae-valve-apparatus", "status": "m", "info": "Thin tendinous cords from papillary muscles to the valve cusps; they stop the cusps from everting into the atria.", "tags": ["existing-viewer"]},
{"id": "h07-papillary-muscle-attachments", "status": "m", "info": "Papillary muscles anchor the chordae tendineae to the ventricular wall. Shown as cones with cords in the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h10-pulmonary-trunk", "status": "m", "info": "Carries O2-poor blood from the right ventricle and divides into the right and left pulmonary arteries.", "tags": ["existing-viewer"]},
{"id": "h10-pulmonary-veins", "status": "m", "info": "Four veins bring O2-rich blood from the lungs to the left atrium; the only veins carrying oxygenated blood.", "tags": ["existing-viewer"]},
{"id": "h13-sinoatrial-node", "status": "m", "info": "Pacemaker of the heart in the right atrial wall; sets the rhythm at about 72 beats per minute. Marked in the conduction system of the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h13-av-node", "status": "m", "info": "Delays the impulse between atria and ventricles. Marked in the conduction system of the Heart cutaway.", "tags": ["existing-viewer"]},
{"id": "h13-bundle-of-his", "status": "m", "info": "Conducts the impulse from the AV node into the interventricular septum before it divides into bundle branches.", "tags": ["existing-viewer"]},
{"id": "h09-aortic-intima", "status": "m", "info": "Single layer of endothelium on a basement membrane that reduces friction and stops clotting. Shown in the aorta micro view.", "tags": ["existing-viewer"]},
{"id": "h09-aortic-media", "status": "m", "info": "Thick layer of smooth muscle and elastic fibres that controls pressure and recoils between beats. Shown in the aorta micro view.", "tags": ["existing-viewer"]},
{"id": "h09-aortic-adventitia", "status": "m", "info": "Outer connective tissue with collagen, vasa vasorum and nerves that anchors the vessel. Shown in the aorta micro view.", "tags": ["existing-viewer"]},
{"id": "h15-epicardium", "status": "i", "info": "Same structure as Epicardium (blueprint no. 40); listed again in this section for completeness.", "synonymOf": "h02-epicardium", "tags": ["alias"]},
{"id": "h08-fossa-ovalis", "status": "i", "info": "Same structure as Fossa ovalis (blueprint no. 62); listed again in this section for completeness.", "synonymOf": "h03-fossa-ovalis", "tags": ["alias"]},
{"id": "h08-limbus", "status": "i", "info": "Same structure as Limbus of fossa ovalis (blueprint no. 63); listed again in this section for completeness.", "synonymOf": "h03-limbus-of-fossa-ovalis", "tags": ["alias"]},
{"id": "h08-interatrial-septum", "status": "i", "info": "Same structure as Interatrial septum (blueprint no. 64); listed again in this section for completeness.", "synonymOf": "h03-interatrial-septum", "tags": ["alias"]},
{"id": "h08-interventricular-septum", "status": "i", "info": "Same structure as Interventricular septum (blueprint no. 125); listed again in this section for completeness.", "synonymOf": "h06-interventricular-septum", "tags": ["alias"]},
{"id": "h13-sa-nodal-artery", "status": "i", "info": "Same structure as SA nodal artery (blueprint no. 223); listed again in this section for completeness.", "synonymOf": "h11-sa-nodal-artery", "tags": ["alias"]}
]);
})();
