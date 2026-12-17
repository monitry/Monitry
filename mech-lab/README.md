# Mech Lab: AP Physics C mechanics simulations

A static teaching website with 20 interactive simulations covering AP Physics C:
Mechanics, Units 1–7. Each topic page pairs a live simulation with a short lesson, the
key equations, guided "Try this" experiments, a self-checking quiz with explanations,
and exam tips.

It is the sister site of `../em-lab` (AP Physics C: E&M) and was built by copying that
site's engine. This folder is self-contained: it shares no files with `em-lab` or with
the Monitry app in the rest of the repository. **Read `../em-lab/README.md` for the
engine** (Sim class, controls, routing, maths markup, quiz and progress storage). This
file covers what is different here and how the mechanics topics work.

## Running it

There is no build step and there are no dependencies.

```bash
cd mech-lab && python3 -m http.server 8766
```

Then visit http://localhost:8766/. Opening `index.html` directly (`file://`) also works.

## File layout and load order

```
mech-lab/
  index.html          page shell (title "Mechanics simulation lab", claude:search meta, footer g = 9.8)
  css/style.css       copied from em-lab; design tokens changed to teal + mechanics colours
  js/core.js          engine copied from em-lab, with the changes listed below
  js/mech.js          Lab.P (integrators, frames, graph helpers) and mechanics drawing helpers
  js/topics/unit1.js  graphs, projectile, relative        (+ Lab.hero, the home-page launcher)
  js/topics/unit2.js  forces, connected, com, drag, circular
  js/topics/unit3.js  work, energy
  js/topics/unit4.js  impulse, collisions
  js/topics/unit5.js  rotkin, torque, inertia
  js/topics/unit6.js  rolling, angmom, orbits
  js/topics/unit7.js  shm, pendulum
  js/app.js           copied from em-lab; only the storage key differs
  tools/check.js      Playwright smoke test (not part of the site)
```

Scripts load in this order: `core.js`, `mech.js`, `topics/unit1.js` … `unit7.js`, `app.js`.

## Differences from em-lab's engine (`core.js`, `app.js`)

* `Lab.units` lists Units 1–7 with their exam weightings (see "Units and weightings").
* Constants: `Lab.g = 9.8`, `Lab.G = 6.674e-11`. All internal values are SI.
* Colour list `CK` (the canvas colours resolved from CSS): `bg ink mut line card stage grid
  force vel rope acc good bad obj cu cut`.
* Maths markup: the upright-word list adds `cm`, `eq`, `rot`, `tr`, `esc`, `app`.
* The E&M drawing helpers (`charge`, `sign`, `bsym`, `wireEnd`, `elem`) were removed.
* `Sim.start()` calls `fit()` before the first draw, so canvases have real sizes from the
  first frame.
* `D.text(..., { maxW })` squeezes text into a width (canvas `fillText` maxWidth).
* **`D.fit(ctx, variants, x, y, maxW, o)`** draws the first of several wordings that fits in
  `maxW` px (trying 1–2 px smaller fonts too) and returns the string drawn. Use it for every
  title or caption that can be long. Pass `['long wording', 'shorter', 'shortest']`.
* `D.plot`'s `yl` may be such a list of wordings; it is fitted to the plot width (plus
  `o.ylRoom`).
* `D.bars` items may have `short` (used when the slot is narrow) and `txt` (value printed by
  the bar); both are fitted to the slot width.
* A readout setter has `.label(text)` to change its label (used by `angmom`, whose modes
  reuse the same six readout cells).
* Progress is stored in `localStorage` under `mechlab-progress-v1`.

## `mech.js`: mechanics helpers

`Lab.P`:

| Helper | What it does |
| --- | --- |
| `P.rk4(y, f, h)` | One classic RK4 step for a state array `y` with derivative `f(y)` |
| `P.hist(span)` | Rolling history array for graphs: `h.add([t, ...values])` keeps the last `span` seconds; `h.col(i)` gives `[t, value_i]` pairs; `h.clear()` |
| `P.nice(v)` | Round up to a nice axis limit (1, 2, 2.5, 5 × 10ⁿ) |
| `P.deg` | π/180 |
| `P.frame(o, x0, x1, y0, y1, pad)` | World-to-pixel frame showing the box [x0, x1] × [y0, y1] (y up), centred, aspect kept. Returns `{ s, x(), y(), wx(), wy() }`. Works at any scale (the orbit view uses metres, about 2e-5 px/m) |
| `P.shade(ctx, pts, X, Y, col)` | Fill between a plotted series and y = 0 (work as area, impulse as area) |

