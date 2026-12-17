/* Unit 1: Kinematics — graphs, projectile, relative. Also the home-page launcher (Lab.hero). See ../../README.md. */
'use strict';
(function () {
  const { D, P } = Lab, g = Lab.g;

  /* ------------------------------------------------------------------ */
  /* Home page: drag to aim a launcher; balls fly, bounce and fade.       */
  Lab.hero = (S) => {
    const v = S.view(16, 10), L0 = [-6.8, -4.1];
    let aim = [3.2, 4.2], balls = [], clock = 0, drag = false;
    const vel = () => [aim[0] * 2.6, aim[1] * 2.6];
    const fire = () => { const [vx, vy] = vel(); balls.push({ x: L0[0], y: L0[1], vx, vy, age: 0, trail: [] }); clock = 0; };
    S.pointer({
      down(x, y) { drag = true; aim = [Lab.clamp(v.wx(x) - L0[0], 0.4, 7), Lab.clamp(v.wy(y) - L0[1], 0.2, 6)]; return 'aim'; },
      move(_, x, y) { aim = [Lab.clamp(v.wx(x) - L0[0], 0.4, 7), Lab.clamp(v.wy(y) - L0[1], 0.2, 6)]; },
      up() { drag = false; fire(); },
      hover: () => true,
    });
    S.step = (dt) => {
      clock += dt;
      if (clock > 1.6 && !drag) fire();
      for (const b of balls) {
        for (let k = 0; k < 4; k++) {
          const h = dt / 4;
          b.vy -= g * h; b.x += b.vx * h; b.y += b.vy * h;
          if (b.y < -4.5 + 0.18 && b.vy < 0) { b.y = -4.5 + 0.18; b.vy *= -0.62; b.vx *= 0.86; }
          if (Math.abs(b.x) > 7.8) { b.x = Math.sign(b.x) * 7.8; b.vx *= -0.6; }
        }
        b.age += dt;
        if ((b.trail.length === 0 || b.age - b.trail[b.trail.length - 1][2] > 0.06) && b.age < 3) b.trail.push([b.x, b.y, b.age]);
      }
      balls = balls.filter((b) => b.age < 5).slice(-6);
    };
    S.draw = () => {
      const o = S.main, ctx = S.begin(o), C = Lab.C;
      v.fit();
      D.grid(ctx, o.W, o.H, v.s, C.grid, v.ox, v.oy);
      D.ground(ctx, 0, v.y(-4.5), o.W, v.y(-4.5), C.rope);
      // predicted ideal path
      const [vx, vy] = vel(), pts = [];
      for (let t = 0; t < 4; t += 0.04) { const y = L0[1] + vy * t - 0.5 * g * t * t; if (y < -4.5) break; pts.push([v.x(L0[0] + vx * t), v.y(y)]); }
      ctx.setLineDash([4, 6]);
      D.poly(ctx, pts, Lab.rgba(C.mut, 0.7), 1.5);
      ctx.setLineDash([]);
      for (const b of balls) {
        const fade = Lab.clamp(1 - (b.age - 3.5) / 1.5, 0, 1);
        for (const [x, y] of b.trail) D.circle(ctx, v.x(x), v.y(y), 2.6, Lab.rgba(C.cut, 0.45 * fade));
        D.circle(ctx, v.x(b.x), v.y(b.y), 0.18 * v.s + 3, Lab.rgba(C.obj, fade), Lab.rgba(C.ink, 0.5 * fade), 1.5);
        if (fade > 0.5) D.arrow(ctx, v.x(b.x), v.y(b.y), v.x(b.x + b.vx * 0.12), v.y(b.y + b.vy * 0.12), Lab.rgba(C.vel, fade), 2.2, 8);
      }
      // launcher and aiming arrow
      const ang = Math.atan2(aim[1], aim[0]);
      D.block(ctx, v.x(L0[0]), v.y(L0[1]), 46, 18, ang, C.rope);
      D.circle(ctx, v.x(L0[0]), v.y(L0[1]) + 6, 10, C.cu);
      D.vec(ctx, v.x(L0[0]), v.y(L0[1]), aim[0] * v.s, -aim[1] * v.s, C.vel, `${Lab.fix(Math.hypot(vx, vy), 1)} m/s`, { w: 3 });
    };
  };

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'graphs',
    unit: 1,
    title: 'Motion graphs and calculus',
    short: 'Position, velocity and acceleration as slopes and areas.',
    lede: 'A cart moves along a track. Its position, velocity and acceleration graphs build up as it goes: velocity is the slope of the position graph, and the area under each graph gives the change in the one above it.',
    lesson: `
<p>In one dimension, motion is described by position $x(t)$, velocity $v(t)$ and acceleration $a(t)$. Calculus links them: velocity is the rate of change of position and acceleration is the rate of change of velocity,
$v = dx/dt$ and $a = dv/dt$.</p>
<p>On a graph, a derivative is a <b>slope</b>. The slope of the tangent line on the $x$–$t$ graph is the velocity at that instant, and the slope of the $v$–$t$ graph is the acceleration.</p>
<p>Going the other way, an integral is an <b>area</b>. The area under the $v$–$t$ graph from $0$ to $t$ is the displacement, $Δx = ∫v~dt$, and the area under the $a$–$t$ graph is the change in velocity, $Δv = ∫a~dt$. Area below the axis counts as negative.</p>
<h3>Constant acceleration</h3>
<p>When $a$ is constant, integrating twice gives the familiar equations: $v = v_0 + at$ and $x = x_0 + v_0t + frac{1}{2}at^2$. These only work for constant acceleration. If $a$ changes with time, as in the second mode where $a = kt$, you must integrate: $v = v_0 + frac{1}{2}kt^2$ and $x = x_0 + v_0t + frac{1}{6}kt^3$.</p>
<p>Speed is the magnitude of velocity. An object <b>speeds up</b> when $v$ and $a$ have the same sign and <b>slows down</b> when they have opposite signs, whichever direction it is moving.</p>`,
    eqs: [
      ['v = frac{dx}{dt},~~ a = frac{dv}{dt}', 'Velocity and acceleration are slopes.'],
      ['Δx = ∫v~dt,~~ Δv = ∫a~dt', 'Displacement and velocity change are areas.'],
      ['v = v_0 + at', 'Constant acceleration only.'],
      ['x = x_0 + v_0t + frac{1}{2}at^2', 'Constant acceleration only.'],
      ['v^2 = v_0^2 + 2a(x - x_0)', 'Constant acceleration, no time needed.'],
    ],
    tryThis: [
      'Set $a = 0$. What shape is the $x$–$t$ graph? What is the area under the $a$–$t$ graph?',
      'Set $v_0 = 4$ m/s and $a = -2$ m/s². Find the moment the cart turns around. What is the slope of the $x$–$t$ graph there?',
      'With $v_0 = 4$ and $a = -2$, pause at $t = 3$ s. Is the cart speeding up or slowing down? Check the signs of $v$ and $a$.',
      'Switch to $a = kt$. Why is the $v$–$t$ graph now a curve instead of a straight line?',
    ],
    quiz: [
      { q: 'The slope of a tangent line on a position–time graph gives the:', a: ['acceleration', 'instantaneous velocity', 'displacement', 'average speed'], c: 1, why: 'Velocity is the derivative of position, $v = dx/dt$, which is the slope of the tangent line.' },
      { q: 'A cart has $v = 3$ m/s and $a = -1$ m/s². At this moment the cart is:', a: ['speeding up, moving forward', 'slowing down, moving forward', 'speeding up, moving backward', 'at rest'], c: 1, why: 'The velocity is positive (moving forward) and the acceleration is opposite to it, so the speed is decreasing.' },
      { q: 'An object’s acceleration is $a = 6t$ (SI units) and it starts from rest. Its velocity at $t = 2$ s is:', a: ['6 m/s', '12 m/s', '24 m/s', '3 m/s'], c: 1, why: '$v = ∫_0^2 6t~dt = 3t^2 |_0^2 = 12$ m/s. You can’t use $v = at$ because $a$ is not constant.' },
    ],
    tips: [
      'On free-response graphs, label axes with quantities and units, and make slopes and curvature consistent with your other graphs.',
      'When acceleration depends on time, integrate. The constant-acceleration equations give wrong answers.',
    ],
    sim(S) {
      const T = 6, g2 = S.graph(210);
      let t = 0;
      const mode = S.seg({ id: 'mode', label: 'Acceleration', opts: [['const', 'Constant $a$'], ['jerk', 'Changing: $a = kt$']], value: 'const', on: () => { t = 0; vis(); } });
      const v0 = S.slider({ id: 'v0', label: 'Initial velocity $v_0$', min: -5, max: 5, step: 0.5, value: 4, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => (t = 0) });
      const aS = S.slider({ id: 'a', label: 'Acceleration $a$', min: -3, max: 3, step: 0.25, value: -2, fmt: (x) => Lab.fix(x, 2, 'm/s²'), on: () => (t = 0) });
      const kS = S.slider({ id: 'k', label: 'Rate of change $k$', min: -1.5, max: 1.5, step: 0.1, value: 0.6, fmt: (x) => Lab.fix(x, 1, 'm/s³'), on: () => (t = 0) });
      const tS = S.slider({ id: 't', label: 'Time $t$', min: 0, max: T, step: 0.01, value: 0, fmt: (x) => Lab.fix(x, 2, 's'), on: (x) => { t = x; S.setPlaying(false); } });
      S.transport({ reset: () => { t = 0; tS.set(0); }, resetLabel: 'Restart' });
      S.note('Drag the time slider to scrub through the motion. Dots above the track mark the cart every 0.5 s.');
      const vis = () => { aS.show(mode.v === 'const'); kS.show(mode.v === 'jerk'); };
      vis();
      const rX = S.readout('Position $x$'), rV = S.readout('Velocity $v$'), rA = S.readout('Acceleration $a$'), rAv = S.readout('Area under $v$–$t$ ($Δx$)'), rAa = S.readout('Area under $a$–$t$ ($Δv$)'), rS = S.readout('Motion');
      const f = (tt) => {
        const u = v0.v;
        if (mode.v === 'const') { const a = aS.v; return [u * tt + 0.5 * a * tt * tt, u + a * tt, a]; }
        const k = kS.v;
        return [u * tt + (k * tt ** 3) / 6, u + 0.5 * k * tt * tt, k * tt];
      };
      S.step = (dt) => { t += dt; if (t > T) t = 0; tS.set(t); };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C;
        let lo = 0, hi = 0;
        for (let k = 0; k <= 60; k++) { const x = f((k / 60) * T)[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); }
        const span = Math.max(hi - lo, 4), fr = P.frame(o, lo - span * 0.08, hi + span * 0.08, -span * 0.25, span * 0.25, 30);
        const ty = o.H * 0.62;
        // track with distance ticks
        D.ground(ctx, 20, ty, o.W - 20, ty, C.rope);
        const step = P.nice(span / 8);
        for (let x = Math.ceil((lo - span * 0.08) / step) * step; x <= hi + span * 0.08; x += step) {
          D.line(ctx, fr.x(x), ty, fr.x(x), ty + 6, C.mut, 1);
          D.text(ctx, `${+x.toFixed(2)}`, fr.x(x), ty + 30, { size: 11, col: C.mut, align: 'center' });
        }
        D.text(ctx, 'x (m)', o.W - 22, ty + 46, { size: 11, col: C.mut, align: 'right' });
        // motion diagram
        for (let s = 0; s <= t + 1e-9; s += 0.5) D.circle(ctx, fr.x(f(s)[0]), ty - 62, 4, Lab.rgba(C.cut, 0.55));
        D.text(ctx, 'every 0.5 s', 22, ty - 62, { size: 11, col: C.mut });
        const [x, vv, a] = f(t), cx = fr.x(x);
        D.block(ctx, cx, ty - 17, 52, 22, 0, C.obj);
        D.circle(ctx, cx - 15, ty - 4, 5, C.rope);
        D.circle(ctx, cx + 15, ty - 4, 5, C.rope);
        const sc = 26;
        D.vec(ctx, cx, ty - 34, vv * sc, 0, C.vel, 'v', { off: 10 });
        D.vec(ctx, cx, ty - 92, a * sc, 0, C.acc, 'a', { off: 10 });
        if (Math.abs(a) < 0.02) D.text(ctx, 'a = 0', cx, ty - 92, { size: 12, col: C.acc, align: 'center', weight: 700 });
        if (Math.abs(vv) < 0.02) D.text(ctx, 'v = 0', cx, ty - 44, { size: 12, col: C.vel, align: 'center', weight: 700 });
        // graphs: x, v, a side by side
        const gc = S.begin(g2), w3 = (g2.W - 30) / 3, pts = [[], [], []];
        for (let k = 0; k <= 120; k++) { const s = (k / 120) * T, r = f(s); pts.forEach((p, i) => p.push([s, r[i]])); }
        const lim = (i) => { const m = Math.max(...pts[i].map((p) => Math.abs(p[1])), 0.5); return P.nice(m * 1.1); };
        const sofar = (i) => pts[i].filter((p) => p[0] <= t).concat([[t, f(t)[i]]]);
        const box = (k) => ({ x: 16 + k * (w3 + 6) + 22, y: 30, w: w3 - 30, h: g2.H - 56 });
        const names = ['x (m)', 'v (m/s)', 'a (m/s²)'], cols = [C.cut, C.vel, C.acc];
        const ax = [0, 1, 2].map((i) => {
          const L = lim(i);
          return D.plot(gc, box(i), { xmin: 0, xmax: T, ymin: -L, ymax: L, series: [{ pts: pts[i], col: Lab.rgba(cols[i], 0.25), w: 1.6 }, { pts: sofar(i), col: cols[i] }], dots: [{ x: t, y: f(t)[i], col: cols[i] }], yl: names[i], xl: 't (s)' });
        });
        // area shading under v and a, tangent line on x
        P.shade(gc, sofar(1), ax[1].X, ax[1].Y, Lab.rgba(C.vel, 0.16));
        P.shade(gc, sofar(2), ax[2].X, ax[2].Y, Lab.rgba(C.acc, 0.16));
        const b0 = box(0);
        gc.save(); gc.beginPath(); gc.rect(b0.x, b0.y, b0.w, b0.h); gc.clip();
        D.line(gc, ax[0].X(t - 1.2), ax[0].Y(x - vv * 1.2), ax[0].X(t + 1.2), ax[0].Y(x + vv * 1.2), C.ink, 1.5, [5, 3]);
        gc.restore();
        rX(Lab.fix(x, 2, 'm')); rV(Lab.fix(vv, 2, 'm/s')); rA(Lab.fix(a, 2, 'm/s²'));
        rAv(Lab.fix(x, 2, 'm')); rAa(Lab.fix(vv - v0.v, 2, 'm/s'));
        rS(Math.abs(vv) < 0.02 ? 'momentarily at rest' : Math.abs(a) < 0.02 ? 'constant speed' : vv * a > 0 ? 'speeding up' : 'slowing down');
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'projectile',
    unit: 1,
    title: 'Projectile motion',
    short: 'Independent horizontal and vertical motion under gravity.',
    lede: 'Launch a ball and watch its velocity split into a horizontal part that never changes and a vertical part that changes by 9.8 m/s every second. Earlier paths stay on screen so you can compare launches.',
    lesson: `
<p>Once a projectile leaves the launcher, the only force on it (ignoring air) is gravity, which points straight down. So the acceleration is $a_x = 0$ and $a_y = -g$, and the two directions can be treated <b>separately</b>, linked only by time.</p>
<p>Horizontally, the velocity $v_x = v_0~cosθ$ never changes, so $x = v_0~cosθ~t$. The dots on the path are equally spaced in time, and they are equally spaced sideways too.</p>
<p>Vertically, the motion is free fall with initial velocity $v_0~sinθ$: $v_y = v_0~sinθ - gt$ and $y = h + v_0~sinθ~t - frac{1}{2}gt^2$. At the top of the path, $v_y = 0$ but $v_x$ does not, so the speed there is $v_0~cosθ$, not zero. The acceleration is $g$ downward the whole time, including at the top.</p>
<h3>Range</h3>
<p>Launched from ground level, the ball lands after $t = 2v_0~sinθ/g$, so the range is $R = v_0^2~sin2θ/g$. It is largest at 45°, and complementary angles such as 30° and 60° give the same range. Launched from a height, the best angle is less than 45°. To find the flight time, solve the $y$ equation for $y = 0$ (a quadratic).</p>`,
    eqs: [
      ['v_x = v_0~cosθ', 'Constant: no horizontal force.'],
      ['v_y = v_0~sinθ - gt', 'Vertical velocity changes at rate $g$.'],
      ['x = v_0~cosθ~t', ''],
      ['y = h + v_0~sinθ~t - frac{1}{2}gt^2', ''],
      ['R = frac{v_0^2~sin2θ}{g}', 'Range, launched and landing at the same height.'],
    ],
    tryThis: [
      'With $h = 0$, launch at 30° and then 60° with the same speed. Compare the ranges and the flight times.',
      'Find the angle that gives the largest range from $h = 0$. Then raise $h$ to 20 m. Is 45° still the best angle?',
      'Watch the velocity components. Which one changes, and by how much each second?',
      'Launch horizontally ($θ = 0$) from 20 m. Compare the flight time with a ball simply dropped from 20 m: $t = sqrt{2h/g}$.',
    ],
    quiz: [
      { q: 'At the highest point of its path, a projectile’s acceleration is:', a: ['zero', '$g$ downward', '$g$ upward', 'horizontal'], c: 1, why: 'Gravity acts the whole time, so $a = g$ downward everywhere, including at the top where only $v_y$ is zero.' },
      { q: 'A ball is launched at 20 m/s at 30° above horizontal from level ground. Its speed at the top is about:', a: ['0 m/s', '10 m/s', '17 m/s', '20 m/s'], c: 2, why: 'At the top only the horizontal component remains: $v_0~cos30° ≈ 17.3$ m/s.' },
      { q: 'Two balls leave a table at the same moment: one is dropped and one is fired horizontally. Which lands first?', a: ['the dropped ball', 'the fired ball', 'they land together', 'it depends on the launch speed'], c: 2, why: 'Vertical motion is independent of horizontal motion. Both start with $v_y = 0$ and fall the same height, so they land at the same time.' },
    ],
    tips: [
      'Split the initial velocity into components first, and write separate $x$ and $y$ equations sharing the same $t$.',
      'Use the vertical motion to find the time, then the horizontal motion to find the distance.',
    ],
    sim(S) {
      const g2 = S.graph(170), trails = [];
      let t = 0, hold = 0;
      const v0 = S.slider({ id: 'v0', label: 'Launch speed $v_0$', min: 2, max: 30, step: 0.5, value: 15, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => restart() });
      const th = S.slider({ id: 'th', label: 'Launch angle $θ$', min: 0, max: 90, step: 1, value: 45, fmt: (x) => `${x}°`, on: () => restart() });
      const h0 = S.slider({ id: 'h', label: 'Launch height $h$', min: 0, max: 30, step: 1, value: 0, fmt: (x) => `${x} m`, on: () => restart() });
      const comp = S.check({ id: 'comp', label: 'Show velocity components', value: true });
      S.transport({ reset: () => { trails.length = 0; restart(); }, resetLabel: 'Clear old paths' });
      S.note('Each finished flight stays on screen (up to four) so you can compare launches. Dots are 0.25 s apart.');
      const rT = S.readout('Time of flight'), rH = S.readout('Maximum height'), rR = S.readout('Range'), rI = S.readout('Impact speed'), rVx = S.readout('$v_x$ now'), rVy = S.readout('$v_y$ now');
      const k = () => { const a = th.v * P.deg; return { vx: v0.v * Math.cos(a), vy: v0.v * Math.sin(a), h: h0.v }; };
      const tf = () => { const { vy, h } = k(); return (vy + Math.sqrt(vy * vy + 2 * g * h)) / g; };
      const pos = (s) => { const { vx, vy, h } = k(); return [vx * s, h + vy * s - 0.5 * g * s * s]; };
      const path = () => { const T = tf(), out = []; for (let i = 0; i <= 80; i++) out.push(pos((i / 80) * T)); return out; };
      const restart = () => { t = 0; hold = 0; };
      S.step = (dt) => {
        const T = tf();
        if (t < T) { t = Math.min(T, t + dt); if (t >= T) { trails.push({ pts: path(), label: `${v0.v} m/s, ${th.v}°` }); while (trails.length > 4) trails.shift(); } }
        else if ((hold += dt) > 1.4) restart();
      };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, T = tf(), cur = path();
        let xm = 5, ym = 3;
        for (const p of cur.concat(...trails.map((q) => q.pts))) { xm = Math.max(xm, p[0]); ym = Math.max(ym, p[1]); }
        const fr = P.frame(o, -xm * 0.06, xm * 1.06, -ym * 0.08, ym * 1.15, 26);
        const gy = fr.y(0);
        const st = P.nice(xm / 7);
        for (let x = 0; x <= xm * 1.05; x += st) { D.line(ctx, fr.x(x), gy, fr.x(x), gy + 5, C.mut, 1); D.text(ctx, `${+x.toFixed(1)} m`, fr.x(x), gy + 16, { size: 11, col: C.mut, align: 'center' }); }
        D.ground(ctx, 0, gy, o.W, gy, C.rope);
        if (h0.v > 0) { ctx.fillStyle = Lab.rgba(C.mut, 0.25); ctx.fillRect(fr.x(0) - 30, fr.y(h0.v), 30, gy - fr.y(h0.v)); }
        trails.forEach((q, i) => D.poly(ctx, q.pts.map(([x, y]) => [fr.x(x), fr.y(y)]), Lab.rgba(C.mut, 0.25 + 0.12 * i), 1.6));
        D.poly(ctx, cur.map(([x, y]) => [fr.x(x), fr.y(y)]), Lab.rgba(C.cut, 0.35), 1.5);
        for (let s = 0; s <= t + 1e-9; s += 0.25) { const [x, y] = pos(s); D.circle(ctx, fr.x(x), fr.y(y), 3.2, C.cut); }
        // apex and landing marks
        const { vx, vy } = k(), ta = Math.max(0, vy / g), apex = pos(ta);
        if (vy > 0.2) D.text(ctx, `max ${Lab.fix(apex[1], 1, 'm')}`, fr.x(apex[0]), fr.y(apex[1]) - 14, { size: 12, col: C.mut, align: 'center', halo: C.stage });
        D.text(ctx, `R = ${Lab.fix(vx * T, 1, 'm')}`, fr.x(vx * T), gy - 14, { size: 12, col: C.mut, align: 'center', halo: C.stage });
        // launcher
        D.block(ctx, fr.x(0), fr.y(h0.v), 34, 14, th.v * P.deg, C.rope);
        // ball and vectors
        const [x, y] = pos(t), vyn = vy - g * t, px = fr.x(x), py = fr.y(y), sc = 3.2;
        if (comp.v) {
          D.vec(ctx, px, py, vx * sc, 0, Lab.rgba(C.vel, 0.7), 'vx', { w: 2, off: 11 });
          D.vec(ctx, px, py, 0, -vyn * sc, Lab.rgba(C.vel, 0.7), 'vy', { w: 2, off: 11 });
        }
        D.vec(ctx, px, py, vx * sc, -vyn * sc, C.vel, 'v');
        D.vec(ctx, px - 30, py - 10, 0, 34, C.acc, 'g', { w: 2, off: 10 });
        D.circle(ctx, px, py, 8, C.obj, Lab.rgba(C.ink, 0.5), 1.5);
        // graph of the components
        const gc = S.begin(g2), vm = P.nice(Math.max(v0.v, Math.abs(vy - g * T)) * 1.05);
        D.plot(gc, { x: 48, y: 30, w: g2.W - 66, h: g2.H - 56 }, { xmin: 0, xmax: Math.max(T, 0.5), ymin: -vm, ymax: vm,
          series: [{ pts: [[0, vx], [T, vx]], col: Lab.rgba(C.vel, 0.45), dash: [6, 4], w: 2 }, { pts: [[0, vy], [T, vy - g * T]], col: C.vel }],
          dots: [{ x: t, y: vx, col: Lab.rgba(C.vel, 0.6) }, { x: t, y: vyn, col: C.vel }], yl: ['vx (dashed) and vy (solid), m/s', 'vx dashed, vy solid (m/s)', 'v (m/s)'], xl: 't (s)' });
        rT(Lab.fix(T, 2, 's')); rH(Lab.fix(Math.max(h0.v, apex[1]), 2, 'm')); rR(Lab.fix(vx * T, 2, 'm'));
        rI(Lab.fix(Math.hypot(vx, vy - g * T), 2, 'm/s')); rVx(Lab.fix(vx, 2, 'm/s')); rVy(Lab.fix(vyn, 2, 'm/s'));
      };
    },
  });

  /* ------------------------------------------------------------------ */
  Lab.topic({
    id: 'relative',
    unit: 1,
    title: 'Relative motion',
    short: 'Velocities add as vectors between reference frames.',
    lede: 'A boat crosses a river that is 100 m wide. Its velocity relative to the ground is its velocity relative to the water plus the water’s velocity. Switch frames to see the same trip from a raft drifting with the current.',
    lesson: `
<p>Velocity is always measured relative to something: a <b>reference frame</b>. If the boat moves at $vec{v}_{BW}$ relative to the water, and the water moves at $vec{v}_{WG}$ relative to the ground, then relative to the ground</p>
<p style="text-align:center">$vec{v}_{BG} = vec{v}_{BW} + vec{v}_{WG}$</p>
<p>The subscripts chain: the inner letters (W) cancel. These are <b>vector</b> sums, so draw them tip to tail. The triangle in the corner of the simulation does exactly that.</p>
<h3>Crossing a river</h3>
<p>Only the component of velocity straight across the river gets the boat to the far bank. Pointing straight across gives the shortest crossing time, $t = d/v_{BW}$, but the current carries the boat downstream. To land directly opposite, aim upstream at an angle where the upstream part of the boat’s velocity cancels the current, $v_{BW}~sinθ = v_{WG}$. That trip takes longer, and it’s impossible if the current is faster than the boat.</p>
<p>All frames moving at constant velocity relative to each other are equally valid: in each, objects obey the same laws and see the same accelerations. Only the velocities differ.</p>`,
    eqs: [
      ['vec{v}_{AC} = vec{v}_{AB} + vec{v}_{BC}', 'Chain the frames; the inner letters match.'],
      ['vec{v}_{AB} = -vec{v}_{BA}', 'Swapping the order reverses the vector.'],
      ['t = frac{d}{v_{across}}', 'Only the cross-river component matters for the time.'],
      ['sinθ = frac{v_{WG}}{v_{BW}}', 'Heading upstream that lands straight across.'],
    ],
    tryThis: [
      'Point straight across ($θ = 0$). Change the current. Does the crossing time change? Does the drift change?',
      'Find the heading that lands the boat directly opposite its start. Compare with $sinθ = v_{WG}/v_{BW}$.',
      'Make the current faster than the boat. Can you still land directly opposite?',
      'Switch to the water frame. What does the boat’s path look like now, and why?',
    ],
    quiz: [
      { q: 'A boat heads straight across a river at 4 m/s relative to the water. The current is 3 m/s. Its speed relative to the ground is:', a: ['1 m/s', '3 m/s', '5 m/s', '7 m/s'], c: 2, why: 'The velocities are perpendicular, so $v_{BG} = sqrt{4^2 + 3^2} = 5$ m/s.' },
      { q: 'Doubling the current speed (boat heading straight across) makes the crossing time:', a: ['double', 'halve', 'stay the same', 'increase slightly'], c: 2, why: 'The crossing time depends only on the across component, $d/v_{BW}$, which the current does not change. Only the drift increases.' },
      { q: 'A passenger walks at 1.5 m/s toward the back of a train moving forward at 20 m/s. Relative to the ground the passenger moves:', a: ['21.5 m/s forward', '18.5 m/s forward', '18.5 m/s backward', '1.5 m/s backward'], c: 1, why: '$v_{PG} = v_{PT} + v_{TG} = -1.5 + 20 = 18.5$ m/s forward.' },
    ],
    tips: [
      'Write the subscripts carefully and check that they chain. Most mistakes are a vector added in the wrong direction.',
      'Draw the vector triangle before calculating; use components if the vectors are not perpendicular.',
    ],
    sim(S) {
      const W = 100;
      let t = 0, hold = 0;
      const u = S.slider({ id: 'u', label: 'Current speed $v_{WG}$', min: 0, max: 4, step: 0.1, value: 1.5, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => restart() });
      const vb = S.slider({ id: 'vb', label: 'Boat speed in water $v_{BW}$', min: 1, max: 6, step: 0.1, value: 3, fmt: (x) => Lab.fix(x, 1, 'm/s'), on: () => restart() });
      const hd = S.slider({ id: 'hd', label: 'Heading (+ = upstream)', min: -60, max: 75, step: 1, value: 0, fmt: (x) => `${x}°`, on: () => restart() });
      const frame = S.seg({ id: 'fr', label: 'Watch from', opts: [['ground', 'The bank'], ['water', 'A raft on the water']], value: 'ground' });
      S.transport({ reset: () => restart(), resetLabel: 'Restart' });
      S.note('Time runs 8× faster than real time. The current flows to the right.');
      const rT = S.readout('Crossing time'), rD = S.readout('Drift'), rG = S.readout('Speed over ground'), rB = S.readout('Heading to land opposite');
      const restart = () => { t = 0; hold = 0; };
      const vel = () => { const a = hd.v * P.deg; return { bx: -vb.v * Math.sin(a), by: vb.v * Math.cos(a) }; };
      const tc = () => W / Math.max(vel().by, 1e-6);
      S.step = (dt) => { const T = tc(); if (t < T) t = Math.min(T, t + dt * 8); else if ((hold += dt) > 1.2) restart(); };
      S.draw = () => {
        const o = S.main, ctx = S.begin(o), C = Lab.C, { bx, by } = vel(), T = tc(), water = frame.v === 'water';
        const shift = (s) => (water ? u.v * s : 0); // the raft frame moves right with the current
        const gx = (s) => (u.v + bx) * s - shift(s);
        const drift = (u.v + bx) * T;
        const xs = [0, gx(T), -u.v * T * (water ? 1 : 0)];
        const lo = Math.min(...xs) - 25, hi = Math.max(...xs) + 25;
        const fr = P.frame(o, lo, hi, -18, W + 18, 22);
        // water and banks
        ctx.fillStyle = Lab.rgba(C.vel, 0.08);
        ctx.fillRect(0, fr.y(W), o.W, fr.y(0) - fr.y(W));
        ctx.fillStyle = Lab.rgba(C.good, 0.12);
        ctx.fillRect(0, 0, o.W, fr.y(W)); ctx.fillRect(0, fr.y(0), o.W, o.H - fr.y(0));
        D.line(ctx, 0, fr.y(0), o.W, fr.y(0), C.rope, 2); D.line(ctx, 0, fr.y(W), o.W, fr.y(W), C.rope, 2);
        // ripples move with the water (still in the raft frame); posts on the banks move in the raft frame
        const rp = 30;
        for (let yy = 12; yy < W; yy += 22) for (let xx = Math.floor((lo - 60) / rp) * rp; xx < hi + 60; xx += rp) {
          const wx = xx + (water ? 0 : (u.v * t) % rp) + (yy % 44 ? 12 : 0);
          D.line(ctx, fr.x(wx), fr.y(yy), fr.x(wx) + 10, fr.y(yy), Lab.rgba(C.vel, 0.35), 1.5);
        }
        for (let xx = Math.floor((lo - 60) / 20) * 20; xx < hi + 60; xx += 20) {
          for (const yy of [-6, W + 6]) { const px = fr.x(xx - (water ? u.v * t : 0)); D.circle(ctx, px, fr.y(yy), 3, C.good); }
        }
        D.text(ctx, 'current →', 14, fr.y(W / 2), { size: 12, col: Lab.rgba(C.vel, 0.9), weight: 600, halo: C.stage });
        // start and target marks
        D.circle(ctx, fr.x(-shift(t)), fr.y(0), 5, null, C.ink, 2);
        D.text(ctx, 'start', fr.x(-shift(t)), fr.y(0) + 14, { size: 11, col: C.mut, align: 'center' });
        D.circle(ctx, fr.x(-shift(t)), fr.y(W), 5, null, C.ink, 2);
        D.text(ctx, 'opposite', fr.x(-shift(t)), fr.y(W) - 14, { size: 11, col: C.mut, align: 'center' });
        // path so far and boat
        const pts = [];
        for (let k = 0; k <= 40; k++) { const s = (k / 40) * t; pts.push([fr.x(gx(s)), fr.y(by * s)]); }
        D.poly(ctx, pts, C.cut, 2);
        const bxp = fr.x(gx(t)), byp = fr.y(by * t), ang = Math.atan2(by, bx);
        D.block(ctx, bxp, byp, 30, 12, ang, C.obj);
        // velocity vectors at the boat (scaled)
        const sc = 13, vwx = water ? 0 : u.v;
        D.vec(ctx, bxp, byp, bx * sc, -by * sc, C.acc, '', { w: 2 });
        if (!water) D.vec(ctx, bxp, byp, (bx + u.v) * sc, -by * sc, C.vel, '', { w: 2.6 });
        // vector triangle inset: v_BW then v_WG tip to tail, and their sum v_BG
        const ix = 12, iy = 12, iw = o.W < 480 ? 150 : 176, ih = o.W < 480 ? 140 : 160, lw = iw - 16;
        ctx.fillStyle = Lab.rgba(C.stage, 0.94); ctx.strokeStyle = C.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 8); ctx.fill(); ctx.stroke();
        D.fit(ctx, water ? ['Velocity seen from the raft', 'Seen from the raft'] : 'Adding the velocities', ix + 10, iy + 14, lw, { size: 11, weight: 600 });
        D.fit(ctx, ['■ boat relative to water', '■ boat rel. to water'], ix + 10, iy + 30, lw, { size: 11, col: C.acc });
        if (!water) { D.fit(ctx, ['■ water relative to ground', '■ water rel. to ground'], ix + 10, iy + 44, lw, { size: 11, col: C.good }); D.fit(ctx, ['■ boat relative to ground', '■ boat rel. to ground'], ix + 10, iy + 58, lw, { size: 11, col: C.vel }); }
        const xsI = [0, bx, bx + vwx], spanX = Math.max(...xsI) - Math.min(...xsI);
        const s2 = Math.min(18, (iw - 30) / Math.max(spanX, 0.1), (ih - 78) / Math.max(by, 0.1));
        const ox = ix + 15 - Math.min(...xsI) * s2, oy = iy + ih - 12;
        D.vec(ctx, ox, oy, bx * s2, -by * s2, C.acc, '', { w: 2.4, head: 8 });
        if (!water) {
          D.vec(ctx, ox + bx * s2, oy - by * s2, vwx * s2, 0, C.good, '', { w: 2.4, head: 8 });
          D.vec(ctx, ox, oy, (bx + vwx) * s2, -by * s2, C.vel, '', { w: 2.4, head: 8 });
        }
        rT(Lab.fix(T, 1, 's'));
        rD(`${Lab.fix(Math.abs(drift), 1, 'm')} ${Math.abs(drift) < 0.05 ? '' : drift > 0 ? 'downstream' : 'upstream'}`);
        rG(Lab.fix(Math.hypot(bx + u.v, by), 2, 'm/s'));
        rB(u.v < vb.v ? `${Lab.fix(Math.asin(u.v / vb.v) / P.deg, 1)}° upstream` : 'impossible: current too fast');
      };
    },
  });
})();
