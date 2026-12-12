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