`Lab.D` additions:

| Helper | Draws |
| --- | --- |
| `spring(ctx, x1, y1, x2, y2, col, n, w, lw)` | zig-zag spring with `n` coils |
| `block(ctx, cx, cy, w, h, ang, fill, label, o)` | rounded box rotated by `ang` (counter-clockwise), optional label |
| `ground(ctx, x1, y1, x2, y2, col)` | surface line with hatching on the right-hand side of the direction: below for left-to-right, above for right-to-left (ceilings) |
| `vec(ctx, x, y, dx, dy, col, label, { w, head, off, lx, ly, size })` | labelled vector in pixels |
| `pulley(ctx, x, y, r, ang)` | pulley with a spoke |
| `wheel(ctx, x, y, r, ang, kind, col)` | hoop / disk / sphere seen face-on, with a radius line and dot so rotation shows |
| `ebars(ctx, rect, items, max, title)` | energy bars with values (title may be a list of wordings) |

### Colour meanings (keep them consistent)

| Token | Meaning |
| --- | --- |
| `force` (red) | forces, thermal energy |
| `vel` (blue) | velocity, translational kinetic energy |
| `acc` (purple) | acceleration, rotational kinetic energy, spring energy |
| `good` (green) | gravitational potential energy |
| `obj` (amber) | objects: blocks, balls, carts, masses |
| `rope` (grey) | strings, rods, ground, supports |
| `cut` (teal) | the main traced quantity (x(t), θ(t), orbit trail), the accent |
| `ink` | totals (total energy, total momentum, net torque); drawn thicker, and called "thick" in labels because it is white in dark mode |

Canvas labels are plain text: no `_` subscripts and no maths markup. Use Unicode (`m₁`,
`aₜ`, `θ₀`, `ℓ/√12`) or words; there is no Unicode subscript y, so write `vy`.

## Topics and methods

| Topic | Unit | Simulation | Method |
| --- | --- | --- | --- |
| hero (home page) | – | drag-to-aim launcher, auto-fires | analytic projectile |
| graphs | 1 | cart with x, v, a graphs; time scrub; tangent line and shaded areas | analytic (constant a, or a = kt) |
| projectile | 1 | launches with trails (up to 4), components, vx/vy graph | analytic |
| relative | 1 | boat crossing a 100 m river, seen from the bank or a raft; vector-triangle inset | analytic |
| forces | 2 | block on an incline, FBD, static vs kinetic friction, friction vs push graph | static/kinetic friction logic |
| connected | 2 | block on a table with a hanging mass, or an Atwood machine | analytic constant acceleration |
| com | 2 | draggable point masses, or a non-uniform rod (λ linear or quadratic) | analytic x_cm, slices drawn |
| drag | 2 | linear drag: from rest, thrown down fast, or coasting | exact exponential solution |
| circular | 2 | ball on a string (cut it), banked curve, vertical circle | analytic; vertical circle by RK4, slack → projectile until the string is taut again |
| work | 3 | constant, rising (F ∝ x) or spring force on a block; F–x area and energy bars | RK4 |
| energy | 3 | bead on a wire (valley, two valleys, hill), optional friction, U(x) graph with turning points | RK4 in x along the track with tangential acceleration |
| impulse | 4 | ball into a spring-damper pad, slowed 4×; F–t graph keeps the last runs | RK4; damping ratio chosen from the bounciness e |
| collisions | 4 | two carts: elastic, inelastic (e), perfectly inelastic; p–t graph, KE bars | analytic, coefficient of restitution |
| rotkin | 5 | wheel with constant α; marked point with v, aₜ, a꜀ | analytic |
| torque | 5 | beam with draggable masses, movable pivot, beam mass, angled pull; supports can be removed | torque sum; tips with damped rotation, clamped at ±18° |
| inertia | 5 | falling mass on a spool spins a hoop/disk/sphere/dumbbell; compares all four | analytic a = mg/(m + I/r²) |
| rolling | 6 | race of hoop, disk, sphere and frictionless block down 4 ramps; μ slider gives slipping | analytic (constant accelerations), rolling or slipping with kinetic friction |
| angmom | 6 | beads pulled in on a spinning rod; or a ball hitting a pivoted rod (sticks or elastic) | L held constant, ω = L/I; collision formulas about the pivot |
| orbits | 6 | satellite launched sideways at k × circular speed; equal-time slices; K/U/E graph | RK4 with a step of 0.4% of the local dynamical time √(r³/GM); time sped up so a bound orbit takes about 7 s |
| shm | 7 | spring-mass, horizontal or vertical; reference circle; x, v, a graphs and energy bars | exact phasor rotation each frame (no drift) |
| pendulum | 7 | simple pendulum next to a faint small-angle model; physical rod pendulum with pivot distance d | RK4 of θ″ = −(g/L) sin θ; exact period via the AGM formula; physical pendulum as a simple one of length I/(md) |

