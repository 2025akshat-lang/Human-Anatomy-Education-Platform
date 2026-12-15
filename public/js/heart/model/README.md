# 5D Heart Simulation -- mathematical backend

> **Status:** used by the site in the 5D heart view ("Conditions" button, `../heart-lab.js`):
> conditions, valve and left ventricle changes, and the fibrillation wave. The beating heart, ECG
> and sound still run `../heart-model.js`. The wave frames in `public/data/heart/` come from
> `node scripts/heart-model/export-tissue-frames.mjs --grid 28 --duration 640 --frame-ms 16 --out public/data/heart`,
> then rename `tissue-frames.bin` to `.dat` (`.bin` files are stored with Git LFS in this repo).
> The Conditions sheet can combine a condition with a rhythm (for example atrial fibrillation with mitral stenosis). The wave surface is smoothed (Taubin passes, not marching cubes). The torso regions are listed there, but their ECG coupling is still not derived (see below).
> Coronary flow is in mL/s. Atlas wringing is written but not attached to the 3D heart.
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
    electrophysiology/tissue/fibre-field.js         helical fibre architecture
    electrophysiology/tissue/monodomain-aniso.js    anisotropic conduction
    electrophysiology/tissue/bidomain.js            two coupled domains
    electrophysiology/tissue/bidomain-aniso.js      two domains, both anisotropic
    electrophysiology/tissue/elliptic-solver.js     exact CG solve of the elliptic step
    electrophysiology/tissue/pseudo-ecg3d.js        3D pseudo-ECG
    electrophysiology/torso/torso-mesh.js           torso surface mesh (ellipsoid)
    electrophysiology/torso/torso-anatomical.js     torso surface, anatomical proportions
    electrophysiology/torso/inhomogeneity.js        lungs, rib cage, conductivities
    electrophysiology/torso/multiregion-bem.js      coupled solve (INCOMPLETE)
    electrophysiology/torso/boundary-element.js     BEM system + transfer matrix
    electrophysiology/torso/torso-ecg.js            all twelve leads
    electrophysiology/coupling/bidomain-torso.js    distributed source -> torso
    cellular/calcium.js               Ca transient
    cellular/crossbridge.js           Hill two-state cross-bridge model
    cellular/sarcomere.js             length + force-length relation
    mechanics/fibre-contraction.js    fibre shortening -> twist and thickening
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
    render/wringing-view.js           applies the twist to a mesh
    render/atlas-panel.js             5D overlay panel for the atlas page
    render/tissue-canvas.js           fibrillation cloud on a 2D canvas
    render/tissue-surface.js          fibrillation as a surface, not dots
    render/atlas-wringing.js          wringing on the atlas ventricle mesh
    render/atlas-pathology.js         lesion geometry on the atlas meshes
    render/valve-leaflets.js          cusp articulation, capped by stenosis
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

## Exact elliptic solver

The bidomain elliptic step used fixed-sweep Jacobi relaxation. `elliptic-solver.js`
replaces it with preconditioned conjugate gradient: matrix-free operator, Jacobi
preconditioner, and the constant mode projected out every iteration, which is
the correct treatment for a pure-Neumann problem.

Verified standalone on a box with a zero-mean source:

| Check | Result |
|---|---|
| converged | yes |
| iterations | 58 |
| residual | 8.8e-11 |
| max abs(Ax - b) | 8.8e-11 |
| solution mean | 3.7e-20 |

Enabled with `solver: 'cg'` on `createBidomain`; `'jacobi'` remains the default
so existing callers are unaffected.

### RESOLVED: the implementation was correct all along

The previous README claimed the small-lambda under-prediction was caused by the
iterative solve lagging the wavefront. **That explanation was wrong.**

With the exact solve the conduction velocities are essentially unchanged:

| lambda | jacobi | exact |
|---|---|---|
| 0.5 | 0.76 | 0.76 |
| 1 | 0.83 | 0.84 |
| 2 | 0.89 | 0.90 |
| 4 | 0.94 | 0.94 |
| 8 | 0.97 | 0.97 |

A direct test asserts this: exact and Jacobi give 58.6 cm/s each. So the
discrepancy was never a solver artefact.

### The actual cause: two geometries, one comparison

Twice a bidomain running in a solid box was compared against a monodomain
running in a ventricle shell. Those are different geometries, so the numbers
were never comparable. That single mistake produced two wrong conclusions in a
row -- first that the physics was inverted, then that the iterative solve was
to blame.

