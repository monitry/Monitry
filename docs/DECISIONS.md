# Decisions (why things are the way they are)

Rule: see `CLAUDE.md`. Add an entry when you choose between approaches. Format: decision, reason, rejected alternatives.

## Full Focus captures with Pillow, not OpenCV; the build checks the minimum macOS (2026-12-31)

- **Found:** the Mac CI logs installed `opencv_python-5.1.0.95-…-macosx_15_0` and `numpy-2.4.6-…-macosx_14_0` wheels on both
  architectures, while `Info.plist` promises `LSMinimumSystemVersion` 11.0. A Mac on macOS 11–14 would download the app
  and fail to load cv2/numpy (dyld refuses a library built for a newer macOS). Nobody had noticed: the CI Macs run
  macOS 15 or later, where everything loads.
- **Decision:** `capture/screen.py` uses Pillow (already a dependency) for the colour conversion, the resize and the
  JPEG. cv2 and numpy were used only there; they move to `classwatch/requirements-room.txt` (ClassWatch needs them) and
  are excluded from the bundle. Resize filter `Image.Resampling.BOX`: an area average like OpenCV's `INTER_AREA`, good
  for shrinking text-heavy screens. (Size of the `.dmg` before and after: PROGRESS 2026-12-31.)
- **And a guard:** `packaging/check_min_macos.py` fails the build if any Mach-O in `Onitry.app` needs a newer macOS than
  `LSMinimumSystemVersion`. Its first run caught a second case: libX11/libxcb (macOS 14, from Homebrew on the runner)
  pulled in through mss's Linux backend; fixed by excluding `mss.linux` and `mss.windows`.
- **Rejected:** raising `LSMinimumSystemVersion` to 15 (shuts out every Mac that can't run macOS 15, e.g. MacBook Airs
  from 2019 and earlier); pinning older OpenCV/numpy releases with older wheels (a pin rots, misses fixes, and each
  wheel's minimum would still need checking, for two libraries Full Focus barely used: one colour conversion, one
  resize, one JPEG encode).
- **Not verified:** that the app runs on macOS 11–14. The check proves no binary *declares* a newer minimum; an API
  missing at runtime on an old macOS would still fail. Needs a person with an older Mac.

## Releases are drafts; the self-test checks the keyring backend's module (2026-12-31)

- **Decision:** a `v*` tag makes a **draft** release from one `release` job after both Mac builds pass (both `.dmg`
  files plus `SHA256SUMS.txt`, notes from `onitry/packaging/RELEASE_NOTES.md`). The person downloads the exact files,
  tests them on a Mac, then presses Publish. The website's Download button (`/releases/latest`) only sees published
  releases, so nothing reaches users before that click.
- **Why:** before, each Mac job ran `gh release view || gh release create` itself: two jobs could both see no release
  and race; a release went public before anyone had tried the files; the notes said "right-click it and choose Open",
  which macOS 15 no longer accepts for an unnotarized app.
- **Keyring:** `--selftest` printed `keyring backend: Keyring`, which is the class name of both the macOS backend and
  keyring's `fail` fallback (used when no backend is found, e.g. if the frozen app lacks keyring's entry-point
  metadata). It now prints `module.class` and fails on `keyring.backends.fail` or an empty `chainer`; the spec bundles
  `copy_metadata("keyring")`.
- **Rejected:** publishing straight from CI (no human check of the files); a separate release workflow triggered by a
  published release (more moving parts for one person).

## Privacy: one page per product at #/<product>/privacy (2026-12-28)

- **Decision:** each product (Full Focus, ClassWatch, Inkwell, Timecheck) has its own policy page at
  `#/<product>/privacy`; `#/privacy` became an overview with the website's own section; the same tab row on all of them.
  The user asked for "a privacy policy tab ... separate for all products" with links like `onitry.com/#/inkwell/privacy`.
- **Why a route and not the old scroll target:** `#/inkwell/privacy` used to scroll to a short section on the Inkwell
  page. A store reviewer or a parent opening the store's privacy link should land on a page that is the policy, with
  its own title and date. `parseRoute` intercepts `<product>/privacy` before the scroll rule; nothing else used those
  ids (the sections are `id="your-data"` now).
- **Why split the Onitry text:** ClassWatch films other people and Full Focus doesn't; one page mixing them made each
  harder to read. The facts were kept word for word where they were already checked.
- **Rejected:** separate HTML files per policy (Vite multi-page; more build config, and the hash links the user asked
  for wouldn't work); query strings (`#/privacy?p=inkwell`); a single long page with anchors (no separate link per
  product, which the user asked for).

