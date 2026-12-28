# Work plan (living document)

What is being worked on now, what is queued, and why. Update it when a task starts or finishes. History is in
`PROGRESS.md`, how things work is in `ARCHITECTURE.md`, and the launch checklist (decisions only a person can make) is in
`LAUNCH.md`. This file is the "what next" for agents.

Last updated: 2026-12-28.

**Done 2026-12-28:** a privacy policy page per product (`#/fullfocus/privacy`, `#/classwatch/privacy`,
`#/inkwell/privacy`, `#/timecheck/privacy`, overview `#/privacy`); the build pushed to `website-deploy`. Not pushed to
`main`: the user first asked for it, then said "not to main, push the website only to the website branch". Left for the user: check the pages on the real domain, then paste the
two extension URLs into the store dashboard.

**Done 2026-12-27:** one repo for the suite (`inkwell/`, `timecheck/`, `onitry/`, `classwatch/`, `website/`; see
`ARCHITECTURE.md` "Repository layout"). Next: watch `build-mac.yml` on the pushed branch (first run in the new layout);
the user merges `claude/bold-davinci-spz652` to `main`.

## Now: the extensions launch first (2026-12-23)

The user wants the suite out before Christmas: Inkwell and Timecheck (without Onitry) go to the Chrome Web Store first;
Onitry follows after a Mac test. The ordered to-do list for the user and the marketing plan are at the top of
`LAUNCH.md` ("Suite launch, December 2026"). Store packages and listing text are in
`docs/extensions/STORE.md` (the extensions joined this repo on 2026-12-27). Nothing in the Onitry app blocks the extensions launch.

Website pages for the extensions (`#/inkwell`, `#/timecheck`) were added 2026-12-26 at the user's request. Left: paste the
store URLs into `website/src/site.js` once approved, merge `claude/bold-davinci-spz652` to `main` here (the ZIP link and the privacy-policy link), then
deploy (LAUNCH.md step 9). Retake `public/shots/*.webp` after any visible UI change.

## Needs a person (blocking the Onitry launch, see LAUNCH.md "Still open")

1. Decide: repo public + license, one name, contact address, ClassWatch in or out.
2. Try the app on a real Mac: the permission dialog, the spending limit tripping with a real key, a full session.
   Also one session with `ONITRY_MODEL=claude-haiku-5-5 python cli.py`: if its judgement holds up, Haiku 5.5 (~9x cheaper per
   check) could become the free edition's model (change `config.HAIKU_MODEL`, the website cost model and WEBSITE_BRIEF together).
3. Legal review of Privacy/Terms; the About page story.
4. Then: merge, tag `v1.0.0` (release first), deploy the site.

## Agent work queued (rough priority)

- `server/app.py` (legacy, unreachable) still keeps its own price table; delete it or point it at `ai/client.price_for` if the legacy
  editions are ever revived.
- Measure real tokens per check on the 5.5 models (needs a key) and replace the "est." labels in `gui.py` `MODELS`.
- Website: re-check `docs/WEBSITE_BRIEF.md` claims after any app change (the cost estimator uses Haiku 4.5 numbers).

## Done this session (2026-12-12), newest first

- `cli.py` uses `core/check.perform_check` like the window (2 more tests in `tests/test_cli_cap.py`).
- The window's per-check decision is `core/check.perform_check` (5 unit tests); `_monitor_loop` only does the UI.
- The 5.x models work: replies read by block type (`reply_text`), refusals raise `ModelRefused`, effort low (`model_options`); 5.5 in the dev picker.
- Current Claude models priced (`PRICING`, `LONG_PROMPT_PRICING`); `room/analyzer.py` uses the same table.
- `cli.py` stops at the spending limit; `gui.py` checks the limit after a failed check too.
- `settings.json` repaired on load (wrong types), atomic writes for settings/status, `inf` cap rejected.
- Unknown model costs the dearest known price, not $0.