`createTissue3D` now takes `geometry: 'box'`, and with both solvers on the same
box the question settles immediately:

```
node tools/run-geometry-check.mjs
```

| lambda | bidomain | equivalent D | monodomain | match |
|---|---|---|---|---|
| 0.5 | 33.0 | 0.00053 | 33.0 | 1.000 |
| 1 | 44.5 | 0.00080 | 44.5 | 1.000 |
| 2 | 55.2 | 0.00107 | 55.2 | 1.000 |
| 4 | 63.2 | 0.00128 | 63.2 | 1.000 |

Worst deviation from 1.000: 0.00 %.

The bidomain collapses exactly onto the equivalent monodomain, which is what
the equal-anisotropy theory requires. **The implementation was correct from the
start**; every apparent discrepancy came from the comparison, not the model.

Two tests now pin this, so the mistake cannot quietly return: the box option
must exist and fill the volume, and the bidomain must match the equivalent
monodomain to within 2 % at two different lambdas.

## Anisotropic bidomain

Both domains get their own fibre-reinforced tensor: Di with longitudinal and
transverse components, De with its own pair. The equations are unchanged; the
conductivities are tensors, so the discretisation uses face conductances.

```
node tools/run-bidomain-aniso.mjs
```

Measured, fibres along x, DiL/DiT = 4:

| Case | DeL/DeT | CV along | CV across | ratio |
|---|---|---|---|---|
| equal ratio, lambda 1 | 4.0 | 45.2 | 18.5 | 2.44 |
| equal ratio, lambda 4 | 4.0 | 47.2 | 20.9 | 2.26 |
| unequal, lambda 4 | 32.0 | 73.5 | 15.1 | **4.88** |
| unequal, reversed | 0.5 | 35.9 | 23.2 | **1.55** |

### Why this module exists

When the two domains share an anisotropy ratio, the system collapses exactly
onto a monodomain with an effective conductivity Di*lambda/(1+lambda). Nothing
interesting happens -- it is a rescaling.

Everything interesting lives in the unequal case. When the extracellular space
is much more conductive ALONG the fibres than across, directionality is
amplified (ratio 2.26 to 4.88). Reverse which domain is more anisotropic and
directionality is reduced (to 1.55). The intracellular tensor alone no longer
predicts conduction, and that is precisely what a bidomain model is for.

The tests assert all three: the equal-ratio baseline, the amplification, and
the reduction when reversed.

### Exact solve, both directions

`createAnisotropicBidomain({ solver: 'cg' })` uses the conjugate gradient
solver instead of fixed-sweep relaxation. With both solvers on the same box,
the anisotropic bidomain collapses exactly onto the anisotropic monodomain:

| lambda | direction | bidomain | equivalent monodomain | match |
|---|---|---|---|---|
| 1 | along | 57.9 | 57.9 | 1.000 |
| 1 | across | 20.0 | 20.0 | 1.000 |
| 4 | along | 63.8 | 63.8 | 1.000 |
| 4 | across | 22.8 | 22.8 | 1.000 |

Both directions matter here, because anisotropy is the whole point: a collapse
that only held along the fibres would be a coincidence, not a verification.

The exact solve also agrees with the relaxation it replaced -- 62.5 cm/s each
-- which repeats the isotropic finding: the solver was never the problem. The
default stays `'jacobi'`, so existing callers are unaffected.

Unequal ratios still break the collapse, which is what the module exists for:
equal 2.85, unequal 5.91.

## Distributed source into the torso

Every torso result before this used a single current dipole standing in for the
whole heart. That was the largest remaining simplification: a real heart at any
instant is a sheet of current sources spread through the wall, and the pattern
of those sources is what makes the twelve leads differ from one another.

`coupling/bidomain-torso.js` takes the bidomain extracellular field and turns
each tissue cell into a small dipole:

    m = -sigma_e * grad(phi_e) * cellVolume

The torso then sees the sum. Nothing about the lead pattern is imposed; it
falls out of where the wavefront happens to be.

```
node tools/run-coupling.mjs
```

Measured, both normalised to their own peak:

| Lead | distributed | single dipole | difference |
|---|---|---|---|
| II | -0.933 | -0.713 | 0.220 |
| aVL | 0.389 | 0.225 | 0.164 |
| V1 | 0.972 | 0.667 | 0.305 |
| V3 | 0.351 | 0.970 | 0.619 |
| V4 | 0.356 | 1.000 | 0.644 |

