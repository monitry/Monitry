# E&M Lab: AP Physics C electricity and magnetism simulations

A static teaching website with 17 interactive simulations covering AP Physics C:
Electricity and Magnetism, Units 8–13. Each topic page pairs a live simulation with
a short lesson, the key equations, guided "Try this" experiments, a self-checking
quiz with explanations, and exam tips.

This folder is self-contained. It is unrelated to the Monitry app in the rest of the
repository and shares no code with it.

Sister site: `../mech-lab` (AP Physics C: Mechanics, Units 1–7) was built from a copy of
this engine. Its README lists what changed there (for example `D.fit` for text that must
fit narrow screens, and readout `.label()`); port those back if you need them here.

## Running it

There is no build step and there are no dependencies. Either open `index.html`
directly in a browser, or serve the folder:

```bash
cd em-lab && python3 -m http.server 8765
```

Then visit http://localhost:8765/. Every script is a classic (non-module) script, so
`file://` works too.

## File layout and load order

```
em-lab/
  index.html          page shell: top bar, home page, empty #topic container, footer
  css/style.css       all styles; design tokens at the top (light and dark via light-dark())
  js/core.js          Lab namespace: units, constants, maths markup, number formatting,
                      colours, the Sim class (canvases, loop, controls, readouts) and D (drawing)
  js/physics.js       Lab.P: field/potential maths, field-line tracing, contours, heat maps,
                      the circuit solver, drag helper; adds D.fieldLines/D.contours/D.heat
  js/topics/unit8.js  coulomb, fields, continuous, gauss   (+ Lab.hero, the home-page sim)
  js/topics/unit9.js  potential, energy
  js/topics/unit10.js conductors, capacitor
  js/topics/unit11.js resistance, kirchhoff, rc            (+ Lab.transient, shared with lr)
  js/topics/unit12.js lorentz, wires
  js/topics/unit13.js faraday, rails, lr, lc
  js/app.js           routing, home page, topic page rendering, quiz, progress storage
  tools/check.js      Playwright smoke test (not part of the site)
```

Scripts load in this order: `core.js`, `physics.js`, `topics/unit8.js` to `unit13.js`,
then `app.js`. Topic files only register topics. `app.js` runs last and renders the page.

## Architecture

### Global namespace

Everything hangs off `window.Lab`:

| Name | What it is |
| --- | --- |
| `Lab.units` | The six units (number, name, exam weighting) |
| `Lab.topics`, `Lab.topic(def)` | Topic registry. Order of registration = order on the site |
| `Lab.k`, `Lab.eps0`, `Lab.mu0`, `Lab.e` | SI constants |
| `Lab.M(s)`, `Lab.T(html)` | Maths markup (see below) |
| `Lab.fmt(v, unit, sig)` | SI-prefixed value, e.g. `Lab.fmt(0.0211, 'N')` returns `21.1 mN`. Values below 1e-14 show as 0 |
| `Lab.fix(v, d, unit)` | Fixed decimals with a real minus sign |
| `Lab.fq(v, unit, d)` | Signed value (`+2.0 µC`) |
| `Lab.sci(v, sig)` | Scientific notation (`1.60 × 10⁻¹⁶`), for very small values such as particle forces |
| `Lab.C` | Current theme colours as canvas-ready strings (refreshed on theme change) |
| `Lab.rgba(col, a)` | Add alpha to a colour from `Lab.C` |
| `Lab.Sim` | Simulation class (below) |
| `Lab.live` | Set of running Sims; theme changes redraw them all |
| `Lab.D` | Drawing helpers |
| `Lab.P` | Physics helpers |

### Routing and pages (`app.js`)

* Plain hash routing: empty hash or `#units` shows the home page, `#<topicId>` shows
  a topic. Use plain `#name` hashes only, never `#/path`.
* The home page shows the hero simulation (`Lab.hero`), unit cards with progress, and
  a "how each topic works" band.
