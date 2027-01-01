# Progress log (newest first)

Rule: see `CLAUDE.md`. Add an entry for every change. Don't edit old entries except to add a correction note beneath.
Each entry: what, why, files, how verified, not verified, known issues, what's left.

## 2027-01-01: `main` fast-forwarded to the work branch (checklist C1)

- **Why:** the owner pressed "Fast-forward main", answering "Fast-forward main to the work branch now? It fixes the
  site's extensions ZIP and source install." Until then `main` was 9cc9251 (2026-10-19, the October layout), so
  `main.zip` (the site's `EXTENSIONS_ZIP_URL`), `git clone` (the Docs' source install) and
  `blob/main/PRIVACY-EXTENSIONS.md` served the old layout, without the extensions.
- **What:** `git push origin a7ec348:refs/heads/main`, no force: `9cc9251..a7ec348`, 222 commits. Checked first with
  `git merge-base --is-ancestor`: `main` had nothing the branch lacked. No pull request.
- **Verified:**
  - Right after the push, `origin/main` = `origin/claude/bold-davinci-spz652` = a7ec348.
  - `https://github.com/monitry/Monitry/archive/refs/heads/main.zip` (2.87 MB) has top-level `.github archive classwatch
    docs inkwell onitry scripts shared tests timecheck website`, including `inkwell/manifest.json`,
    `timecheck/manifest.json` and `onitry/gui.py`.
  - All four workflows green on `main` at a7ec348:
    - `CI` (run 53084703301): `ci.yml` runs only on `main` and pull requests, so this was its first run on the new
      layout (the last was 9cc9251, 2026-10-19). On `macos-26-arm64`: 274 Onitry tests OK, 52 ClassWatch tests OK,
      `ruff` passes; the website job builds.
    - `Linux tests` green.
    - `Tests` (extensions): unit 241/241; e2e "all passed (17 files)".
    - `Build Mac app` (run 53084703263): both Macs green (the arm64 job got a runner at once this time). Capture:
      1280×720 on macOS 15 (Intel), 1024×768 on macOS 26 (arm64). Artifacts 25.9 MB and 27.7 MB. `release` skipped
      (no tag).
  - The app warned that unpushed work could be lost. Both session repos (this one and `craig47313/chromeextensiontest`)
    were clean, with nothing unpushed and no stashes.
- **Docs changed:**
  - FULLFOCUS_LAUNCH: C1 ticked; C2 says the agent fast-forwards `main` again before tagging; "Where things stand";
    B1 accepts runs on `main`.
  - PLAN; ARCHITECTURE (the `main` line); WEBSITE_BRIEF (`EXTENSIONS_ZIP_URL`); LAUNCH (top, and a note in section 5).
  - `docs/extensions/STORE.md` (the `main` privacy URL works now) and `docs/extensions/PLAN.md`.
  - The comment above `EXTENSIONS_ZIP_URL` in `website/src/site.js` (comment only; the built site is unchanged).
