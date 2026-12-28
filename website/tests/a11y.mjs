// Accessibility check of the built site with axe-core, on every route at desktop and phone width, plus the phone menu open.
//
//   cd website && npx vite build --outDir /tmp/site-check --emptyOutDir
//   node tests/a11y.mjs [/tmp/site-check]          (exit code 1 if axe finds anything)
//
// Needs `playwright` (with a Chromium) and `axe-core`: `npm i --no-save playwright axe-core && npx playwright install chromium`.
// In the agent sandbox Playwright is preinstalled at /opt/node22/lib/node_modules/playwright; set AXE_PATH to an axe.min.js if axe-core
// is not installed next to the site.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = path.resolve(process.argv[2] || "/tmp/site-check");

function load(candidates, what) {
  for (const c of candidates.filter(Boolean)) {
    try {
      return require(c);
    } catch (_) {
      /* try the next */
    }
  }
  throw new Error(`${what} not found: install it or set the path variable (see the header of this file)`);
}

const { chromium } = load([process.env.PLAYWRIGHT_PATH, "playwright", "/opt/node22/lib/node_modules/playwright"], "Playwright");
let axeFile = process.env.AXE_PATH;
if (!axeFile) {
  try {
    axeFile = require.resolve("axe-core/axe.min.js");
  } catch (_) {
    throw new Error("axe-core not found: npm i --no-save axe-core, or set AXE_PATH");
  }
}

const types = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml", ".txt": "text/plain" };
const server = http
  .createServer((req, res) => {
    const url = req.url.split("?")[0];
    let file = path.join(root, url === "/" ? "index.html" : url);
    if (!fs.existsSync(file)) file = path.join(root, "index.html");
    res.writeHead(200, { "content-type": types[path.extname(file)] || "text/plain" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(0);
await new Promise((r) => server.on("listening", r));
const base = `http://localhost:${server.address().port}/`;

const routes = ["", "fullfocus", "classwatch", "inkwell", "timecheck", "docs", "docs/costs", "about", "privacy", "terms",
  "fullfocus/privacy", "classwatch/privacy", "inkwell/privacy", "timecheck/privacy"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];
const browser = await chromium.launch();
const found = [];

async function check(page, label) {
  await page.addScriptTag({ path: axeFile });
  const result = await page.evaluate(async (tags) => await axe.run(document, { runOnly: { type: "tag", values: tags } }), tags);
  for (const v of result.violations) found.push(`[${v.impact}] ${label}: ${v.id}: ${v.help} (${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")})`);
}

for (const width of [1280, 360]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const route of routes) {
    await page.goto(`${base}#/${route}`);
    await page.waitForTimeout(400);
    await check(page, `${route || "home"} at ${width}px`);
  }
  if (width === 360) {
    await page.goto(`${base}#/`);
    await page.click('button[aria-label="Open menu"]');
    await page.waitForTimeout(200);
    await check(page, "phone menu open");
  }
  await page.close();
}
await browser.close();
server.close();

if (found.length) {
  console.log(found.join("\n"));
  console.log(`\n${found.length} accessibility violation(s)`);
  process.exit(1);
}
console.log(`no accessibility violations on ${routes.length} routes at 2 widths, and the phone menu`);
