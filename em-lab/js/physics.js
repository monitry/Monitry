/* physics.js — numerical tools shared by the topics (Lab.P). See ../README.md.
 * Field-line tracing, potential/heat maps, marching-squares contours, a DC circuit solver
 * (modified nodal analysis) and the charge-dragging interaction. */
'use strict';
(function () {
  const Lab = window.Lab, D = Lab.D;
  const P = (Lab.P = {});

  /** Pixel radius used to draw a point charge of q (any unit). */
  P.qr = (q) => 10 + Math.min(9, Math.abs(q) * 2);

  /** Field in "q per px²" units from charges in pixel space: cs = [{x,y,q}]. */
  P.E = (cs, x, y) => {
    let ex = 0, ey = 0;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy;
      if (r2 < 1e-9) continue;
      const f = c.q / (r2 * Math.sqrt(r2));
      ex += f * dx;
      ey += f * dy;
    }
    return [ex, ey];
  };
  /** Physical field (N/C) at world point (m) from charges with q in units of `uq` coulombs. y is up. */
  P.Ew = (cs, x, y, uq = 1e-9) => {
    let ex = 0, ey = 0;
    for (const c of cs) {
      const dx = x - c.x, dy = y - c.y, r2 = Math.max(dx * dx + dy * dy, 1e-6), f = (Lab.k * c.q * uq) / (r2 * Math.sqrt(r2));
      ex += f * dx;
      ey += f * dy;
    }
    return [ex, ey];
  };
  /** Physical potential (V) at a world point. */
  P.Vw = (cs, x, y, uq = 1e-9) => {
    let v = 0;
    for (const c of cs) v += (Lab.k * c.q * uq) / Math.max(Math.hypot(x - c.x, y - c.y), 0.004);
    return v;
  };

  /** Follow the field from (x,y). dir = +1 along E, −1 against. Stops at an opposite charge, out of bounds or stop(x,y). */
  P.trace = (cs, x, y, dir, o) => {
    const h = o.h || 3, max = o.max || 1400, b = o.b;
    const pts = [x, y];
    for (let n = 0; n < max; n++) {
      let [ex, ey] = P.E(cs, x, y);
      let m = Math.hypot(ex, ey);
      if (!m) break;
      const hx = x + ((dir * ex) / m) * h * 0.5, hy = y + ((dir * ey) / m) * h * 0.5;
      [ex, ey] = P.E(cs, hx, hy);
      m = Math.hypot(ex, ey);
      if (!m) break;
      x += ((dir * ex) / m) * h;
      y += ((dir * ey) / m) * h;
      pts.push(x, y);
      if (b && (x < b[0] || x > b[2] || y < b[1] || y > b[3])) break;
      if (o.stop && o.stop(x, y)) break;
      for (let j = 0; j < cs.length; j++) {
        const c = cs[j];
        if (c.q * dir < 0 && !c.ghost) {
          const dx = x - c.x, dy = y - c.y, r = c.r || 10;
          if (dx * dx + dy * dy < r * r) return { pts, end: j, ang: Math.atan2(dy, dx) };
        }
      }
    }
    return { pts, end: -1 };
  };
  /**
   * Field lines for charges in pixel space (cs = [{x,y,q,r}]): lines start on + charges
   * (count ∝ q); negative charges get extra lines only for the share no + line reached.
   */
  P.lines = (cs, o) => {
    const per = o.per || 4, out = [], arrivals = new Map();
    const ang = (n, off) => Array.from({ length: n }, (_, k) => off + (2 * Math.PI * k) / n);
    const launch = (j, dir, angles) => {
      const c = cs[j], r = c.r || 10;
      for (const a of angles) {
        const t = P.trace(cs, c.x + r * Math.cos(a), c.y + r * Math.sin(a), dir, o);
        out.push({ pts: t.pts, dir });
        if (t.end >= 0) { if (!arrivals.has(t.end)) arrivals.set(t.end, []); arrivals.get(t.end).push(t.ang); }
      }
    };
    cs.forEach((c, j) => { if (c.q > 0 && !c.ghost) launch(j, 1, ang(Math.max(1, Math.round(c.q * per)), o.off ?? 0.2)); });
    cs.forEach((c, j) => {
      if (c.q >= 0 || c.ghost) return;
      const cand = ang(Math.max(1, Math.round(-c.q * per)), o.off ?? 0.2);
      for (const a of arrivals.get(j) || []) {
        if (!cand.length) break;
        let bi = 0, bd = 9;
        cand.forEach((ca, i) => { const d = Math.abs(Math.atan2(Math.sin(ca - a), Math.cos(ca - a))); if (d < bd) { bd = d; bi = i; } });
        cand.splice(bi, 1);
      }
      launch(j, -1, cand);
    });
    return out;
  };
  /** Draw field lines with arrowheads every ~80px. */
  D.fieldLines = (ctx, lines, col, w = 1.4) => {
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    for (const L of lines) {
      const p = L.pts;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      ctx.stroke();
    }
    for (const L of lines) {
      const p = L.pts;
      let acc = 0, next = 42;
      for (let i = 2; i < p.length; i += 2) {
        const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], l = Math.hypot(dx, dy);
        acc += l;
        if (acc >= next && l > 0) {
          next += 80;
          const ux = (dx / l) * L.dir, uy = (dy / l) * L.dir, x = p[i], y = p[i + 1], s = 5;
          ctx.beginPath();
          ctx.moveTo(x + ux * s, y + uy * s);
          ctx.lineTo(x - ux * s - uy * s * 0.75, y - uy * s + ux * s * 0.75);
          ctx.lineTo(x - ux * s + uy * s * 0.75, y - uy * s - ux * s * 0.75);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  };

  /** Sample f(px,py) on a grid every `cell` px covering W×H. */
  P.sample = (f, W, H, cell) => {
    const nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1, g = new Float64Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = f(i * cell, j * cell);
    return { g, nx, ny, cell };
  };
  const MS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], []];
  /** Marching squares: draw contour lines of a sampled grid at the levels step*k (|level| ≤ lim). */
  D.contours = (ctx, S, step, lim, col, w = 1.2, zeroCol) => {
    const { g, nx, ny, cell } = S;
    const segs = new Map();
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const v0 = g[j * nx + i], v1 = g[j * nx + i + 1], v2 = g[(j + 1) * nx + i + 1], v3 = g[(j + 1) * nx + i];
        const lo = Math.max(-lim, Math.min(v0, v1, v2, v3)), hi = Math.min(lim, Math.max(v0, v1, v2, v3));
        for (let k = Math.ceil(lo / step); k * step <= hi; k++) {
          const l = k * step;
          const idx = (v0 > l) | ((v1 > l) << 1) | ((v2 > l) << 2) | ((v3 > l) << 3);
          const t = MS[idx];
          if (!t.length) continue;
          const x = i * cell, y = j * cell;
          const pt = (e) => {
            if (e === 0) return [x + ((l - v0) / (v1 - v0)) * cell, y];
            if (e === 1) return [x + cell, y + ((l - v1) / (v2 - v1)) * cell];
            if (e === 2) return [x + ((l - v3) / (v2 - v3)) * cell, y + cell];
            return [x, y + ((l - v0) / (v3 - v0)) * cell];
          };
          if (!segs.has(k)) segs.set(k, []);
          const arr = segs.get(k);
          for (let s = 0; s < t.length; s += 2) arr.push(...pt(t[s]), ...pt(t[s + 1]));
        }
      }
    }
    ctx.lineWidth = w;
    for (const [k, arr] of segs) {
      ctx.strokeStyle = k === 0 && zeroCol ? zeroCol : col;
      ctx.beginPath();
      for (let s = 0; s < arr.length; s += 4) { ctx.moveTo(arr[s], arr[s + 1]); ctx.lineTo(arr[s + 2], arr[s + 3]); }
      ctx.stroke();
    }
  };
  /** Diverging heat map (red = positive, blue = negative) of a sampled grid; scale sets where colour saturates. */
  let oc;
  D.heat = (ctx, S, scale, alpha = 0.55) => {
    const C = Lab.C, { g, nx, ny, cell } = S;
    oc = oc || document.createElement('canvas');
    oc.width = nx;
    oc.height = ny;
    const o = oc.getContext('2d'), img = o.createImageData(nx, ny), d = img.data;
    const pos = Lab.rgb(C.pos), neg = Lab.rgb(C.neg), bg = Lab.rgb(C.stage);
    for (let k = 0; k < g.length; k++) {
      const t = Math.tanh(g[k] / scale), c = t > 0 ? pos : neg, a = Math.abs(t) * alpha;
      d[k * 4] = bg[0] + (c[0] - bg[0]) * a;
      d[k * 4 + 1] = bg[1] + (c[1] - bg[1]) * a;
      d[k * 4 + 2] = bg[2] + (c[2] - bg[2]) * a;
      d[k * 4 + 3] = 255;
    }
    o.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(oc, -cell / 2, -cell / 2, nx * cell, ny * cell);
  };

  /**
   * DC circuit solver (modified nodal analysis).
   * elems: [{type:'R'|'V'|'W', a, b, v}] with node indices; V means V(b) − V(a) = v (a is the − terminal), W is a wire.
   * Sets e.I (current from a to b through the element) and e.dV = V(b) − V(a). Returns node potentials.
   */
  P.solve = (n, elems, ground = 0) => {
    const src = elems.filter((e) => e.type !== 'R');
    const N = n - 1, S = N + src.length;
    const A = Array.from({ length: S }, () => new Float64Array(S)), z = new Float64Array(S);
    const id = (k) => (k === ground ? -1 : k < ground ? k : k - 1);
    for (const e of elems) {
      if (e.type !== 'R') continue;
      const g = 1 / e.v, a = id(e.a), b = id(e.b);
      if (a >= 0) A[a][a] += g;
      if (b >= 0) A[b][b] += g;
      if (a >= 0 && b >= 0) { A[a][b] -= g; A[b][a] -= g; }
    }
    src.forEach((e, k) => {
      const r = N + k, a = id(e.a), b = id(e.b);
      if (b >= 0) { A[b][r] += 1; A[r][b] += 1; }
      if (a >= 0) { A[a][r] -= 1; A[r][a] -= 1; }
      z[r] = e.type === 'V' ? e.v : 0;
    });
    // Gaussian elimination with partial pivoting
    for (let c = 0; c < S; c++) {
      let p = c;
      for (let r = c + 1; r < S; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      [z[c], z[p]] = [z[p], z[c]];
      const d = A[c][c];
      if (Math.abs(d) < 1e-14) continue;
      for (let r = c + 1; r < S; r++) {
        const f = A[r][c] / d;
        if (!f) continue;
        for (let k = c; k < S; k++) A[r][k] -= f * A[c][k];
        z[r] -= f * z[c];
      }
    }
    const x = new Float64Array(S);
    for (let r = S - 1; r >= 0; r--) {
      let s = z[r];
      for (let k = r + 1; k < S; k++) s -= A[r][k] * x[k];
      x[r] = Math.abs(A[r][r]) < 1e-14 ? 0 : s / A[r][r];
    }
    const V = new Float64Array(n);
    for (let k = 0; k < n; k++) V[k] = k === ground ? 0 : x[id(k)];
    for (const e of elems) {
      e.dV = V[e.b] - V[e.a];
      e.I = e.type === 'R' ? (V[e.a] - V[e.b]) / e.v : -x[N + src.indexOf(e)];
    }
    return V;
  };

  /**
   * Make charges (and extra handles such as probes) draggable.
   * list(): array of {x,y,q} in world metres; o.extra(): other draggables {x,y,r}; o.onSelect(item); o.clamp(item,x,y)->[x,y].
   */
  P.drag = (S, v, list, o = {}) => {
    const hit = (px, py) => {
      let best = null, bd = 1e9;
      for (const c of [...(o.extra ? o.extra() : []), ...list()]) {
        if (c.fixed) continue;
        const d = Math.hypot(v.x(c.x) - px, v.y(c.y) - py), r = (c.r || P.qr(c.q)) + 8;
        if (d < r && d < bd) { bd = d; best = c; }
      }
      return best;
    };
    S.pointer({
      down(px, py) {
        const c = hit(px, py);
        if (c) { c._dx = v.x(c.x) - px; c._dy = v.y(c.y) - py; o.onSelect && o.onSelect(c); }
        return c;
      },
      move(c, px, py) {
        const W = S.main.W, H = S.main.H;
        let x = v.wx(Lab.clamp(px + c._dx, 14, W - 14)), y = v.wy(Lab.clamp(py + c._dy, 14, H - 14));
        if (o.clamp) [x, y] = o.clamp(c, x, y);
        c.x = x;
        c.y = y;
        o.onMove && o.onMove(c);
      },
      hover: (px, py) => !!hit(px, py),
    });
  };
})();