The single dipole peaks at V4, which is where a normal R wave peaks. The
distributed source peaks at V2 and is much flatter across V3-V6. The two are
not the same measurement, and the gap is what the single-dipole approximation
was costing.

The lead relations survive either way -- III = II - I holds to 5e-23 for the
distributed source -- because those are algebra, not geometry.

## Bidomain

The monodomain model treats the tissue as one continuous excitable medium. In
reality there are two domains -- inside the cells and outside them -- with
different conductivities, and the electrode on the body surface measures the
potential in the OUTER one. `bidomain.js` solves both:

    div( (Di + De) grad phi_e ) = - div( Di grad Vm )
    dVm/dt = div( Di grad (Vm + phi_e) ) - I_ion

The first is elliptic and must be solved every timestep, which is why bidomain
costs roughly an order of magnitude more than monodomain.

```
node tools/run-bidomain.mjs
```

### How it is validated

There is a known analytic result: when the anisotropy ratios of the two
domains are equal, the system collapses to a monodomain with an effective
conductivity Di*lambda/(1+lambda), where lambda = De/Di. So the velocity ratio
against the monodomain limit must be sqrt(lambda/(1+lambda)).

Measured, with the monodomain limit taken as lambda -> 200:

| lambda | CV cm/s | predicted | measured / predicted |
|---|---|---|---|
| 0.5 | 32.9 | 43.5 | 0.76 |
| 1 | 44.3 | 53.3 | 0.83 |
| 2 | 54.9 | 61.5 | 0.89 |
| 4 | 63.2 | 67.4 | 0.94 |
| 8 | 68.9 | 71.0 | 0.97 |

The trend is right and the ratio climbs toward 1 as lambda grows.

### Known limitation, stated plainly

The ratio sits below 1 at small lambda. That is not tuning error: the elliptic
solve is Jacobi relaxation with a fixed sweep count, not an exact solve, so the
extracellular field lags the wavefront exactly when it has to move fastest.
Conduction is therefore under-predicted at small lambda.

There is a test pinning this: the small-lambda ratio must read below 1. If it
ever reads above 1, the coupling sign is wrong -- which is precisely the bug
that was in the first version.

### The comparison trap that cost the most time

The first run compared bidomain against a monodomain run and concluded the
physics was inverted. It was not. The monodomain reference was measured on a
ventricle shell while the bidomain ran in a solid box, so the two numbers were
never comparable. Comparing a solver against its own limit removes that whole
class of mistake.

## Anisotropic conduction

Cardiac muscle is not isotropic. Fibres run roughly parallel to the wall
surface and their angle rotates through the wall -- about -60 degrees at the
epicardium to +60 at the endocardium, a total twist of some 120 degrees. That
helix is why the ventricle wrings rather than squeezes, and why conduction is
markedly faster along the fibres than across them.

`monodomain-aniso.js` replaces the scalar diffusion coefficient with a tensor
built from the local fibre direction. Discretisation uses face conductances:
for the face between two cells with unit normal n,

    g = Dl (f.n)^2 + Dt (1 - (f.n)^2)

which is exact for the tensor and keeps the stencil at six neighbours.
Anisotropy costs arithmetic, not bandwidth.

```
node tools/run-aniso.mjs --grid 24
```

Measured, Dl/Dt = 4:

| Direction | Velocity |
|---|---|
| along the fibres | 38.2 cm/s |
| across the fibres | 20.1 cm/s |
| ratio | 1.90 |

Theory says the velocity ratio is sqrt(Dl/Dt) = 2.00. It measures 1.90, and the
test asserts the ratio lands between 1.7 and 2.3.

### Two traps in measuring this

**A point stimulus at the geometric centre of a shell sits in the cavity.**
There is no tissue there, so the wave never forms and every velocity reads
null. The measurement is done in a box instead, where both directions are
excitable.

**A one-cell stimulus dissipates faster than it propagates.** The liminal
length of cardiac tissue is several cells; below it the wave never forms. That
is real physiology, not a numerical artefact, and there is a test that pins it:
a radius-1 stimulus dies, a radius-2 stimulus conducts. Too large a stimulus
also distorts the measurement, because the excited region itself becomes a
broad source.

## Wringing: fibre contraction to wall motion

