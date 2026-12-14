# 5D Heart Simulation -- mathematical backend

> **Status: not used by the site yet.** The live 5D heart still runs `../heart-model.js`.
> Before wiring this in: fix the activation jump in `physics/activation.js` (it steps from 0 to 0.5,
> so LV pressure spikes), re-calibrate `config.js`, and check the coronary flow units.
> Tests: `node scripts/heart-model/test.mjs`

Browser-only. No server, no build step beyond Vite, no hosting cost.
Every value the 5D view shows is computed here; nothing is a lookup table.

## Start here

```js
import { Heart } from '/js/heart/model/heart.js';

const s = Heart.sim.state();            // per frame: pressures, volumes, ECG
Heart.sim.setScenario('exercise');
Heart.sim.setPathology('aorticStenosis');
Heart.sim.setRhythm('afib');

const L = Heart.twelveLead(s);          // all twelve leads, through the torso
Heart.describe();                       // what is in here, and what is not
Heart.selfTest();                       // 5 invariants, under a second
```

`heart.js` is a facade, not a re-implementation. It wires the modules, caches
the three expensive builds (torso matrix, tissue grids, PDE ECG) on first use,
and names the capabilities. Importing it costs nothing -- nothing heavy is
built at import time.

## Layout -- one concern per file

    config.js                         all constants (timing in cycle phase)
    math/logistic.js                  guarded logistic
    math/gaussian.js                  wrapped gaussian
    physics/activation.js             elastance activation envelope
    physics/valve-flow.js             smoothed diode valve law
    physics/chamber-pressure.js       P = E(t)(V - V0), contractility scaling
    physics/haemodynamics.js          8 ODEs + 2 cellular states
    physics/rk4.js                    fixed-step integrator
    electrophysiology/sa-node.js      pacemaker potential
    electrophysiology/conduction.js   pathway delays + wavefront progress
    electrophysiology/dipole.js       cardiac vector
    electrophysiology/ecg.js          12-lead from the dipole
    electrophysiology/tissue/ionic-model.js   Aliev-Panfilov cell model
    electrophysiology/tissue/monodomain.js    reaction-diffusion PDE solver
    electrophysiology/tissue/pseudo-ecg.js    Gima-Shaw pseudo-ECG
    electrophysiology/tissue/tissue.js        protocol runner
    electrophysiology/tissue/ecg-bridge.js    feeds the PDE ECG into the loop
    electrophysiology/tissue/ventricle-geometry.js  thick-walled shell mask
    electrophysiology/tissue/monodomain3d.js        3D reaction-diffusion
    electrophysiology/tissue/pseudo-ecg3d.js        3D pseudo-ECG
    electrophysiology/torso/torso-mesh.js           torso surface mesh
    electrophysiology/torso/boundary-element.js     BEM system + transfer matrix
    electrophysiology/torso/torso-ecg.js            all twelve leads
    cellular/calcium.js               Ca transient
    cellular/crossbridge.js           Hill two-state cross-bridge model
    cellular/sarcomere.js             length + force-length relation
    coronary/coronary-flow.js         diastolic perfusion
    control/baroreflex.js             baroreceptor sigmoid + autonomic effects
    control/autonomic-controller.js   the closed loop
    control/scenarios.js              rest / exercise / standing / haemorrhage
    control/respiratory.js            intrathoracic pressure
    rhythm/rhythm-controller.js       per-beat rhythm (sinus + arrhythmias)
    pathology/pathologies.js          disease states as parameter patches
    render/chamber-deformation.js     volume -> mesh scale
    render/valve-motion.js            flow -> leaflet angle
    render/colour-mapping.js          pressure / oxygen / activation colour
    render/heart-view.js              applies a snapshot to a scene
    render/ecg-trace.js               scrolling ECG strip
    render/tissue-view.js             3D tissue points, colouring, replay
    render/atlas-binding.js           binds to the human-atlas-3d.html scene
    render/atlas-5d.js                module entry point for that page
    sound/heart-sounds.js             S1/S2 from valve closure
    engine.js                         state + clock + control loop
    index.js                          public API

## Use

```html
<script type="module">
  import { HeartSim } from '/js/heart/model/index.js';

  const s = HeartSim.state();
  s.P_lv; s.ecg.II; s.Ca; s.sarcomere_um; s.coronaryLeft;
  s.heartRate; s.autonomic.sympathetic;

  HeartSim.setScenario('exercise');   // loop settles by itself
</script>
```

