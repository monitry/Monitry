/* core.js — shared building blocks for every simulation. See ../README.md.
 * Defines window.Lab: topic registry, maths/number formatting, theme colours,
 * the Sim harness (canvas, controls, readouts, animation loop) and Lab.D drawing helpers. */
'use strict';
(function () {
  const Lab = (window.Lab = { topics: [], C: {}, live: new Set() });

  Lab.units = [
    { n: 8, name: 'Electric charges, fields, and Gauss’s law', weight: '15–25%' },
    { n: 9, name: 'Electric potential', weight: '10–20%' },
    { n: 10, name: 'Conductors and capacitors', weight: '10–15%' },
    { n: 11, name: 'Electric circuits', weight: '15–25%' },
    { n: 12, name: 'Magnetic fields and electromagnetism', weight: '10–20%' },
    { n: 13, name: 'Electromagnetic induction', weight: '10–20%' },
  ];
  /** Register a topic. Order of registration = order on the site. */
  Lab.topic = (def) => Lab.topics.push(def);

  // Physical constants (SI)
  Lab.k = 8.99e9;
  Lab.eps0 = 8.85e-12;
  Lab.mu0 = 4e-7 * Math.PI;
  Lab.e = 1.602e-19;
  Lab.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Lab.clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- maths text: Lab.M('E = frac{kq}{r^2}') -> HTML ----------
  // Single letters become italic, words stay upright, _x/_{..} subscript, ^x/^{..} superscript,
  // frac{a}{b}, sqrt{x}, vec{E}, hat{r}. Inline maths in prose is written $...$ and converted by Lab.T.
  const WORDS = new Set(['sin', 'cos', 'tan', 'ln', 'exp', 'max', 'min', 'enc', 'net', 'in', 'out', 'tot', 'avg', 'and', 'or', 'for', 'if']);
  const CMD = /^(frac|sqrt|vec|hat)\{/;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  Lab.esc = esc;
  Lab.M = function (s) {
    let i = 0;
    const group = (sub) => {
      if (s[i] === '{') { i++; const h = seq('}', sub); i++; return h; }
      const c = s[i++] || '';
      return /[α-ω]/.test(c) ? `<i>${c}</i>` : esc(c);
    };
    const seq = (end, sub) => {
      let o = '';
      while (i < s.length && s[i] !== end) {
        if (s.startsWith('frac{', i)) { i += 4; const a = group(sub), b = group(sub); o += `<span class="fr"><span>${a}</span><span>${b}</span></span>`; continue; }
        if (s.startsWith('sqrt{', i)) { i += 4; o += `<span class="sq">√<span>${group(sub)}</span></span>`; continue; }
        if (s.startsWith('vec{', i)) { i += 3; o += `<span class="vec">${group(sub)}</span>`; continue; }
        if (s.startsWith('hat{', i)) { i += 3; o += `<span class="hat">${group(sub)}</span>`; continue; }
        const c = s[i];
        if (c === '_' || c === '^') { i++; const t = c === '_' ? 'sub' : 'sup'; o += `<${t}>${group(true)}</${t}>`; continue; }
        if (/[A-Za-z]/.test(c)) {
          let j = i + 1;
          while (j < s.length && /[A-Za-z]/.test(s[j]) && !CMD.test(s.slice(j))) j++;
          const w = s.slice(i, j);
          i = j;
          o += w.length > (sub ? 2 : 3) || WORDS.has(w) ? w : w.replace(/./g, (ch) => `<i>${ch}</i>`);
          continue;
        }
        if (/[α-ω]/.test(c)) { o += `<i>${c}</i>`; i++; continue; }
        if (c === '-') { o += '−'; i++; continue; }
        if (c === '~') { o += '&thinsp;'; i++; continue; }
        o += esc(c);
        i++;
      }
      return o;
    };
    return seq(undefined, false);
  };
  /** Prose with $inline maths$ -> HTML (prose itself is trusted, authored HTML). */
  Lab.T = (html) => String(html).replace(/\$([^$]+)\$/g, (_, m) => `<span class="m">${Lab.M(m)}</span>`);

  // ---------- numbers ----------
  const PRE = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  const SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sg = (v, s) => (v < 0 ? '−' : '') + s;
  /** Scientific notation with a real minus sign and superscript exponent. */
  Lab.sci = (v, sig = 3) => {
    if (!v) return '0';
    let e = Math.floor(Math.log10(Math.abs(v)));
    let m = (Math.abs(v) / 10 ** e).toPrecision(sig);
    if (+m >= 10) { e++; m = (Math.abs(v) / 10 ** e).toPrecision(sig); }
    return sg(v, `${m} × 10${String(e).replace(/./g, (d) => SUPD[d])}`);
  };
  /** Value with an SI prefix: fmt(0.0042,'A') -> "4.20 mA". With no unit, plain or scientific. */
  Lab.fmt = (v, unit = '', sig = 3) => {
    if (v == null || Number.isNaN(v)) return '—';
    const u = unit ? ' ' + unit : '';
    if (!Number.isFinite(v)) return sg(v, '∞') + u;
    const a = Math.abs(v);
    if (a < 1e-14) return '0' + u;
    if (!unit) return a >= 1e4 || a < 1e-3 ? Lab.sci(v, sig) : sg(v, a >= 100 ? a.toFixed(0) : a.toPrecision(sig));
    const [f, p] = PRE.find(([f]) => a >= f * 0.9995) || PRE[PRE.length - 1];
    const n = a / f;
    return sg(v, n >= 999.5 ? n.toFixed(0) : n.toPrecision(sig)) + ' ' + p + unit;
  };
  /** Fixed decimals: fix(0.25, 2, 'm') -> "0.25 m". */
  Lab.fix = (v, d, unit = '') => {
    const s = Math.abs(v).toFixed(d);
    return (v < 0 && +s !== 0 ? '−' : '') + s + (unit ? ' ' + unit : '');
  };
  /** Signed value with explicit plus: "+2.0 nC". */
  Lab.fq = (v, unit, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + (unit ? ' ' + unit : '');

  // ---------- theme colours for canvas ----------
  // Canvas can't read light-dark() custom properties directly, so resolve them through a probe element.
  const CK = ['bg', 'ink', 'mut', 'line', 'card', 'stage', 'grid', 'pos', 'neg', 'field', 'mag', 'good', 'bad', 'cur', 'cu', 'cut'];
  let probe;
  Lab.readColors = () => {
    if (!probe) {
      probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
      probe.innerHTML = CK.map((k) => `<i style="color:var(--${k})"></i>`).join('');
      document.body.appendChild(probe);
    }
    CK.forEach((k, j) => (Lab.C[k] = getComputedStyle(probe.children[j]).color));
  };
  Lab.rgb = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  Lab.rgba = (c, a) => { const [r, g, b] = Lab.rgb(c); return `rgba(${r},${g},${b},${a})`; };
  const onTheme = () => { Lab.readColors(); Lab.live.forEach((s) => s.redraw()); };
  new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);

  // ---------- Sim harness ----------
  /**
   * One running simulation. root must contain .stage, and may contain .panel and .readouts.
   * A topic's sim(S) function adds controls, sets S.draw (and S.step for animation).
   */
  class Sim {
    constructor(root, id) {
      this.id = id;
      this.stage = root.classList.contains('stage') ? root : root.querySelector('.stage');
      this.panel = root.querySelector('.panel');
      this.rbox = root.querySelector('.readouts');
      this.cvs = [];
      this.offs = [];
      this.alive = true;
      this.dirty = true;
      this.playing = !Lab.reduced;
      this.step = null;
      this.draw = () => {};
      this.last = 0;
      this.cur = null;
      this.main = this.canvas('main');
      this.ro = new ResizeObserver(() => { this.fit(); this.redraw(); });
      this.ro.observe(this.stage);
      this._tick = (t) => this.tick(t);
      Lab.live.add(this);
    }
    canvas(cls, h) {
      const cv = document.createElement('canvas');
      cv.className = cls;
      if (h) cv.style.height = h + 'px';
      this.stage.appendChild(cv);
      const o = { cv, ctx: cv.getContext('2d'), W: 1, H: 1, dpr: 1 };
      this.cvs.push(o);
      return o;
    }
    /** Extra canvas under the main one, for graphs. */
    graph(h = 180) { return this.canvas('graph', h); }
    fit() {
      for (const o of this.cvs) {
        const r = o.cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
        if (W !== o.W || H !== o.H || dpr !== o.dpr) { o.W = W; o.H = H; o.dpr = dpr; o.cv.width = W * dpr; o.cv.height = H * dpr; }
      }
    }
    /** Reset transform, paint the stage background, return ctx (drawing in CSS pixels). */
    begin(o) {
      const ctx = o.ctx;
      ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      ctx.fillStyle = Lab.C.stage;
      ctx.fillRect(0, 0, o.W, o.H);
      return ctx;
    }
    redraw() { this.dirty = true; }
    start() { this.raf = requestAnimationFrame(this._tick); }
    tick(t) {
      if (!this.alive) return;
      this.raf = requestAnimationFrame(this._tick);
      const dt = this.last ? Math.min(0.05, (t - this.last) / 1000) : 0;
      this.last = t;
      const anim = this.playing && this.step;
      if (anim && dt > 0) this.step(dt);
      if (anim || this.dirty) {
        this.dirty = false;
        try { this.draw(); } catch (e) { console.error(e); this.alive = false; }
      }
    }
    destroy() {
      this.alive = false;
      cancelAnimationFrame(this.raf);
      this.ro.disconnect();
      this.offs.forEach((f) => f());
      Lab.live.delete(this);
    }
    on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); this.offs.push(() => el.removeEventListener(ev, fn, opt)); }

    /** World view centred on the canvas, y up. s = pixels per metre. */
    view(ww, wh, o = this.main) {
      const v = {
        s: 1, ox: 0, oy: 0,
        fit() { v.s = Math.min(o.W / ww, o.H / wh); v.ox = o.W / 2; v.oy = o.H / 2; return v; },
        x: (x) => v.ox + x * v.s,
        y: (y) => v.oy - y * v.s,
        wx: (px) => (px - v.ox) / v.s,
        wy: (py) => (v.oy - py) / v.s,
      };
      return v;
    }

    /** Pointer dragging. h.down(x,y) returns a drag target or null; h.move(target,x,y); h.up(target); h.hover(x,y)->bool. */
    pointer(h, o = this.main) {
      const cv = o.cv;
      cv.style.touchAction = 'none';
      let drag = null;
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      this.on(cv, 'pointerdown', (e) => {
        const [x, y] = pos(e);
        drag = h.down ? h.down(x, y, e) : null;
        if (drag) { cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; e.preventDefault(); }
        this.redraw();
      });
      this.on(cv, 'pointermove', (e) => {
        const [x, y] = pos(e);
        if (drag) { h.move && h.move(drag, x, y); this.redraw(); }
        else if (h.hover) cv.style.cursor = h.hover(x, y) ? 'grab' : 'default';
      });
      const end = () => { if (drag) { h.up && h.up(drag); drag = null; cv.style.cursor = 'default'; this.redraw(); } };
      this.on(cv, 'pointerup', end);
      this.on(cv, 'pointercancel', end);
    }

    // ----- controls (appended to the panel, or to the group last opened with S.group) -----
    _add(el) { if (this.panel) (this.cur || this.panel).appendChild(el); return el; }
    group(title) {
      const g = document.createElement('div');
      g.style.cssText = 'display:flex;flex-direction:column;gap:14px';
      if (title) g.innerHTML = `<h3>${Lab.T(title)}</h3>`;
      if (this.panel) this.panel.appendChild(g);
      this.cur = g;
      return g;
    }
    /** Range slider. log:true maps the slider logarithmically between min and max. */
    slider({ id, label, min, max, step = 1, value, fmt = (v) => String(v), on, log = false }) {
      const w = document.createElement('div');
      w.className = 'ctl';
      const iid = `${this.id}-${id}`;
      const toV = (p) => (log ? min * Math.pow(max / min, p / 1000) : +p);
      const toP = (v) => (log ? (1000 * Math.log(v / min)) / Math.log(max / min) : v);
      w.innerHTML = `<label for="${iid}"><span></span><output for="${iid}"></output></label><input type="range" id="${iid}" min="${log ? 0 : min}" max="${log ? 1000 : max}" step="${log ? 1 : step}">`;
      const inp = w.querySelector('input'), out = w.querySelector('output'), lab = w.querySelector('span');
      lab.innerHTML = Lab.T(label);
      const api = {
        el: w,
        get v() { return toV(+inp.value); },
        set(v, fire) { inp.value = toP(v); out.textContent = fmt(api.v); if (fire && on) on(api.v); },
        label(t) { lab.innerHTML = Lab.T(t); },
        show(b) { w.hidden = !b; },
      };
      inp.value = toP(value);
      out.textContent = fmt(api.v);
      inp.addEventListener('input', () => { out.textContent = fmt(api.v); on && on(api.v); this.redraw(); });
      this._add(w);
      return api;
    }
    /** Segmented buttons. opts: [[value, label], ...] */
    seg({ id, label, opts, value, on }) {
      const w = document.createElement('div');
      w.className = 'ctl';
      const gid = `${this.id}-${id}`;
      w.innerHTML = (label ? `<span class="lab" id="${gid}-l">${Lab.T(label)}</span>` : '') +
        `<div class="seg" role="group"${label ? ` aria-labelledby="${gid}-l"` : ''}>` +
        opts.map(([, t], k) => `<button type="button" id="${gid}-${k}">${Lab.T(t)}</button>`).join('') + '</div>';
      const btns = [...w.querySelectorAll('button')];
      const api = {
        el: w, v: value,
        set(v, fire) { api.v = v; btns.forEach((b, k) => b.setAttribute('aria-pressed', String(opts[k][0] === v))); if (fire && on) on(v); },
        show(b) { w.hidden = !b; },
      };
      btns.forEach((b, k) => b.addEventListener('click', () => { api.set(opts[k][0], true); this.redraw(); }));
      api.set(value);
      this._add(w);
      return api;
    }
    /** On/off switch. */
    check({ id, label, value, on }) {
      const w = document.createElement('label');
      w.className = 'tog';
      w.innerHTML = `<input type="checkbox" role="switch" id="${this.id}-${id}"${value ? ' checked' : ''}><span>${Lab.T(label)}</span>`;
      const inp = w.querySelector('input');
      const api = { el: w, get v() { return inp.checked; }, set(v) { inp.checked = v; }, show(b) { w.hidden = !b; } };
      inp.addEventListener('change', () => { on && on(inp.checked); this.redraw(); });
      this._add(w);
      return api;
    }
    /** Row of buttons: [[label, fn(button), extraClass], ...] */
    buttons(list) {
      const r = document.createElement('div');
      r.className = 'row';
      list.forEach(([t, fn, cls]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (cls || '');
        b.innerHTML = Lab.T(t);
        b.addEventListener('click', () => { fn(b); this.redraw(); });
        r.appendChild(b);
      });
      this._add(r);
      return r;
    }
    /** Play/Pause (+ optional Reset) for animated sims. */
    transport(o = {}) {
      const list = [[this.playing ? 'Pause' : 'Play', () => this.setPlaying(!this.playing), 'pri']];
      if (o.reset) list.push([o.resetLabel || 'Reset', () => o.reset()]);
      const row = this.buttons(list);
      const pb = row.firstChild;
      this.setPlaying = (p) => { this.playing = p; this.last = 0; pb.textContent = p ? 'Pause' : 'Play'; this.redraw(); };
      return row;
    }
    note(html) { const p = document.createElement('p'); p.className = 'note'; p.innerHTML = Lab.T(html); return this._add(p); }
    box() { const d = document.createElement('div'); d.className = 'box'; return this._add(d); }
    /** Readout cell; returns a setter taking plain text. */
    readout(label) {
      if (!this.rbox) { const f = () => {}; f.show = () => {}; return f; }
      const d = document.createElement('div');
      d.className = 'ro';
      d.innerHTML = `<span>${Lab.T(label)}</span><b></b>`;
      this.rbox.appendChild(d);
      const b = d.lastChild;
      let last;
      const set = (v) => { if (v !== last) { b.textContent = v; last = v; } };
      set.show = (on) => { d.hidden = !on; };
      return set;
    }
  }
  Lab.Sim = Sim;

  // ---------- drawing helpers (all in CSS pixels) ----------
  const D = (Lab.D = {});
  D.grid = (ctx, W, H, step, col, ox = W / 2, oy = H / 2) => {
    if (step < 6) return;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ((ox % step) + step) % step; x < W; x += step) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, H); }
    for (let y = ((oy % step) + step) % step; y < H; y += step) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(W, Math.round(y) + 0.5); }
    ctx.stroke();
  };
  D.line = (ctx, x1, y1, x2, y2, col, w = 2, dash) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (dash) ctx.setLineDash([]);
  };
  D.poly = (ctx, pts, col, w = 2, close) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };
  D.arrow = (ctx, x1, y1, x2, y2, col, w = 2, head = 9) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1) return;
    const ux = dx / L, uy = dy / L, h = Math.min(head, L * 0.7), hw = h * 0.55;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - ux * h * 0.9, y2 - uy * h * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * h - uy * hw, y2 - uy * h + ux * hw);
    ctx.lineTo(x2 - ux * h + uy * hw, y2 - uy * h - ux * hw);
    ctx.closePath();
    ctx.fill();
  };
  D.circle = (ctx, x, y, r, fill, stroke, w = 2, dash) => {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.stroke(); if (dash) ctx.setLineDash([]); }
  };
  D.text = (ctx, s, x, y, o = {}) => {
    ctx.font = `${o.weight || 500} ${o.size || 13}px ${o.font || 'Inter, system-ui, sans-serif'}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'middle';
    if (o.bg) {
      // solid rounded "tag" behind the text, for labels drawn over busy backgrounds
      const w = ctx.measureText(s).width, h = (o.size || 13) + 8, a = ctx.textAlign;
      const left = a === 'center' ? x - w / 2 : a === 'right' ? x - w : x;
      ctx.fillStyle = o.bg;
      ctx.beginPath();
      ctx.roundRect(left - 5, y - h / 2, w + 10, h, 5);
      ctx.fill();
    }
    if (o.halo) { ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = o.halo; ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.col || Lab.C.ink;
    ctx.fillText(s, x, y);
  };
  /** Point charge disc with a white + or − sign. */
  D.charge = (ctx, x, y, q, r, sel) => {
    const C = Lab.C;
    if (sel) D.circle(ctx, x, y, r + 5, null, C.cut, 2.5);
    D.circle(ctx, x, y, r, q > 0 ? C.pos : q < 0 ? C.neg : C.mut);
    if (!q) return;
    const s = r * 0.45;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(2, r * 0.17);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.lineTo(x + s, y);
    if (q > 0) { ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); }
    ctx.stroke();
  };
  /** Small bare + or − (surface charges). */
  D.sign = (ctx, x, y, plus, s = 4, col) => {
    ctx.strokeStyle = col || (plus ? Lab.C.pos : Lab.C.neg);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.lineTo(x + s, y);
    if (plus) { ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); }
    ctx.stroke();
  };
  /** Magnetic field symbol: out of page = dot in ring, into page = cross. */
  D.bsym = (ctx, x, y, s, out, col) => {
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (out) { ctx.arc(x, y, s, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, Math.PI * 2); ctx.fill(); }
    else { const d = s * 0.75; ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke(); }
  };
  /** Wire crossing the page (current out = dot, in = cross) as a filled disc. */
  D.wireEnd = (ctx, x, y, r, I, sel) => {
    const C = Lab.C;
    if (sel) D.circle(ctx, x, y, r + 5, null, C.cut, 2.5);
    D.circle(ctx, x, y, r, C.cu);
    D.bsym(ctx, x, y, r * 0.6, I > 0, '#fff');
  };

  /** Circuit element between two points. type: R resistor, V battery (a = −, b = +), C capacitor, L inductor, W wire. */
  D.elem = (ctx, type, x1, y1, x2, y2, col, o = {}) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const P = (t, n) => [mx + ux * t + nx * n, my + uy * t + ny * n];
    const half = Math.min(L * 0.42, { R: 24, V: 5, C: 5, L: 26, W: 0 }[type] ?? 0);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = o.w || 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(...P(-half, 0));
    ctx.moveTo(...P(half, 0));
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    if (type === 'R') {
      const n = 6;
      ctx.moveTo(...P(-half, 0));
      for (let k = 0; k < n; k++) ctx.lineTo(...P(-half + ((k + 0.5) * 2 * half) / n, (k % 2 ? -1 : 1) * 8));
      ctx.lineTo(...P(half, 0));
      ctx.stroke();
    } else if (type === 'V') {
      ctx.lineWidth = 5;
      ctx.moveTo(...P(-half, -8));
      ctx.lineTo(...P(-half, 8));
      ctx.stroke();
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.moveTo(...P(half, -16));
      ctx.lineTo(...P(half, 16));
      ctx.stroke();
      const [px, py] = P(half + 9, 16);
      D.text(ctx, '+', px, py, { col, size: 14, align: 'center', weight: 700 });
    } else if (type === 'C') {
      ctx.lineWidth = 3;
      ctx.moveTo(...P(-half, -15));
      ctx.lineTo(...P(-half, 15));
      ctx.moveTo(...P(half, -15));
      ctx.lineTo(...P(half, 15));
      ctx.stroke();
    } else if (type === 'L') {
      const n = 4, r = half / n, base = Math.atan2(uy, ux);
      for (let k = 0; k < n; k++) {
        const [cx, cy] = P(-half + r * (2 * k + 1), 0);
        ctx.moveTo(...P(-half + r * 2 * k, 0));
        ctx.arc(cx, cy, r, base + Math.PI, base + 2 * Math.PI, false);
      }
      ctx.stroke();
    }
  };
  D.dots = (ctx, pts, col, r = 3) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (const [x, y] of pts) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
    ctx.fill();
  };
  /** Points spaced `gap` apart along a polyline, shifted by `phase` (for moving-charge dots). */
  D.along = (path, phase, gap) => {
    const segs = [];
    let tot = 0;
    for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(l); tot += l; }
    if (tot <= 0) return [];
    const out = [];
    let s0 = ((phase % gap) + gap) % gap;
    for (let s = s0; s < tot; s += gap) {
      let acc = 0, i = 0;
      while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
      const t = segs[i] ? (s - acc) / segs[i] : 0;
      out.push([path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t]);
    }
    return out;
  };

  /** Line graph. r = {x,y,w,h} plot area (leave ~22px above for the y label and ~18px below). */
  D.plot = (ctx, r, o) => {
    const C = Lab.C;
    const { xmin = 0, xmax = 1, ymin = 0, ymax = 1 } = o;
    const X = (v) => r.x + ((v - xmin) / (xmax - xmin || 1)) * r.w;
    const Y = (v) => r.y + r.h - ((v - ymin) / (ymax - ymin || 1)) * r.h;
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= 4; k++) { const yy = Math.round(r.y + (r.h * k) / 4) + 0.5; ctx.moveTo(r.x, yy); ctx.lineTo(r.x + r.w, yy); }
    ctx.stroke();
    const y0 = ymin < 0 && ymax > 0 ? Y(0) : r.y + r.h;
    for (const m of o.marks || []) {
      if (m.x < xmin || m.x > xmax) continue;
      D.line(ctx, X(m.x), r.y, X(m.x), r.y + r.h, m.col || C.mut, 1, [3, 4]);
      if (m.label) D.text(ctx, m.label, X(m.x), r.y + r.h + 10, { col: m.col || C.mut, size: 12, align: 'center' });
    }
    for (const m of o.hmarks || []) {
      if (m.y < ymin || m.y > ymax) continue;
      D.line(ctx, r.x, Y(m.y), r.x + r.w, Y(m.y), m.col || C.mut, 1.2, [5, 4]);
      if (m.label) D.text(ctx, m.label, r.x + r.w - 2, Y(m.y) - 8, { col: m.col || C.mut, size: 12, align: 'right', halo: C.stage });
    }
    D.line(ctx, r.x, r.y, r.x, r.y + r.h, C.mut, 1.2);
    D.line(ctx, r.x, y0, r.x + r.w, y0, C.mut, 1.2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y - 3, r.w + 3, r.h + 6);
    ctx.clip();
    for (const s of o.series || []) {
      if (!s.pts.length) continue;
      ctx.strokeStyle = s.col;
      ctx.lineWidth = s.w || 2.2;
      ctx.lineJoin = 'round';
      ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      s.pts.forEach(([a, b], k) => (k ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b))));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const d of o.dots || []) D.circle(ctx, X(d.x), Y(d.y), d.r || 5, d.col, C.stage, 2);
    ctx.restore();
    if (o.yl) D.text(ctx, o.yl, r.x, r.y - 12, { col: o.ylc || C.ink, size: 13, weight: 600 });
    if (o.xl) {
      // x label sits in the header row (right-aligned) unless it would run into the y label
      ctx.font = '600 13px Inter, system-ui, sans-serif';
      const yw = o.yl ? ctx.measureText(o.yl).width : 0;
      ctx.font = '500 12px Inter, system-ui, sans-serif';
      const room = r.w - yw - ctx.measureText(o.xl).width > 16;
      D.text(ctx, o.xl, r.x + r.w, room ? r.y - 12 : y0 - 10, { col: C.mut, size: 12, align: 'right', halo: C.stage });
    }
    return { X, Y };
  };
  /** Vertical bar chart with a zero baseline (bars may be negative). items: [{label, v, col}] */
  D.bars = (ctx, r, items, max, signed) => {
    const C = Lab.C;
    const n = items.length, slot = r.w / n, bw = Math.min(46, slot * 0.6);
    const lab = 18, h = r.h - lab;
    const y0 = signed ? r.y + h / 2 : r.y + h;
    const sc = (signed ? h / 2 - 4 : h - 4) / (max || 1);
    items.forEach((it, k) => {
      const cx = r.x + slot * (k + 0.5);
      const hh = Lab.clamp(it.v * sc, -h, h);
      ctx.fillStyle = it.col;
      ctx.fillRect(cx - bw / 2, hh >= 0 ? y0 - hh : y0, bw, Math.abs(hh));
      D.text(ctx, it.label, cx, r.y + r.h - 6, { col: C.mut, size: 12, align: 'center' });
    });
    D.line(ctx, r.x, y0, r.x + r.w, y0, C.mut, 1.2);
  };
})();