* A topic page has a sidebar (hidden under 1100 px), breadcrumb, title, lede, the
  simulation (`.simwrap > .sim > .stage + .panel`, then `.readouts`), lesson,
  equations, "Try this" checklist, quiz, exam tips, and previous/next links.
* Only one topic Sim exists at a time. Navigating calls `destroy()` on the old one.
* Progress is stored in `localStorage` under `emlab-progress-v1` as
  `{ q: { topicId: [true|false per question] }, t: { topicId: [checked try-this indices] } }`.
  Every access is wrapped in try/catch, so the site works when storage is blocked.

### Topic definition

```js
Lab.topic({
  id: 'coulomb',              // URL hash and storage key: keep stable
  unit: 8,                    // which Lab.units entry it belongs to
  title: 'Coulomb’s law',
  short: 'One-line summary for the unit cards.',
  lede: 'Sentence under the title.',
  lesson: `<p>HTML with $inline maths$.</p><h3>Subheading</h3>…`,
  eqs: [['F = k frac{|q_1q_2|}{r^2}', 'Caption, may use $maths$.']],  // equation strings are maths markup
  tryThis: ['Things to do with the sim (HTML + $maths$).'],
  quiz: [{ q: 'Question', a: ['option', 'option', …], c: 1 /* correct index */, why: 'Explanation' }],
  tips: ['Exam tips.'],
  sim(S) { /* build controls and set S.draw / S.step (see below) */ },
});
```

To add a topic, add a `Lab.topic({...})` call to the unit file where it belongs.
Topics show up in registration order. If it is a new unit, add it to `Lab.units` and
add a `<script>` tag to `index.html` before `app.js`.

### The Sim class (`core.js`)

`app.js` creates `new Lab.Sim(rootElement, id)`, calls `def.sim(S)`, then `S.start()`.
Inside `sim(S)`:

**Canvases**
* `S.main` is the main canvas. `S.graph(h)` adds a graph canvas of height `h` under it.
  Each canvas object is `{ cv, ctx, W, H, dpr }`, where W and H are CSS pixels.
* `const ctx = S.begin(o)` resets the transform for DPR, fills the stage colour, and
  returns the context. Always draw in CSS pixels.
* `S.view(worldW, worldH)` returns a world view, centred, with y pointing up. Call
  `v.fit()` at the start of each draw. Use `v.x(m)`, `v.y(m)` to convert world to pixels,
  `v.wx(px)`, `v.wy(py)` to convert back, and `v.s` for pixels per metre.

**Loop**
* Set `S.draw = () => {...}`. It runs every frame while animating, otherwise only after
  `S.redraw()`.
* Set `S.step = (dt) => {...}` for time evolution. `dt` is in seconds and capped at
  0.05. It only runs while `S.playing`, which starts false when the user prefers reduced
  motion.
* If `draw` throws, the error is logged and the Sim stops (`S.alive = false`).
  `tools/check.js` checks this flag.

**Controls**
Controls are appended to the panel, or to `S.cur` if that is set (used for groups).
* `S.slider({ id, label, min, max, step, value, fmt, on, log })` returns `{ v, set(v, fire), label(t), show(b) }`.
  With `log: true`, the slider moves logarithmically between min and max.
* `S.seg({ id, label, opts: [[value, text], …], value, on })` returns `{ v, set, show }`. It is a segmented button group.
* `S.check({ id, label, value, on })` returns `{ v, … }`. It is a switch.
* `S.buttons([[label, fn, 'pri'?], …])`.
* `S.transport({ reset, resetLabel })` adds Play/Pause plus an optional reset button,
  and defines `S.setPlaying(bool)`.
* `S.group(title)` returns a container. `S.note(html)` and `S.box()` add a note or a box.
* `S.readout(label)` returns a setter `f(text)` for one cell in the readout bar.
  Call `f.show(false)` to hide it. Setters skip DOM writes when the text is unchanged.