The helical fibres from the conduction layer also explain the mechanics. A
fibre at angle alpha to the circumferential direction, shortening by eps_f,
resolves into:

    circumferential strain   eps_f cos^2(alpha)
    shear                    eps_f sin(alpha) cos(alpha)

The sin*cos term is the one that matters. It is zero when fibres run purely
circumferential, and it changes sign when the fibre angle crosses zero -- which
it does halfway through the wall. That sign change is why the inner and outer
layers rotate in opposite directions, and that opposition is the wringing.

Measured at full activation:

| Shell | Depth | Radius | Fibre angle | Rotation | Thickening |
|---|---|---|---|---|---|
| outer | 0.00 | 0.78 | -60 | +0.083 | 17.6 % |
| inner | 1.00 | 0.46 | +60 | -0.141 | 16.9 % |

Net twist grows with activation: 0.0074 at half, 0.0148 at full, zero at rest.

```
node tools/run-mechanics.mjs
```

### Scope, stated plainly

This is a **reduced-order kinematic-mechanical model**, not a finite element
solution of equilibrium. It computes the strain pattern that a given fibre
shortening must produce from the geometry of the fibre field. It does not solve
stress balance in a deforming body, so absolute strains, pressures and volumes
under load are out of reach. Those need a constitutive law and a solver.

What it does give is the characteristic behaviour -- shortening along the
fibres, thickening because muscle is nearly incompressible, and counter-rotating
layers because the fibre angle changes sign -- and all three fall out of the
geometry rather than being animated.

### An invariant worth knowing

The SUM of the two in-plane strains is exactly eps_f at every depth, because
cos^2 + sin^2 = 1. Thickening is not exactly uniform, because it depends on the
product (1+e1)(1+e2) and that does vary with how the shortening splits between
the two in-plane directions. The measured spread is 0.007. The test asserts the
invariant that is true, not the one that is convenient.

## The 5D panel

`render/atlas-panel.js` puts the model's outputs on screen inside the atlas's
existing 5D mode: heart rate, phase, pressures, volumes, sarcomere length,
calcium, tension, coronary flow, rhythm and condition, plus a scrolling lead II
strip labelled with which ECG source is active.

```js
const panel = mountForAtlas({
  getSnapshot: () => Heart.sim.state(),
  getMode: () => window.__atlasMode
});
// from the existing render loop
panel.tick();
```

`PATCH-5D.md` has the three edits the page needs.

### Why a panel and not a mesh

The panel only reads a snapshot. It cannot corrupt the scene, it cannot fight
the atlas for control of a mesh, and it keeps working if the mesh names change.
Attaching the wringing deformation to the ventricle mesh is a separate step and
needs the real node names.

### Kept testable

The DOM parts are thin. Everything that can be a pure function is one:

| Function | Does |
|---|---|
| `readoutRows(snapshot)` | snapshot to display rows |
| `ecgPolyline(samples, w, h)` | millivolts to points |
| `polylinePath(points)` | points to an SVG path string |
| `changedRows(prev, next)` | which rows actually moved |

`changedRows` matters for performance: at sixty frames a second, rewriting every
row every frame is the easiest way to make a page stutter. The panel only
touches the DOM for values that changed.

## Valve leaflet articulation

`render/valve-leaflets.js` opens each cusp from the flow the model computes
through that valve, so the aortic valve is open during ejection and shut during
filling with nothing keyframed.

```js
const valves = mountValveLeaflets({
  getSnapshot: () => Heart.sim.state(),
  getMode: () => window.__atlasMode
});
// per frame
valves.tick();
```

### Stenosis caps the opening

A stenotic valve does not open fully, however hard the flow pushes. The opening
fraction is capped by the same `valveScale` the mesh geometry uses:

| Lesion | Valve | Cap |
|---|---|---|
| aortic stenosis | aortic | 0.60 |
| mitral stenosis | mitral | 0.62 |
| everything else | -- | 1.00 |

So `setPathology('aorticStenosis')` gives a valve that visibly stops at sixty
per cent, at the same time as the wall thickens and the panel shows a raised
gradient.

### Two traps, both real

**The key mismatch.** The pathology table speaks the atlas vocabulary
(`aorticValve`) while the model speaks short keys (`aortic`). Comparing them
directly never matched, so the cap was silently 1 and a stenotic valve opened
fully -- exactly what the module exists to prevent. Both spellings now normalise
before the comparison, and the tests check both.

