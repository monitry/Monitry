// Smoke test for Mech Lab. Needs Playwright (require('playwright')) and a static server.
//
//   cd mech-lab && python3 -m http.server 8766 &
//   node tools/check.js                 # every topic
//   node tools/check.js shm orbits      # just these topics
//
// For each topic it opens #<id>, saves a screenshot, clicks every segmented button and
// switch in the control panel, drags every slider to its min, max and middle, then reports
// console errors and whether every simulation loop is still running (Sim.alive).
// Env: URL (default http://localhost:8766/index.html), SHOTS (screenshot folder, default ./shots).
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.URL || 'http://localhost:8766/index.html';
const SHOTS = process.env.SHOTS || 'shots';
(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[${m.type()}] ${m.text()}`); });
  pg.on('pageerror', (e) => errs.push('[pageerror] ' + e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: `${SHOTS}/home.png` });
  const ids = process.argv.slice(2);
  const all = await pg.evaluate(() => Lab.topics.map((t) => t.id));
  let bad = 0;
  for (const id of ids.length ? ids : all) {
    const before = errs.length;
    await pg.evaluate((h) => { location.hash = h; }, id);
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: `${SHOTS}/${id}.png` });
    const sel = '.panel .seg button, .panel input[type=checkbox]';
    const n = await pg.evaluate((sel) => document.querySelectorAll(sel).length, sel);
    for (let i = 0; i < n; i++) {
      await pg.evaluate(([sel, i]) => { const el = document.querySelectorAll(sel)[i]; if (el && el.offsetParent) el.click(); }, [sel, i]);
      await pg.waitForTimeout(60);
    }
    await pg.evaluate(() => {
      for (const r of document.querySelectorAll('.panel input[type=range]')) {
        for (const v of [r.min, r.max, (+r.min + +r.max) / 2]) { r.value = v; r.dispatchEvent(new Event('input')); }
      }
    });
    await pg.waitForTimeout(400);
    const alive = await pg.evaluate(() => [...Lab.live].every((s) => s.alive));
    const e = errs.length - before;
    if (!alive || e) bad++;
    console.log(`${id.padEnd(12)} controls ${String(n).padStart(2)}  alive ${alive}  errors ${e}`);
  }
  if (errs.length) console.log(errs.join('\n'));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
