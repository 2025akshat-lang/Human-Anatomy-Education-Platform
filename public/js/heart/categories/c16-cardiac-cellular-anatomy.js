/* Human Atlas - HEART category 16: Cardiac cellular anatomy. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c16: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h16-cardiomyocytes","status":"i","info":"The muscle cells of the heart, branched and joined end to end, containing myofibrils that shorten to pump blood.","tags":["cell","muscle"]},
{"id":"h16-contractile-cardiomyocytes","status":"i","info":"The working muscle cells of the atria and ventricles that generate force; most of the heart's muscle cells are of this type.","tags":["cell","muscle"],"parent":"h16-cardiomyocytes"},
{"id":"h16-atrial-cardiomyocytes","status":"i","info":"Muscle cells of the atrial walls, smaller and more irregular than ventricular cells; some of them make atrial natriuretic peptide.","tags":["cell","atrium"],"parent":"h16-contractile-cardiomyocytes"},
{"id":"h16-ventricular-cardiomyocytes","status":"i","info":"Muscle cells of the ventricular walls, larger and more regularly arranged than atrial cells, producing the main pumping force.","tags":["cell","ventricle"],"parent":"h16-contractile-cardiomyocytes"},
{"id":"h16-pacemaker-cells","status":"i","info":"Small specialised cells of the sinuatrial node that set the heart rate by producing impulses on their own.","tags":["cell","conduction"]},
{"id":"h16-conducting-cells","status":"i","info":"Cells of the AV node, bundle branches and Purkinje fibres that carry impulses; they are larger and paler than working muscle cells.","tags":["cell","conduction"]},
{"id":"h16-intercalated-discs","status":"i","info":"The junctions between neighbouring cardiomyocytes, crossing their ends and holding them together while allowing rapid impulse spread.","tags":["cell","junction"],"parent":"h16-cardiomyocytes"},
{"id":"h16-fascia-adherens","status":"i","info":"A junction inside intercalated discs that anchors actin filaments of one cell to the next, so force is passed along.","tags":["cell","junction"],"parent":"h16-intercalated-discs"},
{"id":"h16-desmosomes","status":"i","info":"Strong junctions in the intercalated discs that hold cardiomyocytes together when the heart contracts.","tags":["cell","junction"],"parent":"h16-intercalated-discs"},
{"id":"h16-gap-junctions","status":"i","info":"Small channels in intercalated discs that let ions pass between cardiomyocytes, so the cells behave as one electrical unit.","tags":["cell","junction"],"parent":"h16-intercalated-discs"},
{"id":"h16-sarcolemma","status":"i","info":"The thin membrane covering a cardiomyocyte, with inward extensions that bring the impulse into the cell.","tags":["cell","membrane"],"parent":"h16-cardiomyocytes"},
{"id":"h16-sarcoplasm","status":"i","info":"The cytoplasm of a muscle cell, containing myofibrils, mitochondria, sarcoplasmic reticulum and glycogen.","tags":["cell","cytoplasm"],"parent":"h16-cardiomyocytes"},
{"id":"h16-sarcoplasmic-reticulum","status":"i","info":"A membrane network inside the cardiomyocyte that stores calcium and releases it during each beat.","tags":["cell","organelle"],"parent":"h16-cardiomyocytes"},
{"id":"h16-t-tubules","status":"i","info":"Tubular inpouchings of the sarcolemma that carry the electrical signal deep into the cardiomyocyte.","tags":["cell","membrane"],"parent":"h16-sarcolemma"},
{"id":"h16-terminal-cisternae","status":"i","info":"The widened ends of the sarcoplasmic reticulum that store calcium and lie close to the T-tubules.","tags":["cell","organelle"],"parent":"h16-sarcoplasmic-reticulum"},
{"id":"h16-mitochondria","status":"i","info":"Energy-producing organelles in cardiomyocytes; they are very numerous because heart muscle works continuously.","tags":["cell","organelle"],"parent":"h16-cardiomyocytes"},
{"id":"h16-myofibrils","status":"i","info":"Long bundles of contractile filaments inside cardiomyocytes, arranged in repeating units called sarcomeres.","tags":["cell","contractile"],"parent":"h16-cardiomyocytes"},
{"id":"h16-sarcomeres","status":"i","info":"The repeating unit of a myofibril between two Z discs, containing the filaments whose sliding shortens the muscle.","tags":["contractile","microscopic"],"parent":"h16-myofibrils"},
{"id":"h16-actin-filaments","status":"i","info":"Thin filaments made of actin that are pulled past the thick filaments to shorten the sarcomere.","tags":["contractile","filament"],"parent":"h16-sarcomeres"},
{"id":"h16-myosin-filaments","status":"i","info":"Thick filaments built of myosin, whose projecting heads grip the actin filaments and pull them to produce contraction.","tags":["contractile","filament"],"parent":"h16-sarcomeres"},
{"id":"h16-troponin-complex","status":"i","info":"Three-part protein on the thin filament that binds calcium and starts contraction by moving tropomyosin.","tags":["contractile","protein"],"parent":"h16-actin-filaments"},
{"id":"h16-tropomyosin","status":"i","info":"A long thin protein lying along the actin filament that blocks the myosin binding sites until calcium binds troponin.","tags":["contractile","protein"],"parent":"h16-actin-filaments"},
{"id":"h16-z-discs","status":"i","info":"The dense protein bands at the ends of a sarcomere, to which the actin filaments are anchored.","tags":["contractile","microscopic"],"parent":"h16-sarcomeres"},
{"id":"h16-a-bands","status":"i","info":"The dark bands of a sarcomere formed by the thick myosin filaments, including where they overlap with actin.","tags":["contractile","microscopic"],"parent":"h16-sarcomeres"},
{"id":"h16-i-bands","status":"i","info":"The light bands of a sarcomere, made of thin actin filaments only, lying on either side of a Z disc.","tags":["contractile","microscopic"],"parent":"h16-sarcomeres"},
{"id":"h16-h-zones","status":"i","info":"The paler central part of the A band where only myosin filaments are present and actin is absent.","tags":["contractile","microscopic"],"parent":"h16-a-bands"},
{"id":"h16-m-lines","status":"i","info":"The fine line across the middle of the H zone, where proteins hold the thick myosin filaments in place.","tags":["contractile","microscopic"],"parent":"h16-h-zones"},
{"id":"h16-cardiac-cell-nuclei","status":"i","info":"Cardiomyocytes usually have one or two central nuclei; those of conducting cells are fewer and paler.","tags":["cell","nucleus"],"parent":"h16-cardiomyocytes"},
{"id":"h16-cardiac-stem-progenitor-cell-populations","status":"i","info":"Small populations of cells in the heart that can divide and become muscle or vessel cells; their role in adult repair is still being studied.","tags":["cell","progenitor"]},
{"id":"h16-cardiomyocyte-ultrastructure","status":"i","info":"The internal arrangement of a cardiomyocyte, with myofibrils, rows of mitochondria, sarcoplasmic reticulum and T-tubules placed for rapid contraction.","tags":["cell","microscopic"],"parent":"h16-cardiomyocytes"}
]);
})();