**Binding mid-animation captures the wrong rest pose.** Base transforms are
recorded at bind time. A controller that binds while another has already moved
the cusps records the displaced pose as its rest, so its `reset()` leaves the
valve stuck open. Bind once, or call `reset()` before rebinding. There is a test
that reproduces this deliberately.

### The honest limitation

A real cusp hinges at the annulus. These cones have no individual pivots, so
sliding and tilting them is an approximation. It reads correctly at normal
viewing size and would not survive a close-up. Fixing it properly means
rebuilding each cusp around its own pivot group -- a geometry change in the
atlas, not something a binding can do.

## Pathology on the mesh

`render/atlas-pathology.js` makes the mesh agree with the lesion the panel is
already reporting: cavity dilates, wall thickens, valve ring narrows.

```js
const pathology = mountAtlasPathology({
  getSnapshot: () => Heart.sim.state(),
  getMode: () => window.__atlasMode,
  intensity: 1
});
// per frame
pathology.tick();
```

`PATCH-PATHOLOGY.md` has the wiring.

| Lesion | Cavity | Wall | Valve |
|---|---|---|---|
| aortic stenosis | unchanged | +20 % | aortic 0.60 |
| mitral stenosis | unchanged | unchanged | mitral 0.62 |
| aortic regurgitation | +22 % | +15 % | unchanged |
| mitral regurgitation | +12 % | +6 % | unchanged |
| systolic heart failure | +42 % | +16 % | unchanged |
| concentric hypertrophy | -14 % | +34 % | unchanged |

### The invariant that caught a real bug

Scaling the cavity and the wall independently broke as soon as the cavity grew
faster than the wall -- which is exactly what a dilated ventricle does. In heart
failure the cavity went to 1.42 while the wall went to only 1.16, and the
cavity poked straight through the wall shell.

The first fix was a blanket floor of 1.02 on the wall factor, which also
inflated the wall at NORMAL, where nothing should move. The floor now comes from
the actual base radii:

    wallBase * wallFactor > cavityBase * cavityFactor

so the normal case is untouched and every lesion keeps the wall outside. There
is a test that loops over all seven lesions and asserts it, not just the one
that exposed it.

### These factors are illustrative, not derived

The simulator computes volumes in millilitres. The atlas mesh is a decorative
sphere with its own arbitrary radius. Mapping one onto the other with a fitted
factor would be inventing a relationship that does not exist.

The geometry factors are therefore stated per lesion, chosen to match the
direction and rough magnitude of what the physiology does, and labelled as
illustrative in the code. The pressures and volumes on the panel are the real
numbers; the mesh is the illustration.

`intensity` scales every change toward normal: 0.5 halves it, 0 leaves the mesh
untouched.

## Wringing on the real ventricle

`render/atlas-wringing.js` writes the wringing into the left ventricle's
position buffer every frame. Base and apex rotate in opposite directions, so the
ventricle wrings rather than swells -- and that comes from the helical fibre
field, not from an animation curve.

```js
const wringing = mountAtlasWringing({
  getSnapshot: () => Heart.sim.state(),
  getMode: () => window.__atlasMode,
  gain: 1
});
// per frame
wringing.tick();
```

`PATCH-WRINGING.md` has the wiring.

### Finding the mesh without a mesh name

It reads `window.__atlasHeart.cm` and matches on `userData.p.n === 'Left
ventricle'`. No object names needed, and renaming an object breaks nothing.

The atlas builds each chamber from its own SphereGeometry, so deforming one
chamber's buffer cannot affect another. That is worth stating because it is not
obvious: if two chambers shared a geometry, this would twist both at once.

### This is the one module that writes

Everything else in the project only reads a snapshot. This one mutates a
geometry buffer the atlas owns. Two consequences:

- Disabling resets the buffer to the captured rest positions, so the mesh does
  not stay stuck mid-twist. There is a test for exactly that.
- If the atlas rebuilds the geometry without resetting `cm`, the captured rest
  positions go stale and the mesh deforms from the wrong baseline. Calling
  `rebind()` after a scene rebuild avoids it.

### Gain belongs on the frame

`gain` scales the contraction frame, not the deformer. Applying it in both
places squares it; applying it only inside the deformer made `lastFrame()`
silently disagree with what was written to the geometry. It now scales base,
apex, net twist, opposition and every shell, and a test asserts both the
scaling and that the direction is preserved.

## The tissue as a surface

`render/tissue-surface.js` replaces the point cloud with a surface. Same inputs,
same `update(16)` call -- it is a drop-in swap.