## One repo for the suite, one folder per product (2026-12-27)

- **Decision:** everything lives in `monitry/Monitry`: `inkwell/`, `timecheck/`, `onitry/`, `classwatch/`, `website/`,
  plus `shared/`, `tests/` (extension JS tests), `scripts/`, `docs/` (Onitry, website, launch) and `docs/extensions/`.
  The user asked for it: "restructure the gh so that all is under one gh with onitry, calsswatch, timecheck, inkwell, etc
  are in there own folders since I am having issues with timecheck just being a folder inside of inkwell as there are
  multiple manifests".
- **Why Monitry and not the extensions repo:** it is named for the suite, already holds the website, the app and
  ClassWatch, and both repos are public. The extensions repo's name ("ChromeExtensionTest") was a test name.
- **How:** in a local clone of the extensions repo, one commit moved Inkwell into `inkwell/`, docs into
  `docs/extensions/`, `Test Real App/` into `archive/periodic-table/`, `PRIVACY.md` to `PRIVACY-EXTENSIONS.md` (commit
  09ca888); in Monitry one commit moved the Python into `onitry/` and `classwatch/` (9eeb28a); then `git merge
  --allow-unrelated-histories` (f9e06ee) with no overlapping paths, so both histories are kept and `git log --follow` works.
  The move commit was **not** pushed to `Craig47313/ChromeExtensionTest`: its branch still has the old layout, so links to
  it (the privacy policy on the branch) keep working until the user archives it.
- **ClassWatch in its own folder although it shares Onitry's code:** it imports `config`, `core`, `ai`. Its `room`
  package puts `../onitry` on `sys.path` (`classwatch/room/__init__.py`). Rejected: making Onitry an installable package
  (`pip install -e onitry`): more setup for every user and CI, for two folders; keeping ClassWatch inside `onitry/`: the
  user listed it as its own folder.
- **The data folder stays at the repo root** (`core/paths.REPO_ROOT`), so a developer's existing `data/` (settings, logs,
  pairing code) is still found and Onitry and ClassWatch keep sharing it. Rejected: `onitry/data/`, which would have
  silently started everyone with empty settings.
- **Extension tests stay at `tests/`** (root), Python tests went into `onitry/tests/` and `classwatch/tests/`, so the
  extension commands (`node --test tests/*.test.js timecheck/tests/planner.test.js`, `node tests/e2e/run.js`) are unchanged.
- **Licence:** the old repo's MIT `LICENSE` was copied into `inkwell/` and `timecheck/` rather than put at the root,
  where GitHub would show the whole repo (Onitry, ClassWatch with AGPL `ultralytics`) as MIT. Choosing a licence for
  the rest is the user's call.
- **Not changed:** Inkwell 1.89.0's guide still links issues to `Craig47313/ChromeExtensionTest/issues`; changing shipped
  text would change the store zip the user is uploading now. Change it in the next Inkwell version.

## The extensions get pages on the Onitry site (2026-12-26)

- **Decision:** Inkwell and Timecheck each get a product page on this site (`#/inkwell`, `#/timecheck`), a Home section and nav
  tabs, written from the extensions' own code and guides. The user asked for it: "please add those as different sections of
  the onitry website not just in the extension".
- **Why here:** one site to deploy and keep honest, and the extensions already link to Onitry. A page in the extensions repo
  (GitHub Pages) would be a second site with its own styles.
- **How the claims stay true:** facts are listed with their source in `docs/WEBSITE_BRIEF.md` (Inkwell and Timecheck section);
  calculator examples come only from Inkwell's guide, whose examples are tested. Store links are empty constants in `site.js`
  until the listings exist, so the pages never link to a store page that isn't there.
- **Rejected:** one combined "Extensions" page (two products, two audiences: the calculator is for any student, Timecheck is
  for school schedules); linking the built-in guides directly (they are extension pages, not reachable from the web);
  embedding screenshots as PNG (WebP is 5–10× smaller).

## Free + bring your own key

- **Decision:** no license, subscription, account or Onitry server. The user's Anthropic key calls Anthropic directly.
- **Why:** owner decision (2026-11-26). The paid backend (`server/`: Stripe, Google OAuth) was never deployed, so removing it
  makes launching simple and shrinks the privacy and legal surface.
- **Rejected:** deleting the paid code (kept, unreachable behind `ONITRY_ENABLE_LEGACY_EDITIONS=1`, so it can be revived or
  removed later); a hosted managed plan.
- **Open:** Haiku-only for free users (kept from old `byok`); letting free users pick a model is a small change and was suggested.

