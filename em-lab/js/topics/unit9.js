/* Unit 9 — Electric potential. See ../../README.md for the topic format. */
'use strict';
(function () {
  const { D, P } = Lab;

  Lab.topic({
    id: 'potential',
    unit: 9,
    title: 'Electric potential and equipotentials',
    short: 'Potential as energy per charge, equipotential lines, and $E = -dV/dx$.',
    lede: 'Colour shows the electric potential: red is high, blue is low. Lines join points at equal potential. Move probes A and B to measure the potential difference between them.',
    lesson: `
<p><b>Electric potential energy</b> $U$ belongs to a system of charges. For two point charges it is $U = kq_1q_2/r$, taking $U = 0$ when they are infinitely far apart. Like charges have positive $U$, because you must do work to push them together.</p>
<p><b>Electric potential</b> $V$ is potential energy per unit charge, $V = U/q$, measured in volts (J/C). It describes a point in space created by the source charges. A point charge makes $V = kq/r$. Potential is a <b>scalar</b>, so the potentials of several charges simply add, signs included, with no components.</p>
<h3>Potential and field</h3>
<p>The field points toward decreasing potential, and its size is how quickly $V$ changes with distance: $E_x = -dV/dx$. Going the other way, $ΔV = -∫vec{E}·dvec{l}$. In a uniform field this becomes $ΔV = -Ed$ along the field.</p>
<p><b>Equipotentials</b> are lines (surfaces in 3D) of constant $V$. They cross field lines at right angles. Where they bunch together the field is strong. Moving a charge along an equipotential takes no work.</p>
<p>The work done by the field on a charge moving from A to B is $W = -qΔV = -q(V_B - V_A)$, and it doesn’t depend on the path taken.</p>`,
    eqs: [
      ['V = frac{kq}{r}', 'Potential of a point charge (zero at infinity). Units: volts = J/C.'],
      ['V = Σ frac{kq_i}{r_i}', 'Potentials add as scalars, signs included.'],
      ['ΔV = -∫ vec{E}·dvec{l}', 'Potential difference from the field.'],
      ['E_x = -frac{dV}{dx}', 'The field points “downhill” in potential.'],
      ['ΔU = qΔV', 'Change in potential energy of a charge $q$.'],
      ['W_{field} = -qΔV', 'Work done by the electric field, independent of path.'],
    ],
    tryThis: [
      'Choose <b>Dipole</b>. Put probe A at the midpoint between the charges. The potential there is zero (the highlighted line), but is the field zero?',
      'Put A and B on the same equipotential line. What work does the field do on the test charge?',
      'Make the test charge negative and compare the sign of the work with a positive test charge.',
      'Find where the equipotential lines are closest together. Turn on field lines to confirm the field is strongest there.',
    ],
    quiz: [
      { q: 'At the midpoint between $+Q$ and $-Q$, which is true?', a: ['$V = 0$ and $E = 0$', '$V = 0$ and $E ≠ 0$', '$V ≠ 0$ and $E = 0$', '$V ≠ 0$ and $E ≠ 0$'], c: 1, why: 'The potentials $kQ/r$ and $-kQ/r$ cancel as scalars. Both fields point toward $-Q$, so they add.' },
      { q: 'A proton moves from a point at 100 V to a point at 40 V, acted on only by the electric force. Its kinetic energy:', a: ['decreases by 60 eV', 'increases by 60 eV', 'increases by 140 eV', 'does not change'], c: 1, why: '$ΔU = qΔV = e(-60$ V$) = -60$ eV. The lost potential energy becomes kinetic energy.' },
      { q: 'In a region where the potential is the same everywhere, the electric field is:', a: ['zero', 'uniform and non-zero', 'directed toward lower potential', 'impossible to determine'], c: 0, why: '$E = -dV/dx$. With no change in $V$, $E = 0$.' },
    ],
    tips: [
      'Positive charges accelerate toward lower potential; negative charges accelerate toward higher potential.',
      'When a question asks for $V$ from several charges, add numbers with signs. Don’t draw vector components.',
    ],
    sim(S) {
      const v = S.view(2.4, 1.5), { PRESETS, PRESET_OPTS } = Lab.chargePresets;
      let cs = [];
      const A = { x: -0.25, y: 0.45, r: 11, n: 'A' }, B = { x: 0.6, y: -0.4, r: 11, n: 'B' };
      const load = (k) => { cs = PRESETS[k].map(([x, y, q]) => ({ x, y, q })); };
      S.seg({ id: 'preset', label: 'Arrangement', opts: PRESET_OPTS, value: 'dipole', on: load });
      const q0 = S.slider({ id: 'q0', label: 'Test charge moved A → B', min: -5, max: 5, step: 0.5, value: 1, fmt: (x) => Lab.fq(x, 'nC') });
      const sp = S.slider({ id: 'sp', label: 'Spacing between lines', min: 5, max: 50, step: 5, value: 15, fmt: (x) => `${x} V` });
      const th = S.check({ id: 'heat', label: 'Potential colour map', value: true });
      const te = S.check({ id: 'eq', label: 'Equipotential lines', value: true });
      const tl = S.check({ id: 'fl', label: 'Field lines', value: false });
      S.note('Drag charges and the probes A and B. The highlighted line is $V = 0$.');
      const rA = S.readout('$V_A$'), rB = S.readout('$V_B$'), rD = S.readout('$ΔV = V_B - V_A$'), rW = S.readout('Work by field $-q_0ΔV$'), rU = S.readout('$ΔU = q_0ΔV$'), rE = S.readout('Field at A');
      P.drag(S, v, () => cs, { extra: () => [A, B] });
      load('dipole');
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        const G = P.sample((px, py) => P.Vw(cs, v.wx(px), v.wy(py)), o.W, o.H, 5);
        if (th.v) D.heat(ctx, G, 80, 0.5);
        else D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        if (tl.v) {
          const pc = cs.filter((c) => c.q).map((c) => ({ x: v.x(c.x), y: v.y(c.y), q: c.q, r: P.qr(c.q) }));
          D.fieldLines(ctx, P.lines(pc, { per: 4, b: [-200, -200, o.W + 200, o.H + 200] }), Lab.rgba(C.field, 0.55), 1.2);
        }
        if (te.v) D.contours(ctx, G, sp.v, 900, Lab.rgba(C.ink, 0.6), 1.3, C.cut);
        cs.forEach((c) => D.charge(ctx, v.x(c.x), v.y(c.y), c.q, P.qr(c.q)));
        const ax = v.x(A.x), ay = v.y(A.y), bx = v.x(B.x), by = v.y(B.y);
        const d = Math.hypot(bx - ax, by - ay);
        if (d > 30) D.arrow(ctx, ax + ((bx - ax) / d) * 14, ay + ((by - ay) / d) * 14, bx - ((bx - ax) / d) * 14, by - ((by - ay) / d) * 14, C.mut, 1.6, 9);
        const VA = P.Vw(cs, A.x, A.y), VB = P.Vw(cs, B.x, B.y);
        for (const [p, x, y, V] of [[A, ax, ay, VA], [B, bx, by, VB]]) {
          D.circle(ctx, x, y, 11, C.stage, C.ink, 2.5);
          D.text(ctx, p.n, x, y + 1, { align: 'center', weight: 700, size: 13 });
          D.text(ctx, Lab.fmt(V, 'V'), x, y - 22, { align: 'center', weight: 600, size: 12, halo: C.stage });
        }
        const dV = VB - VA, q = q0.v * 1e-9, [ex, ey] = P.Ew(cs, A.x, A.y);
        rA(Lab.fmt(VA, 'V'));
        rB(Lab.fmt(VB, 'V'));
        rD(Lab.fmt(dV, 'V'));
        rW(Lab.fmt(-q * dV, 'J'));
        rU(Lab.fmt(q * dV, 'J'));
        rE(Lab.fmt(Math.hypot(ex, ey), 'N/C'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'energy',
    unit: 9,
    title: 'Conservation of electric energy',
    short: 'Kinetic and potential energy trade off as charges move; turning points.',
    lede: 'Launch a charged ball past a fixed charge. The bars and the energy diagram show kinetic energy turning into electric potential energy and back, with the total staying constant.',
    lesson: `
<p>The electric force is conservative, so when it is the only force doing work, the total mechanical energy stays constant: $K + U$ is the same at every moment. For a charge $q$ moving near a fixed charge $Q$, that means $frac{1}{2}mv^2 + kQq/r$ = constant.</p>
<p>As a ball approaches a like charge it slows down, and its kinetic energy is stored as potential energy. In a head-on approach it stops where all of its kinetic energy has become potential energy: the <b>turning point</b> or distance of closest approach. On the energy diagram this is where the horizontal total-energy line meets the $U(r)$ curve.</p>
<h3>Accelerating through a potential difference</h3>
<p>A charge released from rest and accelerated through a potential difference $ΔV$ gains kinetic energy $|q|ΔV$. That is why the <b>electron-volt</b> is a convenient unit: one electron accelerated through 1 V gains 1 eV $= 1.60 × 10^{-19}$ J.</p>
<h3>Systems of charges</h3>
<p>The potential energy of a group of charges is the sum over every pair, $kq_iq_j/r_{ij}$. It equals the work needed to bring the charges together from very far apart. If the total energy is negative (an attractive pair moving slowly), the charge is <b>bound</b> and can never escape.</p>`,
    eqs: [
      ['U = frac{kq_1q_2}{r}', 'Potential energy of two point charges (zero at infinity).'],
      ['K_i + U_i = K_f + U_f', 'Energy conservation when only electric forces do work.'],
      ['frac{1}{2}mv^2 = |q|ΔV', 'Speed gained from rest through a potential difference.'],
      ['U_{system} = Σ_{pairs} frac{kq_iq_j}{r_{ij}}', 'Add every pair once.'],
    ],
    tryThis: [
      'With $b = 0$ and like charges, the ball stops and turns around. Check that $K_0 + U_0 = kQq/r_{min}$ using the readouts.',
      'Double the launch speed. $K_0$ becomes four times larger. Does the ball get four times closer?',
      'Make the charges opposite and set $b$ to about 0.3 m. The path curves around the fixed charge while the total energy line stays flat.',
      'With opposite charges and a slow launch, make the total energy negative. Can the ball escape?',
    ],
    quiz: [
      { q: 'An electron starts from rest and is accelerated through a potential difference of 500 V. What kinetic energy does it gain?', a: ['500 J', '500 eV', '$3.1 × 10^{21}$ eV', '250 eV'], c: 1, why: '$K = |q|ΔV = e × 500$ V $= 500$ eV $= 8.0 × 10^{-17}$ J.' },
      { q: 'How much work is needed to bring two charges $+q$ from far apart to a separation $d$?', a: ['$kq^2/d$', '$kq^2/d^2$', '$2kq^2/d$', 'Zero, because the path doesn’t matter'], c: 0, why: 'The work equals the potential energy of the final arrangement: $U = kq^2/d$.' },
      { q: 'A positive charge is released from rest near a fixed positive charge. As it moves away:', a: ['$K$ increases and $U$ decreases', '$K$ and $U$ both increase', '$K$ decreases and $U$ increases', '$K$ increases without limit'], c: 0, why: 'Repulsion speeds it up, turning $U$ into $K$. As $r → ∞$, $U → 0$, so $K$ approaches $U_0$ and never exceeds it.' },
    ],
    tips: [
      'Energy methods avoid integrating a changing force. Reach for $K + U$ = constant whenever the question asks for a speed or a distance.',
      'Watch signs: $U$ is negative for opposite charges. A negative total energy means the pair is bound.',
    ],
    sim(S) {
      const v = S.view(2.6, 1.55), g = S.graph(190);
      const fx = 0.4, fy = 0;
      const Q = S.slider({ id: 'Q', label: 'Fixed charge $Q$', min: -4, max: 4, step: 0.5, value: 3, fmt: (x) => Lab.fq(x, 'µC'), on: () => launch() });
      const q = S.slider({ id: 'q', label: 'Moving charge $q$', min: -4, max: 4, step: 0.5, value: 2, fmt: (x) => Lab.fq(x, 'µC'), on: () => launch() });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 2, max: 50, step: 1, value: 10, fmt: (x) => `${x} g`, on: () => launch() });
      const v0 = S.slider({ id: 'v0', label: 'Launch speed $v_0$', min: 0.2, max: 6, step: 0.1, value: 3.5, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => launch() });
      const b = S.slider({ id: 'b', label: 'Aim offset $b$', min: 0, max: 0.6, step: 0.01, value: 0.08, fmt: (x) => Lab.fix(x, 2, 'm'), on: () => launch() });
      S.transport({ reset: () => launch(), resetLabel: 'Relaunch' });
      const rR = S.readout('Distance $r$'), rV = S.readout('Speed'), rK = S.readout('Kinetic $K$'), rU = S.readout('Potential $U$'), rT = S.readout('Total $K + U$'), rM = S.readout('Closest approach');
      let p, u, trail, rmin, status, wait;
      const kQq = () => Lab.k * Q.v * q.v * 1e-12, M = () => m.v / 1000;
      const launch = () => { p = [-1.15, b.v]; u = [v0.v, 0]; trail = [p.slice()]; rmin = Infinity; status = 'fly'; wait = 0; S.redraw(); };
      const dist = () => Math.hypot(p[0] - fx, p[1] - fy);
      const acc = () => { const dx = p[0] - fx, dy = p[1] - fy, r = Math.hypot(dx, dy), f = kQq() / (M() * r ** 3); return [f * dx, f * dy]; };
      launch();
      S.step = (dt) => {
        if (status !== 'fly') { wait += dt; if (wait > 1.4) launch(); return; }
        let t = 0;
        while (t < dt) {
          const r = dist(), h = Math.min(dt - t, 2e-4 * Lab.clamp((r / 0.3) ** 1.5, 0.02, 1));
          let a = acc();
          u[0] += (a[0] * h) / 2; u[1] += (a[1] * h) / 2;
          p[0] += u[0] * h; p[1] += u[1] * h;
          a = acc();
          u[0] += (a[0] * h) / 2; u[1] += (a[1] * h) / 2;
          t += h;
          rmin = Math.min(rmin, dist());
          if (dist() < 0.045) { status = 'hit'; break; }
          if (Math.abs(p[0]) > 1.4 || Math.abs(p[1]) > 0.85) { status = 'gone'; break; }
        }
        trail.push(p.slice());
        if (trail.length > 3000) trail.shift();
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        D.line(ctx, v.x(-1.3), v.y(b.v), v.x(fx), v.y(b.v), Lab.rgba(C.mut, 0.6), 1, [4, 5]);
        D.poly(ctx, trail.map(([x, y]) => [v.x(x), v.y(y)]), Lab.rgba(C.cut, 0.8), 2);
        D.charge(ctx, v.x(fx), v.y(fy), Q.v, P.qr(Q.v * 1.5));
        D.text(ctx, `Q = ${Lab.fq(Q.v, 'µC')} (fixed)`, v.x(fx), v.y(fy) + P.qr(Q.v * 1.5) + 14, { align: 'center', col: C.mut, size: 12, halo: C.stage });
        D.charge(ctx, v.x(p[0]), v.y(p[1]), q.v, 11);
        const sp = Math.hypot(...u);
        if (sp > 0.01) D.arrow(ctx, v.x(p[0]), v.y(p[1]), v.x(p[0]) + (u[0] / sp) * Math.min(80, sp * 14), v.y(p[1]) - (u[1] / sp) * Math.min(80, sp * 14), C.ink, 2.5, 9);
        if (status === 'hit') D.text(ctx, 'Collision', v.x(fx), v.y(fy) - 34, { align: 'center', weight: 700, col: C.bad, halo: C.stage, size: 15 });
        // energy
        const r = dist(), K = 0.5 * M() * sp * sp, U = kQq() / r, E = K + U;
        const gc = S.begin(g), C2 = Lab.C, bw = Math.min(210, g.W * 0.36);
        const Umax = Math.max(Math.abs(E), Math.abs(kQq() / 0.35), Math.abs(K), 1e-6) * 1.2;
        D.text(gc, 'Energy (J)', 14, 14, { weight: 600 });
        D.bars(gc, { x: 10, y: 24, w: bw - 20, h: g.H - 30 }, [{ label: 'K', v: K, col: C2.cut }, { label: 'U', v: U, col: C2.neg }, { label: 'K + U', v: E, col: C2.ink }], Umax, true);
        const pts = [];
        for (let x = 0.06; x <= 1.6; x += 0.01) pts.push([x, kQq() / x]);
        const ax = D.plot(gc, { x: bw + 30, y: 28, w: g.W - bw - 46, h: g.H - 52 }, { xmin: 0, xmax: 1.6, ymin: -Umax, ymax: Umax, series: [{ pts, col: C2.neg }, { pts: [[0, E], [1.6, E]], col: C2.ink, dash: [6, 4], w: 1.6 }], dots: [{ x: r, y: U, col: C2.neg }], marks: [{ x: rmin, label: 'closest' }], yl: 'U(r) and total energy', xl: 'r (m)' });
        if (r < 1.6) { D.line(gc, ax.X(r), ax.Y(U), ax.X(r), ax.Y(E), C2.cut, 3); D.text(gc, 'K', ax.X(r) + 8, (ax.Y(U) + ax.Y(E)) / 2, { col: C2.cut, weight: 700 }); }
        rR(Lab.fix(r, 2, 'm'));
        rV(Lab.fix(sp, 2, 'm/s'));
        rK(Lab.fmt(K, 'J'));
        rU(Lab.fmt(U, 'J'));
        rT(Lab.fmt(E, 'J'));
        rM(Number.isFinite(rmin) ? Lab.fix(rmin, 2, 'm') : '—');
      };
    },
  });
})();