## Why timing is in cycle phase, not seconds

Every activation and conduction constant is a fraction of one cardiac cycle.
At the resting 72 bpm they reproduce the original absolute times exactly
(0.864 x 0.8333 s = 0.720 s), but they stay correctly shaped when the
autonomic loop changes heart rate.

This is not cosmetic. With absolute-second constants, the moment T stopped
being 0.8333 s the ventricular activation window (0.850 s) fell outside the
cycle and the ventricle activated at full strength at phase zero. Phase
fractions make the model heart-rate invariant by construction.

## The control loop

Once per cardiac cycle the engine:

1. reads the mean aortic pressure the circulation actually produced
2. converts it to a baroreceptor firing rate
3. relaxes sympathetic and parasympathetic tone toward their targets
4. turns those tones into multipliers on heart rate, contractility,
   systemic resistance and venous tone

Heart rate is never set. It is the equilibrium the loop settles at.

Tone is relaxed with the exact first-order solution
`x += (x_inf - x) * (1 - exp(-dt/tau))` rather than an Euler step, because one
update per beat is a coarse step and Euler overshoots at short cycle lengths.

Heart rate may only change at a cycle boundary. Changing it mid-cycle would
tear the activation phase and put a discontinuity into every signal.

### The sign of the baroreflex

The baroreceptor sigmoid must INCREASE with pressure. These are stretch
receptors: higher pressure, more stretch, faster firing.

Invert it and the reflex becomes positive feedback -- sympathetic tone rises,
which raises resistance, which raises pressure, which raises sympathetic tone
again. The first version of this module did exactly that and the circulation
ran away to 177/147 mmHg. If pressure ever drifts upward on its own, check this
sign first.

### Baseline

Resting sympathetic and parasympathetic tone are both 0.5, which is the value
the baroreflex settles at when pressure equals its setpoint. So every
multiplier is exactly 1 at rest, and switching the loop on does not move the
baseline haemodynamics.

## Arrhythmias

The rhythm controller decides, one beat at a time, how long the beat lasts,
whether the atria contract, whether the ventricles contract, where the P wave
sits and how strong the contraction is.

That is the whole design: an arrhythmia is not a special case bolted onto the
engine, it is a different beat plan. A dropped QRS in Wenckebach is simply
`ventricular: null` for that beat.

| Mode | Mechanism | Result |
|---|---|---|
| sinus | SA node drives, AV conducts | ~67 bpm, regular |
| afib | no P wave, no atrial kick, random AV conduction | RR sd 0.123 s |
| avBlockFirstDegree | conduction slowed | PR 269 ms |
| avBlockWenckebach | PR lengthens until a QRS is dropped | 6 dropped in 25 beats |
| avBlockComplete | atria and ventricles dissociated | ventricular escape 40 bpm |
| pvc | ectopic ventricular beat + compensatory pause | short RR then long RR |

AFib is "irregularly irregular" by construction: the AV node is bombarded
randomly, so RR comes from a deterministic pseudo-random sequence. It is
seeded, so runs are reproducible and testable.

The fibrillatory waves in the ECG are a coarse stand-in (two summed sinusoids
at 5-6 Hz), not a propagation model. They exist so the baseline does not look
falsely clean during AFib.

## Pathology

A disease state is a set of parameter changes, not new code. Nothing in the
solver knows what "aortic stenosis" means -- it just sees a stiffer valve.
That is what keeps the physics honest: the pressure gradient is not typed in,
it emerges from the resistance.

| Lesion | Mechanism | Result |
|---|---|---|
| aortic stenosis | valve resistance x6, LV hypertrophy | gradient 42 -> 118 mmHg |
| mitral stenosis | valve resistance x5, LA dilation | slow filling |
| aortic regurgitation | leak 0.25 mmHg s/mL | diastolic backflow 327 mL/s |
| mitral regurgitation | leak 0.50 mmHg s/mL | systolic backflow 263 mL/s |
| systolic heart failure | Emax x0.42, dilation | EF 60% -> 32% |
| concentric hypertrophy | Emin x2.2 | stiff diastole, EF preserved |

Two capabilities were added to the solver for this:

**Valve resistance multiplier.** A narrowed orifice is the same valve law with
a bigger R. No new equations.

**Regurgitant leak.** A competent valve is a diode; a leaky valve is not. The
leak term is bidirectional and takes the sign of the pressure gradient, which
is exactly what makes it a leak. Total valve flow is forward flow minus leak,
so `Q_mi` legitimately goes negative during systole in mitral regurgitation.