```js
import { createTissueSurface } from '/js/heart/model/render/tissue-surface.js';

const tissue = createTissueSurface({ header, bytes, width: 260, height: 200, scale: 4.2 });
panel.element.appendChild(tissue.element);
```

`PATCH-SURFACE.md` has the wiring.

### Why it is affordable

The mask never changes, so the surface is extracted ONCE at mount and only the
colours are recomputed per frame. Extracting a surface every frame would be
thousands of times more work for an identical result.

Extraction is a boundary walk: for every tissue cell, emit a quad wherever a
neighbour is not tissue. Faces between two tissue cells are interior and are
dropped, which is what makes the result a surface rather than a pile of cubes.

### Verified counts

| Input | Vertices | Quads |
|---|---|---|
| one cell | 8 | 6 |
| two touching cells | 12 | 10 |
| 2x2x2 block | 26 | 24 |

Two touching cells give 10 quads, not 12, because the shared face is dropped.
The 2x2x2 block gives 26 corners rather than 32 because the shared corners are
welded.

### The half-cell bug

Cell INDICES run 0..n-1, but cell CORNERS run 0..n. Centring on `(n-1)/2`
therefore left the surface half a cell off the origin: a full-grid block came
out with a mean corner coordinate of 0.5 instead of 0.

The corner span is what has to be centred, so the divisor is `n/2`. It is a
half-cell shift -- small enough to look like nothing and large enough to put the
anatomy in the wrong place.

### Honest note

The surface is faceted: one flat quad per exposed cell face. It reads as a wall
at normal size and would not survive a close-up. Smoothing it means a
marching-cubes pass over the potential field rather than a boundary walk over
the mask, which is a different and much heavier piece of work.

## The tissue cloud on a plain canvas

`render/tissue-canvas.js` draws the exported fibrillation frames as a rotating
point cloud, coloured by transmembrane potential. No WebGL, no Three.js, no
second renderer: the points are projected by hand and painted back to front.

```js
const tissue = createTissueCanvas({ header, bytes, width: 260, height: 200 });
panel.element.appendChild(tissue.element);
// per frame
tissue.update(16);
```

`PATCH-TISSUE.md` has the wiring.

In fibrillation the amber region never settles -- it chases itself around the
wall as a scroll wave, which is what ventricular fibrillation physically is.

### Why weak perspective

The projection is a rotation about the vertical axis plus a weak perspective
divide. A full projection matrix would add arithmetic without changing what you
see: the cloud is small relative to the camera distance.

### Why a canvas and not the scene graph

The panel and this viewer both only read data. Neither can corrupt the atlas
scene or fight it for control of a mesh. That is also what makes the maths
testable: `projectPoint`, `projectCloud` and `depthOrder` are pure functions
with no canvas in sight, and `drawCloud` takes anything with the standard 2D
context API -- so it runs against a stub in node.

Twelve tests cover the projection: centre maps to centre, +x maps right, +y maps
up (canvas y is flipped), a quarter turn moves x into depth, and the painter's
order really is farthest-first.

## Rendering the wringing

`wringing-view.js` turns a contraction frame into a vertex deformation. Each
vertex is rotated about the long axis by an amount that interpolates between
the basal and apical rotation, and its radius is scaled by the wall thickening.

```js
import { createWringingDeformer } from '/js/heart/model/render/wringing-view.js';
import { contractionFrame } from '/js/heart/model/mechanics/fibre-contraction.js';

const deformer = createWringingDeformer(ventricleMesh, { axis: 'y', gain: 1 });

// per frame
deformer.update(contractionFrame(snapshot.e_v));
```

Measured on a cylinder at full activation: base -8.1 degrees, apex +4.8
degrees, radius 0.500 to 0.585.

### Two rules that make it safe per frame

**The deformation is always computed from the captured rest positions, never
accumulated.** A cumulative twist winds the mesh up until it tears. There is a
test that re-applies a frame to an already-deformed buffer and asserts the
result differs, which is exactly the trap being documented.

**The caller's buffer is written in place**, so nothing allocates per frame.

The `gain` option exaggerates the twist without changing its direction, which
is useful when the chamber is small on screen. At gain 1 the angles are the
modelled ones.

## Lungs and rib cage: geometry yes, coupling no

`inhomogeneity.js` models the torso as regions rather than one conductor: two
lung ellipsoids at a quarter of muscle conductivity, and a rib cage shell at
twice muscle.