- **Not verified:** the live site (this sandbox can't reach the domain). `website-deploy` is still efdfd6f (2026-12-28).
- **Known:** the commit with this entry is on the branch only. `main` stays at a7ec348 until the owner's next go-ahead
  (C2). No `LICENSE` yet (A1).


## 2026-12-31: Full Focus launch blockers fixed (runs on macOS 11–14 again, keyring check, draft releases); the owner's launch checklist

- **Why:** the user asked to "compile all the work needed to full launch full focus … be thorough … I want a
  comprehensive thing for me to do by then". An audit (code, the Mac CI logs, website, release, repo) found blockers an
  agent could fix; those are fixed below. Everything that needs the owner is in the new **`docs/FULLFOCUS_LAUNCH.md`**
  (decisions, a step-by-step Mac test, release, website, announcement).
- **Found:**
  - In the Build Mac app logs of run 52084394081 (4e4fdef), pip installed `opencv_python-5.1.0.95-…-macosx_15_0` and
    `numpy-2.4.6-…-macosx_14_0` wheels on both architectures, while `Info.plist` says `LSMinimumSystemVersion` 11.0. So
    the shipped app would not load cv2/numpy on macOS 11–14.
  - `--selftest` printed `keyring backend: Keyring`, which is the class name of both the macOS backend and keyring's
    `fail` fallback.
  - The release step raced between the two Mac jobs and published at once. Its notes said "right-click it and choose
    Open", which macOS 15 no longer allows.
- **Changed:**
  - `onitry/capture/screen.py`: Pillow (`frombytes` "BGRX", `Resampling.BOX`, JPEG q75) instead of cv2/numpy, and
    `mss.MSS()` (`mss.mss()` is deprecated in mss 10.2).
  - Requirements and setup:
    - `onitry/requirements.txt`: no opencv/numpy; `mss>=10.2.0`.
    - `classwatch/requirements-room.txt` now lists `opencv-python` and `numpy`.
    - `scripts/dev_env.sh` and `.github/workflows/ci.yml` install OpenCV (headless off macOS) and numpy for ClassWatch's
      tests.
  - `onitry/packaging/onitry.spec`:
    - excludes `cv2`, `numpy`, `mss.linux`, `mss.windows`;
    - `datas=copy_metadata("keyring")`;
    - `VERSION` from `ONITRY_VERSION` with the leading `v` stripped.
  - `onitry/packaging/check_min_macos.py` (new), wired into `build-mac.yml` right after the build.
  - `onitry/onitry_app.py`: `keyring_problem()`; `--selftest` prints `module.class` and fails on a fail or empty
    chainer backend; new `--selftest-capture` (one `grab_screenshot()`, decoded in memory, dropped).
  - `.github/workflows/build-mac.yml`:
    - runs on any `onitry/**` change;
    - minimum-macOS step;
    - capture step (30 s guard);
    - new `release` job: on a `v*` tag, after both builds, a **draft** release with both `.dmg` files, `SHA256SUMS.txt`
      and `onitry/packaging/RELEASE_NOTES.md` (new); a re-run uses `--clobber`.
  - `onitry/gui.py`: Screen Recording dialog step 2 adds "If it is already on, for example after installing a new
    version, switch it off and on again."
  - Website:
    - Docs: new troubleshooting answer for a new version that only sees the desktop; requirements sentence without
      opencv/numpy; the spending limit is in **Configure**.
    - About: a "Spending limit" card; "Browser bridge" says only the source copy of Timecheck has the link.
  - Repo:
    - `.github/ISSUE_TEMPLATE/bug_report.yml` and `config.yml` (new; it asks people to leave out screenshots and keys);
    - `.DS_Store` untracked and added to `.gitignore`;
    - `onitry/README.md`: "Download the Mac app" section.
  - Docs: ARCHITECTURE (capture, bundle, checks, release), DECISIONS (two entries), WEBSITE_BRIEF (dependencies),
    FULLFOCUS_LAUNCH (new), LAUNCH (pointer and corrections), PLAN.
  - Commits: b10f7be, 82b9102, f832fc0, plus the docs commit.
- **Verified (Linux, this container):**
  - `onitry` unittest: 274 OK (new: `test_check_min_macos.py` 8, `test_onitry_app.py` 10; `test_screen.py` rewritten,
    9). `classwatch`: 52 OK. `ruff check .` clean. `actionlint` (pip `actionlint-py`) clean on all workflows.
  - Website: `npx vite build` OK; `node --test website/tests/*.test.js` 12 pass; `website/tests/a11y.mjs` reports "no
    accessibility violations on 14 routes at 2 widths, and the phone menu".
  - In a fresh venv with only `onitry/requirements.txt` (minus rumps) and `server/requirements.txt`: cv2 and numpy absent,
    269 tests OK (before the 5 `--selftest-capture` tests existed).
  - A real capture under `xvfb-run` at 2560×1440 with `-W error::DeprecationWarning`: 1280×720 JPEG, 15027 bytes,
    0.19 s; `python onitry_app.py --selftest-capture` under Xvfb: ok.
  - PyInstaller build of the spec on Linux: OK. `PYZ-00.toc` holds mss, mss.base, mss.darwin, mss.exception, mss.factory,
    mss.models, mss.screenshot and mss.tools, with no mss.linux or mss.windows. The `keyring-25.7.0.dist-info` is bundled.
- **Verified (Mac CI):**
  - b10f7be: the new check failed on Intel. Seven Homebrew X11 libraries at minos 14.0 (`libX11`, `libxcb*`,
    `libXdmcp`) came in through mss's Linux backend (`ctypes.util.find_library("X11")` etc.).
  - 82b9102 (run 53008325668): both green.
    - `keyring backend: keyring.backends.macOS.Keyring`.
    - The highest minimum is 10.13 on Intel and 11.0 on arm64, over 80 Mach-O files.
    - `selftest-gui ok`; `screen recording permission: granted` on both runners; the app stays up.
    - `.dmg` artifacts: 25.9 MB arm64 and 27.7 MB Intel, against 53.8 and 81.3 MB in run 52084394081.
  - f832fc0 (run 53009038157): both green. Intel (macOS 15): `selftest-capture ok: 1280x720 JPEG, 33599 bytes, kept in
    memory only`. Apple Silicon (macOS 26): `selftest-capture ok: 1024x768 JPEG, 42651 bytes` (that runner's screen is
    1024×768, so no downscale). The `release` job was skipped, as it should be without a tag. Linux tests green.
  - b8a805c (run 53010619895; in `onitry/` only the release notes changed): Intel green. The Apple Silicon job never
    started: cancelled after 15 min with "The job was not acquired by Runner of type hosted even after multiple
    attempts" and a GitHub notice about macOS arm64 capacity. One re-run of the failed job (attempt 2) passed:
    `selftest-capture ok: 1024x768 JPEG, 32034 bytes`. Artifacts 25.9 MB (arm64) and 27.7 MB (Intel). The gotcha is
    now in ARCHITECTURE (Mac app) and the checklist (C2).
  - The docs-only commit 18f0e86 started no Mac build (the `onitry/**` path filter), as intended.
  - Runner images: `macos-15-intel` is macOS 15 (`macos-15` 20261215.0925); `macos-latest` is `macos-26-arm64`
    (20261215.0569).
- **Checked outside the repo (2026-12-31):**
  - Anthropic Consumer Terms (effective 2025-10-08): 18+, but they say the Commercial Terms govern "any Anthropic API key,
    the Anthropic Console".
  - Commercial Terms (effective 2025-06-17): no age; "not for consumer use".
  - So the API age rule is unclear for students. This is decision A2 in the checklist.
  - Apple Developer Program: legal age of majority, 18 on Apple's comparison page.
  - Artifacts expire after 90 days (`expires_at` 2027-03-31).
  - The name: a web search found "Pomodoro Timer - Full Focus" (iPhone, apps.apple.com/app/id6769541458) and "Full Focus"
    (iPad, apps.apple.com/us/app/-/id6760304448); no Mac app with that name. Not a trademark search. In checklist A8.
- **Not verified:**
  - the `release` job (runs only on a tag; no tag pushed);
  - the app on macOS 11–14;
  - anything a person does: Gatekeeper, Set Key, the Keychain prompt, granting Screen Recording, a session with a real
    key, the spending limit tripping for real;
  - the "switch it off and on after an update" advice (written from how ad-hoc signing and TCC behave, not observed);
  - whether soft notifications (osascript `display notification`) are filed under Script Editor and need allowing
    there.
- **Known issues:**
  - `website-deploy` (efdfd6f, 2026-12-28) predates the copy changes above; deploy after the release (checklist D3).
  - `main` is still 9cc9251 (October layout), about 220 commits behind the branch with 0 ahead (2026-12-31), so updating
    it is a fast-forward.
  - No release exists: `/releases/latest` answers 302 to the empty Releases page (LAUNCH said 404; corrected there).
- **Left:** `docs/FULLFOCUS_LAUNCH.md` for the owner; `docs/PLAN.md` for agents.


## 2026-12-28: a privacy policy page for each product on the website; build pushed to `website-deploy`

- **Why:** the user asked: "add a privacy policy tab to the website and push to main so link like
  onitry.com/#/inkwell/privacy and have separate for all products". The Chrome Web Store needs a privacy-policy URL for
  each extension; until now the only public text was `PRIVACY-EXTENSIONS.md` on GitHub, and `#/inkwell/privacy` only
  scrolled to a short section of the Inkwell page.
- **What:** `#/fullfocus/privacy`, `#/classwatch/privacy`, `#/inkwell/privacy`, `#/timecheck/privacy` (also
  `#/privacy/<product>`) are now full policy pages; `#/privacy` is an overview (one card per product, plus "This
  website", `id="website"`). Every privacy page has a tab row (Overview, Full Focus, ClassWatch, Inkwell, Timecheck).
  Files: `website/src/routes.js` (new: `parseRoute`, `POLICY_IDS`, `POLICY_NAMES`, `policyHref`), `src/App.jsx` (uses it,
  passes `policy`, sets the title), `src/pages/Privacy.jsx` (now the tabbed layout), `src/pages/privacy/` (new:
  `Overview`, `FullFocusPolicy`, `ClassWatchPolicy`, `InkwellPolicy`, `TimecheckPolicy`), `Legal.module.css` (`.tabs`,
  `.policyList`), `site.js` (`PRIVACY_UPDATED = "2026-12-28"`). Links re-pointed: Home's privacy summary and Docs →
  `#/fullfocus/privacy`, ClassWatch page (2) → `#/classwatch/privacy`, FullFocus cost card gained a "Privacy policy" link,
  Inkwell/Timecheck pages' data sections (renamed `id="your-data"`) link their policy. `tests/routes.test.js` (new),
  `tests/a11y.mjs` (4 more routes).
- **Content:** the Full Focus and ClassWatch pages are the old `#/privacy` text split in two (unchanged facts, plus
  "the spending limit" in `settings.json`, checked: `core/budget.py` `session_cost_cap`). The Inkwell and Timecheck pages
  were written from the code and match `PRIVACY-EXTENSIONS.md` (now pointing at the website and at
  `monitry/Monitry/issues`). Checked for them: manifests (Inkwell `permissions`, optional `tabs` and `<all_urls>`,
  `externally_connectable` = Timecheck's ID; Timecheck's store build has no `nativeMessaging` / `127.0.0.1`), the only
  `fetch` in Inkwell is of a `data:` URL (`background.js` 268), `annot:<url without #>` keys, `updateBadge`,
  `captureToNote`, `chrome.idle.queryState(120)`, the new-tab check, `grantPass` logging the reason, the salted SHA-256
  off-switch hash, Inkwell↔Timecheck messages (`handleInkwell`, `lib/inkwell.js`).
- **Verified:** `node --test website/tests/*.test.js` 12 pass (8 cost model + 4 routes); `npx vite build` OK;
  `node website/tests/a11y.mjs` "no accessibility violations on 14 routes at 2 widths, and the phone menu"; a Playwright
  run on the build: each of the 6 policy hashes renders the right `h1`, title and current tab, at scroll 0; the Inkwell
  page's link and a tab click navigate; 14 distinct internal links on the privacy pages all render; no console errors.
  Screenshots at 1280 and 390 px looked right.
- **Pushed:** the work branch (51bad8a), and the static build of 51bad8a to `website-deploy` as efdfd6f (on top of
  44730c2, no force-push; tracked files replaced by the fresh build). That build also carries the side-panel Inkwell
  screenshots (9d71067) and fixes the deployed favicon letter ("M" → "O", as in `website/public/favicon.svg`). The same
  Playwright check passed on the deploy folder itself (6/6 policy routes, 14 internal links, no console errors). **Not** to
  `main`: the user first asked for that, then, before any push, said "not to main, push the website only to the
  website branch". So `main` still lacks the restructure, `EXTENSIONS_ZIP_URL` (`main.zip`) still has no
  `inkwell/`/`timecheck/`, and the `main` GitHub URL of `PRIVACY-EXTENSIONS.md` is still a 404.
- **Not verified:** that the site is served at onitry.com (the sandbox can't reach the host); that Porkbun picks up
  `website-deploy` by itself. A lawyer has not read any of it.
- **Known gap stated in the Inkwell policy:** Inkwell has no switch to turn "Notes for the site you're on" off again
  (it never calls `chrome.permissions.remove`). Logged in `docs/extensions/PLAN.md`.

---

## 2026-12-27: website Inkwell screenshots replaced with side-panel ones

- `website/public/shots/inkwell-1..5.webp` re-made with PIL (quality 82, 41–71 KB) from the new store screenshots, which
  show Inkwell in Chrome's real side panel next to a page (see `docs/extensions/PROGRESS.md`, same date).
- `website/src/pages/Inkwell.jsx`: the numbers changed meaning, so the figures were re-pointed and their alt text and
  captions rewritten to match what each picture shows: hero inkwell-1 (calculator next to calculus homework); the
  calculator section now shows inkwell-3 (statistics) and inkwell-2 (pendulum lab fit) instead of a statistics note and
  a plant-cell drawing; the clipping section shows inkwell-4 (right-click clip) and inkwell-5 (drawing on a page).
- Verified: `npx vite build` OK; `node --test website/tests/*.test.js` 8 pass; axe: no violations on 10 routes at 2 widths;
  link script: 14 internal links resolve, 5 images load on each extension page.
- Not done: pushing the new build to `website-deploy` (not asked this time).

## 2026-12-27: website-deploy branch rebuilt from the work branch

- At the user's request ("repush the website to the website deploy branch"): `npx vite build` in `website/` (source
  `claude/bold-davinci-spz652` at 6240d92), output copied over the `website-deploy` branch's files (an orphan branch of
  static output for Porkbun; its only earlier commit was 85f52f2, 2026-08-05) and committed on top as 44730c2, so no
  force-push. New in it: the Inkwell and Timecheck pages, `shots/*.webp`, `robots.txt`.
- Verified: the link script on the deploy folder: 14 internal links resolve, 5 images load on each extension page.
- Not done by me: uploading it to Porkbun. Known gaps in what it links to until `main` is merged: the extensions'
  `main.zip` download has no `inkwell/`/`timecheck/` folders yet; the Inkwell/Timecheck store buttons say "coming soon"
  (no store URLs in `site.js` yet).

## 2026-12-27: one repo for the suite: inkwell/, timecheck/, onitry/, classwatch/

- **What and why:** the user asked to put everything in one GitHub repo with a folder per product, because Timecheck sat
  inside Inkwell's folder (two manifests in one tree). Now: `onitry/` (the Python app: `gui.py`, `cli.py`, `menubar.py`,
  `onitry_app.py`, `config.py`, `core/`, `ai/`, `capture/`, `alerts/`, `native_host/`, `packaging/`, `server/`, `tests/`,
  `requirements*.txt`, `BRIDGE.md`, the old root `README.md`), `classwatch/` (`room_cli.py`, `room/`, `tests/test_room_*.py`,
  `requirements-room.txt`, a new `README.md`), and the extensions merged in with their history from
  `Craig47313/ChromeExtensionTest` (see `docs/extensions/PROGRESS.md`). Root: new suite `README.md`, merged `CLAUDE.md`,
  `pyproject.toml` (ruff `src = ["onitry", "classwatch"]`, pytest `testpaths`), `PRIVACY-EXTENSIONS.md`. Commits: 9eeb28a (Python
  move), f9e06ee (merge), then the fix-up commit with docs. `homepage/home.html` (an empty "Document" template) removed.
