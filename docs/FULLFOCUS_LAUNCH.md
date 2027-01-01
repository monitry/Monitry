# Full Focus launch checklist (for the owner)

Written 2026-12-31 for the person who owns the project. Do the parts in order; each ends with a gate. Agents: keep this
file true (tick what is done, add a dated note when a fact changes; history goes in `docs/PROGRESS.md`).

Total: about **4–5 hours of your time** spread over a few days, plus waiting for builds. **Money:** a few dollars of
Anthropic API credit for testing. Everything else is optional (Apple Developer Program US$99/year; a domain if you don't
have one yet, about US$10–15/year).

Words used below: **"tell the agent"** means say it in a Claude Code session on this repo (branch
`claude/bold-davinci-spz652`); the agent does it and reports back. Nothing below needs a terminal unless it says so.

---

## Where things stand (2026-12-31)

Done and checked by agents:

- The app builds on GitHub's Macs for Apple Silicon and Intel (`.github/workflows/build-mac.yml`). Every build checks:
  the real macOS Keychain backend is bundled (`keyring.backends.macOS.Keyring`); no file in the app needs a newer macOS
  than the 11.0 it promises; the window, the Screen Recording dialog and the spending-limit dialog build; the app stays
  open for 8 seconds. Since today it also takes one real screenshot with the bundled app, in memory (`--selftest-capture`):
  it worked on both CI Macs, macOS 15 (Intel) and macOS 26 (Apple Silicon).
- Fixed today: the app would not have started on macOS 11–14. OpenCV and numpy, plus X11 libraries pulled in by mss,
  needed macOS 14–15. They are gone, and the `.dmg` shrank from 54/81 MB to 26/28 MB (Apple Silicon/Intel).
- A version tag now makes a **draft** release. Nobody sees it until you press Publish.
- 274 Full Focus and 52 ClassWatch unit tests, lint, the website build and its accessibility check all pass.

Not done by anyone yet (Part B is how you do it):

- A person installing the `.dmg`: the macOS warning, Set Key, the Screen Recording grant, the Keychain prompt.
- A real monitoring session with a real key: whether the AI's judgement is right, the popup, the spoken reminder, the
  System Events prompt, notifications, idle, pause, the spending limit stopping a session, the summary.
- macOS 11–14, and installing a new version over an old one.

