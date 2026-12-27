#!/usr/bin/env node
// Chrome Web Store images for Inkwell and Timecheck, taken from the store builds in real Chromium (Playwright):
//   node scripts/build-store.js && node scripts/store-shots.js
// Writes build/store/shots/{inkwell,timecheck}-1…5.png (1280×800 RGB, what the store asks for; at most 5 each, numbered in
// the order to upload them) and promo-{inkwell,timecheck}.png (440×280 small promo tile). Pictures of the side panel next to a page are two screenshots put side by side: headless
// Chromium can't capture the real side panel. The "web page" in them is a made-up article page served from memory.
'use strict';
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const STORE = path.join(ROOT, 'build', 'store');
const OUT = path.join(STORE, 'shots');
process.env.E2E_TIMECHECK = path.join(STORE, 'timecheck');
const { launchMany } = require(path.join(ROOT, 'tests/e2e/lib.js'));
if (!fs.existsSync(path.join(STORE, 'inkwell', 'manifest.json'))) {
  console.error('Build first: node scripts/build-store.js');
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
const W = 1280;
const H = 800;

const ARTICLE = `<!doctype html><meta charset="utf-8"><title>Photosynthesis</title><style>
body{margin:0;font:17px/1.6 Georgia,serif;color:#222;background:#fff}header{background:#24543a;color:#fff;padding:14px 32px;font:600 18px system-ui}
main{max-width:640px;margin:28px auto;padding:0 24px}h1{font:700 34px/1.2 system-ui;margin:0 0 12px}p{margin:0 0 16px}
.fig{background:#eef5ef;border-radius:8px;padding:18px;text-align:center;font:14px system-ui;color:#3c5a45}</style>
<header>Open Biology Notes</header><main><h1>Photosynthesis</h1>
<p>Plants, algae and some bacteria turn light into chemical energy. In the chloroplast, the light reactions split water and make ATP and NADPH; the Calvin cycle then uses them to fix carbon dioxide into sugar.</p>
<p class="fig">6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂</p>
<p>The rate depends on light intensity, the concentration of carbon dioxide and temperature. Past a point, adding more light no longer speeds it up: another factor becomes limiting.</p>
<p>Chlorophyll a absorbs mostly blue and red light and reflects green, which is why leaves look green. Accessory pigments such as carotenoids widen the range of light that can be used.</p></main>`;

// The page Inkwell draws on in inkwell-3 (served over http from memory: content scripts don't run on data: or
// chrome-extension: pages).
const HISTORY = `<!doctype html><meta charset="utf-8"><title>Causes of the First World War</title><style>
body{margin:0;font:18px/1.65 Georgia,serif;color:#222;background:#fbfaf7}header{background:#7a2e2e;color:#fff;padding:14px 32px;font:600 18px system-ui}
main{max-width:640px;margin:30px auto;padding:0 24px}h1{font:700 34px/1.2 system-ui;margin:0 0 6px}.by{font:14px system-ui;color:#777;margin:0 0 18px}
p{margin:0 0 16px}h2{font:700 22px/1.3 system-ui;margin:22px 0 8px}</style>
<header>World History Notes · Unit 6</header><main><h1>Causes of the First World War</h1><p class="by">Reading for Tuesday · 6 min</p>
<p>Historians often sum up the long-term causes in four words: <span id="m">militarism</span>, <span id="a">alliances</span>, <span id="i">imperialism</span> and <span id="n">nationalism</span>. By 1914 the great powers had spent decades building armies and navies, and had tied themselves into two rival blocs.</p>
<p>The <span id="ent">Triple Entente</span> joined France, Russia and Britain. The <span id="all">Triple Alliance</span> joined Germany, Austria-Hungary and Italy. A war between any two members could pull in all the others.</p>
<h2>The spark</h2>
<p>On <span id="date">28 June 1914</span>, Archduke Franz Ferdinand was assassinated in Sarajevo. Austria-Hungary declared war on Serbia a month later. <span id="spark">Within a week the alliances had turned a regional crisis into a European war.</span></p>
<p>Britain entered when Germany invaded neutral <span id="bel">Belgium</span> on its way to France.</p></main>`;

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name) });
  console.log(name);
}

