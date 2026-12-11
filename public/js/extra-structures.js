/* Human Atlas — extra gross-anatomy structures.
 *
 * Adds the structures that were missing from the 3D model, in the same style as
 * the parts built in human-atlas-3d.html: procedural geometry, one `name` per
 * structure (stable, routing depends on it), a short study-English `info` string,
 * and placement in the layer group the structure belongs to (bones, organs,
 * vessels, nerves, muscles).
 *
 * Loaded after the viewer script, so every helper and group already exists; the
 * viewer hands them over through window.AtlasExtras.
 *
 * Left of the body is +x, right is -x (same convention as the viewer: the liver
 * sits at -x, the spleen at +x).
 */
(() => {
  const A = window.AtlasExtras;
  if (!A) {
    console.warn('[atlas] extra-structures: window.AtlasExtras missing, nothing added');
    return;
  }
  const { T, G, mk, tb, sp, xms } = A;

  /* palette shared with the rest of the model */
  const ART = 0xd8232f;   // artery
  const VEIN = 0x2f6fe0;  // vein
  const NERVE = 0xf2e08a; // nerve
  const LYMPH = 0x6fd08a; // lymph node
  const FAT = 0xf2d65a;   // adipose tissue
  const FASCIA = 0xe4dcc6; // deep fascia / aponeurosis
  const MUSCLE = 0xc0504a; // small muscle slip drawn as a tube
  const SEROUS = 0xe7d5ae; // peritoneal fold / bursa

  const SIDES = [-1, 1];
  const sideName = (s) => (s < 0 ? 'right' : 'left');

  /* A flat connective-tissue sheet: fascia, aponeurosis, peritoneal membrane. */
  const sheet = (group, w, h, col, x, y, z, name, info, rot, op) => {
    const m = mk(group, new T.PlaneGeometry(w, h, 6, 6), col, x, y, z, name, info, rot ? { r: rot } : {});
    m.material.side = T.DoubleSide;
    m.material.opacity = op ?? 0.34;
    m.material.depthWrite = false;
    m.userData.op = op ?? 0.34;
    m.userData.bs = m.scale.clone();
    return m;
  };

  /* A soft tissue volume: fat pads, bursae, cavities. */
  const blob = (group, col, x, y, z, sx, sy, sz, name, info, op) => {
    const m = mk(group, sp(1), col, x, y, z, name, info, { s: [sx, sy, sz] });
    m.material.opacity = op ?? 0.4;
    m.material.depthWrite = false;
    m.userData.op = op ?? 0.4;
    m.userData.bs = m.scale.clone();
    return m;
  };

  /* Small muscle slip, drawn as a tube in the muscle red of the model. */
  const slip = (pts, r, name, info) => tb(G.muscles, pts, MUSCLE, r, name, info);

  /* ------------------------------------------------------------------ *
   * 1. Thigh and hip
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    const sn = sideName(s);

    xms(
      'Pectineus m. (' + sn + ')',
      'O: pecten pubis + superior pubic ramus. I: pectineal line of the femur, behind the lesser trochanter. A: flexes, adducts and medially rotates the hip. N: femoral nerve (sometimes a branch of the obturator). Blood: obturator + medial circumflex femoral aa. Lies in the floor of the femoral triangle, medial to iliopsoas.',
      [s * 0.17, 3.42, 0.2],
      [s * 0.3, 2.98, 0.05],
      0.045,
      0.028
    );

    xms(
      'Tensor fascia lata m. (' + sn + ')',
      'O: anterior superior iliac spine + outer lip of the iliac crest. I: iliotibial tract, which inserts on the lateral tibial condyle (Gerdy tubercle). A: flexes, abducts and medially rotates the hip; keeps the knee extended through the iliotibial tract. N: superior gluteal nerve. Blood: lateral circumflex femoral a.',
      [s * 0.6, 4.02, 0.14],
      [s * 0.7, 3.12, -0.02],
      0.07,
      0.035
    );

    xms(
      'Fascia lata (' + sn + ')',
      'Deep investing fascia of the thigh. Thickened laterally as the iliotibial tract between the tensor fascia lata and gluteus maximus above and Gerdy tubercle below; sends intermuscular septa to the linea aspera that divide the thigh into anterior, medial and posterior compartments, and the saphenous opening admits the great saphenous vein.',
      [s * 0.72, 4.0, 0.04],
      [s * 0.58, 1.8, 0.04],
      0.16,
      0.012
    );
  });

  /* ------------------------------------------------------------------ *
   * 2. Pelvis
   * ------------------------------------------------------------------ */
  mk(G.organs, new T.TorusGeometry(0.42, 0.016, 8, 36), 0xd8c8a8, 0, 3.82, 0, 'True pelvis (pelvic inlet)', '[Skeletal] Pelvic brim: sacral promontory and ala behind, arcuate line of the ilium at the side, pectineal line and pubic crest in front. Everything below this ring is the true (lesser) pelvis, which holds the bladder, rectum and, in the female, the uterus and vagina.', { r: [Math.PI / 2, 0, 0], s: [1.02, 1, 0.8] });
  blob(G.organs, 0xd9c9b0, 0, 3.56, 0.02, 0.4, 0.3, 0.33, 'True pelvis', '[Skeletal] Space between the pelvic inlet and the pelvic outlet. Walls: sacrum and coccyx behind, ischium and pubis at the sides, pubic symphysis in front; floor: levator ani and coccygeus. Contains the pelvic viscera and the internal iliac vessels with their plexuses.', 0.18);

  /* ------------------------------------------------------------------ *
   * 3. Fascia and fat planes of the abdominal wall
   * ------------------------------------------------------------------ */
  sheet(G.organs, 0.62, 2.85, FASCIA, 0, 5.5, -0.34,
    'Thoracolumbar fascia',
    '[Connective tissue] Three layers (posterior, middle, anterior) of dense fascia between the twelfth rib and the iliac crest. The posterior layer covers erector spinae, the middle layer lies between erector spinae and quadratus lumborum, and the anterior layer covers the front of quadratus lumborum; it anchors latissimus dorsi, serratus posterior inferior, the abdominal obliques and transversus abdominis, and transmits load between the spine, pelvis and arms.',
    null, 0.26);

  sheet(G.organs, 0.5, 1.25, FASCIA, 0, 4.62, -0.36,
    'Lumbar fascia, posterior layer',
    '[Connective tissue] Posterior layer of the thoracolumbar fascia, thickest at the lumbar level. Attached to the spinous processes and supraspinous ligament, it forms a strong aponeurotic sheath for erector spinae and continues below as the gluteal fascia.',
    null, 0.3);

  sheet(G.organs, 0.46, 1.05, FASCIA, 0, 4.6, -0.2,
    'Lumbar fascia, anterior layer',
    '[Connective tissue] Anterior layer of the thoracolumbar fascia, covering the front of quadratus lumborum and blending with the transversalis fascia below. The lumbar triangle (Petit) lies between its edges, latissimus dorsi and external oblique, and is a site of lumbar hernia.',
    null, 0.28);

  sheet(G.organs, 0.3, 0.5, FASCIA, 0.34, 4.9, -0.18,
    'Posterior renal fascia',
    '[Connective tissue] Posterior leaf of the renal (Gerota) fascia, in front of the transversalis fascia and behind the pararenal fat. Together with the anterior leaf it encloses the kidney and suprarenal gland and keeps them fixed in the retroperitoneum.',
    null, 0.3);

  blob(G.organs, FAT, 0, 4.75, -0.2, 0.5, 0.6, 0.12,
    'Retroperitoneal fat',
    '[Adipose tissue] Fat between the parietal peritoneum and the posterior abdominal wall. It holds the kidneys, ureters, pancreas, duodenum and great vessels against the body wall, and it is the plane that lets the surgeon reach the kidney without opening the peritoneal cavity.',
    0.34);

  sheet(G.organs, 0.8, 0.75, FAT, 0, 4.8, 0.48,
    'Subperitoneal fat',
    '[Adipose tissue] Layer between the peritoneum and the transversalis fascia on the inner surface of the anterior abdominal wall. Thicker below the umbilicus, where the peritoneum is loosely attached and the bladder and the round ligament of the uterus run forward.',
    null, 0.3);

  SIDES.forEach((s) => {
    blob(G.organs, FAT, s * 0.34, 4.92, -0.16, 0.14, 0.2, 0.1,
      'Pararenal fat (' + sideName(s) + ')',
      '[Adipose tissue] Fat body behind the kidney, outside the renal fascia (paranephric body). It cushions the kidney, fills the paravertebral gutter and disappears with severe weight loss, allowing the kidney to drop (nephroptosis).',
      0.42);
  });

  /* ------------------------------------------------------------------ *
   * 4. Posterior abdominal wall and deep back muscles
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    const sn = sideName(s);

    xms(
      'Psoas major m. (' + sn + ')',
      'O: sides of the T12-L5 vertebral bodies, the intervertebral discs and the transverse processes. I: lesser trochanter of the femur, joining iliacus as iliopsoas. A: chief flexor of the hip; flexes the trunk on the thigh when standing and is a strong postural muscle. N: anterior rami of L1-L3. Blood: lumbar + iliolumbar aa. Forms the medial border of the lumbar triangle and the psoas sheath, which carries the lumbar plexus and genitofemoral nerve.',
      [s * 0.09, 5.55, -0.1],
      [s * 0.22, 3.42, 0.06],
      0.085,
      0.07
    );

    xms(
      'Quadratus lumborum m. (' + sn + ')',
      'O: iliolumbar ligament and the iliac crest. I: twelfth rib and the transverse processes of L1-L4. A: fixes the twelfth rib for the diaphragm and bends the trunk sideways; acting on one side it raises the hip (hiking). N: anterior rami of T12-L3. Blood: lumbar + iliolumbar aa. Lies behind the kidney in the thoracolumbar fascia, and is crossed by the subcostal, iliohypogastric and ilioinguinal nerves.',
      [s * 0.3, 4.05, -0.18],
      [s * 0.26, 5.5, -0.2],
      0.085,
      0.028
    );

    xms(
      'Iliocostalis m. (' + sn + ')',
      'Lateral column of erector spinae (iliocostalis lumborum, thoracis, cervicis). O: common tendon from the sacrum, iliac crest and thoracolumbar fascia, plus the lower ribs. I: angles of the ribs and transverse processes of the cervical vertebrae. A: extends and laterally flexes the spine. N: dorsal rami of the spinal nerves. Blood: posterior intercostal + lumbar aa.',
      [s * 0.24, 4.05, -0.3],
      [s * 0.3, 6.9, -0.3],
      0.055,
      0.04
    );

    xms(
      'Longissimus m. (' + sn + ')',
      'Middle column of erector spinae (longissimus thoracis, cervicis, capitis). O: common erector spinae tendon from the sacrum, iliac crest and lumbar spinous processes. I: transverse processes of the thoracic and cervical vertebrae, the mastoid process. A: extends the spine and head, and laterally flexes. N: dorsal rami of the spinal nerves. Blood: posterior intercostal + lumbar aa.',
      [s * 0.15, 4.05, -0.31],
      [s * 0.17, 7.0, -0.31],
      0.06,
      0.05
    );

    xms(
      'Spinalis m. (' + sn + ')',
      'Most medial column of erector spinae (spinalis thoracis, cervicis, capitis). O: common erector spinae tendon and the spinous processes of the lower thoracic vertebrae. I: spinous processes of the upper thoracic and cervical vertebrae, and the occipital bone. A: extends the vertebral column. N: dorsal rami of the spinal nerves.',
      [s * 0.06, 4.4, -0.3],
      [s * 0.06, 7.05, -0.3],
      0.045,
      0.04
    );

    xms(
      'Semispinalis m. (' + sn + ')',
      'Superficial transversospinal muscle (semispinalis thoracis, cervicis, capitis). O: transverse processes of the thoracic vertebrae. I: spinous processes five or six segments above, and the occipital bone for the capitis part. A: extends the spine and head and turns the head to the opposite side. N: dorsal rami of the spinal nerves.',
      [s * 0.1, 4.6, -0.27],
      [s * 0.12, 7.0, -0.28],
      0.055,
      0.04
    );

    for (let k = 0; k < 6; k++) {
      const y = 4.2 + k * 0.2;
      slip(
        [[s * 0.11, y, -0.2], [s * 0.1, y + 0.1, -0.26], [s * 0.04, y + 0.18, -0.3]],
        0.018,
        'Rotatores m. (' + sn + ')',
        'Deepest layer of the transversospinal group: short rotatores breves and longi span one or two segments from a transverse process to the spinous process above. A: rotate and extend the segment, and carry the proprioceptive supply of the spine (dorsal rami).'
      );
      slip(
        [[s * 0.03, y, -0.3], [s * 0.03, y + 0.2, -0.3]],
        0.014,
        'Interspinalis m. (' + sn + ')',
        'Paired small muscles between the spinous processes of adjacent vertebrae, best developed in the cervical and lumbar spine. A: extend the segment. N: dorsal rami of the spinal nerves.'
      );
      slip(
        [[s * 0.1, y, -0.19], [s * 0.13, y + 0.2, -0.19]],
        0.013,
        'Intertransversarius m. (' + sn + ')',
        'Short muscles between adjacent transverse processes (medial and lateral slips in the lumbar spine). A: lateral flexion of the vertebral column and side-to-side stability of the segment. N: dorsal rami of the spinal nerves.'
      );
    }

    xms(
      'Serratus posterior inferior m. (' + sn + ')',
      'O: spinous processes of T11-L2 through the thoracolumbar fascia. I: lower border of ribs 9-12, lateral to their angles. A: pulls the lower ribs down and out in forced expiration and resists upward pull of the diaphragm. N: anterior rami of T9-T12 (intercostal + subcostal nerves). Blood: posterior intercostal aa. Forms the floor of the lumbar triangle with latissimus dorsi and external oblique.',
      [s * 0.1, 5.05, -0.3],
      [s * 0.42, 5.55, -0.16],
      0.1,
      0.02
    );
  });

  /* ------------------------------------------------------------------ *
   * 5. Arteries and veins
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    const sn = sideName(s);







    tb(G.vessels, [[s * 0.3, 3.48, 0.18], [s * 0.26, 3.85, 0.38], [s * 0.2, 4.1, 0.52]], ART, 0.008,
      'Superficial epigastric a. (' + sn + ')',
      '[Circulatory] Branch of the femoral artery in the femoral triangle; runs up in the superficial fascia to the umbilicus, where it anastomoses with the superior epigastric artery. It is the artery of the groin flap and can bleed heavily from a cut down the abdominal wall.');
    tb(G.vessels, [[s * 0.31, 3.47, 0.17], [s * 0.27, 3.84, 0.37], [s * 0.21, 4.09, 0.51]], VEIN, 0.007,
      'Superficial epigastric v. (' + sn + ')',
      '[Circulatory] Vein accompanying the superficial epigastric artery; drains upwards into the thoracoepigastric vein and downwards into the great saphenous vein through the saphenous opening.');



    tb(G.vessels, [[s * 0.09, 3.95, -0.1], [s * 0.09, 4.6, -0.13], [s * 0.08, 5.3, -0.16]], VEIN, 0.008,
      'Ascending lumbar v. (' + sn + ')',
      '[Circulatory] Longitudinal vein beside the vertebral bodies, running up from the common iliac vein to the azygos (right) or hemiazygos (left) vein. It connects the caval and azygos systems, is joined by the lumbar veins, and enlarges in portal hypertension and in inferior vena cava obstruction.');

    tb(G.vessels, [[s * 0.3, 4.98, -0.06], [s * 0.15, 5.0, -0.03], [s * 0.02, 5.0, -0.02]], VEIN, 0.007,
      'Suprarenal v. (' + sn + ')',
      '[Circulatory] The right suprarenal vein is short and drains straight into the inferior vena cava; the left joins the left renal vein after receiving the left inferior phrenic vein. This asymmetry matters in adrenal surgery and in left renal vein entrapment.');
  });

  /* Midline and single-sided vessels: built once, not once per side. */
  tb(G.vessels, [[0, 5.32, 0.03], [0.12, 5.36, 0.07], [0.28, 5.3, 0.1]], ART, 0.011,
    'Middle colic a.',
    '[Circulatory] First branch of the superior mesenteric artery; runs in the transverse mesocolon and divides into right and left branches that supply the transverse colon and anastomose with the right and left colic arteries (marginal artery of Drummond).');
  tb(G.vessels, [[0, 5.3, 0.02], [0.13, 5.34, 0.06], [0.28, 5.28, 0.09]], VEIN, 0.009,
    'Middle colic v.',
    '[Circulatory] Vein of the transverse colon running with the middle colic artery in the transverse mesocolon; drains into the superior mesenteric vein.');

  tb(G.vessels, [[0, 5.26, 0.02], [-0.18, 5.06, 0.06], [-0.36, 4.86, 0.1]], ART, 0.01,
    'Right colic a.',
    '[Circulatory] Branch of the superior mesenteric artery to the ascending colon. It is inconstant (absent in about a fifth of people, replaced by an ileocolic branch) and anastomoses with the ileocolic and middle colic arteries.');
  tb(G.vessels, [[0, 5.24, 0.01], [-0.19, 5.04, 0.05], [-0.36, 4.84, 0.09]], VEIN, 0.008,
    'Right colic v.',
    '[Circulatory] Vein of the ascending colon, draining with the right colic artery into the superior mesenteric vein.');

  tb(G.vessels, [[0, 5.18, 0.0], [0.18, 5.22, 0.0], [0.36, 5.14, 0.02]], ART, 0.01,
    'Left colic a.',
    '[Circulatory] Branch of the inferior mesenteric artery; divides into ascending and descending branches for the descending colon and anastomoses with the middle colic artery at the splenic flexure (watershed of Griffiths).');
  tb(G.vessels, [[0, 5.16, -0.01], [0.19, 5.2, 0.0], [0.36, 5.12, 0.01]], VEIN, 0.008,
    'Left colic v.',
    '[Circulatory] Vein of the descending colon; drains into the inferior mesenteric vein, which continues as the splenic vein behind the pancreas.');

  tb(G.vessels, [[0, 5.2, 0.02], [-0.2, 4.9, 0.06], [-0.38, 4.68, 0.1]], ART, 0.01,
    'Ileocolic a.',
    '[Circulatory] Lowest branch of the superior mesenteric artery; supplies the caecum, the appendix (through the appendicular artery in the mesoappendix) and the terminal ileum, and anastomoses with the right colic artery.');
  tb(G.vessels, [[0, 5.18, 0.01], [-0.21, 4.88, 0.05], [-0.38, 4.66, 0.09]], VEIN, 0.008,
    'Ileocolic v.',
    '[Circulatory] Vein of the caecum and terminal ileum; runs with the ileocolic artery to the superior mesenteric vein.');

  for (let k = 0; k < 4; k++) {
    tb(G.vessels, [[0, 5.24, 0.04], [0.1, 5.12 - k * 0.05, 0.08], [0.22, 5.0 - k * 0.06, 0.1]], ART, 0.007,
      'Jejunal aa.',
      '[Circulatory] Four to six jejunal branches from the left side of the superior mesenteric artery, running in the mesentery to the jejunum. Each divides into vasa recta; the long vasa recta and few arcades of the jejunum distinguish it from the ileum.');
    tb(G.vessels, [[0, 5.22, 0.03], [0.11, 5.1 - k * 0.05, 0.07], [0.22, 4.98 - k * 0.06, 0.09]], VEIN, 0.006,
      'Jejunal vv.',
      '[Circulatory] Jejunal tributaries of the superior mesenteric vein, draining the jejunum back to the portal vein.');
    tb(G.vessels, [[0, 5.16, 0.03], [-0.14, 4.86 - k * 0.05, 0.06], [-0.3, 4.7 - k * 0.05, 0.08]], ART, 0.006,
      'Ileal aa.',
      '[Circulatory] Ileal branches of the superior mesenteric artery. The ileum has short vasa recta and many arcades, a poorer blood supply than the jejunum, which is why it is more prone to ischaemia.');
    tb(G.vessels, [[0, 5.14, 0.02], [-0.15, 4.84 - k * 0.05, 0.05], [-0.3, 4.68 - k * 0.05, 0.07]], VEIN, 0.005,
      'Ileal vv.',
      '[Circulatory] Ileal tributaries of the superior mesenteric vein.');
  }

  for (let k = 0; k < 3; k++) {
    tb(G.vessels, [[0.34, 5.16 - k * 0.03, -0.02], [0.38, 5.24, 0.03], [0.4, 5.3 - k * 0.03, 0.07]], ART, 0.006,
      'Short gastric aa.',
      '[Circulatory] Five to seven short gastric branches of the splenic artery running in the gastrosplenic ligament to the fundus and upper body of the stomach; they are at risk in splenectomy and in fundoplication.');
    tb(G.vessels, [[0.34, 5.14 - k * 0.03, -0.03], [0.38, 5.22, 0.02], [0.4, 5.28 - k * 0.03, 0.06]], VEIN, 0.005,
      'Short gastric vv.',
      '[Circulatory] Short gastric veins draining the gastric fundus into the splenic vein; they join the left gastric vein at the oesophageal end.');
  }

  tb(G.vessels, [[0.06, 5.35, 0.1], [0.1, 5.1, 0.12], [0.14, 4.9, 0.1]], ART, 0.009,
    'Gastroduodenal a.',
    '[Circulatory] Branch of the common hepatic artery descending behind the first part of the duodenum, in front of the head of the pancreas. It gives the supraduodenal, posterior superior pancreaticoduodenal and right gastro-omental arteries, then divides into the superior pancreaticoduodenal and right gastro-omental; it is the classical source of bleeding in a posterior duodenal ulcer.');

  tb(G.vessels, [[0.16, 4.96, 0.06], [0.12, 4.8, 0.1], [0.08, 4.66, 0.1]], ART, 0.006,
    'Posterior pancreaticoduodenal a.',
    '[Circulatory] Superior and inferior posterior pancreaticoduodenal arcades between the gastroduodenal and superior mesenteric arteries. They supply the duodenum and the head of the pancreas and form the anastomotic channel that limits ischaemia when the coeliac trunk is occluded.');

  /* ------------------------------------------------------------------ *
   * 6. Nerves and plexuses
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    const sn = sideName(s);

    tb(G.nerves, [[s * 0.07, 5.25, -0.08], [s * 0.14, 4.8, -0.06], [s * 0.2, 4.2, 0.06], [s * 0.24, 3.75, 0.2]], NERVE, 0.008,
      'Genitofemoral nerve (' + sn + ')',
      '[Nervous] From the anterior rami of L1 and L2, piercing psoas major. Genital branch: through the inguinal canal to cremaster and scrotum/labium (cremasteric reflex). Femoral branch: under the inguinal ligament to skin of the femoral triangle. It is the nerve stretched in a lumbar sympathetic block.');

    const L1 = 5.35, L2 = 5.05, L3 = 4.75, L4 = 4.45;
    [
      [L1, 'First lumbar nerve', 'first'],
      [L2, 'Second lumbar nerve', 'second'],
      [L3, 'Third lumbar nerve', 'third'],
      [L4, 'Fourth lumbar nerve', 'fourth'],
    ].forEach(([y, label, ord]) => {
      tb(G.nerves, [[s * 0.02, y, -0.16], [s * 0.1, y - 0.01, -0.16], [s * 0.16, y - 0.03, -0.12]], NERVE, 0.007,
        label + ' (' + sn + ')',
        '[Nervous] Anterior ramus of the ' + ord + ' lumbar spinal nerve, formed in the intervertebral foramen and joining the lumbar plexus inside psoas major. It gives muscular branches, and its iliohypogastric, ilioinguinal and genitofemoral branches supply the lower abdominal wall and groin. The posterior ramus supplies the deep back muscles and the skin of the lumbar region.');
    });

    tb(G.nerves, [[s * 0.08, 5.08, -0.12], [s * 0.2, 4.7, -0.08], [s * 0.4, 4.15, -0.02], [s * 0.5, 3.9, 0.06]], NERVE, 0.007,
      'Lateral (femoral) cutaneous nerve (' + sn + ')',
      '[Nervous] From the posterior divisions of L2 and L3, running across iliacus under the inguinal ligament just medial to the anterior superior iliac spine. It supplies the skin of the lateral thigh. It is compressed in meralgia paraesthetica by tight belts, obesity or pregnancy.');
  });

  /* Aortic (abdominal) plexus: criss-crossing autonomic fibres on the aorta. */
  for (let k = 0; k < 5; k++) {
    const y = 4.35 + k * 0.22;
    tb(G.nerves, [[-0.07, y, -0.04], [0, y + 0.05, -0.05], [0.07, y, -0.04]], NERVE, 0.005,
      'Aortic plexus of nerves (abdominal aortic plexus)',
      '[Nervous] Autonomic network on the front of the abdominal aorta, formed by the coeliac, aorticorenal and superior hypogastric plexuses with the vagus and splanchnic nerves. Sympathetic fibres constrict the gut vessels and inhibit peristalsis; the plexus carries the pain fibres of the abdominal organs and of the abdominal aorta itself.');
  }
  mk(G.nerves, sp(0.05), NERVE, 0, 5.25, -0.04, 'Aortic plexus of nerves (abdominal aortic plexus)', '[Nervous] Coeliac part of the aortic plexus around the origin of the coeliac trunk (the solar plexus). Preganglionic sympathetic fibres from T5-T12 synapse here after travelling in the greater and lesser splanchnic nerves; it also receives the vagal trunks.');

  /* ------------------------------------------------------------------ *
   * 7. Lymphatics
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    for (let k = 0; k < 4; k++) {
      mk(G.vessels, sp(0.028), LYMPH, s * (0.08 + (k % 2) * 0.03), 4.45 + k * 0.16, -0.05 + (k % 2) * 0.02,
        'Lumbar lymph node (' + sideName(s) + ')',
        '[Lymphatic / immune] Left and right lumbar (para-aortic) nodes beside the aorta and inferior vena cava, draining the kidneys, ureters, gonads, posterior abdominal wall and lower limbs through the common iliac nodes. Their efferents form the lumbar trunks, which join the cisterna chyli and the thoracic duct.');
    }
    for (let k = 0; k < 4; k++) {
      mk(G.vessels, sp(0.024), LYMPH, s * (0.16 + (k % 2) * 0.05), 4.85 + k * 0.09, 0.05 + (k % 2) * 0.03,
        'Mesenteric lymph node (' + sideName(s) + ')',
        '[Lymphatic / immune] Jejunoileal nodes in the mesentery between the arcades and the gut wall, plus the superior mesenteric group at the root. They drain the small intestine, caecum, appendix and right colon; fat-laden efferent vessels make up the lacteals that carry absorbed fat to the cisterna chyli.');
    }
  });

  /* ------------------------------------------------------------------ *
   * 8. Other structures of the abdominal sections
   * ------------------------------------------------------------------ */
  tb(G.organs, [[0.1, 5.16, 0.0], [-0.05, 4.9, 0.04], [-0.2, 4.62, 0.08], [-0.32, 4.4, 0.1]], SEROUS, 0.014,
    'Radix mesentery (root of mesentery)',
    '[Digestive] Narrow attachment of the mesentery, about 15 cm long, running obliquely from the duodenojejunal flexure at L2 down to the right iliac fossa. It carries the superior mesenteric vessels, lymph nodes and autonomic nerves, and its line is the axis around which the small bowel can twist (volvulus).');

  SIDES.forEach((s) => {
    mk(G.bones, sp(0.022), 0xe9e2cf, s * 0.1, 4.78, -0.17, 'Mamillary process (' + sideName(s) + ')',
      '[Irregular bone] Small rounded tubercle on the posterior edge of the superior articular process of each lumbar vertebra (L1-L5), and on the thoracic vertebrae. It gives attachment to the mamillo-accessory ligament and to the multifidus and rotatores muscles, and it marks the level of the intervertebral foramen.');
  });

  tb(G.organs, [[0, 4.95, -0.18], [0, 4.4, -0.17], [0, 3.9, -0.16], [0, 3.3, -0.15]], 0xf3e8c8, 0.006,
    'Filum terminale',
    '[Nervous] Slender filament of pia mater continuing from the conus medullaris at L1-L2 to the coccyx, 20 cm long. The upper part (internum) lies in the dural sac, the lower part (externum) is tethered to the coccyx. It anchors the spinal cord and is divided in the operation for a tethered cord.');

  tb(G.organs, [[0.0, 5.06, 0.02], [-0.06, 5.14, -0.01], [-0.12, 5.2, -0.02]], 0xd6c7a4, 0.007,
    'Ligamentum venosum',
    '[Digestive] Fibrous remnant of the fetal ductus venosus in the fissure on the visceral surface of the liver, between the caudate lobe and the left lobe. In the fetus it shunts oxygen-rich umbilical blood from the left branch of the portal vein straight to the inferior vena cava.');

  blob(G.organs, SEROUS, 0.26, 4.96, 0.06, 0.2, 0.16, 0.1,
    'Omental bursa / epiploic foramen (of Winslow)',
    '[Digestive] The lesser sac: a peritoneal space behind the stomach and the lesser omentum, in front of the pancreas and left kidney. It communicates with the greater sac through the epiploic foramen, bounded in front by the hepatoduodenal ligament (portal vein, hepatic artery, bile duct), behind by the inferior vena cava, above by the caudate lobe and below by the first part of the duodenum.',
    0.3);

  sheet(G.organs, 0.3, 0.5, 0xb9a888, -0.1, 5.02, 0.3,
    'Hepatic fissure',
    '[Digestive] Grooves on the liver surface: the fissure for the ligamentum teres and the fissure for the ligamentum venosum separate the left lobe from the quadrate and caudate lobes on the visceral surface; the main portal fissure carries the middle hepatic vein and separates right from left liver (Cantlie line).',
    [0, 0, 0.3], 0.28);

  tb(G.organs, [[0.16, 5.2, 0.06], [0.12, 5.14, 0.1], [0.06, 5.06, 0.12], [0.0, 4.98, 0.12]], 0xe3a583, 0.032,
    'Duodenal-jejunal flexure',
    '[Digestive] Fixed bend where the duodenum becomes the jejunum, to the left of L2, held by the suspensory muscle of the duodenum (ligament of Treitz) and the duodenojejunal fold. It is the landmark that separates upper from lower gastrointestinal bleeding and the starting point of the root of the mesentery.');

  /* ------------------------------------------------------------------ *
   * 9. Structures that existed only as a name in the text
   *    (mentioned in a description, but never built as a part)
   * ------------------------------------------------------------------ */
  SIDES.forEach((s) => {
    const sn = sideName(s);

    xms(
      'Iliopsoas m. (' + sn + ')',
      'Iliacus (iliac fossa and inner ilium to the lesser trochanter) fused with psoas major into one tendon on the lesser trochanter, with the iliopsoas bursa between tendon and hip joint. A: the most powerful flexor of the hip and a postural muscle that holds the lumbar spine. N: femoral nerve to iliacus, anterior rami of L1-L3 to psoas. Blood: iliolumbar + medial circumflex femoral aa.',
      [s * 0.34, 4.05, 0.04],
      [s * 0.24, 3.46, 0.08],
      0.06,
      0.05
    );


    tb(G.vessels, [[0, 4.72, -0.06], [s * 0.08, 4.3, -0.02], [s * 0.12, 3.8, 0.06], [s * 0.13, 3.45, 0.1]], ART, 0.008,
      'Gonadal a. (' + sn + ')',
      '[Circulatory] Gonadal (testicular or ovarian) artery from the abdominal aorta at L2, descending on psoas major, crossing the ureter and the external iliac vessels to reach the deep inguinal ring (male) or the suspensory ligament of the ovary (female). It is a long, thin, tortuous artery that arises during the descent of the gonad, which is why the testis drains to para-aortic nodes.');
    tb(G.vessels, [[0, 4.7, -0.07], [s * 0.09, 4.28, -0.03], [s * 0.13, 3.78, 0.05], [s * 0.14, 3.44, 0.09]], VEIN, 0.007,
      'Gonadal v. (' + sn + ')',
      '[Circulatory] The right gonadal vein drains into the inferior vena cava at an acute angle; the left drains into the left renal vein at a right angle, which is why left-sided varicocele is far more common.');

    tb(G.vessels, [[s * 0.13, 5.66, 0.1], [s * 0.38, 5.6, 0.05], [s * 0.6, 5.5, -0.05]], ART, 0.007,
      'Intercostal a. (' + sn + ')',
      '[Circulatory] Posterior intercostal arteries run in the costal groove under the lower border of each rib, between the internal and innermost intercostal muscles. They arise from the thoracic aorta (lower six) or the subcostal artery, and give a collateral branch and a lateral cutaneous branch; a chest drain or thoracocentesis is placed above a rib to avoid them.');
    tb(G.vessels, [[s * 0.13, 5.63, 0.1], [s * 0.38, 5.57, 0.05], [s * 0.6, 5.47, -0.05]], VEIN, 0.007,
      'Intercostal v. (' + sn + ')',
      '[Circulatory] Posterior intercostal veins lie above the artery in the costal groove and drain into the azygos system on the right and the hemiazygos system on the left.');

    tb(G.nerves, [[s * 0.12, 5.6, 0.1], [s * 0.37, 5.54, 0.05], [s * 0.59, 5.44, -0.05]], NERVE, 0.006,
      'Intercostal nerve (' + sn + ')',
      '[Nervous] Anterior ramus of a thoracic spinal nerve, running below the intercostal artery in the costal groove. It supplies the intercostal and transversus thoracis muscles, the parietal pleura and, through its lateral and anterior cutaneous branches, a strip of skin. T7-T11 continue as the thoracoabdominal nerves to the abdominal wall.');

    tb(G.nerves, [[s * 0.1, 5.32, -0.12], [s * 0.3, 5.26, -0.1], [s * 0.5, 5.2, -0.04]], NERVE, 0.006,
      'Subcostal nerve, T12 (' + sn + ')',
      '[Nervous] Anterior ramus of T12, running below the twelfth rib with the subcostal vessels. It supplies the lower intercostal and abdominal wall muscles and the skin of the suprapubic region, and it communicates with the iliohypogastric nerve; it is the lowest thoracic nerve and the one irritated in a twelfth-rib fracture.');

    for (let k = 0; k < 3; k++) {
      const y = 5.85 - k * 0.17;
      slip(
        [[s * 0.42, y, 0.06], [s * 0.5, y - 0.1, 0.0], [s * 0.58, y - 0.17, -0.06]],
        0.022,
        'Intercostal mm. (' + sn + ')',
        'External, internal and innermost intercostal muscles fill each intercostal space. External fibres run downwards and forwards and elevate the ribs in inspiration; internal and innermost fibres run downwards and backwards and depress the ribs in forced expiration. N: intercostal nerves; blood: intercostal vessels.'
      );
    }

    xms(
      'Multifidus m. (' + sn + ')',
      'O: transverse processes, mamillary processes and articular processes of the vertebrae, and the sacrum. I: spinous processes two to four segments above, in a series of overlapping bundles. A: segmental extension, side bending and rotation of the spine; the lumbar part is a key stabiliser of the lower back. N: dorsal rami of the spinal nerves. Blood: lumbar + posterior intercostal aa.',
      [s * 0.07, 3.85, -0.26],
      [s * 0.09, 6.5, -0.27],
      0.05,
      0.04
    );

    mk(G.bones, new T.TorusGeometry(0.085, 0.018, 8, 20, Math.PI * 1.2), 0xe9e2cf, 0, 4.45, -0.16,
      'Vertebral arch, L4 (' + sn + ')',
      '[Irregular bone] The neural arch of the fourth lumbar vertebra: two pedicles, two laminae, and the transverse, articular and spinous processes. With the back of the vertebral body it forms the vertebral foramen, which holds the thecal sac and the cauda equina at this level; its fracture is a component of a burst fracture.',
      { r: [Math.PI / 2, 0, 1.4] });

    tb(G.vessels, [[s * 0.01, 4.5, -0.09], [s * 0.03, 4.45, -0.09], [s * 0.05, 4.4, -0.09]], 0x2f6fe0, 0.006,
      'Basivertebral v. (' + sideName(s) + ')',
      '[Circulatory] A large horizontal vein inside each vertebral body, draining the marrow through a foramen on the posterior surface into the internal vertebral venous plexus. These valveless veins are a route for metastasis of prostate, breast and lung cancer to the spine, and for the spread of pelvic infection.');

    blob(G.organs, FAT, s * 0.3, 4.5, -0.2, 0.19, 0.24, 0.15,
      'Perirenal fat (' + sideName(s) + ')',
      '[Adipose tissue] Fat capsule between the fibrous capsule of the kidney and the renal fascia (perinephric fat). It cushions the kidney against the diaphragm and the posterior abdominal wall, and it is the plane opened in a perinephric abscess or in a loin approach to the kidney.',
      0.42);

    blob(G.organs, 0xe8d9a8, s * 0.3, 4.5, -0.19, 0.06, 0.08, 0.05,
      'Renal sinus (' + sideName(s) + ')',
      '[Urinary] Fat-filled space inside the kidney, continuous with the perirenal fat through the renal hilum. It holds the renal pelvis, the calyces, the renal vessels and lymphatics; its fat makes the collecting system visible on a CT scan.',
      0.5);

    tb(G.vessels, [[s * 0.28, 4.55, -0.16], [s * 0.16, 4.62, -0.14], [s * 0.02, 4.68, -0.1], [-s * 0.02, 4.7, -0.06]], VEIN, 0.009,
      'Retroaortic left renal vein (var.) (' + sideName(s) + ')',
      '[Circulatory] Common variant in which the left renal vein passes behind the abdominal aorta instead of in front of it. It matters in aortic surgery, in renal vein catheterisation and in interpreting a CT of the left kidney; the normal left renal vein crosses in front of the aorta and is compressed between aorta and superior mesenteric artery (nutcracker phenomenon).');

  });

  mk(G.organs, new T.ConeGeometry(0.05, 0.16, 12), 0xf3e8c8, 0, 4.9, -0.18,
    'Conus medullaris',
    '[Nervous] The tapered lower end of the spinal cord at L1-L2 in the adult, where the sacral segments end and the cauda equina begins. A lumbar puncture is done below it (L3-L4 or L4-L5) so the needle does not enter the cord.');

  tb(G.organs, [[0, 4.86, -0.18], [0, 4.2, -0.17], [0, 3.6, -0.16]], 0xf3e8c8, 0.035,
    'Theca and nerve roots (cauda equina)',
    '[Nervous] The dural (thecal) sac and the lumbar and sacral nerve roots that float in CSF inside it below the conus medullaris. Epidural anaesthesia works outside the theca, spinal anaesthesia inside it. The sac ends at S2.');

  mk(G.organs, sp(0.045), 0xd6b48c, 0, 4.12, -0.02, 'Sacral promontory',
    '[Irregular bone] The forward-projecting upper border of the first sacral vertebra, and the landmark where the lumbar spine becomes the sacrum. It marks the back of the pelvic inlet, is the point measured in pelvimetry, and is a laparoscopic landmark for presacral dissection.',
    { s: [1.5, 0.9, 0.8] });

  SIDES.forEach((s) => {
    const sn = sideName(s);


    for (let k = 0; k < 3; k++) {
      mk(G.vessels, sp(0.022), LYMPH, s * 0.36, 4.6 + k * 0.06, 0.13 + (k % 2) * 0.03,
        'Lymph node, mesocolic (' + sn + ')',
        '[Lymphatic / immune] Paracolic and mesocolic lymph nodes along the colon wall and its mesocolon, between the epiploic appendages and the marginal artery. They drain the colon segment by segment, and the length of the colon supplied by the vessels between the primary node and the high ligation is what a cancer operation removes.');
    }
  });

  /* Midline structures that were inside the side loop: built once. */
  {
    const colonPath = [
      [-0.45, 3.5, 0.15], [-0.5, 4.0, 0.15], [-0.5, 4.5, 0.15],
      [-0.25, 4.38, 0.2], [0.25, 4.38, 0.2], [0.5, 4.5, 0.15],
      [0.5, 4.0, 0.12], [0.45, 3.5, 0.1],
    ];
    [
      { dx: 0, dz: 0.062, name: 'mesocolic' },
      { dx: 0.03, dz: 0, name: 'free' },
      { dx: -0.03, dz: -0.02, name: 'omental' },
    ].forEach((band) => {
      tb(G.organs, colonPath.map((q) => [q[0] + band.dx, q[1], q[2] + band.dz]), 0xd8b48a, 0.008,
        'Tenia coli',
        '[Digestive] The three flat longitudinal muscle bands of the caecum and colon (' + band.name + ' band): mesocolic, free and omental. They are shorter than the gut wall, so they gather it into haustra; at the appendix the three bands converge and give the appendix its own longitudinal muscle.');
    });
  }

  tb(G.organs, [[0, 4.9, -0.06], [0, 5.3, -0.1], [0, 5.9, -0.13], [0, 6.6, -0.14]], 0xbfd98a, 0.009,
    'Thoracic duct',
    '[Lymphatic / immune] The largest lymphatic vessel, about 45 cm long. It begins as the cisterna chyli at L1-L2 behind the aorta, ascends through the aortic opening of the diaphragm to the left of the oesophagus, and ends in the left brachiocephalic vein. It drains the whole body except the right upper quadrant; injury during neck or chest surgery causes a chylous leak.');

  sheet(G.organs, 0.2, 0.14, SEROUS, 0, 3.34, 0.14,
    'Vesicouterine pouch',
    '[Digestive] Shallow peritoneal reflection between the bladder in front and the uterus behind. The peritoneum is reflected off the bladder onto the uterus, so the pouch is empty unless the bladder is full, and it is the plane opened at caesarean section before the lower uterine segment.',
    null, 0.4);

  sheet(G.organs, 0.2, 0.16, SEROUS, 0, 3.18, -0.02,
    'Rectouterine pouch and fold',
    '[Digestive] The pouch of Douglas, between the uterus and the rectum, with the rectouterine folds carrying the uterosacral ligaments. It is the lowest point of the peritoneal cavity when standing, so free fluid and blood collect here, and it is reached through the posterior fornix for a needle biopsy.',
    null, 0.4);

  /* jejunum: the named upper segment of the small bowel, coiled in the left upper quadrant */
  {
    const pts = [];
    for (let k = 0; k <= 26; k++) {
      const u = k / 26;
      pts.push([
        0.06 + 0.24 * u + 0.06 * Math.sin(u * 9),
        4.66 + 0.3 * Math.sin(u * 6.2) * 0.5,
        0.1 + 0.1 * Math.cos(u * 7),
      ]);
    }
    tb(G.organs, pts, 0xe3a583, 0.045,
      'Jejunum',
      '[Digestive] Upper two fifths of the small intestine, about 2.5 m long, mostly in the left upper quadrant. Thick wall, tall circular folds, long vasa recta and few arcades distinguish it from the ileum. Main site of absorption of carbohydrate and protein, and the site the duodenojejunal flexure starts.');
  }

  mk(G.organs, new T.TorusGeometry(0.045, 0.012, 8, 20), 0xd6b48c, 0, 4.12, 0.6, 'Umbilicus',
    '[General anatomy] The scar of the umbilical cord, at the level of the L3-L4 disc in the adult. It is a weak point in the abdominal wall (umbilical hernia), the meeting point of the four quadrants, and the surface landmark for the dermatome T10 and for the portal-systemic anastomosis of the paraumbilical veins.',
    { r: [0, 0, 0] });

  /* everything is built: repaint so layer, opacity and focus state match the rest */
  A.refresh?.();
})();
