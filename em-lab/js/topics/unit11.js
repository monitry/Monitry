/* Unit 11 — Electric circuits. See ../../README.md for the topic format.
 * Also defines Lab.transient(S, 'RC'|'LR'), the switch-and-graph sim reused by the LR topic in unit13.js. */
'use strict';
(function () {
  const { D, P } = Lab;

  const MATERIALS = {
    cu: { name: 'Copper', rho: 1.68e-8, n: 8.5e28, col: '#b8743a' },
    al: { name: 'Aluminum', rho: 2.65e-8, n: 1.8e29, col: '#a9aeb6' },
    fe: { name: 'Iron', rho: 9.7e-8, n: 1.7e29, col: '#7b7f86' },
    nc: { name: 'Nichrome', rho: 1.1e-6, n: null, col: '#8e8a80' },
  };

  Lab.topic({
    id: 'resistance',
    unit: 11,
    title: 'Current, resistance and power',
    short: 'Drift of charge carriers, resistivity, Ohm’s law and power in a wire.',
    lede: 'A battery drives current through a wire. Change the wire’s length, thickness and material and watch the electrons drift, the current change and the wire heat up.',
    lesson: `
<p><b>Current</b> is the rate at which charge passes a point: $I = dQ/dt$, measured in amperes (C/s). By convention its direction is the way positive charge would flow. In a metal the moving carriers are electrons, which drift the opposite way.</p>
<p>Inside a wire with a voltage across it, the field $E = ΔV/L$ pushes the electrons. They collide constantly with the lattice, so they don’t speed up without limit: they settle into a slow average <b>drift velocity</b> $v_d$. Then $I = nqv_dA$, where $n$ is the number of carriers per cubic metre. Drift speeds are tiny, often below a millimetre per second. The signal travels fast because the field sets every electron moving at once.</p>
<h3>Resistance and resistivity</h3>
<p>Resistance depends on the material and its shape: $R = ρL/A$. A longer wire gives more opposition; a thicker one gives more paths. <b>Resistivity</b> $ρ$ is a property of the material alone. For an <b>ohmic</b> material, $R$ stays constant as the voltage changes, so $ΔV = IR$.</p>
<h3>Power</h3>
<p>Charge loses potential energy $qΔV$ crossing a resistor, which becomes thermal energy. The rate is $P = IΔV$. Combining with Ohm’s law gives $P = I^2R = (ΔV)^2/R$. With a fixed battery voltage, a <i>smaller</i> resistance dissipates <i>more</i> power.</p>`,
    eqs: [
      ['I = frac{dQ}{dt}', 'Current; units amperes = C/s.'],
      ['I = nqv_dA', 'Current from carrier density and drift speed.'],
      ['R = frac{ρL}{A}', 'Resistance from resistivity and shape.'],
      ['ΔV = IR', 'Ohm’s law (for ohmic resistors).'],
      ['J = frac{I}{A} = frac{E}{ρ}', 'Current density and field inside a conductor.'],
      ['P = IΔV = I^2R = frac{(ΔV)^2}{R}', 'Power dissipated.'],
    ],
    tryThis: [
      'Double the length. $R$ doubles and $I$ halves. What happens to the power?',
      'Double the cross-sectional area. Compare the change with doubling the length.',
      'Switch from nichrome to copper with the same size. Which wire dissipates more power with the same battery?',
      'Read the drift speed for copper. How long would an electron take to drift 1 m?',
    ],
    quiz: [
      { q: 'A wire is stretched to twice its length while its volume stays the same. Its resistance becomes:', a: ['$R/2$', '$R$', '$2R$', '$4R$'], c: 3, why: 'Length doubles and, with fixed volume, area halves. $R = ρL/A$ goes up by $2 × 2 = 4$.' },
      { q: 'A 60 W bulb and a 100 W bulb are both rated for 120 V. Which has the larger resistance?', a: ['The 60 W bulb', 'The 100 W bulb', 'They are equal', 'It depends on the current'], c: 0, why: '$R = (ΔV)^2/P$. At the same voltage, the lower-power bulb has the larger resistance.' },
      { q: 'Two wires of the same material carry the same current. Wire B has half the diameter of wire A. The drift speed in B is:', a: ['half that in A', 'the same as in A', 'twice that in A', 'four times that in A'], c: 3, why: 'Half the diameter means a quarter of the area. With the same $I$, $n$ and $q$, $v_d = I/(nqA)$ is four times larger.' },
    ],
    tips: [
      'Choose the power formula that uses the quantity held constant: $I^2R$ for series (same current), $(ΔV)^2/R$ for parallel (same voltage).',
      'Conventional current points opposite to electron drift. Say which one you mean.',
    ],
    sim(S) {
      const g = S.graph(150);
      const mat = S.seg({ id: 'mat', label: 'Material', opts: Object.entries(MATERIALS).map(([k, m]) => [k, m.name]), value: 'nc' });
      const L = S.slider({ id: 'L', label: 'Length $L$', min: 0.2, max: 5, step: 0.1, value: 2, fmt: (x) => Lab.fix(x, 1, 'm') });
      const A = S.slider({ id: 'A', label: 'Cross-section $A$', min: 0.1, max: 3, step: 0.05, value: 0.5, fmt: (x) => `${x.toFixed(2)} mm²` });
      const V = S.slider({ id: 'V', label: 'Battery voltage', min: 0.5, max: 12, step: 0.5, value: 6, fmt: (x) => Lab.fix(x, 1, 'V') });
      S.transport();
      S.note('Blue dots are electrons, drifting against the conventional current. Their speed on screen is greatly exaggerated.');
      const rR = S.readout('Resistance $R$'), rI = S.readout('Current $I$'), rP = S.readout('Power $P$'), rJ = S.readout('Current density $J$'), rE = S.readout('Field in wire $E$'), rV = S.readout('Drift speed $v_d$');
      const el = Array.from({ length: 420 }, () => [Math.random(), Math.random() * 2 - 1]);
      const calc = () => {
        const m = MATERIALS[mat.v], a = A.v * 1e-6, R = (m.rho * L.v) / a, I = V.v / R;
        return { m, a, R, I, P: V.v * I, J: I / a, E: V.v / L.v, vd: m.n ? I / (m.n * Lab.e * a) : null };
      };
      S.step = (dt) => {
        const c = calc(), sp = Lab.clamp(25 * Math.sqrt(c.J / 1e6), 2, 160) / Math.max(60, S.main.W * 0.75 * (L.v / 5));
        for (const p of el) { p[0] -= sp * dt; if (p[0] < 0) p[0] += 1; p[1] = Lab.clamp(p[1] + (Math.random() - 0.5) * 0.2, -1, 1); }
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, W = o.W, H = o.H, c = calc();
        const Lpx = Lab.clamp(W * 0.8 * (L.v / 5), 50, W * 0.8), t = Lab.clamp(8 + Math.sqrt(A.v / 3) * 60, 8, 70);
        const cx = W / 2, cy = H * 0.4, x0 = cx - Lpx / 2, x1 = cx + Lpx / 2, by = H * 0.82, xl = Math.min(x0 - 30, W * 0.08), xr = Math.max(x1 + 30, W * 0.92);
        // circuit wires
        D.poly(ctx, [[x0, cy], [xl, cy], [xl, by], [cx - 26, by]], C.ink, 2.5);
        D.poly(ctx, [[x1, cy], [xr, cy], [xr, by], [cx + 26, by]], C.ink, 2.5);
        D.elem(ctx, 'V', cx + 26, by, cx - 26, by, C.ink);
        D.text(ctx, `${Lab.fix(V.v, 1)} V`, cx, by + 28, { align: 'center', weight: 600 });
        D.arrow(ctx, xl, by - 40, xl, cy + 40, C.cut, 2.5, 10);
        D.text(ctx, 'I', xl - 14, (by + cy) / 2, { align: 'center', col: C.cut, weight: 700, size: 15 });
        // the wire itself
        ctx.fillStyle = c.m.col;
        ctx.beginPath(); ctx.roundRect(x0, cy - t / 2, Lpx, t, Math.min(6, t / 2)); ctx.fill();
        const pd = (c.P / (c.a * L.v)), glow = Lab.clamp(Math.log10(Math.max(pd, 1) / 1e6) / 3, 0, 0.75);
        if (glow > 0) { ctx.fillStyle = `rgba(255,${Math.round(150 - glow * 120)},40,${glow})`; ctx.beginPath(); ctx.roundRect(x0, cy - t / 2, Lpx, t, Math.min(6, t / 2)); ctx.fill(); }
        const n = Math.round(Lab.clamp((Lpx * t) / 40, 20, 420));
        const pts = [];
        for (let i = 0; i < n; i++) pts.push([x0 + el[i][0] * Lpx, cy + el[i][1] * (t / 2 - 2.5)]);
        D.dots(ctx, pts, C.neg, t < 14 ? 1.8 : 2.4);
        D.text(ctx, `${c.m.name}, L = ${Lab.fix(L.v, 1)} m, A = ${A.v.toFixed(2)} mm²`, cx, cy - t / 2 - 16, { align: 'center', col: C.mut, size: 12, halo: C.stage });
        D.text(ctx, '+', x0 - 12, cy - 12, { col: C.pos, weight: 700, size: 16, align: 'center' });
        D.text(ctx, '−', x1 + 12, cy - 12, { col: C.neg, weight: 700, size: 16, align: 'center' });
        // potential along the wire
        const gc = S.begin(g);
        D.plot(gc, { x: 50, y: 28, w: g.W - 68, h: g.H - 52 }, { xmin: 0, xmax: L.v, ymin: 0, ymax: V.v * 1.1, series: [{ pts: [[0, V.v], [L.v, 0]], col: C.cut }], yl: 'Potential along the wire (V)', xl: 'position along wire (m)' });
        rR(Lab.fmt(c.R, 'Ω')); rI(Lab.fmt(c.I, 'A')); rP(Lab.fmt(c.P, 'W')); rJ(Lab.fmt(c.J, 'A/m²')); rE(Lab.fmt(c.E, 'V/m'));
        rV(c.vd == null ? 'n/a for alloys' : Lab.fmt(c.vd, 'm/s'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  // Circuits: points on a grid, elements between point indices. V elements go from − (a) to + (b).
  const CIRCUITS = {
    series: { name: 'Series', pts: [[0, 3], [0, 0], [3, 0], [6, 0], [6, 3], [3, 3]], els: [['V', 0, 1, 12, 'ε'], ['R', 1, 2, 100, 'R₁'], ['W', 2, 3], ['R', 3, 4, 200, 'R₂'], ['W', 4, 5], ['R', 5, 0, 300, 'R₃']], loops: [[0, 1, 2, 3, 4, 5, 0]] },
    parallel: { name: 'Parallel', pts: [[0, 3], [0, 0], [2, 0], [4, 0], [6, 0], [2, 3], [4, 3], [6, 3]], els: [['V', 0, 1, 12, 'ε'], ['W', 1, 2], ['W', 2, 3], ['W', 3, 4], ['R', 2, 5, 100, 'R₁'], ['R', 3, 6, 200, 'R₂'], ['R', 4, 7, 300, 'R₃'], ['W', 7, 6], ['W', 6, 5], ['W', 5, 0]], loops: [[0, 1, 2, 5, 0], [2, 3, 6, 5, 2], [3, 4, 7, 6, 3]] },
    combo: { name: 'Combination', pts: [[0, 3], [0, 0], [3, 0], [5, 0], [7, 0], [5, 3], [7, 3]], els: [['V', 0, 1, 12, 'ε'], ['R', 1, 2, 100, 'R₁'], ['W', 2, 3], ['W', 3, 4], ['R', 3, 5, 200, 'R₂'], ['R', 4, 6, 300, 'R₃'], ['W', 6, 5], ['W', 5, 0]], loops: [[0, 1, 2, 3, 5, 0], [3, 4, 6, 5, 3]] },
    two: { name: 'Two batteries', pts: [[0, 3], [0, 0], [3, 0], [6, 0], [6, 3], [3, 3]], els: [['V', 0, 1, 12, 'ε₁'], ['R', 1, 2, 100, 'R₁'], ['R', 2, 5, 200, 'R₂'], ['R', 2, 3, 300, 'R₃'], ['V', 4, 3, 6, 'ε₂'], ['W', 4, 5], ['W', 5, 0]], loops: [[0, 1, 2, 5, 0], [5, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 0]] },
  };

  Lab.topic({
    id: 'kirchhoff',
    unit: 11,
    title: 'DC circuits and Kirchhoff’s rules',
    short: 'Series and parallel resistors, the junction rule and the loop rule.',
    lede: 'Pick a circuit and change any component. Walk a loop to see the potential changes add to zero, or click a junction to check that current in equals current out.',
    lesson: `
<p>Two conservation laws solve every DC circuit.</p>
<p>The <b>junction rule</b> is conservation of charge: the current flowing into any junction equals the current flowing out, $ΣI_{in} = ΣI_{out}$.</p>
<p>The <b>loop rule</b> is conservation of energy: going around any closed loop, the changes in potential add to zero, $ΣΔV = 0$. Crossing a battery from − to + adds $+ε$. Crossing a resistor in the direction of the current gives $-IR$; crossing against the current gives $+IR$.</p>
<h3>Series and parallel</h3>
<p>Resistors in <b>series</b> carry the same current, and their voltages add: $R_{eq} = R_1 + R_2 + …$ Resistors in <b>parallel</b> share the same voltage, and their currents add: $1/R_{eq} = 1/R_1 + 1/R_2 + …$ The parallel combination is always smaller than its smallest branch.</p>
<h3>A method that always works</h3>
<p>Guess a direction for the current in each branch; a negative answer just means the guess was backwards. Write one junction equation per independent junction and one loop equation per independent loop, then solve them together. Ideal ammeters have zero resistance and go in series; ideal voltmeters have infinite resistance and go in parallel.</p>`,
    eqs: [
      ['ΣI_{in} = ΣI_{out}', 'Junction rule: charge is conserved.'],
      ['Σ_{loop} ΔV = 0', 'Loop rule: energy is conserved.'],
      ['R_{s} = R_1 + R_2 + …', 'Series: same current through each.'],
      ['frac{1}{R_{p}} = frac{1}{R_1} + frac{1}{R_2} + …', 'Parallel: same voltage across each.'],
      ['ΔV_{terminal} = ε - Ir', 'A real battery with internal resistance $r$.'],
    ],
    tryThis: [
      '<b>Series</b>: check that the current is the same in every resistor and that the voltages add to $ε$.',
      '<b>Parallel</b>: raise $R_3$. Does the current through $R_1$ change? Does the battery current change?',
      '<b>Combination</b>: click the junction above $R_2$ and confirm the junction rule.',
      '<b>Two batteries</b>: choose each loop in turn and follow the sign of every term. Make $ε_2$ larger than $ε_1$: what happens to the current in $R_3$?',
    ],
    quiz: [
      { q: 'Resistors of 2 Ω, 3 Ω and 6 Ω are in parallel. The equivalent resistance is:', a: ['11 Ω', '1 Ω', '2 Ω', '0.5 Ω'], c: 1, why: '$1/R = 1/2 + 1/3 + 1/6 = 1$, so $R = 1$ Ω, smaller than the smallest branch.' },
      { q: 'Going around a loop, you cross a resistor in the same direction as its current. The potential:', a: ['rises by $IR$', 'drops by $IR$', 'doesn’t change', 'rises by $ε$'], c: 1, why: 'Current flows from high to low potential through a resistor, so moving with the current you go downhill by $IR$.' },
      { q: 'A third bulb is added in parallel to two identical bulbs across an ideal battery. The current from the battery:', a: ['decreases', 'stays the same', 'increases', 'drops to zero'], c: 2, why: 'Adding a parallel branch lowers the equivalent resistance. Each bulb keeps the same voltage and current, and the battery supplies the extra branch too.' },
    ],
    tips: [
      'In free-response questions, set up the junction and loop equations clearly. Points are awarded for correct equations even if the algebra goes wrong.',
      'For ranking bulb brightness, compare power: $I^2R$ for bulbs in series, $(ΔV)^2/R$ for bulbs in parallel.',
    ],
    sim(S) {
      let ckt, els, V = [], selNode = -1, selLoop = 0;
      const phases = new Map();
      S.seg({ id: 'ckt', label: 'Circuit', opts: Object.entries(CIRCUITS).map(([k, c]) => [k, c.name]), value: 'two', on: (k) => load(k) });
      const gEl = S.group('Components');
      const gLoop = S.group('Loop rule');
      const loopBox = document.createElement('div');
      loopBox.className = 'box';
      S.cur = null;
      const tv = S.check({ id: 'volts', label: 'Show the potential at each point', value: true });
      const jBox = S.box();
      jBox.innerHTML = 'Click a junction (a dot where three or more wires meet) to check the junction rule.';
      S.transport();
      const load = (k) => {
        ckt = CIRCUITS[k];
        els = ckt.els.map(([type, a, b, v, name]) => ({ type, a, b, v: v ?? 0, name }));
        selNode = -1; selLoop = 0; phases.clear();
        gEl.innerHTML = '<h3>Components</h3>';
        S.cur = gEl;
        els.filter((e) => e.type !== 'W').forEach((e) => {
          if (e.type === 'R') S.slider({ id: `${k}-${e.name}`, label: e.name, min: 10, max: 1000, step: 10, value: e.v, fmt: (x) => `${x} Ω`, on: (x) => (e.v = x) });
          else S.slider({ id: `${k}-${e.name}`, label: e.name, min: 1, max: 24, step: 0.5, value: e.v, fmt: (x) => Lab.fix(x, 1, 'V'), on: (x) => (e.v = x) });
        });
        gLoop.innerHTML = '<h3>Loop rule</h3>';
        S.cur = gLoop;
        S.seg({ id: `${k}-loop`, opts: ckt.loops.map((_, i) => [i, `Loop ${i + 1}`]), value: 0, on: (i) => (selLoop = i) });
        gLoop.appendChild(loopBox);
        S.cur = null;
        jBox.innerHTML = 'Click a junction (a dot where three or more wires meet) to check the junction rule.';
        jBox._h = loopBox._h = null;
        S.redraw();
      };
      let lay = { u: 1, ox: 0, oy: 0 };
      const px = (i) => [lay.ox + ckt.pts[i][0] * lay.u, lay.oy + ckt.pts[i][1] * lay.u];
      const degree = (n) => els.filter((e) => e.a === n || e.b === n).length;
      S.pointer({
        down(x, y) {
          let best = -1, bd = 22;
          ckt.pts.forEach((_, i) => { const [a, b] = px(i), d = Math.hypot(a - x, b - y); if (d < bd && degree(i) >= 3) { bd = d; best = i; } });
          selNode = best;
          return null;
        },
      });
      S.step = (dt) => {
        const Imax = Math.max(...els.map((e) => Math.abs(e.I || 0)), 1e-9);
        els.forEach((e, i) => phases.set(i, (phases.get(i) || 0) + ((e.I || 0) / Imax) * 70 * dt));
      };
      const fI = (I) => Lab.fmt(Math.abs(I), 'A');
      let tableSig = '';
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, W = o.W, H = o.H;
        V = P.solve(ckt.pts.length, els, 0);
        const mx = Math.max(...ckt.pts.map((p) => p[0])), my = Math.max(...ckt.pts.map((p) => p[1]));
        // side margins leave room for the labels and current arrows beside vertical elements
        const mxm = Lab.clamp(W * 0.16, 44, 100), mym = 58;
        lay.u = Math.min((W - 2 * mxm) / mx, (H - 2 * mym) / my);
        lay.ox = (W - mx * lay.u) / 2;
        lay.oy = (H - my * lay.u) / 2;
        // loop highlight
        const loop = ckt.loops[selLoop] || [];
        if (loop.length) D.poly(ctx, loop.map(px), Lab.rgba(C.cut, 0.18), 16);
        els.forEach((e, i) => {
          const [x1, y1] = px(e.a), [x2, y2] = px(e.b);
          D.elem(ctx, e.type, x1, y1, x2, y2, C.ink);
          if (Math.abs(e.I) > 1e-9) D.dots(ctx, D.along([[x1, y1], [x2, y2]], phases.get(i) || 0, 26), C.cur, 3.2);
          if (e.type === 'W') return;
          const horiz = Math.abs(y2 - y1) < 1, mxp = (x1 + x2) / 2, myp = (y1 + y2) / 2;
          const s = Math.sign(e.I), ux = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1), uy = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1);
          const val = e.type === 'R' ? `${e.v} Ω` : `${Lab.fix(e.v, 1)} V`;
          // On a narrow stage there is no room for every number: show names and arrows only
          // (the element table under the simulation lists all the values).
          const compact = lay.u < 56;
          if (horiz) {
            // name and value above, current arrow and value below
            D.text(ctx, e.name, mxp, myp - (compact ? 22 : 38), { align: 'center', weight: 700, halo: C.stage });
            if (!compact) D.text(ctx, val, mxp, myp - 22, { align: 'center', col: C.mut, size: 12, halo: C.stage });
            if (s) {
              D.arrow(ctx, mxp - ux * s * 12, myp + 22, mxp + ux * s * 12, myp + 22, C.cut, 2.2, 8);
              if (!compact) D.text(ctx, fI(e.I), mxp, myp + 37, { align: 'center', col: C.cut, size: 12, weight: 600, halo: C.stage });
            }
          } else {
            // vertical element: name on one side, current arrow on the other. An element on the
            // right-hand edge puts its name inside the circuit unless another vertical element is close.
            const col = ckt.pts[e.a][0], maxCol = Math.max(...ckt.pts.map((p) => p[0]));
            const crowded = els.some((f) => f !== e && f.type !== 'W' && ckt.pts[f.a][0] === ckt.pts[f.b][0] && ckt.pts[f.a][0] < col && col - ckt.pts[f.a][0] < 2.5);
            const side = col === maxCol && !crowded ? -1 : 1, al = side > 0 ? 'left' : 'right';
            if (compact) {
              D.text(ctx, e.name, mxp + side * 22, myp, { align: al, weight: 700, halo: C.stage });
              if (s) D.arrow(ctx, mxp - side * 20, myp - uy * s * 12, mxp - side * 20, myp + uy * s * 12, C.cut, 2.2, 8);
            } else {
              // name, value, then the current arrow and value, stacked on one side
              const nx = mxp + side * 30;
              D.text(ctx, e.name, nx, myp - 24, { align: al, weight: 700, halo: C.stage });
              D.text(ctx, val, nx, myp - 8, { align: al, col: C.mut, size: 12, halo: C.stage });
              if (s) {
                const ax = nx + side * 5;
                D.arrow(ctx, ax, myp + 22 - uy * s * 11, ax, myp + 22 + uy * s * 11, C.cut, 2.2, 8);
                D.text(ctx, fI(e.I), ax + side * 10, myp + 22, { align: al, col: C.cut, size: 12, weight: 600, halo: C.stage });
              }
            }
          }
        });
        ckt.pts.forEach((_, i) => {
          const [x, y] = px(i);
          if (degree(i) >= 3) D.circle(ctx, x, y, i === selNode ? 8 : 5, i === selNode ? C.cut : C.ink);
          if (tv.v) D.text(ctx, Lab.fix(V[i], 2, 'V'), x + 8, y + (ckt.pts[i][1] === 0 ? -12 : 14), { col: C.neg, size: 11, weight: 600, halo: C.stage });
        });
        // loop rule terms
        const terms = [];
        for (let k = 0; k + 1 < loop.length; k++) {
          const a = loop[k], b = loop[k + 1], e = els.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
          if (e && e.type !== 'W') terms.push([e.name, V[b] - V[a]]);
        }
        const sum = terms.reduce((s, t) => s + t[1], 0);
        const lh = terms.map(([n, d]) => `${n}: <b>${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(2)} V</b>`).join('<br>') + `<br>Sum around the loop: <b>${Math.abs(sum) < 5e-3 ? '0.00' : sum.toFixed(2)} V</b>`;
        if (lh !== loopBox._h) loopBox.innerHTML = loopBox._h = lh;
        // junction rule
        if (selNode >= 0) {
          const ins = [], outs = [];
          els.forEach((e) => {
            if (e.a !== selNode && e.b !== selNode) return;
            const into = e.b === selNode ? e.I : -e.I, other = e.a === selNode ? e.b : e.a;
            const lab = e.type === 'W' ? `wire to point ${Lab.fix(V[other], 2, 'V')}` : e.name;
            if (into > 1e-9) ins.push([lab, into]); else if (into < -1e-9) outs.push([lab, -into]);
          });
          const sIn = ins.reduce((s, t) => s + t[1], 0), sOut = outs.reduce((s, t) => s + t[1], 0);
          const jh = `In: ${ins.map(([l, i]) => `${Lab.esc(l)} <b>${fI(i)}</b>`).join(', ') || 'none'}<br>Out: ${outs.map(([l, i]) => `${Lab.esc(l)} <b>${fI(i)}</b>`).join(', ') || 'none'}<br>Total in <b>${fI(sIn)}</b> = total out <b>${fI(sOut)}</b>`;
          if (jh !== jBox._h) jBox.innerHTML = jBox._h = jh;
        }
        // element table
        const rows = els.filter((e) => e.type !== 'W').map((e) => [e.name, e.type === 'R' ? `${e.v} Ω` : `${Lab.fix(e.v, 1)} V`, fI(e.I), Lab.fix(Math.abs(e.dV), 2, 'V'), Lab.fmt(e.type === 'R' ? e.I * e.I * e.v : e.I * e.v, 'W')]);
        const sig = JSON.stringify(rows);
        if (sig !== tableSig) {
          tableSig = sig;
          S.rbox.innerHTML = `<div class="wide"><table class="ctable stack"><thead><tr><th>Element</th><th>Value</th><th>Current</th><th>Voltage</th><th>Power</th></tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${Lab.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        }
      };
      load('two');
    },
  });

  /* ------------------------------------------------------------------ */
  /** Switch circuit with a capacitor (RC) or inductor (LR), live graphs and readouts. */
  Lab.transient = (S, kind) => {
    const RC = kind === 'RC', g = S.graph(190);
    const eps = S.slider({ id: 'eps', label: 'Battery emf $ε$', min: 1, max: 12, step: 0.5, value: RC ? 9 : 6, fmt: (x) => Lab.fix(x, 1, 'V'), on: () => restart() });
    const R = S.slider({ id: 'R', label: 'Resistance $R$', min: RC ? 1 : 2, max: 50, step: 1, value: RC ? 20 : 10, fmt: (x) => (RC ? `${x} kΩ` : `${x} Ω`), on: () => restart() });
    const X = S.slider({ id: 'X', label: RC ? 'Capacitance $C$' : 'Inductance $L$', min: RC ? 10 : 1, max: RC ? 250 : 50, step: RC ? 10 : 1, value: RC ? 100 : 20, fmt: (x) => (RC ? `${x} µF` : `${x} H`), on: () => restart() });
    const sw = S.seg({ id: 'sw', label: 'Switch position', opts: [['A', RC ? 'A: charge' : 'A: battery in'], ['B', RC ? 'B: discharge' : 'B: battery out']], value: 'A', on: () => restart() });
    const spd = S.seg({ id: 'spd', label: 'Playback speed', opts: [[0.25, '¼×'], [1, '1×'], [4, '4×']], value: 1 });
    S.transport({ reset: () => { y = 0; restart(); }, resetLabel: RC ? 'Empty the capacitor' : 'Set current to zero' });
    S.note(`Click the switch in the diagram to flip it. Graphs restart each time something changes.${kind === 'RC' ? ' A positive current means the capacitor is charging.' : ''}`);
    const rT = S.readout('Time constant $τ$'), rt = S.readout('Time since switching'), rn = S.readout('In time constants'), r1 = S.readout(RC ? '$V_C$' : 'Current $I$'), r2 = S.readout('$V_R$'), r3 = S.readout(RC ? 'Current $I$' : '$V_L$'), r4 = S.readout(RC ? 'Charge $Q$' : 'Energy $U_L$'), r5 = S.readout(RC ? 'Energy $U_C$' : 'Final current');
    let y = 0, t = 0, hist = [], phase = 0;
    const tau = () => (RC ? R.v * 1e3 * X.v * 1e-6 : X.v / R.v);
    const target = () => (sw.v === 'A' ? (RC ? X.v * 1e-6 * eps.v : eps.v / R.v) : 0);
    const current = () => (RC ? (sw.v === 'A' ? (eps.v - y / (X.v * 1e-6)) / (R.v * 1e3) : -y / (X.v * 1e-6) / (R.v * 1e3)) : y);
    const second = () => (RC ? current() : (sw.v === 'A' ? eps.v : 0) - current() * R.v); // RC: I ; LR: V_L
    const restart = () => { t = 0; hist = [[0, y, second()]]; S.redraw(); };
    restart();
    S.step = (dt) => {
      const h = dt * spd.v, T = tau(), f = target();
      y = f + (y - f) * Math.exp(-h / T);
      t += h;
      if (t <= 5 * T && (!hist.length || t - hist[hist.length - 1][0] >= T / 120)) hist.push([t, y, second()]);
      phase += Lab.clamp(current() / (eps.v / (RC ? R.v * 1e3 : R.v)), -1, 1) * 80 * dt;
    };
    // grid layout (units): battery x=0, contacts A (2,0) and B (2,1.2), pivot (3,0), R top right, element right side
    const G = { bp: [0, 0], bn: [0, 3], A: [2, 0], B: [2, 1.2], pv: [3, 0], rr: [6, 0], br: [6, 3], bm: [2, 3] };
    let lay = { u: 1, ox: 0, oy: 0 };
    const pp = ([x, yy]) => [lay.ox + x * lay.u, lay.oy + yy * lay.u];
    S.pointer({
      down(x, yy) {
        const [a, b] = pp([2.5, 0.5]);
        if (Math.hypot(x - a, yy - b) < 50) { sw.set(sw.v === 'A' ? 'B' : 'A'); restart(); }
        return null;
      },
    });
    S.draw = () => {
      const o = S.main, ctx = S.begin(o), C = Lab.C, W = o.W, H = o.H;
      const sm = Lab.clamp(W * 0.15, 40, 96); // wide side margins keep the C/L label on screen
      lay.u = Math.min((W - 2 * sm) / 6, (H - 2 * 56) / 3);
      lay.ox = (W - 6 * lay.u) / 2;
      lay.oy = (H - 3 * lay.u) / 2;
      const I = current(), T = tau(), q = y;
      D.elem(ctx, 'V', ...pp(G.bn), ...pp(G.bp), C.ink);
      D.poly(ctx, [pp(G.bp), pp(G.A)], C.ink, 2.5);
      D.poly(ctx, [pp(G.B), pp(G.bm)], C.ink, 2.5);
      D.poly(ctx, [pp(G.br), pp(G.bm), pp(G.bn)], C.ink, 2.5);
      D.elem(ctx, 'R', ...pp(G.pv), ...pp(G.rr), C.ink);
      D.elem(ctx, RC ? 'C' : 'L', ...pp(G.rr), ...pp(G.br), C.ink);
      // switch
      const to = sw.v === 'A' ? G.A : G.B;
      D.line(ctx, ...pp(G.pv), ...pp(to), C.cut, 3.5);
      [G.A, G.B, G.pv].forEach((p) => D.circle(ctx, ...pp(p), 4.5, C.stage, C.ink, 2));
      D.text(ctx, 'A', pp(G.A)[0] - 4, pp(G.A)[1] - 14, { weight: 700, col: C.mut, align: 'center' });
      D.text(ctx, 'B', pp(G.B)[0] - 14, pp(G.B)[1], { weight: 700, col: C.mut, align: 'center' });
      D.text(ctx, `ε = ${Lab.fix(eps.v, 1)} V`, pp(G.bp)[0] + 16, (pp(G.bp)[1] + pp(G.bn)[1]) / 2 + 30, { size: 12, col: C.mut });
      D.text(ctx, RC ? `R = ${R.v} kΩ` : `R = ${R.v} Ω`, (pp(G.pv)[0] + pp(G.rr)[0]) / 2, pp(G.rr)[1] - 24, { align: 'center', size: 12, col: C.mut });
      const [ex, ey] = pp([6, 1.5]);
      D.text(ctx, RC ? `C = ${X.v} µF` : `L = ${X.v} H`, ex + 34, ey + 30, { size: 12, col: C.mut });
      if (RC) {
        const n = Math.round(Lab.clamp(Math.abs(q) / (X.v * 1e-6 * 12), 0, 1) * 12);
        for (let k = 0; k < n; k++) { const xx = ex - 14 + (k % 6) * 6; D.sign(ctx, xx, ey - 14 - Math.floor(k / 6) * 8, q > 0, 2.6); D.sign(ctx, xx, ey + 14 + Math.floor(k / 6) * 8, q < 0, 2.6); }
      } else if (Math.abs(I) > 1e-6) {
        const L2 = Lab.clamp((Math.abs(I) / (eps.v / 2)) * 40, 4, 60);
        D.arrow(ctx, ex - 30, ey + (Math.sign(I) * L2) / 2, ex - 30, ey - (Math.sign(I) * L2) / 2, C.mag, 2.5, 9);
        D.text(ctx, 'B', ex - 44, ey, { col: C.mag, weight: 700, align: 'center' });
      }
      const path = sw.v === 'A' ? [G.bn, G.bp, G.A, G.pv, G.rr, G.br, G.bm, G.bn] : [G.bm, G.B, G.pv, G.rr, G.br, G.bm];
      if (Math.abs(I) > 1e-7) D.dots(ctx, D.along(path.map(pp), phase, 24), C.cur, 3.2);
      // graphs
      const gc = S.begin(g), half = g.W / 2;
      const marks = [1, 2, 3, 4, 5].map((k) => ({ x: k * T, label: k === 1 ? 'τ' : `${k}τ` }));
      const Imax = RC ? eps.v / (R.v * 1e3) : eps.v / R.v;
      const p1 = hist.map(([tt, yy]) => [tt, RC ? yy / (X.v * 1e-6) : yy]), p2 = hist.map(([tt, , s]) => [tt, s]);
      const top1 = RC ? eps.v : Imax;
      D.plot(gc, { x: 44, y: 28, w: half - 60, h: g.H - 52 }, { xmin: 0, xmax: 5 * T, ymin: 0, ymax: top1 * 1.1, series: [{ pts: p1, col: C.cut }], marks, hmarks: sw.v === 'A' ? [{ y: top1 * 0.632, label: '63%' }] : [{ y: top1 * 0.368, label: '37%' }], yl: RC ? 'Capacitor voltage (V)' : 'Current (A)' });
      const lim2 = RC ? Imax : eps.v;
      D.plot(gc, { x: half + 30, y: 28, w: half - 46, h: g.H - 52 }, { xmin: 0, xmax: 5 * T, ymin: -lim2 * 1.1, ymax: lim2 * 1.1, series: [{ pts: p2, col: C.neg }], marks, yl: RC ? 'Current (A)' : 'Inductor voltage (V)' });
      rT(Lab.fmt(T, 's'));
      rt(Lab.fix(t, 2, 's'));
      rn(`${(t / T).toFixed(2)} τ`);
      if (RC) {
        const C_ = X.v * 1e-6, Vc = q / C_;
        r1(Lab.fmt(Vc, 'V')); r2(Lab.fmt(Math.abs(I) * R.v * 1e3, 'V')); r3(Lab.fmt(I, 'A')); r4(Lab.fmt(q, 'C')); r5(Lab.fmt(0.5 * C_ * Vc * Vc, 'J'));
      } else {
        r1(Lab.fmt(I, 'A')); r2(Lab.fmt(I * R.v, 'V')); r3(Lab.fmt(second(), 'V')); r4(Lab.fmt(0.5 * X.v * I * I, 'J')); r5(Lab.fmt(target(), 'A'));
      }
    };
  };

  Lab.topic({
    id: 'rc',
    unit: 11,
    title: 'RC circuits',
    short: 'Charging and discharging a capacitor, and the time constant $τ = RC$.',
    lede: 'Flip the switch to charge the capacitor through the resistor, then flip it back to discharge it. The graphs show the exponential curves and mark each time constant.',
    lesson: `
<p>When a capacitor charges through a resistor, the current can’t stay constant: as charge builds up, the capacitor’s voltage $q/C$ pushes back against the battery. The loop rule gives $ε - IR - q/C = 0$ with $I = dq/dt$, a differential equation whose solution is exponential.</p>
<h3>Two moments to remember</h3>
<p><b>Just after the switch closes</b>, an uncharged capacitor has no voltage across it and acts like a plain wire, so $I_0 = ε/R$. <b>Long after</b>, the capacitor is full, no current flows, and it acts like a break in the circuit with $V_C = ε$. Many exam questions only need these two limits.</p>
<h3>The time constant</h3>
<p>The product $τ = RC$ (in seconds) sets how fast things change. After one $τ$ the charge reaches 63% of its final value; after $5τ$ it is over 99%. Discharging, the charge falls to 37% after each $τ$. A bigger resistor or a bigger capacitor makes everything slower.</p>
<p>While charging, the battery supplies energy $Qε$. Half is stored in the capacitor, $frac{1}{2}Qε$, and half is dissipated in the resistor, whatever the value of $R$.</p>`,
    eqs: [
      ['τ = RC', 'Time constant, in seconds.'],
      ['q(t) = Cε(1 - e^{-t/RC})', 'Charging from empty.'],
      ['I(t) = frac{ε}{R} e^{-t/RC}', 'Charging current decays.'],
      ['q(t) = Q_0 e^{-t/RC}', 'Discharging.'],
      ['ε - IR - frac{q}{C} = 0', 'Loop rule while charging, with $I = dq/dt$.'],
    ],
    tryThis: [
      'Charge from empty. Is the starting current equal to $ε/R$?',
      'Watch $V_C$ at $t = τ$. Is it 63% of $ε$?',
      'Double $R$. What happens to $τ$, the starting current, and the final charge?',
      'Discharge. Which way does the current flow through the resistor now?',
    ],
    quiz: [
      { q: 'An uncharged capacitor, a resistor $R$ and a battery $ε$ are in series. Just after the switch closes, the current is:', a: ['zero', '$ε/R$', '$ε/2R$', '$ε/RC$'], c: 1, why: 'An empty capacitor has no voltage across it, so it acts like a wire. All of $ε$ is across $R$.' },
      { q: '$R = 2$ kΩ and $C = 500$ µF. The time constant is:', a: ['1 ms', '0.25 s', '1 s', '4 s'], c: 2, why: '$τ = RC = (2000$ Ω$)(500 × 10^{-6}$ F$) = 1$ s.' },
      { q: 'Long after a capacitor has charged in a series RC circuit, the voltage across the resistor is:', a: ['zero', '$ε/2$', '$ε$', '$ε/e$'], c: 0, why: 'No current flows once the capacitor is full, so $IR = 0$ and all of $ε$ is across the capacitor.' },
    ],
    tips: [
      'For multi-branch circuits with capacitors, analyse $t = 0$ (capacitor as a wire) and $t → ∞$ (capacitor as a break) separately.',
      'Be ready to sketch $q(t)$, $I(t)$ and $V(t)$ with correct starting values, final values and curvature.',
    ],
    sim: (S) => Lab.transient(S, 'RC'),
  });
})();
