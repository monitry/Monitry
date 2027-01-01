# Architecture (current truth)

Keep this file in step with the code. See `CLAUDE.md` for the rule. Last full review: 2026-11-26.

Product: **Onitry**, a macOS app that watches your screen with Claude and interrupts you when you drift. Free; the user
brings an Anthropic API key. Two products share the code: **Full Focus** (screen) and **ClassWatch** (camera, experimental).
GitHub repo: `monitry/Monitry`. Work branch: `claude/bold-davinci-spz652`. `main` was fast-forwarded to it on 2027-01-01
(9cc9251 → a7ec348; no PR) and otherwise lags it: work lands on the branch, and `main` moves only when the owner says so.
`main` is what the site's `EXTENSIONS_ZIP_URL` (`main.zip`), the source install (`git clone`) and the `blob/main/...`
privacy URL serve.

## Repository layout (since 2026-12-27: one repo for the suite)

| Folder | What | Agent docs |
| --- | --- | --- |
| `onitry/` | The Python app (Full Focus): `gui.py`, `cli.py`, `menubar.py`, `onitry_app.py`, `config.py`, `core/`, `ai/`, `capture/`, `alerts/`, `native_host/`, `packaging/`, `server/` (legacy), `tests/`, `requirements*.txt`, `BRIDGE.md`, `README.md` | this folder |
| `classwatch/` | ClassWatch: `room_cli.py`, `room/`, `tests/`, `requirements-room.txt` (includes `../onitry/requirements.txt`) | this folder |
| `website/` | the site | this folder |
| `inkwell/`, `timecheck/`, `shared/`, `tests/` (JS), `scripts/*.js`, `scripts/sync-shared.sh`, `archive/` | the Chrome extensions, merged in with their history from `Craig47313/ChromeExtensionTest` | `docs/extensions/` |
| root | `README.md` (suite index), `CLAUDE.md`, `pyproject.toml` (ruff for both Python folders: `src = ["onitry", "classwatch"]`), `PRIVACY-EXTENSIONS.md`, `scripts/dev_env.sh`, `.github/workflows/`, `data/` (git-ignored) | |

**Paths in this file:** a bare path (`gui.py`, `core/…`, `ai/…`, `packaging/…`, `native_host/…`, `server/…`, `tests/…`) is in
`onitry/`; `room/…` and `room_cli.py` are in `classwatch/`. Entries in `PROGRESS.md` before 2026-12-27 use the old layout
(everything Python at the repo root).

- **Imports:** both Python folders keep top-level imports (`import config`, `from core import …`). Run Onitry from `onitry/`
  (cwd on `sys.path`). ClassWatch imports Onitry's `config`, `core`, `ai`: `classwatch/room/__init__.py` inserts `../onitry`
  into `sys.path`, so anything that needs `config` imports `room` first (`room_cli.py` and `tests/test_room_analyzer.py`,
  `test_room_thinking.py` do, with `# isort: split` so ruff doesn't reorder them).
- **Data folder:** from a checkout both write to the repo root's `data/` (`core/paths.REPO_ROOT`, three levels up from
  `onitry/core/paths.py`), as before the move, so existing settings and the pairing code stay put. The native host
  (`native_host/host.py`, `install.py`) uses `DATA = <repo>/data` for its log and launcher; a launcher installed before the
  move points at the old `native_host/host.py` path, so run `python native_host/install.py` again (in `onitry/`).

## Entry points