Leak resistance matters more than it looks. The first values tried produced
jets of 2000+ mL/s -- an order of magnitude above anything physiological. A
regurgitant orifice is much smaller than the normal valve area, so its
resistance is much higher. Both jets are now asserted to land between 80 and
700 mL/s, which is where real ones sit.

Murmurs are reported only while the responsible flow is actually turbulent:
systolic for stenosis and mitral regurgitation, diastolic for aortic
regurgitation. A snapshot taken outside that phase correctly reports `null`.

## Renderer wiring

`heart-view.js` applies one snapshot to the scene. It is a pure function of the
snapshot: it never integrates, never keeps simulation state and never decides
what should happen next. The model stays the single source of truth, and a
recording can be replayed through the view frame by frame.

```js
import { HeartSim } from '/js/heart/model/index.js';
import { createHeartView, resolveByName } from '/js/heart/model/render/heart-view.js';

const view = createHeartView({ resolve: resolveByName(scene) });

function frame() {
  view.update(HeartSim.state());
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
```

`resolve(name)` must return an object with Three.js-like shape
`{ position, scale, rotation, material }`. Any part may be missing; each is
applied only if present, so a partially built scene does not crash the frame.

Node names the view looks for:

    leftVentricle   rightVentricle   leftAtrium   rightAtrium
    mitralValve     tricuspidValve   aorticValve  pulmonaryValve
    aorta           purkinjeNetwork

### What drives what

| Output | Driven by | Formula |
|---|---|---|
| chamber scale | volume | `(V / V_ed)^(1/3)` |
| valve angle | flow | `flow / peakFlow`, clamped |
| chamber colour | pressure | blue to red, linear |
| glow | activation `e_v` / `e_a` | grey to amber |
| ECG strip | `s.ecg.II` | ring buffer, 2D canvas |

Chamber scale uses the cube root because a chamber is roughly a sphere, so
radius scales as volume to the one third. At end-diastole it is 1.0 and at
end-systole about 0.74 -- the real contraction ratio, not an exaggeration.
`deformationGain` raises it for teaching if the chamber is small on screen.

`ecg-trace.js` is not tied to any canvas library. `draw(ctx, w, h)` takes
anything with the standard 2D context API, which is why it can be tested in
node with a stub.

## Tissue electrophysiology (reaction-diffusion)

The single biggest approximation in this model was the ECG: the dipole
waveform is fitted to look like a normal trace. `electrophysiology/tissue/`
replaces it with an actual propagating wavefront.

The tissue is a 2D sheet of excitable cells. Each cell runs the Aliev-Panfilov
two-variable ionic model, coupled by a diffusion term:

```
dU/dt = D * Laplacian(U) + k U (U - a)(1 - U) - U V
dV/dt = (eps0 + mu1 V / (U + mu2)) * ( -V - k U (U - a - 1) )
```

Explicit forward Euler, five-point Laplacian. The solver refuses to run outside
the CFL limit `dt <= dx^2 / (4D)` rather than producing a silently unstable
result.

### Running it on a laptop

```
node tools/run-tissue.mjs                 # planar wave, measures velocity
node tools/run-tissue.mjs --spiral        # spiral wave (fibrillation)
node tools/run-tissue.mjs --grid 192      # bigger sheet
node tools/run-tissue.mjs --ecg out.json  # write a pseudo-ECG trace
```

No dependencies, pure CPU. A 128 x 128 sheet runs about 20x faster than real
time on a normal laptop.

Measured output at 96 x 96:

| Quantity | Value |
|---|---|
| conduction velocity | 52.8 cm/s |
| planar wave | extinguishes after transit |
| spiral wave | sustains past 800 ms, 1312 cells excited |
| wall clock, 800 ms spiral | ~1.4 s |

### The ECG is now a consequence, not a curve

`pseudo-ecg.js` implements the Gima-Shaw approximation: the extracellular
potential at an electrode is the integral of the transmembrane gradient
projected toward that electrode, falling off as 1/r^3. A planar wave and a
spiral wave give visibly different traces, which is the whole point -- the
trace changes because the propagation changed.

It is not a torso volume conductor solution. That still needs a
boundary-element model over the body surface, and the precordial leads remain
out of reach without it.

### Spiral initiation: what did not work