// Two pictures side by side (a page on the left, the side panel on the right), as one 1280×800 image.
async function sideBySide(ctx, leftPng, rightPng, name, rightW) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: W, height: H });
  const b64 = (f) => fs.readFileSync(f).toString('base64');
  await p.setContent(`<body style="margin:0;display:flex;background:#888"><img src="data:image/png;base64,${b64(leftPng)}" style="width:${W - rightW - 1}px;height:${H}px;object-fit:cover;object-position:left top"><div style="width:1px;background:#bbb"></div><img src="data:image/png;base64,${b64(rightPng)}" style="width:${rightW}px;height:${H}px"></body>`);
  await p.waitForTimeout(200);
  await shot(p, name);
  await p.close();
}

async function articlePng(ctx, w, file) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: w, height: H });
  await p.setContent(ARTICLE);
  await p.screenshot({ path: file });
  await p.close();
}

async function inkPage(ctx, id, note, { width = W, panel = false } = {}) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width, height: H });
  await page.goto(`chrome-extension://${id}/app.html${panel ? '' : '?tab=1'}`);
  await page.waitForTimeout(900);
  await page.evaluate(async (note) => {
    const n = Store.createNote(note);
    await Store.put(n);
    await Store.requestOpen(n.id);
  }, note);
  await page.waitForTimeout(1800);
  return page;
}

const NOTES = {
  text: {
    type: 'text',
    title: 'Biology: photosynthesis',
    html: '<h1>Photosynthesis</h1><p>Light energy → chemical energy, in the <strong>chloroplast</strong>.</p><h2>Two stages</h2><ol><li><strong>Light reactions</strong> (thylakoid): split water, make ATP and NADPH, release O₂</li><li><strong>Calvin cycle</strong> (stroma): fix CO₂ into sugar</li></ol><blockquote>6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂</blockquote><h2>For Friday</h2><ul class="checklist"><li class="checked">Read 8.1 and 8.2</li><li class="checked">Lab write-up: leaf disks</li><li>Practice questions 1–12</li><li>Make flashcards for the pigments</li></ul>',
  },
  calc: {
    type: 'calc',
    title: 'Calculus review',
    calc: { v: 2, view: { cx: 3.2, cy: 1.2, sx: 72, sy: 72 }, rows: ['f(x) = sin(x) + x/2', "f'(x)", 'n = 8', 'midsum(sin(x) + x/2, 0, 6, n)', 'int(sin(x) + x/2, x, 0, 6)', 'lim(sin(x)/x, x, 0)', ''].map((text) => ({ text })) },
  },
  stats: {
    type: 'calc',
    title: 'Statistics',
    calc: { v: 2, view: { cx: 0, cy: 0.2, sx: 140, sy: 900 }, rows: ['y = normalpdf(x)', 'y <= normalpdf(x) {y >= 0, -1.96 <= x <= 1.96}', 'normalcdf(-1.96, 1.96)', 'invNorm(0.975)', 'L = [5.1, 4.9, 5.6, 5.8, 6.0, 5.2, 5.5]', 'ttest(L, 5)', 'tinterval(L, 95)', ''].map((text) => ({ text })) },
  },
  drawing: {
    type: 'drawing',
    title: 'Cell diagram',
    drawing: {
      v: 1,
      background: 'dots',
      shapes: [
        { type: 'ellipse', color: '#1971c2', size: 4, x1: 140, y1: 90, x2: 640, y2: 470 },
        { type: 'ellipse', color: '#7048e8', size: 3, x1: 320, y1: 210, x2: 470, y2: 330 },
        { type: 'ellipse', color: '#2f9e44', size: 3, x1: 190, y1: 330, x2: 290, y2: 390 },
        { type: 'ellipse', color: '#2f9e44', size: 3, x1: 500, y1: 150, x2: 590, y2: 200 },
        { type: 'rect', color: '#e8590c', size: 3, x1: 470, y1: 360, x2: 560, y2: 420 },
        { type: 'arrow', color: '#495057', size: 3, x1: 760, y1: 250, x2: 480, y2: 265 },
        { type: 'arrow', color: '#495057', size: 3, x1: 760, y1: 380, x2: 300, y2: 365 },
        { type: 'arrow', color: '#495057', size: 3, x1: 760, y1: 470, x2: 565, y2: 405 },
        { type: 'text', text: 'Nucleus', color: '#212529', fontSize: 26, x: 775, y: 232, w: 110, h: 36 },
        { type: 'text', text: 'Chloroplast', color: '#212529', fontSize: 26, x: 775, y: 362, w: 150, h: 36 },
        { type: 'text', text: 'Vacuole', color: '#212529', fontSize: 26, x: 775, y: 452, w: 110, h: 36 },
        { type: 'text', text: 'Plant cell', color: '#1971c2', fontSize: 40, x: 150, y: 24, w: 200, h: 52 },
        { type: 'highlighter', color: '#fcc419', size: 18, points: [[150, 80], [220, 82], [290, 80], [345, 81]] },
      ],
    },
  },
};

