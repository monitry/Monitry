// Inkwell's store screenshots (inkwell-1…5.png): a whole Chromium window, with a web page on the left and Inkwell open
// in Chrome's real side panel on the right, because that is how Inkwell is used. Called by scripts/store-shots.js.
//
// How (each found by trying; see docs/extensions/ARCHITECTURE.md "Store screenshots"):
// - Playwright can't capture browser UI, so Chromium runs headful on an X display (store-shots.js re-runs itself under
//   `xvfb-run` with a 1280×800 screen) and the screen is grabbed with ImageMagick's `import -window root`.
// - The panel's width is set before launch in the profile's Preferences: `side_panel.id_to_width.kExtension`, the value
//   Chrome saves when you drag the panel's edge.
// - The panel opens from a click in an extension page (`chrome.sidePanel.open` needs a user gesture; Playwright's click is
//   one). Playwright doesn't list side panel pages, so the panel is driven over the DevTools protocol
//   (`--remote-debugging-port`, Runtime.evaluate over Node's WebSocket).
// - The web pages are made up and served from memory. *.test (a reserved name) resolves to 127.0.0.1 through
//   --host-resolver-rules, and --unsafely-treat-insecure-origin-as-secure keeps "Not secure" out of the address bar.
// - Chromium runs a copy of the store build whose only change is host access to http://*.test/*, so the drawing layer can be
//   put on the page without a click on the toolbar button (activeTab). Nothing else in the copy differs.
// - xdotool, if installed, opens the right-click menu in inkwell-4 (real X input); without it that picture has no menu.
'use strict';
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const PANEL_W = 520;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const has = (cmd) => {
  try {
    execFileSync('sh', ['-c', `command -v ${cmd}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

// ---------- the made-up pages ----------
function sitePage({ title, brand, color, nav, body, css = '' }) {
  return `<!doctype html><meta charset="utf-8"><title>${title}</title><style>
body{margin:0;font:17px/1.6 Georgia,serif;color:#222;background:#fff}
header{background:${color};color:#fff;padding:12px 28px;font:600 17px system-ui;display:flex;gap:22px;align-items:center}
header span{font-weight:400;opacity:.85;font-size:15px}
main{max-width:600px;margin:22px 0 0 36px;padding:0 0 60px}h1{font:700 30px/1.2 system-ui;margin:0 0 6px}
.by{font:14px system-ui;color:#777;margin:0 0 16px}p{margin:0 0 14px}h2{font:700 20px/1.3 system-ui;margin:20px 0 8px}
ol{padding-left:24px}li{margin:0 0 12px}.box{background:#f3f6fa;border-radius:8px;padding:12px 16px;margin:0 0 14px;font:15px/1.5 system-ui}
table{border-collapse:collapse;font:15px system-ui;margin:0 0 14px}td,th{border:1px solid #cfd6df;padding:5px 14px;text-align:right}
th{background:#f3f6fa}.ans{display:block;border-bottom:1px solid #bbb;height:26px;margin:4px 0 0}${css}</style>
<header>${brand}${nav.map((n) => `<span>${n}</span>`).join('')}</header><main>${body}</main>`;
}

const PAGES = {
  'mathclass.test/calculus/unit-4/practice': sitePage({
    title: 'Unit 4 practice · AP Calculus',
    brand: 'AP Calculus',
    color: '#2b4c7e',
    nav: ['Units', 'Practice', 'Calendar'],
    body: `<h1>Unit 4 practice</h1><p class="by">Derivatives and the shape of a graph · due Thursday</p>
<p>Let <i>f</i>(<i>x</i>) = sin <i>x</i> + <i>x</i>/2.</p><ol>
<li>Find every <i>x</i> in [0, 2π] where the graph of <i>f</i> has a horizontal tangent.<span class="ans"></span></li>
<li>On which intervals in [0, 2π] is <i>f</i> increasing?<span class="ans"></span></li>
<li>Estimate ∫<sub>0</sub><sup>6</sup> <i>f</i>(<i>x</i>) d<i>x</i> with a midpoint sum, <i>n</i> = 8. How close is it to the exact value?<span class="ans"></span></li>
<li>Sketch <i>f</i> and <i>f</i> ′ on the same axes. What do you notice where <i>f</i> ′ = 0?<span class="ans"></span></li></ol>`,
  }),
  'physicslab.test/labs/pendulum': sitePage({
    title: 'Lab 3: The simple pendulum',
    brand: 'Physics Lab Manual',
    color: '#5b3a8e',
    nav: ['Labs', 'Data sheets', 'Rubric'],
    body: `<h1>Lab 3: The simple pendulum</h1><p class="by">Period and length · analysis</p>
<p>For small swings, the period of a pendulum is <i>T</i> = 2π√(<i>L</i>/<i>g</i>), so <i>T</i> should grow like the square root of the length.</p>
<h2>Your data</h2><table><tr><th>L (m)</th><td>0.2</td><td>0.4</td><td>0.6</td><td>0.8</td><td>1.0</td><td>1.2</td></tr>
<tr><th>T (s)</th><td>0.90</td><td>1.27</td><td>1.55</td><td>1.80</td><td>2.01</td><td>2.20</td></tr></table>
<h2>Analysis</h2><ol><li>Fit <i>T</i> = <i>a L<sup>b</sup></i> to your data. Is <i>b</i> close to ½?</li>
<li>Use <i>a</i> = 2π/√<i>g</i> to find <i>g</i>. Compare with 9.81 m/s².</li><li>Predict the period of a 0.5 m pendulum.</li></ol>`,
  }),
  'mathclass.test/statistics/7-2': sitePage({
    title: '7.2 practice · Statistics',
    brand: 'Statistics',
    color: '#1f6f78',
    nav: ['Units', 'Practice', 'Formula sheet'],
    body: `<h1>7.2 practice: testing a mean</h1><p class="by">One-sample t procedures</p>
<p>A snack company says its bags hold 5 oz. A class weighed a random sample of seven bags:</p>
<div class="box">5.1, 4.9, 5.6, 5.8, 6.0, 5.2, 5.5 oz</div><ol>
<li>Test H<sub>0</sub>: μ = 5 against H<sub>a</sub>: μ ≠ 5 at α = 0.05. Give <i>t</i>, the degrees of freedom and the p-value.<span class="ans"></span></li>
<li>Build a 95% confidence interval for μ. Does it agree with your test?<span class="ans"></span></li>
<li>What z-scores bound the middle 95% of a normal distribution?<span class="ans"></span></li></ol>`,
  }),
  'biologynotes.test/photosynthesis': sitePage({
    title: 'Photosynthesis · Open Biology Notes',
    brand: 'Open Biology Notes',
    color: '#24543a',
    nav: ['Cells', 'Energy', 'Genetics'],
    body: `<h1>Photosynthesis</h1><p class="by">Chapter 8 · 7 min read</p>
<p>Plants, algae and some bacteria turn light into chemical energy. In the chloroplast, the light reactions split water and make ATP and NADPH; the Calvin cycle then uses them to fix carbon dioxide into sugar.</p>
<div class="box">6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂</div>
<p id="sel">The rate of photosynthesis depends on light intensity, the concentration of carbon dioxide and temperature.</p>
<p>Past a point, adding more light no longer speeds it up: another factor becomes limiting. Chlorophyll a absorbs mostly blue and red light and reflects green, which is why leaves look green.</p>
<p>Accessory pigments such as carotenoids widen the range of light a plant can use.</p>`,
  }),
  'worldhistory.test/unit-6/causes-of-ww1': sitePage({
    title: 'Causes of the First World War',
    brand: 'World History · Unit 6',
    color: '#7a2e2e',
    nav: ['Readings', 'Maps'],
    css: 'body{font-size:17px;line-height:1.65;background:#fbfaf7}main{max-width:430px}h1{font-size:28px}',
    body: `<h1>Causes of the First World War</h1><p class="by">Reading for Tuesday · 6 min</p>
<p>Historians often sum up the long-term causes in four words: <span id="m">militarism</span>, <span id="a">alliances</span>, <span id="i">imperialism</span> and <span id="n">nationalism</span>.</p>
<p>The <span id="ent">Triple Entente</span> joined France, Russia and Britain; the <span id="all">Triple Alliance</span> joined Germany, Austria-Hungary and Italy.</p>
<h2>The spark</h2>
<p>On <span id="date">28 June 1914</span>, Archduke Franz Ferdinand was assassinated in Sarajevo. <span id="spark">Within weeks the alliances had turned a regional crisis into a European war.</span></p>
<p>Britain entered when Germany invaded neutral <span id="bel">Belgium</span>.</p>`,
  }),
};
const HOSTS = [...new Set(Object.keys(PAGES).map((k) => k.split('/')[0]))];

// ---------- what Inkwell shows ----------
const rows = (list) => list.map((r) => (typeof r === 'string' ? { text: r } : r));
const NOTES = {
  calc: {
    type: 'calc',
    title: 'Unit 4 practice',
    calc: { v: 2, view: { cx: 3.4, cy: 1.6, sx: 58, sy: 58 }, rows: rows(['f(x) = sin(x) + x/2', "f'(x) = 0 {0 <= x <= 2π}", 'midsum(f(x), 0, 6, 8)', 'int(f(x), x, 0, 6)', '']) },
  },
  lab: {
    type: 'calc',
    title: 'Lab 3: pendulum',
    calc: {
      v: 2,
      view: { cx: 0.75, cy: 1.3, sx: 300, sy: 105 },
      // the fit first so its numbers are in view; rows can use a table defined below them
      rows: rows([
        'y_1 ~ a x_1^b',
        'g = 4π^2/a^2',
        'a · 0.5^b',
        { text: 'table x_1, y_1', table: { cols: [{ name: 'x_1', cells: ['0.2', '0.4', '0.6', '0.8', '1.0', '1.2'] }, { name: 'y_1', cells: ['0.90', '1.27', '1.55', '1.80', '2.01', '2.20'] }] } },
        '',
      ]),
    },
  },
  stats: {
    type: 'calc',
    title: '7.2 practice',
    calc: { v: 2, view: { cx: 0, cy: 0.2, sx: 62, sy: 560 }, rows: rows(['L = [5.1, 4.9, 5.6, 5.8, 6.0, 5.2, 5.5]', 'ttest(L, 5)', 'tinterval(L, 95)', 'invNorm(0.975)', 'y = normalpdf(x)', 'y <= normalpdf(x) {y >= 0, -1.96 <= x <= 1.96}', '']) },
  },
  bio: {
    type: 'text',
    title: 'Biology: photosynthesis',
    html: '<h1>Photosynthesis</h1><p>Light energy → chemical energy, in the <strong>chloroplast</strong>.</p><h2>Two stages</h2><ol><li><strong>Light reactions</strong> (thylakoid): split water, make ATP and NADPH, release O₂</li><li><strong>Calvin cycle</strong> (stroma): fix CO₂ into sugar</li></ol><blockquote>Plants, algae and some bacteria turn light into chemical energy.</blockquote><p>— <a href="http://biologynotes.test/photosynthesis">Photosynthesis · Open Biology Notes</a></p><h2>For Friday</h2><ul class="checklist"><li class="checked">Read 8.1 and 8.2</li><li>Practice questions 1–12</li><li>Flashcards for the pigments</li></ul>',
  },
  essay: {
    type: 'text',
    title: 'Essay: why did the war spread?',
    html: '<h1>Essay: why did the war spread?</h1><p><strong>Thesis:</strong> the assassination was the spark, but the alliance system turned a local war into a world war.</p><h2>Outline</h2><ol><li>Intro: the four long-term causes (M.A.I.N.)</li><li>Alliances: Entente vs. Triple Alliance</li><li>The spark: Sarajevo, 28 June 1914</li><li>Belgium brings Britain in</li></ol><blockquote>Within weeks the alliances had turned a regional crisis into a European war.</blockquote><p>— <a href="http://worldhistory.test/unit-6/causes-of-ww1">Causes of the First World War</a></p><ul class="checklist"><li class="checked">Read the unit 6 article</li><li>Find two primary sources</li><li>Draft by Monday</li></ul>',
  },
};

// The shapes drawn on the history page, placed from where the words are.
function historyShapes(r) {
  const one = (id) => r[id][0];
  const mid = (b) => (b.t + b.b) / 2;
  const hl = (id) => {
    const b = one(id);
    const y = mid(b) + 1;
    return { type: 'highlighter', color: '#fcc419', size: 18, points: [[b.l + 6, y], [(b.l + b.r) / 2, y + 1], [b.r - 6, y]] };
  };
  const R = one('main').r + 34; // the margin to the right of the text
  const date = one('date');
  const bel = one('bel');
  const spark = r.spark;
  const lastSpark = spark[spark.length - 1];
  return [
    hl('m'), hl('a'), hl('i'), hl('n'),
    { type: 'text', text: 'M.A.I.N.', color: '#e03131', fontSize: 28, x: R, y: one('m').t - 40, w: 140, h: 38 },
    { type: 'text', text: 'essay intro', color: '#e03131', fontSize: 20, x: R, y: one('m').t, w: 130, h: 28 },
    { type: 'arrow', color: '#e03131', size: 3, x1: R - 6, y1: one('n').t + 14, x2: one('n').r + 14, y2: mid(one('n')) }, // ends past the line's last word
    { type: 'ellipse', color: '#1971c2', size: 3, x1: date.l - 7, y1: date.t - 5, x2: date.r + 9, y2: date.b + 5 },
    { type: 'text', text: 'on the quiz!', color: '#1971c2', fontSize: 20, x: R, y: date.t - 30, w: 140, h: 28 },
    { type: 'arrow', color: '#1971c2', size: 3, x1: R - 6, y1: date.t - 16, x2: date.r - 8, y2: date.t - 7 }, // above the line, onto the ellipse
    ...spark.map((b) => ({ type: 'pen', color: '#2f9e44', size: 3, points: [[b.l, b.b + 2], [(b.l + b.r) / 2, b.b + 4], [b.r, b.b + 2]] })),
    { type: 'text', text: 'spark vs. causes', color: '#2f9e44', fontSize: 20, x: R, y: lastSpark.b - 6, w: 180, h: 28 },
    { type: 'rect', color: '#7048e8', size: 3, x1: bel.l - 4, y1: bel.t - 3, x2: bel.r + 5, y2: bel.b + 3 },
    { type: 'text', text: 'why Britain joined', color: '#7048e8', fontSize: 20, x: R, y: bel.b + 30, w: 190, h: 28 },
    { type: 'arrow', color: '#7048e8', size: 3, x1: R - 6, y1: bel.b + 42, x2: bel.r + 4, y2: bel.b + 6 },
  ];
}

// ---------- the DevTools protocol, for the side panel ----------
function cdpEval(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id !== 1) return;
      ws.close();
      if (d.error || d.result.exceptionDetails) reject(new Error(JSON.stringify(d.error || d.result.exceptionDetails).slice(0, 400)));
      else resolve(d.result.result.value);
    };
    ws.onerror = () => reject(new Error('DevTools socket error'));
  });
}

async function inkwellPanelShots({ STORE, OUT, W, H }) {
  for (const cmd of ['import', 'convert']) if (!has(cmd)) throw new Error(`inkwell side-panel shots need ${cmd} (ImageMagick)`);
  const { loadPlaywright, findChrome } = require(path.join(__dirname, '..', 'tests', 'e2e', 'lib.js'));
  const { chromium } = loadPlaywright();
  // the copy of the store build, with host access to the made-up pages
  const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'ink-shots-ext-'));
  fs.cpSync(path.join(STORE, 'inkwell'), ext, { recursive: true });
  const mf = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
  mf.host_permissions = ['http://*.test/*'];
  fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify(mf, null, 2));
  // a profile that already has the panel at PANEL_W
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ink-shots-profile-'));
  fs.mkdirSync(path.join(profile, 'Default'));
  fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ side_panel: { id_to_width: { kExtension: PANEL_W } } }));

  const server = http.createServer((req, res) => {
    const html = PAGES[`${(req.headers.host || '').split(':')[0]}${req.url.split('?')[0]}`];
    res.writeHead(html ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html || 'not found');
  });
  // port 80 gives addresses without a port; fall back to any port where 80 isn't ours to take
  const port = await new Promise((resolve) => {
    server.once('error', () => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
    server.listen(80, '127.0.0.1', () => resolve(80));
  });
  const origin = (host) => `http://${host}${port === 80 ? '' : `:${port}`}`;
  const url = (key) => origin(key.split('/')[0]) + key.slice(key.indexOf('/'));

  const ctx = await chromium.launchPersistentContext(profile, {
    executablePath: findChrome(),
    headless: false,
    viewport: null,
    ignoreDefaultArgs: ['--enable-automation'], // no "controlled by automated test software" bar
    args: [
      `--disable-extensions-except=${ext}`,
      `--load-extension=${ext}`,
      '--no-sandbox',
      '--test-type', // no "unsupported command-line flag" bar for --no-sandbox
      `--window-size=${W},${H}`,
      '--window-position=0,0',
      '--remote-debugging-port=0',
      '--host-resolver-rules=MAP *.test 127.0.0.1',
      `--unsafely-treat-insecure-origin-as-secure=${HOSTS.map(origin).join(',')}`,
    ],
  });
  try {
    let sw;
    for (let i = 0; i < 200 && !sw; i++) {
      sw = ctx.serviceWorkers().find((w) => w.url().startsWith('chrome-extension://'));
      if (!sw) await sleep(100);
    }
    const id = sw.url().split('/')[2];
    const devPort = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
    const panelUrl = `chrome-extension://${id}/app.html`;
    const inPanel = async (expr) => {
      for (let i = 0; i < 50; i++) {
        const list = await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();
        const t = list.find((x) => x.url === panelUrl || x.url.startsWith(`${panelUrl}#`));
        if (t) return cdpEval(t.webSocketDebuggerUrl, expr);
        await sleep(200);
      }
      throw new Error('the side panel never showed up in /json/list');
    };

    const page = ctx.pages()[0] || (await ctx.newPage());
    await page.goto(url('biologynotes.test/photosynthesis'));
    // open the panel from a click in an extension page (sidePanel.open needs a user gesture)
    const helper = await ctx.newPage();
    await helper.goto(`chrome-extension://${id}/guide.html`);
    await helper.evaluate(() => {
      const b = document.createElement('button');
      b.id = 'openPanel';
      b.style = 'position:fixed;inset:0;z-index:99999';
      b.onclick = async () => chrome.sidePanel.open({ windowId: (await chrome.windows.getCurrent()).id });
      document.body.append(b);
    });
    await helper.click('#openPanel');
    await sleep(1500);
    await helper.close();
    await page.bringToFront();
    // the graph a little taller than the default in the stacked (narrow) layout; then reload so the panel reads it
    await inPanel(`Store.setSettings({ calcSplit: { graph: 280 } }).then(() => location.reload())`);
    await sleep(1500);
    if (has('xdotool')) execFileSync('xdotool', ['mousemove', '4', String(H - 4)]); // the pointer out of the way

    const grab = (name) => {
      const raw = path.join(OUT, `.raw-${name}`);
      execFileSync('import', ['-window', 'root', raw]);
      execFileSync('convert', [raw, '-alpha', 'off', '-depth', '8', `PNG24:${path.join(OUT, name)}`]); // 24-bit, no alpha: what the store takes
      fs.rmSync(raw);
      console.log(name);
    };
    const show = async (note, pageKey) => {
      await inPanel(`(async () => { const n = Store.createNote(${JSON.stringify(note)}); await Store.put(n); await Store.requestOpen(n.id); })()`);
      await page.goto(url(pageKey));
      await sleep(2200);
    };

    // 1: the graphing calculator next to the homework
    await show(NOTES.calc, 'mathclass.test/calculus/unit-4/practice');
    grab('inkwell-1.png');
    // 2: lab data, a fit and a prediction next to the lab sheet
    await show(NOTES.lab, 'physicslab.test/labs/pendulum');
    grab('inkwell-2.png');
    // 3: statistics with TI-84 names next to the problem set
    await show(NOTES.stats, 'mathclass.test/statistics/7-2');
    grab('inkwell-3.png');

    // 4: notes beside an article, clipping a sentence from it (the right-click menu, with Inkwell's submenu open)
    await show(NOTES.bio, 'biologynotes.test/photosynthesis');
    const box = await page.evaluate(() => {
      const el = document.getElementById('sel');
      const range = document.createRange();
      range.selectNodeContents(el);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      const b = range.getClientRects()[0];
      return { x: b.left + 60, y: b.top + b.height / 2, sx: window.screenX, top: window.outerHeight - window.innerHeight };
    });
    if (has('xdotool')) {
      // the page's place on the screen: the content area starts 8 px in from the window's left edge; its top is the
      // window's height minus the page's, less the 8 px margin under it (Chrome's rounded content frame)
      const X = Math.round(8 + box.x);
      const Y = Math.round(box.top - 8 + box.y);
      execFileSync('xdotool', ['mousemove', String(X), String(Y), 'click', '3']);
      await sleep(800);
      // Chromium's menu for a selection: Copy, Copy link to highlight, Search, Print, Reading mode, Translate, then
      // the extension's submenu (two Inkwell items in this context, so Chrome groups them), 216 px below the click
      execFileSync('xdotool', ['mousemove', String(X + 200), String(Y + 216)]);
      await sleep(900);
      // then across into the submenu, onto "Save selection to Inkwell" (its first item, level with the parent)
      for (let dx = 220; dx <= 680; dx += 40) {
        execFileSync('xdotool', ['mousemove', String(X + dx), String(Y + 216)]);
        await sleep(40);
      }
      await sleep(500);
    }
    grab('inkwell-4.png');
    if (has('xdotool')) {
      execFileSync('xdotool', ['key', 'Escape', 'key', 'Escape']);
      execFileSync('xdotool', ['mousemove', '4', String(H - 4)]);
      await sleep(300);
    }

    // 5: drawing on the page, with the essay note in the panel
    await show(NOTES.essay, 'worldhistory.test/unit-6/causes-of-ww1');
    const r = await page.evaluate(() => {
      const out = {};
      for (const el of document.querySelectorAll('span[id], main')) out[el.id || 'main'] = [...el.getClientRects()].map((b) => ({ l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY }));
      return out;
    });
    const pageUrl = url('worldhistory.test/unit-6/causes-of-ww1');
    await sw.evaluate(async ([key, shapes]) => chrome.storage.local.set({ [key]: { shapes, title: 'Causes of the First World War', updated: Date.now() } }), [`annot:${pageUrl}`, historyShapes(r)]);
    await sw.evaluate(async (u) => {
      const tab = (await chrome.tabs.query({})).find((t) => t.url === u);
      // the same files as background.js ANNOTATOR_FILES
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['lib/icons.js', 'lib/palettes.js', 'lib/crop.js', 'lib/ink-canvas.js', 'content/annotate.js'] });
    }, pageUrl);
    await sleep(4200); // the "Draw on the page · Esc to exit" toast goes after 3.2 s
    grab('inkwell-5.png');
  } finally {
    await ctx.close();
    server.close();
    fs.rmSync(ext, { recursive: true, force: true });
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

module.exports = { inkwellPanelShots };