The textbook protocol is cross-field stimulation -- a planar shock, then a
perpendicular shock timed into the vulnerable window. It is the right
physiology and it is fragile. Tested at four timings across two grid sizes,
every variant extinguished within 800 ms; a small change in grid size, D or
shock timing killed it.

So the spiral is seeded analytically instead: potential and recovery are given
a winding phase around a centre, which is the mathematical definition of a
spiral wave. It is stable across grid sizes because it does not depend on
shock timing. The PDE still decides whether the spiral persists, meanders or
breaks up.

## 3D ventricle

`monodomain3d.js` is the same equations with one more dimension. Three things
change:

| | 2D | 3D |
|---|---|---|
| Laplacian | 4 neighbours | 6 neighbours |
| stability | dt <= dx^2 / (4D) | dt <= dx^2 / (6D) |
| geometry | full sheet | masked thick-walled shell |
| reentry | spiral | scroll |

The mask is what makes it a ventricle rather than a box: a thick-walled
ellipsoid shell with an empty cavity. Boundary cells are no-flux, so the wave
cannot leak into the cavity or off the epicardium.

```
node tools/run-tissue3d.mjs              # planar wave
node tools/run-tissue3d.mjs --scroll     # scroll wave (fibrillation)
node tools/run-tissue3d.mjs --grid 32
```

Measured at 32^3 (6608 tissue cells):

| Quantity | Value |
|---|---|
| conduction velocity | 37.1 cm/s |
| planar wave | extinguishes after transit |
| scroll wave | sustains past 800 ms, 1806 cells excited |
| wall clock, 800 ms scroll | ~2.4 s |

### Where the filament goes is the whole problem

A spiral needs its phase singularity inside excitable tissue. In a ventricle
shell the geometric centre is the cavity, where there is no tissue at all. A
seed centred there writes a winding phase into empty space and the wave never
forms -- it is not slow, it is absent.

Measured across two grid sizes and three twist values: every seed centred on
the cavity axis extinguished within 800 ms. Seeds at 0.62 - 0.70 of the way out
along x, which is inside the wall, all sustained.

The default is therefore fx = 0.70. Moving it back to 0.5 silently produces a
dead wave, and there is a regression test that pins this behaviour so the trap
cannot be reintroduced by accident.

## Switching the ECG source

The main loop can take its ECG from either the fitted dipole or the
reaction-diffusion solver:

```js
HeartSim.enableTissueEcg({ mode: '2d', nx: 64, ny: 64 });   // ~0.3 s
HeartSim.enableTissueEcg({ mode: '3d', nx: 20, ny: 20, nz: 20 });  // ~0.5 s

s.ecgSource;                                    // 'tissue'
HeartSim.disableTissueEcg();
s.ecgSource;                                    // 'dipole'
```

### 2D or 3D source

| | 2D sheet | 3D ventricle |
|---|---|---|
| build time | ~0.28 s | ~0.49 s |
| tissue cells | 2304 | 1528 |
| conduction velocity | 53.5 cm/s | 41.2 cm/s |
| R dominance | 1.14 | **1.68** |

R dominance is the positive peak divided by the size of the negative
deflection. A flat wavefront gives about 1 -- a symmetric biphasic complex,
which is what the 2D source produces. A curved activation front breaks that
symmetry, so the 3D source gives a complex that reads as a real QRS rather
than a positive-then-negative pair.

This was measured, not assumed, and the test asserts `rDominance(3d) >
rDominance(2d)`. If a future change flattens the geometry again, that test
fails.

### Why a replay and not a live coupling

The monodomain solver needs about 4400 integration steps to advance 220 ms,
and every step touches every cell. At 64 x 64 that is roughly a third of a
second of wall clock for one beat -- fine once, impossible sixty times a
second inside an animation frame.

So the beat is computed once, the trace is stored, and the stored trace is
indexed by cycle phase. The waveform shape is genuinely from the PDE. The
alignment to the mechanical cycle is imposed, and the code says so rather than
pretending otherwise.

The trace occupies phase 0.020 to 0.500, which is the QT window; outside it the
ECG is exactly zero, because there is no ventricular electrical activity to
show.

### The morphology is biphasic, and that is physics

A planar wavefront crossing a 2D sheet presents an electrode with a positive
leading edge and a negative trailing edge, so the complex has a tall deflection
in each direction. A clinical ECG shows a dominant R wave because the real
activation front is a curved 3D surface, not a straight line.

