/* Names and study notes for the standalone GLB models. Keys are mesh names with _b and _N suffixes removed. */
window.ORGAN_DATA = {
  kidney: {
    title: 'Kidney',
    model: 'models/kidney.glb',
    flip: false,
    dir: [-0.18, 0.1, -1],
    order: ['capsule', 'capsule_rim', 'cortex', 'pyramid', 'papilla', 'calyx', 'renal_sinus', 'renal_pelvis', 'speckle', 'renal_artery', 'renal_vein', 'ureter'],
    parts: {
      capsule: ['Renal capsule', 'Thin, tough fibrous layer that wraps the kidney and gives it its smooth outline. It peels off easily in a healthy kidney.'],
      capsule_rim: ['Capsule (cut edge)', 'The cut edge of the renal capsule, shown where the kidney is sectioned.'],
      cortex: ['Renal cortex', 'Outer part of the kidney under the capsule. It holds the glomeruli and the first parts of the tubules, where blood is filtered.'],
      pyramid: ['Medullary pyramid', 'Cone-shaped wedge of the inner kidney made of loops of Henle and collecting ducts. It gives the medulla its striped look.'],
      papilla: ['Renal papilla', 'Tip of a pyramid. Urine drips from here into a minor calyx.'],
      calyx: ['Minor calyx', 'Small cup that catches urine from one papilla. Several minor calyces join to form a major calyx.'],
      renal_sinus: ['Renal sinus', 'Fat-filled space on the medial side of the kidney that holds the pelvis, calyces and the renal vessels.'],
      renal_pelvis: ['Renal pelvis (major calyx)', 'Funnel that gathers urine from the calyces and drains it into the ureter.'],
      speckle: ['Cortical speckles', 'Small dots drawn in the cortex to suggest the renal corpuscles. The count and positions are schematic.'],
      renal_artery: ['Renal artery', 'Branch of the abdominal aorta that brings blood to the kidney. The kidneys receive about a fifth of cardiac output.'],
      renal_vein: ['Renal vein', 'Carries filtered blood from the kidney to the inferior vena cava. The left vein is longer than the right.'],
      ureter: ['Ureter', 'Muscular tube that carries urine from the renal pelvis to the bladder.']
    },
    toggles: [{ id: 'capsule', label: 'Hide capsule', hide: ['capsule'] }]
  },
  gallbladder: {
    title: 'Gallbladder and bile ducts',
    model: 'models/gallbladder.glb',
    flip: true,
    dir: [-0.18, 0.1, -1],
    order: ['serosa', 'serosa_rim', 'muscularis', 'lamina_propria', 'epithelium', 'lumen', 'neck_rim', 'gallstone', 'cystic_duct', 'common_hepatic_duct', 'right_hepatic_duct', 'left_hepatic_duct', 'common_bile_duct', 'pancreatic_duct'],
    parts: {
      serosa: ['Serosa', 'Outer covering of the free surface of the gallbladder. The side against the liver has no serosa.'],
      serosa_rim: ['Serosa (wall)', 'Cut edge of the serosa in the sectioned wall.'],
      muscularis: ['Muscularis', 'Thin layer of smooth muscle. It contracts when cholecystokinin is released after a fatty meal.'],
      lamina_propria: ['Lamina propria', 'Loose connective tissue under the lining. The gallbladder has no submucosa.'],
      epithelium: ['Epithelium', 'Tall columnar lining that absorbs water and concentrates bile.'],
      lumen: ['Lumen (cavity)', 'Cavity that stores bile, about 30 to 50 mL.'],
      neck_rim: ['Neck', 'Narrow end of the gallbladder that leads into the cystic duct.'],
      gallstone: ['Gallstones', 'Hard deposits of cholesterol or bile pigment that form in the lumen. They can block the cystic duct and cause pain.'],
      cystic_duct: ['Cystic duct', 'Duct from the gallbladder neck. It joins the common hepatic duct to form the common bile duct.'],
      common_hepatic_duct: ['Common hepatic duct', 'Formed by the right and left hepatic ducts. It carries bile out of the liver.'],
      right_hepatic_duct: ['Right hepatic duct', 'Drains bile from the right lobe of the liver.'],
      left_hepatic_duct: ['Left hepatic duct', 'Drains bile from the left lobe of the liver.'],
      common_bile_duct: ['Common bile duct', 'Carries bile to the duodenum. It usually joins the pancreatic duct at the hepatopancreatic ampulla.'],
      pancreatic_duct: ['Pancreatic duct', 'Carries pancreatic juice to the duodenum, often through the same opening as the bile duct.']
    },
    toggles: [{ id: 'wall', label: 'Hide outer wall', hide: ['serosa', 'serosa_rim'] }]
  },
  femur: {
    title: 'Femur',
    model: 'models/femur.glb',
    flip: false,
    dir: [-0.18, 0.1, -1],
    order: ['head', 'fovea', 'neck', 'greater_trochanter', 'lesser_trochanter', 'shaft', 'linea_aspera', 'medial_condyle', 'lateral_condyle', 'medial_epicondyle', 'lateral_epicondyle', 'sec_compact', 'sec_marrow', 'sec_trabecular', 'sec_cartilage'],
    section: true,
    parts: {
      head: ['Head of femur', 'Rounded top of the femur that fits into the acetabulum to form the hip joint.'],
      fovea: ['Fovea capitis', 'Small pit on the head where the ligament of the head of the femur attaches.'],
      neck: ['Neck of femur', 'Narrow part between the head and the shaft. It is the commonest site of hip fracture in older people.'],
      greater_trochanter: ['Greater trochanter', 'Large bump at the top and outside of the femur. The gluteus medius and minimus attach here.'],
      lesser_trochanter: ['Lesser trochanter', 'Smaller bump on the back and inside of the femur. The iliopsoas tendon attaches here.'],
      shaft: ['Shaft (body)', 'Long, slightly bowed middle part of the femur. It is the strongest and longest bone in the body.'],
      linea_aspera: ['Linea aspera', 'Rough ridge along the back of the shaft that gives attachment to the adductors and the vasti.'],
      medial_condyle: ['Medial condyle', 'Inner rounded end of the femur that rests on the tibia at the knee.'],
      lateral_condyle: ['Lateral condyle', 'Outer rounded end of the femur that rests on the tibia at the knee.'],
      medial_epicondyle: ['Medial epicondyle', 'Bump above the medial condyle where the medial collateral ligament attaches.'],
      lateral_epicondyle: ['Lateral epicondyle', 'Bump above the lateral condyle where the lateral collateral ligament attaches.'],
      sec_compact: ['Compact bone', 'Dense outer layer of the shaft. It is thick in the middle and thin at the ends.'],
      sec_marrow: ['Marrow cavity', 'Hollow centre of the shaft filled with bone marrow.'],
      sec_trabecular: ['Trabecular bone', 'Spongy bone at the ends of the femur. Its struts line up along the stress lines of the hip and knee.'],
      sec_cartilage: ['Articular cartilage', 'Smooth cartilage that covers the joint surfaces at the hip and knee.']
    }
  }
};
/* Single-bone models. Key = file stem. [title, bone class, note] */
window.BONE_DATA = {
  humerus: ['Humerus', 'Long bone', 'Bone of the upper arm. Its head fits the shoulder socket and its lower end forms the elbow with the radius and ulna.'],
  radius: ['Radius', 'Long bone', 'Lateral bone of the forearm. It rotates around the ulna in pronation and supination.'],
  ulna: ['Ulna', 'Long bone', 'Medial bone of the forearm. Its olecranon forms the point of the elbow.'],
  tibia: ['Tibia', 'Long bone', 'Shin bone. It carries body weight from the knee to the ankle.'],
  fibula: ['Fibula', 'Long bone', 'Slender lateral bone of the leg. It carries little weight but anchors muscles and forms the outer ankle.'],
  patella: ['Patella', 'Sesamoid bone', 'Kneecap, a sesamoid bone inside the quadriceps tendon. It improves the leverage of the quadriceps.'],
  clavicle: ['Clavicle', 'Long bone', 'Collarbone. It links the arm to the trunk and is the most often broken bone in the shoulder girdle.'],
  sacrum: ['Sacrum', 'Irregular bone', 'Five fused vertebrae that form the back of the pelvis and join the hip bones at the sacroiliac joints.'],
  coccyx: ['Coccyx', 'Irregular bone', 'Tailbone made of three to five small fused vertebrae at the bottom of the spine.'],
  sternum: ['Sternum', 'Flat bone', 'Breastbone in the middle of the chest. It has a manubrium, a body and a xiphoid process, and the costal cartilages attach to it.'],
  hyoid: ['Hyoid bone', 'Irregular bone', 'U-shaped bone in the neck that does not touch any other bone. It supports the tongue and the larynx.'],
  mandible: ['Mandible', 'Irregular bone', 'Lower jaw. It is the only movable bone of the skull and carries the lower teeth.'],
  hip_bone: ['Hip bone', 'Flat bone', 'Formed by the ilium, ischium and pubis fused around the acetabulum. Two hip bones and the sacrum make the pelvis.'],
  rib: ['Rib', 'Flat bone', 'Curved bone of the chest wall. It has a head, neck and tubercle at the back and a shaft that curves round to the front.'],
  carpals: ['Carpal bones', 'Short bones', 'Eight small bones of the wrist in two rows. They give the hand a wide range of movement.'],
  metacarpal: ['Metacarpal', 'Long bone', 'One of five bones of the palm. Each has a base, a shaft and a head that forms a knuckle.'],
  phalanx: ['Phalanx of the hand', 'Long bone', 'Finger bone. Each finger has three phalanges (proximal, middle, distal) and the thumb has two.'],
  foot_proximal_phalanx: ['Phalanx of the foot', 'Long bone', 'Toe bone. Each toe has three phalanges, except the big toe, which has two.'],
  tarsals: ['Tarsal bones', 'Short bones', 'Seven bones of the ankle and back of the foot: talus, calcaneus, navicular, cuboid and three cuneiforms.'],
  metatarsal: ['Metatarsal', 'Long bone', 'One of five bones in the middle of the foot. Together they form the arches of the foot.'],
  cervical_vertebra: ['Cervical vertebra', 'Irregular bone', 'Vertebra of the neck. It has a small body, a split spinous process and holes in the transverse processes for the vertebral artery.'],
  thoracic_vertebra: ['Thoracic vertebra', 'Irregular bone', 'Vertebra of the chest. It has facets for the ribs and a long spinous process that points downward.'],
  lumbar_vertebra: ['Lumbar vertebra', 'Irregular bone', 'Large vertebra of the lower back. It has a thick body and carries most of the weight of the trunk.']
};
