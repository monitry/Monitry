# Chrome Web Store: packages and listings

What to upload and what to type into the Chrome Web Store developer dashboard for **Timecheck** (without Onitry) and
**Inkwell**. Everything here is true of the code on this branch (checked 2026-12-23). Dashboard field names are from
memory of the dashboard and may be worded a little differently; the facts to enter are what matter.

## Build the packages

```bash
node scripts/build-store.js                      # build/store/timecheck-<v>.zip and inkwell-<v>.zip
node scripts/store-shots.js                      # build/store/shots/: 1280×800 screenshots and 440×280 promo tiles (Linux: needs xvfb-run + ImageMagick)
node scripts/build-store.js --timecheck-id <id>  # after Timecheck has its store ID: Inkwell that trusts it
```

`build/` is git-ignored. What the build changes, and why, is in `docs/ARCHITECTURE.md` ("Store builds").

### Order matters (extension IDs)

Inkwell talks to Timecheck by Timecheck's extension ID (hardcoded in `app.js`, `background.js` and Inkwell's
`externally_connectable`). The store gives an item its own ID when you create it, and the development ID
(`dadagbofodnllhcohbhmjkdolklihcgn`, from the manifest `key`) can't be used because there is no private key (`.pem`) for
it in the repo and the store build drops `key`. So:

1. Create the **Timecheck** item, upload `timecheck-<v>.zip`. The dashboard shows its ID straight away (before review).
2. `node scripts/build-store.js --timecheck-id <that ID>`, then create the **Inkwell** item and upload `inkwell-<v>.zip`.
3. Timecheck learns Inkwell's ID by itself (Inkwell says hello; you press Connect in Timecheck), so nothing else changes.

If Inkwell goes up with the development ID by mistake, everything except the Timecheck link works; fix it with a new
upload built with `--timecheck-id`.

### Each later release

Bump `version` in the manifest (the store refuses a version it already has), rebuild (keep passing `--timecheck-id` for
Inkwell), upload the zip to the existing item, submit.

## Account and costs

- A Chrome Web Store developer account: a Google account with 2-step verification, a **one-time US$5 registration fee**,
  a contact email that gets verified, and the developer name shown on the listing. Since 2024 the dashboard also asks if
  you are a **trader** (EU Digital Services Act): someone publishing free extensions as a hobby/student project normally
  answers non-trader; if you say trader, your address and phone become public on the listing.
- Review: usually one to a few days; it can take longer, especially for a new account and for items with host
  permissions on specific sites (Timecheck). **Nothing is guaranteed before Christmas**: submit as early as possible. You
  can choose "publish automatically after review" or publish by hand.
- Visibility: Public, Unlisted (only people with the link), or Private (test users). Unlisted is a good first step if you
  want to try the store build on your own machine before telling anyone.

## Listing text: what the store rejected

- **2026-12-31: Timecheck 0.9.0 rejected.** Violation type "Spam and Placement in the Store", reference **Yellow Argon**:
  "Having excessive keywords in the item's description", quoting "YouTube, Reddit, Instagram, TikTok, X, Netflix,
  Twitch, Facebook" (the default gated sites, in the description's gate bullet). "How to rectify: Remove the excessive
  keywords in the description and resubmit the item." Fixed 2027-01-01 in `docs/extensions/store-description-timecheck.txt`.
  The rejection names only the description, so the same 0.9.0 package is resubmitted. Not verified that the dashboard
  takes it without a new upload; if it doesn't, bump Timecheck to 0.9.1 and rebuild.
