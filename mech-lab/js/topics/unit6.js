/* Unit 6: Energy and momentum of rotating systems — rolling, angmom, orbits. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'rolling',
    unit: 6,
    title: 'Rolling and rotational kinetic energy',
    short: 'Race a hoop, a disk and a sphere down a ramp; rolling splits kinetic energy into two parts.',
    lede: 'Four objects start together at the top of identical ramps. Which reaches the bottom first? Change the friction to see when they roll and when they skid.',
    lesson: `
<p>A spinning object has <b>rotational kinetic energy</b> $K_{rot} = frac{1}{2}Iω^2$. An object that rolls has both kinds: its center moves ($frac{1}{2}Mv^2$) and it spins about its center ($frac{1}{2}I_{cm}ω^2$).</p>
<h3>Rolling without slipping</h3>
<p>If the contact point doesn’t skid, the object moves forward one circumference per turn, so $v_{cm} = Rω$ and $a_{cm} = Rα$. The contact point is momentarily at rest, so static friction does <b>no work</b> and mechanical energy is conserved.</p>
<p>Write $I_{cm} = βMR^2$ ($β = 1$ hoop, $frac{1}{2}$ disk, $frac{2}{5}$ sphere). Energy from a height $h$ gives $Mgh = frac{1}{2}Mv^2(1 + β)$, so</p>
<p style="text-align:center">$v = sqrt{frac{2gh}{1 + β}}$ and $a = frac{g~sinθ}{1 + β}$.</p>
<p>Mass and radius cancel. Only the shape ($β$) matters: the smaller $β$, the less energy goes into spinning and the faster it goes. A frictionless block ($β = 0$) wins.</p>
<h3>When it slips</h3>
<p>Rolling needs a friction force $f = frac{β}{1 + β}Mg~sinθ$ up the slope, which requires $μ_s ≥ frac{β~tanθ}{1 + β}$. With less friction the object skids: kinetic friction $μ_kMg~cosθ$ slows the center and spins it up, and some energy becomes thermal. With no friction at all it slides without turning.</p>`,
    eqs: [
      ['K_{rot} = frac{1}{2}Iω^2', ''],
      ['K = frac{1}{2}Mv_{cm}^2 + frac{1}{2}I_{cm}ω^2', 'Rolling object.'],
      ['v_{cm} = Rω,~~ a_{cm} = Rα', 'Rolling without slipping.'],
      ['a = frac{g~sinθ}{1 + I_{cm}/MR^2}', 'Rolling down an incline.'],
    ],
    tryThis: [
      'Predict the finishing order before you start. Does it change with the angle?',
      'Choose the hoop. What fraction of its kinetic energy is rotational? Compare with the sphere.',
      'Lower $μ$ until the hoop starts to skid. Does the thermal-energy bar grow?',
      'Set $μ = 0$. Why do all four objects now tie?',
    ],
    quiz: [
      { q: 'A solid sphere and a hoop roll from rest down the same ramp. Which reaches the bottom first?', a: ['the hoop', 'the sphere', 'they tie', 'it depends on their masses'], c: 1, why: 'The sphere has the smaller $β = I/MR^2$, so less of its energy goes into rotation and it moves faster.' },
      { q: 'A disk rolls without slipping at speed $v$. The fraction of its kinetic energy that is rotational is:', a: ['1/4', '1/3', '1/2', '2/3'], c: 1, why: '$K_{rot}/K = β/(1 + β) = (1/2)/(3/2) = 1/3$.' },
      { q: 'During rolling without slipping, static friction does:', a: ['positive work', 'negative work', 'no work', 'work equal to the loss in $U$'], c: 2, why: 'The contact point is momentarily at rest, so the friction force acts through zero displacement.' },
    ],
    tips: [
      'For rolling problems, use energy when asked for a speed and $ΣF = Ma$ with $Στ = Iα$ when asked for an acceleration or the friction force.',
      'Write the no-slip condition $v = Rω$ explicitly. It is the link that makes the equations solvable.',
    ],
    sim(S) {
      const g2 = S.graph(190), L = 2.5, R = 0.16, gap = 0.46;
      const kinds = [
        { k: 'hoop', name: 'Hoop', b: 1, col: 'cut' },
        { k: 'disk', name: 'Disk', b: 0.5, col: 'vel' },
        { k: 'sphere', name: 'Sphere', b: 0.4, col: 'acc' },
        { k: 'block', name: 'Block, no friction', b: 0, col: 'obj' },
      ];
      let t = 0, hold = 0;
      const th = S.slider({ id: 'th', label: 'Ramp angle $θ$', min: 5, max: 45, step: 1, value: 20, fmt: (q) => `${q}°`, on: () => reset() });
      const mu = S.slider({ id: 'mu', label: 'Friction coefficient $μ$ (static = kinetic)', min: 0, max: 0.6, step: 0.01, value: 0.5, fmt: (q) => Lab.fix(q, 2), on: () => reset() });
      const sel = S.seg({ id: 'sel', label: 'Energy bars and readouts for', opts: [['0', 'Hoop'], ['1', 'Disk'], ['2', 'Sphere'], ['3', 'Block']], value: '1' });
      S.transport({ reset: () => reset(), resetLabel: 'Race again' });
      S.note('Each ramp is 2.5 m long. The results don’t depend on the mass or radius.');
      const rA = S.readout('Acceleration'), rMu = S.readout('$μ$ needed to roll'), rSt = S.readout('Motion'), rRot = S.readout('$K_{rot}$ share of $K$'), rT = S.readout('Time to the bottom');
      const hist = P.hist(30);
      // accelerations (constant), from which everything else follows analytically
      const motion = (o) => {
        const s = Math.sin(th.v * P.deg), c = Math.cos(th.v * P.deg);
        if (o.b === 0) return { a: g * s, al: 0, roll: false, need: 0 };
        const need = (o.b * Math.tan(th.v * P.deg)) / (1 + o.b);
        if (mu.v >= need) return { a: (g * s) / (1 + o.b), al: (g * s) / (1 + o.b) / R, roll: true, need };
        return { a: g * (s - mu.v * c), al: (mu.v * g * c) / (o.b * R), roll: false, need };
      };
      const tEnd = (o) => Math.sqrt((2 * L) / motion(o).a);
      const state = (o, tt) => { const m = motion(o), te = tEnd(o), u = Math.min(tt, te); return { s: 0.5 * m.a * u * u, v: m.a * u, w: m.al * u, ang: 0.5 * m.al * u * u, done: tt >= te, te }; };
      const reset = () => { t = 0; hold = 0; hist.clear(); };
      S.step = (dt) => {
        const last = Math.max(...kinds.map(tEnd));
        if (t >= last) { if ((hold += dt) > 1.5) reset(); return; }
        t = Math.min(last, t + dt);
        hist.add([t, ...kinds.map((o) => state(o, t).v)]);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, a = th.v * P.deg, ca = Math.cos(a), sa = Math.sin(a);
        const fr = P.frame(o, -0.25, L * ca + 1.6, -0.15, 3 * gap + L * sa + 2 * R + 0.2, 12);
        const order = kinds.map((q, i) => [tEnd(q), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
        D.line(ctx, fr.x(L * ca), fr.y(-0.1), fr.x(L * ca), fr.y(3 * gap + 2 * R + 0.1), C.mut, 1, [4, 4]);
        kinds.forEach((q, k) => {
          const base = (3 - k) * gap, x0 = 0, y0 = base + L * sa, st = state(q, t), col = C[q.col];
          D.ground(ctx, fr.x(x0), fr.y(y0), fr.x(L * ca), fr.y(base), Lab.rgba(C.rope, 0.8), 14);
          const cx = x0 + ca * st.s + sa * R, cy = y0 - sa * st.s + ca * R;
          if (q.b === 0) D.block(ctx, fr.x(cx), fr.y(cy), 2 * R * fr.s, 2 * R * fr.s, -a, Lab.rgba(col, 0.85));
          else D.wheel(ctx, fr.x(cx), fr.y(cy), R * fr.s, Math.PI / 2 - st.ang, q.k, col);
          const place = order.indexOf(k) + 1, tie = kinds.filter((p) => Math.abs(tEnd(p) - tEnd(q)) < 1e-6).length > 1;
          const nm = o.W < 520 ? q.name.split(',')[0] : q.name, tag = st.done ? `${nm}  ${Lab.fix(st.te, 2)} s${tie ? ' (tie)' : place === 1 ? ' (first)' : ''}` : nm;
          D.text(ctx, tag, fr.x(L * ca + R * (1 + sa)) + 8, fr.y(base + R), { size: 12, col: st.done ? C.ink : C.mut, weight: st.done ? 600 : 500 });
        });
        // graphs: v(t) for all four, energy bars for the selected object
        const gc = S.begin(g2), half = g2.W < 520 ? g2.W * 0.45 : Math.max(200, g2.W * 0.55), T = Math.max(...kinds.map(tEnd)) * 1.02, vm = P.nice(Math.sqrt(2 * g * L * sa) * 1.08);
        D.plot(gc, { x: 44, y: 30, w: half - 60, h: g2.H - 56 }, { xmin: 0, xmax: T, ymin: 0, ymax: vm, series: kinds.map((q, i) => ({ pts: hist.col(i + 1), col: C[q.col] })), yl: 'v (m/s)', xl: 't (s)' });
        const q = kinds[+sel.v], st = state(q, t), mm = 1, E0 = mm * g * L * sa, Kt = 0.5 * mm * st.v * st.v, Kr = 0.5 * q.b * mm * R * R * st.w * st.w, U = mm * g * (L - st.s) * sa;
        const items = [{ label: 'K trans', short: 'K tr', v: Kt, col: C.vel }, { label: 'K rot', v: Kr, col: C.acc }, { label: 'U', v: U, col: C.good }, { label: 'thermal', short: 'heat', v: Math.max(0, E0 - Kt - Kr - U), col: C.force }, { label: 'total', v: E0, col: C.ink }];
        D.ebars(gc, { x: half + 6, y: 30, w: g2.W - half - 14, h: g2.H - 36 }, items, P.nice(E0 * 1.1), [`${q.name.split(',')[0]}, per kg (J)`, 'Energy (J)']);
        const m = motion(q);
        rA(Lab.fix(m.a, 2, 'm/s²'));
        rMu(q.b === 0 ? 'none' : Lab.fix(m.need, 3));
        rSt(q.b === 0 ? 'slides' : m.roll ? 'rolls, no slipping' : mu.v === 0 ? 'slides, no spin' : 'rolls and slips');
        rRot(Kt + Kr > 1e-9 ? `${Math.round((100 * Kr) / (Kt + Kr))}%` : m.roll ? `${Math.round((100 * q.b) / (1 + q.b))}%` : '—');
        rT(Lab.fix(tEnd(q), 2, 's'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'angmom',
    unit: 6,
    title: 'Angular momentum and its conservation',
    short: 'With no external torque, $L = Iω$ stays constant, even when $I$ changes.',
    lede: 'Pull two beads toward the axle of a spinning rod and watch it speed up. Or fire a ball at a pivoted rod and see which quantities survive the collision.',
    lesson: `
<p>The angular momentum of a rigid object spinning about a fixed axis is $L = Iω$. For a point particle it is $vec{L} = vec{r} × vec{p}$, with magnitude $L = mvr_⊥$, where $r_⊥$ is the perpendicular distance from the axis to the particle’s line of motion. A particle moving in a straight line has angular momentum about any point not on that line.</p>
<p>Newton’s second law in rotational form is $Στ_{ext} = dL/dt$. A net torque applied for a time changes the angular momentum by the <b>angular impulse</b> $ΔL = ∫τ~dt$.</p>
<h3>Conservation</h3>
<p>If the net external torque is zero, $L$ is <b>conserved</b>. When a spinning system pulls mass inward, $I$ drops and $ω$ rises so that $I_iω_i = I_fω_f$. Kinetic energy, $K = L^2/2I$, <b>increases</b>: the work comes from whatever pulls the mass in.</p>
<p>In a collision with a pivoted object, the pivot can push, so <b>linear momentum is not conserved</b>. But the pivot force acts at the axis and has no torque about it, so angular momentum about the pivot is conserved.</p>`,
    eqs: [
      ['L = Iω', 'Rigid object about a fixed axis.'],
      ['vec{L} = vec{r} × vec{p},~~ L = mvr_⊥', 'Point particle.'],
      ['Στ_{ext} = frac{dL}{dt},~~ ΔL = ∫τ~dt', ''],
      ['I_iω_i = I_fω_f', 'No external torque.'],
      ['K = frac{L^2}{2I}', 'Spinning object.'],
    ],
    tryThis: [
      'Beads: halve $r$ while the rod spins. Does $ω$ double, more than double, or less? Why is the rod’s own inertia involved?',
      'Beads: watch $K$ as you pull in. Where does the extra energy come from?',
      'Ball and rod: hit near the pivot, then near the end. Which gives the rod the larger $ω$?',
      'Ball and rod: compare linear momentum before and after. Why isn’t it conserved?',
    ],
    quiz: [
      { q: 'A skater spinning at 2 rev/s pulls in her arms, reducing her rotational inertia to 1/3. Her new rate is:', a: ['2/3 rev/s', '2 rev/s', '6 rev/s', '18 rev/s'], c: 2, why: '$Iω$ stays constant, so $ω$ triples to 6 rev/s.' },
      { q: 'In the question above, her kinetic energy:', a: ['decreases', 'stays the same', 'triples', 'increases ninefold'], c: 2, why: '$K = L^2/2I$ with $L$ fixed, so $K$ triples when $I$ drops to 1/3. Her muscles do the work.' },
      { q: 'A ball sticks to the end of a rod pivoted at its other end. About the pivot, which is conserved during the collision?', a: ['linear momentum only', 'kinetic energy only', 'angular momentum only', 'all three'], c: 2, why: 'The pivot force has no torque about the pivot, but it changes linear momentum. The sticking collision loses kinetic energy.' },
    ],
    tips: [
      'State the axis you are using for $L$, and check that no external torque acts about it.',
      'For a particle, find $r_⊥$ as the perpendicular distance from the axis to the line of motion, not the distance to the particle.',
    ],
    sim(S) {
      const g2 = S.graph(170), Lr = 2, Mr = 1, Lp = 1.2, Mp = 1, rb = 0.06;
      let ang = 0, rr = 0.8, Lc = 0, t = 0, K0 = 0;
      let bx = 0, bv = 0, phi = 0, w = 0, hit = false, tc = 0;
      const mode = S.seg({ id: 'mode', label: 'Setup', opts: [['beads', 'Pull the beads in'], ['rod', 'Ball hits a rod']], value: 'beads', on: () => { show(); reset(); } });
      const r = S.slider({ id: 'r', label: 'Bead distance $r$ (change it while it spins)', min: 0.1, max: 0.9, step: 0.01, value: 0.8, fmt: (q) => Lab.fix(q, 2, 'm') });
      const mb = S.slider({ id: 'mb', label: 'Mass of each bead $m$', min: 0.2, max: 2, step: 0.1, value: 1, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const w0 = S.slider({ id: 'w0', label: 'Starting $ω$', min: 0.5, max: 4, step: 0.1, value: 1.5, fmt: (q) => Lab.fix(q, 1, 'rad/s'), on: () => reset() });
      const type = S.seg({ id: 'type', label: 'Collision', opts: [['st', 'Ball sticks'], ['el', 'Elastic bounce']], value: 'st', on: () => reset() });
      const m = S.slider({ id: 'm', label: 'Ball mass $m$', min: 0.1, max: 2, step: 0.1, value: 0.5, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const v = S.slider({ id: 'v', label: 'Ball speed $v$', min: 1, max: 6, step: 0.5, value: 4, fmt: (q) => Lab.fix(q, 1, 'm/s'), on: () => reset() });
      const d = S.slider({ id: 'd', label: 'Hit distance from the pivot $d$', min: 0.1, max: 1.2, step: 0.05, value: 1, fmt: (q) => Lab.fix(q, 2, 'm'), on: () => reset() });
      S.transport({ reset: () => reset(), resetLabel: 'Start over' });
      const note = S.note('');
      const ro = [S.readout('a'), S.readout('b'), S.readout('c'), S.readout('d'), S.readout('e'), S.readout('f')];
      const hist = P.hist(8);
      const Ib = (q) => (Mr * Lr * Lr) / 12 + 2 * mb.v * q * q;
      const Irod = (Mp * Lp * Lp) / 3;
      const show = () => {
        const b = mode.v === 'beads';
        [r, mb, w0].forEach((c) => c.show(b));
        [type, m, v, d].forEach((c) => c.show(!b));
        note.textContent = b ? 'Top view. The 2 m rod (1 kg) spins freely; strings through the hub pull the beads in or let them out.' : 'Top view of a table. The 1.2 m rod (1 kg) can turn about a pin at its top end.';
      };
      const reset = () => {
        t = 0; hist.clear();
        rr = r.v; Lc = Ib(rr) * w0.v; ang = 0; K0 = (Lc * Lc) / (2 * Ib(rr));
        bx = -1.6; bv = v.v; phi = 0; w = 0; hit = false; tc = 0;
      };
      S.step = (dt) => {
        t += dt;
        if (mode.v === 'beads') {
          rr += Lab.clamp(r.v - rr, -0.6 * dt, 0.6 * dt); // the beads move smoothly toward the slider value
          const I = Ib(rr), om = Lc / I;
          ang += om * dt;
          hist.add([t, Lc, om, (Lc * Lc) / (2 * I)]);
          return;
        }
        if (!hit) {
          bx += bv * dt;
          if (bx >= -rb) {
            hit = true; tc = t; bx = -rb;
            const Lb = m.v * v.v * d.v, I2 = Irod + m.v * d.v * d.v;
            if (type.v === 'st') { w = Lb / I2; bv = 0; }
            else { w = (2 * m.v * v.v * d.v) / I2; bv = (v.v * (m.v * d.v * d.v - Irod)) / I2; }
          }
        } else {
          phi += w * dt;
          if (type.v === 'el') bx += bv * dt;
          if (t - tc > 3.2) reset();
        }
        const Lb = hit ? (type.v === 'st' ? m.v * d.v * d.v * w : m.v * bv * d.v) : m.v * bv * d.v, Lrod = hit ? Irod * w : 0;
        hist.add([t, Lb, Lrod, Lb + Lrod]);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, gc = S.begin(g2);
        if (mode.v === 'beads') {
          const fr = P.frame(o, -1.25, 1.25, -1.25, 1.25, 12), cx = fr.x(0), cy = fr.y(0), I = Ib(rr), om = Lc / I, ux = Math.cos(ang), uy = Math.sin(ang);
          D.circle(ctx, cx, cy, rr * fr.s, null, Lab.rgba(C.mut, 0.5), 1, [4, 5]);
          D.line(ctx, cx - ux * fr.s, cy + uy * fr.s, cx + ux * fr.s, cy - uy * fr.s, Lab.rgba(C.rope, 0.9), 8);
          for (const sg of [-1, 1]) {
            const x = cx + sg * ux * rr * fr.s, y = cy - sg * uy * rr * fr.s;
            D.line(ctx, cx, cy, x, y, C.ink, 1.2);
            D.circle(ctx, x, y, 9 + 4 * Math.sqrt(mb.v), C.obj, Lab.rgba(C.ink, 0.5), 1.5);
            const sp = Math.min(120, om * rr * 30);
            D.vec(ctx, x, y, -sg * uy * sp, -sg * ux * sp, C.vel, sg > 0 ? 'v' : '', { w: 2.2 });
          }
          D.circle(ctx, cx, cy, 10, C.stage, C.rope, 3);
          // curved arrow showing the spin direction
          ctx.strokeStyle = C.cut; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 26, -0.2, -1.9, true); ctx.stroke();
          D.arrow(ctx, cx + Math.cos(-1.7) * 26, cy + Math.sin(-1.7) * 26, cx + Math.cos(-1.9) * 26, cy + Math.sin(-1.9) * 26, C.cut, 2.5, 8);
          const w3 = (g2.W - 30) / 3, cols = [[1, 'L (kg·m²/s)', C.cut], [2, 'ω (rad/s)', C.vel], [3, 'K (J)', C.good]];
          const lims = [P.nice(Lc * 1.3), P.nice((Lc / Ib(0.1)) * 1.1), P.nice(((Lc * Lc) / (2 * Ib(0.1))) * 1.1)];
          const x0 = hist.length ? hist[0][0] : 0;
          cols.forEach(([i, lab, col], k) => D.plot(gc, { x: 14 + k * w3 + 34, y: 30, w: w3 - 46, h: g2.H - 56 }, { xmin: x0, xmax: x0 + 8, ymin: 0, ymax: lims[k], series: [{ pts: hist.col(i), col }], yl: lab, xl: 't (s)' }));
          const K = (Lc * Lc) / (2 * I);
          const vals = [['Rotational inertia $I$ (kg·m²)', Lab.fix(I, 3)], ['Angular velocity $ω$', Lab.fix(om, 2, 'rad/s')], ['Angular momentum $L$ (kg·m²/s)', Lab.fix(Lc, 3)], ['Kinetic energy $K$', Lab.fix(K, 2, 'J')], ['Work done pulling', Lab.fix(K - K0, 2, 'J')], ['Bead speed $v = ωr$', Lab.fix(om * rr, 2, 'm/s')]];
          vals.forEach(([l, s], k) => { ro[k].label(l); ro[k](s); });
          return;
        }
        // ball and rod
        const fr = P.frame(o, -1.8, 1.8, -0.72, 1.88, 12), px = fr.x(0), py = fr.y(0.6);
        D.circle(ctx, px, py, Lp * fr.s, null, Lab.rgba(C.mut, 0.4), 1, [4, 5]);
        const ux = Math.sin(phi), uy = -Math.cos(phi);
        D.line(ctx, px, py, px + ux * Lp * fr.s, py - uy * Lp * fr.s, Lab.rgba(C.cut, 0.9), 9);
        D.circle(ctx, px, py, 7, C.stage, C.rope, 3);
        if (!hit) D.line(ctx, fr.x(-1.8), fr.y(0.6 - d.v), fr.x(0), fr.y(0.6 - d.v), Lab.rgba(C.mut, 0.6), 1, [3, 4]);
        let bxp, byp;
        if (hit && type.v === 'st') { bxp = px + ux * d.v * fr.s - uy * rb * fr.s; byp = py - uy * d.v * fr.s - ux * rb * fr.s; }
        else { bxp = fr.x(bx); byp = fr.y(0.6 - d.v); }
        D.circle(ctx, bxp, byp, Math.max(6, rb * fr.s), C.obj, Lab.rgba(C.ink, 0.5), 1.5);
        if (!hit) D.vec(ctx, bxp, byp, bv * 18, 0, C.vel, 'v', { w: 2.2 });
        else if (type.v === 'el' && Math.abs(bv) > 0.05) D.vec(ctx, bxp, byp, bv * 18, 0, C.vel, 'v′', { w: 2.2 });
        if (hit) { const tip = Math.min(120, w * Lp * 22); D.vec(ctx, px + ux * Lp * fr.s, py - uy * Lp * fr.s, -uy * tip, -ux * tip, C.vel, 'ωL', { w: 2.2 }); }
        D.text(ctx, 'pivot', px + 12, py - 10, { size: 11, col: C.mut });
        if (!hit) { D.line(ctx, px - 20, py, px - 20, fr.y(0.6 - d.v), C.mut, 1); D.text(ctx, `d = ${Lab.fix(d.v, 2)} m`, px - 26, (py + fr.y(0.6 - d.v)) / 2, { size: 12, col: C.mut, align: 'right', halo: C.stage }); }
        const Lb0 = m.v * v.v * d.v, I2 = Irod + m.v * d.v * d.v;
        const x0 = hist.length ? hist[0][0] : 0, lim = P.nice(Lb0 * 1.25);
        D.plot(gc, { x: 48, y: 30, w: g2.W - 64, h: g2.H - 56 }, { xmin: x0, xmax: x0 + 8, ymin: type.v === 'el' ? -lim : 0, ymax: lim, series: [{ pts: hist.col(1), col: C.obj }, { pts: hist.col(2), col: C.cut }, { pts: hist.col(3), col: C.ink, w: 1.6, dash: [5, 4] }], yl: ['L about the pivot (kg·m²/s): ball, rod, total (dashed)', 'L (kg·m²/s): ball, rod, total', 'L (kg·m²/s)'], xl: 't (s)' });
        const wst = Lb0 / I2, wel = (2 * m.v * v.v * d.v) / I2, vel2 = (v.v * (m.v * d.v * d.v - Irod)) / I2;
        const wA = type.v === 'st' ? wst : wel, Kb = 0.5 * m.v * v.v * v.v, Ka = type.v === 'st' ? 0.5 * I2 * wst * wst : 0.5 * Irod * wel * wel + 0.5 * m.v * vel2 * vel2;
        const pA = type.v === 'st' ? (m.v * d.v + (Mp * Lp) / 2) * wst : m.v * vel2 + ((Mp * Lp) / 2) * wel;
        const vals = [['$L$ before, $mvd$ (kg·m²/s)', Lab.fix(Lb0, 3)], ['$L$ after (kg·m²/s)', Lab.fix(Lb0, 3)], ['Rod $ω$ after', Lab.fix(wA, 2, 'rad/s')], ['$K$ before → after (J)', `${Lab.fix(Kb, 2)} → ${Lab.fix(Ka, 2)}`], ['$p$ before (kg·m/s)', Lab.fix(m.v * v.v, 2)], ['$p$ after (kg·m/s)', Lab.fix(pA, 2)]];
        vals.forEach(([l, s], k) => { ro[k].label(l); ro[k](s); });
      };
      show(); reset();
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'orbits',
    unit: 6,
    title: 'Orbits and gravitation',
    short: 'Launch a satellite: circles, ellipses, escape, and Kepler’s equal areas.',
    lede: 'Launch a satellite sideways from above the Earth. Too slow and it falls in; the circular speed gives a circle; faster gives an ellipse; √2 times faster and it never comes back.',
    lesson: `
<p>Newton’s law of gravitation: two masses attract with $F_g = frac{Gm_1m_2}{r^2}$, $G = 6.67 × 10^{-11}$ N·m²/kg². Near the Earth’s surface this gives $g = GM/R^2$.</p>
<h3>Circular orbits</h3>
<p>For a circle, gravity supplies the centripetal force: $frac{GMm}{r^2} = frac{mv^2}{r}$, so $v_{circ} = sqrt{frac{GM}{r}}$. The period follows from $T = 2πr/v$: $T^2 = frac{4π^2}{GM}r^3$ (Kepler’s third law). For an ellipse, replace $r$ with the semi-major axis $a$.</p>
<h3>Energy</h3>
<p>Gravitational potential energy, with $U = 0$ far away, is $U = -frac{GMm}{r}$. It is negative, and becomes more negative closer in. For a circular orbit $K = frac{GMm}{2r}$ and $E = K + U = -frac{GMm}{2r}$. A satellite with $E < 0$ is bound. With $E ≥ 0$ it escapes; from radius $r$ that needs $v_{esc} = sqrt{frac{2GM}{r}} = sqrt{2}~v_{circ}$.</p>
<h3>Angular momentum</h3>
<p>Gravity points at the Earth, so it exerts no torque about the Earth’s center: the satellite’s angular momentum $L = mvr_⊥$ is conserved. That is Kepler’s second law: the line to the satellite sweeps out <b>equal areas in equal times</b>, so the satellite moves fastest at its closest point. At the closest and farthest points the velocity is perpendicular to $r$, so $v_1r_1 = v_2r_2$.</p>`,
    eqs: [
      ['F_g = frac{Gm_1m_2}{r^2}', 'Newton’s law of gravitation.'],
      ['U = -frac{Gm_1m_2}{r}', '$U = 0$ at infinity.'],
      ['v_{circ} = sqrt{frac{GM}{r}},~~ v_{esc} = sqrt{frac{2GM}{r}}', ''],
      ['T^2 = frac{4π^2}{GM}a^3', 'Kepler’s third law.'],
      ['E = -frac{GMm}{2r}', 'Circular orbit.'],
      ['v_1r_1 = v_2r_2', 'Closest and farthest points (angular momentum).'],
    ],
    tryThis: [
      'Set the launch speed to 1.00 × circular. Check that $E = -K$ and $U = 2E$.',
      'Try 1.2 × circular. Where is the satellite fastest? Compare the areas of the shaded slices.',
      'Find the speed at which the satellite just escapes. How does it compare with $sqrt{2}$?',
      'Keep the speed at 1.00 × circular and raise the launch height. How does the period change? Check $T^2 ∝ r^3$.',
    ],
    quiz: [
      { q: 'A satellite orbits at radius $r$. If it moved to a circular orbit at $4r$, its period would be multiplied by:', a: ['2', '4', '8', '16'], c: 2, why: '$T ∝ r^{3/2}$, and $4^{3/2} = 8$.' },
      { q: 'The total mechanical energy of a satellite in a circular orbit is:', a: ['positive', 'zero', 'negative, equal to $-K$', 'negative, equal to $U$'], c: 2, why: '$E = -frac{GMm}{2r} = -K$, and $U = -2K$.' },
      { q: 'In an elliptical orbit, the satellite’s speed at its farthest point is half its speed at its closest point. The ratio of farthest to closest distance is:', a: ['1/2', '√2', '2', '4'], c: 2, why: 'Angular momentum: $v_1r_1 = v_2r_2$, so the distance ratio is the inverse of the speed ratio, 2.' },
    ],
    tips: [
      'Use $U = -GMm/r$ whenever the distance changes a lot; $mgh$ only works near the surface.',
      'For elliptical orbits, combine conservation of energy with conservation of angular momentum at the closest and farthest points.',
    ],
    sim(S) {
      const g2 = S.graph(170), GM = 3.986e14, RE = 6.371e6, ms = 1000;
      let y = null, t = 0, trail = [], first = [], crash = 0, lap = 0, out = false;
      const h0 = S.slider({ id: 'h0', label: 'Launch distance from the center (Earth radii)', min: 1.2, max: 4, step: 0.1, value: 2, fmt: (q) => Lab.fix(q, 1), on: () => reset() });
      const f = S.slider({ id: 'f', label: 'Launch speed (× circular speed)', min: 0.4, max: 1.6, step: 0.01, value: 1.2, fmt: (q) => `${Lab.fix(q, 2)} ×`, on: () => reset() });
      const sl = S.check({ id: 'sl', label: 'Shade equal-time slices', value: true });
      S.transport({ reset: () => reset(), resetLabel: 'Launch again' });
      S.note('The satellite has mass 1000 kg and is launched sideways. Time runs much faster than real time.');
      const rR = S.readout('Distance $r$ (Earth radii)'), rV = S.readout('Speed $v$'), rVc = S.readout('$v_{circ}$ at launch'), rVe = S.readout('$v_{esc}$ at launch'), rE = S.readout('Total energy $E$'), rT = S.readout('Period $T$'), rS = S.readout('Orbit'), rEc = S.readout('Eccentricity $e$');
      const hist = P.hist(1e9);
      const r0 = () => h0.v * RE, vc = () => Math.sqrt(GM / r0());
      // orbital elements from the launch state (launch is always at the closest or farthest point)
      const orbit = () => {
        const r = r0(), v = f.v * vc(), E = 0.5 * v * v - GM / r;
        if (E >= 0) return { bound: false, E };
        const a = -GM / (2 * E), other = 2 * a - r, T = 2 * Math.PI * Math.sqrt((a * a * a) / GM);
        return { bound: true, E, a, T, rmin: Math.min(r, other), rmax: Math.max(r, other), e: Math.abs(other - r) / (2 * a) };
      };
      const rate = () => { const ob = orbit(); return ob.bound ? ob.T / 7 : (2 * Math.PI * Math.sqrt(r0() ** 3 / GM)) / 6; };
      const reset = () => { y = [0, r0(), -f.v * vc(), 0]; t = 0; trail = [[0, 0, r0()]]; first = []; crash = 0; lap = 0; out = false; hist.clear(); };
      const deriv = (q) => { const r3 = Math.hypot(q[0], q[1]) ** 3; return [q[2], q[3], (-GM * q[0]) / r3, (-GM * q[1]) / r3]; };
      S.step = (dt) => {
        if (crash || out) { if ((crash += dt) > 1.4) reset(); return; }
        let left = dt * rate(), n = 0;
        while (left > 0 && n++ < 4000) {
          const r = Math.hypot(y[0], y[1]), h = Math.min(left, 0.004 * Math.sqrt((r * r * r) / GM));
          y = P.rk4(y, deriv, h); t += h; left -= h;
          if (Math.hypot(y[0], y[1]) < RE) { crash = 1e-6; break; }
        }
        const ob = orbit();
        if (ob.bound && t >= (lap + 1) * ob.T) { lap++; if (!first.length) first = trail; trail = [trail[trail.length - 1]]; }
        trail.push([t, y[0], y[1]]);
        if (!ob.bound && Math.hypot(y[0], y[1]) > 5 * r0()) out = true, (crash = 1e-6);
        const r = Math.hypot(y[0], y[1]), v2 = y[2] * y[2] + y[3] * y[3];
        hist.add([t, (0.5 * ms * v2) / 1e9, (-GM * ms) / r / 1e9, (0.5 * ms * v2 - (GM * ms) / r) / 1e9]);
        const span = ob.bound ? ob.T : 3 * rate() * 6;
        while (hist.length > 2 && t - hist[0][0] > span) hist.shift();
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, ob = orbit(), r = r0();
        let fr;
        if (ob.bound) {
          const b = ob.a * Math.sqrt(1 - ob.e * ob.e), far = Math.min(ob.rmax, 6 * r), top = f.v >= 1 ? r : ob.rmax;
          const bottom = f.v >= 1 ? -far : -ob.rmin, half = Math.min(b, 4 * r);
          fr = P.frame(o, -half * 1.06, half * 1.06, Math.min(bottom, -RE) * 1.06, Math.max(top, RE) * 1.06, 12);
        } else fr = P.frame(o, -2.4 * r, 2.4 * r, -2.4 * r, 1.25 * r, 12);
        // equal-time slices
        if (sl.v) {
          const dT = ob.bound ? ob.T / 12 : rate() / 2, src = trail;
          let k0 = -1, poly = [];
          const flush = () => { if (poly.length > 1) { ctx.fillStyle = k0 % 2 ? Lab.rgba(C.acc, 0.16) : Lab.rgba(C.cut, 0.2); ctx.beginPath(); ctx.moveTo(fr.x(0), fr.y(0)); poly.forEach(([x, yy]) => ctx.lineTo(fr.x(x), fr.y(yy))); ctx.closePath(); ctx.fill(); } };
          for (const [tt, x, yy] of src) {
            const k = Math.floor((tt + 1e-9) / dT);
            if (k !== k0) { if (poly.length) poly.push([x, yy]); flush(); poly = [[x, yy]]; k0 = k; } else poly.push([x, yy]);
          }
          flush();
        }
        if (first.length > 1) { ctx.strokeStyle = Lab.rgba(C.mut, 0.6); ctx.lineWidth = 1.2; ctx.setLineDash([4, 5]); ctx.beginPath(); first.forEach(([, x, yy], k) => (k ? ctx.lineTo(fr.x(x), fr.y(yy)) : ctx.moveTo(fr.x(x), fr.y(yy)))); ctx.stroke(); ctx.setLineDash([]); }
        ctx.strokeStyle = C.cut; ctx.lineWidth = 2; ctx.beginPath(); trail.forEach(([, x, yy], k) => (k ? ctx.lineTo(fr.x(x), fr.y(yy)) : ctx.moveTo(fr.x(x), fr.y(yy)))); ctx.stroke();
        // Earth
        D.circle(ctx, fr.x(0), fr.y(0), RE * fr.s, Lab.rgba(C.vel, 0.55), C.vel, 2);
        D.text(ctx, 'Earth', fr.x(0), fr.y(0), { size: 12, align: 'center', weight: 600, col: C.ink, halo: C.stage });
        D.circle(ctx, fr.x(0), fr.y(r), 3, C.mut);
        // satellite with velocity and gravity vectors
        const sx = fr.x(y[0]), sy = fr.y(y[1]), rn = Math.hypot(y[0], y[1]), vn = Math.hypot(y[2], y[3]);
        if (!crash || out) {
          const vs = Math.min(110, (vn / vc()) * 45), gs = Math.min(90, 40 * (r / rn) ** 2);
          D.vec(ctx, sx, sy, (y[2] / vn) * vs, (-y[3] / vn) * vs, C.vel, 'v');
          D.vec(ctx, sx, sy, (-y[0] / rn) * gs, (y[1] / rn) * gs, C.force, 'Fg', { w: 2.2 });
        }
        D.circle(ctx, sx, sy, 7, crash && !out ? C.bad : C.obj, Lab.rgba(C.ink, 0.6), 1.5);
        if (crash && !out) D.text(ctx, 'crashed', sx + 10, sy - 12, { size: 12, col: C.bad, weight: 700, halo: C.stage });
        // energy graph
        const gc = S.begin(g2), E0 = (0.5 * ms * (f.v * vc()) ** 2 - (GM * ms) / r) / 1e9, Umin = (-GM * ms) / (ob.bound ? Math.max(ob.rmin, RE) : r) / 1e9, Kmax = (0.5 * ms * (f.v * vc()) ** 2 * (ob.bound && f.v < 1 ? (r / ob.rmin) ** 2 : 1)) / 1e9;
        const lim = P.nice(Math.max(Math.abs(Umin), Kmax) * 1.1), x0 = hist.length ? hist[0][0] : 0, span = ob.bound ? ob.T : 3 * rate() * 6, hr = 3600;
        const toH = (pts) => pts.map(([a, b]) => [a / hr, b]);
        D.plot(gc, { x: 48, y: 30, w: g2.W - 64, h: g2.H - 56 }, { xmin: x0 / hr, xmax: (x0 + span) / hr, ymin: -lim, ymax: lim, series: [{ pts: toH(hist.col(1)), col: C.vel }, { pts: toH(hist.col(2)), col: C.good }, { pts: toH(hist.col(3)), col: C.ink, w: 3 }], yl: ['Energy (GJ): K (blue), U (green), E (thick)', 'Energy (GJ): K, U, E', 'Energy (GJ)'], xl: 't (hours)' });
        const vesc = Math.sqrt(2) * vc();
        rR(Lab.fix(rn / RE, 2)); rV(Lab.fix(vn / 1000, 2, 'km/s'));
        rVc(Lab.fix(vc() / 1000, 2, 'km/s')); rVe(Lab.fix(vesc / 1000, 2, 'km/s'));
        rE(Lab.fix(E0, 1, 'GJ'));
        rT(ob.bound ? (ob.T > 2 * hr ? Lab.fix(ob.T / hr, 2, 'h') : Lab.fix(ob.T / 60, 0, 'min')) : 'none (escapes)');
        rS(!ob.bound ? 'escapes' : ob.rmin < RE ? 'hits the Earth' : ob.e < 0.005 ? 'circle' : 'ellipse');
        rEc(ob.bound ? Lab.fix(ob.e, 2) : '≥ 1');
      };
      reset();
    },
  });
})();
