MALE REPRODUCTIVE PATCH (other code unchanged)

Option A (simple): replace the repository's public/human-atlas-3d.html with this file.
Option B (split): run python3 apply_patch.py public/human-atlas-3d.html
  -> creates human-atlas-3d.patched.html and leaves the original unchanged.

Changes (four locations):
 1. parts/01-male-gross.js: male block in the gross scene (prostate, seminal vesicle, ampulla,
    ejaculatory duct, vas deferens, epididymis, bulb + crura, translucent penis, glans).
    Bug fix: paint() reset tunica/scrotal opacity to opaque spheres; opacity is now stored
    in userData.op.
 2. parts/02-male-cutaway.js: new maleRepDV() anterior plate:
    bladder + ureters, SV, ampulla, ejaculatory duct, prostate zones, bulbourethral glands,
    perineal membrane, bulb, crura, corpora cavernosa + spongiosum + urethra + glans,
    testis + epididymis + vas + cord, 15 labels.
 3. Add |Ejaculatory|testicular artery to the routing regex (one line).
 4. Change the cutaway title from sagittal to anterior educational plate (one line).
Keep mesh names unchanged to preserve routing. Micro codes rt and rp remain the same.

EYE PATCH v7 (includes male and spine patches)

Option A (simple): replace the human-atlas-3d.html files in public/ and gh-pages.
Option B (split): run python3 apply_eye_patch.py public/human-atlas-3d.html
  -> human-atlas-3d.eye.html
  (adds code and leaves the old eye code unchanged; wraps openDV for the Eye mesh).

Files:
 05-eye-core-root.js : nested navigation (EYX), Light toggle, root scene (OFF = external view, ON = cross-section + rays)
 06-eye-anterior.js  : cornea > stroma | iris > light reflex | lens > aqueous (glaucoma)
 07-eye-retina.js    : retina > rod > cascade | retina > ON/OFF | fundus (blind spot) > visual pathway
 08-eye-orbit.js     : extraocular muscles + nerves > orbit bones

Workflow: select a part, choose "Open inside" on the info card to open the next level. The X button returns one level.
JAW + BRAIN PATCH v8 (includes male, spine, and eye patches)

Option A: replace the human-atlas-3d.html files in public/ and gh-pages.
Option B: run python3 apply_jaw_brain_patch.py public/human-atlas-3d.html -> human-atlas-3d.v8.html

1. 09-jaw-gross.js : mandible (body, alveolar process, angle, ramus, coronoid, condyle, chin). TMJ hotspots cover both condyles.
2. 10-jaw-detail.js: Mandible opens Kenhub-style landmarks (13 parts). TMJ opens a sagittal cross-section:
   fossa + eminence, condyle, disc (3 regions), 2 compartments, bilaminar zone, capsule, ligaments, lateral pterygoid, muscles, nerve.
   Buttons: Mouth open/closed, Disc normal/displaced.
3. 11-brain-slices.js: Cerebrum/Cerebellum/Brainstem open brain cross-sections: axial (2 levels), sagittal, coronal + MRI (T1) toggle.
REPRODUCTIVE + SEXUAL HEALTH PATCH v9 (includes male, spine, eye, and jaw/brain patches)

Option A: replace the human-atlas-3d.html files in public/ and gh-pages.
         Copy svg/favicon.svg to public/favicon.svg.
Option B: run python3 apply_repro_patch.py public/human-atlas-3d.html -> human-atlas-3d.v9.html

Nodes (tree):
 Female: frepro (Book <-> anatomical model) > uterus (3 layers + cycle phase) | ovary (follicles + ovulation) | tube (egg + sperm journey, implantation)
 Male:   mrepro (side view, flaccid/erect, sperm path) > testis (cross-section) > sgenesis (sperm formation) > sperm | penis (cross-section + erection) | prostate (zones, BPH, TURP)
 Health information hub (sexed): cycle | ipill (effectiveness by timing) | hiv > hivlife | mmyth (masturbation myths + hormones) | sgenesis
Routing: male/female reproductive mesh names (testis, penis, prostate, uterus, ovary, tube, cervix...) open their corresponding nodes.
SVG: favicon.svg + book-female-coronal.svg + book-male-sagittal.svg (labelled textbook-style diagrams).
Educational content; consult a doctor for medical decisions.