**Input**
`S.pointer({ down(x, y), move(target, x, y), up(target), hover(x, y) })` handles pointer
input. `down` returns a drag target or null. For draggable charges, use
`Lab.P.drag(S, view, () => list, { onSelect, clamp, onMove, extra })`.

### Drawing helpers `Lab.D`

| Helper | Draws |
| --- | --- |
| `grid` | background grid |
| `line` | a line |
| `poly` | a polyline |
| `arrow` | an arrow |
| `circle` | a circle |
| `text(ctx, s, x, y, { col, size, weight, align, halo, bg })` | text. `halo` draws an outline in the given colour; `bg` draws a solid rounded tag behind it, for busy backgrounds |
| `charge(ctx, x, y, q, r, selected)` | a red or blue disc with a sign |
| `sign` | a small + or − mark |
| `bsym(ctx, x, y, s, out, col)` | ⊙ (out of page) or × (into page) |
| `wireEnd` | a wire seen end-on |
| `elem(ctx, type, x1, y1, x2, y2, col)` | a circuit element: `'R'` resistor, `'V'` battery (a = −, b = +), `'C'` capacitor, `'L'` inductor, `'W'` wire |
| `along(path, phase, gap)` | returns evenly spaced points along a path (moving current dots) |
| `dots` | dots at the given points |
| `plot(ctx, rect, { xmin, xmax, ymin, ymax, series, marks, hmarks, dots, yl, xl })` | a line graph. `yl` is the label at top left; `xl` is the axis label, top right if it fits, otherwise just above the axis |
| `bars(ctx, rect, items, max, signed)` | a bar chart |

**Plot label text is plain canvas text.** Do not put maths markup or `_` subscripts in it.
Use words or Unicode (`R₁`, `ε`, `Φ`).

### Physics helpers `Lab.P` (`physics.js`)

* `P.Ew(charges, x, y, unitQ)` and `P.Vw(...)` give the field and potential of point
  charges in world units (metres). Charges are in nC by default.
* `P.lines(charges, { per, b, off })` traces field lines: RK2 midpoint, with lines per
  charge proportional to |q|. Lines start from positive charges, and negative charges
  get their leftover share. A charge with `ghost: true` adds to the field but never ends
  a line; the image charges in the conductor shell use this. `D.fieldLines` draws them
  with arrowheads.
* `P.sample(f, W, H, cell)` samples a function on a grid. `D.contours` draws
  marching-squares equipotentials. `D.heat` draws a diverging red/blue heat map through
  an offscreen canvas.
* `P.solve(nNodes, elems, groundNode)` is a modified nodal analysis solver with
  Gaussian elimination. Elements are `{ type: 'R'|'V'|'W', a, b, v }`. It returns node
  voltages and writes `e.I` (current from a to b) and `e.dV` onto each element.

### Numerical methods by topic

| Topic | Method |
| --- | --- |
| fields, potential, hero | Superposition of point charges; field lines by RK2; contours by marching squares |
| continuous | Finite sum over N pieces, compared with the exact closed-form result (ring axis, rod bisector, rod axis) |
| gauss | Flux by numerical integration over the Gaussian surface (point mode); other modes use symmetry formulas |
| energy | Velocity Verlet with an adaptive step. Total K + U is shown, and stays constant |
| conductors | Two spheres: charge flows exponentially toward equal potential. Shell: the cavity field uses an image charge |
| capacitor | Parallel-plate formulas with a partly inserted dielectric (two capacitors in parallel) |
| kirchhoff | MNA solver; loop-rule terms are computed along preset loops |
| rc, lr | Exact exponential updates (`Lab.transient(S, 'RC'|'LR')`), so the time step cannot cause errors |
| lorentz | Boris pusher (keeps \|v\| exact in a pure B field); optional crossed E for a velocity selector |
| wires | Superposition of infinite wires. Field lines are contours of A_z = −(μ0/2π) Σ I ln r. Ampère loop circulation is computed numerically |
| faraday | Analytic flux Φ(t) and emf for the moving loop and the changing field; Lenz direction from the sign |
| rails | Exact exponential approach to terminal velocity under constant pull, or decay when coasting |
| lc | RK4; the animation is slowed so one period lasts about 3 s; optional resistance |

