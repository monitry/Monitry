#!/usr/bin/env node
// Chrome Web Store images for Inkwell and Timecheck, taken from the store builds in real Chromium (Playwright):
//   node scripts/build-store.js && node scripts/store-shots.js
// Writes build/store/shots/{inkwell,timecheck}-1…5.png (1280×800, 24-bit RGB, what the store asks for; at most 5 each,
// numbered in the order to upload them) and promo-{inkwell,timecheck}.png (440×280 small promo tile).
// All ten are whole-window screenshots with the extension in Chrome's real side panel next to a made-up page
// (scripts/store-shots-panel.js). They need Linux with Xvfb (xvfb-run) and ImageMagick; xdotool is optional (the
// right-click menu in inkwell-4). The script re-runs itself under xvfb-run with a 1280×800 screen.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const STORE = path.join(ROOT, 'build', 'store');
const OUT = path.join(STORE, 'shots');
process.env.E2E_TIMECHECK = path.join(STORE, 'timecheck');
const { launchMany } = require(path.join(ROOT, 'tests/e2e/lib.js'));
const { inkwellPanelShots, timecheckPanelShots } = require('./store-shots-panel.js');
if (!fs.existsSync(path.join(STORE, 'inkwell', 'manifest.json'))) {
  console.error('Build first: node scripts/build-store.js');
  process.exit(1);
}
const W = 1280;
const H = 800;
// Inkwell's pictures grab a whole X screen, so run on our own 1280×800 Xvfb display (never the user's desktop).
if (!process.env.INK_SHOTS_XVFB && process.platform === 'linux') {
  if (spawnSync('sh', ['-c', 'command -v xvfb-run'], { stdio: 'ignore' }).status === 0) {
    const r = spawnSync('xvfb-run', ['-a', '-s', `-screen 0 ${W}x${H}x24`, process.execPath, __filename, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, INK_SHOTS_XVFB: '1' } });
    process.exit(r.status === null ? 1 : r.status);
  }
}
const CAN_PANEL = !!process.env.INK_SHOTS_XVFB;
fs.mkdirSync(OUT, { recursive: true });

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

// Timecheck's plan for the pictures: a class schedule, a week of use, today's queue with a focus block running, and a few
// free-time ideas. Runs in a today.html tab under the shifted clock (store-shots-panel.js timecheckPanelShots).
async function setupTimecheck(tc) {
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
  // the free-time list starts empty; these are what a student might add
  await tc.evaluate(async () => {
    const P = InkPlan;
    const ideas = [['Practice SAT math section', 'Math', 30], ['Read for fun', 'English', 20], ['Spanish flashcards', 'Language', 15], ['Robotics club CAD', 'CS', 45]];
    await P.addTasks(ideas.map(([title, course, estimate], i) => P.makeTask({ title, course, estimate, someday: true, order: i })));
  });
  await tc.evaluate(async () => {
    const t = (await InkPlan.store.get(InkPlan.K.tasks, [])).find((x) => x.title === 'Calc problem set 4.3');
    await new Promise((r) => chrome.runtime.sendMessage({ type: 'plan:focus', action: 'start', taskId: t.id, title: t.title, minutes: 40 }, r));
  });
  await tc.waitForTimeout(1500);
}

(async () => {
  // promo tiles only need a browser page
  const { ctx } = await launchMany([path.join(STORE, 'timecheck')], { width: W, height: H });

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
  await ctx.close();

  // ---------- Inkwell, in the real side panel ----------
  if (CAN_PANEL) {
    await inkwellPanelShots({ STORE, OUT, W, H });
    // ---------- Timecheck, in the real side panel ----------
    // A Sunday (Timecheck's weekly-review day) at 4:05 PM; the seeded week is Mon 18 – Sun 24 Jan 2027.
    await timecheckPanelShots({ STORE, OUT, W, H, setup: setupTimecheck, fakeTime: new Date(2027, 0, 24, 16, 5, 0, 0) });
  } else console.warn('inkwell-1…5.png and timecheck-1…5.png skipped: they need Linux with xvfb-run and ImageMagick (see scripts/store-shots-panel.js)');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