- **Code changes needed by the move:** `core/paths.REPO_ROOT`; `config.DATA_DIR`, `onitry_app.py` selftest and
  `room/session.ROOM_DATA_DIR` pass it, so `data/` stays at the repo root. `native_host/host.py`/`install.py` use
  `DATA = <repo>/data`. `classwatch/room/__init__.py` puts `../onitry` on `sys.path`; `room_cli.py` imports `room` first
  (`# isort: split`). `classwatch/requirements-room.txt` now says `-r ../onitry/requirements.txt`. Tests split: the room
  half of `test_client_thinking.py` is `classwatch/tests/test_room_thinking.py`, the `room_cli --help` test is
  `classwatch/tests/test_room_cli.py`.
- **CI:** `build-mac.yml` runs every step in `onitry/` (paths filter `onitry/packaging/**` etc., artifact
  `onitry/dist/…`); `ci.yml` and `linux-tests.yml` run unittest in both folders; `scripts/dev_env.sh` reads
  `onitry/requirements.txt` and `onitry/server/requirements.txt`. New `.github/workflows/extensions.yml` (the old repo's
  `test.yml`: extension unit tests and the e2e suite).
- **Website:** `EXTENSIONS_REPO_URL` = `REPO_URL` (`monitry/Monitry`); install steps say "the `inkwell` folder inside it";
  the source setup in `#/docs` clones then `cd Monitry/onitry`, ClassWatch runs from `classwatch/`, uninstall does `cd ../..`.
  Fixed an old false claim on `#/classwatch`: it said ClassWatch ignores the Keychain key; `room_cli.check_api_key` uses
  `apikey.resolve()` (Keychain, then `ANTHROPIC_API_KEY`), as `WEBSITE_BRIEF.md` already said.
