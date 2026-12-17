/* Unit 3: Work, energy, and power — work, energy. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'work',
    unit: 3,
    title: 'Work by a variable force and power',
    short: 'Work is the area under the force–position graph; power is the rate.',
    lede: 'A force pushes a block along a frictionless floor. The shaded area under the force graph is the work done, and it always matches the change in the block’s kinetic energy.',
    lesson: `
<p>A force does <b>work</b> on an object when the object moves along the direction of the force. For a constant force at angle $θ$ to the displacement, $W = Fd~cosθ$. Work is a scalar measured in joules, and it can be negative: a force opposite to the motion takes energy away.</p>
<p>When the force changes with position, add up small pieces: $W = ∫F(x)~dx$. On a graph of $F$ against $x$, that is the <b>area under the curve</b>, counting area below the axis as negative. For a spring, $F = -kx$, so stretching or compressing it from $0$ to $x$ takes work $frac{1}{2}kx^2$ (a triangle).</p>
<h3>Work–energy theorem</h3>
<p>The net work done on an object equals the change in its kinetic energy: $W_{net} = ΔK = frac{1}{2}mv^2 - frac{1}{2}mv_0^2$. It follows from Newton’s second law: $∫F~dx = ∫m~frac{dv}{dt}~dx = ∫mv~dv$. In the simulation the kinetic energy bar grows exactly as fast as the shaded area.</p>
<h3>Power</h3>
<p><b>Power</b> is the rate of doing work, $P = dW/dt$. Since $dW = F~dx$, the instantaneous power is $P = Fv$ (more generally $vec{F}·vec{v}$). A constant force delivers more power as the object speeds up. Power is measured in watts (1 W = 1 J/s).</p>`,
    eqs: [
      ['W = ∫vec{F}·dvec{r}', 'Work by a force along a path.'],
      ['W = ∫_{x_1}^{x_2} F(x)~dx', 'Area under the $F$–$x$ graph.'],
      ['W_{net} = ΔK', 'Work–energy theorem.'],
      ['W_{spring} = -frac{1}{2}kx^2', 'Spring force from 0 to $x$.'],
      ['P = frac{dW}{dt} = vec{F}·vec{v}', 'Instantaneous power.'],
    ],
    tryThis: [
      'Constant force: check that the shaded rectangle equals the gain in kinetic energy.',
      'Rising force: the graph is a triangle. Predict the work at the end, $frac{1}{2}F_{max}L$, before running it.',
      'Spring: the work is negative while the block compresses the spring. Where does the block stop, and how much work has the spring done then?',
      'Watch the power readout with a constant force. Why does the power keep rising?',
    ],
    quiz: [
      { q: 'A force $F = 3x^2$ N acts on an object from $x = 0$ to $x = 2$ m. The work done is:', a: ['6 J', '8 J', '12 J', '24 J'], c: 1, why: '$W = ∫_0^2 3x^2~dx = x^3|_0^2 = 8$ J.' },
      { q: 'A 2 kg block moving at 3 m/s compresses a spring until it stops. The work done by the spring is:', a: ['+9 J', '−9 J', '−3 J', '0'], c: 1, why: 'By the work–energy theorem, $W = ΔK = 0 - frac{1}{2}(2)(3^2) = -9$ J.' },
      { q: 'A car’s engine exerts a constant 2000 N forward force while the car moves at 15 m/s. The power delivered is:', a: ['133 W', '2 kW', '30 kW', '300 kW'], c: 2, why: '$P = Fv = 2000 × 15 = 30000$ W.' },
    ],
    tips: [
      'Area on an $F$–$x$ graph is work; area on an $F$–$t$ graph is impulse. Read the axes carefully.',
      'For work by a variable force, set up the integral with limits before evaluating it.',
    ],
    sim(S) {
      const g2 = S.graph(190), L = 4;
      let x = 0, v = 0, Wd = 0, t = 0, hold = 0, done = false;
      const prof = S.seg({ id: 'p', label: 'Force', opts: [['const', 'Constant'], ['ramp', 'Rising: $F ∝ x$'], ['spring', 'Spring: $F = -kx$']], value: 'const', on: () => { vis(); reset(); } });
      const F0 = S.slider({ id: 'F0', label: 'Force $F$ (at the end, for rising)', min: -10, max: 20, step: 1, value: 8, fmt: (q) => `${q} N`, on: () => reset() });
      const kS = S.slider({ id: 'k', label: 'Spring constant $k$', min: 2, max: 40, step: 1, value: 12, fmt: (q) => `${q} N/m`, on: () => reset() });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 0.5, max: 5, step: 0.5, value: 2, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const v0 = S.slider({ id: 'v0', label: 'Starting speed $v_0$', min: 0, max: 6, step: 0.25, value: 1, fmt: (q) => Lab.fix(q, 2, 'm/s'), on: () => reset() });
      S.transport({ reset: () => reset(), resetLabel: 'Restart' });
      S.note('The floor is frictionless. The force acts from $x = 0$ to $x = 4$ m.');
      const rX = S.readout('Position $x$'), rF = S.readout('Force $F$'), rW = S.readout('Work so far'), rK = S.readout('Kinetic energy $K$'), rV = S.readout('Speed'), rP = S.readout('Power $Fv$');
      const vis = () => { F0.show(prof.v !== 'spring'); kS.show(prof.v === 'spring'); };
      const F = (q) => (q < 0 ? 0 : prof.v === 'spring' ? -kS.v * q : q > L ? 0 : prof.v === 'const' ? F0.v : (F0.v * q) / L);
      // in spring mode the launch speed is limited so the block stops before the wall (amplitude ≤ 3.5 m)
      const vStart = () => (prof.v === 'spring' ? Lab.clamp(v0.v, 1, 3.5 * Math.sqrt(kS.v / m.v)) : v0.v);
      const reset = () => { x = 0; v = vStart(); Wd = 0; t = 0; hold = 0; done = false; };
      vis(); reset();
      S.step = (dt) => {
        if (done) { if ((hold += dt) > 1.5) reset(); return; }
        const n = 10, h = dt / n;
        for (let i = 0; i < n; i++) {
          const x0 = x;
          [x, v] = P.rk4([x, v], ([q, w]) => [w, F(q) / m.v], h);
          Wd += ((F(x0) + F(x)) / 2) * (x - x0);
          t += h;
        }
        if (x > L + 0.6 || x < -0.6 || (Math.abs(v) < 1e-3 && F(x) <= 0 && prof.v !== 'spring')) done = true;
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        const fr = P.frame(o, -1, L + 1.4, -0.7, 1.5, 16), fy = fr.y(0);
        D.ground(ctx, fr.x(-1), fy, fr.x(L + 1.4), fy, C.rope);
        // the region where the force acts
        ctx.fillStyle = Lab.rgba(C.cut, 0.08); ctx.fillRect(fr.x(0), fy - 70, fr.x(L) - fr.x(0), 70);
        D.text(ctx, prof.v === 'spring' ? 'spring pushes back once the block passes x = 0' : 'force acts here', fr.x(L / 2), fy - 78, { size: 12, col: C.mut, align: 'center' });
        for (let q = 0; q <= L; q++) { D.line(ctx, fr.x(q), fy, fr.x(q), fy + 6, C.mut, 1); D.text(ctx, `${q} m`, fr.x(q), fy + 18, { size: 11, col: C.mut, align: 'center' }); }
        const bw = 0.5, bh = 0.36, X = fr.x(x), Y = fr.y(bh / 2);
        if (prof.v === 'spring') {
          const wall = fr.x(L + 0.9);
          D.line(ctx, wall, fy, wall, fy - 70, C.rope, 4);
          D.spring(ctx, Math.max(fr.x(x) + (bw / 2) * fr.s, fr.x(bw / 2)), Y, wall, Y, C.acc, 12, 8);
        }
        D.block(ctx, X, Y, bw * fr.s, bh * fr.s, 0, C.obj, `${m.v} kg`, { size: 11 });
        const f = F(x), sc = 6;
        if (Math.abs(f) > 0.01) D.vec(ctx, X, Y - bh * fr.s * 0.5 - 14, f * sc, 0, C.force, 'F', { w: 2.4 });
        D.vec(ctx, X, Y - bh * fr.s * 0.5 - 40, v * 22, 0, C.vel, 'v', { w: 2.2 });
        // graphs: F–x with shaded work, and energy bars
        const gc = S.begin(g2), bwid = Math.min(170, g2.W * 0.36), pts = [], fl = [];
        for (let i = 0; i <= 100; i++) { const q = (i / 100) * L; pts.push([q, F(q)]); }
        const fmax = P.nice(Math.max(...pts.map((p) => Math.abs(p[1])), 2) * 1.15);
        const xa = Lab.clamp(x, 0, L);
        for (let i = 0; i <= 60; i++) { const q = (i / 60) * xa; fl.push([q, F(q)]); }
        const ax = D.plot(gc, { x: 48, y: 30, w: g2.W - bwid - 80, h: g2.H - 56 }, { xmin: 0, xmax: L, ymin: prof.v === 'spring' || F0.v < 0 ? -fmax : 0, ymax: prof.v === 'spring' ? fmax * 0.25 : fmax, series: [{ pts, col: C.force }], dots: [{ x: xa, y: F(xa), col: C.force }], yl: ['F (N); shaded area = work done', 'F (N); area = work', 'F (N)'], xl: 'x (m)' });
        P.shade(gc, fl, ax.X, ax.Y, Lab.rgba(C.force, 0.18));
        const K0 = 0.5 * m.v * vStart() ** 2, K = 0.5 * m.v * v * v;
        const emax = P.nice(Math.max(K0, K, Math.abs(Wd), K0 + Math.max(0, F0.v * L), 1) * 1.1);
        D.text(gc, 'Energy (J)', g2.W - bwid - 10, 18, { size: 13, weight: 600 });
        D.bars(gc, { x: g2.W - bwid - 10, y: 30, w: bwid, h: g2.H - 40 }, [
          { label: 'K₀', v: K0, col: Lab.rgba(C.vel, 0.45), txt: Lab.fix(K0, 1) },
          { label: 'W', v: Wd, col: C.force, txt: Lab.fix(Wd, 1) },
          { label: 'K now', v: K, col: C.vel, txt: Lab.fix(K, 1) },
        ], emax, prof.v === 'spring' || F0.v < 0);
        rX(Lab.fix(x, 2, 'm')); rF(Lab.fix(f, 2, 'N')); rW(Lab.fix(Wd, 2, 'J')); rK(Lab.fix(K, 2, 'J')); rV(Lab.fix(Math.abs(v), 2, 'm/s')); rP(Lab.fix(f * v, 2, 'W'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'energy',
    unit: 3,
    title: 'Conservation of energy and potential-energy curves',
    short: 'Kinetic and potential energy trade off; force is the slope of U(x).',
    lede: 'A bead slides on a curved wire. Drag it to a starting point and let go. The energy bars and the potential-energy graph show where it speeds up, where it turns around, and where friction takes energy away.',
    lesson: `
<p>For <b>conservative</b> forces such as gravity and springs, the work done depends only on the start and end points, so we can define a <b>potential energy</b> $U$. Near Earth’s surface $U_g = mgy$; for a spring $U_s = frac{1}{2}kx^2$. Only differences in $U$ matter, so you may choose where $U = 0$.</p>
<p>If only conservative forces do work, mechanical energy is conserved: $K + U = $ constant. Friction is <b>non-conservative</b>: it turns mechanical energy into thermal energy, so $K_1 + U_1 = K_2 + U_2 + ΔE_{th}$, and the total including thermal energy is still constant.</p>
<h3>Force from potential energy</h3>
<p>A conservative force is the negative slope of its potential energy: $F_x = -frac{dU}{dx}$. The force points “downhill” on the $U(x)$ graph. Where the slope is zero, the force is zero: that is an <b>equilibrium</b>. A minimum of $U$ is stable (a small push brings it back); a maximum is unstable.</p>
<h3>Turning points</h3>
<p>Draw the total energy $E$ as a horizontal line on the $U(x)$ graph. Kinetic energy is the gap $K = E - U$, which can never be negative, so the object can only be where $U ≤ E$. Where $U = E$ it stops and turns around.</p>`,
    eqs: [
      ['K + U = const', 'Only conservative forces doing work.'],
      ['K_1 + U_1 = K_2 + U_2 + ΔE_{th}', 'With friction.'],
      ['U_g = mgy,~~ U_s = frac{1}{2}kx^2', ''],
      ['F_x = -frac{dU}{dx}', 'Force is the negative slope of $U(x)$.'],
      ['ΔU = -W_{cons}', 'Potential energy change from conservative work.'],
    ],
    tryThis: [
      'Release the bead from the left with friction off. Does it return to the same height on the other side?',
      'On the $U(x)$ graph, find the turning points. Do they match where the bead stops?',
      'Find a stable and an unstable equilibrium on the hill-and-valley track. What is the force there?',
      'Turn on friction. Watch the thermal bar grow while the total bar stays the same height.',
    ],
    quiz: [
      { q: 'A 2 kg ball is released from rest 5 m above the lowest point of a frictionless track. Its speed at the lowest point is:', a: ['5 m/s', '7 m/s', '9.9 m/s', '98 m/s'], c: 2, why: '$mgh = frac{1}{2}mv^2$, so $v = sqrt{2gh} = sqrt{98} ≈ 9.9$ m/s, whatever the mass or track shape.' },
      { q: '$U(x) = 3x^2 - 2x^3$ (SI). The force at $x = 2$ m is:', a: ['−12 N', '0 N', '+12 N', '−4 N'], c: 2, why: '$F = -dU/dx = -(6x - 6x^2) = -(12 - 24) = +12$ N.' },
      { q: 'At a maximum of $U(x)$, the equilibrium is:', a: ['stable', 'unstable', 'neutral', 'not an equilibrium'], c: 1, why: 'The slope is zero there, so $F = 0$, but a small displacement makes the force point further away from the maximum.' },
    ],
    tips: [
      'State your system and your zero of potential energy before writing an energy equation.',
      'Energy methods give speeds, not times or directions. Use them when the path is complicated.',
    ],
    sim(S) {
      const g2 = S.graph(200), X0 = -4, X1 = 4;
      let x = -3.2, v = 0, Eth = 0, stuck = false;
      const TRACKS = {
        valley: (q) => 0.16 * q * q,
        double: (q) => 0.025 * (q * q - 5) ** 2,
        hill: (q) => 0.8 + 0.9 * Math.exp(-((q - 1.2) ** 2) / 0.6) - 0.8 * Math.exp(-((q + 1.6) ** 2) / 0.9) + 0.012 * q ** 4,
      };
      const tr = S.seg({ id: 'tr', label: 'Track', opts: [['valley', 'Valley'], ['double', 'Two valleys'], ['hill', 'Hill and valley']], value: 'hill', on: () => reset() });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 0.5, max: 5, step: 0.5, value: 1, fmt: (q) => Lab.fix(q, 1, 'kg') });
      const fric = S.check({ id: 'f', label: 'Friction on', value: false, on: () => reset() });
      const mu = S.slider({ id: 'mu', label: 'Friction coefficient $μ$', min: 0.02, max: 0.3, step: 0.01, value: 0.08, fmt: (q) => q.toFixed(2) });
      S.transport({ reset: () => reset(), resetLabel: 'Release again' });
      S.note('Drag the bead to a new starting point. It is threaded on the wire, so it can’t fly off. Friction uses $N ≈ mg~cosφ$.');
      const rK = S.readout('Kinetic $K$'), rU = S.readout('Potential $U$'), rT = S.readout('Thermal'), rE = S.readout('Total'), rF = S.readout('$F_x = -dU/dx$'), rH = S.readout('Height');
      let start = -3.2;
      const y = (q) => TRACKS[tr.v](q), dy = (q) => (y(q + 1e-4) - y(q - 1e-4)) / 2e-4;
      const reset = () => { x = start; v = 0; Eth = 0; stuck = false; };
      const deriv = ([q, w]) => {
        const s = dy(q), c = 1 / Math.sqrt(1 + s * s), sn = s * c;
        let a = -g * sn;
        if (fric.v && Math.abs(w) > 1e-6) a -= Math.sign(w) * mu.v * g * c;
        return [w * c, a];
      };
      S.step = (dt) => {
        if (stuck) return;
        const n = 20, h = dt / n;
        for (let i = 0; i < n; i++) {
          const s = dy(x), c = 1 / Math.sqrt(1 + s * s);
          if (fric.v && Math.abs(v) < 0.02 && Math.abs(g * s * c) <= mu.v * g * c) { v = 0; stuck = true; break; }
          const w0 = v;
          [x, v] = P.rk4([x, v], deriv, h);
          if (fric.v) Eth += m.v * mu.v * g * c * Math.abs((w0 + v) / 2) * h;
          if (x < X0 + 0.05 || x > X1 - 0.05) { x = Lab.clamp(x, X0 + 0.05, X1 - 0.05); v = 0; } // end stops
        }
      };
      let fr;
      S.pointer({
        down(px, py) { if (fr && Math.hypot(fr.x(x) - px, fr.y(y(x)) - py) < 30) return 'bead'; return null; },
        move(_, px) { start = Lab.clamp(fr.wx(px), X0 + 0.15, X1 - 0.15); x = start; v = 0; Eth = 0; stuck = false; },
        hover(px, py) { return fr && Math.hypot(fr.x(x) - px, fr.y(y(x)) - py) < 30; },
      });
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, pts = [];
        let ym = 0;
        for (let i = 0; i <= 200; i++) { const q = X0 + ((X1 - X0) * i) / 200; pts.push([q, y(q)]); ym = Math.max(ym, y(q)); }
        fr = P.frame(o, X0 - 0.2, X1 + 0.2, -0.5, Math.min(ym, 3.4) + 0.5, 18);
        D.line(ctx, 0, fr.y(0), o.W, fr.y(0), C.grid, 2);
        D.text(ctx, 'U = 0 at this level', 10, fr.y(0) + 12, { size: 11, col: C.mut });
        D.poly(ctx, pts.map(([a, b]) => [fr.x(a), fr.y(b)]), C.rope, 3);
        const s = dy(x), c = 1 / Math.sqrt(1 + s * s), ux = c, uy = s * c, X = fr.x(x), Y = fr.y(y(x));
        D.vec(ctx, X, Y, ux * v * 18, -uy * v * 18, C.vel, 'v', { w: 2.4 });
        const Fx = -m.v * g * s;
        D.vec(ctx, X, Y + 22, Lab.clamp(Fx * 4, -80, 80), 0, C.force, 'Fₓ', { w: 2.2 });
        D.circle(ctx, X, Y, 11, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
        D.circle(ctx, fr.x(start), fr.y(y(start)), 4, null, C.mut, 1.5);
        // energy bars and U(x) graph
        const gc = S.begin(g2), M = m.v, U = M * g * y(x), K = 0.5 * M * v * v, E0 = M * g * y(start), Emech = K + U;
        const bw = 200;
        D.ebars(gc, { x: 14, y: 30, w: bw, h: g2.H - 40 }, [{ label: 'K', v: K, col: C.vel }, { label: 'U', v: U, col: C.good }, { label: 'thermal', v: Eth, col: C.force }, { label: 'total', v: K + U + Eth, col: C.ink }], Math.max(E0, 1e-6) * 1.15, 'Energy');
        const uPts = pts.map(([a, b]) => [a, M * g * b]), umax = P.nice(Math.min(Math.max(...uPts.map((p) => p[1])), M * g * 3.6) * 1.05);
        const ax = D.plot(gc, { x: bw + 60, y: 30, w: g2.W - bw - 78, h: g2.H - 56 }, { xmin: X0, xmax: X1, ymin: 0, ymax: umax, series: [{ pts: uPts, col: C.good }, { pts: [[X0, Emech], [X1, Emech]], col: C.ink, dash: [6, 4], w: 1.6 }], dots: [{ x, y: U, col: C.obj }], yl: ['U(x) (J); dashed = K + U; dotted = turning points', 'U(x) (J); dashed = K + U', 'U(x) (J)'], xl: 'x (m)' });
        // turning points where U = E on either side of the bead
        const tp = [];
        for (const dir of [-1, 1]) { let q = x; while (q > X0 && q < X1 && M * g * y(q) <= Emech) q += dir * 0.005; if (q > X0 && q < X1) tp.push(q); }
        for (const q of tp) D.line(gc, ax.X(q), ax.Y(0), ax.X(q), ax.Y(Emech), C.mut, 1, [3, 3]);
        D.line(gc, ax.X(x), ax.Y(U), ax.X(x), ax.Y(Emech), C.vel, 2.5);
        D.text(gc, 'K', ax.X(x) + 6, (ax.Y(U) + ax.Y(Emech)) / 2, { size: 11, col: C.vel, weight: 700 });
        rK(Lab.fix(K, 2, 'J')); rU(Lab.fix(U, 2, 'J')); rT(Lab.fix(Eth, 2, 'J')); rE(Lab.fix(K + U + Eth, 2, 'J')); rF(Lab.fix(Fx, 2, 'N')); rH(Lab.fix(y(x), 2, 'm'));
      };
    },
  });
})();