| File | What |
| --- | --- |
| `onitry_app.py` | The packaged app's entry. Opens the Full Focus window. CI-only flags: `--selftest` (imports everything, checks the keyring backend with `keyring_problem()`, writes and removes a probe file in the data folder), `--selftest-gui` (builds the window and two dialogs), `--selftest-capture` (one real `grab_screenshot()`, decoded in memory and dropped). Each exits 0 or prints why and exits 1 |
| `gui.py` | Full Focus window (tkinter). `FullFocusApp`, `main()`. Also the bridge controller (`_BrowserBridgeController`) |
| `menubar.py` | Optional menu bar app (rumps). Spawns `gui.py` with `subprocess` using `sys.executable`. Not in the packaged app |
| `cli.py` | Terminal version. Key from the Keychain, else `ANTHROPIC_API_KEY` (`core/apikey.py`). Uses `config.MODEL` (Haiku by default). Each check goes through `core/check.perform_check` like the window (same cost and limit decision); it stops at the same `session_cost_cap` (read from `settings.json`; failed checks count). A failing notification or log write prints `Error after the check` and the session goes on; `DailyLimitReached` (legacy) stops it |
| `classwatch/room_cli.py` + `classwatch/room/` | ClassWatch. Needs `classwatch/requirements-room.txt` (ultralytics, torch) and a camera |

## Configuration and files

- `config.py`: constants and edition. `DATA_DIR = core/paths.data_dir(...)`; `CONTEXT_FILE`, `STATUS_FILE`, `SETTINGS_FILE`,
  `BRIDGE_TOKEN_FILE` are in it. `MODEL` (= `ONITRY_MODEL` env or `HAIKU_MODEL`; used by `cli.py` and the menu bar "Ask Claude"; the window always sets Haiku), `HAIKU_MODEL`
  (`claude-haiku-4-5-20251001`, the free edition), `REVIEW_MODEL` (`claude-opus-5-5`, weekly review), `BRIDGE_PORT` 47323.
- Prices: one table, `ai/client.py` `PRICING` (Haiku 4.5, Sonnet 4.6, Opus 4.8, Haiku 5.5, Sonnet 5.5, Opus 5.5; list prices checked 2026-12-12)
  plus `LONG_PROMPT_PRICING` (Haiku 5.5 costs $0.50/$2.50 above 100K prompt tokens). `price_for(model, input_tokens)`; unknown model = dearest
  known price. `room/analyzer.py` uses `price_for` too (it had its own copy). `server/app.py` (legacy) still has its own table.
- **Models that think by default** (`_THINKS_BY_DEFAULT` in `ai/client.py`: `claude-(opus|sonnet|haiku)-5…`, `claude-fable…`, `claude-mythos…`):
  their reply can start with `thinking` blocks, and thinking counts toward `max_tokens`. Every caller reads replies with
  `reply_text(message)` (joins the `text` blocks; raises `ModelRefused` on `stop_reason == "refusal"`, ValueError when the reply hit
  `max_tokens` before any text) and builds the request with `model_options(model, max_tokens)` (these models: `max_tokens ≥ 2048` and
  `output_config={"effort": "low"}`; older models: unchanged, Haiku 4.5 rejects `effort`). Callers: `ai/client._analyze_direct`,
  `room/analyzer.analyze_screen`, `menubar.py` "Ask Claude". `ai/review.py` already read by type and handles refusals. A refused check is
  still charged (usage is counted before parsing) and shows up as a failed check in the window/cli. Haiku 5.5 has no server-side fallback;
  none is sent. Not verified against the real API (no key in the dev environment): shapes come from the Claude API migration guide.
- `gui.py` `MODELS` (dev edition picker): Haiku/Sonnet/Opus 4.x and 5.5. The 5.5 $/hr labels are estimates (text tokens ×1.3, 0–300
  thinking tokens at effort low), not measurements.
- `core/apikey.py`: `resolve()` = Keychain item (service `onitry`, account `anthropic_api_key`) else `ANTHROPIC_API_KEY`; used by the
  terminal tools (the window has its own row but the same Keychain item).
- `core/paths.py`: **data folder rule.** `ONITRY_DATA_DIR` if set; else `~/Library/Application Support/Onitry` when
  `sys.frozen` (packaged app); else `<repo>/data` (callers pass `paths.REPO_ROOT`, the repo root, not `onitry/`).
  `room/session.py` uses `<data>/room`.