- **Verified (Linux container):** `(cd onitry && ../.venv/bin/python -m unittest discover -s tests)` 252 OK and
  `(cd classwatch && …)` 52 OK: 304, the same count as before the move; `test_room_cli` runs (not skipped); `config.DATA_DIR`
  and `ROOM_DATA_DIR` print `<repo>/data` and `<repo>/data/room`; `.venv/bin/ruff check .` clean; extension unit tests 241
  pass at the root; `node scripts/build-store.js` → Inkwell build byte-identical to the one from the old repo (`diff -r`),
  Timecheck identical plus `LICENSE`; site build OK, `website/tests` 8 pass, `a11y.mjs` clean on 10 routes, the link script
  14 internal links and 5 images on each extension page.
- **GitHub CI on 4e4fdef:** Linux tests (Python in both folders, ruff, website), extension Tests (unit and e2e), and Build
  Mac app on Intel and Apple Silicon (build, `--selftest`, `--selftest-gui`, stays open 8 s) all passed. The Apple
  Silicon job first ended "cancelled": GitHub found no arm64 runner ("not acquired by Runner … capacity constraints"),
  no step ran; one re-run of that job passed.
- **Not verified:** the GUI by a person, the native host
  on a real Mac (a launcher installed before the move points at the old `native_host/host.py`: rerun
  `python native_host/install.py` in `onitry/`).
- **Left for the user:** merge `claude/bold-davinci-spz652` to `main` (pull request), then archive
  `Craig47313/ChromeExtensionTest` if wanted (only after Inkwell's next version: 1.89.0's guide links issues there).
  Reload the extensions from `inkwell/` and `timecheck/`; Inkwell gets a new ID from the new folder, so back up notes first.

## 2026-12-27: website screenshots follow the new store set

- `website/public/shots/` now has `inkwell-1…5.webp` and `timecheck-1…5.webp`, converted from the extensions repo's new
  store shots (commit 83d2fdd there). The Inkwell page shows the new page-drawing shot (`inkwell-3`) beside the side-panel
  note; the drawing and statistics figures point at `-4` and `-5`. The Timecheck page's "Look back" section shows
  `timecheck-5` (weekly review).
- Verified: site build passes; `website/tests/a11y.mjs` clean on 10 routes; the Playwright link script: 14 internal links
  resolve, 5 images load on each page.

## 2026-12-26: Inkwell and Timecheck pages on the website

- New pages `#/inkwell` and `#/timecheck` (`website/src/pages/Inkwell.jsx`, `Timecheck.jsx`, shared `Product.module.css`
  and `components/ExtensionInstall.jsx`), nav tabs, and a "Two free Chrome extensions" section on Home (the Home stripes
  after it were re-alternated). Each page: hero, screenshot, features, how-to, privacy and permissions, install (store link
  when `site.js` has one, else "Coming to the Chrome Web Store" and load-unpacked from GitHub).
- Why: the user asked for the extensions' docs "as different sections of the onitry website not just in the extension".
- Other changes: `site.js` gains `EXTENSIONS_REPO_URL`, `EXTENSIONS_ISSUES_URL`, `EXTENSIONS_ZIP_URL`, `INKWELL_STORE_URL`,
  `TIMECHECK_STORE_URL` (store URLs empty). `routeFromHash` (App.jsx) now keeps a section for every page, so
  `#/timecheck/privacy` scrolls to `id="privacy"`. Docs' Timecheck section links the page and says the store build has no
  Onitry link; FullFocus says the same. Privacy, About and FullFocus said the weekly review sends "the week's numbers": it
  sends `weekStats()` from the extension, which includes task titles and gate-pass reasons, so the wording now says so.
  `tests/a11y.mjs` covers the two new routes. `WEBSITE_BRIEF.md` has the extension facts and their sources; ARCHITECTURE,
  DECISIONS, PLAN and LAUNCH step 9 updated.
