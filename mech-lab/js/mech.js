/* mech.js — mechanics helpers shared by the topics. See ../README.md.
 * Lab.P: integrators and small utilities. Lab.D (extended): springs, blocks, ground,
 * labelled vectors, pulleys, wheels, energy bars. Everything draws in CSS pixels. */
'use strict';
(function () {
  const D = Lab.D, P = (Lab.P = {});

  /** One RK4 step for a state array y with derivative f(y) -> array. */
  P.rk4 = (y, f, h) => {
    const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
    const k1 = f(y), k2 = f(add(y, k1, h / 2)), k3 = f(add(y, k2, h / 2)), k4 = f(add(y, k3, h));
    return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  /** Rolling history for graphs: push [t, ...values], keeps the last `span` seconds. */
  P.hist = (span) => {
    const h = [];
    h.add = (row) => { h.push(row); while (h.length > 2 && row[0] - h[0][0] > span) h.shift(); };
    h.col = (i) => h.map((r) => [r[0], r[i]]);
    h.clear = () => { h.length = 0; };
    return h;
  };
  /** Round up to a "nice" axis limit (1, 2, 2.5, 5 × 10^n). */
  P.nice = (v) => {
    if (!(v > 0)) return 1;
    const e = 10 ** Math.floor(Math.log10(v)), m = v / e;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
  };
  P.deg = Math.PI / 180;
  /** World-to-pixel frame showing the box [x0,x1] × [y0,y1] (metres, y up) centred in canvas o with `pad` px margin. */
  P.frame = (o, x0, x1, y0, y1, pad = 30) => {
    let s = Math.min((o.W - 2 * pad) / (x1 - x0 || 1), (o.H - 2 * pad) / (y1 - y0 || 1));
    if (!(s > 0)) s = 1e-9; // keep it positive before the first resize (tiny canvas); never floor a real scale (orbits use metres)
    const ox = (o.W - (x1 - x0) * s) / 2 - x0 * s, oy = (o.H + (y1 - y0) * s) / 2 + y0 * s;
    return { s, x: (x) => ox + x * s, y: (y) => oy - y * s, wx: (px) => (px - ox) / s, wy: (py) => (oy - py) / s };
  };
  /** Shade the area between a plotted series and y = 0 (pts in data units, X/Y from D.plot). */
  P.shade = (ctx, pts, X, Y, col) => {
    if (pts.length < 2) return;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(X(pts[0][0]), Y(0));
    pts.forEach(([a, b]) => ctx.lineTo(X(a), Y(b)));
    ctx.lineTo(X(pts[pts.length - 1][0]), Y(0));
    ctx.closePath();
    ctx.fill();
  };

  /** Zig-zag spring between two points. n = coils, w = half-width. */
  D.spring = (ctx, x1, y1, x2, y2, col, n = 10, w = 9, lw = 2) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const lead = Math.min(10, L * 0.12), body = L - 2 * lead;
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
    for (let k = 0; k < 2 * n; k++) {
      const t = lead + ((k + 0.5) / (2 * n)) * body, s = k % 2 ? -w : w;
      ctx.lineTo(x1 + ux * t - uy * s, y1 + uy * t + ux * s);
    }
    ctx.lineTo(x2 - ux * lead, y2 - uy * lead);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  /** Rectangle centred at (cx, cy), rotated by ang (radians, counter-clockwise on screen = negative canvas angle). */
  D.block = (ctx, cx, cy, w, h, ang, fill, label, o = {}) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-ang);
    ctx.fillStyle = fill;
    ctx.strokeStyle = o.stroke || Lab.rgba(Lab.C.ink, 0.55);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    w = Math.abs(w); h = Math.abs(h);
    ctx.roundRect(-w / 2, -h / 2, w, h, Math.max(0, Math.min(5, w / 6, h / 6)));
    ctx.fill();
    ctx.stroke();
    if (label) D.text(ctx, label, 0, 0, { align: 'center', weight: 700, size: o.size || 13, col: o.col || '#1a1205' });
    ctx.restore();
  };
  /** Surface line from (x1,y1) to (x2,y2), hatched on the right-hand side of the direction (below, for a left-to-right line). */
  D.ground = (ctx, x1, y1, x2, y2, col, gap = 12) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    D.line(ctx, x1, y1, x2, y2, col, 2);
    ctx.strokeStyle = Lab.rgba(col, 0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let t = 4; t < L; t += gap) {
      const px = x1 + ux * t, py = y1 + uy * t;
      ctx.moveTo(px, py);
      ctx.lineTo(px - uy * 9 - ux * 7, py + ux * 9 - uy * 7); // normal (−uy, ux): below a left-to-right line
    }
    ctx.stroke();
  };
  /** Vector arrow from (x,y) by (dx,dy) pixels with a label beyond its tip. */
  D.vec = (ctx, x, y, dx, dy, col, label, o = {}) => {
    const L = Math.hypot(dx, dy);
    if (L < 2) return;
    D.arrow(ctx, x, y, x + dx, y + dy, col, o.w || 2.6, o.head || 10);
    if (label) {
      const ux = dx / L, uy = dy / L, off = o.off || 13;
      D.text(ctx, label, x + dx + ux * off + (o.lx || 0), y + dy + uy * off + (o.ly || 0), { col, weight: 700, size: o.size || 13, align: 'center', halo: Lab.C.stage });
    }
  };
  /** Pulley wheel with a spoke showing its angle. */
  D.pulley = (ctx, x, y, r, ang = 0) => {
    const C = Lab.C;
    D.circle(ctx, x, y, r, Lab.rgba(C.mut, 0.25), C.rope, 2);
    D.line(ctx, x, y, x + Math.cos(ang) * r, y - Math.sin(ang) * r, C.rope, 2);
    D.circle(ctx, x, y, 3, C.rope);
  };
  /** Wheel / disc / hoop seen face-on, rotated by ang (radians, counter-clockwise). kind: 'disk' | 'hoop' | 'sphere'. */
  D.wheel = (ctx, x, y, r, ang, kind = 'disk', col) => {
    const C = Lab.C, c = col || C.obj;
    if (kind === 'hoop') { D.circle(ctx, x, y, r - 3, null, c, 6); D.circle(ctx, x, y, r * 0.12, C.rope); }
    else D.circle(ctx, x, y, r, Lab.rgba(c, kind === 'sphere' ? 0.85 : 0.6), c, 2);
    if (kind === 'sphere') D.circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.25, 'rgba(255,255,255,0.35)');
    // a radius line and a dot so rotation is visible
    D.line(ctx, x, y, x + Math.cos(ang) * r * 0.92, y - Math.sin(ang) * r * 0.92, C.rope, 2);
    D.circle(ctx, x + Math.cos(ang) * r * 0.7, y - Math.sin(ang) * r * 0.7, Math.max(2.5, r * 0.09), C.force);
  };
  /** Energy bar chart with values. items: [{label, short?, v, col}], scale `max` (J). title: string or [long, short] wordings. */
  D.ebars = (ctx, r, items, max, title) => {
    const C = Lab.C;
    if (title) D.fit(ctx, title, r.x, r.y - 12, r.w, { size: 13, weight: 600 });
    D.bars(ctx, r, items.map((it) => ({ ...it, txt: it.txt ?? Lab.fmt(it.v, 'J', 2) })), max);
  };
})();