Not public yet: there is no release (the site's **Download for Mac** button lands on an empty Releases page). `main` was
brought up to date on 2027-01-01 (C1), so the site's "run from source" steps and the extensions zip work again.

---

## Part A: decisions (about 20 minutes)

Write your answers down and tell the agent; most need a small change it can make.

| # | Decision | Options | Suggested | What changes |
| --- | --- | --- | --- | --- |
| A1 | **Licence** | none ("all rights reserved"; people may look but not reuse), MIT (anyone may reuse with credit), another | MIT if you're happy for people to reuse the code; otherwise none, and the site keeps saying "free", never "open source" | agent adds `LICENSE`, one line in the READMEs and on the site |
| A2 | **Who Full Focus is for** | adults/college students, or high-school students too | Market it to college students and adults. For under-18s, say "with a parent's help". | the site's wording; the announcement |
| A3 | **Model** | Haiku 4.5 (the tested default, about $0.09 per calm hour), or Haiku 5.5 (about $0.01 per hour estimated; never tried on this job) | Launch on Haiku 4.5; do test B12; switch in 1.1 if Haiku 5.5 judges as well | `config.HAIKU_MODEL`, the cost text on the site |
| A4 | **Apple Developer Program** (US$99/year) | skip for now / buy | Skip for launch; decide after feedback | if bought: no "Open Anyway" step, and permissions should survive updates. Apple requires the account holder to be of legal age (18 in most places; otherwise a parent enrolls) |
| A5 | **Timecheck link at launch** | launch without (the store Timecheck can't talk to the app; the site already says "source copy only") / wait | Launch without; add it in an update (Part F) | nothing now |
| A6 | **ClassWatch** | keep its "experimental" page, leave it out of the announcement / remove the page | Keep the page, don't announce it | nothing now |
| A7 | **Version number** | `v1.0.0`, or `v0.9.0` to say "beta" | `v1.0.0` | the tag in Part C |
| A8 | **Name** | the repo and org are "Monitry", the product "Onitry". Also: the App Store already has a "Pomodoro Timer - Full Focus" (iPhone) and a "Full Focus" (iPad); a web search on 2026-12-31 found no Mac app with the name (not a trademark search) | Leave it for launch (GitHub redirects after a rename, but every link on the site would change). Say "Full Focus for Mac" or "Onitry Full Focus" when you post, so people don't land on those apps | nothing now |
| A9 | **Git history** | leave / rewrite | Leave it. The repo is already public, so a rewrite can't take anything back. If a real secret is in it, revoke the secret instead | nothing |
| A10 | **About page** | 2–3 sentences about you, or remove the placeholder | Your call | send the text to the agent (marker `OWNER` in `website/src/pages/About.jsx`) |

Why A2 matters (checked 2026-12-31; not legal advice):
- Anthropic's Consumer Terms (18+, or older where local law says so) say they **do not** cover API keys.
- API keys fall under the Commercial Terms instead. Those set no age, but say the service is "not for consumer use".
- So a student under 18 buying API credit is a grey area. The extensions don't have this problem: they need no account.

Sources: [Consumer Terms](https://www.anthropic.com/legal/consumer-terms), [Commercial Terms](https://www.anthropic.com/legal/commercial-terms).

Gate: answers to A1–A3 at least.

---

## Part B: test the app on your Mac (about 2 hours)

What you need:
- A Mac. Write down its chip (Apple menu → About This Mac) and macOS version.
- An Anthropic Console account (console.anthropic.com) with a few dollars of credit and a **monthly spend limit** set in
  the Console's limits settings (the site's Docs, section 3, walks through it; doing it yourself also checks those steps).
- An API key from the Console's API keys page. A key used only for Onitry is easiest to revoke later.
- A pen, or a notes file. For each step, write down what you saw, especially the exact wording of every macOS dialog.

- [ ] **B1. Get the test build.** No release exists yet, so use the build GitHub made today:
  1. Open github.com/monitry/Monitry → **Actions** → **Build Mac app**.
  2. Pick the newest green run on `main` or `claude/bold-davinci-spz652` (commit `f832fc0` or later; for example
     `main`'s run of 2027-01-01, commit `a7ec348`).
  3. Scroll to **Artifacts** and download **Onitry-apple-silicon** or **Onitry-intel** (you must be signed in). It
     unzips to a `.dmg`. Artifacts are kept for 90 days.
- [ ] **B2. Install.**
  1. Open the `.dmg` and drag Onitry onto Applications.
  2. Open Onitry from Applications. Expected: macOS refuses, because the app isn't notarized.
     - macOS 15 and later: go to System Settings → Privacy & Security, scroll down, press **Open Anyway**, then enter
       your password.
     - macOS 14 and earlier: Control-click Onitry → **Open** → **Open**.
  3. Expected: the Full Focus window opens, and **Set API Key** opens by itself because there is no key yet.
  - If macOS says the app "is damaged and can't be opened", that is the download quarantine. Fix it in Terminal with
    `xattr -dr com.apple.quarantine /Applications/Onitry.app`, then tell the agent: the site would need that step.
- [ ] **B3. Key.** Paste the key and press **Save**. Expected: "Saved to macOS Keychain."
  - Save does not check the key with Anthropic. A wrong key shows up as `Error: …` in the log on the first check.
  - Optional check: in the Keychain Access app, search `onitry`. There should be one item, account `anthropic_api_key`.
- [ ] **B4. Settings.** Press **⚙ Configure**. Expected: "Stop when a session has cost (dollars)" is 3, and the grace
  period is 60 seconds. Close it.
- [ ] **B5. Screen Recording.**
  1. Type a real task, e.g. "Write my history essay in Google Docs", and press **Start Monitoring**.
  2. Expected: Onitry's own dialog explaining Screen Recording. Press **Open System Settings** and switch Onitry on.
  3. **Quit Onitry completely** (⌘Q), reopen it and press **Start Monitoring** again. Expected: monitoring starts and the log fills in.
  - macOS 15 and later may also show its own prompt about screen access ("allow for one month"-style). Write down its
    wording.
- [ ] **B6. A real session (25–30 minutes).**
  1. Work on the task for about 5 minutes. Expected: checks every ~10 s at first, then further apart (up to ~2 min) while
     you stay on task, and the log says you're on task.
  2. Then drift for 2–3 minutes: YouTube, Reddit, a game.
  3. Expected: a notification and/or the red popup, with the reminder spoken aloud. The first popup may make macOS ask
     whether Onitry may control **System Events**; allow it, because that is how the popup comes to the front.
  4. Try closing the popup early. Expected: a typing challenge. Let another popup close by itself (90 s).
  5. Press **Not actually off task?** on one popup. Expected: a correction in the log.
  6. After an off-task call, press **🚩 Flag last as wrong**, say what you were really doing, and press **Submit**.
     Expected: `🚩 Flagged as wrong: …` in the log; later checks take the correction into account.
  7. Check the notifications: did a soft reminder banner appear at all? If not, look in System Settings → Notifications
     for **Script Editor**. macOS files AppleScript notifications under it (not yet confirmed for this app), so tell the
     agent what you find.
  8. Judge it: was every on/off-task call right? Write down any wrong one with the time, so it can be found in the log.
- [ ] **B7. Pause and idle.**
  1. Press **Pause 10m**. Expected: no checks, and the button counts down ("Resume (10m left)"). Press it to resume.
  2. Leave the Mac untouched for 6 minutes. Expected: checks are skipped while idle (after 5 min), then resume when you
     move the mouse.
- [ ] **B8. Stop and summary.** Press **Stop Monitoring**. Expected: a summary window (time, % on task, timeline, interruptions,
  estimated cost). Later, compare the estimate with the Console's usage page (it can lag by minutes).
- [ ] **B9. Spending limit.**
  1. In **⚙ Configure**, set the limit to `0.01` and start.
  2. Expected: monitoring stops by itself after a few checks (about $0.0025 each) and a dialog says why.
  3. Set the limit back to 3.
- [ ] **B10. Restart.** Quit and reopen. Expected: your task history and settings are still there, and the key still
  works. One Keychain prompt is possible: choose **Always Allow**.
- [ ] **B11. Update over the old one.** Install a second build over the first (the draft release in C3 counts).
  Expected: it still sees your screen.
  - If checks now only see the desktop, switch Onitry off and on under Screen Recording, then quit and reopen.
  - macOS may ask once for the Keychain item again.
  - Write down what happened: the Docs troubleshooting entry for this is written from expectation, not observation.
- [ ] **B12. Optional, 30 minutes: Haiku 5.5** (input for A3).
  1. In Terminal, run `ONITRY_EDITION=dev /Applications/Onitry.app/Contents/MacOS/Onitry`. Started this way, the
     *Terminal* app needs Screen Recording.
  2. Open **⚙ Configure** → model → "Haiku 5.5" and repeat B6 steps 1–3.
  3. Was it as accurate? What did the summary say it cost?
- [ ] **B13. Report back to the agent:**
  - chip and macOS version, and the exact wording of each macOS dialog;
  - what was confusing, and any wrong judgement (time and what was on screen, described in words, **no screenshots**);
  - whether the notifications showed;
  - the B11 result;
  - the cost estimate against the Console.

Gate: B2–B10 behave as expected, or the agent has fixed what didn't and you re-tested with a new build.

---

## Part C: release (about 30 minutes)

- [x] **C1. Update `main`.** Done 2027-01-01, at your go-ahead: fast-forwarded from 9cc9251 (October) to a7ec348, the
  branch's head then. `main.zip` and `git clone` now get the new layout, so the site's source install and the
  extensions download work.
  - New work still lands on `claude/bold-davinci-spz652` first; `main` only moves when you say so.
- [ ] **C2. Tag.** Tell the agent "tag v1.0.0". If the branch has commits `main` lacks (fixes from Part B), the agent
  first fast-forwards `main` again, then tags `main` and pushes the tag. Or in Terminal on an up-to-date clone:
  `git tag v1.0.0 origin/main && git push origin v1.0.0`.
  - The tag starts **Build Mac app**: usually about 10 minutes (a 2–3 minute build per Mac, plus waiting for a free
    one).
  - Then the `release` job creates a **draft** release "Onitry v1.0.0" with `Onitry-apple-silicon.dmg`,
    `Onitry-intel.dmg` and `SHA256SUMS.txt`. The notes come from `onitry/packaging/RELEASE_NOTES.md`.
  - If a build fails, there is no draft. Tell the agent.
  - One exception you can fix yourself: if the Apple Silicon job ends **cancelled** with "The job was not acquired by
    Runner", GitHub had no free Mac and nothing ran. Open the run and press **Re-run failed jobs**; the draft follows.
- [ ] **C3. Test the draft.**
  1. GitHub → Releases → the draft (only you can see it) → download your `.dmg`.
  2. In Terminal, run `shasum -a 256 ~/Downloads/Onitry-*.dmg` and compare with `SHA256SUMS.txt`.
  3. Install it over your test copy (this is B11), check that Finder → Get Info shows version 1.0.0, and run a
     5-minute session.
- [ ] **C4. Edit the notes and publish.** In the draft editor, adjust the text if Part B taught you something (e.g. the
  macOS versions you tried), then press **Publish release**.
  - From now on `/releases/latest`, and so the site's **Download for Mac** button, finds it.
- [ ] **C5. If the draft is bad:** don't publish. Tell the agent; it fixes the problem, and you tag `v1.0.1` (or delete
  the draft and the tag on GitHub and tag again).
- [ ] **C6 (optional, 15 minutes). Start over as a new user.** Follow the site's Docs answer "How do I uninstall it and
  delete my data?":
  1. Quit Onitry and drag it to the Bin.
  2. Delete `~/Library/Application Support/Onitry`.
  3. In Keychain Access, delete `onitry`.
  4. Optionally, remove Onitry from Screen Recording (minus button).

  Then install from the **published** release through the Download button on the site (or the release page), the way
  a new user will.

Gate: a published release whose `.dmg` you installed yourself.

---

## Part D: website (about 30 minutes)

- [ ] **D1.** Tell the agent your Part A answers that change the site: A1 licence, A2 audience wording, A3 model and
  cost, A10 About text.
- [ ] **D2.** When the Chrome Web Store approves Inkwell and Timecheck, send the agent the two listing URLs
  (`https://chromewebstore.google.com/detail/…`). They go in `website/src/site.js`.
  - Until then the pages say "Coming to the Chrome Web Store".
  - Also send Timecheck's store ID (the 32 letters in its listing URL) right away. The agent bumps Inkwell to 1.89.1 and
    builds it with `--timecheck-id <that ID>`; you upload that zip to the existing Inkwell item, so the two store
    versions can talk to each other (the Inkwell you submitted trusts only the development Timecheck).
- [ ] **D3.** Tell the agent "build the site and push it to website-deploy".
  - If Porkbun's static hosting is connected to that branch, the site updates by itself.
  - If not, download the branch as a ZIP from GitHub and upload its files in Porkbun's dashboard.
  - Only after C4, so the Download button works on the live site.
- [ ] **D4. Check the live site** on your phone and laptop:
  - Home → **Download for Mac** reaches the v1.0.0 release with two `.dmg` files.
  - `#/docs`: install steps and troubleshooting.
  - `#/fullfocus/privacy`, `#/inkwell/privacy` and `#/timecheck/privacy`. The stores link to the last two.
  - Terms.
  - The "open an issue" links reach GitHub Issues, where **New issue** offers the Bug report form.
- [ ] **D5 (optional).** Tell the agent your domain, so it can add the link-preview tags (`og:` and Twitter cards).
  They're missing, so shared links show no picture.

Gate: the live site's download works on a Mac that has never seen Onitry.

---

## Part E: announce

- [ ] **E1. Soft launch (first week).**
  1. Send 5–10 people with Macs the site link (not the GitHub page).
  2. Ask them to report problems on GitHub Issues: the form is ready, and it tells them not to post screenshots or keys.
     Or they can just message you.
  3. Watch for:
     - installs that fail at the macOS warning;
     - confusion about Screen Recording;
     - wrong judgements;
     - surprise bills.
- [ ] **E2. Fix round.** Tell the agent what broke, test the new build, then tag `v1.0.1` and publish (C2–C4 again).
- [ ] **E3. Public (from the second week).**
  - **r/macapps**: read its rules first and say you're the developer.
  - **Show HN**: e.g. "Show HN: Full Focus – a Mac app that watches your screen and nudges you back to your task
    (bring your own Claude key)".
  - **A 30-second screen recording**: type a task, drift to YouTube, the popup appears.
  - Lead with what's true in the code:
    - free;
    - your own Anthropic key, about $0.09 per calm hour;
    - a spending limit you set;
    - screenshots are never saved on your Mac (each check sends one JPEG to Anthropic, which the privacy page explains).
  - Don't promise accuracy numbers. Product Hunt later, ideally once notarized.
- [ ] **E4. First month.** Read Issues daily for the first week. Keep a list for 1.1: Haiku 5.5, the Timecheck store
  link, notarization, multiple monitors.

---

## Part F: after launch (agents do most of it)

- **Full Focus ↔ store Timecheck.** Two changes are needed:
  - The app has to install its native-messaging host with `allowed_origins` = the store Timecheck ID. Today only
    `onitry/native_host/install.py`, run from source, does this.
  - Timecheck needs an update that asks for `nativeMessaging` and the `127.0.0.1` host again, which means a store review
    with justification text.
- **Notarization**, if you join the Apple Developer Program:
  - Add a Developer ID certificate (.p12 and its password) and a notarytool key as repository secrets.
  - The agent then makes the workflow sign, notarize and staple.
  - That removes "Open Anyway", and permissions survive updates.
- **Haiku 5.5** as the default, if B12 says so; then update the cost text everywhere (`docs/WEBSITE_BRIEF.md` lists
  where).

---

## Commands you might need (Terminal)

| What | Command |
| --- | --- |
| Checksum of a download | `shasum -a 256 ~/Downloads/Onitry-*.dmg` |
| Installed version | `defaults read /Applications/Onitry.app/Contents/Info.plist CFBundleShortVersionString` |
| The app's own check | `/Applications/Onitry.app/Contents/MacOS/Onitry --selftest` (prints the Keychain backend and data folder) |
| One test screenshot, kept in memory | `/Applications/Onitry.app/Contents/MacOS/Onitry --selftest-capture` (run from Terminal, so Terminal needs Screen Recording) |
| Reset Onitry's Screen Recording entry | `tccutil reset ScreenCapture app.onitry.focus` |
| Delete the stored key | `security delete-generic-password -s onitry -a anthropic_api_key` |
| Open the data folder | `open ~/Library/Application\ Support/Onitry` |
| "Damaged" warning fallback | `xattr -dr com.apple.quarantine /Applications/Onitry.app` |