- Screenshots: `website/public/shots/*.webp` (8 files, all used), from the extensions repo's `node scripts/store-shots.js`
  after `node scripts/build-store.js` (Inkwell 1.89.0, Timecheck 0.9.0), converted with PIL at quality 82.
- Verified: `npx vite build` passes; `AXE_PATH=… node website/tests/a11y.mjs` "no accessibility violations on 10 routes at
  2 widths, and the phone menu"; `node --test website/tests/*.test.js` 8 pass; a Playwright script found no console errors,
  no horizontal scroll at 390, 1024 and 1280 px, all 14 internal `#/` links resolve (pages and section targets), the
  `#/timecheck/privacy`, `#/inkwell/install` and `#/docs/timecheck` deep links scroll to their targets, and all 8 images load.
  I read the page screenshots at 1280 and 390 px. Each claim was checked against the extensions' code or guide (list in
  WEBSITE_BRIEF.md).
- Not verified: the ZIP link (`…/archive/refs/heads/main.zip`) gives the extensions only after that repo's branch is merged
  to `main`; on 2026-12-26 `main` held an old page. Nobody has followed the load-unpacked steps from the ZIP. Not deployed.
- Left: store URLs into `site.js` after approval; merge the extensions repo; deploy.

## 2026-12-23: suite launch checklist and marketing plan (docs only)

- `docs/LAUNCH.md` has a new top section, "Suite launch, December 2026". It lists, in order, what the user must do to
  publish Inkwell and Timecheck on the Chrome Web Store: the $5 developer account (trader/non-trader, age), the
  privacy-policy URL, uploading Timecheck first and then building Inkwell with its ID, review time, a domain and email
  (optional), and Onitry later. It also has the marketing plan: audience, the January semester push, $0 channels, store
  keywords, what not to do, and how to measure. `docs/PLAN.md` "Now" points at it. The old Onitry plan below it is unchanged.
- Why: the user asked for "everything I need to do (payments, buy website, etc)" and a marketing plan, and wants to launch
  before Christmas. The store packages themselves are in the extensions repo (`craig47313/ChromeExtensionTest`, same
  branch, commit f3cf9ba).