Four electrode layouts were tested; all four produced a biphasic complex. So
the shape is left as it is. A single-peaked QRS needs 3D ventricular geometry,
not a different tuning.

What *was* fixed is the orientation: the Gima-Shaw prefactor carries a free
sign, so the polarity is a convention choice. It is set to make lead II
net-positive and aVR net-negative -- the orientation a reader expects -- and
the tests assert exactly that.

## Facade

`heart.js` is the only file a caller needs to know about. Everything below it
is a module with one concern.

| Area | What it exposes |
|---|---|
| simulation | `sim.state`, `setScenario`, `setRhythm`, `setPathology` |
| electrical | `twelveLead`, `tissue2d`, `tissue3d`, `pdeEcg` |
| protocols | `planar2d`, `spiral2d`, `planar3d`, `scroll3d` |
| rendering | `view`, `ecgTrace`, `tissuePoints`, `colourFrame`, `player` |
| geometry | `torsoMesh`, `precordialPositions` |

`describe()` returns what is implemented and, just as importantly, what the
limits are. `selfTest()` runs five fast invariants -- volume conservation, the
torso doubling test, Einthoven, conduction velocity, twelve finite leads -- in
under a second, which is the quickest way to tell whether an install is intact
after a parameter edit.

## Torso volume conductor (12-lead)

The last approximation was the precordial leads: V1-V6 were simply not
implemented, because a single dipole cannot produce them. They need a torso.

`electrophysiology/torso/` solves the surface integral equation for a
homogeneous torso conductor:

    phi(x) = 2 phi_inf(x) - (1/2 pi) * surface integral of phi d(1/r)/dn

Discretised over triangles this becomes a linear system, and because the
operator does not depend on the sources the whole solve collapses to one
matrix:

    phi_surface = M * phi_inf,     M = (I - A)^-1,   A_ij = Omega_ij / (4 pi)

where Omega_ij is the solid angle triangle j subtends at node i. That is the
point of doing it this way: the expensive inversion happens once, and per
frame it is a single matrix-vector product.

```
node tools/run-torso.mjs
node tools/run-torso.mjs --lat 20 --lon 40
```

Measured at 16 x 32 (450 nodes, 896 triangles):

| Quantity | Value |
|---|---|
| matrix build | 339 ms |
| evaluation | 2 ms |
| Einthoven error | 0.00e+0 |
| aVR error | 4.34e-19 |

Precordial progression from an off-centre dipole: V1 0.0022, V2 0.0031,
V3 0.0038, V4 0.0074, V5 0.0068, V6 0.0057. Peak at V4, which is where a
normal R wave peaks.

### Two bugs worth remembering

**Degenerate cap triangles.** The first mesh generator emitted triangles with
two identical vertices at the south pole -- zero area, NaN normal, and a solid
angle that corrupted the entire system. The mesh still *looked* closed, so
nothing about the geometry gave it away. It surfaced only as the transfer
matrix failing its constant-input test.

**The self term.** The solid angle of the facets meeting at a node cannot be
obtained from the vertex formula, because the vector from a node to its own
corner is zero. Every row came out short of the 2 pi a closed surface must
subtend at a point on it. The diagonal is therefore set from the requirement
itself -- every row sums to 2 pi -- which is not a fudge but the physical
statement that a uniform source field gives a uniform surface potential.

The test that catches both is the same one: a constant phi_inf of 1 must come
out as exactly 2, uniformly. It reads 2.0000 with a spread of 7.6e-15.

## Rendering the fibrillation

The 3D solver cannot run at frame rate, so the same pattern as the ECG bridge
applies: precompute, store compactly, colour at draw time.

```
node tools/export-tissue-frames.mjs --grid 28 --duration 400
```

Writes two files:

    tissue-frames.json   header: dimensions, frame timing, positions, cell indices
    tissue-frames.bin    one byte per cell per frame

Two files rather than one base64 blob because base64 inflates the payload by a
third for no benefit.

### Why one byte per cell, not RGB

A 28^3 ventricle with 50 frames is about 1 MB of Uint8. Storing RGB instead
would triple it. More importantly, storing the potential means the colour map
can be changed without re-exporting anything -- the renderer applies
`activationColour` at draw time.

### In the browser

