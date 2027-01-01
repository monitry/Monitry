# Launch plan

**Full Focus (the Mac app): the owner's step-by-step checklist is [`FULLFOCUS_LAUNCH.md`](FULLFOCUS_LAUNCH.md)**
(2026-12-31: decisions, Mac test script, release, website, announcement). The sections below are the earlier plans and
their status, kept for history. 2027-01-01: `main` was fast-forwarded to the work branch (checklist C1; no pull request).

## Suite launch, December 2026: the two Chrome extensions first (added 2026-12-23)

The user's direction (2026-12-23): launch before Christmas; Inkwell and Timecheck go to the Chrome Web Store now, Timecheck
**without** Onitry; Onitry (this repo) follows once the user has tested it on a Mac. Everything stays free. Store packages,
listing text, permission reasons and the privacy policy are ready on branch `claude/bold-davinci-spz652`, in this repo since
2026-12-27 (before that in `craig47313/ChromeExtensionTest`): `docs/extensions/STORE.md`, `PRIVACY-EXTENSIONS.md`,
`scripts/build-store.js`, `scripts/store-shots.js`.

### What the user has to do, in order

Money: **US$5 once** for the extensions. Everything else on the list is optional or later.

| # | Step | Cost | Time | Notes |
| --- | --- | --- | --- | --- |
| 1 | Chrome Web Store developer account (chrome.google.com/webstore/devconsole) | $5 once | 15 min | Google account with 2-step verification; verify a contact email; pick a publisher name (e.g. "Onitry"). Answer **non-trader** if this is a free hobby/student project (a trader's address and phone are shown publicly). The developer agreement requires legal age: if under 18, a parent or guardian may need to own the account. Check before paying. |
| 2 | Privacy policy URL | free | 5 min | Since 2026-12-28 each product has its own page on the website: `https://<your domain>/#/inkwell/privacy` and `#/timecheck/privacy` (also `#/fullfocus/privacy`, `#/classwatch/privacy`, overview `#/privacy`). Fallback: `PRIVACY-EXTENSIONS.md` on GitHub (the `claude/bold-davinci-spz652` branch; `main` only after a merge). |
| 3 | Upload **Timecheck** first | — | 30 min | `node scripts/build-store.js`; new item; upload `build/store/timecheck-0.9.0.zip`; paste the listing from `docs/STORE.md`; screenshots from `build/store/shots/`; Privacy tab: single purpose, one reason per permission, no remote code, no data collected; submit. Copy the item ID the dashboard shows. |
| 4 | Upload **Inkwell** | — | 30 min | `node scripts/build-store.js --timecheck-id <Timecheck's ID>`; new item; upload `build/store/inkwell-1.89.0.zip`; listing from `docs/STORE.md`; submit. |
| 5 | Wait for review | — | usually 1–3 days, can be longer | Not guaranteed before 25 December: submitting on the 23rd is the best that can be done. A rejection email names the reason (usually a permission justification): fix the text and resubmit. Choose Unlisted at first if you want to try the store versions yourself before telling anyone. |
| 6 | Install both from the store on your own Chrome, connect them (Timecheck asks), run one focus block, make one calculator note | — | 15 min | The only test on real Chrome with the store IDs. |
| 7 | Domain (optional now) | about $10–15/year for a .com | 15 min | Porkbun is already the plan for hosting. A domain gives a real privacy-policy URL, a support page and an email address. Not needed for the store listing. |
| 8 | Role email (optional) | usually free forwarding with the domain | 10 min | e.g. hello@<domain>, forwarded to your inbox, so the store's contact email isn't your personal one. |
| 9 | Website (later) | Porkbun static hosting or GitHub Pages (free) | 10 min | Since 2026-12-26 the site has `#/inkwell` and `#/timecheck` pages. Before deploying: paste the two store listing URLs into `INKWELL_STORE_URL` / `TIMECHECK_STORE_URL` in `website/src/site.js` (empty shows "Coming to the Chrome Web Store"), and merge `claude/bold-davinci-spz652` to `main` here, because the pages' download link is this repo's `main.zip` (users then load its `inkwell/` and `timecheck/` folders). Then the store listings can point at the pages. |
| 10 | Onitry (later) | Apple Developer $99/year only if you want the app notarized | | Test on a Mac first (section 4 below); then a Timecheck build with Onitry on. |

**Payments:** none needed. Nothing is sold, and the hard constraint is no prices, plans or accounts. If you ever want
support money, a GitHub Sponsors or Ko-fi link on the website is enough; no payment processor, no code change.

**Decisions still open** (from section 0 below, plus): the publisher name on the store; whether the GitHub repos become
the public "source" link (they are public now); a licence (none yet, so "free", not "open source").

### Marketing plan

Audience: high-school and early-college students who use Chrome (Chromebooks at school included). The pitch, true in the
code: **free, no account, nothing leaves your computer.** Inkwell: notes, drawing and a graphing calculator in the side
panel. Timecheck: plan the day around your class blocks, focus timer, distraction gate.

Timing:
- **Now to New Year:** store review; soft launch to friends; collect first ratings and bug reports.
- **First week of January (new semester):** the public push. Students set up new routines then; Timecheck's class-block
  setup and the gate fit that moment.
- **Before AP exams (April–May):** a calculator and statistics push (normalcdf, t-tests, intervals, slope fields).

Channels, cheapest first (budget $0):
1. **People you know:** classmates, clubs and teams (robotics, MUN), a teacher or two. Ask for an honest store rating
   after a week of use; the first 10 ratings matter most for store ranking.
2. **Short demo videos** (15–30 s, screen recording, no voice needed): "graph a circle and solve it in your side panel",
   "YouTube is blocked until your block ends", "draw on any web page". TikTok, YouTube Shorts, Instagram Reels. One video,
   three platforms.
3. **Reddit**, following each subreddit's self-promotion rules (read them first; many allow it only in weekly threads):
   r/chrome_extensions, r/GetStudying, r/productivity, r/APStudents (calculator angle), r/ApStatistics, r/Chromebook.
   Lead with the problem and a GIF, mention it's a free student project, answer every comment.
4. **Store listing quality:** the first two lines of the description and the first screenshot decide installs. Keep
   keywords people search: "graphing calculator", "notes", "side panel", "focus timer", "website blocker", "planner".
   Don't name competitors in the listing.
5. **Later:** Product Hunt (once both are stable and rated), a "Show HN" for Onitry when it installs without a terminal,
   a short post on a personal site about building it (good for applications too).

What not to do: paid ads (no budget, poor fit), fake reviews or rating swaps (store policy), claims the code can't back up
(see `docs/WEBSITE_BRIEF.md`), analytics in the extensions (against the privacy promise). Measure with the store
dashboard's install and weekly-user counts, ratings, and GitHub issues.

---

# Onitry launch plan: free, bring your own API key

Decision this plan assumes: **Onitry is free. You bring your own Anthropic API key.** No license fee, no subscription,
no accounts, no Onitry servers. That deletes the whole backend (`server/`: Stripe, Google sign-in, usage caps) from the
launch path. Nothing in it was ever deployed.

What exists today (checked in the repo, not guessed):

- The app is a macOS Python app you clone and run from a conda environment. There is no installer.
- The website (`website/`, Vite + React) still sells "Pro, $19/month"; its button shows a "coming soon" alert; the
  Privacy and Terms links go nowhere; the contact card has a personal email and a placeholder GitHub link; the roadmap
  lists features as planned that the code already has.
- Hosting is static: the `website-deploy` branch holds built output "for Porkbun hosting".
- `main` is behind the working branch: the browser bridge to the Timecheck extension is only on
  `claude/bold-davinci-spz652`.
- `website/node_modules` (1,399 files, macOS binaries) and `website/dist` are committed to git.
- There is no LICENSE file.

## The route

Each step has a gate: don't start the next one until it holds.

### 0. Decisions only you can make (before anything ships)

| Decision | Why it blocks | Suggested default |
| --- | --- | --- |
| Free + bring-your-own-key, confirmed | Everything below depends on it | Yes |
| Open source or just free? Which license? | The site, README and releases must say the same thing. A public repo with no license is "all rights reserved". | MIT, public repo |
| One name: **Onitry** or **Monitry**? | The repo says Monitry, the product says Onitry | Onitry everywhere; rename the repo |
| Public contact | The site shows a personal Gmail address | A role address on your domain (hello@…) |
| How people install it | See step 4: the biggest gap | Developer install first, signed app later |
| Does ClassWatch launch with it? | It needs a camera and heavy dependencies (torch) | No: Full Focus only; mention ClassWatch as "coming" |

### 1. Make the product match the promise (agent: product)

Gate: the app starts with only an API key, never calls an Onitry server, no UI text mentions a price, license or
sign-in, and the tests pass. Revivable billing code stays but is unreachable.

### 2. Establish the facts (agent: fact-check)

Gate: a verified list of what the site may claim: cost per hour of monitoring (computed from the code), what leaves
the machine, what is stored on disk, which macOS permissions are needed, which features exist. Every marketing claim
on the new site traces to it.

### 3. Rewrite the website (agents: home, docs, about + legal, QA)

Gate: the site builds, every link works, no claim without a source in step 2, it reads well on a phone, and QA has
looked at it in a real browser at phone and desktop width.

### 4. Make it installable (done, unsigned)

`.github/workflows/build-mac.yml` builds `Onitry.app` and a `.dmg` for Apple Silicon and Intel on real Macs
(PyInstaller; app icon; data in `~/Library/Application Support/Onitry`). Each build runs `Onitry --selftest`, opens the
app for 8 seconds and checks it is still running, then keeps the `.dmg` as a workflow artifact. Pushing a tag such as
`v1.0.0` also creates a GitHub Release with both `.dmg` files attached. First run on 2026-11-26: both builds green.
*(2026-12-31: a tag now creates a **draft** release, published by hand after testing; the build also checks the
minimum macOS, the keyring backend and one in-memory screenshot. See ARCHITECTURE "Mac app".)*

What it is not: **notarized**. macOS asks each new user to approve the app once (Control-click, Open; on macOS 15 and
later, System Settings, Privacy & Security, Open Anyway). The site says so. Removing that step needs an Apple Developer
account (US$99/year), a Developer ID certificate and notarization; add them as repository secrets and extend the
workflow when you decide to pay for it.

Not yet tested by a person: dragging the `.dmg` to Applications, the first-run approval, setting the key in the
Keychain from the bundled app, granting Screen Recording to "Onitry", and a real monitoring session. Do that on a Mac
before announcing.

### 5. Repo hygiene and merge

- Add `LICENSE`; remove personal data and placeholder URLs; `git rm -r --cached website/node_modules`
  (it is already in `.gitignore`); stop committing `website/dist` to `main`.
- Merge `claude/bold-davinci-spz652` into `main` (needs a pull request; not opened yet).
  - Note (2027-01-01): done as a fast-forward push at the owner's go-ahead (9cc9251 → a7ec348); no pull request needed.
    `main` no longer tracks `website/dist` or `node_modules`; `LICENSE` is still open (checklist A1).
- Tag `v1.0.0`; write release notes.

### 6. Deploy

- `npm run build` in `website/`, copy `dist/` to the `website-deploy` branch, upload to Porkbun.
- Verify on the real domain: every page, every link, mobile width, the download button, privacy page.
- Hash routing (`#/docs`) means no server rewrites are needed on static hosting.

### 7. Soft launch, then public

- Soft: ten people you know, on fresh Macs. Watch where install fails; fix; update the docs.
- Public: a "Show HN" post and r/macapps, with the honest cost story ("about X per hour on your own key"). Product Hunt
  only once the app installs without a terminal.
- No analytics scripts on the site (it is a privacy-first product); measure with GitHub stars and release downloads.

### 8. After launch

- Watch cost reports: the first thing people ask about is the bill. The site's cost explanation must stay accurate when
  the default model or interval changes.
- Revisit a hosted option only if users ask for it. The revivable managed code is the starting point.

## Risks to keep in view

- **Claims that can't be backed up** (accuracy of on/off-task detection, "never stored" for screenshots) are the
  easiest way to lose trust. The fact-check step exists for this.
- **API cost surprises**: a runaway session costs real money on the user's key. The site and the app should both say how
  to set a spending limit in the Anthropic console.
- **Screen Recording permission** is a trust moment. The docs must say exactly why it's needed and what is sent.
- **Support load** for a free app with a terminal install: put the troubleshooting list in the docs before launch.

## Status (2026-11-26)

Done on branch `claude/bold-davinci-spz652` (not merged to `main`, no pull request opened):

- [x] Product: free, bring-your-own-key is the default; paid code kept but unreachable (`ONITRY_ENABLE_LEGACY_EDITIONS=1`).
- [x] `main` merged in (idle detection, ClassWatch, CI, two-product site); 236 tests and `ruff` pass.
- [x] Facts audited (`docs/WEBSITE_BRIEF.md`); site rewritten: Home, Full Focus, ClassWatch (experimental), Docs, About, Privacy, Terms.
- [x] Browser QA at 360, 768 and 1280 px: no console errors, no broken links, no banned wording, focus visible.
- [x] `website/node_modules` untracked.

Still open, in order:

1. **Decide** (section 0 above): repo public + license, one name, contact address, ClassWatch in or out, model choice.
   (Releases are only public if the repo is. macOS runners cost 10x minutes on private repos.)
2. **Fix small product issues the audit found:** `cli.py` and the menu-bar "Ask Claude" box use Sonnet (about 3x the cost);
   `cli.py` ignores the Keychain; the weekly review model (`claude-opus-5-5`) has no price in the app's cost table;
   `room_cli.py` needs a key just to print `--help`; the GUI and `BRIDGE.md` disagree on where the pairing code goes.
3. **Try the app on a Mac** (section 4), then tag `v1.0.0` to publish the release. Publish the release BEFORE deploying the
   site: the Download button points at the latest release and shows a 404 until one exists.
   *(Correction 2026-12-31: not a 404. `/releases/latest` answers 302 to the Releases page, which is empty until a
   release is published.)*
4. **Legal review** of Privacy and Terms; add a real name or story to the About page (marker in `About.jsx`).
5. **Merge and deploy:** open the pull request, merge, tag `v1.0.0`, build the site, push `dist/` to `website-deploy`,
   upload to Porkbun, re-run the browser checks on the real domain. Publish the Timecheck extension (or link it) first.
6. **Decide about git history:** it contains two personal commit emails and an early real activity log.

## Status update (2026-12-07)

Changed since the list above (all on `claude/bold-davinci-spz652`, still not merged, no pull request):

- Open item 2 (small product issues) is **done**: Haiku for `cli.py` and the menu-bar box, Keychain used by `cli.py` (`core/apikey.py`),
  `room_cli.py --help` works without a key, one pairing-code instruction everywhere, `claude-opus-5-5` priced in the review. See PROGRESS 2026-12-06.
  *(Correction 2026-12-12: `claude-opus-5-5` was NOT in the price table then; it is since 2026-12-12, see PROGRESS.)*
- Added: Screen Recording permission check and a dialog before the first session (`capture/permission.py`); a per-session **spending limit**
  (default $3, Settings, `core/budget.py`) and the Set Key dialog opening on first run with a link to the Anthropic console; the website's
  cost estimator; accessibility audit of the site (axe-core, 8 routes x 2 widths, clean); fast Linux CI (`linux-tests.yml`: tests, ruff, site
  build, cost tests, axe).
- CI state: `Linux tests` and `Build Mac app` are green on the latest commits (read with the public REST API; `gh` has no valid token here).
- Still needs a person: items 1, 3 (try the app on a Mac, including the new permission and spending-limit dialogs), 4, 5, 6 above.
  `--selftest-gui` only proves the dialogs build; it does not prove a limit trips with a real key.