- Not verified: the store fees, review times and dashboard wording come from what the store published as of mid-2026,
  not checked live today (no network access to Google's pages from this session). Domain prices are estimates.
- No code changed, so no tests were run.

## 2026-12-12: the terminal version uses `perform_check` too

- `cli.py` `run` now calls `core/check.perform_check(task, context, cap)` instead of `run_check` + its own cost/limit code, so the window and
  the terminal make the same decision. Printing, alerts and the context log stay in `cli.py`. Behaviour kept: errors print `Error during check`;
  the limit stops the session after failed checks too. New: an exception from the notifier or the log write prints `Error after the check` and
  the loop goes on (before, it was caught by the same broad `except`); `DailyLimitReached` (legacy managed edition) stops with its message
  instead of looping on errors.
- Files: `cli.py`, `tests/test_cli_cap.py` (patches moved to `core.check`; +2 tests: off-task alert and log, a failing notifier), `docs/ARCHITECTURE.md`, `docs/PLAN.md`.
- Verified: `.venv/bin/python -m unittest discover -s tests` 304 tests OK; `ruff check .` clean.
- Not verified: a real terminal session on a Mac (screenshots, notifications); needs a Mac and a key.

## 2026-12-12: the window's per-check decision is a tested function (`core/check.perform_check`)

- `gui.py` `_monitor_loop` had the check, the cost and the spending-limit decision inline (untestable on Linux: tkinter). They are now
  `perform_check(task, context, cap, max_width, quality, elapsed_seconds) -> CheckOutcome` in `core/check.py`; the loop keeps only the UI
  side (status, log, context log, status file, notifier, popup, timeline). Behaviour kept: a failed check (bad JSON, refusal, network) is
  logged as `Error: ...`, not counted in the timeline, and still checks the cap; an exception in the UI side effects turns the check into an
  error as before; `DailyLimitReached` still ends the loop.
- Verified: 5 new tests in `tests/test_check.py` (on task, off task over the cap, missing fields, a failed check over the cap, daily limit
  re-raised); full suite 302 OK; `ruff check .` clean; `py_compile gui.py`.
- Not verified: the loop on a Mac (needs a person; `build-mac.yml` only imports and builds the window, it doesn't run a session).
- `cli.py` keeps its own loop (its tests patch `cli.run_check`); it could use `perform_check` too.

## 2026-12-12: the 5.x models work: replies read by block type, refusals handled, low effort for checks

- Found while pricing the model picker: `ai/client.py`, `room/analyzer.py` and `menubar.py` read `message.content[0].text`. The Claude 5 family
  (Haiku/Sonnet/Opus 5.5, Sonnet 5, Opus 5, Fable) thinks by default, so the first block is a `thinking` block (no `.text`) and every check
  would fail with an AttributeError; thinking also counts toward the 512-token `max_tokens`, so the JSON could be cut off. The default
  (Haiku 4.5) was never affected; `ONITRY_MODEL=claude-sonnet-5-5` (or any 5.x) for `cli.py`/"Ask Claude" was.
- Fix: `reply_text`, `model_options`, `ModelRefused` in `ai/client.py` (see ARCHITECTURE "Models that think by default"); used by all three callers.
- `gui.py` `MODELS` (dev edition picker) now also offers Haiku 5.5, Sonnet 5.5, Opus 5.5 with estimated $/hr (marked "est.").
- Verified: `.venv/bin/python -m unittest discover -s tests` 297 OK (new `tests/test_client_thinking.py`, 10 tests with fake replies: thinking
  first, refusal, out of tokens, request options per model, cost with thinking billed as output); `ruff check .` clean; `py_compile gui.py`.
- Not verified: a real request to any 5.x model (no API key here). Whether effort "low" keeps the on-task judgement as good as Haiku 4.5's;
  real token counts per check on 5.5 (the $/hr labels are arithmetic, not measurement). The menu bar change was only compiled (rumps is macOS-only).
- Left (needs a person with a key): run a session on Haiku 5.5. It is about 9x cheaper per check than Haiku 4.5 by list price; if its judgement
  holds up it could become the free edition's model (then update `config.HAIKU_MODEL`, the website cost model and WEBSITE_BRIEF together).

## 2026-12-12: current Claude models in the price table; one table for the room monitor

- `ai/client.py` `PRICING` gained `claude-opus-5-5` ($4/$20), `claude-sonnet-5-5` ($2/$10), `claude-haiku-5-5` ($0.10/$0.50); new `LONG_PROMPT_PRICING`
  (Haiku 5.5 is $0.50/$2.50 above 100K prompt tokens) and `price_for(model, input_tokens=0)`. Prices are the Anthropic first-party list prices from the
  Claude API reference bundled with the agent tooling (cached 2026-11-03); not checked against the live pricing page (that host isn't reachable here).
- Why: with `ONITRY_MODEL=claude-opus-5-5` (or the review model) the cost was estimated at the dearest-known fallback ($5/$25); with Haiku 5.5 at 50x its price, so the
  spending limit would have tripped far too early. Known models are now exact.
- `room/analyzer.py` dropped its copy of the table and calls `price_for` (its comment said "kept in sync", which nothing enforced).
- Corrected `docs/LAUNCH.md`: the 2026-12-07 status said `claude-opus-5-5` was priced; it wasn't (note added under it).
- Verified: 287 tests OK (new: Opus/Sonnet 5.5 prices, Haiku 5.5 long-prompt tier), ruff clean. The GUI model menu (`gui.py` `MODELS`) is unchanged.

## 2026-12-12: the spending cap is also checked after a failed check (gui.py)

- **Found by reading the monitor loop:** `ai/client.py` adds a reply's cost to the session total before parsing it, but `gui.py` only evaluated `budget.exceeded(...)` inside the `try` after a successful `run_check`. If the model kept returning unparseable JSON (or an empty `content`), each check cost money, the loop logged "Error: ..." and went on, and the cap could never trip. Now the `except Exception` branch also pushes the `("cost", ...)` update and sets `over_budget` from `session_cost()`.
- Files: `gui.py` only (monitor loop, ~line 1180). `core/budget.py` already unit tested.
- Same session: `cli.py` had no spending cap at all; it now reads `session_cost_cap` via `core/settings.load` + `core/budget.cap_from_settings`, prints the limit at start and stops after the check that reaches it (also after a failed one). New `tests/test_cli_cap.py` (2 tests, fake check/cost/sleep). `menubar.py` makes single "Ask Claude" calls, not a loop, so no cap there.
- Verified: `py_compile gui.py`, ruff clean. Not verified: the loop itself (the GUI can't run on Linux; no unit test reaches it). A real Mac run with a forced bad reply would confirm it.

## 2026-12-12: settings values of the wrong type are repaired; an infinite spending cap is rejected

- `core/settings.py` `_clean` after `load` (see ARCHITECTURE); `DEFAULTS` gained `task_history: []`. `core/budget.py` `cap_from_settings`: `Infinity` (valid in Python's JSON, e.g. a hand-edited file) used to mean "no limit"; now it falls back to the $3 default like other junk.
- Verified: 284 tests OK (new: wrong types repaired, good values survive, bool is not a number, `inf`/`"Infinity"` caps), ruff clean.
- Not verified: the GUI starting from such a file on a Mac (the loaders are unit-tested; gui.py only reads the cleaned dict).

---

## 2026-12-12: settings.json and status.json can't be corrupted or crash startup

- **Found by reading `core/settings.py`:** `load` only caught `OSError`/`JSONDecodeError`, so a settings file holding `[1]`, `3` or non-UTF-8 bytes crashed `settings.update(...)` at start-up; `save` truncated the real file before writing, so a crash mid-write lost every setting (including the spending limit and task history). `status.write` had the same truncate-then-write shape and is read by the menu bar app and the bridge.
- **Fix:** `load` reads UTF-8, catches `ValueError`, ignores non-dict JSON; `save` and `status.write` write `<path>.tmp` then `os.replace`; `save` removes the temp file if the write fails.
- **Tests:** `tests/test_settings.py` (corrupt file kinds, recover by saving, no temp left, failed write keeps the old file), `tests/test_status.py`. 281 tests OK, ruff clean.
- **Not verified:** on a real Mac (`os.replace` is atomic on APFS; not exercised there). `context.txt` and the room report files are still plain writes (low stakes).

---

## 2026-12-12: spending limit counts unknown models (found by reading `ai/client.py`)

- **Bug:** `PRICING.get(config.MODEL, (0.0, 0.0))` made any model not in the table cost $0, so with `ONITRY_MODEL=<newer model>` the session limit added in the 2026-12-06 entry could never trip.
- **Fix:** `ai/client.py` `price_for(model)`: known price, else the dearest known input/output price. `room/analyzer.py` uses the fixed `HAIKU_MODEL`, so it was not affected.
- **Tests:** `tests/test_client_cost.py` (old `test_unknown_model_costs_nothing` now asserts the new behaviour; new `TestPriceFor`). 276 tests OK, ruff clean.
- **Not verified:** nothing needs a Mac for this; `REVIEW_MODEL` calls still aren't counted in the session cost (see ARCHITECTURE known issues).

---

## 2026-12-07: bridge hardening: bad Content-Length

- **Found by reading `core/bridge.py`:** `int(Content-Length)` raised on junk and a negative value passed the size check and reached `self.rfile.read(-1)`, which waits for the client to close
  the connection (one stuck handler thread per request; the server is threaded so it kept serving). Now 400 `bad Content-Length`.
- **Test:** `tests/test_bridge.py::test_bad_content_length_is_rejected_not_waited_on` (raw socket, values `-1`, `abc`, `1e3`); with the old `bridge.py` it errors (timeout), with the fix it passes.
- **Verified:** `tests.test_bridge` 20 OK; 273 tests OK, ruff clean.
- **Not verified:** other malformed-request shapes (chunked bodies, huge headers) rely on `http.server` defaults.


## 2026-12-06: spending limit per session and first-run key prompt

- **What:** `core/budget.py` (pure logic: `cap_from_settings`, `parse`, `exceeded`, `format_cap`; default $3, 0 = off) wired into `gui.py`: Settings field,
  stop in `_monitor_loop` with a dialog (`_on_budget_reached`, `_show_budget_dialog`). If Start is pressed with no API key, the Set Key dialog now opens
  (with a link to the Anthropic console and a reminder to set a monthly limit there). `onitry_app.py` `--selftest-gui` also builds the budget dialog;
  the import selftest includes `core.budget`. Docs page "Spending limit" mentions the in-app limit (true in code, no price/plan claims).
- **Why:** the user pays their own API bill; a forgotten session should not run up a bill silently. $3 is roughly a day of very heavy use (a calm hour is ~$0.09).
- **Verified:** `.venv/bin/python -m unittest discover -s tests` 272 tests OK (12 new in `tests/test_budget.py`); `ruff check .` clean; `py_compile gui.py onitry_app.py`.
- **CI (read via the public REST API):** `Linux tests` (python, website incl. axe a11y) succeeded on fe096c6, the first run of that workflow; the extensions repo's new `Tests` workflow (unit + e2e on ubuntu) succeeded on 3d7cd6d.
- **CI after push (d0f4ce0):** `Build Mac app` succeeded, so `--selftest-gui` built and destroyed the budget dialog on a real Mac; `Linux tests` succeeded.
- **Not verified:** the Settings field on a real Mac (the dialog itself is covered by `--selftest-gui`);
  an actual limit trip with a real key.


## 2026-12-06: site works from a sub-folder

`website/vite.config.js` `base: "./"` (QA had noted the absolute `/favicon.svg`), `website/public/robots.txt`. Verified: built to `/onitry/`, served from
there, `#/about` loads with no failed requests and the right title.

## 2026-12-06: cost estimator on the Docs page

- **What:** an interactive "Estimate your cost" widget (hours/day, days/month, how often you drift, screenshot size) in Docs section 7.
  `website/src/costModel.js` (the model), `website/src/components/CostEstimator.{jsx,module.css}`, `website/tests/costModel.test.js`.
- **Verified:** `node --test website/tests/*.test.js` 8/8 (calm hour 34-40 checks and $0.08-0.10; 20% drift $0.17-0.24; one check at 1280 px
  within $0.0001 of $0.00255); site builds; in a real browser the numbers respond to the controls, no console errors, no horizontal scroll at
  360 px and 1280 px.
- **Not verified:** the token constants (~560 text, ~125 output) are estimates from the code, not measured with a real key.

## 2026-12-06: accessibility audit with axe-core

- **Found (and the manual QA of 2026-11-26 had missed):** the nav's green button (white on `#2ea043`) had a contrast ratio of 3.37 (needs 4.5), the same on the
  Full Focus preview button; horizontally scrollable code blocks on Privacy and ClassWatch could not be reached by keyboard (`scrollable-region-focusable`).
  And one real bug: the phone menu stayed open after back/forward or a deep link (only clicking one of its links closed it).
- **Fixed:** darker green `#238636` for those buttons (as `.btnPrimary` already used), `tabIndex={0}` and an `aria-label` on those blocks, `Nav.jsx` closes the
  menu on `hashchange`.
- **Verified:** `website/tests/a11y.mjs` (new): 8 routes x 2 widths + phone menu open: no violations (the tags are wcag2a/2aa/21a/21aa and axe's best-practice rules).
  Added to `linux-tests.yml`.
- **Not verified:** screen-reader behaviour by ear; axe only catches what can be tested automatically (about a third of real issues).

## 2026-12-06: fast Linux checks on every push

`.github/workflows/linux-tests.yml` (Python tests + ruff, website cost-model tests + build, `ubuntu-latest`). Verified: the same commands pass locally (260 tests, ruff clean,
8 website tests, site builds); the first GitHub run's result is checked in the next note.

## 2026-12-06: Screen Recording permission check

- **Why:** the most likely first-run failure. Without the permission macOS gives only the desktop picture, so the AI describes an empty desktop
  and every check costs money for nothing; nothing told the user.
- **What:** `capture/permission.py` (CoreGraphics preflight/request via ctypes), `gui.py` (`_screen_permission_ok`, `_show_permission_dialog`,
  called from `_start`), `onitry_app.py` (`--selftest-gui`, and `capture.permission` in `--selftest`), workflow step that runs it, Docs "Permissions" text.
- **Verified:** `tests/test_permission.py` (6 tests, fake CoreGraphics): 260 tests pass, `ruff` clean, `py_compile` of `gui.py`.
- **Verified by CI (run `47662614486`, commit `8387435`):** both macOS jobs (Apple Silicon and Intel) passed the new step that runs `Onitry --selftest-gui`: the real
  window and `_show_permission_dialog()` were built in a screen session and the app exited 0. So the dialog code runs without a Python error on a Mac. (The CI log
  with the printed permission state needs a signed-in GitHub session; only the pass/fail is visible without one.)
- **Not verified:** that the real macOS prompt appears, that the Settings link opens the right page, and that preflight reports correctly for the
  bundled app; needs a person on a Mac.

## 2026-12-06: audit fixes (terminal tools, model, texts)

- **What:** the issues listed under "Known issues" in the 2026-11-26 audit:
  `config.MODEL` defaults to Haiku (`ONITRY_MODEL` override) so `cli.py` and the menu bar chat cost like the window;
  `core/apikey.py` (new) lets `cli.py` and `room_cli.py` use the Keychain item the app saves (then `ANTHROPIC_API_KEY`);
  `room_cli.py` parses arguments before demanding a key so `--help` works; `cli.py` prints the real 10-120 s ramp; GUI pairing text now
  says "Timecheck -> gear -> Onitry"; unused `CONTEXT_MAX_CHARS` removed; menu bar idle icon "M" -> "O".
- **Website text** changed to match (Docs: key lookup, `ONITRY_MODEL`, cli/chat now Haiku, ClassWatch key and `--help`; Privacy: key lookup).
- **Verified:** `.venv/bin/python -m unittest discover -s tests`: 254 pass (11 new in `tests/test_apikey.py`), `ruff` clean, site builds.
- **Not verified:** the menu bar app and GUI text on a Mac (no rumps/tkinter here); a real `cli.py` run with a real key.
- **Left unchanged on purpose:** `REVIEW_MODEL` (`claude-opus-5-5`) still has no entry in `PRICING` because its price isn't known here;
  the Docs say review cost is not estimated.

## 2026-12-06: new container, dev environment script

- **Situation:** the sandbox was replaced; both repos were intact (everything had been pushed) but `.venv`, `website/node_modules`
  and other untracked files were gone. The GitHub MCP tools were retired and `gh` had an invalid token; plain `git push` still works,
  and the repo `monitry/Monitry` is **public** (unauthenticated `api.github.com` calls work, so Actions results are readable).
- **What:** `scripts/dev_env.sh` (new) builds `.venv` and runs `npm ci`; `.venv/` added to `.gitignore`.
- **Verified:** ran it from scratch: 243 tests pass (Python 3.13), `ruff` clean, site builds.

## 2026-11-26: Mac app (`af55823`, `d2b9a0c`)

- **What:** a clickable `Onitry.app` (and `.dmg`) built by CI for Apple Silicon and Intel; icon; data folder that works inside a
  bundle; site and docs updated to lead with the download.
- **Files:** `onitry_app.py`, `core/paths.py` (+ `config.py`, `room/session.py` use it), `packaging/{make_icon.py,onitry.spec,build_mac.sh}`,
  `.github/workflows/build-mac.yml`, `native_host/host.py` (`installed_app`, opens the app), `tests/test_paths.py`,
  `tests/test_native_host.py`; site pages (`Docs.jsx`, `Home.jsx`, `FullFocus.jsx`, `About.jsx`, `Privacy.jsx`, `site.js`).
- **Verified:** 243 unit tests + `ruff` pass locally. CI run `45781596064` (both macOS jobs green): PyInstaller build, ad-hoc
  codesign, `Onitry --selftest`, app opened and still running after 8 s, ~53 MB `.dmg` artifact uploaded.
- **Not verified (needs a person on a Mac):** dragging the `.dmg` to Applications, the first-run approval flow, Set Key in the
  bundled app, granting Screen Recording to "Onitry", a real monitoring session, the Keychain prompt, the Timecheck
  "Launch Onitry" button opening the installed app.
- **Not done:** Apple notarization (needs a paid Developer account); no release tag pushed (so the site's Download button
  404s until `v1.0.0` or similar is tagged, which also requires the repo to be public).

## 2026-11-26: website rewrite and QA (`9b1d030` .. `109ec81`)

- Hash routes with real pages (`App.jsx`), Home/Full Focus/ClassWatch/Docs/About/Privacy/Terms rewritten by separate agents
  from `docs/WEBSITE_BRIEF.md`, each claim checked against code. A QA agent drove a real browser at 360/768/1280 px:
  zero console errors, no horizontal scroll, no banned wording; it fixed docs deep links (`#/docs/install`), a cost-arithmetic
  error, scroll behaviour, a shared footer, mobile wrapping, meta tags.
- **Not verified:** the site on the real domain; Privacy/Terms were not reviewed by a lawyer (they say so).
- Owner decisions still open: license, repo visibility, About-page story (marker in `About.jsx`), contact address.

## 2026-11-26: merge of `main` (`c065c7b`)

`main` and this branch had diverged from `acfa4c3`. Branch-only: bridge, native host, weekly review. Main-only: idle detection,
ClassWatch, CI, README, the two-product site. Merged with conflicts resolved in `gui.py` (kept the bridge controller and main's
`FullFocusApp`/idle wiring; the class was renamed from `OnitryApp`), `server/README.md`, and site routing. Verified: 236 tests,
`ruff` clean.

## 2026-11-26: Onitry is free, bring your own key (`9c3acea`)

- **Why:** owner decision: no license fee, no subscription, no accounts. The paid backend was never deployed.
- **What:** default edition `free`; `byok`/`managed` kept but unreachable without `ONITRY_ENABLE_LEGACY_EDITIONS=1`. Files:
  `core/edition.py` (new), `config.py`, `ai/client.py`, `gui.py`, docstring marks in `core/license.py`, `core/auth.py`,
  `server/README.md`, `tests/test_edition.py`, `tests/test_client_managed.py`.
- **Verified:** 125 tests pass (venv) after the change; the free flow never calls `license.verify` or `httpx` to an Onitry host
  (mocked to fail if called).
- **Not verified:** the GUI itself (no tkinter here): only `py_compile`.
- **Choice left open:** free users are locked to Haiku (preserves old byok behaviour); a model picker exists for `dev`.

## 2026-11-26: launch plan and repo hygiene (`9b1d030`, `837ffe8`)

`docs/LAUNCH.md` (route to launch, status, owner decisions). `website/node_modules` (1,399 files, macOS binaries) untracked.

## 2026-10-23: rename to Timecheck (`3881d11`)

The browser extension "Onitry Plan" became **Timecheck** (docs, docstrings, native host). Extension ID, host name
`com.onitry.host` and the bridge API are unchanged.

## 2026-10-22: bridge pause/resume (`3d32a12`)

`POST /v1/pause {minutes}` (0-240) and `/v1/resume`, used by the planner's Pause button and break blocks.

## 2026-10-12: weekly review and native launcher (`f2e062a`)

`/v1/review` and `ai/review.py` (`config.REVIEW_MODEL`), `native_host/` (`com.onitry.host`, `install.py`), `BRIDGE.md`.

## 2026-10-11: local browser bridge (`5fe76bd`)

`core/bridge.py`: stdlib HTTP server on 127.0.0.1:47323 with a pairing code; endpoints ping, status, task, stop; GUI starts it and
shows the code in Configure.

## Earlier (2026-07 to 2026-08, on `main`)

Core monitoring, adaptive intervals, typing challenge, session memory, pause button, idle detection (main), ClassWatch (main),
`byok`/`managed` paid designs and the `server/` backend (never deployed), keylogger code removed (2026-07-21).

## Open items

- Decide license + repo visibility; open the PR into `main`; tag a release; deploy the site (see `docs/LAUNCH.md`).
- Small product fixes from the audit (see ARCHITECTURE "Known issues"): Haiku for `cli.py`/chat, Keychain in `cli.py`,
  review model pricing, pairing-path text.
- Test the Mac app on a real Mac; notarize when the owner has a Developer account.
