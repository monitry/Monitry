/* Unit 5: Torque and rotational dynamics — rotkin, torque, inertia. See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'rotkin',
    unit: 5,
    title: 'Rotational kinematics',
    short: 'Angle, angular velocity and angular acceleration, and how they link to linear motion.',
    lede: 'A wheel spins up or slows down with constant angular acceleration. Follow one marked point: its speed and acceleration depend on how far it is from the axle.',
    lesson: `
<p>Rotation has its own versions of position, velocity and acceleration. The <b>angle</b> $θ$ (in radians), the <b>angular velocity</b> $ω = dθ/dt$ (rad/s) and the <b>angular acceleration</b> $α = dω/dt$ (rad/s²). Counterclockwise is usually positive.</p>
<p>Every point on a rigid wheel shares the same $θ$, $ω$ and $α$. With constant $α$ the equations match the linear ones: $ω = ω_0 + αt$, $θ = θ_0 + ω_0t + frac{1}{2}αt^2$ and $ω^2 = ω_0^2 + 2αΔθ$.</p>
<h3>Linking to linear motion</h3>
<p>A point a distance $r$ from the axle travels an arc $s = rθ$, so its speed is $v = rω$ (radians make this work). Points further out move faster.</p>
<p>The point has two parts of acceleration. The <b>tangential</b> part $a_t = rα$ changes its speed. The <b>centripetal</b> (radial) part $a_c = v^2/r = ω^2r$ changes its direction and points toward the axle. Even at constant $ω$, every point except the center is accelerating.</p>
<p>One revolution is $2π$ rad, and the frequency $f$ in revolutions per second gives $ω = 2πf$.</p>`,
    eqs: [
      ['ω = frac{dθ}{dt},~~ α = frac{dω}{dt}', ''],
      ['ω = ω_0 + αt', 'Constant $α$.'],
      ['θ = θ_0 + ω_0t + frac{1}{2}αt^2', 'Constant $α$.'],
      ['v = rω,~~ a_t = rα', 'Linear quantities of a point at radius $r$.'],
      ['a_c = ω^2r', 'Toward the axle.'],
    ],
    tryThis: [
      'Set $α = 0$. Which acceleration arrow disappears and which stays?',
      'Move the marked point toward the axle. How do $v$, $a_t$ and $a_c$ change?',
      'Start with $ω_0 > 0$ and $α < 0$. When does the wheel stop and reverse? Check with $ω = ω_0 + αt$.',
      'Compare the shapes of the $θ$–$t$ and $ω$–$t$ graphs with the $x$–$t$ and $v$–$t$ graphs for constant linear acceleration.',
    ],
    quiz: [
      { q: 'A wheel starts from rest with $α = 2$ rad/s². After 3 s it has turned through:', a: ['3 rad', '6 rad', '9 rad', '18 rad'], c: 2, why: '$θ = frac{1}{2}αt^2 = frac{1}{2}(2)(9) = 9$ rad.' },
      { q: 'Two points on a spinning disk are at $r$ and $2r$. The outer point has:', a: ['twice the $ω$', 'twice the speed', 'the same speed', 'half the centripetal acceleration'], c: 1, why: 'All points share $ω$, so $v = rω$ doubles. Centripetal acceleration $ω^2r$ also doubles.' },
      { q: 'A point on a wheel turning at constant $ω$ has:', a: ['no acceleration', 'only tangential acceleration', 'only centripetal acceleration', 'both'], c: 2, why: 'Constant $ω$ means $α = 0$, so $a_t = 0$, but its direction keeps changing, so $a_c = ω^2r ≠ 0$.' },
    ],
    tips: [
      'Keep angles in radians whenever you use $v = rω$ or $s = rθ$.',
      'Translate between linear and angular quantities with $r$ only for a point at that radius, or for rolling without slipping.',
    ],
    sim(S) {
      const g2 = S.graph(180), T = 8;
      let t = 0;
      const w0 = S.slider({ id: 'w0', label: 'Initial $ω_0$', min: -3, max: 6, step: 0.25, value: 1, fmt: (q) => Lab.fix(q, 2, 'rad/s'), on: () => (t = 0) });
      const al = S.slider({ id: 'al', label: 'Angular acceleration $α$', min: -2, max: 2, step: 0.1, value: 0.5, fmt: (q) => Lab.fix(q, 1, 'rad/s²'), on: () => (t = 0) });
      const rp = S.slider({ id: 'rp', label: 'Marked point radius $r$', min: 0.2, max: 1, step: 0.05, value: 1, fmt: (q) => Lab.fix(q, 2, 'm') });
      S.transport({ reset: () => (t = 0), resetLabel: 'Restart' });
      S.note('The wheel has radius 1 m. Counterclockwise is positive. Runs last 8 s.');
      const rT = S.readout('Angle $θ$'), rW = S.readout('$ω$'), rV = S.readout('Speed $v = rω$'), rAt = S.readout('$a_t = rα$'), rAc = S.readout('$a_c = ω^2r$'), rN = S.readout('Revolutions');
      const th = (s) => w0.v * s + 0.5 * al.v * s * s, om = (s) => w0.v + al.v * s;
      S.step = (dt) => { t += dt; if (t > T) t = 0; };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, v = S.view(3.2, 3.2);
        v.fit();
        const cx = v.x(0), cy = v.y(0), R = v.s, a = th(t), w = om(t), r = rp.v;
        D.circle(ctx, cx, cy, R, Lab.rgba(C.obj, 0.18), C.rope, 3);
        for (let k = 0; k < 6; k++) { const b = a + (k * Math.PI) / 3; D.line(ctx, cx, cy, cx + Math.cos(b) * R, cy - Math.sin(b) * R, Lab.rgba(C.rope, 0.5), 2); }
        D.circle(ctx, cx, cy, 6, C.rope);
        // angle arc from the reference line (angle shown modulo one turn)
        D.line(ctx, cx, cy, cx + R + 18, cy, C.mut, 1, [4, 4]);
        const am = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        ctx.strokeStyle = C.cut; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, -am, true); ctx.stroke();
        const px = cx + Math.cos(a) * r * R, py = cy - Math.sin(a) * r * R, tx = -Math.sin(a), ty = Math.cos(a);
        D.line(ctx, cx, cy, px, py, C.rope, 2.5);
        const sv = 22, sa = 16, cap = (q) => Lab.clamp(q, -130, 130);
        D.vec(ctx, px, py, cap(tx * w * r * sv), cap(-ty * w * r * sv), C.vel, 'v');
        // a_t is parallel to v, so draw it from a point nudged outward to keep the two arrows apart
        const ox = Math.cos(a) * 12, oy = -Math.sin(a) * 12;
        if (Math.abs(al.v) > 1e-3) D.vec(ctx, px + ox, py + oy, cap(tx * al.v * r * sa * 2), cap(-ty * al.v * r * sa * 2), C.acc, 'aₜ', { w: 2.2 });
        const ac = w * w * r, len = Math.min(130, ac * sa);
        if (len > 2) D.vec(ctx, px, py, -Math.cos(a) * len, Math.sin(a) * len, C.acc, 'ac', { w: 2.2 });
        D.circle(ctx, px, py, 8, C.force, C.stage, 2);
        // graphs θ(t), ω(t)
        const gc = S.begin(g2), half = (g2.W - 20) / 2, p1 = [], p2 = [];
        for (let i = 0; i <= 100; i++) { const s = (i / 100) * T; p1.push([s, th(s)]); p2.push([s, om(s)]); }
        const rng = (pts) => { const ys = pts.map((q) => q[1]), lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), pad = Math.max(0.5, (hi - lo) * 0.1); return [lo < 0 ? lo - pad : 0, hi > 0 ? hi + pad : 0.5]; };
        const [a1, b1] = rng(p1), [a2, b2] = rng(p2);
        D.plot(gc, { x: 48, y: 30, w: half - 60, h: g2.H - 56 }, { xmin: 0, xmax: T, ymin: a1, ymax: b1, series: [{ pts: p1, col: Lab.rgba(C.cut, 0.25), w: 1.5 }, { pts: p1.filter((q) => q[0] <= t), col: C.cut }], dots: [{ x: t, y: a, col: C.cut }], yl: 'θ (rad)', xl: 't (s)' });
        D.plot(gc, { x: half + 48, y: 30, w: half - 60, h: g2.H - 56 }, { xmin: 0, xmax: T, ymin: a2, ymax: b2, series: [{ pts: p2, col: Lab.rgba(C.vel, 0.25), w: 1.5 }, { pts: p2.filter((q) => q[0] <= t), col: C.vel }], dots: [{ x: t, y: w, col: C.vel }], yl: 'ω (rad/s)', xl: 't (s)' });
        rT(Lab.fix(a, 2, 'rad')); rW(Lab.fix(w, 2, 'rad/s')); rV(Lab.fix(r * w, 2, 'm/s')); rAt(Lab.fix(r * al.v, 2, 'm/s²')); rAc(Lab.fix(ac, 2, 'm/s²')); rN(Lab.fix(a / (2 * Math.PI), 2));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'torque',
    unit: 5,
    title: 'Torque and rotational equilibrium',
    short: 'Balance torques on a beam; torque depends on the lever arm and angle.',
    lede: 'Hang masses on a beam, move the pivot, and add a pull at an angle. The bars compare each torque; take away the supports to see whether the beam balances.',
    lesson: `
<p>A force tends to turn an object about an axis. Its turning effect is the <b>torque</b>:</p>
<p style="text-align:center">$τ = rF~sinθ$</p>
<p>where $r$ is the distance from the axis to where the force acts and $θ$ is the angle between $vec{r}$ and $vec{F}$. Equivalently, $τ = r_⊥F$, where the <b>lever arm</b> $r_⊥$ is the perpendicular distance from the axis to the line of the force. A force pointing straight at the axis has no torque. As a vector, $vec{τ} = vec{r} × vec{F}$; in two dimensions we just call counterclockwise positive.</p>
<h3>Equilibrium</h3>
<p>An object is in <b>static equilibrium</b> when both the net force and the net torque are zero: $Σvec{F} = 0$ and $Στ = 0$. For a balanced beam, the counterclockwise torques equal the clockwise ones. If the net torque is zero about one axis (and the net force is zero), it is zero about every axis, so choose the axis that removes the most unknowns, usually the pivot.</p>
<p>A uniform beam’s weight acts at its center (its center of mass). With the pivot at the center, the beam’s own weight has no torque; move the pivot and it does.</p>`,
    eqs: [
      ['τ = rF~sinθ = r_⊥F', 'Magnitude of torque.'],
      ['vec{τ} = vec{r} × vec{F}', 'Torque as a vector.'],
      ['Στ = 0,~~ Σvec{F} = 0', 'Static equilibrium.'],
      ['τ_g = Mg~x_{cm}', 'Gravity acts at the center of mass.'],
    ],
    tryThis: [
      'Pivot in the middle, beam weight 0: balance 2 kg at 1.5 m with 3 kg. Where must the 3 kg go?',
      'Give the beam mass and move the pivot off center. How much torque does the beam’s own weight now produce?',
      'Turn on the pull at the end and change its angle. At what angle is its torque largest? When is it zero?',
      'Find a balanced setup, then remove the supports. Does the beam stay level?',
    ],
    quiz: [
      { q: 'A 20 N force acts 0.5 m from a pivot at 30° to the beam. The torque is:', a: ['5 N·m', '8.7 N·m', '10 N·m', '20 N·m'], c: 0, why: '$τ = rF~sinθ = 0.5(20)(0.5) = 5$ N·m.' },
      { q: 'A 4 kg mass hangs 1 m left of a pivot. To balance it, a 2 kg mass should hang:', a: ['0.5 m right', '1 m right', '2 m right', '4 m right'], c: 2, why: 'Torques balance: $4g(1) = 2g~x$, so $x = 2$ m.' },
      { q: 'A uniform 6 kg plank, 4 m long, is pivoted 1 m from its left end. The torque from its weight about the pivot is:', a: ['0', '58.8 N·m', '117.6 N·m', '235 N·m'], c: 1, why: 'The weight acts at the center, 1 m from the pivot: $τ = 6(9.8)(1) = 58.8$ N·m.' },
    ],
    tips: [
      'In equilibrium problems, choose the pivot at the point where an unknown force acts: its torque is zero and it drops out.',
      'Show the lever arm or the angle explicitly. Many lost points come from using the wrong distance.',
    ],
    sim(S) {
      const g2 = S.graph(180), L = 4, ms = [{ x: -1.5, m: 2 }, { x: 1.0, m: 3 }];
      let phi = 0, om = 0;
      const xp = S.slider({ id: 'xp', label: 'Pivot position', min: -1.5, max: 1.5, step: 0.1, value: 0, fmt: (q) => Lab.fix(q, 1, 'm') });
      const M = S.slider({ id: 'M', label: 'Beam mass $M$', min: 0, max: 10, step: 0.5, value: 0, fmt: (q) => Lab.fix(q, 1, 'kg') });
      const m1 = S.slider({ id: 'm1', label: 'Mass $m_1$', min: 0, max: 8, step: 0.5, value: 2, fmt: (q) => Lab.fix(q, 1, 'kg'), on: (q) => (ms[0].m = q) });
      const m2 = S.slider({ id: 'm2', label: 'Mass $m_2$', min: 0, max: 8, step: 0.5, value: 3, fmt: (q) => Lab.fix(q, 1, 'kg'), on: (q) => (ms[1].m = q) });
      const pull = S.check({ id: 'pull', label: 'Pull on the right end', value: false });
      const F = S.slider({ id: 'F', label: 'Pull $F$', min: 0, max: 60, step: 1, value: 20, fmt: (q) => `${q} N` });
      const ang = S.slider({ id: 'ang', label: 'Angle from the beam $θ$', min: 0, max: 180, step: 5, value: 90, fmt: (q) => `${q}°` });
      const hold = S.check({ id: 'hold', label: 'Supports under the ends', value: true, on: (q) => { if (q) { phi = 0; om = 0; } } });
      S.note('Drag the hanging masses along the beam. Counterclockwise torque is positive.');
      const rNet = S.readout('Net torque'), rCcw = S.readout('Counterclockwise'), rCw = S.readout('Clockwise'), rArm = S.readout('Lever arm of the pull'), rSt = S.readout('Beam');
      const torques = () => {
        const C = Lab.C, c = Math.cos(phi), list = [];
        list.push({ label: 'beam', t: -(0 - xp.v) * M.v * g * c, col: C.rope });
        ms.forEach((q, i) => list.push({ label: i ? 'm₂' : 'm₁', t: -(q.x - xp.v) * q.m * g * c, col: C.obj }));
        if (pull.v) list.push({ label: 'pull', t: (L / 2 - xp.v) * F.v * Math.sin(ang.v * P.deg), col: C.force });
        return list;
      };
      const inertia = () => (M.v * L * L) / 12 + M.v * xp.v * xp.v + ms.reduce((a, q) => a + q.m * (q.x - xp.v) ** 2, 0) + 0.2;
      S.step = (dt) => {
        if (hold.v) return;
        const net = torques().reduce((a, q) => a + q.t, 0), lim = 18 * P.deg;
        om += (net / inertia()) * dt; om *= 0.995; phi += om * dt;
        if (Math.abs(phi) > lim) { phi = Math.sign(phi) * lim; om = 0; }
      };
      let fr;
      const beamPt = (x) => [xp.v + (x - xp.v) * Math.cos(phi), (x - xp.v) * Math.sin(phi)];
      S.pointer({
        down(px, py) { if (!fr) return null; let best = null, bd = 30; ms.forEach((q) => { const [bx, by] = beamPt(q.x), d = Math.hypot(fr.x(bx) - px, fr.y(by - 0.7) - py); if (d < bd) { bd = d; best = q; } }); return best; },
        move(q, px) { q.x = Lab.clamp(Math.round((xp.v + (fr.wx(px) - xp.v) / Math.cos(phi)) * 10) / 10, -L / 2, L / 2); },
        hover(px, py) { return fr && ms.some((q) => { const [bx, by] = beamPt(q.x); return Math.hypot(fr.x(bx) - px, fr.y(by - 0.7) - py) < 30; }); },
      });
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        fr = P.frame(o, -2.6, 2.6, -1.75, 1.15, 12);
        const gy = fr.y(-1.45);
        D.ground(ctx, 0, gy, o.W, gy, C.rope);
        // pivot
        ctx.fillStyle = C.rope; ctx.beginPath(); ctx.moveTo(fr.x(xp.v), fr.y(-0.06)); ctx.lineTo(fr.x(xp.v) - 22, gy); ctx.lineTo(fr.x(xp.v) + 22, gy); ctx.closePath(); ctx.fill();
        if (hold.v) for (const ex of [-L / 2 + 0.15, L / 2 - 0.15]) { ctx.fillStyle = Lab.rgba(C.mut, 0.4); ctx.fillRect(fr.x(ex) - 14, fr.y(-0.06), 28, gy - fr.y(-0.06)); }
        // beam with metre marks
        const [ax, ay] = beamPt(-L / 2), [bx, by] = beamPt(L / 2);
        D.line(ctx, fr.x(ax), fr.y(ay), fr.x(bx), fr.y(by), Lab.rgba(C.obj, 0.9), 12);
        for (let q = -2; q <= 2; q += 0.5) { const [x, y] = beamPt(q); D.circle(ctx, fr.x(x), fr.y(y), q % 1 === 0 ? 2.5 : 1.5, C.rope); }
        D.circle(ctx, fr.x(xp.v), fr.y(0), 5, C.stage, C.rope, 2);
        if (M.v > 0) { const [cx, cy] = beamPt(0); D.vec(ctx, fr.x(cx), fr.y(cy), 0, M.v * g * 1.1, Lab.rgba(C.force, 0.8), 'Mg', { w: 2 }); }
        ms.forEach((q, i) => {
          if (!q.m) return;
          const [x, y] = beamPt(q.x), X = fr.x(x), Y = fr.y(y), Yb = fr.y(y - 0.7), s = 22 + 4 * Math.sqrt(q.m);
          D.line(ctx, X, Y, X, Yb - s / 2, C.rope, 1.5);
          D.block(ctx, X, Yb, s, s, 0, C.obj, `${q.m}`, { size: 11 });
          D.text(ctx, `${i ? 'm₂' : 'm₁'} at ${Lab.fix(q.x - xp.v, 1)} m`, X, Yb + s / 2 + 12, { size: 11, col: C.mut, align: 'center', halo: C.stage });
        });
        if (pull.v && F.v > 0) {
          const a = ang.v * P.deg + phi, len = F.v * 1.6;
          D.vec(ctx, fr.x(bx), fr.y(by), Math.cos(a) * len, -Math.sin(a) * len, C.force, 'F');
          ctx.strokeStyle = C.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(fr.x(bx), fr.y(by), 24, -phi, -a, true); ctx.stroke();
        }
        // torque bars
        const gc = S.begin(g2), list = torques(), net = list.reduce((a, q) => a + q.t, 0);
        const tm = P.nice(Math.max(10, ...list.map((q) => Math.abs(q.t)), Math.abs(net)) * 1.1);
        D.fit(gc, ['Torque about the pivot (N·m): up = counterclockwise, down = clockwise', 'Torque (N·m): up = counterclockwise', 'Torque (N·m)'], 14, 16, g2.W - 28, { size: 13, weight: 600 });
        D.bars(gc, { x: 14, y: 30, w: g2.W - 28, h: g2.H - 36 }, list.map((q) => ({ label: q.label, v: q.t, col: q.col, txt: Lab.fix(q.t, 1) })).concat([{ label: 'net', v: net, col: C.ink, txt: Lab.fix(net, 1) }]), tm, true);
        const ccw = list.filter((q) => q.t > 0).reduce((a, q) => a + q.t, 0), cw = -list.filter((q) => q.t < 0).reduce((a, q) => a + q.t, 0);
        rNet(Lab.fix(net, 1, 'N·m')); rCcw(Lab.fix(ccw, 1, 'N·m')); rCw(Lab.fix(cw, 1, 'N·m'));
        rArm(pull.v ? Lab.fix((L / 2 - xp.v) * Math.abs(Math.sin(ang.v * P.deg)), 2, 'm') : '—');
        rSt(Math.abs(net) < 0.05 ? 'balanced' : hold.v ? `would tip ${net > 0 ? 'counterclockwise' : 'clockwise'}` : `tipping ${net > 0 ? 'counterclockwise' : 'clockwise'}`);
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'inertia',
    unit: 5,
    title: 'Rotational inertia and Newton’s second law for rotation',
    short: 'Net torque equals rotational inertia times angular acceleration.',
    lede: 'A falling mass pulls a string wrapped around a spool, spinning a wheel. Swap the wheel’s shape and see how the way its mass is spread out changes the angular acceleration.',
    lesson: `
<p>Newton’s second law for rotation about a fixed axis is $Στ = Iα$. The <b>rotational inertia</b> $I$ plays the role of mass: it measures how hard an object is to spin up. It depends on the mass <b>and how far it is from the axis</b>:</p>
<p style="text-align:center">$I = Σm_ir_i^2$, or $I = ∫r^2~dm$ for a continuous object.</p>
<p>A hoop has all its mass at the rim, $I = MR^2$. A solid disk has mass spread inward, $I = frac{1}{2}MR^2$. A solid sphere is even more concentrated, $I = frac{2}{5}MR^2$. Two point masses on a light rod, each at distance $d$, give $I = Md^2$.</p>
<h3>The falling mass</h3>
<p>Tension $T$ in the string acts at the spool radius $r$, giving torque $Tr = Iα$. For the hanging mass, $mg - T = ma$, and the string doesn’t slip, so $a = αr$. Solving: $a = frac{mg}{m + I/r^2}$. A larger $I$ means a smaller $a$, and the tension is closer to $mg$.</p>
<h3>Parallel-axis theorem</h3>
<p>About an axis a distance $d$ from a parallel axis through the center of mass, $I = I_{cm} + Md^2$. For a rod of length $L$: $frac{1}{12}ML^2$ about its center, $frac{1}{3}ML^2$ about its end.</p>`,
    eqs: [
      ['Στ = Iα', 'Newton’s second law for rotation.'],
      ['I = Σm_ir_i^2 = ∫r^2~dm', 'Rotational inertia.'],
      ['I_{hoop} = MR^2,~~ I_{disk} = frac{1}{2}MR^2', ''],
      ['I_{sphere} = frac{2}{5}MR^2,~~ I_{rod,cm} = frac{1}{12}ML^2', ''],
      ['I = I_{cm} + Md^2', 'Parallel-axis theorem.'],
    ],
    tryThis: [
      'Keep the mass and radius fixed and switch between hoop, disk and sphere. Which spins up fastest?',
      'Dumbbell: slide the two masses outward. How does the angular acceleration change?',
      'Increase the spool radius. Why does the hanging mass accelerate faster?',
      'Make the wheel very light. What do $a$ and $T$ approach?',
    ],
    quiz: [
      { q: 'A hoop and a disk have the same mass and radius. The same torque acts on each. The angular acceleration of the disk is:', a: ['half the hoop’s', 'the same', 'twice the hoop’s', 'four times the hoop’s'], c: 2, why: '$α = τ/I$ and $I_{disk} = frac{1}{2}I_{hoop}$, so the disk’s $α$ is twice as big.' },
      { q: 'A uniform rod has $I = frac{1}{12}ML^2$ about its center. About one end it is:', a: ['$frac{1}{12}ML^2$', '$frac{1}{4}ML^2$', '$frac{1}{3}ML^2$', '$ML^2$'], c: 2, why: 'Parallel axis: $I = frac{1}{12}ML^2 + M(L/2)^2 = frac{1}{3}ML^2$.' },
      { q: 'In the falling-mass setup, the tension in the string is:', a: ['equal to $mg$', 'less than $mg$', 'more than $mg$', 'zero'], c: 1, why: 'The hanging mass accelerates downward, so its net force is downward: $T = m(g - a) < mg$.' },
    ],
    tips: [
      'For pulleys with mass, the tensions on the two sides are different. Write $Στ = Iα$ for the pulley and $ΣF = ma$ for each hanging mass.',
      'Link the equations with the no-slip condition $a = αr$.',
    ],
    sim(S) {
      const g2 = S.graph(170), R = 0.4, drop = 1.5;
      let s = 0, v = 0, hold = 0;
      const shape = S.seg({ id: 'sh', label: 'Wheel', opts: [['hoop', 'Hoop'], ['disk', 'Disk'], ['sphere', 'Sphere'], ['dumb', 'Dumbbell']], value: 'disk', on: () => { reset(); d.show(shape.v === 'dumb'); } });
      const M = S.slider({ id: 'M', label: 'Wheel mass $M$', min: 0.5, max: 5, step: 0.5, value: 2, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      const d = S.slider({ id: 'd', label: 'Distance of each mass $d$', min: 0.05, max: 0.4, step: 0.01, value: 0.3, fmt: (q) => Lab.fix(q, 2, 'm'), on: () => reset() });
      const r = S.slider({ id: 'r', label: 'Spool radius $r$', min: 0.04, max: 0.15, step: 0.01, value: 0.08, fmt: (q) => `${Math.round(q * 100)} cm`, on: () => reset() });
      const m = S.slider({ id: 'm', label: 'Hanging mass $m$', min: 0.1, max: 2, step: 0.1, value: 0.5, fmt: (q) => Lab.fix(q, 1, 'kg'), on: () => reset() });
      d.show(false);
      S.transport({ reset: () => reset(), resetLabel: 'Drop again' });
      S.note('The wheel has radius 40 cm. The spool and axle are massless and frictionless.');
      const rI = S.readout('Rotational inertia $I$'), rAl = S.readout('Angular acceleration $α$'), rA = S.readout('Acceleration of $m$'), rT = S.readout('Tension $T$'), rTq = S.readout('Torque $Tr$'), rTm = S.readout('Time to fall 1.5 m');
      const Iof = (k) => (k === 'hoop' ? M.v * R * R : k === 'disk' ? 0.5 * M.v * R * R : k === 'sphere' ? 0.4 * M.v * R * R : M.v * d.v * d.v);
      const acc = (k) => (m.v * g) / (m.v + Iof(k) / (r.v * r.v));
      const reset = () => { s = 0; v = 0; hold = 0; };
      S.step = (dt) => {
        if (s >= drop) { if ((hold += dt) > 0.8) reset(); return; }
        v += acc(shape.v) * dt; s = Math.min(drop, s + v * dt);
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, k = shape.v, a = acc(k), I = Iof(k);
        const fr = P.frame(o, -1.2, 1.2, -2.3, 0.75, 14), cx = fr.x(-0.15), cy = fr.y(0), Rp = R * fr.s, th = s / r.v;
        // ceiling bracket holding the axle
        const ceil = fr.y(0.68);
        D.ground(ctx, cx + 60, ceil, cx - 60, ceil, C.rope);
        ctx.fillStyle = Lab.rgba(C.rope, 0.85); ctx.beginPath(); ctx.moveTo(cx - 14, ceil); ctx.lineTo(cx + 14, ceil); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill();
        if (k === 'dumb') {
          for (const sg of [-1, 1]) { const x = cx + Math.cos(th) * d.v * fr.s * sg, y = cy - Math.sin(th) * d.v * fr.s * sg; D.line(ctx, cx, cy, x, y, C.rope, 3); D.circle(ctx, x, y, 8 + 2 * M.v, C.obj, Lab.rgba(C.ink, 0.5), 1.5); }
          D.circle(ctx, cx, cy, R * fr.s, null, Lab.rgba(C.mut, 0.4), 1, [4, 4]);
        } else D.wheel(ctx, cx, cy, Rp, th, k === 'hoop' ? 'hoop' : k === 'sphere' ? 'sphere' : 'disk');
        // spool and string down the right side
        D.circle(ctx, cx, cy, r.v * fr.s, Lab.rgba(C.rope, 0.6), C.rope, 1.5);
        const sx = cx + r.v * fr.s, ytop = cy, yb = fr.y(-0.55 - s);
        D.line(ctx, sx, ytop, sx, yb, C.rope, 2);
        const bs = 18 + 10 * Math.sqrt(m.v);
        D.block(ctx, sx, yb + bs / 2, bs, bs, 0, C.obj, `${m.v}`, { size: 11 });
        const T = m.v * (g - a);
        D.vec(ctx, sx + bs / 2 + 14, yb + bs / 2, 0, -T * 6, C.force, 'T', { w: 2.2 });
        D.vec(ctx, sx + bs / 2 + 14, yb + bs / 2, 0, m.v * g * 6, C.force, 'mg', { w: 2.2 });
        D.vec(ctx, sx - bs / 2 - 16, yb + bs / 2, 0, Math.min(110, 10 + a * 30), C.acc, 'a', { w: 2.2 });
        D.line(ctx, fr.x(0.9), fr.y(-0.55), fr.x(0.9), fr.y(-0.55 - drop), C.mut, 1, [3, 4]);
        D.text(ctx, '1.5 m', fr.x(0.9) + 6, fr.y(-0.55 - drop / 2), { size: 11, col: C.mut });
        // compare accelerations for every shape
        const gc = S.begin(g2), kinds = [['hoop', 'hoop'], ['disk', 'disk'], ['sphere', 'sphere'], ['dumb', 'dumbbell']];
        D.fit(gc, ['Acceleration of the hanging mass with each wheel (same M, r, m), m/s²', 'Acceleration of m with each wheel (m/s²)', 'a with each wheel (m/s²)'], 14, 16, g2.W - 28, { size: 13, weight: 600 });
        D.bars(gc, { x: 14, y: 30, w: g2.W - 28, h: g2.H - 36 }, kinds.map(([q, lab]) => ({ label: lab, v: acc(q), col: q === k ? C.acc : Lab.rgba(C.acc, 0.3), txt: Lab.fix(acc(q), 3) })), P.nice(Math.max(...kinds.map(([q]) => acc(q))) * 1.15));
        rI(`${Lab.fix(I, 4)} kg·m²`); rAl(Lab.fix(a / r.v, 2, 'rad/s²')); rA(Lab.fix(a, 3, 'm/s²')); rT(Lab.fix(T, 2, 'N')); rTq(Lab.fix(T * r.v, 3, 'N·m')); rTm(Lab.fix(Math.sqrt((2 * drop) / a), 2, 's'));
      };
    },
  });
})();