```js
const header = await (await fetch('/data/tissue-frames.json')).json();
const bytes = new Uint8Array(await (await fetch('/data/tissue-frames.bin')).arrayBuffer());

const points = buildTissuePoints(tissue, { scale: 1 });
const player = createTissuePlayer(header, bytes);
const colours = new Float32Array(points.count * 3);

// per frame
colourFromFrame(player.frameAt(elapsedMs), points.cellIndices, colours);
geometry.attributes.color.needsUpdate = true;
```

`applyToGeometry(geometry, positions, colours)` writes into any object exposing
`setAttribute`, which is what a Three.js BufferGeometry does -- so this does not
import Three.js.

### Wall thickness is a hard requirement

A scroll wave needs enough wall to hold its filament. Measured:

| Grid | Tissue cells | Scroll after 200 ms |
|---|---|---|
| 24^3 | 2696 | dies, mean u 0.000 |
| 28^3 | 4360 | survives, mean u 0.245 |
| 32^3 | 6608 | survives, mean u 0.198 |

At 24^3 the wall is about three cells thick, and that is not enough. The
exporter therefore checks the wave after settling and refuses to write a file
of zeros -- a silently empty export is worse than a failed one.

Both behaviours are pinned by tests: the thin wall dies, the thick wall
survives.

## Binding to the real atlas scene

`human-atlas-3d.html` keeps its heart in two script-scope arrays: `cm` for
chambers as `{m, k, s}` and `vl` for valves as `{P, t}`. Every mesh carries
`userData.p`, the part record it belongs to, so the part name is the reliable
key -- not the mesh name and not array order.

`atlas-binding.js` maps those onto the names the view expects, and
`atlas-5d.js` exposes `window.AtlasHeart5D` so the page's classic-script
animation loop can call it. See `PATCH.md` for the three edits the page needs.

### The trap that matters

Chamber meshes have a NON-UNIFORM base scale -- the left ventricle is
`[.8, 1.4, .8]`. The model produces one uniform contraction factor. The
wrapper multiplies the two. Calling `scale.set(s, s, s)` directly would flatten
the ventricle into a sphere, and it would look wrong in a way that is hard to
diagnose, because every number in the model would still be correct.

The same applies to the left ventricle being two meshes (cavity plus wall
shell): both are grouped under one name so they move together.

### What the binding cannot do

The valve cusps in that scene are separate cones with no individual pivots, so
real leaflet articulation is not possible without rebuilding the geometry. The
binding opens and brightens the ring instead. This is labelled as an
approximation rather than dressed up as anatomy.

## Scenarios

| Scenario | What it changes | Result |
|---|---|---|
| rest | nothing | ~69 bpm |
| exercise | peripheral vasodilation, central command | ~103 bpm |
| standing up | reduced venous return | compensated |
| haemorrhage 15% | blood volume scaled down | ~74 bpm, volume 770 -> 655 mL |

Exercise raises heart rate through the correct mechanism: muscle vasodilation
drops peripheral resistance, pressure would fall, the baroreflex sees that and
drives rate and contractility up. Central command from the motor cortex adds
to it. The rate is not scripted.

## What is exact and what is approximate

Exact:
- chamber pressures, volumes, all flows, valve states
- S1/S2 timing (read off computed valve closure)
- limb leads I, II, III, aVR, aVL, aVF (Einthoven and Goldberger relations)
- blood volume conservation (spread ~3e-12 mL over a cycle)
- baroreflex equilibrium and all four scenario responses

Approximate, labelled as such:
- ECG waveform shape -- dipole magnitudes and widths are fitted to look like a
  normal ECG, not derived from a cell-by-cell propagation model
- calcium transient -- CICR folded into one drive term
- sarcomere length -- cube-root volume mapping, not a fibre model
- precordial leads V1-V6 are NOT implemented; they need a torso volume
  conductor model (boundary-element solution), not a single-dipole projection

## Known limitation

Peak LV pressure overshoots (~148 mmHg vs physiological ~120) because the
single-elastance formulation has no series resistance or inertance. End-systolic
pressure is correct; only the isovolumic peak spikes. Fix by adding a series
resistance, or by replacing linear elastance with a saturating end-systolic
pressure-volume relation.

## Tests

`node test.mjs` -- 172 checks covering haemodynamics, valve sequence, ECG lead
consistency, cellular ranges, coronary phase, sound detection, the four autonomic
scenarios, all six rhythms, the renderer mappings, six pathologies, the atlas scene binding and the
reaction-diffusion tissue solver, the ECG bridge, the 3D ventricle and the
3D ECG source, the fibrillation renderer, the torso volume conductor and the
facade.