## `free` is `byok` minus the license

Smallest safe change: reuse the existing key row and Haiku limit, drop the license verification and any network call to an Onitry host.

## Data folder depends on how the app runs

Source checkout: `<repo>/data` (unchanged). Packaged app: `~/Library/Application Support/Onitry`, because a `.app` bundle is read-only
in practice and replaced on update. `ONITRY_DATA_DIR` overrides. Implemented in `core/paths.py`; `config.DATA_DIR` is the single value.

## PyInstaller for the Mac app (not py2app)

Works from a plain CI runner with python.org-style Python and Tk; windowed bundle from one entry file (`onitry_app.py`);
`--selftest` lets CI check the bundle imports everything. The packaged app opens the Full Focus window directly; the optional
menu bar app (rumps) is excluded because it spawns `gui.py` with `sys.executable`, which doesn't work inside a bundle.
Rejected: shipping a launcher that creates a venv on first run (slow, fragile); py2app (not tried).

## Ad-hoc signed, not notarized

Apple Silicon refuses unsigned code, so the build is ad-hoc signed (`codesign --sign -`). Notarization needs a US$99/year Developer
account; until then users approve the app once and the site says exactly how. Rejected: hiding the warning; asking users to
disable Gatekeeper.

## Two macOS runners

`macos-latest` (Apple Silicon) and `macos-15-intel` build separate `.dmg`s (a universal2 build needs a universal Python, which the
setup action does not provide). `fail-fast: false` so one architecture failing doesn't block the other.

## Website: hash routing, no router library

Static hosting (Porkbun) needs no rewrites with hash routes; every page still has a shareable URL and working back button.
Docs sections use `#/docs/<section>`. Rejected: `react-router` (extra dependency, needs server rewrites).

## Website copy comes from a verified brief

`docs/WEBSITE_BRIEF.md` lists verified facts with the rules (no prices, no "open source" until a LICENSE exists, no personal email,
no unverified claims). Page agents had disjoint file ownership; one QA agent reviewed in a real browser and was the only editor then.

## ClassWatch is shown as experimental

Unit-tested with mocks only; no evidence of accuracy on real footage; it observes other people (consent and local rules);
`ultralytics` is AGPL-3.0. The site labels it experimental and says so plainly.

## Git

Merged `main` into the work branch (instead of rebasing) to keep history and resolve conflicts once. `website/node_modules` was removed
from tracking (it was already in `.gitignore`). Git history still holds personal commit emails; rewriting history is the owner's call.

## Per-session spending limit defaults to $3

The window keeps an in-memory cost estimate, so the limit is per session (not monthly: spend is not persisted). Default on, $3, 0 turns it off,
because a bring-your-own-key app should fail safe. Junk in settings.json falls back to the default, never to "no limit". Rejected: a monthly cap
(needs persisted spend, which would be a new data file for little gain; the Anthropic console limit is the right monthly control), and default off.

## Unknown model = dearest known price, not free

- **Decision:** `ai.client.price_for(model)` returns the model's `PRICING` entry, else the maximum input and maximum output price in the table.
- **Why:** the spending limit (`core/budget.py`) compares against the estimated session cost. Setting `ONITRY_MODEL` to a model with no table entry used to count as $0, so the limit silently never tripped. Erring high only makes it stop early.
- **Rejected:** raising an error for unknown models (breaks the terminal tools for no good reason); asking Anthropic for prices at runtime (adds a network call and a new failure mode).

## 2026-12-12: 5.x models get effort "low" and a larger max_tokens, not thinking turned off; the free edition stays on Haiku 4.5

- **Chosen:** for models that think by default, a check sends `output_config={"effort": "low"}` and `max_tokens` ≥ 2048, and the reply is read by
  block type. Older models get exactly the request they got before.
- **Why:** the Claude API migration guide says to use effort as the lever, not `disabled`; Opus 5.5 rejects `disabled` at every effort level, Sonnet
  5.5 wants `between_tools` instead, Haiku 5.5 accepts `disabled` only up to effort high. One rule (effort low) works on all of them. Only
  generated tokens are billed, so the larger `max_tokens` costs nothing unless used; it stops the JSON being cut off after the thinking.
- **Rejected:** per-model `thinking` settings (three different spellings, one per model, each with its own 400s); keeping `max_tokens` 512 (a
  thinking block can use it all up).
- **Not changed:** the free edition's model (Haiku 4.5). Haiku 5.5 is ~9x cheaper per check by list price, but nobody has run a real session on
  it: its judgement, refusal rate on screenshots and real token use are unknown. That switch is for a person with a key (PLAN.md).