All internal quantities are SI. Animations that would be too fast (particles, LC
oscillation) are slowed, and the readouts always show real values.

### Maths markup (`Lab.M`, used through `$...$` in any lesson, caption, label or quiz text)

* Single letters are italic. Words of 4 or more letters stay upright (3 or more inside
  subscripts and superscripts).
* `_x` and `_{...}` give subscripts; `^x` and `^{...}` give superscripts.
* `frac{a}{b}`, `sqrt{x}`, `vec{E}`, `hat{r}`.
* `-` becomes a real minus sign. `~` gives a thin space, e.g. `k~dq`.
* **No backslashes.** The text lives in JS template literals, where `\c` and similar
  break or silently vanish. Type Greek letters and symbols directly (ε, μ, ∮, ·, ×).

### Design tokens (`css/style.css`)

| Token | Use |
| --- | --- |
| `--cu` | Copper accent: top bar, primary buttons |
| `--stage` | Simulation background |
| `--pos` | Positive charge (red) |
| `--neg` | Negative charge (blue) |
| `--field` | E-field arrows |
| `--mag` | B fields (purple) |
| `--cur` | Moving current dots (amber) |

Other tokens: `--bg`, `--ink`, `--mut`, `--line`, `--card`, `--cu2`, `--cut`, `--grid`,
`--good`, `--bad`.

* Fonts: Archivo for titles, Inter for body text, STIX Two Text for maths.
* Light and dark themes both come from `light-dark()`. A canvas cannot read those CSS
  variables directly, so `Lab.readColors()` resolves them through a hidden probe element.
* Layout: the simulation is a grid of the canvas plus a 310 px panel, stacked below
  960 px. The main canvas is 16:10, or 4:3 below 600 px.
* The readout bar is a wrapping flex row; cells stretch to fill each row.

## Testing

```bash
cd em-lab && python3 -m http.server 8765 &
node tools/check.js            # all topics
node tools/check.js rc lc      # some topics
```

`tools/check.js` uses Playwright: `require('playwright')`, plus a Chromium it can launch.
For every topic it screenshots the page into `$SHOTS` (default `./shots`), clicks every
segmented button and switch, and drags every slider to min, max and middle. It then
prints console errors and whether the Sim is still alive. The exit code is non-zero if
any topic fails.

Look at the screenshots as well, at 1280 px and at about 390 px wide. Most bugs found
so far were visual: labels colliding or running off the canvas.

## Publishing notes

The site is also published as a claude.ai artifact (multi-file: index.html, css/, js/).
These rules apply there:
* Only plain `#hash` routes.
* No `alert()` or `confirm()`.
* `localStorage` is used only for conveniences.
* `<meta name="claude:search">` is required in `index.html`.

## Work log

* **Initial build.** All 17 topics, home page, progress tracking, quiz, light and dark themes.
* **Visual pass.**
  * Graph x-axis labels moved to the header row.
  * Ring graph peak no longer clipped.
  * Sideways field shows "0 (cancels)" instead of float noise.
  * Readout bar no longer leaves an empty grey block.
  * Small sphere labels moved below the sphere.
  * Circuit labels kept on screen: wider margins that scale with width, vertical element labels stacked on one side, compact names-only mode on narrow screens.
  * Field labels drawn on a solid tag over the × field symbols.
  * Raw `_` subscripts removed from canvas labels.
  * Lorentz force readout uses scientific notation, since about 1e-16 N used to show as 0.

### Ideas not done yet
* A Biot–Savart topic (field on the axis of a current loop) and a displacement current / Maxwell's equations summary.
* Keyboard control for dragging charges (sliders and buttons are already keyboard-accessible).
* A printable formula sheet built from every topic's `eqs`.
