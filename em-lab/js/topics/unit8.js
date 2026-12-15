/* Unit 8 — Electric charges, fields, and Gauss's law. See ../../README.md for the topic format. */
'use strict';
(function () {
  const { D, P } = Lab;

  /* Home-page hero: draggable charges with potential glow and field lines. */
  Lab.hero = (S) => {
    const v = S.view(2.4, 1.8);
    const cs = [{ x: -0.6, y: 0.3, q: 2 }, { x: 0.6, y: -0.15, q: -2 }, { x: 0.0, y: -0.6, q: 1 }];
    P.drag(S, v, () => cs);
    S.draw = () => {
      const o = S.main, ctx = S.begin(o), C = Lab.C;
      v.fit();
      D.heat(ctx, P.sample((px, py) => P.Vw(cs, v.wx(px), v.wy(py)), o.W, o.H, 6), 70, 0.4);
      const pc = cs.map((c) => ({ x: v.x(c.x), y: v.y(c.y), q: c.q, r: P.qr(c.q) }));
      D.fieldLines(ctx, P.lines(pc, { per: 6, b: [-150, -150, o.W + 150, o.H + 150] }), C.field, 1.3);
      cs.forEach((c) => D.charge(ctx, v.x(c.x), v.y(c.y), c.q, P.qr(c.q)));
    };
  };

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'coulomb',
    unit: 8,
    title: 'Coulomb’s law',
    short: 'The force between point charges, the inverse-square law and superposition.',
    lede: 'Drag the charges and change their sizes. Each arrow is the force on that charge, drawn to scale.',
    lesson: `
<p>Charge comes in two kinds: like charges repel and unlike charges attract. Charge is <b>conserved</b> (it moves between objects but the total never changes) and <b>quantized</b> in whole-number multiples of the elementary charge $e = 1.60 × 10^{-19}$ C.</p>
<p><b>Coulomb’s law</b> gives the force between two point charges. The force is proportional to each charge, inversely proportional to the square of the distance between them, and it acts along the line joining them. Double the distance and the force drops to one quarter.</p>
<p>The two forces form a Newton’s-third-law pair. They are equal in size and opposite in direction, even when one charge is much bigger than the other.</p>
<h3>Superposition</h3>
<p>With three or more charges, each pair interacts as if the others weren’t there. The net force on a charge is the <b>vector</b> sum of the force from every other charge. Split each force into $x$ and $y$ components, add the components, then rebuild the magnitude and direction.</p>`,
    eqs: [
      ['F = frac{1}{4πε_0} frac{|q_1 q_2|}{r^2}', 'Size of the force between two point charges. $k = 1/4πε_0 = 8.99 × 10^9$ N·m²/C².'],
      ['vec{F}_{net} = vec{F}_1 + vec{F}_2 + …', 'Superposition: forces from separate charges add as vectors.'],
      ['vec{F}_{12} = -vec{F}_{21}', 'Each pair of forces is equal and opposite.'],
      ['q = Ne', 'Charge comes in multiples of $e = 1.60 × 10^{-19}$ C.'],
    ],
    tryThis: [
      'Make both charges positive and drag them together. The arrows grow but stay equal and opposite.',
      'Read the force, then double the separation. Check that the force drops to one quarter (the graph marks $2r$).',
      'Set $q_1 = +5$ µC and $q_2 = +1$ µC. Are the two forces still the same size?',
      'Turn on $q_3$ and give $q_1$ and $q_2$ the same sign. Find the spot on the line between them where the net force on $q_3$ is zero.',
    ],
    quiz: [
      { q: 'Two point charges a distance $r$ apart exert a force $F$ on each other. Both charges are doubled and the distance is doubled. What is the new force?', a: ['$F/4$', '$F/2$', '$F$', '$4F$'], c: 2, why: 'Doubling both charges multiplies the force by 4. Doubling the distance divides it by $2^2 = 4$. The net effect is no change.' },
      { q: 'A +4 µC charge and a +1 µC charge are 3 m apart. Where between them is the net force on a third charge zero?', a: ['1 m from the +4 µC charge', '1.5 m from the +4 µC charge', '2 m from the +4 µC charge', 'Nowhere between them'], c: 2, why: 'Set $4/x^2 = 1/(3 - x)^2$, so $2/x = 1/(3 - x)$ and $x = 2$ m. The balance point sits closer to the smaller charge.' },
      { q: 'A small charge $+q$ sits near a large charge $+10q$. How does the force on the large charge compare with the force on the small one?', a: ['10 times larger', 'The same size, opposite direction', '10 times smaller', 'The same size, same direction'], c: 1, why: 'Coulomb forces obey Newton’s third law: equal size, opposite direction, whatever the charges.' },
    ],
    tips: [
      'Use $|q_1 q_2|$ for the magnitude and decide the direction from like or unlike charges. Mixing charge signs into vector components causes most sign errors.',
      'With three or more charges, draw every force on the target charge separately before adding. Symmetry often cancels one component.',
    ],
    sim(S) {
      const v = S.view(4, 2.3), g = S.graph(170);
      const cs = [{ x: -0.8, y: 0, q: 2, n: 'q₁' }, { x: 0.8, y: 0, q: -3, n: 'q₂' }, { x: 0.1, y: 0.75, q: 1, n: 'q₃', off: true }];
      const fq = (x) => Lab.fq(x, 'µC');
      S.slider({ id: 'q1', label: 'Charge $q_1$', min: -5, max: 5, step: 0.5, value: 2, fmt: fq, on: (x) => (cs[0].q = x) });
      S.slider({ id: 'q2', label: 'Charge $q_2$', min: -5, max: 5, step: 0.5, value: -3, fmt: fq, on: (x) => (cs[1].q = x) });
      S.check({ id: 'three', label: 'Add a third charge $q_3$', value: false, on: (b) => { cs[2].off = !b; s3.show(b); } });
      const s3 = S.slider({ id: 'q3', label: 'Charge $q_3$', min: -5, max: 5, step: 0.5, value: 1, fmt: fq, on: (x) => (cs[2].q = x) });
      s3.show(false);
      const tc = S.check({ id: 'comp', label: 'Show $x$ and $y$ components', value: false });
      S.note('Drag any charge. Thin coloured arrows are the force from each other charge; the dark arrow is the net force. Very long arrows are capped.');
      const rr = S.readout('Separation $r_{12}$'), rF = S.readout('Force between $q_1$ and $q_2$'), rK = S.readout('Interaction'), rN = S.readout('Net force on $q_3$');
      const act = () => cs.filter((c) => !c.off);
      const force = (a, b) => {
        const dx = a.x - b.x, dy = a.y - b.y, r = Math.max(Math.hypot(dx, dy), 0.05), f = (Lab.k * a.q * b.q * 1e-12) / (r * r * r);
        return [f * dx, f * dy];
      };
      P.drag(S, v, act);
      const SC = 2500; // px per newton
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.25, C.grid, v.ox, v.oy);
        const A = act(), [a, b] = cs;
        const r12 = Math.hypot(a.x - b.x, a.y - b.y);
        D.line(ctx, v.x(a.x), v.y(a.y), v.x(b.x), v.y(b.y), C.mut, 1.2, [4, 5]);
        D.text(ctx, `r = ${r12.toFixed(2)} m`, (v.x(a.x) + v.x(b.x)) / 2, (v.y(a.y) + v.y(b.y)) / 2 + 18, { col: C.mut, align: 'center', halo: C.stage });
        A.forEach((c) => {
          D.charge(ctx, v.x(c.x), v.y(c.y), c.q, P.qr(c.q));
          D.text(ctx, `${c.n} = ${fq(c.q)}`, v.x(c.x), v.y(c.y) + P.qr(c.q) + 14, { align: 'center', col: C.mut, halo: C.stage, size: 12 });
        });
        let net3 = null;
        for (const c of A) {
          let nx = 0, ny = 0;
          const parts = [];
          for (const d of A) if (d !== c) { const f = force(c, d); parts.push([f, d]); nx += f[0]; ny += f[1]; }
          const x0 = v.x(c.x), y0 = v.y(c.y), R = P.qr(c.q) + 2;
          const seg = (fx, fy) => {
            const m = Math.hypot(fx, fy);
            if (!m) return null;
            const ux = fx / m, uy = -fy / m, L = Math.min(m * SC, 190);
            return [x0 + ux * R, y0 + uy * R, x0 + ux * (R + L), y0 + uy * (R + L), ux, uy];
          };
          if (A.length > 2) for (const [f, d] of parts) { const s = seg(...f); if (s) D.arrow(ctx, s[0], s[1], s[2], s[3], Lab.rgba(d.q > 0 ? C.pos : C.neg, 0.75), 2, 8); }
          const s = seg(nx, ny);
          if (!s) continue;
          if (tc.v) {
            D.arrow(ctx, s[0], s[1], s[2], s[1], C.mut, 1.6, 7);
            D.arrow(ctx, s[0], s[1], s[0], s[3], C.mut, 1.6, 7);
          }
          D.arrow(ctx, s[0], s[1], s[2], s[3], C.ink, 3, 11);
          // label beside the arrow's midpoint, on its upper (or right) side
          let [px, py] = [-s[5], s[4]];
          if (py > 0 || (py === 0 && px < 0)) { px = -px; py = -py; }
          D.text(ctx, Lab.fmt(Math.hypot(nx, ny), 'N'), (s[0] + s[2]) / 2 + px * 16, (s[1] + s[3]) / 2 + py * 16, { align: 'center', halo: C.stage, size: 12, weight: 600 });
          if (c === cs[2]) net3 = [nx, ny];
        }
        // F vs r graph for the q1–q2 pair
        const gc = S.begin(g), K = Lab.k * Math.abs(a.q * b.q) * 1e-12, Fr = (r) => K / (r * r);
        const xmax = 3.6, rr12 = Math.max(r12, 0.05), ymax = Math.max(Fr(0.6), Fr(rr12) * 1.15) || 1;
        const pts = [];
        for (let r = 0.15; r <= xmax; r += 0.02) pts.push([r, Fr(r)]);
        const marks = [{ x: r12, label: 'r' }], dots = [{ x: r12, y: Fr(rr12), col: C.ink }];
        if (2 * r12 <= xmax) { marks.push({ x: 2 * r12, label: '2r' }); dots.push({ x: 2 * r12, y: Fr(2 * rr12), col: C.cut }); }
        const ax = D.plot(gc, { x: 44, y: 28, w: g.W - 62, h: g.H - 52 }, { xmin: 0, xmax, ymin: 0, ymax, series: K ? [{ pts, col: C.cut }] : [], marks, dots: K ? dots : [], yl: 'Force between q₁ and q₂', xl: 'separation r (m)' });
        if (K && 2 * r12 <= xmax) D.text(gc, 'F/4', ax.X(2 * r12) + 10, ax.Y(Fr(2 * rr12)) - 12, { col: C.cut, size: 12, weight: 600, halo: C.stage });
        if (!K) D.text(gc, 'One charge is zero, so there is no force.', g.W / 2, g.H / 2, { align: 'center', col: C.mut });
        rr(`${r12.toFixed(2)} m`);
        rF(Lab.fmt(Fr(rr12), 'N'));
        rK(a.q * b.q > 0 ? 'Repulsive' : a.q * b.q < 0 ? 'Attractive' : 'None');
        rN(net3 ? `${Lab.fmt(Math.hypot(...net3), 'N')} at ${Math.round((Math.atan2(net3[1], net3[0]) * 180) / Math.PI)}°` : '—');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  const PRESETS = {
    single: [[0, 0, 2]],
    dipole: [[-0.45, 0, 2], [0.45, 0, -2]],
    like: [[-0.45, 0, 2], [0.45, 0, 2]],
    unequal: [[-0.4, 0, 3], [0.4, 0, -1]],
    four: [[-0.4, 0.35, 2], [0.4, 0.35, -2], [0.4, -0.35, 2], [-0.4, -0.35, -2]],
  };
  const PRESET_OPTS = [['single', 'Single'], ['dipole', 'Dipole'], ['like', 'Like pair'], ['unequal', '+3 and −1'], ['four', 'Four']];
  Lab.chargePresets = { PRESETS, PRESET_OPTS };

  Lab.topic({
    id: 'fields',
    unit: 8,
    title: 'Electric fields and field lines',
    short: 'Field as force per charge, field lines, and adding the fields of several charges.',
    lede: 'Arrange charges and explore the field they create. The probe shows the field at one point; the lines show its shape everywhere.',
    lesson: `
<p>A charge changes the space around it. The <b>electric field</b> $vec{E}$ at a point is the force a small positive test charge $q_0$ would feel there, divided by $q_0$. The field belongs to the source charges, not to the test charge: double $q_0$ and the force doubles but $vec{E}$ stays the same.</p>
<p>A point charge’s field points straight away from a positive charge and straight toward a negative one, with size $kq/r^2$. Fields from several charges add as vectors, just like forces.</p>
<h3>Reading field lines</h3>
<p>Field lines are tangent to $vec{E}$ at every point. They start on positive charges and end on negative charges (or run off to infinity). The number of lines is proportional to the charge, and where lines crowd together the field is strong. Two field lines never cross, because the field has only one direction at each point.</p>
<p>Once you know $vec{E}$, the force on any charge placed there is $vec{F} = qvec{E}$. A negative charge feels a force opposite to the field.</p>`,
    eqs: [
      ['vec{E} = frac{vec{F}}{q_0}', 'Definition: force per unit positive test charge. Units N/C (same as V/m).'],
      ['E = frac{k|q|}{r^2}', 'Field of a point charge; points away from + and toward −.'],
      ['vec{E}_{net} = Σ vec{E}_i', 'Fields of separate charges add as vectors.'],
      ['vec{F} = qvec{E}', 'Force on a charge $q$ placed in a field.'],
    ],
    tryThis: [
      'Choose <b>Dipole</b>. Drag the probe along the vertical line halfway between the charges. Which way does the field point there?',
      'Choose <b>Like pair</b> and find the point where the field is zero.',
      'Choose <b>+3 and −1</b>. Count the lines leaving the +3 charge and ending on the −1 charge. Why do some lines escape to the edge?',
      'Turn on <b>Field vectors</b> and check that the arrows run along the field lines.',
    ],
    quiz: [
      { q: 'The field at point P is 200 N/C pointing east. Which way is the force on an electron placed at P?', a: ['East', 'West', 'North', 'There is no force'], c: 1, why: '$vec{F} = qvec{E}$ with $q$ negative, so the force points opposite to the field: west. Its size is $(1.6 × 10^{-19})(200) = 3.2 × 10^{-17}$ N.' },
      { q: 'Charges $+3q$ and $-q$ sit near each other. What is the ratio of field lines leaving $+3q$ to field lines ending on $-q$?', a: ['1 : 1', '3 : 1', '1 : 3', '9 : 1'], c: 1, why: 'The number of lines is proportional to the size of the charge. The extra lines from $+3q$ go off to infinity.' },
      { q: 'Equal charges $+Q$ sit at $(-a, 0)$ and $(+a, 0)$. Which way does the field point at $(0, a)$?', a: ['$+x$', '$+y$', '$-y$', 'The field is zero there'], c: 1, why: 'Each field points away from its charge. The $x$ components cancel by symmetry and the $y$ components add, so $vec{E}$ points in $+y$.' },
    ],
    tips: [
      'Field direction is always defined using a positive test charge. Find the force on a negative charge by flipping the field direction.',
      'When asked to rank field strengths from a field-line diagram, compare line density, not line length.',
    ],
    sim(S) {
      const v = S.view(2.4, 1.5);
      let cs = [], sel = null;
      const probe = { x: 0, y: 0.45, r: 10 };
      const load = (k) => { cs = PRESETS[k].map(([x, y, q]) => ({ x, y, q })); sel = cs[0]; qs.set(sel.q); };
      S.seg({ id: 'preset', label: 'Arrangement', opts: PRESET_OPTS, value: 'dipole', on: load });
      const qs = S.slider({ id: 'q', label: 'Selected charge', min: -5, max: 5, step: 0.5, value: 2, fmt: (x) => Lab.fq(x, 'nC'), on: (x) => { if (sel) sel.q = x; } });
      const add = (q) => { sel = { x: (Math.random() - 0.5) * 1.2, y: (Math.random() - 0.5) * 0.8, q }; cs.push(sel); qs.set(q); };
      S.buttons([['Add +1 nC', () => add(1)], ['Add −1 nC', () => add(-1)], ['Remove', () => { if (sel && cs.length > 1) { cs.splice(cs.indexOf(sel), 1); sel = cs[0]; qs.set(sel.q); } }]]);
      const tl = S.check({ id: 'lines', label: 'Field lines', value: true });
      const tv = S.check({ id: 'vecs', label: 'Field vectors', value: false });
      S.note('Drag charges and the probe. Click a charge to select it, then use the slider to change it.');
      const rE = S.readout('Field at probe $E$'), rA = S.readout('Direction'), rF = S.readout('Force on +1 nC'), rQ = S.readout('Net charge');
      P.drag(S, v, () => cs, { extra: () => [probe], onSelect: (c) => { if (c !== probe) { sel = c; qs.set(c.q); } } });
      load('dipole');
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        const live = cs.filter((c) => c.q);
        if (tv.v) {
          const sp = 34;
          for (let py = sp / 2; py < o.H; py += sp) {
            for (let px = sp / 2; px < o.W; px += sp) {
              const [ex, ey] = P.Ew(live, v.wx(px), v.wy(py)), m = Math.hypot(ex, ey);
              if (!m) continue;
              const ux = ex / m, uy = -ey / m, L = 13;
              D.arrow(ctx, px - (ux * L) / 2, py - (uy * L) / 2, px + (ux * L) / 2, py + (uy * L) / 2, Lab.rgba(C.ink, Math.min(0.9, 0.12 + Math.sqrt(m / 600))), 1.5, 5);
            }
          }
        }
        const pc = live.map((c) => ({ x: v.x(c.x), y: v.y(c.y), q: c.q, r: P.qr(c.q) }));
        if (tl.v && pc.length) D.fieldLines(ctx, P.lines(pc, { per: 4, b: [-200, -200, o.W + 200, o.H + 200] }), C.field);
        cs.forEach((c) => {
          D.charge(ctx, v.x(c.x), v.y(c.y), c.q, P.qr(c.q), c === sel);
          D.text(ctx, Lab.fq(c.q, 'nC'), v.x(c.x), v.y(c.y) + P.qr(c.q) + 14, { align: 'center', col: C.mut, halo: C.stage, size: 12 });
        });
        const [ex, ey] = P.Ew(live, probe.x, probe.y), E = Math.hypot(ex, ey), px = v.x(probe.x), py = v.y(probe.y);
        if (E) { const L = Lab.clamp((E / 100) * 55, 10, 130); D.arrow(ctx, px, py, px + (ex / E) * L, py - (ey / E) * L, C.cut, 3.5, 12); }
        D.circle(ctx, px, py, 8, C.stage, C.cut, 3);
        D.text(ctx, 'probe', px, py - 18, { align: 'center', col: C.cut, size: 12, weight: 600, halo: C.stage });
        rE(Lab.fmt(E, 'N/C'));
        rA(E ? `${Math.round((Math.atan2(ey, ex) * 180) / Math.PI)}° from +x` : '—');
        rF(Lab.fmt(E * 1e-9, 'N'));
        rQ(Lab.fq(cs.reduce((s, c) => s + c.q, 0), 'nC'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'continuous',
    unit: 8,
    title: 'Fields of charge distributions',
    short: 'Rods and rings: slice into pieces $dq$, use symmetry, then integrate.',
    lede: 'Cut a charged ring or rod into pieces. Each piece adds its own small field $dvec{E}$ at P; the chain of small arrows adds up to the total field.',
    lesson: `
<p>Real objects carry charge spread over a length, area or volume. To find their field, slice the object into tiny pieces $dq$. Each piece acts like a point charge, so it contributes $dE = k~dq/r^2$, pointing away from that piece. Adding all of these vectors is an integral.</p>
<p>Describe the spread with a <b>charge density</b>: $λ = Q/L$ along a line, $σ = Q/A$ over a surface, $ρ = Q/V$ through a volume. Then write $dq$ in terms of a coordinate, for example $dq = λ~dx$ for a rod or $dq = λR~dθ$ for an arc.</p>
<h3>Let symmetry do the work</h3>
<p>Before integrating, look for components that cancel. On the axis of a ring, every piece has a partner on the opposite side whose sideways component cancels its own. Only the component along the axis survives, so you only integrate that component. The simulation shows this: with one piece the field points sideways, and with two or more the sideways parts cancel.</p>
<p>Check your answer in a limit. Far away, any finite distribution looks like a point charge, so $E → kQ/r^2$. At the centre of a ring, symmetry makes $E = 0$.</p>`,
    eqs: [
      ['dE = frac{k~dq}{r^2}', 'Field of one small piece of charge.'],
      ['vec{E} = ∫ frac{k~dq}{r^2} hat{r}', 'Add every piece as a vector (integrate each component separately).'],
      ['dq = λ~dx = σ~dA = ρ~dV', 'Charge densities: per length, per area, per volume.'],
      ['E_{ring} = frac{kQx}{(x^2 + R^2)^{3/2}}', 'On the axis of a ring, distance $x$ from its centre.'],
      ['E_{rod} = frac{kQ}{a(a + L)}', 'On the axis of a rod of length $L$, distance $a$ beyond its end.'],
    ],
    tryThis: [
      'Ring with $N = 1$: the single piece pulls P sideways. Increase $N$ to 2, then 4, and watch the sideways parts cancel while $E_x$ stays the same.',
      'Move P to the centre of the ring. Then find where the field is strongest (the graph marks $x = R/sqrt{2}$).',
      'Rod (bisector) with $N = 3$: compare the sum with the exact value. How many pieces do you need for 1% accuracy?',
      'Move P far from the rod. Compare $E$ with $kQ/r^2$ for a point charge.',
    ],
    quiz: [
      { q: 'What is the electric field at the centre of a uniformly charged ring?', a: ['$kQ/R^2$', '$kQ/2R^2$', 'Zero', 'Infinite'], c: 2, why: 'Every piece is matched by one directly opposite, and their fields cancel. (The potential there is $kQ/R$, which is not zero.)' },
      { q: 'A rod of length $L$ has charge $Q$. Far along its axis ($a ≫ L$) the field approaches:', a: ['$kQ/a^2$', '$kQ/(aL)$', 'zero, faster than $1/a^2$', '$kQ/L^2$'], c: 0, why: '$kQ/[a(a + L)] → kQ/a^2$ when $a ≫ L$: from far away the rod looks like a point charge.' },
      { q: 'A semicircular arc carries uniform charge. At its centre, which components of the field cancel?', a: ['The components along the axis of symmetry', 'The components perpendicular to the axis of symmetry', 'All of them, so $E = 0$', 'None of them'], c: 1, why: 'Pieces mirrored across the symmetry axis have equal and opposite perpendicular components. Only the components along the symmetry axis add.' },
    ],
    tips: [
      'Write $dq$ using the integration variable (such as $dq = λ~dx$) and state your limits before integrating.',
      'State which components cancel and why. Free-response graders award points for the symmetry argument.',
    ],
    sim(S) {
      const v = S.view(2.3, 1.35), g = S.graph(170), OX = -0.55;
      const mode = S.seg({ id: 'mode', label: 'Distribution', opts: [['ring', 'Ring, on axis'], ['rodp', 'Rod, bisector'], ['roda', 'Rod, on axis']], value: 'ring', on: (m) => size.label(m === 'ring' ? 'Ring radius $R$' : 'Rod length $L$') });
      const Q = S.slider({ id: 'Q', label: 'Total charge $Q$', min: 1, max: 20, step: 1, value: 10, fmt: (x) => `${x} nC` });
      const size = S.slider({ id: 'size', label: 'Ring radius $R$', min: 0.1, max: 0.55, step: 0.01, value: 0.35, fmt: (x) => Lab.fix(x, 2, 'm') });
      const N = S.slider({ id: 'n', label: 'Number of pieces $N$', min: 1, max: 40, step: 1, value: 4 });
      const X = S.slider({ id: 'x', label: 'Distance to P', min: 0, max: 1.4, step: 0.01, value: 0.45, fmt: (x) => Lab.fix(x, 2, 'm') });
      S.note('The thin arrows at P are the fields of the pieces, drawn tip to tail. The thick arrow is their sum.');
      const rS = S.readout('Sum of $N$ pieces, $E_x$'), rP = S.readout('Sideways part'), rX = S.readout('Exact (integral)'), rD = S.readout('Error of the sum');
      const exact = (m, q, sz, d) => {
        const kq = Lab.k * q * 1e-9;
        if (m === 'ring') return (kq * d) / (d * d + sz * sz) ** 1.5;
        if (m === 'rodp') return kq / (d * Math.sqrt(d * d + (sz * sz) / 4));
        return kq / (d * (d + sz));
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, m = mode.v, n = N.v, sz = size.v, q = Q.v;
        const d = m === 'ring' ? X.v : Math.max(0.03, X.v);
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        const Px = OX + d;
        // pieces: 3D position, screen position
        const pcs = [];
        for (let k = 0; k < n; k++) {
          if (m === 'ring') { const th = (2 * Math.PI * k) / n; pcs.push([0, sz * Math.cos(th), sz * Math.sin(th)]); }
          else if (m === 'rodp') pcs.push([0, -sz / 2 + ((k + 0.5) * sz) / n, 0]);
          else pcs.push([-sz + ((k + 0.5) * sz) / n, 0, 0]);
        }
        const proj = (x, y, z) => [v.x(OX + x + 0.32 * z), v.y(y)];
        // body
        if (m === 'ring') {
          ctx.strokeStyle = Lab.rgba(C.pos, 0.45); ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(v.x(OX), v.y(0), 0.32 * sz * v.s, sz * v.s, 0, 0, Math.PI * 2); ctx.stroke();
          D.line(ctx, v.x(OX - 0.4), v.y(0), o.W, v.y(0), C.mut, 1, [4, 5]);
        } else if (m === 'rodp') {
          D.line(ctx, v.x(OX), v.y(-sz / 2), v.x(OX), v.y(sz / 2), Lab.rgba(C.pos, 0.45), 8);
          D.line(ctx, v.x(OX), v.y(0), o.W, v.y(0), C.mut, 1, [4, 5]);
        } else {
          D.line(ctx, v.x(OX - sz), v.y(0), v.x(OX), v.y(0), Lab.rgba(C.pos, 0.45), 8);
          D.line(ctx, v.x(OX), v.y(0), o.W, v.y(0), C.mut, 1, [4, 5]);
        }
        // field of each piece at P (3D)
        const dq = (q * 1e-9) / n, dEs = [];
        let sx = 0, sy = 0, sz3 = 0;
        for (const [x, y, z] of pcs) {
          const rx = Px - (OX + x), ry = -y, rz = -z, r = Math.max(Math.hypot(rx, ry, rz), 1e-3), f = (Lab.k * dq) / r ** 3;
          dEs.push([f * rx, f * ry, f * rz]);
          sx += f * rx; sy += f * ry; sz3 += f * rz;
        }
        const Ex = exact(m, q, sz, d);
        // scale arrows so the larger of exact field and a typical value spans ~150 px
        let Emax = 0;
        for (let t = 0.03; t < 1.4; t += 0.02) Emax = Math.max(Emax, exact(m, q, sz, t));
        const sc = 150 / Math.max(Math.abs(Ex), Math.hypot(sx, sy, sz3), Emax * 0.25);
        if (n <= 14) for (const [x, y, z] of pcs) { const [a, b] = proj(x, y, z); D.line(ctx, a, b, v.x(Px), v.y(0), Lab.rgba(C.mut, 0.45), 1); }
        for (const [x, y, z] of pcs) { const [a, b] = proj(x, y, z); D.circle(ctx, a, b, 5, C.pos); }
        let cx = v.x(Px), cy = v.y(0);
        dEs.forEach(([ex, ey, ez], k) => {
          const nx = cx + (ex + 0.32 * ez) * sc, ny = cy - ey * sc;
          if (Math.hypot(nx - cx, ny - cy) > 2) D.arrow(ctx, cx, cy, nx, ny, Lab.rgba(k % 2 ? C.neg : C.cut, 0.85), 1.6, 6);
          cx = nx; cy = ny;
        });
        D.arrow(ctx, v.x(Px), v.y(0), v.x(Px) + (sx + 0.32 * sz3) * sc, v.y(0) - sy * sc, C.ink, 3.5, 12);
        D.circle(ctx, v.x(Px), v.y(0), 6, C.stage, C.ink, 2.5);
        D.text(ctx, 'P', v.x(Px), v.y(0) + 18, { align: 'center', weight: 700, halo: C.stage });
        // graph of the exact field
        const gc = S.begin(g), pts = [], t0 = m === 'ring' ? 0 : 0.03;
        let ym = 0;
        for (let t = t0; t <= 1.4; t += 0.01) { const e = exact(m, q, sz, t); pts.push([t, e]); ym = Math.max(ym, e); }
        const marks = [{ x: d, label: 'P' }];
        if (m === 'ring') marks.push({ x: sz / Math.SQRT2, label: 'R/√2', col: C.cut });
        D.plot(gc, { x: 44, y: 28, w: g.W - 62, h: g.H - 52 }, { xmin: 0, xmax: 1.4, ymin: 0, ymax: (m === 'ring' ? ym * 1.1 : Math.min(ym * 1.1, exact(m, q, sz, 0.08) * 1.1)) || 1, series: [{ pts, col: C.cut }], marks, dots: [{ x: d, y: Ex, col: C.ink }], yl: 'Exact E (N/C)', xl: 'distance from the ' + (m === 'roda' ? 'end of the rod' : m === 'ring' ? 'ring centre' : 'rod') + ' (m)' });
        const perp = Math.hypot(sy, sz3);
        rS(Lab.fmt(sx, 'N/C'));
        rP(perp < 1e-6 * Math.max(Math.abs(sx), 1e-12) ? '0 (cancels)' : Lab.fmt(perp, 'N/C'));
        rX(Lab.fmt(Ex, 'N/C'));
        rD(Ex > 1e-9 ? `${((Math.abs(sx - Ex) / Ex) * 100).toFixed(2)}%` : '—');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'gauss',
    unit: 8,
    title: 'Electric flux and Gauss’s law',
    short: 'Flux through closed surfaces, and fields of spheres, lines and planes.',
    lede: 'Wrap a closed Gaussian surface (dashed) around a charge distribution. The total flux out always equals $Q_{enc}/ε_0$, wherever the charge sits inside.',
    lesson: `
<p><b>Electric flux</b> measures how much field passes through a surface: $Φ_E = ∫vec{E}·dvec{A}$. For a uniform field through a flat area it is $EA cos θ$. A useful picture is the number of field lines crossing the surface, counting outward lines as positive and inward lines as negative.</p>
<p><b>Gauss’s law</b> says the net flux out of <i>any</i> closed surface equals the charge enclosed divided by $ε_0$. Charges outside the surface add nothing: each of their lines enters and leaves again.</p>
<h3>Using it to find $E$</h3>
<p>Gauss’s law is always true, but it only gives you $E$ when symmetry lets $E$ come out of the integral. Choose a surface where $E$ has the same size everywhere on it and is either perpendicular to the surface (contributing $EA$) or parallel to it (contributing nothing):</p>
<ul><li><b>Spherical symmetry</b> (point charge, sphere, shell): a concentric sphere, $E(4πr^2) = Q_{enc}/ε_0$.</li>
<li><b>Cylindrical symmetry</b> (long line or cylinder): a coaxial cylinder, $E(2πrℓ) = λℓ/ε_0$.</li>
<li><b>Planar symmetry</b> (large sheet): a pillbox through the sheet, $E(2A) = σA/ε_0$.</li></ul>
<p>For a uniformly charged insulating sphere, only the fraction $(r/R)^3$ of the charge is enclosed inside, so the field grows linearly with $r$ inside and falls as $1/r^2$ outside.</p>`,
    eqs: [
      ['Φ_E = ∮ vec{E}·dvec{A} = frac{Q_{enc}}{ε_0}', 'Gauss’s law, true for every closed surface.'],
      ['E = frac{kQ}{r^2}', 'Outside any spherically symmetric charge $Q$.'],
      ['E = frac{kQr}{R^3}', 'Inside a uniformly charged insulating sphere ($r < R$).'],
      ['E = frac{λ}{2πε_0 r}', 'Long line of charge, or outside a charged cylinder.'],
      ['E = frac{σ}{2ε_0}', 'Large flat sheet of charge, on either side.'],
    ],
    tryThis: [
      '<b>Point</b>: drag the charge around inside the surface. The arrows change but the total flux stays at $Q/ε_0$.',
      'Drag the charge outside the surface. There is field on the surface, but the net flux is zero.',
      '<b>Solid sphere</b>: sweep $r$ from 0 past $R$. $E$ rises linearly, peaks at the surface, then falls as $1/r^2$.',
      '<b>Shell</b>: check that $E = 0$ everywhere inside.',
      '<b>Plane</b>: change the pillbox size. Why doesn’t $E$ change?',
    ],
    quiz: [
      { q: 'A charge $+Q$ sits at the centre of a cube. What is the flux through one face?', a: ['$Q/ε_0$', '$Q/(6ε_0)$', '$Q/(4πε_0)$', 'Zero'], c: 1, why: 'The total flux is $Q/ε_0$, and by symmetry each of the six identical faces gets an equal share.' },
      { q: 'A uniformly charged insulating sphere has radius $R$. How does the field at $r = R/2$ compare with the field at its surface?', a: ['Four times larger', 'Twice as large', 'Half as large', 'Zero'], c: 2, why: 'Inside, $E = kQr/R^3$, which is proportional to $r$. Halving $r$ halves $E$.' },
      { q: 'A closed surface encloses no net charge. Which statement must be true?', a: ['The net flux through it is zero', '$E$ is zero everywhere on the surface', 'No field lines cross the surface', 'There are no charges nearby'], c: 0, why: 'Gauss’s law fixes only the net flux. Lines can enter and leave, so $E$ need not be zero on the surface.' },
    ],
    tips: [
      'Name your Gaussian surface and explain why $vec{E}·dvec{A}$ simplifies (constant magnitude, parallel or perpendicular).',
      'For non-uniform densities such as $ρ = br$, find $Q_{enc}$ by integrating $ρ~4πr^2~dr$ before applying Gauss’s law.',
    ],
    sim(S) {
      const v = S.view(2.3, 1.45), g = S.graph(170), ELL = 0.8, CAP = 0.22;
      const ch = { x: 0.15, y: 0.1, q: 5, r: 14 };
      const mode = S.seg({ id: 'mode', label: 'Charge distribution', opts: [['point', 'Point'], ['solid', 'Solid sphere'], ['shell', 'Shell'], ['line', 'Line'], ['plane', 'Plane']], value: 'point', on: (m) => {
        Q.label(m === 'line' ? 'Line charge $λ$' : m === 'plane' ? 'Surface charge $σ$' : 'Charge $Q$');
        R.show(m === 'solid' || m === 'shell');
        r.label(m === 'plane' ? 'Pillbox half-length' : 'Gaussian surface radius $r$');
      } });
      const Q = S.slider({ id: 'Q', label: 'Charge $Q$', min: -10, max: 10, step: 1, value: 5, fmt: (x) => Lab.fq(x, mode.v === 'line' ? 'nC/m' : mode.v === 'plane' ? 'nC/m²' : 'nC', 0) });
      const R = S.slider({ id: 'R', label: 'Sphere radius $R$', min: 0.1, max: 0.5, step: 0.01, value: 0.3, fmt: (x) => Lab.fix(x, 2, 'm') });
      R.show(false);
      const r = S.slider({ id: 'r', label: 'Gaussian surface radius $r$', min: 0.03, max: 0.68, step: 0.01, value: 0.45, fmt: (x) => Lab.fix(x, 2, 'm') });
      S.note('In Point mode, drag the charge. Arrows on the surface show the field there; red ticks mark outward flux and blue ticks inward flux.');
      const rQ = S.readout('Charge enclosed $Q_{enc}$'), rPh = S.readout('Net flux $Φ_E$'), rG = S.readout('$Q_{enc}/ε_0$'), rE = S.readout('Field on surface $E$');
      P.drag(S, v, () => (mode.v === 'point' ? [ch] : []), { clamp: (c, x, y) => [Lab.clamp(x, -1.05, 1.05), Lab.clamp(y, -0.66, 0.66)] });
      const kq = () => Lab.k * Q.v * 1e-9;
      // numeric flux of the point charge through the sphere of radius rr centred at the origin
      const fluxPoint = (rr) => {
        const n = 48, cx = ch.x, cy = ch.y;
        let f = 0;
        for (let i = 0; i < n; i++) {
          const th = ((i + 0.5) * Math.PI) / n;
          for (let j = 0; j < 2 * n; j++) {
            const ph = ((j + 0.5) * Math.PI) / n;
            const nx = Math.sin(th) * Math.cos(ph), ny = Math.sin(th) * Math.sin(ph), nz = Math.cos(th);
            const dx = rr * nx - cx, dy = rr * ny - cy, dz = rr * nz, d3 = Math.max(Math.hypot(dx, dy, dz), 1e-3) ** 3;
            f += ((dx * nx + dy * ny + dz * nz) / d3) * rr * rr * Math.sin(th);
          }
        }
        return f * kq() * (Math.PI / n) * (Math.PI / n);
      };
      const Efun = (m, x) => {
        const Rv = R.v;
        if (m === 'solid') return x < Rv ? (kq() * x) / Rv ** 3 : kq() / (x * x);
        if (m === 'shell') return x < Rv ? 0 : kq() / (x * x);
        if (m === 'line') return (2 * Lab.k * Q.v * 1e-9) / x;
        if (m === 'plane') return (Q.v * 1e-9) / (2 * Lab.eps0);
        return kq() / (x * x);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, m = mode.v, rr = r.v, Rv = R.v, q = Q.v;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.1, C.grid, v.ox, v.oy);
        const qc = q >= 0 ? C.pos : C.neg, X0 = v.x(0), Y0 = v.y(0), S_ = v.s;
        let Qenc = 0, flux = 0, Esurf = null;
        const arrowOut = (x, y, ux, uy, E, Eref) => {
          const L = Lab.clamp((Math.abs(E) / Eref) * 34, 0, 60) * Math.sign(E);
          if (Math.abs(L) > 2) D.arrow(ctx, x, y, x + ux * L, y + uy * L, C.ink, 2, 8);
        };
        if (m === 'point' || m === 'solid' || m === 'shell') {
          if (m === 'solid') {
            D.circle(ctx, X0, Y0, Rv * S_, Lab.rgba(qc, 0.18));
            D.circle(ctx, X0, Y0, Math.min(rr, Rv) * S_, Lab.rgba(qc, 0.3));
            D.circle(ctx, X0, Y0, Rv * S_, null, Lab.rgba(qc, 0.8), 1.5);
          }
          if (m === 'shell') D.circle(ctx, X0, Y0, Rv * S_, null, qc, 5);
          if (m === 'point') {
            // radial field lines of the charge, faint
            for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; D.line(ctx, v.x(ch.x), v.y(ch.y), v.x(ch.x) + Math.cos(a) * 2000, v.y(ch.y) + Math.sin(a) * 2000, Lab.rgba(C.field, 0.25), 1); }
          }
          D.circle(ctx, X0, Y0, rr * S_, null, C.cut, 2.5, [7, 6]);
          const n = 28, Eref = Math.abs(Efun(m === 'point' ? 'point' : m, 0.4)) || 1;
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a), wx = rr * ux, wy = rr * uy;
            let En;
            if (m === 'point') {
              const dx = wx - ch.x, dy = wy - ch.y, d3 = Math.max(Math.hypot(dx, dy), 0.02) ** 3, ex = (kq() * dx) / d3, ey = (kq() * dy) / d3;
              En = ex * ux + ey * uy;
              const Em = Math.hypot(ex, ey), L = Lab.clamp((Em / Eref) * 34, 0, 60);
              if (L > 2) D.arrow(ctx, v.x(wx), v.y(wy), v.x(wx) + (ex / Em) * L, v.y(wy) - (ey / Em) * L, C.ink, 2, 8);
            } else {
              En = Efun(m, rr);
              arrowOut(v.x(wx), v.y(wy), ux, -uy, En, Eref);
            }
            if (Math.abs(En) > 1e-9) D.circle(ctx, v.x(wx), v.y(wy), 3.5, En > 0 ? C.pos : C.neg);
          }
          if (m === 'point') {
            const inside = Math.hypot(ch.x, ch.y) < rr;
            Qenc = inside ? q : 0;
            flux = fluxPoint(rr);
            D.charge(ctx, v.x(ch.x), v.y(ch.y), q, 14);
          } else {
            Qenc = m === 'shell' ? (rr < Rv ? 0 : q) : rr < Rv ? q * (rr / Rv) ** 3 : q;
            flux = (Qenc * 1e-9) / Lab.eps0;
            Esurf = Efun(m, rr);
          }
        } else if (m === 'line') {
          D.line(ctx, 0, Y0, o.W, Y0, qc, 4);
          for (let x = 10; x < o.W; x += 22) D.sign(ctx, x, Y0 - 9, q > 0, 3.5, qc);
          const x1 = v.x(-ELL / 2), x2 = v.x(ELL / 2), h = rr * S_, ew = Math.max(6, h * 0.28);
          ctx.strokeStyle = C.cut; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
          ctx.beginPath(); ctx.moveTo(x1, Y0 - h); ctx.lineTo(x2, Y0 - h); ctx.moveTo(x1, Y0 + h); ctx.lineTo(x2, Y0 + h); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x1, Y0, ew, h, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x2, Y0, ew, h, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          Esurf = Efun('line', rr);
          const Eref = Math.abs(Efun('line', 0.4)) || 1;
          for (let k = 0; k <= 6; k++) { const x = x1 + ((x2 - x1) * k) / 6; arrowOut(x, Y0 - h, 0, -1, Esurf, Eref); arrowOut(x, Y0 + h, 0, 1, Esurf, Eref); }
          Qenc = q * ELL;
          flux = (Qenc * 1e-9) / Lab.eps0;
          D.text(ctx, `cylinder length ℓ = ${ELL} m`, (x1 + x2) / 2, Y0 + h + 22, { align: 'center', col: C.cut, size: 12, halo: C.stage });
        } else {
          D.line(ctx, X0, 0, X0, o.H, qc, 4);
          for (let y = 10; y < o.H; y += 22) D.sign(ctx, X0 + 10, y, q > 0, 3.5, qc);
          const half = rr * S_, hc = CAP * S_, ew = Math.max(6, hc * 0.3);
          ctx.strokeStyle = C.cut; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
          ctx.beginPath(); ctx.moveTo(X0 - half, Y0 - hc); ctx.lineTo(X0 + half, Y0 - hc); ctx.moveTo(X0 - half, Y0 + hc); ctx.lineTo(X0 + half, Y0 + hc); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(X0 - half, Y0, ew, hc, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(X0 + half, Y0, ew, hc, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          Esurf = Efun('plane', rr);
          for (let k = -2; k <= 2; k++) { const y = Y0 + (k * hc) / 3; arrowOut(X0 + half, y, 1, 0, Esurf, Math.abs(Esurf) || 1); arrowOut(X0 - half, y, -1, 0, Esurf, Math.abs(Esurf) || 1); }
          const A = Math.PI * CAP * CAP;
          Qenc = q * A;
          flux = (Qenc * 1e-9) / Lab.eps0;
          D.text(ctx, `cap area A = ${A.toFixed(3)} m²`, X0, Y0 + hc + 22, { align: 'center', col: C.cut, size: 12, halo: C.stage });
        }
        // graph
        const gc = S.begin(g), rect = { x: 50, y: 28, w: g.W - 68, h: g.H - 52 };
        if (m === 'point') {
          const d = Math.hypot(ch.x, ch.y), full = (q * 1e-9) / Lab.eps0, pts = [[0, 0], [d, 0], [d, full], [0.7, full]];
          const lim = Math.abs(full) * 1.25 || 1;
          D.plot(gc, rect, { xmin: 0, xmax: 0.7, ymin: Math.min(0, -lim), ymax: Math.max(0, lim), series: [{ pts, col: C.cut }], marks: [{ x: rr, label: 'r' }, { x: d, label: 'charge', col: C.mut }], dots: [{ x: rr, y: rr > d ? full : 0, col: C.ink }], yl: 'Flux Φ through a sphere of radius r (N·m²/C)', xl: 'r (m)' });
        } else {
          const pts = [];
          let ym = 0;
          for (let x = 0.02; x <= 0.7; x += 0.005) { const e = Efun(m, x); pts.push([x, e]); ym = Math.max(ym, Math.abs(e)); }
          const cap = m === 'line' ? Math.abs(Efun('line', 0.08)) : ym;
          const lim = Math.min(ym, cap) * 1.15 || 1;
          const marks = [{ x: rr, label: m === 'plane' ? 'half-length' : 'r' }];
          if (m === 'solid' || m === 'shell') marks.push({ x: Rv, label: 'R', col: C.cut });
          D.plot(gc, rect, { xmin: 0, xmax: 0.7, ymin: q < 0 ? -lim : 0, ymax: q < 0 ? 0 : lim, series: [{ pts, col: C.cut }], marks, dots: [{ x: rr, y: Efun(m, rr), col: C.ink }], yl: 'E (N/C, + means outward)', xl: m === 'plane' ? 'distance from sheet (m)' : 'r (m)' });
        }
        rQ(Lab.fmt(Qenc * 1e-9, 'C'));
        rPh(`${m === 'point' ? '≈ ' : ''}${Lab.fmt(flux)} N·m²/C`);
        rG(`${Lab.fmt((Qenc * 1e-9) / Lab.eps0)} N·m²/C`);
        rE(Esurf == null ? 'not uniform' : Lab.fmt(Esurf, 'N/C'));
        if (m === 'point' && Math.hypot(ch.x, ch.y) < 1e-3) rE(Lab.fmt(kq() / (rr * rr), 'N/C'));
      };
    },
  });
})();
