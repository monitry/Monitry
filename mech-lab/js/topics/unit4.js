/* Unit 4: Linear momentum — impulse, collisions. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'impulse',
    unit: 4,
    title: 'Impulse and change in momentum',
    short: 'Impulse is the area under force–time; softer collisions spread it out.',
    lede: 'A ball bounces off a padded wall. The force–time graph is drawn during the contact, and its area, the impulse, always equals the ball’s change in momentum. Try a soft pad and a stiff one.',
    lesson: `
<p>Momentum is mass times velocity, $vec{p} = mvec{v}$, a vector. Newton’s second law in its original form says force is the rate of change of momentum: $vec{F}_{net} = frac{dvec{p}}{dt}$.</p>
<p>Integrating over a time interval gives the <b>impulse–momentum theorem</b>:</p>
<p style="text-align:center">$vec{J} = ∫vec{F}~dt = Δvec{p}$</p>
<p>Impulse is the <b>area under the force–time graph</b>. Its units, N·s, are the same as kg·m/s.</p>
<h3>Why padding works</h3>
<p>To stop or reverse a moving object you need a definite impulse, set by its change in momentum. A soft cushion stretches the contact over a longer time, so the same area is made with a lower, wider force curve: the peak force drops. Air bags, helmets and bending your knees when you land all work this way. The average force is $F_{avg} = Δp/Δt$.</p>
<h3>Bouncing costs more impulse</h3>
<p>Momentum is a vector, so the direction matters. A ball that hits at $v$ and bounces back at $v$ has $Δp = 2mv$, twice the change of a ball that just stops. A bouncier collision needs a bigger impulse.</p>`,
    eqs: [
      ['vec{p} = mvec{v}', 'Momentum (a vector).'],
      ['vec{F}_{net} = frac{dvec{p}}{dt}', 'Newton’s second law.'],
      ['vec{J} = ∫vec{F}~dt = Δvec{p}', 'Impulse–momentum theorem.'],
      ['F_{avg} = frac{Δp}{Δt}', 'Average force over the contact time.'],
    ],
    tryThis: [
      'Run once with a stiff pad, then once with a soft pad. Compare the peak force and the area under each curve.',
      'Set the bounciness to 1 and then to 0.2. Which gives the larger impulse, and why?',
      'Check that the impulse readout equals $m(v_{after} - v_{before})$, remembering the sign change.',
      'Double the mass. What happens to the impulse and the contact time?',
    ],
    quiz: [
      { q: 'A 0.5 kg ball hits a wall at 6 m/s and bounces straight back at 4 m/s. The impulse on it is:', a: ['1 N·s', '3 N·s', '5 N·s', '10 N·s'], c: 2, why: '$Δp = m(v_f - v_i) = 0.5(-4 - 6) = -5$ N·s, so 5 N·s away from the wall.' },
      { q: 'An egg dropped on a pillow survives but one dropped on concrete breaks, because the pillow:', a: ['reduces the impulse', 'reduces the change in momentum', 'increases the contact time, reducing the force', 'increases the impulse'], c: 2, why: 'Both eggs have the same $Δp$, so the same impulse. The pillow spreads it over more time, so the force is smaller.' },
      { q: 'A force $F = 12t$ N acts from $t = 0$ to $t = 2$ s on a 3 kg object at rest. Its final speed is:', a: ['4 m/s', '8 m/s', '12 m/s', '24 m/s'], c: 1, why: '$J = ∫_0^2 12t~dt = 6t^2|_0^2 = 24$ N·s, so $v = J/m = 8$ m/s.' },
    ],
    tips: [
      'Always pick a positive direction and keep signs on velocities before and after.',
      'If a force–time graph is given, the area is the impulse: count triangles and rectangles carefully.',
    ],
    sim(S) {
      const g2 = S.graph(200), runs = [];
      let x, v, t, tc, cur, hold, dw;
      const m = S.slider({ id: 'm', label: 'Ball mass $m$', min: 0.2, max: 2, step: 0.1, value: 0.5, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const v0 = S.slider({ id: 'v', label: 'Speed $v$', min: 1, max: 8, step: 0.5, value: 4, fmt: (q) => Lab.fix(q, 1, 'm/s'), on: () => reset() });
      const k = S.slider({ id: 'k', label: 'Pad stiffness', min: 50, max: 5000, value: 400, log: true, fmt: (q) => `${Math.round(q)} N/m`, on: () => reset() });
      const e = S.slider({ id: 'e', label: 'Bounciness $e$', min: 0.1, max: 1, step: 0.05, value: 0.8, fmt: (q) => q.toFixed(2), on: () => reset() });
      S.transport({ reset: () => { runs.length = 0; reset(); }, resetLabel: 'Clear old curves' });
      S.note('Shown in 4× slow motion. Earlier force curves stay on the graph (up to three).');
      const rP = S.readout('Change in momentum'), rJ = S.readout('Impulse $∫F~dt$'), rF = S.readout('Peak force'), rT = S.readout('Contact time'), rA = S.readout('Average force'), rV = S.readout('Rebound speed');
      const xw = 0.6, R = 0.18;
      const reset = () => { x = -1.3; v = v0.v; t = 0; tc = null; cur = { pts: [], J: 0, peak: 0, tc: 0, vout: null }; hold = 0; dw = 0; };
      reset();
      const damp = () => { const L = Math.log(e.v), z = -L / Math.sqrt(Math.PI * Math.PI + L * L); return 2 * z * Math.sqrt(k.v * m.v); };
      const force = (q, w) => { const d = q + R - xw; if (d <= 0) return 0; return -Math.max(0, k.v * d + damp() * w); };
      S.step = (dt) => {
        if (cur.vout !== null && (x < -1.3 || t - tc - cur.tc > 0.6)) { if ((hold += dt) > 0.8) { runs.push({ ...cur, label: `${Math.round(k.v)} N/m, e = ${e.v.toFixed(2)}` }); while (runs.length > 3) runs.shift(); reset(); } return; }
        const n = 60, h = (dt * 0.25) / n;
        for (let i = 0; i < n; i++) {
          const F = force(x, v);
          if (F < 0 && tc === null) tc = t;
          [x, v] = P.rk4([x, v], ([q, w]) => [w, force(q, w) / m.v], h);
          t += h;
          const F2 = force(x, v);
          if (tc !== null && cur.vout === null) {
            cur.J += ((F + F2) / 2) * h;
            cur.peak = Math.max(cur.peak, -F2);
            if (i % 3 === 0) cur.pts.push([t - tc, -F2]);
            if (F2 === 0 && v < 0) { cur.vout = v; cur.tc = t - tc; cur.pts.push([t - tc, 0]); }
          }
        }
        dw = Math.max(0, x + R - xw);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        const fr = P.frame(o, -1.6, 1.2, -0.6, 0.8, 16), gy = fr.y(-R);
        D.ground(ctx, 0, gy, o.W, gy, C.rope);
        // wall and pad (the pad squashes by the compression)
        const wx = fr.x(xw + 0.12), pad = 0.12 * fr.s;
        ctx.fillStyle = Lab.rgba(C.mut, 0.35); ctx.fillRect(wx, fr.y(0.6), 18, gy - fr.y(0.6));
        ctx.fillStyle = Lab.rgba(C.acc, 0.25 + Math.min(0.5, Math.log10(k.v) / 8));
        const pw = Math.max(4, pad - dw * fr.s);
        ctx.fillRect(wx - pw, fr.y(R * 1.6), pw, fr.y(-R * 1.6) - fr.y(R * 1.6));
        D.text(ctx, 'pad', wx - pw / 2, fr.y(R * 1.6) - 10, { size: 11, col: C.mut, align: 'center' });
        const X = fr.x(x), Y = fr.y(0), F = force(x, v);
        D.circle(ctx, X, Y, R * fr.s, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
        D.vec(ctx, X, Y - R * fr.s - 26, v * 14, 0, C.vel, 'v', { w: 2.4 });
        if (F < 0) D.vec(ctx, X, Y, Math.max(-140, F * 0.6), 0, C.force, 'F', { w: 3 });
        // F–t graph: earlier runs faded, this run solid with shaded area
        const gc = S.begin(g2), all = runs.concat([cur]);
        const tmax = Math.max(0.05, ...all.map((r) => r.tc || (r.pts.length ? r.pts[r.pts.length - 1][0] : 0))) * 1.15;
        const fmax = P.nice(Math.max(5, ...all.map((r) => r.peak)) * 1.1);
        const ax = D.plot(gc, { x: 52, y: 30, w: g2.W - 70, h: g2.H - 56 }, { xmin: 0, xmax: tmax, ymin: 0, ymax: fmax, series: runs.map((r, i) => ({ pts: r.pts, col: Lab.rgba(C.mut, 0.35 + 0.2 * i), w: 1.8 })).concat([{ pts: cur.pts, col: C.force }]), yl: ['Force on the ball (N) during contact; shaded area = impulse', 'Force (N); shaded area = impulse', 'Force (N)'], xl: 'time since contact (s)' });
        P.shade(gc, cur.pts, ax.X, ax.Y, Lab.rgba(C.force, 0.16));
        runs.forEach((r) => { const top = r.pts.reduce((a, p) => (p[1] > a[1] ? p : a), [0, 0]); D.text(gc, `${Math.round(r.peak)} N`, ax.X(top[0]), ax.Y(top[1]) - 9, { size: 11, col: C.mut, align: 'center', halo: C.stage }); });
        const dp = cur.vout !== null ? m.v * (cur.vout - v0.v) : null;
        rP(dp === null ? '—' : `${Lab.fix(Math.abs(dp), 2, 'kg·m/s')}`);
        rJ(cur.J ? Lab.fix(Math.abs(cur.J), 2, 'N·s') : '—');
        rF(cur.peak ? Lab.fix(cur.peak, 1, 'N') : '—');
        rT(cur.tc ? Lab.fmt(cur.tc, 's') : '—');
        rA(cur.tc ? Lab.fix(Math.abs(cur.J) / cur.tc, 1, 'N') : '—');
        rV(cur.vout !== null ? Lab.fix(-cur.vout, 2, 'm/s') : '—');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'collisions',
    unit: 4,
    title: 'Collisions and conservation of momentum',
    short: 'Momentum is conserved in every collision; kinetic energy only in elastic ones.',
    lede: 'Two carts collide on a track. Choose their masses, velocities and how bouncy the collision is. Total momentum never changes; watch what happens to the kinetic energy.',
    lesson: `
<p>When two objects collide, they push on each other with equal and opposite forces for the same time (Newton’s third law). Their impulses are equal and opposite, so whatever momentum one gains the other loses. If no external force acts on the pair, the <b>total momentum is conserved</b>:</p>
<p style="text-align:center">$m_1v_1 + m_2v_2 = m_1v_1′ + m_2v_2′$</p>
<p>This is true for every collision, however the objects bounce or crumple. Velocities are signed: pick a positive direction.</p>
<h3>Kinetic energy</h3>
<p>In an <b>elastic</b> collision, kinetic energy is also conserved. In an <b>inelastic</b> collision some kinetic energy becomes thermal energy, sound and deformation. In a <b>perfectly inelastic</b> collision the objects stick together and move at the same final velocity, $v′ = frac{m_1v_1 + m_2v_2}{m_1 + m_2}$; this loses the most kinetic energy allowed by momentum conservation.</p>
<h3>The center of mass</h3>
<p>The triangle marks the center of mass. Because total momentum is $Mv_{cm}$ and doesn’t change, the center of mass moves at constant velocity before, during and after the collision. In the center-of-mass frame, an elastic collision simply reverses both velocities. The bounciness $e$ (coefficient of restitution) compares the speed of separation with the speed of approach: $e = 1$ elastic, $e = 0$ stuck.</p>`,
    eqs: [
      ['Σvec{p}_{before} = Σvec{p}_{after}', 'No external impulse.'],
      ['m_1v_1 + m_2v_2 = (m_1 + m_2)v′', 'Perfectly inelastic: they stick.'],
      ['frac{1}{2}m_1v_1^2 + frac{1}{2}m_2v_2^2 = frac{1}{2}m_1v_1′^2 + frac{1}{2}m_2v_2′^2', 'Elastic only.'],
      ['v_{cm} = frac{m_1v_1 + m_2v_2}{m_1 + m_2}', 'Constant throughout.'],
    ],
    tryThis: [
      'Elastic, equal masses, one cart at rest: what happens to the moving cart after the collision?',
      'Make cart 1 much heavier than cart 2, elastic. How fast does cart 2 leave compared with cart 1’s speed?',
      'Perfectly inelastic: what fraction of the kinetic energy is lost when equal carts collide, one at rest?',
      'Watch the center-of-mass triangle. Does it ever change speed?',
    ],
    quiz: [
      { q: 'A 2 kg cart at 3 m/s hits a 1 kg cart at rest and they stick. Their final speed is:', a: ['1 m/s', '1.5 m/s', '2 m/s', '3 m/s'], c: 2, why: '$v′ = (2·3 + 0)/3 = 2$ m/s.' },
      { q: 'In that collision, the kinetic energy lost is:', a: ['0 J', '3 J', '6 J', '9 J'], c: 1, why: 'Before: $frac{1}{2}(2)(9) = 9$ J. After: $frac{1}{2}(3)(4) = 6$ J. So 3 J is lost.' },
      { q: 'In every collision between two isolated objects:', a: ['kinetic energy is conserved', 'momentum is conserved', 'both are conserved', 'neither is conserved'], c: 1, why: 'Internal forces cancel in pairs, so total momentum is conserved. Kinetic energy is conserved only in elastic collisions.' },
    ],
    tips: [
      'Write momentum conservation with signed velocities and solve. Only add the energy equation if the collision is stated to be elastic.',
      'A ballistic pendulum is two steps: momentum conservation for the collision, then energy conservation for the swing.',
    ],
    sim(S) {
      const g2 = S.graph(190), W = 0.5, span = 5;
      let t, x1, x2, u1, u2, hit, hold, hist;
      const type = S.seg({ id: 'type', label: 'Collision', opts: [['el', 'Elastic'], ['in', 'Inelastic'], ['st', 'Perfectly inelastic']], value: 'el', on: () => { e.show(type.v === 'in'); reset(); } });
      const e = S.slider({ id: 'e', label: 'Bounciness $e$', min: 0.05, max: 0.95, step: 0.05, value: 0.5, fmt: (q) => q.toFixed(2), on: () => reset() });
      const m1 = S.slider({ id: 'm1', label: 'Mass $m_1$', min: 0.5, max: 5, step: 0.5, value: 2, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const m2 = S.slider({ id: 'm2', label: 'Mass $m_2$', min: 0.5, max: 5, step: 0.5, value: 1, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const v1 = S.slider({ id: 'v1', label: 'Velocity $v_1$', min: -3, max: 4, step: 0.5, value: 2, fmt: (q) => Lab.fix(q, 1, 'm/s'), on: () => reset() });
      const v2 = S.slider({ id: 'v2', label: 'Velocity $v_2$', min: -4, max: 3, step: 0.5, value: 0, fmt: (q) => Lab.fix(q, 1, 'm/s'), on: () => reset() });
      e.show(false);
      S.transport({ reset: () => reset(), resetLabel: 'Restart' });
      const rPb = S.readout('Total $p$ before'), rPa = S.readout('Total $p$ after'), rKb = S.readout('$K$ before'), rKa = S.readout('$K$ after'), rL = S.readout('$K$ lost'), rC = S.readout('$v_{cm}$');
      const ee = () => (type.v === 'el' ? 1 : type.v === 'st' ? 0 : e.v);
      const after = () => {
        const a = m1.v, b = m2.v, p = a * v1.v + b * v2.v, E = ee();
        return [(p + b * E * (v2.v - v1.v)) / (a + b), (p + a * E * (v1.v - v2.v)) / (a + b)];
      };
      const reset = () => { t = 0; x1 = -1.6; x2 = 0.4; u1 = v1.v; u2 = v2.v; hit = false; hold = 0; hist = []; };
      reset();
      S.step = (dt) => {
        if (t > span) { if ((hold += dt) > 1) reset(); return; }
        const h = dt * 0.8;
        t += h;
        x1 += u1 * h; x2 += u2 * h;
        if (!hit && x2 - x1 <= W && u1 > u2) { [u1, u2] = after(); hit = true; const ov = W - (x2 - x1); x1 -= ov / 2; x2 += ov / 2; }
        if (hit && type.v === 'st') x2 = x1 + W;
        hist.push([t, m1.v * u1, m2.v * u2]);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        const fr = P.frame(o, -3.2, 3.2, -0.9, 1.3, 12), ty = fr.y(0);
        D.ground(ctx, 0, ty, o.W, ty, C.rope);
        const cart = (x, m, u, lab, col, arrow = true) => {
          const X = fr.x(x), h = (0.18 + 0.05 * m) * fr.s;
          D.block(ctx, X, ty - h / 2 - 7, W * fr.s, h, 0, col, lab, { size: 12 });
          D.circle(ctx, X - W * fr.s * 0.28, ty - 5, 5, C.rope); D.circle(ctx, X + W * fr.s * 0.28, ty - 5, 5, C.rope);
          if (arrow && Math.abs(u) > 0.01) D.vec(ctx, X, ty - h - 26, u * 22, 0, C.vel, `${Lab.fix(u, 2)} m/s`, { w: 2.4, off: 34 });
        };
        cart(x1, m1.v, u1, `${m1.v} kg`, C.obj);
        cart(x2, m2.v, u2, `${m2.v} kg`, Lab.rgba(C.cut, 0.55), !(hit && type.v === 'st')); // stuck carts share one arrow
        const xc = (m1.v * x1 + m2.v * x2) / (m1.v + m2.v), Xc = fr.x(xc);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(Xc, ty + 6); ctx.lineTo(Xc - 8, ty + 20); ctx.lineTo(Xc + 8, ty + 20); ctx.closePath(); ctx.fill();
        D.text(ctx, 'center of mass', Xc, ty + 32, { size: 11, col: C.mut, align: 'center' });
        if (v1.v <= v2.v) D.text(ctx, 'These carts never meet: cart 1 is not catching up with cart 2.', 14, 18, { size: 12, col: C.bad, weight: 600 });
        // momentum vs time and energy bars
        const gc = S.begin(g2), bw = Math.min(210, g2.W * 0.36), pmax = P.nice(Math.max(1, ...hist.map((r) => Math.max(Math.abs(r[1]), Math.abs(r[2]), Math.abs(r[1] + r[2])))) * 1.15);
        D.plot(gc, { x: 52, y: 30, w: g2.W - bw - 90, h: g2.H - 56 }, { xmin: 0, xmax: span, ymin: -pmax, ymax: pmax, series: [{ pts: hist.map((r) => [r[0], r[1]]), col: C.obj }, { pts: hist.map((r) => [r[0], r[2]]), col: C.cut }, { pts: hist.map((r) => [r[0], r[1] + r[2]]), col: C.ink, w: 2.6 }], yl: ['p (kg·m/s): cart 1, cart 2, total (thick)', 'p (kg·m/s), total thick', 'p (kg·m/s)'], xl: 't (s)' });
        const [a1, a2] = after(), Kb = 0.5 * m1.v * v1.v ** 2 + 0.5 * m2.v * v2.v ** 2, Ka = 0.5 * m1.v * a1 ** 2 + 0.5 * m2.v * a2 ** 2;
        const meet = v1.v > v2.v;
        D.fit(gc, ['Kinetic energy (J)', 'K (J)'], g2.W - bw - 10, 18, bw, { size: 13, weight: 600 });
        D.bars(gc, { x: g2.W - bw - 10, y: 30, w: bw, h: g2.H - 40 }, [
          { label: 'before', v: Kb, col: C.vel, txt: Lab.fix(Kb, 2) },
          { label: 'after', v: meet ? Ka : Kb, col: Lab.rgba(C.vel, 0.6), txt: Lab.fix(meet ? Ka : Kb, 2) },
          { label: 'lost', v: meet ? Kb - Ka : 0, col: C.force, txt: Lab.fix(meet ? Kb - Ka : 0, 2) },
        ], Math.max(Kb, 0.1) * 1.15);
        const pb = m1.v * v1.v + m2.v * v2.v;
        rPb(Lab.fix(pb, 2, 'kg·m/s')); rPa(Lab.fix(meet ? m1.v * a1 + m2.v * a2 : pb, 2, 'kg·m/s'));
        rKb(Lab.fix(Kb, 2, 'J')); rKa(Lab.fix(meet ? Ka : Kb, 2, 'J'));
        rL(meet && Kb > 0 ? `${Lab.fix(Kb - Ka, 2, 'J')} (${Math.round((100 * (Kb - Ka)) / Kb)}%)` : '0 J');
        rC(Lab.fix(pb / (m1.v + m2.v), 2, 'm/s'));
      };
    },
  });
})();
