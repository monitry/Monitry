/* Unit 13 — Electromagnetic induction. See ../../README.md for the topic format. */
'use strict';
(function () {
  const { D, P } = Lab;

  Lab.topic({
    id: 'faraday',
    unit: 13,
    title: 'Magnetic flux, Faraday’s law and Lenz’s law',
    short: 'Changing flux induces an emf; the induced current opposes the change.',
    lede: 'Move a wire loop through a magnetic field, or change the field through a loop that stays still. An emf appears only while the flux is changing.',
    lesson: `
<p><b>Magnetic flux</b> counts how much field passes through a loop: $Φ_B = ∫vec{B}·dvec{A}$, which is $BA cos θ$ for a uniform field. It is measured in webers (T·m²).</p>
<p><b>Faraday’s law</b>: a changing flux induces an emf around the loop, $ε = -dΦ_B/dt$. For a coil of $N$ turns, multiply by $N$. The flux can change in three ways: the field changes, the area inside the field changes, or the loop rotates.</p>
<h3>Lenz’s law: the minus sign</h3>
<p>The induced current flows in the direction that makes its own magnetic field <b>oppose the change</b> in flux. It opposes the change, not the flux itself. If inward flux is increasing, the induced current makes an outward field (counterclockwise, seen from the front). If inward flux is decreasing, the current tries to keep it, making an inward field (clockwise).</p>
<h3>Induced currents feel forces</h3>
<p>A loop being pulled into a field carries an induced current, and the field pushes on that current. That force always opposes the motion, which is Lenz’s law again. You must keep pushing to keep the loop moving, and the work you do becomes thermal energy in the wire. Once the loop is completely inside a uniform field, the flux stops changing: no emf, no current, no force.</p>
<p>A changing magnetic field also creates a circulating electric field, even with no wire present. That induced electric field is what drives the current in a stationary loop.</p>`,
    eqs: [
      ['Φ_B = ∫ vec{B}·dvec{A} = BA cos θ', 'Magnetic flux (uniform field, flat loop). Units: webers.'],
      ['ε = -N frac{dΦ_B}{dt}', 'Faraday’s law; the minus sign is Lenz’s law.'],
      ['ε = Bℓv', 'One edge of length $ℓ$ moving at speed $v$ through the field.'],
      ['I = frac{ε}{R}', 'Induced current in a loop of resistance $R$.'],
      ['F = IℓB', 'Magnetic force on the edge in the field, opposing the motion.'],
    ],
    tryThis: [
      'Watch the emf graph: it is non-zero only while the loop is entering or leaving the field, with opposite signs each time.',
      'Double the speed. The emf doubles but lasts half as long. The total change in flux is the same.',
      'Watch the force arrow while the loop enters and leaves. Does it ever point forward?',
      'In <b>Changing field</b> mode, compare the graphs: the emf is largest when $B$ passes through zero, where the flux changes fastest.',
    ],
    quiz: [
      { q: 'A square loop moves at constant velocity while completely inside a uniform magnetic field. The induced emf is:', a: ['$Bℓv$', '$2Bℓv$', 'zero', '$Bℓ^2$'], c: 2, why: 'The flux through the loop isn’t changing, so $ε = 0$. Both side edges have $Bℓv$, but they cancel around the loop.' },
      { q: 'The north pole of a magnet is pushed toward a loop. Seen from the magnet’s side, the induced current is:', a: ['clockwise', 'counterclockwise', 'zero', 'clockwise, then counterclockwise'], c: 1, why: 'The flux through the loop, pointing away from you, increases. The induced field must point toward you (toward the magnet), which needs a counterclockwise current as you see it. The loop repels the magnet.' },
      { q: 'The flux through a 50-turn coil falls from 0.20 Wb to 0.05 Wb in 0.50 s. The average induced emf is:', a: ['0.3 V', '6 V', '15 V', '20 V'], c: 2, why: '$|ε| = NΔΦ/Δt = 50 × 0.15/0.50 = 15$ V.' },
    ],
    tips: [
      'State Lenz’s law in steps: what is changing, which way the induced $vec{B}$ points, then the current direction from the right-hand rule.',
      'For graph questions, emf is the negative slope of the flux–time graph.',
    ],
    sim(S) {
      const v = S.view(3.2, 1.6), g = S.graph(180);
      const mode = S.seg({ id: 'mode', label: 'Experiment', opts: [['move', 'Moving loop'], ['change', 'Changing field']], value: 'move', on: (m) => { sp.show(m === 'move'); fr.show(m === 'change'); reset(); } });
      const B0 = S.slider({ id: 'B', label: 'Field strength $B$', min: 0.1, max: 1, step: 0.05, value: 0.5, fmt: (x) => Lab.fix(x, 2, 'T') });
      const dir = S.seg({ id: 'dir', label: 'Field direction', opts: [['in', 'Into page ⊗'], ['out', 'Out of page ⊙']], value: 'in' });
      const side = S.slider({ id: 'l', label: 'Loop side $ℓ$', min: 0.2, max: 0.8, step: 0.05, value: 0.5, fmt: (x) => Lab.fix(x, 2, 'm') });
      const sp = S.slider({ id: 'v', label: 'Loop speed $v$', min: 0.1, max: 1, step: 0.05, value: 0.4, fmt: (x) => Lab.fix(x, 2, 'm/s') });
      const fr = S.slider({ id: 'f', label: 'Field oscillation frequency', min: 0.1, max: 1, step: 0.05, value: 0.25, fmt: (x) => Lab.fix(x, 2, 'Hz') });
      fr.show(false);
      const R = S.slider({ id: 'R', label: 'Loop resistance $R$', min: 0.5, max: 5, step: 0.5, value: 1, fmt: (x) => Lab.fix(x, 1, 'Ω') });
      S.transport({ reset: () => reset() });
      const rP = S.readout('Flux $Φ_B$'), rE = S.readout('Induced emf $ε$'), rI = S.readout('Current $I$'), rD = S.readout('Current direction'), rF = S.readout('Magnetic force on loop');
      const FX0 = -0.55, FX1 = 0.55, FY = 0.6;
      let x = -1.4, t = 0, hist = [], phase = 0;
      const reset = () => { x = -1.4; t = 0; hist = []; S.redraw(); };
      const sgn = () => (dir.v === 'out' ? 1 : -1);
      const calc = () => {
        const l = side.v;
        if (mode.v === 'move') {
          const xl = x - l / 2, xr = x + l / 2, ov = Math.max(0, Math.min(xr, FX1) - Math.max(xl, FX0));
          const Bz = B0.v * sgn(), dov = (xr > FX0 && xr < FX1 ? 1 : 0) - (xl > FX0 && xl < FX1 ? 1 : 0);
          const Phi = Bz * l * ov, eps = -Bz * l * sp.v * dov, I = eps / R.v;
          return { Phi, eps, I, Bz, F: I * l * Bz * dov };
        }
        const w = 2 * Math.PI * fr.v, Bz = B0.v * sgn() * Math.cos(w * t), Phi = Bz * l * l, eps = B0.v * sgn() * l * l * w * Math.sin(w * t);
        return { Phi, eps, I: eps / R.v, Bz, F: 0 };
      };
      S.step = (dt) => {
        t += dt;
        if (mode.v === 'move') { x += sp.v * dt; if (x - side.v / 2 > 1.6) x = -1.6 - side.v / 2; }
        const c = calc();
        hist.push([t, c.Phi, c.eps]);
        while (hist.length && hist[0][0] < t - 8) hist.shift();
        phase += Lab.clamp(c.I / (0.5 / R.v), -2, 2) * 60 * dt;
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, c = calc(), l = side.v;
        v.fit();
        const mv = mode.v === 'move', fx0 = mv ? FX0 : -1.0, fx1 = mv ? FX1 : 1.0;
        const X0 = v.x(fx0), X1 = v.x(fx1), Y0 = v.y(FY), Y1 = v.y(-FY);
        ctx.fillStyle = Lab.rgba(C.mag, 0.07); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        const Bn = c.Bz / B0.v, s = 6 * Math.max(0.15, Math.abs(Bn));
        for (let yy = Y0 + 16; yy < Y1; yy += 32) for (let xx = X0 + 16; xx < X1; xx += 32) if (Math.abs(Bn) > 0.04) D.bsym(ctx, xx, yy, s, c.Bz > 0, Lab.rgba(C.mag, 0.25 + 0.4 * Math.abs(Bn)));
        D.text(ctx, `B = ${Lab.fix(Math.abs(c.Bz), 2, 'T')} ${c.Bz > 0 ? 'out of page' : c.Bz < 0 ? 'into page' : ''}`, X0 + 10, Y0 + 15, { col: C.mag, weight: 600, size: 12, bg: C.stage });
        // loop
        const cx = mv ? x : 0, xl = v.x(cx - l / 2), xr = v.x(cx + l / 2), yt = v.y(l / 2), yb = v.y(-l / 2);
        const path = [[xr, yb], [xr, yt], [xl, yt], [xl, yb], [xr, yb]];
        D.poly(ctx, path, C.cu, 5);
        if (Math.abs(c.I) > 1e-6) {
          D.dots(ctx, D.along(path, phase, 24), C.cur, 3.4);
          const ccw = c.I > 0, mx = (xl + xr) / 2;
          D.arrow(ctx, ccw ? mx + 20 : mx - 20, yt - 14, ccw ? mx - 20 : mx + 20, yt - 14, C.cut, 2.5, 9);
          D.text(ctx, `I ${ccw ? 'counterclockwise' : 'clockwise'}`, mx, yt - 30, { align: 'center', col: C.cut, weight: 600, size: 12, halo: C.stage });
        }
        if (mv) {
          D.arrow(ctx, xr + 10, v.y(0), xr + 48, v.y(0), C.ink, 2.5, 9);
          D.text(ctx, 'v', xr + 54, v.y(0) - 10, { weight: 700 });
          if (Math.abs(c.F) > 1e-6) { const L = Lab.clamp(Math.abs(c.F) / 0.1 * 30, 10, 80); D.arrow(ctx, (xl + xr) / 2, v.y(0), (xl + xr) / 2 + Math.sign(c.F) * L, v.y(0), C.pos, 3, 10); D.text(ctx, 'F', (xl + xr) / 2 + Math.sign(c.F) * (L + 12), v.y(0) - 12, { col: C.pos, weight: 700, align: 'center', halo: C.stage }); }
        }
        // graphs
        const gc = S.begin(g), half = g.W / 2, tmax = Math.max(8, t);
        const pm = B0.v * l * (mv ? Math.min(l, FX1 - FX0) : l) * 1.2 || 1, em = Math.max(B0.v * l * (mv ? 1 : l * 2 * Math.PI * 1), 1e-6) * 1.15;
        D.plot(gc, { x: 48, y: 28, w: half - 64, h: g.H - 52 }, { xmin: tmax - 8, xmax: tmax, ymin: -pm, ymax: pm, series: [{ pts: hist.map(([a, b]) => [a, b]), col: C.mag }], yl: 'Flux Φ (Wb), + = out of page', xl: 't (s)' });
        D.plot(gc, { x: half + 32, y: 28, w: half - 48, h: g.H - 52 }, { xmin: tmax - 8, xmax: tmax, ymin: -em, ymax: em, series: [{ pts: hist.map(([a, , e]) => [a, e]), col: C.cut }], yl: 'emf ε (V), + = counterclockwise', xl: 't (s)' });
        rP(Lab.fmt(c.Phi, 'Wb'));
        rE(Lab.fmt(c.eps, 'V'));
        rI(Lab.fmt(Math.abs(c.I), 'A'));
        rD(Math.abs(c.I) < 1e-6 ? 'no current' : c.I > 0 ? 'counterclockwise' : 'clockwise');
        rF(mv ? (Math.abs(c.F) < 1e-9 ? '0 N' : `${Lab.fmt(Math.abs(c.F), 'N')} ${c.F < 0 ? 'backward' : 'forward'}`) : '—');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'rails',
    unit: 13,
    title: 'Motional emf: the sliding bar',
    short: 'A bar on rails: $ε = BLv$, magnetic braking and terminal velocity.',
    lede: 'Pull a metal bar along two rails through a magnetic field. The induced current brakes the bar, so with a steady pull it approaches a terminal velocity.',
    lesson: `
<p>A conducting bar of length $L$ moving at speed $v$ through a perpendicular field $B$ has an emf $ε = BLv$ between its ends. One way to see it: each free charge in the bar feels $qvB$ along the bar. Another: the rails and resistor form a loop whose area grows by $Lv$ every second, so $dΦ/dt = BLv$.</p>
<p>With a resistor $R$ closing the circuit, a current $I = BLv/R$ flows. The bar now carries a current in a magnetic field, so it feels $F_B = ILB = B^2L^2v/R$. By Lenz’s law this force points <b>against</b> the motion: magnetic braking.</p>
<h3>Terminal velocity</h3>
<p>Pull with a constant force $F$. Newton’s second law gives $m~dv/dt = F - B^2L^2v/R$. As the bar speeds up, the braking grows until it balances $F$ at the terminal velocity $v_T = FR/(B^2L^2)$. The approach is exponential with time constant $τ = mR/(B^2L^2)$, the same shape as an RC circuit.</p>
<h3>Energy</h3>
<p>At terminal velocity, the power you supply, $Fv_T$, equals the power dissipated in the resistor, $I^2R$. With no applied force, the bar coasts to a stop exponentially, and all of its kinetic energy becomes thermal energy.</p>`,
    eqs: [
      ['ε = BLv', 'Motional emf of a bar moving perpendicular to $vec{B}$.'],
      ['I = frac{BLv}{R}', 'Current in the circuit.'],
      ['F_B = ILB = frac{B^2L^2v}{R}', 'Magnetic braking force, opposite to $vec{v}$.'],
      ['m frac{dv}{dt} = F - frac{B^2L^2v}{R}', 'Equation of motion with a constant applied force.'],
      ['v_T = frac{FR}{B^2L^2}', 'Terminal velocity.'],
    ],
    tryThis: [
      'Constant pull: watch $v$ approach $v_T$ and check it against the formula.',
      'Double $B$. Predict the new terminal velocity before you look (it drops to one quarter).',
      'At terminal velocity, compare the applied power $Fv$ with $I^2R$ on the power graph.',
      'Initial push: the bar coasts to a stop. Double the mass. What happens to the time constant?',
    ],
    quiz: [
      { q: 'Rails run left to right with a resistor at the left end. A bar slides to the right through a field pointing into the page. The current in the bar flows:', a: ['up the page', 'down the page', 'to the right', 'nowhere: there is no current'], c: 0, why: 'For positive charges in the bar, $vec{v} × vec{B}$ = right × into = up. The loop’s inward flux is increasing, so the induced current is counterclockwise, which is upward in the bar.' },
      { q: 'With a constant applied force, the resistance is doubled. The terminal velocity:', a: ['halves', 'stays the same', 'doubles', 'quadruples'], c: 2, why: '$v_T = FR/(B^2L^2)$. A larger $R$ means less current and weaker braking, so the bar must go faster to balance $F$.' },
      { q: 'The bar is given a push and then released with no applied force. Its speed:', a: ['stays constant', 'drops linearly to zero', 'drops exponentially toward zero', 'oscillates'], c: 2, why: 'The braking force is proportional to $v$, so $dv/dt ∝ -v$: exponential decay with $τ = mR/(B^2L^2)$.' },
    ],
    tips: [
      'Write Newton’s second law with the magnetic force $B^2L^2v/R$, then solve the differential equation by separating variables.',
      'Energy check: at terminal velocity $Fv = I^2R$. This is a quick way to confirm an answer.',
    ],
    sim(S) {
      const v = S.view(2.5, 1.25), g = S.graph(180), RX = -1.05, X0 = -0.75, SPAN = 1.85;
      const mode = S.seg({ id: 'mode', label: 'Experiment', opts: [['force', 'Constant pull'], ['coast', 'Initial push']], value: 'force', on: (m) => { F.show(m === 'force'); v0.show(m === 'coast'); reset(); } });
      const B = S.slider({ id: 'B', label: 'Field $B$ (into page)', min: 0.2, max: 2, step: 0.1, value: 1, fmt: (x) => Lab.fix(x, 1, 'T') });
      const L = S.slider({ id: 'L', label: 'Rail spacing $L$', min: 0.2, max: 0.8, step: 0.05, value: 0.5, fmt: (x) => Lab.fix(x, 2, 'm') });
      const R = S.slider({ id: 'R', label: 'Resistance $R$', min: 0.5, max: 5, step: 0.5, value: 1, fmt: (x) => Lab.fix(x, 1, 'Ω') });
      const m = S.slider({ id: 'm', label: 'Bar mass $m$', min: 0.05, max: 1, step: 0.05, value: 0.2, fmt: (x) => Lab.fix(x, 2, 'kg') });
      const F = S.slider({ id: 'F', label: 'Applied force $F$', min: 0, max: 1, step: 0.05, value: 0.25, fmt: (x) => Lab.fix(x, 2, 'N') });
      const v0 = S.slider({ id: 'v0', label: 'Initial speed $v_0$', min: 0.2, max: 3, step: 0.1, value: 2, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => reset() });
      v0.show(false);
      S.transport({ reset: () => reset() });
      S.note('The rails are long; the bar wraps back to the left of the view. Graphs restart on Reset.');
      const rv = S.readout('Speed $v$'), re = S.readout('emf $BLv$'), ri = S.readout('Current $I$'), rf = S.readout('Braking force'), rt = S.readout('Terminal $v_T$'), rT = S.readout('Time constant $τ$');
      let x = 0, vel = 0, t = 0, hist = [], phase = 0;
      const reset = () => { x = 0; vel = mode.v === 'coast' ? v0.v : 0; t = 0; hist = [[0, vel, 0, 0]]; S.redraw(); };
      const k = () => (B.v * B.v * L.v * L.v) / R.v;
      reset();
      S.step = (dt) => {
        const tau = m.v / k(), vt = mode.v === 'force' ? F.v / k() : 0, nv = vt + (vel - vt) * Math.exp(-dt / tau);
        x += ((vel + nv) / 2) * dt;
        vel = nv;
        t += dt;
        const I = (B.v * L.v * vel) / R.v;
        if (t < 30) hist.push([t, vel, mode.v === 'force' ? F.v * vel : 0, I * I * R.v]);
        phase += Lab.clamp(vel, 0, 3) * 40 * dt;
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        v.fit();
        for (let yy = 16; yy < o.H; yy += 34) for (let xx = 16; xx < o.W; xx += 34) D.bsym(ctx, xx, yy, 5, false, Lab.rgba(C.mag, 0.4));
        const yT = v.y(L.v / 2), yB = v.y(-L.v / 2), bx = v.x(X0 + (((x % SPAN) + SPAN) % SPAN)), rx = v.x(RX);
        ctx.fillStyle = Lab.rgba(C.cut, 0.1); ctx.fillRect(rx, yT, bx - rx, yB - yT);
        D.line(ctx, rx, yT, o.W, yT, C.cu, 5); D.line(ctx, rx, yB, o.W, yB, C.cu, 5);
        D.elem(ctx, 'R', rx, yB, rx, yT, C.ink);
        D.text(ctx, `R = ${Lab.fix(R.v, 1)} Ω`, rx + 18, v.y(0), { size: 12, col: C.mut, halo: C.stage });
        ctx.fillStyle = C.mut; ctx.fillRect(bx - 5, yT - 10, 10, yB - yT + 20);
        const I = (B.v * L.v * vel) / R.v;
        if (I > 1e-5) {
          const path = [[bx, yB], [bx, yT], [rx, yT], [rx, yB], [bx, yB]];
          D.dots(ctx, D.along(path, phase, 26), C.cur, 3.3);
          D.arrow(ctx, bx + 16, v.y(-0.08), bx + 16, v.y(0.08), C.cut, 2.5, 9);
          D.text(ctx, 'I', bx + 28, v.y(0), { col: C.cut, weight: 700 });
        }
        const fb = B.v * I * L.v, sc = 120;
        if (mode.v === 'force' && F.v > 0) { D.arrow(ctx, bx + 8, yT - 26, bx + 8 + Math.min(90, F.v * sc), yT - 26, C.ink, 3, 10); D.text(ctx, 'F applied', bx + 12, yT - 42, { size: 12, weight: 600, halo: C.stage }); }
        if (fb > 1e-4) { D.arrow(ctx, bx - 8, yB + 26, bx - 8 - Math.min(90, fb * sc), yB + 26, C.pos, 3, 10); D.text(ctx, 'magnetic force', bx - 12, yB + 42, { size: 12, weight: 600, col: C.pos, align: 'right', halo: C.stage }); }
        // graphs
        const gc = S.begin(g), half = g.W / 2, tau = m.v / k(), vt = mode.v === 'force' ? F.v / k() : 0, tmax = Math.max(5 * tau, 2);
        const vmax = Math.max(vt, mode.v === 'coast' ? v0.v : 0, 0.1) * 1.15;
        D.plot(gc, { x: 48, y: 28, w: half - 64, h: g.H - 52 }, { xmin: 0, xmax: tmax, ymin: 0, ymax: vmax, series: [{ pts: hist.map(([a, b]) => [a, b]), col: C.cut }], hmarks: mode.v === 'force' ? [{ y: vt, label: 'terminal speed' }] : [], marks: [{ x: tau, label: 'τ' }], yl: 'speed v (m/s)', xl: 't (s)' });
        const pmax = Math.max(...hist.map((h) => Math.max(h[2], h[3])), 0.01) * 1.15;
        D.plot(gc, { x: half + 32, y: 28, w: half - 48, h: g.H - 52 }, { xmin: 0, xmax: tmax, ymin: 0, ymax: pmax, series: [{ pts: hist.map(([a, , p]) => [a, p]), col: C.ink, dash: [6, 4] }, { pts: hist.map(([a, , , p]) => [a, p]), col: C.pos }], yl: 'power (W): Fv dashed, I²R red', xl: 't (s)' });
        rv(Lab.fix(vel, 3, 'm/s')); re(Lab.fmt(B.v * L.v * vel, 'V')); ri(Lab.fmt(I, 'A')); rf(Lab.fmt(fb, 'N'));
        rt(mode.v === 'force' ? Lab.fix(vt, 2, 'm/s') : '0 (no pull)'); rT(Lab.fmt(tau, 's'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'lr',
    unit: 13,
    title: 'Inductance and LR circuits',
    short: 'Self-induced emf, current growth and decay, and energy in an inductor.',
    lede: 'Close the switch and the inductor resists the change: the current grows smoothly instead of jumping. Switch the battery out and the current keeps flowing for a while.',
    lesson: `
<p>Current through a coil makes magnetic flux through its own turns. The <b>inductance</b> $L = NΦ_B/I$ (in henries) measures how much. When the current changes, that flux changes, and Faraday’s law gives a <b>self-induced emf</b> $ε_L = -L~dI/dt$ that opposes the change in current. An inductor doesn’t oppose current; it opposes changes in current.</p>
<h3>Two moments to remember</h3>
<p>Current through an inductor can’t jump. <b>Just after</b> a switch closes, the current is still zero, so the inductor acts like a break in the circuit and all of $ε$ appears across it. <b>Long after</b>, the current is steady, $dI/dt = 0$, and an ideal inductor acts like a plain wire with $I = ε/R$. This is the mirror image of a capacitor.</p>
<h3>Growth and decay</h3>
<p>The loop rule gives $ε - IR - L~dI/dt = 0$, so $I(t) = (ε/R)(1 - e^{-t/τ})$ with $τ = L/R$. Remove the battery (keeping a closed path through $R$) and the current decays as $I_0e^{-t/τ}$. During decay the inductor’s voltage reverses, trying to keep the current going.</p>
<p>An inductor stores energy in its magnetic field: $U_L = frac{1}{2}LI^2$. For a long solenoid, $L = μ_0N^2A/ℓ$.</p>`,
    eqs: [
      ['ε_L = -L frac{dI}{dt}', 'Self-induced emf opposes changes in current.'],
      ['τ = frac{L}{R}', 'Time constant, in seconds.'],
      ['I(t) = frac{ε}{R}(1 - e^{-t/τ})', 'Current growth after the switch closes.'],
      ['I(t) = I_0 e^{-t/τ}', 'Current decay.'],
      ['U_L = frac{1}{2}LI^2', 'Energy stored in the magnetic field.'],
      ['L = frac{μ_0N^2A}{ℓ}', 'Inductance of a long solenoid.'],
    ],
    tryThis: [
      'Switch to A. At $t = 0$, what is $V_L$? What is the current?',
      'Check that the current reaches 63% of $ε/R$ at $t = τ$.',
      'Switch to B. Which way does the current flow now, and what sign is $V_L$?',
      'Increase $L$. What changes: the time constant, the final current, or both?',
    ],
    quiz: [
      { q: 'Just after the switch closes in a series circuit of $ε$, $R$ and $L$:', a: ['$I = ε/R$ and $V_L = 0$', '$I = 0$ and $V_L = ε$', '$I = 0$ and $V_L = 0$', '$I = ε/R$ and $V_L = ε$'], c: 1, why: 'Current through an inductor can’t change instantly, so $I = 0$. Then $V_R = 0$ and the full emf appears across the inductor.' },
      { q: '$L = 4$ H and $R = 2$ Ω. The time constant is:', a: ['0.5 s', '2 s', '8 s', '16 s'], c: 1, why: '$τ = L/R = 4/2 = 2$ s.' },
      { q: 'How much energy is stored in a 2 H inductor carrying 3 A?', a: ['3 J', '6 J', '9 J', '18 J'], c: 2, why: '$U = frac{1}{2}LI^2 = frac{1}{2}(2)(3^2) = 9$ J.' },
    ],
    tips: [
      'Capacitor and inductor are opposites: at $t = 0$ a capacitor is a wire and an inductor is a break; at $t → ∞$ it’s the reverse.',
      'In multi-loop circuits, the current through an inductor just after switching equals the current just before.',
    ],
    sim: (S) => Lab.transient(S, 'LR'),
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'lc',
    unit: 13,
    title: 'LC oscillations',
    short: 'Energy sloshing between a capacitor and an inductor at $ω = 1/sqrt{LC}$.',
    lede: 'A charged capacitor discharges through an inductor, overshoots and recharges the other way, over and over. Watch the energy move between the electric field and the magnetic field.',
    lesson: `
<p>Connect a charged capacitor to an inductor. The capacitor starts to discharge, but the inductor slows the build-up of current. When the capacitor is empty the current is at its maximum, and the inductor keeps it flowing, charging the capacitor the other way. The cycle repeats.</p>
<p>The loop rule gives $q/C + L~dI/dt = 0$, and with $I = dq/dt$:</p>
<p>$frac{d^2q}{dt^2} = -frac{1}{LC}q$</p>
<p>That is the equation of simple harmonic motion, so $q(t) = Q_{max} cos(ωt + ϕ)$ with angular frequency $ω = 1/sqrt{LC}$. The current is $I = dq/dt$, a quarter cycle out of step, with maximum $I_{max} = ωQ_{max}$.</p>
<h3>Energy</h3>
<p>The total energy $q^2/2C + frac{1}{2}LI^2$ stays constant. When the capacitor is fully charged all the energy is electric; a quarter period later it is all magnetic. So $Q_{max}^2/2C = frac{1}{2}LI_{max}^2$.</p>
<h3>Mass–spring analogy</h3>
<p>Charge ↔ position, current ↔ velocity, inductance ↔ mass (inertia against changes), and $1/C$ ↔ spring constant. Then $ω = sqrt{k/m}$ becomes $ω = 1/sqrt{LC}$. Real circuits have some resistance, which drains energy so the oscillation dies away, just like friction.</p>`,
    eqs: [
      ['ω = frac{1}{sqrt{LC}}', 'Angular frequency; $T = 2π sqrt{LC}$.'],
      ['q(t) = Q_{max} cos(ωt + ϕ)', 'Charge oscillates sinusoidally.'],
      ['I_{max} = ωQ_{max}', 'Peak current.'],
      ['frac{Q_{max}^2}{2C} = frac{1}{2}LI_{max}^2', 'Energy moves between C and L.'],
      ['frac{d^2q}{dt^2} = -frac{1}{LC}q', 'The simple-harmonic equation for charge.'],
    ],
    tryThis: [
      'When the charge on the capacitor passes through zero, where is all the energy?',
      'Multiply $L$ by 4. The period doubles. Check it against $T = 2π sqrt{LC}$.',
      'Compare the peak heights of $U_C$ and $U_L$ in the bar chart.',
      'Add resistance (beyond AP). Watch the amplitude shrink as energy turns into heat.',
    ],
    quiz: [
      { q: 'In an ideal LC circuit, when the charge on the capacitor is at its maximum, the current is:', a: ['maximum', 'zero', 'half its maximum', 'in the same direction as before'], c: 1, why: 'All the energy is in the capacitor, so $frac{1}{2}LI^2 = 0$. The current is reversing direction at that instant.' },
      { q: '$L = 0.10$ H and $C = 10$ µF. The angular frequency is:', a: ['100 rad/s', '1000 rad/s', '$10^4$ rad/s', '$10^6$ rad/s'], c: 1, why: '$ω = 1/sqrt{(0.10)(10 × 10^{-6})} = 1/sqrt{10^{-6}} = 1000$ rad/s.' },
      { q: 'The energy stored in the inductor is greatest when:', a: ['the capacitor’s charge is greatest', 'the capacitor’s charge is zero', 'the current is zero', 'the switch first closes'], c: 1, why: 'Energy is conserved. When $q = 0$, $U_C = 0$, so all the energy is in the inductor and the current is at its peak.' },
    ],
    tips: [
      'Use energy conservation to link $Q_{max}$ and $I_{max}$ without solving the differential equation.',
      'If you’re asked to derive $ω$, write the loop rule, substitute $I = dq/dt$, and compare with $d^2x/dt^2 = -ω^2x$.',
    ],
    sim(S) {
      const g = S.graph(190);
      const L = S.slider({ id: 'L', label: 'Inductance $L$', min: 0.1, max: 2, step: 0.05, value: 0.5, fmt: (x) => Lab.fix(x, 2, 'H'), on: () => reset() });
      const Cs = S.slider({ id: 'C', label: 'Capacitance $C$', min: 10, max: 500, step: 10, value: 200, fmt: (x) => `${x} µF`, on: () => reset() });
      const V0 = S.slider({ id: 'V0', label: 'Starting capacitor voltage', min: 1, max: 12, step: 0.5, value: 9, fmt: (x) => Lab.fix(x, 1, 'V'), on: () => reset() });
      const tr = S.check({ id: 'res', label: 'Add resistance (beyond AP)', value: false, on: (b) => Rs.show(b) });
      const Rs = S.slider({ id: 'R', label: 'Resistance $R$', min: 0, max: 30, step: 1, value: 4, fmt: (x) => `${x} Ω` });
      Rs.show(false);
      S.transport({ reset: () => reset(), resetLabel: 'Recharge' });
      const rw = S.readout('$ω = 1/sqrt{LC}$'), rT = S.readout('Period $T$'), rq = S.readout('Charge $q$'), rI = S.readout('Current $I$'), rU = S.readout('Total energy'), rS = S.readout('Animation');
      let q = 0, I = 0, t = 0, hist = [], phase = 0;
      const C_ = () => Cs.v * 1e-6;
      const w = () => 1 / Math.sqrt(L.v * C_());
      const reset = () => { q = C_() * V0.v; I = 0; t = 0; hist = [[0, q, I]]; S.redraw(); };
      reset();
      S.step = (dt) => {
        const T = (2 * Math.PI) / w(), h0 = (dt * T) / 3, n = 40, h = h0 / n, R = tr.v ? Rs.v : 0, LC = L.v * C_();
        const f = (qq, ii) => [ii, -qq / LC - (R / L.v) * ii];
        for (let k = 0; k < n; k++) {
          const [a1, b1] = f(q, I), [a2, b2] = f(q + (a1 * h) / 2, I + (b1 * h) / 2), [a3, b3] = f(q + (a2 * h) / 2, I + (b2 * h) / 2), [a4, b4] = f(q + a3 * h, I + b3 * h);
          q += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
          I += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
        }
        t += h0;
        hist.push([t, q, I]);
        while (hist.length && hist[0][0] < t - 2 * T) hist.shift();
        phase += Lab.clamp(-I / (V0.v * C_() * w()), -1, 1) * 90 * dt;
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, W = o.W, H = o.H;
        const Q0 = V0.v * C_(), Im = Q0 * w(), T = (2 * Math.PI) / w();
        const u = Math.min((W - 2 * Lab.clamp(W * 0.17, 44, 110)) / 5, (H - 110) / 3), ox = (W - 5 * u) / 2, oy = (H - 3 * u) / 2; // side room for the C and L labels
        const p = (x, y) => [ox + x * u, oy + y * u];
        D.elem(ctx, 'C', ...p(0, 3), ...p(0, 0), C.ink);
        D.elem(ctx, 'L', ...p(5, 0), ...p(5, 3), C.ink);
        D.poly(ctx, [p(0, 0), p(5, 0)], C.ink, 2.5);
        D.poly(ctx, [p(0, 3), p(5, 3)], C.ink, 2.5);
        if (tr.v) D.elem(ctx, 'R', ...p(1.5, 3), ...p(3.5, 3), C.ink);
        const [cx, cy] = p(0, 1.5), n = Math.round(Lab.clamp(Math.abs(q) / Q0, 0, 1) * 10);
        for (let k = 0; k < n; k++) { const xx = cx - 13 + (k % 5) * 6.5; D.sign(ctx, xx, cy - 14 - Math.floor(k / 5) * 8, q > 0, 2.6); D.sign(ctx, xx, cy + 14 + Math.floor(k / 5) * 8, q < 0, 2.6); }
        const [lx, ly] = p(5, 1.5);
        if (Math.abs(I) > Im * 0.02) { const len = (Math.abs(I) / Im) * 50; D.arrow(ctx, lx - 34, ly + (Math.sign(-I) * len) / 2, lx - 34, ly - (Math.sign(-I) * len) / 2, C.mag, 2.5, 9); D.text(ctx, 'B', lx - 48, ly, { col: C.mag, weight: 700, align: 'center' }); }
        D.text(ctx, `C = ${Cs.v} µF`, cx - 24, cy, { align: 'right', size: 12, col: C.mut });
        D.text(ctx, `L = ${Lab.fix(L.v, 2)} H`, lx + 30, ly, { size: 12, col: C.mut });
        if (Math.abs(I) > Im * 0.01) D.dots(ctx, D.along([p(0, 0), p(5, 0), p(5, 3), p(0, 3), p(0, 0)], phase, 26), C.cur, 3.2);
        // energy bars and graphs
        const gc = S.begin(g), Uc = (q * q) / (2 * C_()), Ul = 0.5 * L.v * I * I, U0 = (Q0 * Q0) / (2 * C_()), bw = Math.min(200, g.W * 0.34);
        D.text(gc, 'Energy', 14, 14, { weight: 600 });
        D.bars(gc, { x: 10, y: 26, w: bw - 20, h: g.H - 32 }, [{ label: 'in C', v: Uc, col: C.neg }, { label: 'in L', v: Ul, col: C.mag }, { label: 'total', v: Uc + Ul, col: C.ink }], U0 * 1.05);
        const tmax = Math.max(2 * T, t);
        D.plot(gc, { x: bw + 34, y: 28, w: g.W - bw - 50, h: g.H - 52 }, { xmin: tmax - 2 * T, xmax: tmax, ymin: -1.15, ymax: 1.15, series: [{ pts: hist.map(([a, b]) => [a, b / Q0]), col: C.neg }, { pts: hist.map(([a, , c]) => [a, c / Im]), col: C.mag }], yl: 'q/qmax (blue) and I/Imax (purple)', xl: 'last two periods' });
        rw(Lab.fmt(w(), 'rad/s'));
        rT(Lab.fmt(T, 's'));
        rq(Lab.fmt(q, 'C'));
        rI(Lab.fmt(I, 'A'));
        rU(Lab.fmt(Uc + Ul, 'J'));
        rS(`slowed ${Math.round(3 / T)}×`);
      };
    },
  });
})();