// A week of made-up use, so the log, the week strip and the weekly review have something in them. Same shapes the
// extension writes (planner-bg.js endFocus, P.log, today.js check-in). Runs in today.html, under the fake clock.
async function seedWeek() {
  const P = InkPlan;
  const K = P.K;
  const today = P.dateKey();
  const at = (k, h, m) => {
    const d = P.fromKey(k);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  // [days from today, blocks [title, subject, minutes, ended h, m, outcome], check-in mood 1–5]
  const week = [
    [-6, [['Unit 5 practice set', 'Math', 45, 16, 50, 'done'], ['Read Gatsby ch. 3', 'English', 30, 17, 35, 'done'], ['Chem prelab', 'Chemistry', 25, 19, 10, 'done']], 4],
    [-5, [['Spanish vocab 12', 'Language', 15, 16, 30, 'done'], ['History notes ch. 9', 'History', 40, 17, 20, 'done'], ['Physics problems 3.1–3.8', 'Physics', 45, 19, 40, 'timeup']], 3],
    [-4, [['Calc problem set 4.1', 'Math', 40, 16, 55, 'done'], ['Essay outline', 'English', 35, 17, 45, 'done']], 4],
    [-3, [['Chem lab data tables', 'Chemistry', 30, 16, 40, 'done'], ['Calc problem set 4.2', 'Math', 40, 17, 35, 'done'], ['Spanish listening', 'Language', 20, 18, 10, 'skipped'], ['History reading 9.2', 'History', 35, 20, 5, 'done']], 5],
    [-2, [['Physics lab report', 'Physics', 50, 17, 10, 'done'], ['Read Gatsby ch. 4', 'English', 30, 18, 0, 'done']], 3],
    [-1, [['Essay first paragraph', 'English', 40, 11, 30, 'done'], ['CS project: menu screen', 'CS', 60, 14, 20, 'done']], 4],
    [0, [['Spanish vocab 13', 'Language', 15, 14, 10, 'done'], ['History notes ch. 10', 'History', 35, 15, 0, 'done']], null],
  ];
  const tasks = [];
  const sessions = [];
  const journal = {};
  const eod = {};
  const log = (k, t, text, kind) => (journal[k] = journal[k] || []).push({ t, text, kind });
  for (const [off, blocks, mood] of week) {
    const k = P.addDays(today, off);
    for (const [title, course, minutes, h, m, outcome] of blocks) {
      const end = at(k, h, m);
      const start = end - minutes * 60000;
      // A block that ran out or was skipped got finished two days later (so nothing is overdue in the pictures).
      const task = P.makeTask({ title, course, plan: k, estimate: minutes, done: outcome === 'done' ? end : end + 2 * 86400000, created: start - 86400000, order: start });
      tasks.push(task);
      sessions.push({ id: `s${start}`, taskId: task.id, activityId: null, title, course, kind: 'focus', start, end, minutes, planned: minutes, outcome, onitry: null });
      log(k, start, `Started ${P.fmtMinutes(minutes)} focus: ${title}`, 'focus');
      const verb = outcome === 'done' ? '✓ Finished' : outcome === 'timeup' ? 'Time up on' : 'Skipped';
      log(k, end, `${verb} ${title} after ${P.fmtMinutes(minutes)}`, outcome === 'done' ? 'done' : 'focus');
    }
    if (mood) eod[k] = { rating: mood, derails: mood < 4 ? ['Phone'] : [], tomorrow: '', note: '', at: at(k, 21, 30) };
  }
  log(P.addDays(today, -5), at(P.addDays(today, -5), 19, 5), 'youtube.com for 5m — “need the projectile motion video for 3.6”', 'pass');
  log(P.addDays(today, -2), at(P.addDays(today, -2), 16, 15), 'youtube.com for 5m — “lab tutorial on error bars”', 'pass');
  log(today, at(today, 13, 40), 'Spanish quiz Wednesday, vocab first', 'log');
  // Coming up: a test and an essay (not inside today's list: tests show there 2 days out)
  tasks.push(P.makeTask({ title: 'Chem test: ch. 7', course: 'Chemistry', kind: 'test', due: P.addDays(today, 3) }));
  tasks.push(P.makeTask({ title: 'Gatsby essay draft', course: 'English', kind: 'due', due: P.addDays(today, 5) }));
  tasks.push(P.makeTask({ title: 'Physics quiz: kinematics', course: 'Physics', kind: 'test', due: P.addDays(today, 6) }));
  await P.store.set(K.tasks, tasks);
  await P.store.set(K.sessions, sessions);
  await P.store.set(K.journal, journal);
  await P.store.set(K.eod, eod);
}

// inkwell-3: Inkwell's real on-page drawing layer over a web page. Headless Chromium can't click the toolbar button, which
// is what gives Inkwell access to a page (activeTab), so this loads a copy of the store build that may also run on
// 127.0.0.1. Nothing else in the copy differs.
async function pageDrawingShot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ink-page-'));
  fs.cpSync(path.join(STORE, 'inkwell'), dir, { recursive: true });
  const mf = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  mf.host_permissions = ['http://127.0.0.1/*'];
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(mf, null, 2));
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(HISTORY);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/causes-of-ww1.html`;
  const { ctx, ids, sws } = await launchMany([dir], { width: W, height: H });
  const sw = sws[ids.inkwell];
  const page = await ctx.newPage();
  await page.setViewportSize({ width: W, height: H });
  await page.goto(url);
  await page.waitForTimeout(500);
  // Where the words are (document coordinates: the drawing sticks to the page).
  const r = await page.evaluate(() => {
    const out = {};
    for (const el of document.querySelectorAll('span[id], main')) {
      const rects = [...el.getClientRects()].map((b) => ({ l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY }));
      out[el.id || 'main'] = rects;
    }
    return out;
  });
  const one = (id) => r[id][0];
  const hl = (id) => {
    const b = one(id);
    const y = (b.t + b.b) / 2 + 1;
    return { type: 'highlighter', color: '#fcc419', size: 18, points: [[b.l + 6, y], [(b.l + b.r) / 2, y + 1], [b.r - 6, y]] }; // round caps add 9 px
  };
  const mainR = one('main').r;
  const mainL = one('main').l;
  const date = one('date');
  const bel = one('bel');
  const spark = r.spark;
  const lastSpark = spark[spark.length - 1];
  const shapes = [
    hl('m'), hl('a'), hl('i'), hl('n'),
    { type: 'text', text: 'M.A.I.N.', color: '#e03131', fontSize: 30, x: mainR + 28, y: one('m').t - 46, w: 160, h: 40 },
    { type: 'text', text: 'use for the essay intro', color: '#e03131', fontSize: 20, x: mainR + 28, y: one('m').t - 8, w: 230, h: 28 },
    { type: 'arrow', color: '#e03131', size: 3, x1: mainR + 24, y1: one('m').t + 6, x2: one('a').r + 12, y2: (one('a').t + one('a').b) / 2 }, // ends past the line's last word
    { type: 'ellipse', color: '#1971c2', size: 3, x1: date.l - 7, y1: date.t - 6, x2: date.r + 9, y2: date.b + 6 },
    { type: 'text', text: 'date on the quiz!', color: '#1971c2', fontSize: 20, x: mainL - 250, y: date.t - 4, w: 200, h: 28 },
    { type: 'arrow', color: '#1971c2', size: 3, x1: mainL - 56, y1: (date.t + date.b) / 2, x2: mainL - 10, y2: (date.t + date.b) / 2 }, // stops before the line starts
    ...spark.map((b) => ({ type: 'pen', color: '#2f9e44', size: 3, points: [[b.l, b.b + 2], [(b.l + b.r) / 2, b.b + 4], [b.r, b.b + 2]] })),
    { type: 'text', text: 'spark vs. causes', color: '#2f9e44', fontSize: 20, x: mainR + 28, y: lastSpark.t - 18, w: 200, h: 28 },
    { type: 'rect', color: '#7048e8', size: 3, x1: bel.l - 6, y1: bel.t - 3, x2: bel.r + 6, y2: bel.b + 3 },
    { type: 'text', text: 'why Britain joined', color: '#7048e8', fontSize: 20, x: mainR + 28, y: bel.b + 34, w: 220, h: 28 },
    { type: 'arrow', color: '#7048e8', size: 3, x1: mainR + 22, y1: bel.b + 46, x2: bel.r + 4, y2: bel.b + 6 }, // through the blank space under the line
  ];
  await sw.evaluate(async ([key, shapes]) => chrome.storage.local.set({ [key]: { shapes, title: 'Causes of the First World War', updated: Date.now() } }), [`annot:${url}`, shapes]);
  await page.bringToFront();
  await sw.evaluate(async (url) => {
    const tab = (await chrome.tabs.query({})).find((t) => t.url === url); // url is visible: the copy has host access
    // the same files as background.js ANNOTATOR_FILES
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['lib/icons.js', 'lib/palettes.js', 'lib/crop.js', 'lib/ink-canvas.js', 'content/annotate.js'] });
  }, url);
  await page.waitForTimeout(1500);
  await shot(page, 'inkwell-3.png');
  await ctx.close();
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}

(async () => {
  const { ctx, ids, sws } = await launchMany([path.join(STORE, 'timecheck'), path.join(STORE, 'inkwell')], { width: W, height: H });
  // A fixed after-school clock in the pages and in Timecheck's service worker, so every run gives the same pictures: a
  // Sunday (Timecheck's weekly-review day, so the review is open) at 4:05 PM. The seeded week below is Mon 18 – Sun 24 Jan.
  const fake = new Date(2027, 0, 24, 16, 5, 0, 0);
  const offset = fake.getTime() - Date.now();
  await ctx.clock.install({ time: fake });
  await sws[ids.timecheck].evaluate((off) => {
    const RealDate = Date;
    class ShiftedDate extends RealDate {
      constructor(...a) {
        if (a.length) super(...a);
        else super(RealDate.now() + off);
      }
      static now() {
        return RealDate.now() + off;
      }
    }
    globalThis.Date = ShiftedDate;
  }, offset);
  const tmp = path.join(OUT, '.parts');
  fs.mkdirSync(tmp, { recursive: true });

  // ---------- Inkwell ----------
  let p = await inkPage(ctx, ids.inkwell, NOTES.calc);
  await shot(p, 'inkwell-1.png');
  await p.close();
  p = await inkPage(ctx, ids.inkwell, NOTES.text, { width: 400, panel: true });
  await p.screenshot({ path: path.join(tmp, 'ink-panel.png') });
  await p.close();
  await articlePng(ctx, W - 401, path.join(tmp, 'article.png'));
  await sideBySide(ctx, path.join(tmp, 'article.png'), path.join(tmp, 'ink-panel.png'), 'inkwell-2.png', 400);
  p = await inkPage(ctx, ids.inkwell, NOTES.drawing);
  await shot(p, 'inkwell-4.png');
  await p.close();
  p = await inkPage(ctx, ids.inkwell, NOTES.stats);
  await shot(p, 'inkwell-5.png');
  await p.close();

  // ---------- Timecheck ----------
  const tc = await ctx.newPage();
  await tc.setViewportSize({ width: W, height: H });
  await tc.goto(`chrome-extension://${ids.timecheck}/today.html`);
  await tc.waitForSelector('#arName');
  // a class schedule for every letter day
  await tc.evaluate(async () => {
    const P = InkPlan;
    const day = (a, b, c, d) => `8:00-9:20 ${a}\n9:30-10:50 ${b}\n11:00-12:20 ${c}\n1:00-2:20 ${d}`;
    const sched = P.parseSchedule(`A\n${day('Math', 'English', 'Chemistry', 'Free')}\nB\n${day('History', 'Spanish', 'Physics', 'Study')}\nC\n${day('Math', 'English', 'Chemistry', 'Art')}\nD\n${day('History', 'Spanish', 'Physics', 'CS')}`);
    const s = await P.getSettings();
    await P.setSettings({ blocks: { ...s.blocks, schedule: sched } });
  });
  await tc.evaluate(seedWeek);
  await tc.reload();
  await tc.waitForSelector('#arName');
  for (const [name, min] of [['Calc problem set 4.3', 40], ['Read Gatsby ch. 5', 30], ['Chem lab write-up', 45], ['Spanish vocab', 15]]) {
    await tc.fill('#arName', name);
    await tc.click('#arAdd');
    await tc.waitForTimeout(250);
  }
  await tc.evaluate(async () => {
    const t = (await InkPlan.store.get(InkPlan.K.tasks, [])).find((x) => x.title === 'Calc problem set 4.3');
    await new Promise((r) => chrome.runtime.sendMessage({ type: 'plan:focus', action: 'start', taskId: t.id, title: t.title, minutes: 40 }, r));
  });
  await tc.waitForTimeout(5000); // the "Added" toast goes
  // timecheck-5 first, with Sunday's weekly review open; then fold it for the planner picture.
  await tc.evaluate(() => document.querySelector('[data-col="journal"]').scrollIntoView());
  await shot(tc, 'timecheck-5.png');
  await tc.evaluate(() => {
    const d = document.querySelector('#reviewCard details');
    if (d) d.open = false;
    window.scrollTo(0, 0);
  });
  await tc.waitForTimeout(300);
  await shot(tc, 'timecheck-1.png');
  const panel = await ctx.newPage();
  await panel.setViewportSize({ width: 400, height: H });
  await panel.goto(`chrome-extension://${ids.timecheck}/today.html?view=panel`);
  await panel.waitForTimeout(1500);
  await panel.screenshot({ path: path.join(tmp, 'tc-panel.png') });
  await sideBySide(ctx, path.join(tmp, 'article.png'), path.join(tmp, 'tc-panel.png'), 'timecheck-2.png', 400);
  const gate = await ctx.newPage();
  await gate.setViewportSize({ width: W, height: H });
  await gate.goto(`chrome-extension://${ids.timecheck}/guard.html#https://www.youtube.com/`);
  await gate.waitForTimeout(1200);
  await shot(gate, 'timecheck-3.png');
  const docs = await ctx.newPage();
  await docs.setViewportSize({ width: W, height: H });
  await docs.goto(`chrome-extension://${ids.timecheck}/today.html#blocks`);
  await docs.waitForTimeout(1200);
  await shot(docs, 'timecheck-4.png');

  // ---------- promo tiles (440×280) ----------
  const icon = (dir) => fs.readFileSync(path.join(STORE, dir, 'icons', 'icon-128.png')).toString('base64');
  for (const [dir, name, line, bg] of [
    ['inkwell', 'Inkwell', 'Notes, drawing and a graphing calculator in your side panel', '#1c3d5a'],
    ['timecheck', 'Timecheck', 'Plan your day, focus in blocks, keep distractions out', '#1c5a37'],
  ]) {
    const t = await ctx.newPage();
    await t.setViewportSize({ width: 440, height: 280 });
    await t.setContent(`<body style="margin:0;width:440px;height:280px;background:${bg};color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;gap:22px;padding:0 30px;box-sizing:border-box"><img src="data:image/png;base64,${icon(dir)}" width="96" height="96" style="border-radius:20px;background:#fff;padding:6px"><div><div style="font-size:38px;font-weight:700">${name}</div><div style="font-size:17px;line-height:1.35;opacity:.92;margin-top:6px">${line}</div></div></body>`);
    await t.screenshot({ path: path.join(OUT, `promo-${dir}.png`) });
    console.log(`promo-${dir}.png`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await ctx.close();
  await pageDrawingShot();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