- Files in the data folder (plain text, unencrypted): `context.txt` (activity lines, overwritten per session), `status.json`,
  `settings.json` (settings and last 8 task titles), `bridge_token`, `native_launch.log`, `room/*`. API key: macOS Keychain,
  service `onitry`, account `anthropic_api_key` (via `keyring`). **No screenshot is ever written to disk.**
  `settings.json` and `status.json` are written to `<name>.tmp` and swapped in with `os.replace` (`core/settings.py` `save`, `core/status.py` `write`), so a crash or a reader in another process never sees a half-written file. `settings.load` treats a missing, unreadable, non-UTF-8, non-JSON or non-object file as defaults, then `_clean` repairs wrong types for the keys the app reads (`jpeg_quality` 1-100 int, `grace_period_seconds` 0-3600 or dropped, `task_history` list of at most 8 strings); unknown keys pass through. `core/budget.py` `cap_from_settings` also rejects `Infinity`.

## Editions (`core/edition.py`, `config.EDITION`)

`free` (default): user's key, Haiku, no license, no account, no Onitry server. `dev`: everything unlocked (model picker).
`byok` and `managed`: LEGACY paid designs, resolve to `free` unless `ONITRY_ENABLE_LEGACY_EDITIONS=1`. `edition.start_error()`
is the start check and makes no network call. `import config` must not import `core.license` or `core.auth`
(`tests/test_edition.py` checks). `ai/client.py`'s managed-proxy path is gated by the same flag.

## The monitoring loop (`gui.py`, `core/`)

- First check ~5 s after start. `core/interval.py` `AdaptiveInterval`: base 10 s (`MIN_INTERVAL`), +10 s per check up to 120 s
  (`MAX_INTERVAL`), wait = base x U(0.4, 1.6), floor 10 s minus API time; off-task snaps base to 10 s.
- `core/idle.py`: reads `ioreg` idle time; checks are skipped after 300 s (`IDLE_THRESHOLD_SECONDS`); fails open.
- **Spending limit** (`core/budget.py`): setting `session_cost_cap` in `settings.json` (dollars; absent = `DEFAULT_CAP` $3; 0 = none; junk/negative
  falls back to the default, never to "no limit"). `gui.py` loads it as `self.session_cap`; `_monitor_loop` calls `core/check.perform_check(task, context,
  cap, ...)`, which returns a `CheckOutcome` (`on_task` None on failure, `activity`, `reminder`, `interrupt`, `cost`, `over_budget`, `error`;
  `over_budget = budget.exceeded(cost, cap)` on success and failure alike, since a failed reply was still paid for; `DailyLimitReached`
  is re-raised). The loop only does the UI side; after handling the check, if `over_budget` it posts `("budget_stop", cost, cap)` and breaks
  (unit tests: `tests/test_check.py` `TestPerformCheck`; the loop itself still only runs on a Mac). `cli.py` `run` uses the same function
  (tests: `tests/test_cli_cap.py`, which patches `core.check.run_check` / `core.check.session_cost`);
  `_poll_queue` -> `_on_budget_reached` stops, logs and opens `_show_budget_dialog` (returns the Toplevel; `--selftest-gui` builds it).
  The Settings dialog has the field (`budget.parse` validates, error label under it). It is the app's own estimate (`session_cost()`), the
  Anthropic Console limit stays the hard stop. Not a monthly cap (the window does not persist spend).
- First run with no key: `_resolve_start_settings` (free branch) logs the error and opens `_open_key_dialog`, which now says where to get
  a key and to set a Console spend limit.
