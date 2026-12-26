# Decisions (why things are the way they are)

Rule: see `CLAUDE.md`. Add an entry when you choose between approaches. Format: decision, reason, rejected alternatives.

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