Useful exact results behind the readouts:
* Large-angle period: T = 2π√(L/g) / AGM(1, cos(θ₀/2)).
* Orbit from the launch point: E = ½v² − GM/r, a = −GM/2E, the other apsis at 2a − r,
  T = 2π√(a³/GM).
* Rolling needs μ ≥ β tan θ / (1 + β) with β = I/MR²; otherwise a = g(sin θ − μ cos θ) and
  α = μ g cos θ / (βR).
* Ball hitting a rod pivoted at its end (I = ⅓ML²), at distance d: sticking gives
  ω = mvd / (I + md²); elastic gives ω = 2mvd / (I + md²) and v′ = v(md² − I)/(I + md²).

## Units and weightings

From the College Board course framework (2024 onward), as found by web search:

| Unit | Name | Multiple-choice weighting |
| --- | --- | --- |
| 1 | Kinematics | 10–15% |
| 2 | Force and translational dynamics | 20–25% |
| 3 | Work, energy, and power | 15–25% |
| 4 | Linear momentum | 10–20% |
| 5 | Torque and rotational dynamics | 10–15% |
| 6 | Energy and momentum of rotating systems | 10–15% |
| 7 | Oscillations | 10–15% |

College Board pages could not be fetched from the build environment, so the
weightings came from search results. Check them against the current course and exam
description before relying on them.

## Testing

```bash
cd mech-lab && python3 -m http.server 8766 &
node tools/check.js              # all 20 topics
node tools/check.js shm orbits   # some topics
```

`tools/check.js` (Playwright) opens each topic, clicks every segmented button and switch,
drags every slider to min, max and middle, and reports console errors and whether the Sim
is still alive. Set `SHOTS=<folder>` for its screenshots.

Also look at screenshots at 1280 px and at 390 px wide, in light and dark mode. Most bugs
were visual: labels colliding or running off the canvas on phones. In the graph area,
use `D.fit` wordings and narrow layouts (`g2.W < 520`) rather than fixed pixel widths.

Last full run: all 20 topics alive with 0 errors. Desktop and phone screenshots reviewed,
with no horizontal overflow at 390 px. Physics spot-checked:
* incline friction
* Atwood/table acceleration and tension
* bank N and f
* collision velocities and KE loss
* impulse = Δp
* rolling a and μ needed
* falling-mass a and T
* orbit period and energy
* SHM period
* pendulum period at 30° (+1.7%)

## Publishing notes

Published as a claude.ai artifact (multi-file). The same rules as em-lab apply: plain
`#hash` routes only, no `alert()`/`confirm()`, `localStorage` for conveniences only, and
`<meta name="claude:search">` in `index.html`.

## Work log

* **Initial build.** Engine copied from em-lab and re-themed (teal accent, mechanics
  colours). Added `mech.js` and all 20 topics with lessons, equations, try-this lists,
  3 quiz questions each and exam tips. Home page with a drag-to-aim launcher.
* **Fixes while building:**
  * `P.frame` scale is never floored, because the orbit view needs about 2e-5 px/m.
  * `D.block` tolerates negative sizes before the first resize.
  * Vertical-circle slack phase ends when the string is taut again.
  * Atwood pulley widened so the blocks don't overlap.
  * Spring launch speed capped so the block can't pass the wall.
  * Energy hill track offset so U ≥ 0.
* **Phone pass.**
  * `D.fit` wordings for every long graph title.
  * Narrow layouts for the work, collisions, rolling and shm graphs.
  * Smaller relative-motion inset.
  * Torque labels moved off the ground line.

### Ideas not done yet
* Power (P = F·v) as its own small sim, e.g. a car climbing a hill at constant power.
* Rolling with slipping that turns into rolling (a bowling ball thrown with no spin).
* Damped and driven oscillations (beyond the AP C framework, but often asked about).
* Keyboard control for the draggable objects.
