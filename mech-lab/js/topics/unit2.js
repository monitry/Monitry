/* Unit 2: Force and translational dynamics — forces, connected, com, drag, circular. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'forces',
    unit: 2,
    title: 'Forces and friction on an incline',
    short: 'Free-body diagrams, Newton’s second law, static and kinetic friction.',
    lede: 'A block sits on a ramp. Change the angle, the friction and a push along the ramp, and watch the free-body diagram decide whether the block stays put or slides.',
    lesson: `
<p>Newton’s second law says the <b>net</b> force on an object equals its mass times its acceleration, $Σvec{F} = mvec{a}$. To use it, draw a <b>free-body diagram</b>: one arrow for each force acting on the object, from the object’s centre. Then pick axes. On a ramp, tilt them: one axis along the surface, one perpendicular.</p>
<p>Gravity $mg$ points straight down, so it has a component $mg~sinθ$ down the slope and $mg~cosθ$ into the surface. The <b>normal force</b> is perpendicular to the surface. Nothing accelerates perpendicular to the ramp, so here $N = mg~cosθ$. That isn’t a general rule: a push into the ramp or a curved path changes it.</p>
<h3>Friction</h3>
<p><b>Static friction</b> acts when the surfaces are not sliding. It takes whatever value is needed to prevent sliding, up to a maximum: $f_s ≤ μ_sN$. <b>Kinetic friction</b> acts while sliding, has the fixed size $f_k = μ_kN$, and points opposite the motion. Usually $μ_k < μ_s$, which is why something is harder to start moving than to keep moving.</p>
<p>A block with no push stays at rest on a ramp as long as $tanθ ≤ μ_s$. The graph shows friction as the push changes: it follows the push exactly while static, then drops to $μ_kN$ once the block breaks free.</p>`,
    eqs: [
      ['Σvec{F} = mvec{a}', 'Newton’s second law: net force, not any single force.'],
      ['f_s ≤ μ_sN', 'Static friction: up to a maximum.'],
      ['f_k = μ_kN', 'Kinetic friction: opposite the sliding.'],
      ['N = mg~cosθ', 'On a ramp with no other perpendicular forces.'],
      ['a = g(sinθ - μ_k~cosθ)', 'Sliding down a ramp with no push.'],
    ],
    tryThis: [
      'Set the push to zero and raise the angle slowly. At what angle does the block start to slide? Check $tanθ = μ_s$.',
      'With the block at rest, change the push. Watch the friction arrow change size and even flip direction.',
      'Push hard enough to start the block moving up the ramp. What happens to the friction force the moment it starts sliding?',
      'Turn on the components of gravity. Which component does the normal force balance?',
    ],
    quiz: [
      { q: 'A 5 kg box rests on a ramp at 30° without sliding. The friction force on it is:', a: ['0 N', '24.5 N up the ramp', '42.4 N up the ramp', '$μ_sN$'], c: 1, why: 'At rest the net force is zero, so static friction balances the down-slope component: $f = mg~sin30° = 5(9.8)(0.5) = 24.5$ N. It equals $μ_sN$ only at the point of slipping.' },
      { q: 'A block slides down a ramp at constant velocity. The coefficient of kinetic friction is:', a: ['$sinθ$', '$cosθ$', '$tanθ$', 'impossible to tell'], c: 2, why: 'Constant velocity means zero net force: $mg~sinθ = μ_kmg~cosθ$, so $μ_k = tanθ$.' },
      { q: 'The normal force on a block on a ramp is always equal to $mg~cosθ$.', a: ['true', 'false: it depends on the other forces and the motion'], c: 1, why: 'The normal force is whatever keeps the block from moving into the surface. Pushing into the ramp, or a curved surface, changes it.' },
    ],
    tips: [
      'Draw forces from the centre of the object and label each one by type (gravity, normal, friction, tension). Never put “ma” on a free-body diagram.',
      'Only use $f = μN$ when the object is sliding, or exactly at the point of slipping.',
    ],
    sim(S) {
      const g2 = S.graph(170), Lr = 4, bw = 0.55, bh = 0.34;
      let s = 2, v = 0;
      const th = S.slider({ id: 'th', label: 'Ramp angle $θ$', min: 0, max: 60, step: 1, value: 20, fmt: (x) => `${x}°`, on: () => (v = 0) });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 1, max: 10, step: 0.5, value: 4, fmt: (x) => Lab.fix(x, 1, 'kg') });
      const ms = S.slider({ id: 'ms', label: 'Static coefficient $μ_s$', min: 0, max: 1, step: 0.05, value: 0.5, fmt: (x) => x.toFixed(2) });
      const mk = S.slider({ id: 'mk', label: 'Kinetic coefficient $μ_k$', min: 0, max: 1, step: 0.05, value: 0.3, fmt: (x) => x.toFixed(2) });
      const Pf = S.slider({ id: 'P', label: 'Push along ramp (+ = up)', min: -40, max: 40, step: 1, value: 0, fmt: (x) => `${x} N` });
      const comp = S.check({ id: 'comp', label: 'Show components of gravity', value: false });
      S.transport({ reset: () => { s = 2; v = 0; }, resetLabel: 'Put block back' });
      S.note('The kinetic coefficient is capped at the static one. The block is put back in the middle if it reaches either end.');
      const rN = S.readout('Normal force $N$'), rF = S.readout('Friction $f$'), rM = S.readout('Max static $μ_sN$'), rNet = S.readout('Net force'), rA = S.readout('Acceleration'), rSt = S.readout('State');
      const forces = () => {
        const a = th.v * P.deg, M = m.v, N = M * g * Math.cos(a), other = Pf.v - M * g * Math.sin(a), muk = Math.min(mk.v, ms.v);
        if (Math.abs(v) < 1e-6) {
          if (Math.abs(other) <= ms.v * N + 1e-9) return { N, f: -other, kind: 'static', net: 0 };
          const f = -Math.sign(other) * muk * N;
          return { N, f, kind: 'kinetic', net: other + f };
        }
        const f = -Math.sign(v) * muk * N;
        return { N, f, kind: 'kinetic', net: other + f };
      };
      S.step = (dt) => {
        const F = forces(), a = F.net / m.v, nv = v + a * dt;
        if (v !== 0 && Math.sign(nv) !== Math.sign(v)) v = 0; // stopped: static friction takes over next step
        else v = nv;
        s += v * dt;
        if (s < bw / 2 + 0.05 || s > Lr - bw / 2 - 0.05) { s = 2; v = 0; }
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, a = th.v * P.deg, F = forces();
        const fr = P.frame(o, -0.6, Lr + 0.6, -0.5, 3.7, 20);
        const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
        // ramp
        ctx.fillStyle = Lab.rgba(C.mut, 0.16);
        ctx.beginPath(); ctx.moveTo(fr.x(0), fr.y(0)); ctx.lineTo(fr.x(Lr * ux), fr.y(0)); ctx.lineTo(fr.x(Lr * ux), fr.y(Lr * uy)); ctx.closePath(); ctx.fill();
        D.ground(ctx, fr.x(-0.5), fr.y(0), fr.x(Lr * ux + 0.5), fr.y(0), C.rope);
        D.line(ctx, fr.x(0), fr.y(0), fr.x(Lr * ux), fr.y(Lr * uy), C.rope, 2.5);
        if (th.v > 0) { ctx.strokeStyle = C.mut; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(fr.x(0), fr.y(0), 46, -a, 0); ctx.stroke(); D.text(ctx, `${th.v}°`, fr.x(0) + 54, fr.y(0) - 10, { size: 12, col: C.mut }); }
        // block
        const cxw = s * ux + nx * bh / 2, cyw = s * uy + ny * bh / 2, cx = fr.x(cxw), cy = fr.y(cyw);
        D.block(ctx, cx, cy, bw * fr.s, bh * fr.s, a, C.obj, `${m.v} kg`, { size: 12 });
        // free-body diagram (pixels per newton)
        const W = m.v * g, sc = 95 / Math.max(W, Math.abs(Pf.v), 1);
        D.vec(ctx, cx, cy, 0, W * sc, C.force, 'mg');
        D.vec(ctx, cx, cy, nx * F.N * sc, -ny * F.N * sc, C.force, 'N');
        if (Math.abs(F.f) > 0.01) D.vec(ctx, cx + nx * -8, cy + ny * 8, ux * F.f * sc, -uy * F.f * sc, C.force, F.kind === 'static' ? 'fₛ' : 'fₖ', { w: 2.2 });
        if (Math.abs(Pf.v) > 0.01) D.vec(ctx, cx - nx * -8, cy - ny * 8, ux * Pf.v * sc, -uy * Pf.v * sc, C.cut, 'push', { w: 2.2 });
        if (comp.v) {
          const sn = W * Math.sin(a) * sc, cs = W * Math.cos(a) * sc;
          D.vec(ctx, cx, cy, -ux * sn, uy * sn, Lab.rgba(C.force, 0.5), 'mg sinθ', { w: 1.8, off: 22 });
          D.vec(ctx, cx, cy, -nx * cs, ny * cs, Lab.rgba(C.force, 0.5), 'mg cosθ', { w: 1.8, off: 18 });
        }
        if (Math.abs(F.net) > 0.01) D.vec(ctx, cx, cy - 46, ux * (F.net / m.v) * 18, -uy * (F.net / m.v) * 18, C.acc, 'a', { w: 2.2 });
        // friction vs push graph, block starting at rest
        const gc = S.begin(g2), N = F.N, muk = Math.min(mk.v, ms.v), pts = [];
        const fOf = (p) => { const oth = p - m.v * g * Math.sin(a); return Math.abs(oth) <= ms.v * N ? -oth : -Math.sign(oth) * muk * N; };
        for (let p = -40; p <= 40; p += 0.25) pts.push([p, fOf(p)]);
        const lim = P.nice(Math.max(...pts.map((q) => Math.abs(q[1])), 5) * 1.15);
        D.plot(gc, { x: 48, y: 30, w: g2.W - 66, h: g2.H - 56 }, { xmin: -40, xmax: 40, ymin: -lim, ymax: lim, series: [{ pts, col: C.force }], hmarks: [{ y: ms.v * N, label: 'μₛN' }, { y: -ms.v * N }], dots: [{ x: Pf.v, y: fOf(Pf.v), col: C.force }], yl: ['Friction (+ = up the ramp) for a block starting at rest, N', 'Friction (N), + = up the ramp', 'Friction (N)'], xl: 'push (N)' });
        rN(Lab.fix(F.N, 1, 'N'));
        rF(`${Lab.fix(Math.abs(F.f), 1, 'N')} ${F.kind}`);
        rM(Lab.fix(ms.v * F.N, 1, 'N'));
        rNet(Lab.fix(F.net, 1, 'N'));
        rA(Lab.fix(F.net / m.v, 2, 'm/s²'));
        rSt(Math.abs(v) < 1e-6 && F.kind === 'static' ? 'at rest' : (v || F.net) > 0 ? 'sliding up' : 'sliding down');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'connected',
    unit: 2,
    title: 'Connected objects and tension',
    short: 'Two masses joined by a string over a pulley.',
    lede: 'Two blocks are tied together by a light string over a frictionless pulley. Change the masses and the friction and compare the tension with the hanging block’s weight.',
    lesson: `
<p>Objects joined by a taut string move together, so they share the same <b>size</b> of acceleration. An ideal (massless) string pulls with the same tension $T$ on both ends, and an ideal pulley only changes the string’s direction.</p>
<p>Two ways to solve these problems:</p>
<p><b>Treat the pair as one system.</b> Tension is internal and cancels. For a block on a table pulled by a hanging block, the only external forces along the motion are the hanging weight and friction: $(m_1 + m_2)a = m_2g - μ_km_1g$.</p>
<p><b>Write Newton’s second law for each block</b>, choosing positive in the direction each one actually moves. Hanging block: $m_2g - T = m_2a$. Table block: $T - μ_km_1g = m_1a$. Adding them gives the system equation, and either one then gives $T$.</p>
<h3>Tension is not the hanging weight</h3>
<p>If the hanging block accelerates downward, the net force on it is downward, so $T < m_2g$. Only when nothing accelerates does $T = m_2g$. For the Atwood machine (two hanging blocks), $a = frac{(m_2 - m_1)g}{m_1 + m_2}$ and $T = frac{2m_1m_2g}{m_1 + m_2}$, which always lies between the two weights.</p>`,
    eqs: [
      ['a = frac{m_2g - μ_km_1g}{m_1 + m_2}', 'Table block $m_1$, hanging block $m_2$.'],
      ['T = m_2(g - a)', 'From the hanging block’s own equation.'],
      ['a = frac{(m_2 - m_1)g}{m_1 + m_2}', 'Atwood machine.'],
      ['T = frac{2m_1m_2g}{m_1 + m_2}', 'Atwood machine tension.'],
    ],
    tryThis: [
      'Table mode with no friction: compare the tension with the hanging weight $m_2g$. Which is bigger, and why?',
      'Raise the friction until the blocks don’t move. What is the tension now?',
      'Atwood mode: set equal masses. What is the acceleration? Give one block a little more mass.',
      'Atwood mode: make $m_2$ very large compared with $m_1$. What do $a$ and $T$ approach?',
    ],
    quiz: [
      { q: 'A 3 kg block on a frictionless table is pulled by a 1 kg hanging block. The acceleration is:', a: ['9.8 m/s²', '3.3 m/s²', '2.45 m/s²', '1.0 m/s²'], c: 2, why: '$a = m_2g/(m_1 + m_2) = 9.8/4 = 2.45$ m/s².' },
      { q: 'In that same system, the tension in the string is:', a: ['9.8 N', '7.35 N', '2.45 N', '29.4 N'], c: 1, why: '$T = m_2(g - a) = 1(9.8 - 2.45) = 7.35$ N, less than the hanging weight because the hanging block accelerates downward.' },
      { q: 'An Atwood machine has masses 2 kg and 3 kg. The tension is:', a: ['less than 19.6 N', 'between 19.6 N and 29.4 N', 'more than 29.4 N', 'exactly 24.5 N'], c: 1, why: '$T = 2(2)(3)(9.8)/5 = 23.5$ N. The lighter block accelerates up (so $T > m_1g$) and the heavier one down (so $T < m_2g$).' },
    ],
    tips: [
      'Choose a positive direction for each block that follows the string, so all the accelerations are the same positive number.',
      'Say explicitly that the string and pulley are ideal. A pulley with mass has different tensions on each side (Unit 5).',
    ],
    sim(S) {
      let d = 0, vv = 0;
      const mode = S.seg({ id: 'mode', label: 'Setup', opts: [['table', 'Block on a table'], ['atwood', 'Atwood machine']], value: 'table', on: () => { reset(); mu.show(mode.v === 'table'); } });
      const m1 = S.slider({ id: 'm1', label: 'Mass $m_1$', min: 0.5, max: 10, step: 0.5, value: 4, fmt: (x) => Lab.fix(x, 1, 'kg'), on: () => reset() });
      const m2 = S.slider({ id: 'm2', label: 'Mass $m_2$', min: 0.5, max: 10, step: 0.5, value: 2, fmt: (x) => Lab.fix(x, 1, 'kg'), on: () => reset() });
      const mu = S.slider({ id: 'mu', label: 'Friction coefficient $μ$', min: 0, max: 0.8, step: 0.05, value: 0.2, fmt: (x) => x.toFixed(2), on: () => reset() });
      S.transport({ reset: () => reset(), resetLabel: 'Reset' });
      S.note('Ideal string and pulley. For the table, static and kinetic coefficients are taken as equal.');
      const rA = S.readout('Acceleration $a$'), rT = S.readout('Tension $T$'), rW = S.readout('Weight $m_2g$'), rF = S.readout('Friction on $m_1$');
      const reset = () => { d = 0; vv = 0; };
      const solve = () => {
        const a1 = m1.v, a2 = m2.v;
        if (mode.v === 'atwood') { const a = ((a2 - a1) * g) / (a1 + a2); return { a, T: (2 * a1 * a2 * g) / (a1 + a2), f: 0 }; }
        const drive = a2 * g, fmax = mu.v * a1 * g;
        if (drive <= fmax) return { a: 0, T: drive, f: drive };
        const a = (drive - fmax) / (a1 + a2);
        return { a, T: a2 * (g - a), f: fmax };
      };
      S.step = (dt) => { const { a } = solve(); vv += a * dt; d += vv * dt; if (Math.abs(d) > (mode.v === 'atwood' ? 0.85 : 1.1)) reset(); };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, sol = solve(), sz = (mm) => 0.28 + 0.07 * Math.sqrt(mm);
        const fr = P.frame(o, -2.6, 2.6, -2.1, 1.3, 16), sc = 70 / Math.max(m1.v * g, m2.v * g);
        const rr = 0.16;
        if (mode.v === 'table') {
          const s1 = sz(m1.v), px = 0.95, py = s1 / 2 - rr; // pulley top level with the block's centre: horizontal string
          ctx.fillStyle = Lab.rgba(C.mut, 0.16); ctx.fillRect(fr.x(-2.6), fr.y(0), fr.x(0.9) - fr.x(-2.6), fr.y(-2.1) - fr.y(0));
          D.ground(ctx, fr.x(-2.6), fr.y(0), fr.x(0.9), fr.y(0), C.rope);
          const x1 = -1.2 + d, s2 = sz(m2.v), y2 = py - 0.5 - d;
          D.line(ctx, fr.x(x1 + s1 / 2), fr.y(s1 / 2), fr.x(px), fr.y(py + rr), C.rope, 2);
          D.line(ctx, fr.x(0.9), fr.y(0), fr.x(px), fr.y(py), C.rope, 3);
          D.line(ctx, fr.x(px + rr), fr.y(py), fr.x(px + rr), fr.y(y2 + s2 / 2), C.rope, 2);
          D.pulley(ctx, fr.x(px), fr.y(py), rr * fr.s, -d / rr);
          const b1x = fr.x(x1), b1y = fr.y(s1 / 2), b2x = fr.x(px + rr), b2y = fr.y(y2);
          D.block(ctx, b1x, b1y, s1 * fr.s, s1 * fr.s, 0, C.obj, 'm₁');
          D.block(ctx, b2x, b2y, s2 * fr.s, s2 * fr.s, 0, C.obj, 'm₂');
          D.vec(ctx, b1x, b1y, sol.T * sc, 0, C.force, 'T');
          if (sol.f > 0.01) D.vec(ctx, b1x, b1y + 6, -sol.f * sc, 0, C.force, 'f', { w: 2 });
          D.vec(ctx, b1x - 10, b1y, 0, m1.v * g * sc, C.force, 'm₁g', { w: 2 });
          D.vec(ctx, b1x - 10, b1y, 0, -m1.v * g * sc, C.force, 'N', { w: 2 });
          D.vec(ctx, b2x, b2y, 0, -sol.T * sc, C.force, 'T');
          D.vec(ctx, b2x, b2y, 0, m2.v * g * sc, C.force, 'm₂g');
          if (sol.a > 0.01) { D.vec(ctx, b1x, b1y - s1 * fr.s / 2 - 16, sol.a * 9, 0, C.acc, 'a', { w: 2 }); D.vec(ctx, b2x + s2 * fr.s / 2 + 18, b2y, 0, sol.a * 9, C.acc, 'a', { w: 2 }); }
        } else {
          const py = 0.9;
          D.line(ctx, fr.x(0), fr.y(1.3), fr.x(0), fr.y(py), C.rope, 3);
          const s1 = sz(m1.v), s2 = sz(m2.v), y1 = -0.6 + d, y2 = -0.6 - d, R = Math.max(s1, s2) / 2 + 0.12; // wide pulley so the blocks clear each other
          D.line(ctx, fr.x(-R), fr.y(py), fr.x(-R), fr.y(y1 + s1 / 2), C.rope, 2);
          D.line(ctx, fr.x(R), fr.y(py), fr.x(R), fr.y(y2 + s2 / 2), C.rope, 2);
          D.pulley(ctx, fr.x(0), fr.y(py), R * fr.s, d / R);
          const b1x = fr.x(-R), b1y = fr.y(y1), b2x = fr.x(R), b2y = fr.y(y2);
          D.block(ctx, b1x, b1y, s1 * fr.s, s1 * fr.s, 0, C.obj, 'm₁');
          D.block(ctx, b2x, b2y, s2 * fr.s, s2 * fr.s, 0, C.obj, 'm₂');
          D.vec(ctx, b1x - 4, b1y, 0, -sol.T * sc, C.force, 'T', { lx: -8 });
          D.vec(ctx, b1x - 4, b1y, 0, m1.v * g * sc, C.force, 'm₁g', { lx: -10 });
          D.vec(ctx, b2x + 4, b2y, 0, -sol.T * sc, C.force, 'T', { lx: 8 });
          D.vec(ctx, b2x + 4, b2y, 0, m2.v * g * sc, C.force, 'm₂g', { lx: 10 });
          if (Math.abs(sol.a) > 0.01) {
            D.vec(ctx, b1x - s1 * fr.s / 2 - 22, b1y, 0, -sol.a * 9, C.acc, 'a', { w: 2 });
            D.vec(ctx, b2x + s2 * fr.s / 2 + 22, b2y, 0, sol.a * 9, C.acc, 'a', { w: 2 });
          }
        }
        rA(Lab.fix(Math.abs(sol.a), 2, 'm/s²'));
        rT(Lab.fix(sol.T, 2, 'N'));
        rW(Lab.fix(m2.v * g, 2, 'N'));
        rF(mode.v === 'table' ? `${Lab.fix(sol.f, 2, 'N')}${sol.a === 0 ? ' static' : ''}` : 'none');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'com',
    unit: 2,
    title: 'Center of mass',
    short: 'Mass-weighted average position, for points and for rods with varying density.',
    lede: 'Drag point masses around and watch the centre of mass follow. Then make a rod that gets denser toward one end and find its balance point with an integral.',
    lesson: `
<p>A system of objects responds to external forces as if all its mass were at one point, the <b>center of mass</b>. Its position is the mass-weighted average of the positions:</p>
<p style="text-align:center">$x_{cm} = frac{Σm_ix_i}{Σm_i}$, and the same for $y$.</p>
<p>Heavier objects pull the center of mass toward themselves. It does not have to be inside any object: the center of mass of a ring is at its empty center.</p>
<h3>Continuous objects</h3>
<p>For a rod, slice it into pieces of length $dx$ and mass $dm = λ(x)~dx$, where $λ$ is the linear mass density (kg/m). The sums become integrals: $M = ∫λ~dx$ and $x_{cm} = frac{1}{M}∫xλ~dx$. A uniform rod balances at its middle. A rod with $λ = λ_0(1 + kx/L)$ balances closer to its heavy end.</p>
<h3>Why it matters</h3>
<p>Newton’s second law for a whole system is $Σvec{F}_{ext} = Mvec{a}_{cm}$. Internal forces between the parts cancel in pairs (Newton’s third law), so they can’t change how the center of mass moves. If no external force acts, the center of mass keeps moving at constant velocity, however the pieces push on each other.</p>`,
    eqs: [
      ['x_{cm} = frac{Σm_ix_i}{Σm_i}', 'Discrete masses.'],
      ['x_{cm} = frac{1}{M}∫x~dm', 'Continuous object, $dm = λ~dx$.'],
      ['M = ∫_0^L λ(x)~dx', 'Total mass from the density.'],
      ['Σvec{F}_{ext} = Mvec{a}_{cm}', 'The system moves like one particle at the center of mass.'],
    ],
    tryThis: [
      'Make one mass much heavier than the others. Where does the center of mass go?',
      'Place two equal masses and drag a third. Can you put the center of mass outside all three masses?',
      'Rod mode: set $k = 0$, then increase it. Which way does the balance point move, and does it ever reach the end?',
      'Compare the linear and quadratic density profiles at the same $k$. Which pushes the center of mass further, and why?',
    ],
    quiz: [
      { q: 'A 2 kg mass at $x = 0$ and a 6 kg mass at $x = 4$ m. The center of mass is at:', a: ['1 m', '2 m', '3 m', '3.5 m'], c: 2, why: '$x_{cm} = (2·0 + 6·4)/8 = 3$ m, closer to the heavier mass.' },
      { q: 'A rod of length $L$ has density $λ = cx$. Its center of mass is at:', a: ['$L/2$', '$L/3$', '$2L/3$', '$3L/4$'], c: 2, why: '$M = cL^2/2$ and $∫x~dm = cL^3/3$, so $x_{cm} = (cL^3/3)/(cL^2/2) = 2L/3$.' },
      { q: 'A firework explodes in mid-air. Right after the explosion, its center of mass:', a: ['stops', 'continues on the original parabola', 'moves straight down', 'moves faster'], c: 1, why: 'The explosion forces are internal. The only external force is still gravity, so the center of mass keeps following the same path.' },
    ],
    tips: [
      'For a continuous object, always write $dm$ in terms of $dx$ first, and integrate over the object’s length.',
      'Use symmetry: a uniform object’s center of mass lies on every axis of symmetry.',
    ],
    sim(S) {
      const pts = [{ x: -2.2, y: 0.9, m: 2 }, { x: 1.6, y: 1.4, m: 5 }, { x: 0.4, y: -1.3, m: 3 }];
      let sel = 1;
      const mode = S.seg({ id: 'mode', label: 'Object', opts: [['pts', 'Point masses'], ['rod', 'Non-uniform rod']], value: 'pts', on: () => vis() });
      const mS = S.slider({ id: 'm', label: 'Selected mass', min: 0.5, max: 10, step: 0.5, value: pts[sel].m, fmt: (x) => Lab.fix(x, 1, 'kg'), on: (x) => (pts[sel].m = x) });
      const prof = S.seg({ id: 'prof', label: 'Density $λ(x)$', opts: [['lin', '$λ_0(1 + kx/L)$'], ['quad', '$λ_0(1 + kx^2/L^2)$']], value: 'lin' });
      const kS = S.slider({ id: 'k', label: 'Density increase $k$', min: 0, max: 8, step: 0.25, value: 3, fmt: (x) => x.toFixed(2) });
      const nS = S.slider({ id: 'n', label: 'Slices drawn', min: 4, max: 40, step: 1, value: 16, fmt: (x) => String(x) });
      const tip = S.note('Drag the masses. Click one to select it.');
      const vis = () => { const p = mode.v === 'pts'; mS.show(p); tip.hidden = !p; prof.show(!p); kS.show(!p); nS.show(!p); };
      vis();
      const r1 = S.readout('Total mass $M$'), r2 = S.readout('$x_{cm}$'), r3 = S.readout('$y_{cm}$');
      const v = S.view(7, 4.4);
      S.pointer({
        down(px, py) {
          if (mode.v !== 'pts') return null;
          let best = -1, bd = 30;
          pts.forEach((p, i) => { const d = Math.hypot(v.x(p.x) - px, v.y(p.y) - py); if (d < bd) { bd = d; best = i; } });
          if (best < 0) return null;
          sel = best; mS.set(pts[sel].m);
          return pts[best];
        },
        move(p, px, py) { p.x = Lab.clamp(v.wx(px), -3.2, 3.2); p.y = Lab.clamp(v.wy(py), -1.9, 1.9); },
        hover(px, py) { return mode.v === 'pts' && pts.some((p) => Math.hypot(v.x(p.x) - px, v.y(p.y) - py) < 30); },
      });
      const L = 4;
      const lam = (x) => (prof.v === 'lin' ? 1 + (kS.v * x) / L : 1 + (kS.v * x * x) / (L * L));
      const rodCM = () => {
        const k = kS.v;
        return prof.v === 'lin' ? { M: L * (1 + k / 2), x: (L * (0.5 + k / 3)) / (1 + k / 2) } : { M: L * (1 + k / 3), x: (L * (0.5 + k / 4)) / (1 + k / 3) };
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.5, C.grid, v.ox, v.oy);
        if (mode.v === 'pts') {
          const M = pts.reduce((a, p) => a + p.m, 0), xc = pts.reduce((a, p) => a + p.m * p.x, 0) / M, yc = pts.reduce((a, p) => a + p.m * p.y, 0) / M;
          for (const p of pts) D.line(ctx, v.x(p.x), v.y(p.y), v.x(xc), v.y(yc), Lab.rgba(C.mut, 0.4), 1, [4, 4]);
          pts.forEach((p, i) => {
            const r = 9 + 3.2 * Math.sqrt(p.m);
            if (i === sel) D.circle(ctx, v.x(p.x), v.y(p.y), r + 5, null, C.cut, 2.5);
            D.circle(ctx, v.x(p.x), v.y(p.y), r, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
            D.text(ctx, `${p.m} kg`, v.x(p.x), v.y(p.y) + r + 13, { size: 12, align: 'center', col: C.mut, halo: C.stage });
          });
          const X = v.x(xc), Y = v.y(yc);
          D.circle(ctx, X, Y, 11, C.stage, C.ink, 2);
          ctx.fillStyle = C.ink;
          ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, 11, -Math.PI / 2, 0); ctx.lineTo(X, Y); ctx.arc(X, Y, 11, Math.PI / 2, Math.PI); ctx.fill();
          D.text(ctx, 'center of mass', X + 16, Y - 14, { size: 12, weight: 600, halo: C.stage });
          r1(Lab.fix(M, 1, 'kg')); r2(Lab.fix(xc, 2, 'm')); r3(Lab.fix(yc, 2, 'm'));
        } else {
          const x0 = v.x(-L / 2), y0 = v.y(0.5), hh = 0.34 * v.s, lmax = lam(L), n = nS.v;
          for (let i = 0; i < n; i++) {
            const xa = (i / n) * L, xb = ((i + 1) / n) * L, dens = lam((xa + xb) / 2) / lmax;
            ctx.fillStyle = Lab.rgba(C.obj, 0.18 + 0.82 * dens);
            ctx.fillRect(x0 + xa * v.s, y0 - hh / 2, (xb - xa) * v.s - 1, hh);
          }
          ctx.strokeStyle = Lab.rgba(C.ink, 0.5); ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0 - hh / 2, L * v.s, hh);
          const cm = rodCM(), X = x0 + cm.x * v.s;
          // fulcrum under the balance point
          ctx.fillStyle = C.rope; ctx.beginPath(); ctx.moveTo(X, y0 + hh / 2); ctx.lineTo(X - 16, y0 + hh / 2 + 26); ctx.lineTo(X + 16, y0 + hh / 2 + 26); ctx.closePath(); ctx.fill();
          D.text(ctx, `balances at x = ${Lab.fix(cm.x, 2, 'm')}`, X, y0 - hh / 2 - 14, { size: 12, weight: 600, align: 'center', halo: C.stage });
          D.line(ctx, x0 + (L / 2) * v.s, y0 - hh / 2 - 4, x0 + (L / 2) * v.s, y0 + hh / 2 + 4, C.mut, 1, [3, 3]);
          // density graph under the rod
          const gy = v.y(-1.7), gh = v.s * 1.4, pts2 = [];
          for (let i = 0; i <= 80; i++) { const x = (i / 80) * L; pts2.push([x0 + x * v.s, gy - (lam(x) / lmax) * gh * 0.9]); }
          D.line(ctx, x0, gy, x0 + L * v.s, gy, C.mut, 1.2);
          D.line(ctx, x0, gy, x0, gy - gh, C.mut, 1.2);
          ctx.fillStyle = Lab.rgba(C.obj, 0.18);
          ctx.beginPath(); ctx.moveTo(x0, gy); pts2.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(x0 + L * v.s, gy); ctx.closePath(); ctx.fill();
          D.poly(ctx, pts2, C.obj, 2.2);
          D.text(ctx, 'λ(x): area = mass', x0 + 6, gy - gh + 4, { size: 12, weight: 600 });
          D.text(ctx, 'x = 0', x0, gy + 12, { size: 11, col: C.mut, align: 'center' });
          D.text(ctx, `x = L = ${L} m`, x0 + L * v.s, gy + 12, { size: 11, col: C.mut, align: 'center' });
          D.line(ctx, X, gy, X, gy - gh, C.ink, 1.2, [4, 4]);
          r1(`${Lab.fix(cm.M, 2, 'kg')} (λ₀ = 1 kg/m)`); r2(Lab.fix(cm.x, 3, 'm')); r3('0 m');
        }
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'drag',
    unit: 2,
    title: 'Resistive forces and terminal velocity',
    short: 'Drag proportional to speed gives exponential approach to terminal velocity.',
    lede: 'An object falls with a drag force $F = -bv$. As it speeds up, drag grows until it balances the weight. The graph shows the exponential approach to terminal velocity.',
    lesson: `
<p>Moving through air or water, an object feels a <b>resistive force</b> opposite its velocity. At low speeds it is roughly proportional to speed, $vec{F}_r = -bvec{v}$, where $b$ depends on the object’s size and shape and the fluid.</p>
<p>For a falling object (down positive), Newton’s second law is $mg - bv = m~dv/dt$. At first $v = 0$, there is no drag and $a = g$. As $v$ grows, drag grows and the acceleration shrinks. Once drag equals the weight, the net force is zero and the speed stays at the <b>terminal velocity</b>:</p>
<p style="text-align:center">$v_T = frac{mg}{b}$</p>
<h3>Solving the differential equation</h3>
<p>Separate variables and integrate from $v = 0$ at $t = 0$:
$v(t) = v_T(1 - e^{-t/τ})$ with time constant $τ = m/b$. After one $τ$ the speed reaches 63% of $v_T$; after $5τ$ it is over 99%. The acceleration is $a = g~e^{-t/τ}$, the slope of the $v$–$t$ graph.</p>
<p>An object thrown down faster than $v_T$ slows down toward $v_T$, and one coasting horizontally (no gravity along its motion) slows as $v = v_0e^{-t/τ}$. The terminal velocity doesn’t depend on where you start.</p>`,
    eqs: [
      ['vec{F}_r = -bvec{v}', 'Linear drag model.'],
      ['m~frac{dv}{dt} = mg - bv', 'Falling, down positive.'],
      ['v_T = frac{mg}{b}', 'Net force zero.'],
      ['v(t) = v_T(1 - e^{-t/τ}),~~ τ = frac{m}{b}', 'Starting from rest.'],
    ],
    tryThis: [
      'Watch the two arrows on the falling object. When does the drag arrow match the weight arrow?',
      'Double the mass. What happens to the terminal velocity and to the time constant?',
      'Choose “thrown down fast”. Does the object speed up or slow down? What speed does it end at?',
      'Check the graph: is $v$ about 63% of $v_T$ at $t = τ$?',
    ],
    quiz: [
      { q: 'A 2 kg object falls with drag $F = -bv$, $b = 4$ kg/s. Its terminal speed is:', a: ['0.5 m/s', '2 m/s', '4.9 m/s', '19.6 m/s'], c: 2, why: '$v_T = mg/b = 2(9.8)/4 = 4.9$ m/s.' },
      { q: 'When the object’s speed is half its terminal speed, its acceleration is:', a: ['0', '$g/2$', '$g$', '$2g$'], c: 1, why: '$a = g - (b/m)v = g - (b/m)(v_T/2) = g - g/2 = g/2$.' },
      { q: 'Which graph shape describes $v(t)$ for an object dropped from rest with linear drag?', a: ['straight line through the origin', 'rises quickly, then levels off toward $v_T$', 'parabola', 'rises then falls back to zero'], c: 1, why: '$v = v_T(1 - e^{-t/τ})$: initial slope $g$, decreasing to zero as $v → v_T$.' },
    ],
    tips: [
      'Free-response questions often ask you to derive $v(t)$: separate variables, $∫dv/(g - bv/m) = ∫dt$, and apply the initial condition.',
      'Sketches should show the initial slope $g$ and a horizontal asymptote at $v_T$.',
    ],
    sim(S) {
      const g2 = S.graph(180);
      let t = 0;
      const mode = S.seg({ id: 'mode', label: 'Start', opts: [['rest', 'Dropped from rest'], ['fast', 'Thrown down fast'], ['coast', 'Coasting sideways']], value: 'rest', on: () => (t = 0) });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 0.2, max: 2, step: 0.1, value: 1, fmt: (x) => Lab.fix(x, 1, 'kg'), on: () => (t = 0) });
      const b = S.slider({ id: 'b', label: 'Drag constant $b$', min: 0.5, max: 4, step: 0.1, value: 2, fmt: (x) => Lab.fix(x, 1, 'kg/s'), on: () => (t = 0) });
      const ghost = S.check({ id: 'ghost', label: 'Compare with no air resistance', value: true });
      S.transport({ reset: () => (t = 0), resetLabel: 'Restart' });
      const rV = S.readout('Speed $v$'), rA = S.readout('Acceleration'), rD = S.readout('Drag force $bv$'), rT = S.readout('Terminal speed $v_T$'), rTau = S.readout('Time constant $τ$');
      const tau = () => m.v / b.v, vT = () => (m.v * g) / b.v;
      const v0 = () => (mode.v === 'fast' ? 2 * vT() : mode.v === 'coast' ? 8 : 0);
      const vel = (s) => (mode.v === 'coast' ? v0() * Math.exp(-s / tau()) : vT() + (v0() - vT()) * Math.exp(-s / tau()));
      const dist = (s) => (mode.v === 'coast' ? v0() * tau() * (1 - Math.exp(-s / tau())) : vT() * s + (v0() - vT()) * tau() * (1 - Math.exp(-s / tau())));
      const span = () => 5 * tau();
      S.step = (dt) => { t += (dt * span()) / 6; if (t > span() * 1.15) t = 0; }; // each run lasts about 6 s on screen
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, V = vel(t), side = mode.v === 'coast';
        const W = m.v * g, Fd = b.v * V, sc = 90 / Math.max(W, b.v * v0(), 1);
        const cx = o.W * 0.38, cy = o.H * 0.5, r = 22;
        // scrolling background marks: they move past at a rate proportional to the speed
        const pxm = 30, off = (dist(t) * pxm) % 60;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
        ctx.beginPath();
        if (!side) for (let y = -60 + off; y < o.H + 60; y += 60) { ctx.moveTo(cx - 120, o.H - y); ctx.lineTo(cx + 120, o.H - y); }
        else for (let x = -60 + off; x < o.W + 60; x += 60) { ctx.moveTo(o.W - x, cy - 90); ctx.lineTo(o.W - x, cy + 90); }
        ctx.stroke();
        D.fit(ctx, ['The camera follows the object. The grey lines are fixed markers.', 'Camera follows the object; grey lines are fixed.', 'Camera follows the object'], 14, 18, o.W - 150, { size: 12, col: C.mut });
        D.circle(ctx, cx, cy, r, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
        if (!side) {
          D.vec(ctx, cx + 4, cy, 0, W * sc, C.force, 'mg');
          D.vec(ctx, cx - 4, cy, 0, -Fd * sc, C.force, 'bv');
        } else D.vec(ctx, cx, cy, -Fd * sc, 0, C.force, 'bv');
        // speed bar
        const bx = o.W * 0.72, bh = o.H * 0.7, by = o.H * 0.15, vmax = Math.max(vT(), v0()) * 1.1;
        ctx.fillStyle = Lab.rgba(C.vel, 0.12); ctx.fillRect(bx, by, 34, bh);
        ctx.fillStyle = C.vel; ctx.fillRect(bx, by + bh - (V / vmax) * bh, 34, (V / vmax) * bh);
        if (!side) { const yt = by + bh - (vT() / vmax) * bh; D.line(ctx, bx - 10, yt, bx + 44, yt, C.ink, 1.5, [5, 3]); D.text(ctx, 'terminal', bx + 50, yt, { size: 12, weight: 600 }); }
        D.text(ctx, 'speed', bx + 17, by + bh + 14, { size: 12, col: C.mut, align: 'center' });
        D.text(ctx, Lab.fix(V, 2, 'm/s'), bx + 17, by - 12, { size: 13, weight: 700, align: 'center' });
        // graph
        const gc = S.begin(g2), T = span(), pts = [], gp = [];
        for (let i = 0; i <= 100; i++) { const s = (i / 100) * T; pts.push([s, vel(s)]); if (!side && ghost.v) gp.push([s, v0() + g * s]); }
        const ymax = P.nice(Math.max(vT(), v0()) * 1.25);
        D.plot(gc, { x: 48, y: 30, w: g2.W - 66, h: g2.H - 56 }, { xmin: 0, xmax: T, ymin: 0, ymax, series: [{ pts: gp, col: Lab.rgba(C.mut, 0.6), dash: [5, 4], w: 1.6 }, { pts: pts.filter((p) => p[0] <= t), col: C.vel }, { pts, col: Lab.rgba(C.vel, 0.2), w: 1.5 }], marks: [1, 2, 3, 4, 5].map((k) => ({ x: k * tau(), label: k === 1 ? 'τ' : `${k}τ` })), hmarks: side ? [] : [{ y: vT(), label: 'terminal speed' }], dots: [{ x: t, y: V, col: C.vel }], yl: side ? 'speed (m/s)' : 'speed (m/s); dashed = no air', xl: 't (s)' });
        rV(Lab.fix(V, 2, 'm/s'));
        rA(Lab.fix(side ? -V / tau() : (vT() - V) / tau(), 2, 'm/s²'));
        rD(Lab.fix(Fd, 2, 'N'));
        rT(side ? 'no gravity along motion' : Lab.fix(vT(), 2, 'm/s'));
        rTau(Lab.fix(tau(), 2, 's'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'circular',
    unit: 2,
    title: 'Circular motion',
    short: 'Centripetal acceleration, banked curves and vertical circles.',
    lede: 'An object moving in a circle is always accelerating toward the centre. Find out which real force supplies that push: a string, friction and a banked road, or tension and gravity together.',
    lesson: `
<p>An object moving in a circle at constant speed is accelerating, because the <b>direction</b> of its velocity keeps changing. The acceleration points toward the center and has size</p>
<p style="text-align:center">$a_c = frac{v^2}{r} = ω^2r$.</p>
<p>By Newton’s second law, something must provide a net inward force $F_{net} = mv^2/r$. “Centripetal force” is not a new kind of force: it is the name for whichever real forces point toward the center. Never add an extra arrow for it on a free-body diagram. If that inward force disappears (cut the string), the object moves off in a straight line along the tangent.</p>
<h3>Banked curves</h3>
<p>On a road tilted at angle $θ$, the horizontal component of the normal force points toward the center. At the design speed $v = sqrt{rg~tanθ}$ no friction is needed. Faster, friction must point down the slope; slower, up the slope. Static friction allows a range of safe speeds.</p>
<h3>Vertical circles</h3>
<p>For a ball on a string, gravity helps at the top and fights at the bottom: $T_{bottom} = mv^2/r + mg$ and $T_{top} = mv^2/r - mg$. The string stays tight at the top only if $v_{top} ≥ sqrt{gr}$; with energy conservation that needs $v_{bottom} ≥ sqrt{5gr}$.</p>`,
    eqs: [
      ['a_c = frac{v^2}{r} = ω^2r', 'Directed toward the center.'],
      ['ΣF_{in} = frac{mv^2}{r}', 'Net inward force from real forces.'],
      ['v = frac{2πr}{T}', 'Speed from the period.'],
      ['v_{design} = sqrt{rg~tanθ}', 'Banked curve, no friction needed.'],
      ['v_{top,min} = sqrt{gr}', 'Vertical circle on a string.'],
    ],
    tryThis: [
      'Ball on a string: double the speed. By what factor does the tension change?',
      'Cut the string. Which way does the ball go: outward, inward or along the tangent?',
      'Banked curve: find the speed where no friction is needed. Then go faster and slower and watch the friction arrow flip.',
      'Vertical circle: lower the bottom speed until the string goes slack. Compare with $sqrt{5gr}$.',
    ],
    quiz: [
      { q: 'A 0.5 kg ball moves at 4 m/s in a horizontal circle of radius 2 m. The net force on it is:', a: ['1 N', '2 N', '4 N', '8 N'], c: 2, why: '$F = mv^2/r = 0.5(16)/2 = 4$ N, toward the center.' },
      { q: 'At the top of a vertical loop, a ball on a string moves at exactly $sqrt{gr}$. The tension there is:', a: ['$mg$', 'zero', '$2mg$', '$mv^2/r + mg$'], c: 1, why: '$T + mg = mv^2/r = mg$, so $T = 0$: gravity alone provides the centripetal force.' },
      { q: 'A car rounds a banked curve faster than the design speed. Friction on the tires points:', a: ['up the slope', 'down the slope', 'forward', 'there is no friction'], c: 1, why: 'More inward force is needed than the normal force alone gives, so friction adds an inward (down-slope) component.' },
    ],
    tips: [
      'Choose one axis pointing toward the center of the circle, and set the sum of forces along it equal to $mv^2/r$.',
      'For vertical circles, combine energy conservation (to get $v$ at a point) with the radial force equation (to get $T$ or $N$).',
    ],
    sim(S) {
      let ang = 0, cut = null, phi = 0, om = 0, slack = null;
      const mode = S.seg({ id: 'mode', label: 'Situation', opts: [['string', 'Ball on a string (from above)'], ['bank', 'Banked curve'], ['vert', 'Vertical circle']], value: 'string', on: () => { reset(); vis(); } });
      const v = S.slider({ id: 'v', label: 'Speed $v$', min: 1, max: 10, step: 0.1, value: 4, fmt: (x) => Lab.fix(x, 1, 'm/s') });
      const r = S.slider({ id: 'r', label: 'Radius $r$', min: 0.5, max: 3, step: 0.1, value: 1.5, fmt: (x) => Lab.fix(x, 1, 'm'), on: () => reset() });
      const m = S.slider({ id: 'm', label: 'Mass $m$', min: 0.2, max: 3, step: 0.1, value: 0.5, fmt: (x) => Lab.fix(x, 1, 'kg') });
      const bv = S.slider({ id: 'bv', label: 'Car speed $v$', min: 0, max: 45, step: 0.5, value: 20, fmt: (x) => Lab.fix(x, 1, 'm/s') });
      const br = S.slider({ id: 'br', label: 'Curve radius $r$', min: 20, max: 200, step: 5, value: 80, fmt: (x) => `${x} m` });
      const bth = S.slider({ id: 'bth', label: 'Bank angle $θ$', min: 0, max: 45, step: 1, value: 20, fmt: (x) => `${x}°` });
      const bmu = S.slider({ id: 'bmu', label: 'Static friction $μ_s$', min: 0, max: 1, step: 0.05, value: 0.3, fmt: (x) => x.toFixed(2) });
      const vb = S.slider({ id: 'vb', label: 'Speed at the bottom', min: 2, max: 12, step: 0.1, value: 8, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => reset() });
      const btns = S.buttons([['Cut the string', () => { if (!cut && mode.v === 'string') cut = { t: 0, a: ang }; }]]);
      S.transport({ reset: () => reset(), resetLabel: 'Reset' });
      const r1 = S.readout('Speed'), r2 = S.readout('Centripetal acceleration'), r3 = S.readout('Tension'), r4 = S.readout('Period'), r9 = S.readout('All the way round?'), r5 = S.readout('Normal force'), r6 = S.readout('Friction needed'), r7 = S.readout('Safe speeds'), r8 = S.readout('Design speed');
      const reset = () => { ang = 0; cut = null; phi = 0; om = vb.v / r.v; slack = null; };
      const vis = () => {
        const md = mode.v;
        v.show(md === 'string'); r.show(md !== 'bank'); m.show(md !== 'bank'); btns.hidden = md !== 'string';
        [bv, br, bth, bmu].forEach((c) => c.show(md === 'bank')); vb.show(md === 'vert');
        [r1, r2, r3].forEach((f) => f.show(md !== 'bank')); r4.show(md === 'string'); r9.show(md === 'vert'); [r5, r6, r7, r8].forEach((f) => f.show(md === 'bank'));
      };
      reset(); vis();
      const bank = () => {
        const th = bth.v * P.deg, ac = (bv.v * bv.v) / br.v, M = 1000;
        const N = M * (g * Math.cos(th) + ac * Math.sin(th)), f = M * (ac * Math.cos(th) - g * Math.sin(th));
        const mu = bmu.v, num = Math.sin(th) + mu * Math.cos(th), den = Math.cos(th) - mu * Math.sin(th);
        const vmax = den <= 0 ? Infinity : Math.sqrt((br.v * g * num) / den), lo = (Math.sin(th) - mu * Math.cos(th)) / (Math.cos(th) + mu * Math.sin(th));
        return { th, ac, N, f, ok: Math.abs(f) <= mu * N + 1e-9, vmin: lo > 0 ? Math.sqrt(br.v * g * lo) : 0, vmax, vd: Math.sqrt(br.v * g * Math.tan(th)), M };
      };
      S.step = (dt) => {
        if (mode.v === 'string') {
          if (cut) { cut.t += dt; if (cut.t > 2.2) cut = null; }
          else ang += (v.v / r.v) * dt;
        } else if (mode.v === 'vert') {
          // slack string: free fall inside the circle until the ball reaches the circle again, then start over
          if (slack) { slack.t += dt; slack.vy -= g * dt; slack.x += slack.vx * dt; slack.y += slack.vy * dt; if ((slack.t > 0.1 && Math.hypot(slack.x, slack.y) >= r.v) || slack.t > 3) reset(); return; }
          for (let k = 0; k < 8; k++) {
            const h = dt / 8;
            [phi, om] = P.rk4([phi, om], ([p, w]) => [w, -(g / r.v) * Math.sin(p)], h);
            const T = m.v * (r.v * om * om + g * Math.cos(phi));
            if (T < 0) { const sp = om * r.v; slack = { t: 0, x: r.v * Math.sin(phi), y: -r.v * Math.cos(phi), vx: sp * Math.cos(phi), vy: sp * Math.sin(phi) }; break; }
          }
        }
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        if (mode.v === 'string') {
          const fr = P.frame(o, -4, 4, -3.2, 3.2, 16), cx = fr.x(0), cy = fr.y(0), R = r.v;
          D.circle(ctx, cx, cy, R * fr.s, null, Lab.rgba(C.mut, 0.5), 1.2, [5, 5]);
          D.circle(ctx, cx, cy, 5, C.rope);
          let bx, by, ux, uy;
          if (!cut) { bx = R * Math.cos(ang); by = R * Math.sin(ang); ux = -Math.sin(ang); uy = Math.cos(ang); }
          else { const a0 = cut.a; ux = -Math.sin(a0); uy = Math.cos(a0); bx = R * Math.cos(a0) + ux * v.v * cut.t; by = R * Math.sin(a0) + uy * v.v * cut.t; }
          if (!cut) D.line(ctx, cx, cy, fr.x(bx), fr.y(by), C.rope, 2);
          else { const a0 = cut.a; D.line(ctx, cx, cy, fr.x(R * 0.4 * Math.cos(a0)), fr.y(R * 0.4 * Math.sin(a0)), C.rope, 2); D.line(ctx, fr.x(R * Math.cos(a0)), fr.y(R * Math.sin(a0)), fr.x(bx), fr.y(by), Lab.rgba(C.cut, 0.6), 1.5, [5, 4]); }
          const X = fr.x(bx), Y = fr.y(by);
          D.vec(ctx, X, Y, ux * v.v * 14, -uy * v.v * 14, C.vel, 'v');
          if (!cut) {
            const ac = (v.v * v.v) / R, len = Math.min(110, 10 + ac * 3);
            D.vec(ctx, X, Y, (-bx / R) * len, (by / R) * len, C.force, 'T', { lx: 10, ly: -10 });
            D.vec(ctx, X + 7, Y + 7, (-bx / R) * len * 0.7, (by / R) * len * 0.7, C.acc, 'a', { w: 2 });
          }
          D.circle(ctx, X, Y, 12, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
          D.text(ctx, cut ? 'string cut: no net force, so a straight line' : 'seen from above; gravity is balanced by the table', 14, 18, { size: 12, col: C.mut });
          const ac = (v.v * v.v) / R;
          r1(Lab.fix(v.v, 2, 'm/s')); r2(Lab.fix(ac, 2, 'm/s²')); r3(cut ? '0 (cut)' : Lab.fix(m.v * ac, 2, 'N')); r4(Lab.fix((2 * Math.PI * R) / v.v, 2, 's'));
        } else if (mode.v === 'bank') {
          const B = bank(), fr = P.frame(o, -5, 5, -2.5, 3.2, 16), th = B.th;
          const ux = Math.cos(th), uy = Math.sin(th), L = 4.2;
          // road cross-section; centre of the curve is to the left
          ctx.fillStyle = Lab.rgba(C.mut, 0.18);
          ctx.beginPath(); ctx.moveTo(fr.x(-L * ux), fr.y(-L * uy)); ctx.lineTo(fr.x(L * ux), fr.y(L * uy)); ctx.lineTo(fr.x(L * ux), fr.y(-L * uy)); ctx.closePath(); ctx.fill();
          D.line(ctx, fr.x(-L * ux), fr.y(-L * uy), fr.x(L * ux), fr.y(L * uy), C.rope, 2.5);
          D.text(ctx, '← centre of the curve', fr.x(-4.8), fr.y(2.8), { size: 12, col: C.mut, weight: 600 });
          const nx = -uy, ny = ux, cxw = nx * 0.35, cyw = ny * 0.35, X = fr.x(cxw), Y = fr.y(cyw);
          D.block(ctx, X, Y, 1.5 * fr.s, 0.6 * fr.s, th, B.ok ? C.obj : Lab.rgba(C.bad, 0.7), 'car', { size: 12 });
          const sc = 85 / (B.M * g);
          D.vec(ctx, X, Y, 0, B.M * g * sc, C.force, 'mg');
          D.vec(ctx, X, Y, nx * B.N * sc, -ny * B.N * sc, C.force, 'N');
          if (Math.abs(B.f) > 1) D.vec(ctx, X + nx * -10, Y + ny * 10, -ux * B.f * sc, uy * B.f * sc, C.force, B.f > 0 ? 'f (down slope)' : 'f (up slope)', { w: 2.2, off: 30 });
          D.vec(ctx, X, Y - 105, -B.M * B.ac * sc, 0, C.acc, 'net force = mv²/r', { w: 2.2, off: 56 });
          D.text(ctx, B.ok ? 'static friction holds the car on the curve' : (B.f > 0 ? 'friction can’t hold it: the car slides up and out' : 'friction can’t hold it: the car slides down and in'), 14, 18, { size: 12, col: B.ok ? C.mut : C.bad, weight: 600 });
          r5(Lab.fmt(B.N, 'N')); r6(`${Lab.fmt(Math.abs(B.f), 'N')} (max ${Lab.fmt(bmu.v * B.N, 'N')})`);
          r7(`${Lab.fix(B.vmin, 1)} to ${Number.isFinite(B.vmax) ? Lab.fix(B.vmax, 1) : '∞'} m/s`); r8(Lab.fix(B.vd, 1, 'm/s'));
        } else {
          const fr = P.frame(o, -4.2, 4.2, -3.4, 3.4, 16), R = r.v, cx = fr.x(0), cy = fr.y(0);
          D.circle(ctx, cx, cy, R * fr.s, null, Lab.rgba(C.mut, 0.5), 1.2, [5, 5]);
          D.circle(ctx, cx, cy, 5, C.rope);
          let bx, by, T = 0, sp;
          if (!slack) {
            bx = R * Math.sin(phi); by = -R * Math.cos(phi);
            T = m.v * (R * om * om + g * Math.cos(phi)); sp = Math.abs(om) * R;
            D.line(ctx, cx, cy, fr.x(bx), fr.y(by), C.rope, 2);
            const tl = Math.min(100, T * 6);
            D.vec(ctx, fr.x(bx), fr.y(by), (-bx / R) * tl, (by / R) * tl, C.force, 'T', { lx: 10 });
            D.vec(ctx, fr.x(bx), fr.y(by), Math.cos(phi) * om * R * 12, -Math.sin(phi) * om * R * 12, C.vel, 'v');
          } else {
            bx = slack.x; by = slack.y; sp = Math.hypot(slack.vx, slack.vy);
            D.text(ctx, 'string went slack: the ball is now a projectile', 14, 18, { size: 12, col: C.bad, weight: 600 });
          }
          D.vec(ctx, fr.x(bx) - 14, fr.y(by), 0, m.v * g * 6, C.force, 'mg', { w: 2 });
          D.circle(ctx, fr.x(bx), fr.y(by), 11, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
          const need = Math.sqrt(5 * g * R);
          D.text(ctx, `needs ≥ ${Lab.fix(need, 2)} m/s at the bottom to go all the way round`, 14, o.H - 16, { size: 12, col: C.mut });
          r1(Lab.fix(sp, 2, 'm/s')); r2(Lab.fix((sp * sp) / R, 2, 'm/s²')); r3(slack ? '0 (slack)' : Lab.fix(T, 2, 'N'));
          r9(vb.v >= need ? 'yes' : 'no: goes slack');
        }
      };
    },
  });
})();
