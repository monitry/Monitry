/* Unit 10 — Conductors and capacitors. See ../../README.md for the topic format. */
'use strict';
(function () {
  const { D, P } = Lab;

  /** Angles (radians) for n marks spread with density ∝ f(θ), by inverting the cumulative distribution. */
  const spread = (n, f) => {
    const M = 360, cdf = [0];
    for (let i = 0; i < M; i++) cdf.push(cdf[i] + f(((i + 0.5) / M) * 2 * Math.PI));
    const tot = cdf[M], out = [];
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * tot;
      let i = 0;
      while (i < M - 1 && cdf[i + 1] < t) i++;
      out.push(((i + (t - cdf[i]) / (cdf[i + 1] - cdf[i] || 1)) / M) * 2 * Math.PI);
    }
    return out;
  };

  Lab.topic({
    id: 'conductors',
    unit: 10,
    title: 'Conductors in electrostatic equilibrium',
    short: 'Charge on the surface, zero field inside, and charge sharing between connected conductors.',
    lede: 'Connect two charged metal spheres and watch charge flow until both sit at the same potential. Or put a charge inside a hollow conductor and see where the induced charge goes.',
    lesson: `
<p>A conductor has charges that are free to move. When they stop moving, the conductor is in <b>electrostatic equilibrium</b>, and four things follow:</p>
<ul><li>The field inside the conducting material is zero. Any field would push free charges around.</li>
<li>Any excess charge sits on the outer surface.</li>
<li>The whole conductor, inside and surface, is at one potential: it is an <b>equipotential</b>.</li>
<li>Just outside the surface, $vec{E}$ is perpendicular to the surface with size $σ/ε_0$.</li></ul>
<h3>Sharing charge</h3>
<p>Connect two conductors with a wire and charge flows until they reach the same potential. For two spheres far apart, $kQ_1/R_1 = kQ_2/R_2$, so the charge divides in proportion to the radii. The smaller sphere ends up with <i>less</i> charge but a <i>larger</i> surface charge density and surface field. This is why charge crowds at sharp points, and why lightning rods are pointed.</p>
<h3>Cavities and shielding</h3>
<p>Put a charge $q$ inside a hollow conductor. Since $E = 0$ in the metal, a Gaussian surface inside the metal encloses zero net charge, so $-q$ gathers on the inner surface. Charge is conserved, so the outer surface carries $Q_{shell} + q$. The outer surface charge spreads evenly over a sphere no matter where $q$ sits in the cavity, and the field outside depends only on it. Conversely, a closed conductor shields its interior from outside fields (a Faraday cage).</p>`,
    eqs: [
      ['E_{inside} = 0', 'In the conducting material at equilibrium.'],
      ['E_{surface} = frac{σ}{ε_0}', 'Just outside a conductor, perpendicular to its surface.'],
      ['V = frac{kQ}{R}', 'Potential of an isolated conducting sphere (same everywhere inside).'],
      ['frac{Q_1}{R_1} = frac{Q_2}{R_2}', 'Two distant spheres joined by a wire share charge this way.'],
      ['q_{inner} = -q,  q_{outer} = Q_{shell} + q', 'Charges induced on a shell around a charge $q$.'],
    ],
    tryThis: [
      'Two spheres: put all the charge on the big sphere, then connect the wire. Which sphere ends with more charge? Which has the larger σ and surface field?',
      'Make the radii equal and connect. How does the charge split?',
      'Shell: drag the inner charge off centre. The inner surface charge bunches up near it, but does the outside change?',
      'Set the shell’s charge to $-q$. What happens to the field outside?',
    ],
    quiz: [
      { q: 'A solid conducting sphere of radius $R$ carries charge $Q$. At its centre:', a: ['$E = 0$ and $V = 0$', '$E = 0$ and $V = kQ/R$', '$E = kQ/R^2$ and $V = kQ/R$', '$E = 0$ and $V$ is undefined'], c: 1, why: 'The field inside a conductor is zero, so the potential doesn’t change from the surface value $kQ/R$.' },
      { q: 'Spheres of radius $R$ and $2R$, far apart, are joined by a thin wire and share total charge $Q$. How much charge ends up on the larger sphere?', a: ['$Q/2$', '$Q/3$', '$2Q/3$', '$Q$'], c: 2, why: 'Equal potentials give $Q_1/R = Q_2/2R$, so $Q_2 = 2Q_1$. With $Q_1 + Q_2 = Q$, the larger sphere gets $2Q/3$.' },
      { q: 'A +3 µC point charge sits inside the cavity of a neutral conducting shell. What is the charge on the shell’s outer surface?', a: ['0', '−3 µC', '+3 µC', '+6 µC'], c: 2, why: 'The inner surface gets −3 µC. The shell is neutral overall, so its outer surface must carry +3 µC.' },
    ],
    tips: [
      '“$E = 0$ inside a conductor” means inside the metal. A cavity holding a charge can still contain a field.',
      'For connected conductors, write two equations: equal potentials and conservation of the total charge.',
    ],
    sim(S) {
      const v = S.view(2.4, 1.45), g = S.graph(170);
      const fm = (x) => Lab.fix(x, 2, 'm'), fq = (x) => Lab.fq(x, 'nC');
      const mode = S.seg({ id: 'mode', label: 'Setup', opts: [['two', 'Two spheres'], ['shell', 'Charge in a shell']], value: 'two', on: (m) => {
        gA.hidden = m !== 'two'; gB.hidden = m !== 'shell';
        [ra1, ra2, ra3, ra4].forEach((f) => f.show(m === 'two'));
        [rb1, rb2, rb3, rb4].forEach((f) => f.show(m === 'shell'));
      } });
      const gA = S.group();
      const R1 = S.slider({ id: 'R1', label: 'Radius $R_1$', min: 0.08, max: 0.4, step: 0.01, value: 0.32, fmt: fm });
      const R2 = S.slider({ id: 'R2', label: 'Radius $R_2$', min: 0.08, max: 0.4, step: 0.01, value: 0.12, fmt: fm });
      const Q1 = S.slider({ id: 'Q1', label: 'Starting charge $Q_1$', min: -10, max: 10, step: 1, value: 8, fmt: fq, on: () => reset() });
      const Q2 = S.slider({ id: 'Q2', label: 'Starting charge $Q_2$', min: -10, max: 10, step: 1, value: 0, fmt: fq, on: () => reset() });
      const wire = S.check({ id: 'wire', label: 'Connect with a wire', value: false });
      S.note('Spheres are treated as far apart, so each one’s potential is $kQ/R$.');
      const gB = S.group();
      gB.hidden = true;
      const qi = S.slider({ id: 'qi', label: 'Charge in cavity $q$', min: -5, max: 5, step: 0.5, value: 3, fmt: fq });
      const Qs = S.slider({ id: 'Qs', label: 'Net charge on shell', min: -8, max: 8, step: 0.5, value: 0, fmt: fq });
      S.note('Drag the charge around inside the cavity.');
      S.cur = null;
      const ra1 = S.readout('$Q_1$'), ra2 = S.readout('$Q_2$'), ra3 = S.readout('$V_1$'), ra4 = S.readout('$V_2$');
      const rb1 = S.readout('Inner surface charge'), rb2 = S.readout('Outer surface charge'), rb3 = S.readout('$E$ in the metal'), rb4 = S.readout('$E$ just outside');
      [rb1, rb2, rb3, rb4].forEach((f) => f.show(false));
      let c1 = 8, c2 = 0, phase = 0, flow = 0;
      const reset = () => { c1 = Q1.v; c2 = Q2.v; };
      const pq = { x: 0.08, y: 0.05, r: 13 }, A_ = 0.32, B_ = 0.48;
      P.drag(S, v, () => (mode.v === 'shell' ? [Object.assign(pq, { q: qi.v })] : []), {
        clamp: (c, x, y) => { const d = Math.hypot(x, y), m = A_ - 0.06; return d > m ? [(x / d) * m, (y / d) * m] : [x, y]; },
      });
      S.step = (dt) => {
        if (mode.v !== 'two' || !wire.v) { flow = 0; return; }
        const tot = c1 + c2, t1 = (tot * R1.v) / (R1.v + R2.v), n1 = t1 + (c1 - t1) * Math.exp(-dt / 0.35);
        flow = (c1 - n1) / Math.max(dt, 1e-3);
        c1 = n1; c2 = tot - n1;
        phase += flow * 60 * dt;
      };
      const kV = (q, R) => (Lab.k * q * 1e-9) / R;
      const drawSphere = (ctx, x, y, R, q, label, C) => {
        const px = v.x(x), py = v.y(y), pr = R * v.s;
        D.circle(ctx, px, py, pr, Lab.rgba(C.mut, 0.18), C.mut, 2);
        const n = Math.min(46, Math.round(Math.abs(q) * 2.4));
        for (let k = 0; k < n; k++) { const a = (k / n) * 2 * Math.PI; D.sign(ctx, px + Math.cos(a) * (pr - 7), py + Math.sin(a) * (pr - 7), q > 0, 3.5); }
        const E = (Lab.k * Math.abs(q) * 1e-9) / (R * R), L = Lab.clamp((E / 1500) * 25, 0, 70);
        if (L > 3) for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * Math.PI + 0.13, sx = px + Math.cos(a) * (pr + 4), sy = py + Math.sin(a) * (pr + 4), s = q > 0 ? 1 : -1; D.arrow(ctx, s > 0 ? sx : sx + Math.cos(a) * L, s > 0 ? sy : sy + Math.sin(a) * L, s > 0 ? sx + Math.cos(a) * L : sx, s > 0 ? sy + Math.sin(a) * L : sy, Lab.rgba(C.field, 0.8), 1.8, 7); }
        // label inside a big sphere, underneath a small one (clear of the field arrows)
        const big = pr >= 44, ly = big ? py - 9 : py + pr + (L > 3 ? L + 8 : 4) + 12, halo = big ? null : C.stage;
        D.text(ctx, label, px, ly, { align: 'center', weight: 700, halo });
        D.text(ctx, Lab.fmt(kV(q, R), 'V'), px, ly + 19, { align: 'center', col: C.mut, size: 12, halo });
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        const gc = S.begin(g);
        if (mode.v === 'two') {
          const x1 = -0.6, x2 = 0.62, r1 = R1.v, r2 = R2.v;
          if (wire.v) {
            const path = [[v.x(x1), v.y(r1)], [v.x(x1), v.y(0.6)], [v.x(x2), v.y(0.6)], [v.x(x2), v.y(r2)]];
            D.poly(ctx, path, C.cu, 4);
            if (Math.abs(flow) > 0.02) D.dots(ctx, D.along(path, phase, 22), C.cur, 4);
            if (Math.abs(flow) > 0.02) D.text(ctx, flow > 0 ? 'positive charge flows →' : '← positive charge flows', (v.x(x1) + v.x(x2)) / 2, v.y(0.6) - 16, { align: 'center', col: C.cut, weight: 600, halo: C.stage });
          }
          drawSphere(ctx, x1, 0, r1, c1, 'Sphere 1', C);
          drawSphere(ctx, x2, 0, r2, c2, 'Sphere 2', C);
          // grouped comparison bars
          const sig = (q, R) => (q * 1e-9) / (4 * Math.PI * R * R), Es = (q, R) => (Lab.k * q * 1e-9) / (R * R);
          const groups = [['Charge Q', c1, c2, (x) => Lab.fmt(x * 1e-9, 'C')], ['Potential V', kV(c1, r1), kV(c2, r2), (x) => Lab.fmt(x, 'V')], ['Surface density σ', sig(c1, r1), sig(c2, r2), (x) => Lab.fmt(x, 'C/m²')], ['Surface field E', Es(c1, r1), Es(c2, r2), (x) => Lab.fmt(x, 'N/C')]];
          const slot = (g.W - 20) / 4, base = g.H - 46, hmax = g.H - 86;
          groups.forEach(([name, a, b, f], k) => {
            const cx = 10 + slot * (k + 0.5), mx = Math.max(Math.abs(a), Math.abs(b)) || 1, bw = Math.min(34, slot * 0.28);
            [[a, C.cut, -1], [b, C.neg, 1]].forEach(([val, col, side]) => {
              const h = (Math.abs(val) / mx) * hmax, x = cx + side * (bw * 0.55) - bw / 2;
              gc.fillStyle = col; gc.fillRect(x, base - h, bw, h);
              D.text(gc, f(val), x + bw / 2, base - h - 9, { align: 'center', size: 11, col: C.ink });
            });
            D.text(gc, name, cx, base + 16, { align: 'center', size: 12, col: C.mut });
          });
          D.line(gc, 10, base, g.W - 10, base, C.mut, 1);
          D.text(gc, '■ Sphere 1', 14, 14, { col: C.cut, size: 12, weight: 600 });
          D.text(gc, '■ Sphere 2', 100, 14, { col: C.neg, size: 12, weight: 600 });
          ra1(Lab.fq(c1, 'nC', 2)); ra2(Lab.fq(c2, 'nC', 2)); ra3(Lab.fmt(kV(c1, r1), 'V')); ra4(Lab.fmt(kV(c2, r2), 'V'));
        } else {
          const q = qi.v, qo = q + Qs.v, X0 = v.x(0), Y0 = v.y(0), a = A_ * v.s, b = B_ * v.s;
          ctx.fillStyle = Lab.rgba(C.mut, 0.25);
          ctx.beginPath(); ctx.arc(X0, Y0, b, 0, Math.PI * 2); ctx.arc(X0, Y0, a, 0, Math.PI * 2, true); ctx.fill();
          D.circle(ctx, X0, Y0, a, null, C.mut, 1.5); D.circle(ctx, X0, Y0, b, null, C.mut, 1.5);
          D.text(ctx, 'metal: E = 0', X0, Y0 - (a + b) / 2, { align: 'center', size: 12, col: C.mut, halo: C.stage });
          // outside: radial lines from the outer surface
          const nOut = Math.round(Math.abs(qo) * 4);
          const outL = [];
          for (let k = 0; k < nOut; k++) {
            const t = (k / nOut) * 2 * Math.PI + 0.1, pts = [];
            for (let s = b + 2; s < 2 * Math.max(o.W, o.H); s += 20) pts.push(X0 + Math.cos(t) * s, Y0 + Math.sin(t) * s);
            outL.push({ pts, dir: qo > 0 ? 1 : -1 });
          }
          D.fieldLines(ctx, outL, C.field);
          // cavity: lines from q, using its image charge so they meet the inner surface at right angles
          const d = Math.hypot(pq.x, pq.y), cs = [{ x: v.x(pq.x), y: v.y(pq.y), q, r: 13 }];
          if (d > 1e-3) { const f = (A_ * A_) / (d * d); cs.push({ x: v.x(pq.x * f), y: v.y(pq.y * f), q: (-q * A_) / d, ghost: true }); }
          const nIn = Math.round(Math.abs(q) * 4), inL = [];
          for (let k = 0; k < nIn; k++) {
            const t = (k / nIn) * 2 * Math.PI + 0.2;
            const tr = P.trace(cs, cs[0].x + Math.cos(t) * 14, cs[0].y + Math.sin(t) * 14, q > 0 ? 1 : -1, { h: 2, max: 600, stop: (x, y) => Math.hypot(x - X0, y - Y0) >= a });
            inL.push({ pts: tr.pts, dir: q > 0 ? 1 : -1 });
          }
          if (q) D.fieldLines(ctx, inL, C.field);
          // induced charges
          const phiq = Math.atan2(-pq.y, pq.x);
          const dens = (th) => (A_ * A_ - d * d) / (A_ * A_ + d * d - 2 * A_ * d * Math.cos(th - phiq)) ** 1.5;
          spread(Math.min(40, Math.round(Math.abs(q) * 3)), dens).forEach((t) => D.sign(ctx, X0 + Math.cos(t) * (a + 6), Y0 + Math.sin(t) * (a + 6), q < 0, 3.5));
          const no = Math.min(50, Math.round(Math.abs(qo) * 3));
          for (let k = 0; k < no; k++) { const t = (k / no) * 2 * Math.PI; D.sign(ctx, X0 + Math.cos(t) * (b - 6), Y0 + Math.sin(t) * (b - 6), qo > 0, 3.5); }
          D.charge(ctx, cs[0].x, cs[0].y, q, 13);
          // radial field graph (charge at centre)
          const Er = (r) => (r < A_ ? (Lab.k * q * 1e-9) / (r * r) : r < B_ ? 0 : (Lab.k * qo * 1e-9) / (r * r));
          const pts = [];
          for (let r = 0.08; r <= 1.1; r += 0.004) pts.push([r, Er(r)]);
          const lim = Math.max(Math.abs(Er(A_ - 0.001)), Math.abs(Er(B_ + 0.001)), 1) * 1.6;
          D.plot(gc, { x: 50, y: 28, w: g.W - 68, h: g.H - 52 }, { xmin: 0, xmax: 1.1, ymin: -lim, ymax: lim, series: [{ pts, col: C.cut }], marks: [{ x: A_, label: 'inner' }, { x: B_, label: 'outer' }], yl: 'Radial E (N/C) with q at the centre', xl: 'r (m)' });
          rb1(Lab.fq(-q, 'nC')); rb2(Lab.fq(qo, 'nC')); rb3('0 N/C'); rb4(Lab.fmt((Lab.k * qo * 1e-9) / (B_ * B_), 'N/C'));
        }
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'capacitor',
    unit: 10,
    title: 'Capacitors and dielectrics',
    short: 'Parallel plates, stored energy, dielectrics, and battery-connected versus isolated capacitors.',
    lede: 'Change the plates, slide in a dielectric, and connect or disconnect the battery. The bars compare every quantity with a reference state you choose.',
    lesson: `
<p>A <b>capacitor</b> is two conductors carrying equal and opposite charges $±Q$. Its <b>capacitance</b> $C = Q/ΔV$ is how much charge it stores per volt. $C$ depends only on the geometry and the material between the plates, not on $Q$ or $ΔV$.</p>
<p>For parallel plates of area $A$ a distance $d$ apart, Gauss’s law gives a uniform field $E = σ/ε_0 = Q/(ε_0A)$ between them. Then $ΔV = Ed$, so $C = ε_0A/d$.</p>
<h3>Energy</h3>
<p>Charging a capacitor takes work, which is stored in the electric field: $U = frac{1}{2}QΔV = frac{1}{2}C(ΔV)^2 = Q^2/2C$. Every form is equivalent; pick the one whose variables stay fixed in the problem.</p>
<h3>Dielectrics</h3>
<p>An insulator between the plates becomes <b>polarized</b>. Bound charges appear on its surfaces and partly cancel the field of the free charge, so for the same $Q$ the field and voltage drop by the factor $κ$, and $C$ rises to $κε_0A/d$. A slab filling only part of the area acts like two capacitors in parallel.</p>
<h3>Battery connected or isolated?</h3>
<p>Connected to a battery, $ΔV$ is fixed and $Q$ changes. Disconnected (isolated), $Q$ is fixed and $ΔV$ changes. Decide which one applies before working out anything else.</p>
<p>Capacitors in <b>parallel</b> share a voltage and their capacitances add. In <b>series</b> they carry the same charge and their reciprocals add.</p>`,
    eqs: [
      ['C = frac{Q}{ΔV}', 'Definition of capacitance. Units: farads (C/V).'],
      ['C = frac{κε_0A}{d}', 'Parallel plates with a dielectric of constant $κ$ ($κ = 1$ for vacuum).'],
      ['E = frac{ΔV}{d} = frac{Q}{κε_0A}', 'Uniform field between the plates.'],
      ['U_C = frac{1}{2}QΔV = frac{1}{2}C(ΔV)^2', 'Energy stored in the field.'],
      ['C_{p} = C_1 + C_2', 'Parallel.'],
      ['frac{1}{C_{s}} = frac{1}{C_1} + frac{1}{C_2}', 'Series.'],
    ],
    tryThis: [
      'Battery connected: double the plate separation. What happens to $C$, $Q$, $E$ and $U$? Check the bars.',
      'Disconnect the battery, set the reference, then double the separation. Now which quantities change?',
      'Disconnected: slide the dielectric all the way in. $ΔV$ and $U$ fall by $κ$. Where did the energy go?',
      'Connected: slide the dielectric in. Why does the charge go up?',
    ],
    quiz: [
      { q: 'An isolated, charged parallel-plate capacitor has its plates pulled apart to twice the separation. The stored energy:', a: ['halves', 'stays the same', 'doubles', 'quadruples'], c: 2, why: 'Isolated means $Q$ is fixed. $C$ halves, so $U = Q^2/2C$ doubles. The extra energy comes from the work done pulling the plates apart.' },
      { q: 'A capacitor stays connected to a battery while a dielectric with $κ = 3$ fills the gap. The charge on the plates:', a: ['triples', 'stays the same', 'drops to one third', 'increases by a factor of 9'], c: 0, why: '$ΔV$ is fixed by the battery and $C$ triples, so $Q = CΔV$ triples.' },
      { q: 'Two identical capacitors $C$ are connected in series. Their equivalent capacitance is:', a: ['$2C$', '$C$', '$C/2$', '$C/4$'], c: 2, why: '$1/C_{s} = 1/C + 1/C = 2/C$, so $C_{s} = C/2$. In series the effective plate separation doubles.' },
    ],
    tips: [
      'First decide whether $Q$ or $ΔV$ is held constant, then use the energy formula in terms of that quantity.',
      'Fully inserting a dielectric into an isolated capacitor lowers its energy. The field does positive work pulling the slab in.',
    ],
    sim(S) {
      const g = S.graph(150);
      const Ar = S.slider({ id: 'A', label: 'Plate area $A$', min: 50, max: 400, step: 10, value: 200, fmt: (x) => `${x} cm²`, on: () => sync() });
      const d = S.slider({ id: 'd', label: 'Separation $d$', min: 1, max: 10, step: 0.5, value: 3, fmt: (x) => Lab.fix(x, 1, 'mm'), on: () => sync() });
      const ka = S.slider({ id: 'k', label: 'Dielectric constant $κ$', min: 1, max: 8, step: 0.1, value: 4, fmt: (x) => x.toFixed(1), on: () => sync() });
      const f = S.slider({ id: 'f', label: 'Dielectric inserted', min: 0, max: 1, step: 0.01, value: 0, fmt: (x) => `${Math.round(x * 100)}%`, on: () => sync() });
      const bat = S.check({ id: 'bat', label: 'Battery connected', value: true, on: () => sync() });
      const V0 = S.slider({ id: 'V0', label: 'Battery voltage', min: 1, max: 20, step: 0.5, value: 12, fmt: (x) => Lab.fix(x, 1, 'V'), on: () => sync() });
      S.buttons([['Set current state as reference', () => setRef()]]);
      S.note('The gap is drawn much wider than to scale.');
      const rC = S.readout('Capacitance $C$'), rQ = S.readout('Charge $Q$'), rV = S.readout('Voltage $ΔV$'), rE = S.readout('Field $E$'), rU = S.readout('Energy $U$');
      let Q = 0, ref = null;
      const cap = () => (Lab.eps0 * Ar.v * 1e-4) / (d.v * 1e-3) * (1 - f.v + ka.v * f.v);
      const state = () => {
        const C = cap(), V = bat.v ? V0.v : Q / C;
        return { C, Q: bat.v ? C * V0.v : Q, V, E: V / (d.v * 1e-3), U: 0.5 * C * V * V };
      };
      const sync = () => { if (bat.v) Q = cap() * V0.v; };
      const setRef = () => { ref = state(); };
      sync();
      setRef();
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, W = o.W, H = o.H, s = state();
        const Lp = W * 0.62 * Math.sqrt(Ar.v / 400), gap = Math.max(18, d.v * H * 0.058), cx = W * 0.56, cy = H * 0.5;
        const xl = cx - Lp / 2, xr = cx + Lp / 2, yt = cy - gap / 2, yb = cy + gap / 2, th = 8;
        // dielectric
        const xd = xr - f.v * Lp;
        if (f.v > 0) {
          ctx.fillStyle = Lab.rgba(C.mag, 0.16); ctx.fillRect(xd, yt, xr - xd, gap);
          ctx.strokeStyle = Lab.rgba(C.mag, 0.6); ctx.lineWidth = 1.5; ctx.strokeRect(xd, yt, xr - xd, gap);
          D.text(ctx, `κ = ${ka.v.toFixed(1)}`, (xd + xr) / 2, cy, { align: 'center', col: C.mag, weight: 700, halo: C.stage });
        }
        // field lines (same density in both regions: same V and d)
        const Eref = ref ? ref.E : s.E, n = Lab.clamp(Math.round((s.E / (Eref || 1)) * 12 * (Lp / (W * 0.5))), 0, 48);
        for (let k = 0; k < n; k++) { const x = xl + ((k + 0.5) * Lp) / n; D.arrow(ctx, x, yt + 4, x, yb - 4, Lab.rgba(C.field, 0.55), 1.3, 6); }
        // plates
        ctx.fillStyle = C.mut; ctx.fillRect(xl, yt - th, Lp, th); ctx.fillRect(xl, yb, Lp, th);
        // free charges: density higher over the dielectric part
        const qs = (ref ? ref.Q : s.Q) / 22 || 1;
        const sigA = 1, sigD = ka.v;
        const wA = (1 - f.v) * sigA, wD = f.v * sigD, tot = wA + wD || 1;
        const nA = Math.round(((s.Q * wA) / tot) / qs), nD = Math.round(((s.Q * wD) / tot) / qs);
        const place = (n, x0, x1, y, plus) => { for (let k = 0; k < Math.min(n, 120); k++) D.sign(ctx, x0 + ((k + 0.5) * (x1 - x0)) / n, y, plus, 3.5); };
        place(nA, xl, xd, yt - th - 9, true); place(nD, xd, xr, yt - th - 9, true);
        place(nA, xl, xd, yb + th + 9, false); place(nD, xd, xr, yb + th + 9, false);
        if (f.v > 0) { const nb = Math.round((nD * (1 - 1 / ka.v))); place(nb, xd, xr, yt + 8, false); place(nb, xd, xr, yb - 8, true); }
        // battery and wires
        const bx = Math.max(36, xl - 90), by = cy;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(xl, yt - th / 2); ctx.lineTo(bx, yt - th / 2); ctx.lineTo(bx, by - 18);
        ctx.moveTo(xl, yb + th / 2); ctx.lineTo(bx, yb + th / 2); ctx.lineTo(bx, by + 18); ctx.stroke();
        if (bat.v) D.elem(ctx, 'V', bx, by + 18, bx, by - 18, C.ink);
        else { D.text(ctx, 'disconnected', bx, by, { align: 'center', col: C.mut, size: 12, halo: C.stage }); D.circle(ctx, bx, by - 18, 3.5, C.ink); D.circle(ctx, bx, by + 18, 3.5, C.ink); }
        D.text(ctx, `${Lab.fmt(s.V, 'V')}`, bx + 14, by, { col: C.ink, weight: 600, size: 12, halo: C.stage });
        // comparison bars
        const gc = S.begin(g), items = [['C', s.C, ref.C], ['Q', s.Q, ref.Q], ['ΔV', s.V, ref.V], ['E', s.E, ref.E], ['U', s.U, ref.U]];
        const mx = Math.max(2, ...items.map(([, a, b]) => (b ? a / b : 1))) * 1.08, slot = (g.W - 30) / items.length, base = g.H - 26, hmax = g.H - 52;
        const yref = base - hmax / mx;
        D.text(gc, 'Compared with the reference state', 12, 14, { weight: 600 });
        items.forEach(([n, a, b], k) => {
          const r = b ? a / b : 1, cx2 = 20 + slot * (k + 0.5), bw = Math.min(46, slot * 0.5), h = (r / mx) * hmax;
          gc.fillStyle = Math.abs(r - 1) < 0.005 ? C.mut : C.cut; gc.fillRect(cx2 - bw / 2, base - h, bw, h);
          D.text(gc, `×${r.toFixed(2)}`, cx2, base - h - 9, { align: 'center', size: 12, weight: 600 });
          D.text(gc, n, cx2, base + 13, { align: 'center', size: 13, col: C.mut });
        });
        D.line(gc, 12, yref, g.W - 8, yref, C.mut, 1, [4, 4]);
        D.line(gc, 12, base, g.W - 8, base, C.mut, 1);
        rC(Lab.fmt(s.C, 'F')); rQ(Lab.fmt(s.Q, 'C')); rV(Lab.fmt(s.V, 'V')); rE(Lab.fmt(s.E, 'V/m')); rU(Lab.fmt(s.U, 'J'));
      };
    },
  });
})();
