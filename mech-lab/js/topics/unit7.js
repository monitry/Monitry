/* Unit 7: Oscillations — shm, pendulum. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'shm',
    unit: 7,
    title: 'Simple harmonic motion: a mass on a spring',
    short: 'Restoring force proportional to displacement gives sinusoidal motion.',
    lede: 'Pull the block and let go. Watch position, velocity and acceleration trade places, and energy flow between the spring and the block.',
    lesson: `
<p>When the net force on an object is proportional to its displacement from equilibrium and points back toward it, $F = -kx$, the motion is <b>simple harmonic</b>. Newton’s second law gives $frac{d^2x}{dt^2} = -frac{k}{m}x$, whose solution is</p>
<p style="text-align:center">$x(t) = A~cos(ωt + φ)$ with $ω = sqrt{frac{k}{m}}$.</p>
<p>The amplitude $A$ and phase $φ$ come from how it starts. The period $T = frac{2π}{ω} = 2πsqrt{frac{m}{k}}$ <b>does not depend on the amplitude</b>.</p>
<h3>Velocity and acceleration</h3>
<p>Differentiating: $v = -Aω~sin(ωt + φ)$ and $a = -Aω^2cos(ωt + φ) = -ω^2x$. Speed is largest ($Aω$) at equilibrium, where the acceleration is zero. At the ends the block stops and the acceleration is largest ($Aω^2$). The reference circle shows why: SHM is the shadow of uniform circular motion.</p>
<h3>Energy</h3>
<p>$E = frac{1}{2}mv^2 + frac{1}{2}kx^2 = frac{1}{2}kA^2$ stays constant, so $v = ωsqrt{A^2 - x^2}$.</p>
<h3>Hanging vertically</h3>
<p>Gravity stretches the spring by $mg/k$ to a new equilibrium. Measured from there, the motion is the same SHM with the same period. The spring’s and gravity’s potential energies combine into $frac{1}{2}ky^2$ plus a constant.</p>`,
    eqs: [
      ['F = -kx,~~ a = -ω^2x', 'Condition for SHM.'],
      ['x = A~cos(ωt + φ)', ''],
      ['ω = sqrt{frac{k}{m}} = 2πf,~~ T = 2πsqrt{frac{m}{k}}', ''],
      ['v_{max} = Aω,~~ a_{max} = Aω^2', ''],
      ['E = frac{1}{2}kA^2', 'Total energy.'],
    ],
    tryThis: [
      'Double the amplitude. Does the period change? What about the maximum speed?',
      'Make the mass 4 times bigger. By what factor does the period change?',
      'Pause where the block is at an end. What are $v$ and $a$ there? Then pause at the center.',
      'Switch to vertical. Where is the equilibrium now, and is the period different?',
    ],
    quiz: [
      { q: 'A mass on a spring has period 2 s. If the mass is quadrupled, the period becomes:', a: ['1 s', '2 s', '4 s', '8 s'], c: 2, why: '$T ∝ sqrt{m}$, so $T$ doubles to 4 s.' },
      { q: 'Where in the motion is the acceleration of the block largest?', a: ['at equilibrium', 'at the ends', 'halfway between', 'it is constant'], c: 1, why: '$a = -ω^2x$ is largest in magnitude where $|x| = A$.' },
      { q: 'At $x = A/2$, the fraction of the energy that is kinetic is:', a: ['1/4', '1/2', '3/4', 'all'], c: 2, why: '$U = frac{1}{2}k(A/2)^2 = frac{1}{4}E$, so $K = frac{3}{4}E$.' },
    ],
    tips: [
      'To show motion is SHM, derive an equation of the form $frac{d^2x}{dt^2} = -(constant)x$; then $ω^2$ is that constant.',
      'In a vertical spring problem, measure displacement from the new equilibrium and ignore gravity from then on.',
    ],
    sim(S) {
      const g2 = S.graph(180), L0 = 0.6, bw = 0.16;
      let x = 0.25, v = 0, t = 0, dragging = false;
      const hist = P.hist(6);
      const ori = S.seg({ id: 'ori', label: 'Spring', opts: [['h', 'Horizontal'], ['v', 'Vertical']], value: 'h', on: () => { circ.show(ori.v === 'h'); reset(); } });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 0.2, max: 2, step: 0.1, value: 1, fmt: (q) => Lab.fix(q, 1, 'kg') });
      const k = S.slider({ id: 'k', label: 'Spring constant $k$', min: 10, max: 100, step: 1, value: 25, fmt: (q) => `${q} N/m` });
      const A = S.slider({ id: 'A', label: 'Release from $x$', min: -0.4, max: 0.4, step: 0.01, value: 0.25, fmt: (q) => Lab.fix(q, 2, 'm'), on: () => reset() });
      const circ = S.check({ id: 'circ', label: 'Show the reference circle', value: true });
      S.transport({ reset: () => reset(), resetLabel: 'Release again' });
      S.note('Drag the block to a new start and let go. Changing $m$ or $k$ mid-swing keeps the current position and velocity.');
      const rT = S.readout('Period $T = 2πsqrt{m/k}$'), rF = S.readout('Frequency $f$'), rX = S.readout('Position $x$'), rV = S.readout('Velocity $v$'), rA = S.readout('Acceleration $a$'), rVm = S.readout('$v_{max} = Aω$'), rEq = S.readout('Equilibrium stretch $mg/k$');
      const om = () => Math.sqrt(k.v / m.v);
      const reset = () => { x = A.v; v = 0; t = 0; hist.clear(); };
      S.step = (dt) => {
        if (dragging) return;
        // exact update: rotate the (x, v/ω) phasor by ω·dt
        const w = om(), c = Math.cos(w * dt), s = Math.sin(w * dt), x1 = x * c + (v / w) * s;
        v = -x * w * s + v * c; x = x1; t += dt;
        hist.add([t, x, v, -w * w * x]);
      };
      let fr, vert;
      const blockAt = () => (vert ? [0, -L0 - (m.v * g) / k.v - 0 + x - bw / 2] : [x, bw / 2]);
      S.pointer({
        down(px, py) { if (!fr) return null; const [bx, by] = blockAt(); return Math.hypot(fr.x(bx) - px, fr.y(by) - py) < 40 ? 'b' : null; },
        move(_, px, py) { dragging = true; x = Lab.clamp(Math.round((vert ? fr.wy(py) + L0 + (m.v * g) / k.v + bw / 2 : fr.wx(px)) * 100) / 100, -0.4, 0.4); v = 0; hist.clear(); t = 0; },
        up() { dragging = false; A.set(x); },
        hover(px, py) { if (!fr) return false; const [bx, by] = blockAt(); return Math.hypot(fr.x(bx) - px, fr.y(by) - py) < 40; },
      });
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, w = om(), Am = Math.hypot(x, v / w), stretch = (m.v * g) / k.v;
        vert = ori.v === 'v';
        if (!vert) {
          const top = circ.v && Am > 0.005 ? 0.3 + 2 * Am + 0.04 : 0.4;
          fr = P.frame(o, -L0 - 0.1, 0.62, -0.2, top, 14);
          const wallX = fr.x(-L0 - bw / 2), floor = fr.y(0);
          ctx.fillStyle = Lab.rgba(C.rope, 0.35); ctx.fillRect(wallX - 14, fr.y(0.3), 14, floor - fr.y(0.3));
          D.ground(ctx, fr.x(-L0 - 0.1), floor, fr.x(0.62), floor, C.rope);
          D.line(ctx, fr.x(0), fr.y(-0.12), fr.x(0), fr.y(0.3), C.mut, 1, [4, 4]);
          D.text(ctx, 'x = 0', fr.x(0), fr.y(-0.15), { size: 11, col: C.mut, align: 'center' });
          for (const e of [-Am, Am]) D.line(ctx, fr.x(e), fr.y(-0.06), fr.x(e), fr.y(0), Lab.rgba(C.cut, 0.7), 1.5);
          D.spring(ctx, wallX, fr.y(bw / 2), fr.x(x - bw / 2), fr.y(bw / 2), C.rope, 12, 9);
          D.block(ctx, fr.x(x), fr.y(bw / 2), bw * fr.s, bw * fr.s, 0, C.obj, `${m.v}`, { size: 11 });
          D.vec(ctx, fr.x(x), fr.y(bw) - 10, Lab.clamp(v * 60, -140, 140), 0, C.vel, 'v', { w: 2.2 });
          const Fp = Lab.clamp(-k.v * x * 6, -140, 140);
          D.vec(ctx, fr.x(x) + (Math.sign(Fp) * bw * fr.s) / 2, fr.y(bw / 2), Fp, 0, C.force, 'F', { w: 2.2 });
          if (circ.v && Am > 0.005) {
            const cy = fr.y(0.3 + Am), R = Am * fr.s, py = cy + (v / w) * fr.s; // y on screen is down, so y = −v/ω maps to +v/ω px
            D.circle(ctx, fr.x(0), cy, R, null, Lab.rgba(C.cut, 0.6), 1.5, [4, 4]);
            D.line(ctx, fr.x(x), py, fr.x(x), fr.y(bw), Lab.rgba(C.cut, 0.5), 1, [2, 4]);
            D.line(ctx, fr.x(0), cy, fr.x(x), py, Lab.rgba(C.cut, 0.7), 1.5);
            D.circle(ctx, fr.x(x), py, 6, C.cut);
            D.text(ctx, 'reference circle', fr.x(0) + R + 8, cy, { size: 11, col: C.mut });
          }
        } else {
          const bottom = -L0 - stretch - 0.45, eqY = -L0 - stretch;
          fr = P.frame(o, -0.9, 0.9, bottom, 0.12, 14);
          const cx = fr.x(0), ceil = fr.y(0);
          D.ground(ctx, cx + 70, ceil, cx - 70, ceil, C.rope);
          const by = eqY + x;
          D.spring(ctx, cx, ceil, cx, fr.y(by), C.rope, 14, 9);
          D.line(ctx, cx - 60, fr.y(-L0), cx + 60, fr.y(-L0), C.mut, 1, [4, 4]);
          D.text(ctx, 'natural length', cx + 66, fr.y(-L0), { size: 11, col: C.mut });
          D.line(ctx, cx - 60, fr.y(eqY), cx + 60, fr.y(eqY), C.cut, 1.2, [6, 4]);
          D.text(ctx, 'equilibrium', cx + 66, fr.y(eqY), { size: 11, col: C.cut });
          D.line(ctx, cx - 70, fr.y(-L0), cx - 70, fr.y(eqY), C.mut, 1);
          D.text(ctx, `mg/k = ${Lab.fix(stretch, 2)} m`, cx - 76, fr.y((-L0 + eqY) / 2), { size: 11, col: C.mut, align: 'right' });
          D.block(ctx, cx, fr.y(by - bw / 2), bw * fr.s, bw * fr.s, 0, C.obj, `${m.v}`, { size: 11 });
          D.vec(ctx, cx + bw * fr.s / 2 + 16, fr.y(by - bw / 2), 0, Lab.clamp(-v * 60, -140, 140), C.vel, 'v', { w: 2.2 });
          D.vec(ctx, cx - bw * fr.s / 2 - 16, fr.y(by - bw / 2), 0, Lab.clamp(k.v * x * 4, -140, 140), C.force, 'Fnet', { w: 2.2 });
        }
        // graphs: x, v, a against t, plus energy bars
        const narrow = g2.W < 520, np = narrow ? 2 : 3, ew = narrow ? g2.W * 0.34 : Math.min(190, g2.W * 0.28), pw = (g2.W - ew - 16) / np, x0 = hist.length ? hist[0][0] : 0; // phones: drop the a(t) plot
        const gc = S.begin(g2);
        const lims = [P.nice(Math.max(Am, 0.05) * 1.15), P.nice(Math.max(Am * w, 0.05) * 1.15), P.nice(Math.max(Am * w * w, 0.05) * 1.15)];
        [[1, 'x (m)', C.cut], [2, 'v (m/s)', C.vel], [3, 'a (m/s²)', C.acc]].slice(0, np).forEach(([i, lab, col], j) =>
          D.plot(gc, { x: 8 + j * pw + 36, y: 30, w: pw - 44, h: g2.H - 56 }, { xmin: x0, xmax: x0 + 6, ymin: -lims[j], ymax: lims[j], series: [{ pts: hist.col(i), col }], yl: lab, xl: j === 0 ? 't (s)' : '' }));
        const K = 0.5 * m.v * v * v, E = 0.5 * k.v * Am * Am;
        const items = vert
          ? [{ label: 'K', v: K, col: C.vel }, { label: 'spring', short: 'spr', v: 0.5 * k.v * (stretch - x) ** 2 - 0.5 * k.v * stretch * stretch, col: C.acc }, { label: 'gravity', short: 'grav', v: m.v * g * x, col: C.good }, { label: 'total', v: E, col: C.ink }]
          : [{ label: 'K', v: K, col: C.vel }, { label: 'U spring', short: 'U', v: 0.5 * k.v * x * x, col: C.acc }, { label: 'total', v: E, col: C.ink }];
        const r = { x: g2.W - ew - 4, y: 30, w: ew, h: g2.H - 36 };
        D.fit(gc, vert ? ['Energy (J), U = 0 at eq.', 'Energy (J)'] : 'Energy (J)', r.x, 16, r.w, { size: 13, weight: 600 });
        D.bars(gc, r, items.map((q) => ({ ...q, txt: Lab.fix(q.v, 2) })), P.nice(Math.max(E, 0.01, vert ? k.v * stretch * Am + E : 0) * 1.15), vert);
        rT(Lab.fix(2 * Math.PI / w, 3, 's')); rF(Lab.fix(w / (2 * Math.PI), 3, 'Hz')); rX(Lab.fix(x, 3, 'm')); rV(Lab.fix(v, 3, 'm/s')); rA(Lab.fix(-w * w * x, 2, 'm/s²')); rVm(Lab.fix(Am * w, 3, 'm/s'));
        rEq.show(vert); rEq(Lab.fix(stretch, 3, 'm'));
      };
      reset();
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'pendulum',
    unit: 7,
    title: 'Pendulums: simple and physical',
    short: 'Small swings are simple harmonic; large swings take longer than the formula says.',
    lede: 'Swing a pendulum next to a faint copy that obeys the small-angle formula. At small angles they stay together; at large angles the real one falls behind.',
    lesson: `
<p>For a <b>simple pendulum</b> (a point mass on a light string of length $L$), the torque from gravity about the pivot gives $frac{d^2θ}{dt^2} = -frac{g}{L}~sinθ$. For small angles, $sinθ ≈ θ$ (in radians), and the equation becomes SHM with $ω = sqrt{g/L}$:</p>
<p style="text-align:center">$T = 2πsqrt{frac{L}{g}}$.</p>
<p>The period doesn’t depend on the mass or (for small swings) on the amplitude. For larger amplitudes $sinθ < θ$, so the restoring torque is weaker than the linear model predicts and the real period is longer: about 2% longer at 30° and 18% longer at 90°.</p>
<h3>Physical pendulum</h3>
<p>A rigid object swinging about a pivot a distance $d$ from its center of mass obeys $Iα = -mgd~sinθ$, so for small angles</p>
<p style="text-align:center">$T = 2πsqrt{frac{I}{mgd}}$,</p>
<p>where $I$ is the rotational inertia about the pivot. For a uniform rod of length $ℓ$, $I = frac{1}{12}mℓ^2 + md^2$ (parallel-axis theorem). The period is longest when the pivot is near the center, and shortest at $d = ℓ/sqrt{12}$.</p>`,
    eqs: [
      ['T = 2πsqrt{frac{L}{g}}', 'Simple pendulum, small angles.'],
      ['T = 2πsqrt{frac{I}{mgd}}', 'Physical pendulum, small angles.'],
      ['frac{d^2θ}{dt^2} = -frac{g}{L}~sinθ ≈ -frac{g}{L}θ', ''],
      ['I = I_{cm} + md^2', 'Parallel-axis theorem.'],
    ],
    tryThis: [
      'Set 10°. Do the real and small-angle pendulums stay together? Now try 90° and 160°.',
      'Change the mass… there is no mass slider. Why isn’t one needed?',
      'Take the pendulum to the Moon. By what factor does the period change?',
      'Physical pendulum: find the pivot position that gives the shortest period. Compare with $ℓ/sqrt{12}$.',
    ],
    quiz: [
      { q: 'To double the period of a simple pendulum, its length must be multiplied by:', a: ['√2', '2', '4', '8'], c: 2, why: '$T ∝ sqrt{L}$, so $L$ must be 4 times longer.' },
      { q: 'A uniform rod of length 1 m swings about one end. Its small-angle period is:', a: ['1.64 s', '2.01 s', '2.84 s', '1.16 s'], c: 0, why: '$I = frac{1}{3}mℓ^2$, $d = 0.5$ m: $T = 2πsqrt{frac{(1/3)(1)}{9.8(0.5)}} ≈ 1.64$ s.' },
      { q: 'A pendulum released from 60° has a period that is:', a: ['exactly $2πsqrt{L/g}$', 'a bit shorter', 'a bit longer', 'twice as long'], c: 2, why: 'At large angles $sinθ < θ$, so the restoring torque is weaker and the period is longer (about 7% at 60°).' },
    ],
    tips: [
      'Derive pendulum periods from $Στ = Iα$; for small angles, replace $sinθ$ with $θ$ and match to $α = -ω^2θ$.',
      'Mass cancels for a simple pendulum but $I$ and $d$ matter for a physical one.',
    ],
    sim(S) {
      const g2 = S.graph(180), lr = 1;
      let th = 0, w = 0, t = 0;
      const hist = P.hist(10);
      const mode = S.seg({ id: 'mode', label: 'Pendulum', opts: [['s', 'Simple'], ['p', 'Physical (rod)']], value: 's', on: () => { L.show(mode.v === 's'); d.show(mode.v === 'p'); reset(); } });
      const L = S.slider({ id: 'L', label: 'Length $L$', min: 0.2, max: 2, step: 0.05, value: 1, fmt: (q) => Lab.fix(q, 2, 'm'), on: () => reset() });
      const d = S.slider({ id: 'd', label: 'Pivot distance from the center $d$', min: 0.02, max: 0.5, step: 0.01, value: 0.5, fmt: (q) => Lab.fix(q, 2, 'm'), on: () => reset() });
      const a0 = S.slider({ id: 'a0', label: 'Release angle $θ_0$', min: 5, max: 170, step: 1, value: 30, fmt: (q) => `${q}°`, on: () => reset() });
      const gs = S.seg({ id: 'g', label: 'Gravity', opts: [['1.62', 'Moon'], ['3.71', 'Mars'], ['9.8', 'Earth'], ['24.8', 'Jupiter']], value: '9.8', on: () => reset() });
      const ghost = S.check({ id: 'gh', label: 'Show the small-angle model', value: true });
      d.show(false);
      S.transport({ reset: () => reset(), resetLabel: 'Release again' });
      S.note('The faint pendulum follows $θ = θ_0~cos(ωt)$, the small-angle prediction.');
      const rT0 = S.readout('Small-angle $T$'), rT = S.readout('Actual $T$'), rDf = S.readout('Difference'), rTh = S.readout('Angle $θ$'), rI = S.readout('$I$ about the pivot (1 kg rod)'), rLe = S.readout('Equivalent length $I/md$');
      const G = () => +gs.v;
      const Leff = () => (mode.v === 's' ? L.v : (lr * lr / 12 + d.v * d.v) / d.v); // physical pendulum = simple one of length I/(md)
      const agm = (a, b) => { for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
      const Tsmall = (le = Leff()) => 2 * Math.PI * Math.sqrt(le / G());
      const Texact = (deg, le) => Tsmall(le) / agm(1, Math.cos((deg * P.deg) / 2));
      const reset = () => { th = a0.v * P.deg; w = 0; t = 0; hist.clear(); };
      S.step = (dt) => {
        const k = G() / Leff(), n = 8, h = dt / n;
        for (let i = 0; i < n; i++) [th, w] = P.rk4([th, w], ([q, p]) => [p, -k * Math.sin(q)], h);
        t += dt;
        hist.add([t, th / P.deg, (a0.v * Math.cos(Math.sqrt(k) * t))]);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, k = G() / Leff(), thg = a0.v * P.deg * Math.cos(Math.sqrt(k) * t), high = a0.v > 75;
        if (mode.v === 's') {
          const Lv = L.v, fr = P.frame(o, -Lv * 1.12, Lv * 1.12, -Lv * 1.3, high ? Lv * 1.08 : Lv * 0.2, 14), px = fr.x(0), py = fr.y(0);
          const room = o.H - 14 - (py + Lv * fr.s); // pixels below the lowest bob position, for the mg arrow
          D.ground(ctx, px + 50, py, px - 50, py, C.rope);
          D.line(ctx, px, py, px, fr.y(-Lv * 1.08), C.mut, 1, [4, 4]);
          const at = (q) => [px + Math.sin(q) * Lv * fr.s, py + Math.cos(q) * Lv * fr.s];
          if (ghost.v) { const [gx, gy] = at(thg); D.line(ctx, px, py, gx, gy, Lab.rgba(C.mut, 0.4), 1.5); D.circle(ctx, gx, gy, 13, Lab.rgba(C.mut, 0.25), Lab.rgba(C.mut, 0.5), 1.5); }
          const [bx, by] = at(th);
          ctx.strokeStyle = C.cut; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 40, Math.PI / 2, Math.PI / 2 - th, th > 0); ctx.stroke();
          D.line(ctx, px, py, bx, by, C.rope, 2);
          const mgx = 0, mgy = Lab.clamp(18 + 3.5 * G(), 20, Math.max(20, room + 6)), tan = -mgy * Math.sin(th);
          D.vec(ctx, bx, by, mgx, mgy, C.force, 'mg', { w: 2 });
          D.vec(ctx, bx, by, tan * Math.cos(th), -tan * Math.sin(th), Lab.rgba(C.force, 0.7), 'mg sinθ', { w: 2, size: 11, off: 30 });
          D.circle(ctx, bx, by, 13, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
          D.circle(ctx, px, py, 4, C.rope);
        } else {
          const fr = P.frame(o, -1.06, 1.06, -1.06, high ? 1.06 : 0.62, 14), px = fr.x(0), py = fr.y(0), ux = Math.sin(th), uy = Math.cos(th);
          const end = (s) => [px + ux * s * fr.s, py + uy * s * fr.s];
          D.line(ctx, px, py, px, fr.y(-1.02), C.mut, 1, [4, 4]);
          if (ghost.v) { const gx = Math.sin(thg), gy = Math.cos(thg); D.line(ctx, px - gx * (lr / 2 - d.v) * fr.s, py - gy * (lr / 2 - d.v) * fr.s, px + gx * (lr / 2 + d.v) * fr.s, py + gy * (lr / 2 + d.v) * fr.s, Lab.rgba(C.mut, 0.3), 12); }
          const [ax, ay] = end(-(lr / 2 - d.v)), [bx, by] = end(lr / 2 + d.v), [cx, cy] = end(d.v);
          D.line(ctx, ax, ay, bx, by, Lab.rgba(C.obj, 0.95), 14);
          D.circle(ctx, cx, cy, 5, C.ink);
          D.text(ctx, 'cm', cx + 10, cy, { size: 11, col: C.ink, halo: C.stage });
          D.circle(ctx, px, py, 6, C.stage, C.rope, 3);
          D.vec(ctx, cx, cy, 0, 50, C.force, 'mg', { w: 2 });
        }
        // graphs: θ(t) for real and small-angle model, and T against amplitude or pivot distance
        const gc = S.begin(g2), half = g2.W * 0.56, lim = P.nice(a0.v * 1.1), x0 = hist.length ? hist[0][0] : 0;
        D.plot(gc, { x: 44, y: 30, w: half - 56, h: g2.H - 56 }, { xmin: x0, xmax: x0 + 10, ymin: -lim, ymax: lim, series: [{ pts: hist.col(2), col: Lab.rgba(C.mut, 0.8), w: 1.6, dash: [5, 4] }, { pts: hist.col(1), col: C.cut }], yl: ['θ (°): actual, small-angle (dashed)', 'θ (°), model dashed', 'θ (°)'], xl: '' });
        const r2 = { x: half + 40, y: 30, w: g2.W - half - 52, h: g2.H - 56 };
        if (mode.v === 's') {
          const pts = []; for (let a = 1; a <= 170; a += 1) pts.push([a, Texact(a, L.v)]);
          const ymax = P.nice(Texact(170, L.v) * 1.05);
          D.plot(gc, r2, { xmin: 0, xmax: 180, ymin: 0, ymax, series: [{ pts, col: C.cut }, { pts: [[0, Tsmall()], [180, Tsmall()]], col: C.mut, w: 1.4, dash: [5, 4] }], dots: [{ x: a0.v, y: Texact(a0.v, L.v), col: C.cut }], yl: ['T (s) vs θ₀', 'T (s)'], xl: 'θ₀ (°)' });
        } else {
          const pts = []; for (let q = 0.02; q <= 0.5001; q += 0.005) pts.push([q, Tsmall((lr * lr / 12 + q * q) / q)]);
          D.plot(gc, r2, { xmin: 0, xmax: 0.5, ymin: 0, ymax: P.nice(pts[0][1]), series: [{ pts, col: C.cut }], dots: [{ x: d.v, y: Tsmall(), col: C.cut }], marks: [{ x: lr / Math.sqrt(12), label: 'ℓ/√12' }], yl: ['T (s) vs d', 'T (s)'], xl: 'd (m)' });
        }
        const T0 = Tsmall(), T1 = Texact(a0.v, Leff());
        rT0(Lab.fix(T0, 3, 's')); rT(Lab.fix(T1, 3, 's')); rDf(`+${Lab.fix((100 * (T1 - T0)) / T0, 1)}%`); rTh(`${Lab.fix(th / P.deg, 1)}°`);
        rI.show(mode.v === 'p'); rLe.show(mode.v === 'p');
        rI(`${Lab.fix(lr * lr / 12 + d.v * d.v, 4)} kg·m²`); rLe(Lab.fix(Leff(), 3, 'm'));
      };
      reset();
    },
  });
})();
