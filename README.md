# Onitry suite

Everything for Onitry and its two browser extensions, one folder each:

| Folder | What it is | Start here |
| --- | --- | --- |
| [`inkwell/`](inkwell/) | **Inkwell**, a Chrome extension: notes, drawing and a graphing calculator in the side panel | [`inkwell/README.md`](inkwell/README.md) |
| [`timecheck/`](timecheck/) | **Timecheck**, a Chrome extension: a day planner with focus blocks and a distraction gate | [`timecheck/README.md`](timecheck/README.md) |
| [`onitry/`](onitry/) | **Onitry** (Full Focus), the Mac app that watches your screen and nudges you back on task. Free, with your own Anthropic API key | [`onitry/README.md`](onitry/README.md) |
| [`classwatch/`](classwatch/) | **ClassWatch**, Onitry's camera-based room monitor (experimental) | [`classwatch/README.md`](classwatch/README.md) |
| [`website/`](website/) | The Onitry website (Vite + React) | `cd website && npm ci && npm run dev` |

Shared and supporting folders:

- `shared/`: the single source for files both extensions use. Edit here, then `sh scripts/sync-shared.sh` copies them
  into `inkwell/lib/` and `timecheck/lib/` (Chrome can't load files from outside an extension's folder).
- `tests/`: the extensions' tests (`tests/*.test.js`, and `tests/e2e/` in real Chromium). The Python tests are in
  `onitry/tests/` and `classwatch/tests/`.
- `scripts/`: `build-store.js` (Chrome Web Store zips), `store-shots.js` (store screenshots), `sync-shared.sh`,
  `dev_env.sh` (a Python venv and the website's packages), `build-elements.py` (Inkwell's periodic-table data).
- `docs/`: notes for developers and agents: `docs/` for Onitry, the website and the launch, `docs/extensions/` for
  Inkwell and Timecheck.
- `archive/periodic-table/`: an old periodic-table page from before Inkwell. Not used.
- [`PRIVACY-EXTENSIONS.md`](PRIVACY-EXTENSIONS.md): the privacy policy for Inkwell and Timecheck.

## Install the extensions (developer mode)

1. Download this repo (Code → Download ZIP, then unzip) or clone it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. **Load unpacked** → pick the `inkwell` folder. Do it again for the `timecheck` folder if you want Timecheck.

Pick the extension's own folder, not the repo folder: the repo folder has no manifest.

## Check your work

```bash
node --test tests/*.test.js timecheck/tests/planner.test.js   # extension unit tests
node tests/e2e/run.js                                         # both extensions in Chromium (needs Playwright)
sh scripts/dev_env.sh                                         # once: .venv with the Python deps, website packages
(cd onitry && ../.venv/bin/python -m unittest discover -s tests)
(cd classwatch && ../.venv/bin/python -m unittest discover -s tests)
.venv/bin/ruff check .
cd website && npx vite build --outDir /tmp/site-check --emptyOutDir
```
