/* Human Atlas - HEART category 14: Cardiac nerve supply. Educational schematic, validation pending. */
(function(){
if(!window.HeartReg)return console.warn('c14: HeartReg missing (load heart-core.js first)');
HeartReg.define([
{"id":"h14-superficial-cardiac-plexus","status":"i","info":"A small nerve network in front of the aortic arch below it, formed mainly by the left superior cervical cardiac nerve and cardiac branches of the vagus.","tags":["nerve","plexus"]},
{"id":"h14-deep-cardiac-plexus","status":"i","info":"The larger nerve network in front of the tracheal bifurcation behind the aortic arch, joined by cardiac nerves from both sides.","tags":["nerve","plexus"]},
{"id":"h14-sympathetic-cardiac-nerves","status":"i","info":"Nerves from the cervical and upper thoracic sympathetic ganglia that reach the heart and increase its rate and force.","tags":["nerve","sympathetic"]},
{"id":"h14-cervical-cardiac-nerves","status":"i","info":"Three pairs of nerves from the superior, middle and inferior cervical sympathetic ganglia, running down to the cardiac plexus.","tags":["nerve","sympathetic"],"parent":"h14-sympathetic-cardiac-nerves"},
{"id":"h14-thoracic-cardiac-nerves","status":"i","info":"Branches from the upper four or five thoracic sympathetic ganglia that join the deep cardiac plexus.","tags":["nerve","sympathetic"],"parent":"h14-sympathetic-cardiac-nerves"},
{"id":"h14-vagus-nerve-cardiac-branches","status":"i","info":"Branches of the vagus nerves that carry parasympathetic fibres to the heart and slow its rate.","tags":["nerve","parasympathetic"]},
{"id":"h14-right-vagal-cardiac-branches","status":"i","info":"Cardiac branches of the right vagus nerve that join the deep cardiac plexus and act mainly on the sinuatrial node.","tags":["nerve","parasympathetic"],"parent":"h14-vagus-nerve-cardiac-branches"},
{"id":"h14-left-vagal-cardiac-branches","status":"i","info":"Cardiac branches of the left vagus nerve that join the superficial cardiac plexus and act mainly on the atrioventricular node.","tags":["nerve","parasympathetic"],"parent":"h14-vagus-nerve-cardiac-branches"},
{"id":"h14-cardiac-ganglia","status":"i","info":"Small clusters of nerve cells in the cardiac plexus and within the heart wall, where parasympathetic fibres relay to their target cells.","tags":["nerve","ganglion"]},
{"id":"h14-intrinsic-cardiac-nervous-system","status":"i","info":"A network of nerves and ganglia within the heart wall that can coordinate local responses without direct control from the brain.","tags":["nerve","microscopic"]},
{"id":"h14-cardiac-afferent-fibres","status":"i","info":"Nerve fibres carrying information from the heart to the brain, including pain fibres that travel with the sympathetic nerves.","tags":["nerve","afferent"]},
{"id":"h14-cardiac-efferent-fibres","status":"i","info":"Nerve fibres carrying signals to the heart from sympathetic and parasympathetic centres, changing heart rate and force.","tags":["nerve","efferent"]},
{"id":"h14-baroreceptor-pathways","status":"i","info":"Stretch-sensitive endings in the aorta and carotid arteries that signal blood pressure through the vagus and glossopharyngeal nerves to the brainstem.","tags":["nerve","reflex"]},
{"id":"h14-chemoreceptor-pathways","status":"i","info":"Sensors in the carotid and aortic bodies that detect low oxygen and signal through the glossopharyngeal and vagus nerves to adjust heart and breathing rates.","tags":["nerve","reflex"]},
{"id":"h14-cardiac-autonomic-connections","status":"i","info":"The heart receives both sympathetic and parasympathetic nerves, and its activity depends on the balance between the two.","tags":["nerve","autonomic"]}
]);
})();
