# Website brief: Onitry launch site

Audience: students and knowledge workers on a Mac who lose focus, and developers comfortable with a terminal (the first
users). Tone: plain, direct, a little dry. Short sentences. No hype words ("revolutionary", "supercharge"), no fake
urgency, no invented numbers or testimonials.

## The offer (decided)

**Onitry is free. You bring your own Anthropic API key.** No license fee, no subscription, no account, no Onitry server.
The only money involved is what you pay Anthropic for your own usage.

Two products share one site:
- **Full Focus**: watches your screen and interrupts you when you drift. This is the launch product.
- **ClassWatch**: points a camera at a room and logs each screen it sees. **Experimental.** Say so.

Two free Chrome extensions from the same author have their own pages (added 2026-12-26, at the user's request: "please
add those as different sections of the onitry website not just in the extension"). They live in this repo since 2026-12-27
(`inkwell/`, `timecheck/`; `EXTENSIONS_REPO_URL` in `site.js` = github.com/monitry/Monitry; before that
github.com/Craig47313/ChromeExtensionTest), need no Onitry and no API key, and keep
everything in the browser:
- **Inkwell** (`#/inkwell`): notes, drawings and a graphing calculator in Chrome's side panel.
- **Timecheck** (`#/timecheck`): a school-day planner with focus blocks and a distraction gate. The copy loaded from source
  also talks to Onitry over a local bridge; the **Chrome Web Store build has no Onitry link** (`timecheck/lib/edition.js`
  in that repo). Say which version a claim is about.

## Rules for every page

1. **Every factual claim must be true in the code.** Read the code (this repo, merged branch) before you write a claim.
   If you can't verify it, leave it out. List what you verified, with file:line, in your final report.
2. **Nothing about prices, licenses, plans, tiers, "Pro", "Managed", "BYOK", daily caps, sign-in, or Stripe** anywhere on
   the site. Those designs are legacy and unreachable. The words "free" and "bring your own key" are the offer.
3. **Do not claim "open source"** (there is no LICENSE file yet). Say "free". You may say the code is on GitHub only
   via the constants in `website/src/site.js`.
4. **No personal email addresses.** Contact is GitHub Issues (`ISSUES_URL` in `site.js`).
5. **Be honest about installation:** there is a downloadable Mac app (built by CI, Apple Silicon and Intel), and it is
   not notarized, so macOS asks the user to approve it once. There is also a run-from-source route for people who prefer a
   terminal. Say both plainly.
6. **Be honest about cost and privacy** using the verified facts below. Never write "Anthropic never stores images".
7. Use `site.js` constants for any URL. Don't hardcode `github.com/...` or an email.
8. Hash routes: pages are `#/`, `#/fullfocus`, `#/classwatch`, `#/inkwell`, `#/timecheck`, `#/docs`, `#/about`,
   `#/privacy`, `#/terms`. Link with `href="#/docs"` (or call the `onNav("docs")` prop pages already receive).
   `#/docs/<s>` scrolls to `id="sec-<s>"`; `#/<page>/<s>` on any other page scrolls to `id="<s>"` (e.g. `#/inkwell/install`),
   except `#/<product>/privacy` (`fullfocus`, `classwatch`, `inkwell`, `timecheck`), which is that product's privacy
   policy (`src/routes.js`, `src/pages/privacy/`). The store listings link `#/inkwell/privacy` and `#/timecheck/privacy`:
   never break those. A privacy claim goes in the product's policy page, checked against its code like any other claim.
9. Keep the existing visual language (dark theme, CSS variables in `src/index.css`, CSS modules). Don't add
   dependencies. Responsive down to 360px. Real headings in order, alt text, visible focus, sufficient contrast.
10. Only edit the files your task owns. `npm run build` in `website/` must pass when you finish.

## Verified facts (from an audit of the code)

**Platform and setup**
- macOS only: `alerts/notifier.py` uses `osascript` and `say`; `requirements.txt` includes `rumps` (menu bar).
- Python 3.11 is what CI uses; 3.10 is the floor (`X | None` annotations). Needs Tk (conda and python.org builds have it).
- Dependencies: `onitry/requirements.txt` (anthropic, httpx, keyring, rumps, mss, Pillow). Since 2026-12-31 no OpenCV or
  numpy in Full Focus (the screenshot is scaled and encoded with Pillow, `capture/screen.py`); ClassWatch still needs both
  (`classwatch/requirements-room.txt`).
- Run: `python gui.py` (window) or `python menubar.py` (menu bar app, optional) or `python cli.py "task"` (terminal).
- API key: stored in the macOS Keychain (service `onitry`) through the app's Set Key row. `cli.py` and `room_cli.py` read that
  same item, else `ANTHROPIC_API_KEY`. `cli.py` and the menu bar chat use Haiku like the window (`ONITRY_MODEL` overrides, terminal only). Minimum macOS (since 2026-12-31): the Mac app declares 11.0 (`LSMinimumSystemVersion`), and the build fails if any
  bundled binary needs newer (`onitry/packaging/check_min_macos.py`). CI runs it on macOS 15 (Intel) and 26 (Apple Silicon);
  nobody has run it on 11–14. Copy may say "made for macOS 11 and later", not "tested on macOS 11". From source: no stated
  minimum; do not write "macOS 13+".

**Permissions**
- Screen Recording for the app that runs Python (the terminal or Python itself). `capture/screen.py` uses `mss`.
- The hard-interrupt popup runs an AppleScript against System Events, which may trigger an Automation prompt (unverified:
  say "macOS may ask").
- Keychain prompts come from `keyring`. ClassWatch needs Camera permission.

**What is sent and stored**
- Each check sends one JPEG of the primary monitor, the task text, the last 10 log lines and the running notes to
  Anthropic with the user's key. With the Timecheck bridge, the planner's task context is added.
- Stored locally, in plain text, in `data/`: `context.txt` (descriptions of activity), `status.json`, `settings.json`
  (including recent task names), `bridge_token`. **No screenshot is ever written to disk.** No keylogging.
- Anthropic's own retention policy applies to what they receive. We don't control it. Link to their policy; don't
  paraphrase it.

**How checking works**
- First check about 5 s after start. Interval starts at 10 s, grows by 10 s per check up to 120 s while you are on task
  (with random jitter 0.4x to 1.6x), and snaps back to 10 s the moment you go off task.
- Idle detection: checks are skipped after 5 minutes of no mouse or keyboard (`core/idle.py`).
- A 10-minute Pause button exists. A grace period after a popup is configurable (0 to 300 s).
- The AI decides whether to interrupt. Hard interrupt: a topmost red popup, speech, and a typing challenge (one of ten
  fixed sentences of 14 to 18 words). It auto-dismisses after 90 s and has a "Not actually off task?" button that feeds a
  correction back. Soft: a silent notification banner.
- End of session summary: duration, percent on task, timeline, interrupt count, cost.

**Model and cost (free edition)**
- Haiku 4.5 (`claude-haiku-4-5-20251001`). The model picker exists only in the `dev` edition.
- Default screenshot width 1280 px, JPEG quality 75. (Verify in `gui.py` which of these the free edition exposes before
  documenting them as user settings.)
- Rough cost, an estimate (the app doesn't log token usage): **about $0.06 to $0.20 per hour on Haiku**, depending on how
  often you drift (a calm hour is about 36 checks, about $0.09; more drifting means more frequent checks). Show the
  arithmetic in the docs. Say it is an estimate and tell people to set a spending limit in the Anthropic console.

**Timecheck bridge** (`BRIDGE.md`): a local HTTP server on 127.0.0.1:47323, requires a pairing code (shown in
Configure), accepts only the extension's origin and checks the Host header. The extension can start and stop
monitoring, pause, and request a weekly review (uses the user's key; model from `config.REVIEW_MODEL`).

**ClassWatch** (`room_cli.py`, `room/`): CLI only. Camera plus `requirements-room.txt` (pulls in `ultralytics` and
torch); model weights download on first run. Detects screens with YOLO, tracks them, has Haiku describe each, writes a
Markdown report on Ctrl+C. Roughly $0.25 to $0.40 per screen-hour (estimate). Unit-tested with mocks only; no evidence of
accuracy on real classroom footage. It observes other people: say plainly that consent and local rules apply. Do not call
it production-ready.

**Inkwell and Timecheck** (`inkwell/`, `timecheck/`, docs in `docs/extensions/`). Sources for the pages:
Inkwell's built-in guide `inkwell/guide.html` (its calculator examples are checked by `tests/guide.test.js`), the
store manifests made by `scripts/build-store.js`, `timecheck/README.md`, `timecheck/docs.html` and `timecheck/lib/planner.js`
(`DEFAULT_SITES`, `DEFAULT_SETTINGS.breakBudget` = 45). Facts the pages rely on:
- Neither makes network requests or has analytics (store builds). Inkwell data is `chrome.storage.local`, not synced,
  deleted on uninstall; ⋯ → Back up all notes. Timecheck has ⚙ → Export backup.
- Store listings are not live yet: `INKWELL_STORE_URL` / `TIMECHECK_STORE_URL` in `site.js` are `""`, so the pages show
  "Coming to the Chrome Web Store" and a load-unpacked route. Paste the listing URLs there once approved.
- `EXTENSIONS_ZIP_URL` points at that repo's `main` branch. Since 2027-01-01 `main` holds the extensions (fast-forwarded to
  `claude/bold-davinci-spz652`; before that the code was only on the branch). `main` lags the branch until the owner
  says to move it, so bring it up to date before deploying a site that describes newer extension versions.
- Inkwell's manifest has no `key`, so an unpacked copy from a different folder gets a new ID and empty storage. The
  install text says to update in the same folder and back up first.
- The source Timecheck's weekly review sends `weekStats()` (totals, task titles, gate-pass reasons, moods) to Onitry,
  which sends it to Claude with the user's key. Don't call it "just numbers".
- Screenshots: `website/public/shots/*.webp`, converted from `node scripts/store-shots.js` output in that repo
  (1280×800, made-up demo data). Retake after a visible UI change.

## Things that were wrong on the old site (don't repeat)

- "Cancel anytime", prices, plan names, "Get Onitry" alert.
- "Can't be dismissed": it auto-dismisses after 90 s and can be flagged as a mistake.
- "~25-word sentence": they are 14 to 18 words.
- Resolution "cost ratios" (40%/16%/6%): only image tokens scale that way, not the total.
- `git clone https://github.com/yourname/onitry.git` (placeholder; use `site.js`).
- "No browser extension" and "runs in your menu bar": the menu bar app is optional and the Timecheck extension exists.
- Roadmap listing idle detection as planned (it's built) or "activity breakdown" in session reports (it's not).
- Personal email on the About page.

## Acceptance (for the QA agent)

Builds; every link resolves; no price or plan words; no "open source"; no personal email; no placeholder URL; reads well
at 360, 768 and 1280 px; keyboard focus visible; headings in order; each claim traceable to the facts above or the code.
