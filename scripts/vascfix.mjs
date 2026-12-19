import fs from 'fs';
const P='public/js/organs/glb-map-open.js';
const lines=fs.readFileSync(P,'utf8').split('\n');
const L=[
 ["'vasc_limbs'", "    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|bundle|plexus|nodes?)).*(femoral|brachial|radial|ulnar|popliteal|tibial|fibular|sural|palmar|saphenous|axillary|profunda|dorsalis pedis)/i, 'vasc_limbs'],"],
 ["'vasc_abdomen_pelvis'", "    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|plexus|nodes?)).*(colic|ileal|jejunal|mesenteric|gastric|splenic|hepatic|renal|iliac|gonadal|uterine|appendicular|vena cava|lymph)/i, 'vasc_abdomen_pelvis'],"],
 ["'vasc_thorax'", "    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|trunk|aorta|vena cava|azygos|intercostal|plexus)).*(aorta|aortic|pulmonary|vena cava|intercostal|azygos|internal thoracic|subclavian|jugular|carotid)/i, 'vasc_thorax']"]
];
let n=0;
for(const [marker,repl] of L){
  const i=lines.findIndex((l)=>l.includes(marker)&&l.trim().startsWith('[/'));
  if(i>=0){lines[i]=repl;n++}
}
fs.writeFileSync(P,lines.join('\n'));
console.log('rules replaced:',n);
