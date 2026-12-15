/* Unit 12 — Magnetic fields and electromagnetism. See ../../README.md for the topic format. */
'use strict';
(function () {
  const { D, P } = Lab;

  const PARTICLES = {
    p: { name: 'Proton', m: 1.673e-27, q: 1.602e-19 },
    e: { name: 'Electron', m: 9.109e-31, q: -1.602e-19 },
    a: { name: 'Alpha', m: 6.645e-27, q: 3.204e-19 },
  };

  Lab.topic({
    id: 'lorentz',
    unit: 12,
    title: 'Moving charges in magnetic fields',
    short: 'The force $qvec{v}×vec{B}$, circular orbits, and the velocity selector.',
    lede: 'Fire a charged particle into a magnetic field. The magnetic force is always perpendicular to the velocity, so the particle curves into a circle without speeding up.',
    lesson: `
<p>A magnetic field exerts a force only on <i>moving</i> charges: $vec{F}_B = qvec{v} × vec{B}$. Its size is $|q|vB sin θ$, where $θ$ is the angle between $vec{v}$ and $vec{B}$, so a charge moving along the field feels nothing. The direction comes from the right-hand rule: fingers along $vec{v}$, curl toward $vec{B}$, and the thumb gives the force on a <i>positive</i> charge. Reverse it for a negative charge.</p>
<p>The force is always perpendicular to the velocity, so it does <b>no work</b>. The speed and kinetic energy never change; only the direction does.</p>
<h3>Circular motion</h3>
<p>In a uniform field with $vec{v}$ perpendicular to $vec{B}$, the magnetic force provides the centripetal force: $|q|vB = mv^2/r$. That gives the radius $r = mv/(|q|B)$ and the period $T = 2πm/(|q|B)$. The period doesn’t depend on speed: faster particles move in bigger circles and take the same time per lap. This is the idea behind the cyclotron.</p>
<h3>Crossed fields</h3>
<p>Add an electric field perpendicular to both $vec{v}$ and $vec{B}$. The two forces cancel for exactly one speed, $v = E/B$, and particles at that speed pass straight through: a <b>velocity selector</b>. Follow it with a magnetic field alone and the radius sorts particles by mass: a <b>mass spectrometer</b>.</p>`,
    eqs: [
      ['vec{F}_B = qvec{v} × vec{B}', 'Magnetic force on a moving charge.'],
      ['F_B = |q|vB sin θ', 'Size of the force; zero when $vec{v}$ is parallel to $vec{B}$.'],
      ['r = frac{mv}{|q|B}', 'Radius of the circular path.'],
      ['T = frac{2πm}{|q|B}', 'Period, independent of speed.'],
      ['v = frac{E}{B}', 'Speed that passes straight through crossed $vec{E}$ and $vec{B}$.'],
    ],
    tryThis: [
      'Proton: double the speed. The radius doubles. Does the period change?',
      'Switch to an electron. Which way does it curve, and why is its circle so much smaller?',
      'Flip the field from into the page to out of the page and predict the new direction before you look.',
      'Turn on the electric field and adjust it until the proton goes straight through. Compare $E/B$ with its speed.',
    ],
    quiz: [
      { q: 'A charged particle moves through a uniform magnetic field, acted on by no other force. Its speed:', a: ['increases', 'decreases', 'stays the same', 'oscillates'], c: 2, why: 'The magnetic force is always perpendicular to the velocity, so it does no work and the kinetic energy is constant.' },
      { q: 'A proton and an alpha particle (mass $4m$, charge $2e$) enter the same field with the same speed. The ratio $r_α/r_p$ is:', a: ['1/2', '1', '2', '4'], c: 2, why: '$r = mv/(qB)$, so $r_α/r_p = (4m/2e)/(m/e) = 2$.' },
      { q: 'An electron moves east in a magnetic field pointing north. Which way is the force on it?', a: ['Up', 'Down', 'West', 'There is no force'], c: 1, why: 'East × north = up for a positive charge ($hat{x} × hat{y} = hat{z}$). The electron is negative, so the force points down.' },
    ],
    tips: [
      'Write $⊙$ for out of the page and $⊗$ for into the page, and state the hand rule you used.',
      'Magnetic forces can’t change speed. When a question asks about energy gained in a magnetic field, the answer is zero.',
    ],
    sim(S) {
      const v = S.view(1.25, 0.74), RX0 = -0.32, RX1 = 0.62;
      const pt = S.seg({ id: 'pt', label: 'Particle', opts: Object.entries(PARTICLES).map(([k, p]) => [k, p.name]), value: 'p', on: () => launch() });
      const sp = S.slider({ id: 'v', label: 'Speed $v$', min: 1e4, max: 1e7, log: true, value: 1e5, fmt: (x) => Lab.fmt(x, 'm/s'), on: () => launch() });
      const B = S.slider({ id: 'B', label: 'Field strength $B$', min: 1e-4, max: 0.1, log: true, value: 0.01, fmt: (x) => Lab.fmt(x, 'T'), on: () => launch() });
      const dir = S.seg({ id: 'dir', label: 'Field direction', opts: [['in', 'Into page ⊗'], ['out', 'Out of page ⊙']], value: 'in', on: () => launch() });
      const te = S.check({ id: 'E', label: 'Add a crossed electric field', value: false, on: (b) => { Es.show(b); launch(); } });
      const Es = S.slider({ id: 'Es', label: 'Electric field $E$', min: 10, max: 1e6, log: true, value: 1000, fmt: (x) => Lab.fmt(x, 'V/m'), on: () => launch() });
      Es.show(false);
      S.transport({ reset: () => launch(), resetLabel: 'Relaunch' });
      S.note('The animation is slowed by a huge factor. Readouts use real values. The electric field points so that its force on a positive charge opposes the magnetic force.');
      const rR = S.readout('Radius $r = mv/|q|B$'), rT = S.readout('Period $T$'), rF = S.readout('Magnetic force $F_B$'), rS = S.readout('Speed now'), rV = S.readout('Straight-through speed $E/B$');
      let p, u, trail, wait;
      const Bz = () => (dir.v === 'out' ? 1 : -1) * B.v;
      const inField = (x, y) => x > RX0 && x < RX1 && Math.abs(y) < 0.36;
      const launch = () => { p = [-0.6, 0]; u = [sp.v, 0]; trail = [p.slice()]; wait = -1; S.redraw(); };
      launch();
      S.step = (dt) => {
        if (wait >= 0) { wait += dt; if (wait > 0.8) launch(); return; }
        const par = PARTICLES[pt.v], qm = par.q / par.m, w = Math.abs(qm * Bz());
        const simT = dt * (0.32 / sp.v), n = Math.max(1, Math.ceil((simT * w) / 0.03));
        const h = simT / n;
        for (let k = 0; k < n; k++) {
          const f = inField(p[0], p[1]);
          const bz = f ? Bz() : 0, ey = f && te.v ? Es.v * Math.sign(Bz()) : 0;
          // Boris push: half electric kick, magnetic rotation, half electric kick
          u[1] += (qm * ey * h) / 2;
          const t = (qm * bz * h) / 2, s = (2 * t) / (1 + t * t);
          const vx1 = u[0] + u[1] * t, vy1 = u[1] - u[0] * t;
          u[0] += vy1 * s; u[1] -= vx1 * s;
          u[1] += (qm * ey * h) / 2;
          p[0] += u[0] * h; p[1] += u[1] * h;
        }
        trail.push(p.slice());
        if (trail.length > 4000) trail.shift();
        if (Math.abs(p[0]) > 0.66 || Math.abs(p[1]) > 0.4) wait = 0;
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, par = PARTICLES[pt.v];
        v.fit();
        const x0 = v.x(RX0), x1 = v.x(RX1), y0 = v.y(0.36), y1 = v.y(-0.36);
        ctx.fillStyle = Lab.rgba(C.mag, 0.07); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        const step = 30;
        for (let y = y0 + step / 2; y < y1; y += step) for (let x = x0 + step / 2; x < x1; x += step) D.bsym(ctx, x, y, 5, Bz() > 0, Lab.rgba(C.mag, 0.55));
        if (te.v) for (let x = x0 + 50; x < x1; x += 90) { const s = Math.sign(Bz()); D.arrow(ctx, x, v.y(-0.3 * s), x, v.y(0.3 * s), Lab.rgba(C.field, 0.35), 2, 9); }
        D.text(ctx, `B = ${Lab.fmt(B.v, 'T')} ${Bz() > 0 ? 'out of page' : 'into page'}`, x0 + 10, y0 + 15, { col: C.mag, weight: 600, size: 12, bg: C.stage });
        if (te.v) D.text(ctx, `E = ${Lab.fmt(Es.v, 'V/m')} ${Bz() > 0 ? 'up' : 'down'}`, x0 + 10, y0 + 39, { col: C.field, weight: 600, size: 12, bg: C.stage });
        D.poly(ctx, trail.map(([x, y]) => [v.x(x), v.y(y)]), C.cut, 2.2);
        const r = (par.m * sp.v) / (Math.abs(par.q) * B.v);
        const px = v.x(p[0]), py = v.y(p[1]);
        const s = Math.hypot(...u);
        if (s) D.arrow(ctx, px, py, px + (u[0] / s) * 46, py - (u[1] / s) * 46, C.ink, 2.5, 9);
        if (inField(p[0], p[1]) && s) {
          const bz = Bz(), fx = par.q * u[1] * bz, fy = -par.q * u[0] * bz, fm = Math.hypot(fx, fy);
          if (fm) D.arrow(ctx, px, py, px + (fx / fm) * 40, py - (fy / fm) * 40, C.cut, 2.5, 9);
          if (fm) D.text(ctx, 'F', px + (fx / fm) * 52, py - (fy / fm) * 52, { col: C.cut, weight: 700, align: 'center', halo: C.stage });
          if (te.v) { const fe = par.q * Es.v * Math.sign(bz); D.arrow(ctx, px, py, px, py - Math.sign(fe) * 34, C.field, 2.2, 8); }
          if (!te.v && r * v.s > 6 && r < 3) { const cx = p[0] + (fx / fm) * r, cy = p[1] + (fy / fm) * r; D.circle(ctx, v.x(cx), v.y(cy), r * v.s, null, Lab.rgba(C.mut, 0.5), 1.2, [4, 5]); }
        }
        D.charge(ctx, px, py, par.q, 8);
        D.text(ctx, 'v', px + 8, py - 14, { col: C.ink, weight: 700 });
        rR(Lab.fmt(r, 'm'));
        rT(Lab.fmt((2 * Math.PI * par.m) / (Math.abs(par.q) * B.v), 's'));
        // particle forces are ~1e-16 N, far below the SI-prefix range, so use powers of ten
        rF(inField(p[0], p[1]) ? `${Lab.sci(Math.abs(par.q) * s * B.v)} N` : '0 (outside field)');
        rS(Lab.fmt(s, 'm/s'));
        rV(te.v ? Lab.fmt(Es.v / B.v, 'm/s') : '—');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  const WIRE_PRESETS = {
    one: [[0, 0, 10]],
    same: [[-0.06, 0, 10], [0.06, 0, 10]],
    opp: [[-0.06, 0, 10], [0.06, 0, -10]],
    sol: [...[-3, -2, -1, 0, 1, 2, 3].map((k) => [k * 0.032, 0.045, 8]), ...[-3, -2, -1, 0, 1, 2, 3].map((k) => [k * 0.032, -0.045, -8])],
  };
  Lab.topic({
    id: 'wires',
    unit: 12,
    title: 'Magnetic fields of currents',
    short: 'Fields around wires, Ampère’s law, solenoids, and forces between currents.',
    lede: 'You are looking along the wires: ⊙ carries current out of the page, ⊗ into it. Drag wires, the compass and the Ampère loop to see how currents make and feel magnetic fields.',
    lesson: `
<p>Currents create magnetic fields. Around a long straight wire the field lines are circles centred on the wire, and the field strength is $B = μ_0I/(2πr)$. Use the <b>right-hand grip rule</b>: thumb along the current, and your fingers curl in the direction of $vec{B}$. For current out of the page, the field circles counterclockwise.</p>
<h3>Biot–Savart law</h3>
<p>Every short piece of current $Idvec{l}$ contributes $dvec{B} = frac{μ_0}{4π} frac{Idvec{l} × hat{r}}{r^2}$, and these add like the pieces of a continuous charge. At the centre of a circular loop of radius $R$, every piece points the same way, giving $B = μ_0I/(2R)$.</p>
<h3>Ampère’s law</h3>
<p>Around any closed loop, $∮vec{B}·dvec{l} = μ_0I_{enc}$, where $I_{enc}$ is the net current passing through the loop. Like Gauss’s law, it always holds but only gives $B$ directly when symmetry makes $B$ constant along the loop. A long <b>solenoid</b> has a strong, uniform field inside, $B = μ_0nI$ ($n$ turns per metre), and nearly zero outside.</p>
<h3>Forces on currents</h3>
<p>A current in a magnetic field feels $vec{F} = Ivec{L} × vec{B}$, just the sum of $qvec{v} × vec{B}$ on its moving charges. Two parallel wires each sit in the other’s field: currents in the <b>same</b> direction <b>attract</b>, and <b>opposite</b> currents <b>repel</b>, with force per length $μ_0I_1I_2/(2πd)$.</p>`,
    eqs: [
      ['B = frac{μ_0I}{2πr}', 'Long straight wire. $μ_0 = 4π × 10^{-7}$ T·m/A.'],
      ['dvec{B} = frac{μ_0}{4π} frac{I~dvec{l} × hat{r}}{r^2}', 'Biot–Savart law.'],
      ['∮ vec{B}·dvec{l} = μ_0I_{enc}', 'Ampère’s law.'],
      ['B = μ_0nI', 'Inside a long solenoid.'],
      ['vec{F} = Ivec{L} × vec{B}', 'Force on a straight current-carrying wire.'],
      ['frac{F}{L} = frac{μ_0I_1I_2}{2πd}', 'Between two parallel wires.'],
    ],
    tryThis: [
      '<b>One wire</b>: drag the compass around. Which way does it point for current out of the page? Move it twice as far away and compare $B$.',
      '<b>Same direction</b> and <b>Opposite</b>: compare the force arrows on the wires.',
      'Turn on the Ampère loop. Drag it around one wire: $∮vec{B}·dvec{l}$ stays at $μ_0I$ even off-centre. Then enclose both opposite currents.',
      '<b>Solenoid</b>: compare the field inside with the field outside.',
    ],
    quiz: [
      { q: 'Two long parallel wires carry currents in the same direction. The wires:', a: ['attract', 'repel', 'feel no force', 'twist to become perpendicular'], c: 0, why: 'Each wire sits in the other’s field; $Ivec{L} × vec{B}$ points toward the other wire. Same direction attracts.' },
      { q: 'The field at a distance $r$ from a long wire is $B$. At a distance $2r$ it is:', a: ['$B/4$', '$B/2$', '$B$', '$2B$'], c: 1, why: '$B = μ_0I/(2πr) ∝ 1/r$, so doubling $r$ halves $B$.' },
      { q: 'An Ampèrian loop encloses a wire carrying 5 A out of the page and another carrying 3 A into it. $∮vec{B}·dvec{l}$ equals:', a: ['$μ_0(8$ A$)$', '$μ_0(2$ A$)$', 'zero', '$μ_0(15$ A$)$'], c: 1, why: 'Only the net enclosed current counts: 5 A − 3 A = 2 A.' },
    ],
    tips: [
      'A sketch with the right-hand rule earns points: show the current direction, $vec{B}$ at the point, and the resulting force.',
      'For Ampère’s law, pick a loop where $B$ is constant and parallel to $dvec{l}$, or perpendicular to it, on every segment.',
    ],
    sim(S) {
      const v = S.view(0.5, 0.31);
      let ws = [], sel = null;
      const probe = { x: 0.0, y: 0.08, r: 16 };
      const loop = { x: 0, y: 0, r: 12 };
      const load = (k) => { ws = WIRE_PRESETS[k].map(([x, y, I]) => ({ x, y, I, r: 12 })); sel = ws[0]; Is.set(sel.I); };
      S.seg({ id: 'preset', label: 'Arrangement', opts: [['one', 'One wire'], ['same', 'Same direction'], ['opp', 'Opposite'], ['sol', 'Solenoid']], value: 'opp', on: load });
      const Is = S.slider({ id: 'I', label: 'Current in selected wire', min: -20, max: 20, step: 1, value: 10, fmt: (x) => `${Math.abs(x)} A ${x > 0 ? 'out ⊙' : x < 0 ? 'in ⊗' : ''}`, on: (x) => { if (sel) sel.I = x; } });
      const tl = S.check({ id: 'lines', label: 'Field lines', value: true });
      const tv = S.check({ id: 'vecs', label: 'Field vectors', value: true });
      const ta = S.check({ id: 'amp', label: 'Ampère loop', value: false });
      const lr = S.slider({ id: 'lr', label: 'Loop radius', min: 0.01, max: 0.14, step: 0.005, value: 0.09, fmt: (x) => `${(x * 100).toFixed(1)} cm` });
      S.note('Drag wires, the compass and the loop centre. Click a wire to select it.');
      const rB = S.readout('$B$ at compass'), rF = S.readout('Force per length on selected wire'), rL = S.readout('$∮vec{B}·dvec{l}$ (loop)'), rI = S.readout('$μ_0I_{enc}$');
      P.drag(S, v, () => ws, { extra: () => [probe, ...(ta.v ? [loop] : [])], onSelect: (c) => { if (ws.includes(c)) { sel = c; Is.set(c.I); } } });
      const Bat = (x, y, skip) => {
        let bx = 0, by = 0;
        for (const w of ws) {
          if (w === skip) continue;
          const dx = x - w.x, dy = y - w.y, r2 = Math.max(dx * dx + dy * dy, 1.5e-5), f = (2e-7 * w.I) / r2;
          bx -= f * dy; by += f * dx;
        }
        return [bx, by];
      };
      load('opp');
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        D.grid(ctx, o.W, o.H, v.s * 0.02, C.grid, v.ox, v.oy);
        if (tl.v) {
          const G = P.sample((px, py) => { let a = 0; const x = v.wx(px), y = v.wy(py); for (const w of ws) a -= 2e-7 * w.I * Math.log(Math.max(Math.hypot(x - w.x, y - w.y), 0.004)); return a; }, o.W, o.H, 5);
          D.contours(ctx, G, 5e-7, 1e-4, Lab.rgba(C.mag, 0.55), 1.3);
        }
        if (tv.v) {
          const sp = 36;
          for (let py = sp / 2; py < o.H; py += sp) for (let px = sp / 2; px < o.W; px += sp) {
            const [bx, by] = Bat(v.wx(px), v.wy(py)), m = Math.hypot(bx, by);
            if (!m) continue;
            const ux = bx / m, uy = -by / m, L = 13;
            D.arrow(ctx, px - (ux * L) / 2, py - (uy * L) / 2, px + (ux * L) / 2, py + (uy * L) / 2, Lab.rgba(C.mag, Math.min(0.95, 0.15 + Math.sqrt(m / 1e-4))), 1.5, 5);
          }
        }
        if (ta.v) {
          loop.r = 12;
          const R = lr.v;
          D.circle(ctx, v.x(loop.x), v.y(loop.y), R * v.s, null, C.cut, 2.5, [7, 5]);
          const ax = v.x(loop.x + R), ay = v.y(loop.y);
          D.arrow(ctx, ax, ay + 8, ax, ay - 10, C.cut, 2.5, 10);
          D.circle(ctx, v.x(loop.x), v.y(loop.y), 5, C.cut);
        }
        // forces on wires
        let selF = [0, 0];
        for (const w of ws) {
          const [bx, by] = Bat(w.x, w.y, w), fx = -w.I * by, fy = w.I * bx, fm = Math.hypot(fx, fy);
          if (w === sel) selF = [fx, fy];
          if (fm > 1e-9) { const L = Lab.clamp((fm / 3e-4) * 40, 8, 80); D.arrow(ctx, v.x(w.x), v.y(w.y), v.x(w.x) + (fx / fm) * (L + 14), v.y(w.y) - (fy / fm) * (L + 14), C.ink, 2.5, 9); }
        }
        ws.forEach((w) => D.wireEnd(ctx, v.x(w.x), v.y(w.y), 11, w.I, w === sel));
        // compass
        const [bx, by] = Bat(probe.x, probe.y), bm = Math.hypot(bx, by), cx = v.x(probe.x), cy = v.y(probe.y);
        D.circle(ctx, cx, cy, 16, C.stage, C.ink, 2);
        if (bm) {
          const ux = bx / bm, uy = -by / bm;
          ctx.fillStyle = C.pos; ctx.beginPath(); ctx.moveTo(cx + ux * 13, cy + uy * 13); ctx.lineTo(cx - uy * 4, cy + ux * 4); ctx.lineTo(cx + uy * 4, cy - ux * 4); ctx.fill();
          ctx.fillStyle = C.mut; ctx.beginPath(); ctx.moveTo(cx - ux * 13, cy - uy * 13); ctx.lineTo(cx - uy * 4, cy + ux * 4); ctx.lineTo(cx + uy * 4, cy - ux * 4); ctx.fill();
        }
        rB(Lab.fmt(bm, 'T'));
        const sf = Math.hypot(...selF);
        rF(sf > 1e-12 ? `${Lab.fmt(sf, 'N/m')} ${Math.abs(selF[0]) > Math.abs(selF[1]) ? (selF[0] > 0 ? 'right' : 'left') : selF[1] > 0 ? 'up' : 'down'}` : '0 N/m');
        if (ta.v) {
          const R = lr.v, n = 720;
          let circ = 0;
          for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * 2 * Math.PI, [bx2, by2] = Bat(loop.x + R * Math.cos(a), loop.y + R * Math.sin(a)); circ += (-bx2 * Math.sin(a) + by2 * Math.cos(a)) * R * ((2 * Math.PI) / n); }
          const Ienc = ws.filter((w) => Math.hypot(w.x - loop.x, w.y - loop.y) < R).reduce((s, w) => s + w.I, 0);
          rL(`${Lab.fmt(circ, 'T·m')}`);
          rI(`${Lab.fmt(Lab.mu0 * Ienc, 'T·m')} (${Ienc} A)`);
        } else { rL('loop off'); rI('—'); }
      };
    },
  });
})();