```js
CONDUCTIVITY = { torso: 1.00, lung: 0.25, ribCage: 2.00, blood: 3.00, fat: 0.40 }
```

### What is verified

| Check | Result |
|---|---|
| lung contrast | -0.600 |
| rib cage contrast | +0.333 |
| regions built | torso, leftLung, rightLung, ribCage |
| zero contrast vs homogeneous | max difference 3.1e-15 |
| zero contrast doubling | 2.000000 |

The zero-contrast limit is the important one: with every region at the same
conductivity the new solver reproduces the existing homogeneous solve to
machine precision. That means the extension is built on something already
verified rather than being a separate set of numbers.

### What does NOT work, and why

**The coupled solve produces no contrast effect.** With a genuine interior
ellipsoid at contrast -0.6, the interior potential comes out 0.00e+0 and the
torso differs from homogeneous by 2.2e-15.

The cause is structural, not a coefficient to tweak. The outer torso surface is
entered with contrast 0, because the homogeneous formulation already folds its
conductor-to-air jump into the `2 * phi_inf` source term. So the only surface
carrying a double layer is the interior one, its rows receive no coupling from
the torso, and it solves to zero.

Fixing it means putting the outer surface's own contrast into the system and
re-deriving the source term accordingly. That is a real derivation and it has
not been done.

`applyMultiregion` therefore returns `coupled: false` when nothing reaches the
interior block, so a caller cannot mistake the unchanged field for a computed
one. Two tests pin the present behaviour so a future change cannot quietly
claim otherwise.

The geometry, the conductivity table and the contrast function are usable on
their own -- for display, for documentation, and as the input to the coupling
once it is derived properly.

## Anatomical torso surface

`torso-anatomical.js` replaces the plain ellipsoid with a surface built from
adult anthropometric proportions: shoulders wide, chest broad and flattened
front to back, waist narrower, hips widening again. Cross-sections are
superellipses rather than ellipses, because a chest is flatter front-to-back
than an ellipse of the same width.

```
node tools/run-torso-anatomical.mjs
```

Measured at 24 rings by 32 segments (770 nodes, 1536 triangles):

| Check | Result |
|---|---|
| solid angle from centre | 12.5664 sr = 4 pi exactly |
| closed surface | yes |
| normals | outward |
| constant field | 2.000000 |
| spread | 9.8e-13 |
| matrix build | 1432 ms |
| Einthoven error | 0.00e+0 |

Width profile, half-width in cm: hips 17.0, waist 15.1, upper chest 19.0,
shoulders 21.2, neck 8.0. The waist really is narrower than the shoulders,
which an ellipsoid cannot express.

### What "anatomical" does and does not mean here

It means proportioned like a body rather than a mathematical solid. It does NOT
mean patient-specific: there is no imaging behind it, so absolute potentials are
not calibrated to any real subject. Those need a segmented CT or MRI surface,
and no amount of procedural shaping substitutes for it.

### The closure test that caught a real error

A closed surface subtends exactly 4 pi at an interior point. The first build
came out at -4 pi: the magnitude was right, so the surface was closed, but the
sign said the normals pointed inward.

The constant-field test still passed, because the row-sum correction forces it
to 2 whatever the winding is. That is worth knowing -- it means the doubling
test cannot detect an orientation error, and the solid-angle check is the one
that can. Both are in the suite now.

Rather than hand-derive a winding rule, the mesh measures its own signed volume
and flips the whole surface if it is inside-out. A rule derived by hand drifts
out of step the moment the triangle generation changes; a measurement cannot.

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

`node test.mjs` -- 263 checks covering haemodynamics, valve sequence, ECG lead
consistency, cellular ranges, coronary phase, sound detection, the four autonomic
scenarios, all six rhythms, the renderer mappings, six pathologies, the atlas scene binding and the
reaction-diffusion tissue solver, the ECG bridge, the 3D ventricle and the
3D ECG source, the fibrillation renderer, the torso volume conductor and the
facade, anisotropic conduction, fibre contraction, the wringing deformation
bidomain, the distributed torso coupling, anisotropic bidomain and the exact
elliptic solver and exact solving in the anisotropic bidomain, the 5D overlay panel, the tissue canvas, the wringing binding, the pathology geometry, the valve leaflets, the anatomical torso and the torso inhomogeneity
geometry and the tissue surface.
