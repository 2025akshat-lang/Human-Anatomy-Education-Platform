/* Human Atlas - HEART category 17: Sarcomere-level anatomy. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c17: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h17-sarcomere-boundaries","status":"i","info":"The sarcomere is the region between two Z discs, about 2 micrometres long in a relaxed heart muscle cell.","tags":["sarcomere","boundary"],"parent":"h16-sarcomeres"},
{"id":"h17-thin-filaments","status":"i","info":"Actin filaments anchored at the Z disc, about 1 micrometre long, that slide toward the centre during contraction.","tags":["sarcomere","filament"],"parent":"h17-sarcomere-boundaries"},
{"id":"h17-thick-filaments","status":"i","info":"Myosin filaments in the middle of the sarcomere, whose heads reach out to bind the thin filaments.","tags":["sarcomere","filament"],"parent":"h17-sarcomere-boundaries"},
{"id":"h17-titin","status":"i","info":"A very large elastic protein linking the Z disc to the thick filament and giving the sarcomere its passive spring.","tags":["sarcomere","protein"],"parent":"h17-sarcomere-boundaries"},
{"id":"h17-nebulin-related-architecture","status":"i","info":"Nebulin, a long protein lying along the thin filament, helps set actin length and keeps the filament organised.","tags":["sarcomere","protein"],"parent":"h17-thin-filaments"},
{"id":"h17-myosin-heads","status":"i","info":"The projecting ends of myosin molecules that bind actin, split ATP and pull the thin filament.","tags":["sarcomere","protein"],"parent":"h17-thick-filaments"},
{"id":"h17-actin-binding-sites","status":"i","info":"Sites on the actin filament that myosin heads attach to; they stay covered by tropomyosin until calcium arrives.","tags":["sarcomere","protein"],"parent":"h17-thin-filaments"},
{"id":"h17-cross-bridge-arrangement","status":"i","info":"The pattern of links between thick and thin filaments during contraction, which produces the sliding of the filaments.","tags":["sarcomere","function"],"parent":"h17-sarcomere-boundaries"},
{"id":"h17-z-disc-proteins","status":"i","info":"A group of proteins, including alpha-actinin, that cross-link actin filaments at the Z disc and link neighbouring sarcomeres.","tags":["sarcomere","protein"],"parent":"h16-z-discs"},
{"id":"h17-m-band-proteins","status":"i","info":"Proteins at the centre of the sarcomere that hold the thick filaments together and keep them aligned.","tags":["sarcomere","protein"],"parent":"h16-m-lines"},
{"id":"h17-costameres","status":"i","info":"Protein assemblies where the sarcolemma meets the Z discs, linking the internal filaments to the cell surface.","tags":["sarcomere","protein"],"parent":"h16-sarcolemma"},
{"id":"h17-sarcomere-alignment","status":"i","info":"Neighbouring sarcomeres in a myofibril line up in series, so their shortening adds up along the length of the cell.","tags":["sarcomere","structure"],"parent":"h16-myofibrils"},
{"id":"h17-myofibril-organization","status":"i","info":"Myofibrils run the length of the cardiomyocyte in bundles, with rows of mitochondria packed between them.","tags":["sarcomere","structure"],"parent":"h16-myofibrils"},
{"id":"h17-myofibril-branching","status":"i","info":"In heart muscle the myofibrils are less strictly parallel than in skeletal muscle and may branch and rejoin.","tags":["sarcomere","structure"],"parent":"h17-myofibril-organization"},
{"id":"h17-myocyte-contractile-architecture","status":"i","info":"The whole arrangement of myofibrils, sarcomeres and cytoskeleton in a heart muscle cell that produces its twisting contraction.","tags":["sarcomere","structure"],"parent":"h16-cardiomyocytes"}
]);
})();