- Pause button: `PAUSE_MINUTES` = 10. Grace period after a popup: setting, 0-300 s, default 60.
- `core/check.py` `run_check` takes the screenshot (`capture/screen.py` `grab_screenshot`: primary monitor only (`sct.monitors[1]`),
  `mss.MSS()` (mss >= 10.2; `mss.mss()` is deprecated there), pixels read with Pillow `Image.frombytes("RGB", size, bgra, "raw", "BGRX")`,
  shrunk to at most 1280 px wide with `Image.Resampling.BOX`, JPEG quality 75, base64; no OpenCV or numpy since 2026-12-31. mss.darwin
  strips CoreGraphics row padding, so `bgra` is tight), calls `ai/client.py` `analyze` with task + last 10 log lines (`core/context.py`) + running notes, returns
  status/activity/reminder/interrupt. Session cost is computed in memory from the `PRICING` table via `ai.client.price_for(model)` (token counts are not logged). A model missing from `PRICING` is charged at the dearest known input and output price, never 0, so the spending limit can still trip.
- Interrupts: the AI sets `interrupt`; a hard popup is topmost, speaks via `say`, and needs a typing challenge (one of ten fixed
  sentences, 14-18 words, `gui.py` ~l.100); it auto-dismisses after 90 s and has a "Not actually off task?" flag button that
  appends a correction to the log. Soft: a silent `osascript` notification (`alerts/notifier.py`).
- The popup also runs AppleScript against System Events (may trigger an Automation prompt; unverified).

## Browser bridge (`core/bridge.py`, `BRIDGE.md`)