- Google's keyword-spam guidance ([policy update, 2021](https://developer.chrome.com/blog/policy-update-kwspam-and-circumvention),
  [spam policy FAQ](https://developer.chrome.com/docs/webstore/program-policies/spam-faq); read through search results,
  because this sandbox can't reach developer.chrome.com): no lists of sites, brands or keywords that add nothing, and no
  keyword more than 5 times (more can bring extra scrutiny).
- So the listing says "a short list of popular video and social sites" and never lists them. The host-permission
  justification (Privacy practices tab) still names the domains: reviewers need them there, and it isn't shown on the
  listing. The extension's own help (`timecheck/docs.html`) and the website may name them; they aren't store metadata.
- `tests/store-text.test.js` fails if the Timecheck description names a default gated site (read from the manifest's
  `host_permissions`), uses a keyword more than 5 times, or if either description is over 16,000 characters.
- Inkwell's description (submitted 2026-12-29) names Desmos once and the TI-84 twice and lists only its own features.
  Not changed: it was already submitted, and changing it would mean another review.

## Timecheck

**Name**: Timecheck
**Summary (manifest description, 132 max)**: Plan your school day, run focus blocks and gate distracting sites. A/B/C/D
block days, nudges and a weekly review.
**Category**: Productivity → Workflow & Planning (or "Productivity")
**Language**: English

**Description** (the dashboard's Description field): paste all of `docs/extensions/store-description-timecheck.txt`
(1,427 characters). Rewritten 2027-01-01 after the store rejected the first text, see "Listing text: what the store
rejected" above: the gate bullet no longer names the default sites, and no keyword is used more than 5 times ("block"
was used 6 times).

**Single purpose** (Privacy practices tab):

> Timecheck helps the user plan their day and stay focused: a task queue with times, focus blocks with a timer, and a
> gate that keeps chosen distracting sites closed while a focus block runs.

**Permission justifications**:

| Permission | Why |
| --- | --- |
| `storage`, `unlimitedStorage` | Tasks, focus sessions, the log and settings are kept in `chrome.storage.local` on the user's computer. The log grows over a school year. |
| `sidePanel` | The planner opens in Chrome's side panel. |
| `alarms` | Focus blocks end, breaks end and nudges fire on time even when no Timecheck page is open. |
| `notifications` | Tells the user when a focus block ends and asks if the task is done; reminders to plan the day. |
| `declarativeNetRequest` | While a focus block runs, requests to the user's distracting sites are redirected to Timecheck's own gate page. No request is read or changed otherwise, and nothing is sent anywhere. |
| `idle` | Nudges ("no focus block is running") are only shown while the user is at the computer. |
| `offscreen` | Plays the end-of-block sound (a service worker can't play audio). |
| Host permissions (youtube.com, reddit.com, instagram.com, tiktok.com, x.com, twitter.com, netflix.com, twitch.tv, facebook.com, youtube-nocookie.com, youtubekids.com) | The gate's redirect rule only works on sites the extension may access. These are the default distracting sites; the extension never reads or changes their pages. |
| Optional host permissions (`*://*/*`) | Asked for one site at a time, only when the user adds a site of their own to the gate list. |
| Optional `tabs` | Asked for only if the user chooses to show the planner on every new tab. |

**Remote code**: No, I am not using remote code. (All scripts are in the package; no `eval` of downloaded code.)

**Data usage**: tick nothing; the extension does not collect or transmit user data. Certify the three statements (not
sold, not used for unrelated purposes, not used for creditworthiness). Privacy policy URL: see below.

**Screenshots** (1280×800 RGB PNG, no alpha; the store takes at most 5, upload in this order):
all five show Timecheck in Chrome's side panel next to a class page (since 2026-12-29): `build/store/shots/timecheck-1.png`
(queue with a focus block running, next to calculus homework), `timecheck-2.png` (Week tab: the 7 days and what's coming
up, next to a chemistry class page), `timecheck-3.png` (the gate page in the tab after a YouTube visit during the block),
`timecheck-4.png` (Log tab with Sunday's weekly review), `timecheck-5.png` (Free time tab with four ideas).
**Small promo tile** (440×280): `build/store/shots/promo-timecheck.png`. **Store icon**: `timecheck/icons/icon-128.png`.

## Inkwell

**Name**: Inkwell — Notes & Drawing
**Summary** (manifest description, 132 max): Notes, sketches and page annotations in a quick side panel. Also has a built-in Desmos-style calculator with tons of features.
**Category**: Productivity → Tools (or "Productivity"); "Education" also fits
**Language**: English

**Description** (the dashboard's Description field, 16,000 max): paste all of
`docs/extensions/store-description-inkwell.txt` (11,902 characters, written 2026-12-27; every feature in it was checked
against `inkwell/README.md`, `inkwell/guide.html` and the code). The short version below was the first draft:


```
Inkwell is a notebook in Chrome's side panel, next to whatever you're reading.

NOTES
• Rich text with headings, lists, checklists, quotes, code and links; Markdown shortcuts as you type.
• Clip a selection, a link or a whole page from the right-click menu.
• Export a note to Markdown.

DRAWING
• Drawing notes on an infinite canvas: pen, highlighter, shapes, arrows, text and images. A stylus's eraser end erases.
• Stickies: small sketches you can drop into any note.
• Draw right on top of any web page; your drawings for a page are kept with your notes.

GRAPHING CALCULATOR
• Type math the way it looks: fractions, powers, roots and integrals, with a live graph beside it.
• Graph functions, equations like x² + y² = 9, inequalities, polar and parametric curves, slope fields and solution curves.
• Sliders, tables, lists and regression; derivatives, integrals, limits, sums, Taylor polynomials.
• Solves equations and systems, with exact answers like √2/2 or π/6; complex numbers, matrices and eigenvalues.
• Statistics with TI-84 names: normalcdf, invNorm, binompdf, t-tests, confidence intervals, χ² tests, ANOVA.
• A periodic table with element and isotope data you can use in calculations, like molar(H2SO4).

PRIVATE BY DESIGN
• No account, no server, no analytics. Notes stay in your browser (chrome.storage). Back up to a file whenever you like.

Works with Timecheck (planner and focus timer, also free).
```

**Single purpose**:

> Inkwell is a note-taking tool in the side panel: text notes, drawings and calculator notes, with clipping from and
> drawing on the page the user is reading.

**Permission justifications** (paste-ready, one per dashboard field; checked against the code on 2026-12-27):

- **storage**: Inkwell saves everything the user makes (text notes, drawings, stickies, calculator notes, drawings on web pages and settings) with chrome.storage.local, on the user's own computer. Inkwell has no server and no account, so this is where the notes live. Nothing stored is sent anywhere.
- **unlimitedStorage**: Notes can hold pasted or dropped images, and drawings can include images and page screenshots. That quickly goes past the normal 10 MB limit of chrome.storage.local, and at the limit new notes can't be saved. unlimitedStorage lets a student keep a whole school year of notes without losing work. The data stays on the user's computer.
- **sidePanel**: Inkwell's main interface is Chrome's side panel, so notes and the graphing calculator sit next to the page the user is reading instead of in another tab. Clicking the toolbar icon or pressing Alt+Shift+N opens Inkwell there.
- **contextMenus**: Adds right-click items: "Save selection to Inkwell" (saves the selected text as a quote with a link to its page), "Save link to Inkwell", "Save this page to Inkwell" and "Draw on this page". They do nothing until the user picks one.
- **activeTab**: When the user picks one of Inkwell's right-click items or presses the drawing shortcut (Alt+Shift+D), Inkwell uses that one tab: it reads the page's title and address to label a saved clip, puts the drawing layer on the page, and, if the user presses the camera button while drawing, captures the visible tab to save the page with their drawing as a note. Access is limited to the tab the user acted on, at that moment. Inkwell does not read pages in the background.
- **scripting**: Used for one thing: when the user asks to draw on a page (right-click "Draw on this page", Alt+Shift+D, or the button in the side panel), Inkwell injects its drawing layer (content/annotate.js and the files it uses, all bundled in the extension) into that tab with chrome.scripting.executeScript. No remote code. The layer shows the drawing toolbar and the user's drawings, and saves them for that page's address in local storage.
- **tabs** (optional): Off until the user turns on "Notes for the site you're on" in the side panel, and Chrome asks them first. With it, Inkwell can see the address of the active tab, so the panel can list the notes and drawings the user saved from that site, mark the ones from that exact page, and show a count on the toolbar icon. The address is only compared with the user's own saved notes, on their computer, and is never sent anywhere.
- **Host permission** (optional `<all_urls>`, if the dashboard asks): Requested only when the user starts drawing on a page from the side panel's button, where Chrome's activeTab doesn't apply because the user didn't click the page or Inkwell's menu first. Chrome then needs site access to put the drawing layer on that page. It is never requested at install, and Inkwell doesn't read or change pages unless the user starts drawing on them.

(Correction to the earlier table: `scripting` does not read selected text. The clip's text comes from the context menu's
`info.selectionText`, see `saveClip` in `inkwell/background.js`. `scripting` only injects `ANNOTATOR_FILES`.)

**Remote code**: No. MathQuill 0.10.1 and jQuery 3.7.1 are bundled in `lib/vendor/` (licenses in `lib/vendor/LICENSES.md`).

**Data usage**: nothing collected or transmitted; certify the three statements.

**Screenshots** (same rules, this order; since 2026-12-27 every one is the whole Chromium window with Inkwell in the real
side panel next to a made-up page): `build/store/shots/inkwell-1.png` (calculator next to calculus homework: f, f′ = 0
solved, midpoint sum), `inkwell-2.png` (pendulum lab: table, power fit, g), `inkwell-3.png` (statistics practice: t-test,
shaded normal curve), `inkwell-4.png` (biology article: a selection with the right-click menu open on Inkwell's submenu, a
note with a clip in the panel), `inkwell-5.png` (history article drawn on, essay note in the panel). **Promo tile**: `build/store/shots/promo-inkwell.png`.
**Store icon**: `inkwell/icons/icon-128.png`.

## Privacy policy

Both items need a privacy policy URL in the dashboard (the store asks for one when an item handles user content, and
notes are user content even when they never leave the computer).

**Use the website's page for each item (since 2026-12-28, user's request):** `https://<site>/#/inkwell/privacy` for
Inkwell and `https://<site>/#/timecheck/privacy` for Timecheck, where `<site>` is the domain `website-deploy` is served
at (the user named `onitry.com`; not checked from here, the sandbox can't reach it). Source:
`website/src/pages/privacy/InkwellPolicy.jsx` and `TimecheckPolicy.jsx`. They only work once the build with them is on the
host (pushed to `website-deploy` on 2026-12-28; uploading to Porkbun is the user's step if it doesn't pull the branch).

The short text is `PRIVACY-EXTENSIONS.md` at the repo root (it was `PRIVACY.md` in the old extensions repo); keep it
and the website pages saying the same. Its URLs, as fallbacks:

1. `https://github.com/monitry/Monitry/blob/main/PRIVACY-EXTENSIONS.md` (works since 2027-01-01, when `main` was
   fast-forwarded to `claude/bold-davinci-spz652`), or the branch copy
   `https://github.com/monitry/Monitry/blob/claude/bold-davinci-spz652/PRIVACY-EXTENSIONS.md`, which also still works.
2. The old URL, `https://github.com/Craig47313/ChromeExtensionTest/blob/claude/bold-davinci-spz652/PRIVACY.md`, keeps
   working as long as that repo and branch exist (the move to Monitry was not pushed there), and shows the same text.
3. (Done 2026-12-28: the website pages above.)

## Not verified

- That the store accepts both zips as built (it can only be checked by uploading). Both load unpacked in Chromium 1xx
  without errors and pass the e2e suite (see `docs/extensions/PROGRESS.md`, 2026-12-23).
- Exact dashboard wording and current review times.
- Whether the store's automated review flags Timecheck's `externally_connectable: {ids: ["*"]}`. It only lets other
  extensions send messages; everything but an `inkwell:hello` from an unknown ID is ignored (`planner-bg.js`
  `handleInkwell`). If it is a problem, narrow it to Inkwell's store ID in the Timecheck build.