Stdlib HTTP server on `127.0.0.1:47323`, started whenever the GUI opens (`gui.py _start_bridge`). Header `X-Onitry-Token` carries a
pairing code (`data/bridge_token`, shown in Configure). Only `chrome-extension://` origins get CORS preflights; other
`Origin`/`Host` values are rejected. Endpoints: `/v1/ping`, `status`, `task`, `stop`, `pause` (0-240 min), `resume`,
`review` (weekly review via `ai/review.py`, uses the user's key). The Timecheck extension (`timecheck/` in this repo)
is the client. `native_host/` (`host.py`, `install.py`): Chrome native-messaging host `com.onitry.host` so the extension can
launch Onitry; `launch_gui` opens `/Applications/Onitry.app` (or `~/Applications`) with `open` if installed, else runs
`gui.py`. Locked to Timecheck's fixed extension ID `dadagbofodnllhcohbhmjkdolklihcgn`.
Request bodies: `Content-Length` must be a non-negative integer within the limit (16 KB, 64 KB for `/v1/review`), else 400/413; a negative or junk value used
to hang the handler thread in `rfile.read(-1)` until the client closed (fixed 2026-12-07). No rate limit on wrong pairing codes (8 characters from a 32-letter
alphabet, about 1e12 guesses; accepted for a loopback server).

## Screen Recording permission (`capture/permission.py`)

`screen_recording_granted()` calls CoreGraphics `CGPreflightScreenCaptureAccess` through ctypes (True/False, shows nothing; `None` off
macOS or before 10.15); `request_screen_recording()` calls `CGRequestScreenCaptureAccess` (macOS's own prompt, first time only, and it adds
the app to the Screen Recording list); `open_settings()` opens `x-apple.systempreferences:...Privacy_ScreenCapture`. `gui.py`
`_start` calls `_screen_permission_ok()`: on `False` it requests, logs, shows `_show_permission_dialog()` (Open System Settings / Start
anyway / Cancel) and does not start. "Start anyway" sets `_skip_permission_check` for the run. The permission belongs to the app that
runs Python (Onitry.app, or the terminal from source). Without it macOS returns only the desktop picture, not an error.

## Mac app (`packaging/`, `.github/workflows/build-mac.yml`)

PyInstaller (`packaging/onitry.spec`), windowed, `Onitry.app`, bundle id `app.onitry.focus`, icon generated by
`packaging/make_icon.py` (Pillow, writes `.icns`; generated files are git-ignored). `excludes`: rumps, ultralytics, torch,
torchvision, matplotlib, pytest, IPython, cv2, numpy, `mss.linux`, `mss.windows` (mss.linux finds libX11/libxcb with
`ctypes.util.find_library`, so PyInstaller bundled the runner's Homebrew copies, built for macOS 14). `datas=copy_metadata("keyring")`:
keyring finds its backends through entry points in its package metadata; without it `keyring.get_keyring()` is the `fail` backend.
Version: `ONITRY_VERSION` (the workflow passes the tag, e.g. `v1.0.0`, else `0.0.0`), leading `v` stripped, into
`CFBundleShortVersionString` and `CFBundleVersion`. `LSMinimumSystemVersion` 11.0.
`packaging/build_mac.sh`: icon, build, ad-hoc `codesign --sign -`, `Onitry --selftest`, `.dmg` with an Applications link. The workflow then runs,
in order: `packaging/check_min_macos.py dist/Onitry.app` (runs `otool -l` on every Mach-O file, reads `LC_BUILD_VERSION` minos for
platform macOS and `LC_VERSION_MIN_MACOSX`, prints the 10 highest, exits 1 if any is above `LSMinimumSystemVersion`; this caught
opencv-python 5.1 wheels needing macOS 15 and numpy 2.4 needing 14, see DECISIONS 2026-12-31); `Onitry --selftest-gui` (real window and
the permission and budget dialogs in a screen session, prints the permission state) with a 40 s hang guard; `Onitry --selftest-capture`
(one screenshot, 30 s guard); then opens the app for 8 s.
Workflow: matrix `macos-latest` (Apple Silicon) and `macos-15-intel`; every `run` step has `working-directory: onitry`
(so `dist/` is `onitry/dist/`; the upload step names `onitry/dist/…` because actions paths are workspace-relative); runs on
pushes to `claude/**`/`main` that touch `onitry/**` or the workflow (any app change ends up in the bundle; macOS minutes are free on a
public repo), tags `v*`, and workflow_dispatch; always uploads the artifact `Onitry-<arch>` (the `.dmg`). On a `v*` tag a second job,
`release` (ubuntu, `needs: build`, so only when both Macs passed), downloads both artifacts, writes `SHA256SUMS.txt` and runs
`gh release create TAG --draft --notes-file onitry/packaging/RELEASE_NOTES.md` with the two `.dmg`s and the sums; if the release exists
(a re-run) it re-uploads with `--clobber`. A **draft** is invisible to the public and to `/releases/latest`: the person tests the
files, then presses Publish on GitHub. (Before 2026-12-31 each Mac job created/uploaded to a public release itself, racing.) **Not notarized**: macOS asks for approval on first open (Control-click, Open; macOS 15+: Settings,
Privacy & Security, Open Anyway). Notarization needs an Apple Developer account (not set up).
Gotcha (seen 2026-12-31, run 53010619895): a `macos-latest` (arm64) job can sit queued and end **cancelled** after ~15 min with
the annotation "The job was not acquired by Runner of type hosted even after multiple attempts" (plus a notice that macOS arm64
runners have capacity constraints). No step ran, so it says nothing about the code: re-run it with
`gh api -X POST repos/monitry/Monitry/actions/runs/<run id>/rerun-failed-jobs` (or **Re-run failed jobs** on GitHub). On a tag
that also re-runs `release`, which was skipped because a `needs` job didn't succeed.
`ci.yml` (tests on macOS) runs on pushes to `main` and pull requests.
`linux-tests.yml` (new 2026-12-06): on every push to `claude/**`/`main` and on pull requests, on `ubuntu-latest`: `scripts/dev_env.sh --py` then
`unittest` in `onitry/` and in `classwatch/`, and `ruff check .` at the root; `scripts/dev_env.sh --site` then `node --test website/tests/*.test.js`, a site build and `website/tests/a11y.mjs` (axe-core on every route at 360 and 1280 px, plus the open phone menu;
needs `npm i --no-save playwright axe-core`). Cheap and fast; the Mac jobs stay for what
only a Mac can check.

## Website (`website/`)

Vite + React, CSS modules, no router library. **Hash routes**: `#/`, `#/fullfocus`, `#/classwatch`, `#/inkwell`,
`#/timecheck`, `#/docs[/<section>]`, `#/about`, `#/privacy`, `#/terms` (`PAGES` and `TITLES` in `src/App.jsx`; nav tabs are
`TABS` in `src/components/Nav.jsx`). Parsing is `parseRoute(hash, pageIds)` in `src/routes.js` (plain JS, tested by
`website/tests/routes.test.js`); it returns `{ page, section, policy }`. A second segment scrolls: `#/docs/<s>` to
`id="sec-<s>"`, `#/<page>/<s>` elsewhere to `id="<s>"` (e.g. `#/inkwell/install`); an unknown id goes to the top.
**Privacy policies** (2026-12-28): `#/<product>/privacy` and `#/privacy/<product>` for `POLICY_IDS` = `fullfocus`,
`classwatch`, `inkwell`, `timecheck` give `{ page: "privacy", policy: <product> }`; `src/pages/Privacy.jsx` renders a tab row
(`nav[aria-label="Privacy policies"]`, `aria-current="page"` on the open one; Overview + the four, names in `POLICY_NAMES`)
and the body from `src/pages/privacy/{FullFocus,ClassWatch,Inkwell,Timecheck}Policy.jsx`, or `Overview.jsx` (one card per
product + "This website", `id="website"`) for plain `#/privacy`. Document title "`<Name>` privacy policy — Onitry".
The date shown is `PRIVACY_UPDATED` in `site.js` (`LAST_UPDATED` is now only the Terms page's). The product pages'
own data sections are `id="your-data"` (were `id="privacy"`) and link their policy. `PRIVACY-EXTENSIONS.md` at the repo
root is the short form of the two extension policies; keep them saying the same.
Pages call `onNav("docs")`, which sets the hash. `src/site.js` holds URLs and constants (`REPO_URL`, `ISSUES_URL`,
`DOWNLOAD_URL`, `CLONE_URL`, `APP_DATA_FOLDER`, `LAST_UPDATED`, `PRIVACY_UPDATED`, and for the extensions `EXTENSIONS_REPO_URL`,
`EXTENSIONS_ISSUES_URL`, `EXTENSIONS_ZIP_URL`, `INKWELL_STORE_URL`, `TIMECHECK_STORE_URL`); change URLs only there. Copy
rules: `docs/WEBSITE_BRIEF.md`.
**Extension pages** (2026-12-26): `src/pages/Inkwell.jsx` and `src/pages/Timecheck.jsx` share `src/pages/Product.module.css`
(started from `ClassWatch.module.css`, plus `.shot`/`.shotGrid` figures, `.features` cards and `kbd`) and
`src/components/ExtensionInstall.jsx` (`StoreButton`: an "Add to Chrome" link when the store URL is set, else a
"Coming to the Chrome Web Store" badge; `InstallSteps`: store link or load-unpacked steps from `EXTENSIONS_ZIP_URL`).
Home has an "extensions" section with a card for each. Screenshots are `public/shots/{inkwell,timecheck}-N.webp`
(1280×800, quality 82, 15–53 KB; numbered like the store shots, 1–5 each), converted with PIL from `node scripts/store-shots.js` (output `build/store/shots/`); `<img>`
tags give `width`/`height` and `loading="lazy"` below the fold. Since 2026-12-27 the Inkwell ones are whole Chrome
windows with Inkwell in the side panel (1 calculus homework, 2 pendulum lab fit, 3 statistics, 4 right-click clip, 5
drawing on a page); `Inkwell.jsx` uses 1 as the hero, 3 and 2 in the calculator section, 4 and 5 under "Clip it, or draw
on it". Image paths are relative (`shots/…`) because of `base: "./"`.
**Cost estimator** (Docs, "What it costs"): `src/components/CostEstimator.jsx` over `src/costModel.js`, a seeded simulation of the real
check interval (`core/interval.py`: base 10 s, +10 s per check, cap 120 s, wait = base x U(0.4, 1.6) floored at 10 s, off-task snaps to 10 s;
first check 5 s; a check takes ~3 s) times the price of a check (Haiku $1/$5 per M tokens; image tokens = w x 0.625w / 750; ~560 text
tokens; ~125 output tokens). Calm hour: ~36 checks, ~$0.09; 10% drift: ~56, ~$0.14; 20%: ~82, ~$0.21; ceiling ~313, ~$0.80. It is an
estimate and says so. If `interval.py` constants, `PRICING` or the prompt size change, update `costModel.js` and its tests
(`node --test website/tests/*.test.js`).

Build: `sh scripts/dev_env.sh --site` (`npm ci`), then `npx vite build --outDir /tmp/x --emptyOutDir`. (History once held a
macOS-only `node_modules`; it is untracked now, and `website/dist/` is git-ignored.) Vite `base` is `"./"` (relative asset and favicon paths: works at a domain root or in a sub-folder; verified by serving a build from `/onitry/`);
`public/robots.txt` allows everything. Hosting: the `website-deploy` branch holds static build output for Porkbun.

## Legacy (not used by the free edition)

`server/` (FastAPI, Stripe, Google OAuth, SQLite; never deployed), `core/license.py`, `core/auth.py`, managed paths in
`ai/client.py` and `gui.py`. Kept so the paid design can be revived or deleted later.

## Testing

- **Set up first:** `sh scripts/dev_env.sh` (about 15 s) creates `.venv` (without macOS-only `rumps`; plus OpenCV
  (`opencv-python-headless` off macOS) and numpy, which only ClassWatch's tests need) and runs `npm ci` in `website/`. Containers start empty every time, so expect to run it.
  `--py` / `--site` do half. Verified on Python 3.13 on Linux.
- `(cd onitry && ../.venv/bin/python -m unittest discover -s tests)` (274 at last run, 2026-12-31) and
  `(cd classwatch && ../.venv/bin/python -m unittest discover -s tests)` (52). Bare system Python lacks the dependencies.
  The `.venv` is at the repo root.
- `.venv/bin/ruff check .` at the repo root must pass (CI lints); it covers `onitry/`, `classwatch/` and `scripts/*.py`.
- The extension tests (`node --test tests/*.test.js …`, `tests/e2e/`) are described in `docs/extensions/ARCHITECTURE.md`.
- Cannot be tested on Linux: the GUI (no tkinter), macOS permissions, the packaged app's behaviour (CI covers build, minimum macOS,
  selftests and "stays running for 8 s"), a real monitoring session (needs a real key and screen). The capture code itself can be run
  on Linux under Xvfb: `xvfb-run -a -s "-screen 0 2560x1440x24" .venv/bin/python onitry/onitry_app.py --selftest-capture` (run in
  `onitry/`); this uses mss's Linux backend, not the macOS one.
- Not tested anywhere yet: the app on macOS 11–14 (the CI Macs, 2026-12: `macos-15-intel` = macOS 15 on Intel, `macos-latest` =
  macOS 26 on Apple Silicon), a person's first install.

## Known issues and traps (from the 2026-11-26 audit)

- Fixed 2026-12-06: `cli.py`/chat now default to Haiku (`ONITRY_MODEL` overrides), `cli.py` and `room_cli.py` read the Keychain
  (`core/apikey.py`, Keychain first then `ANTHROPIC_API_KEY`), `room_cli.py --help` works without a key, `cli.py` prints the real
  10-120 s ramp, the GUI pairing text says "Timecheck -> gear -> Onitry", `CONTEXT_MAX_CHARS` removed, menu bar idle icon is "O".
- The weekly review (`ai/review.py`) is not counted in any cost estimate: it runs outside a monitoring session. `REVIEW_MODEL` is priced in `PRICING` since 2026-12-12.
- `CHECK_INTERVAL` (config) only affects `cli.py`.
- Git history contains two personal commit emails and an early real activity log (removed later, still in history).
- No LICENSE file. `ultralytics` (ClassWatch) is AGPL-3.0.
