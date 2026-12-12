# Work plan (living document)

What is being worked on now, what is queued, and why. Update it when a task starts or finishes. History is in
`PROGRESS.md`, how things work is in `ARCHITECTURE.md`, and the launch checklist (decisions only a person can make) is in
`LAUNCH.md`. This file is the "what next" for agents.

Last updated: 2026-12-12.

## Needs a person (blocking launch, see LAUNCH.md "Still open")

1. Decide: repo public + license, one name, contact address, ClassWatch in or out.
2. Try the app on a real Mac: the permission dialog, the spending limit tripping with a real key, a full session.
   Also one session with `ONITRY_MODEL=claude-haiku-5-5 python cli.py`: if its judgement holds up, Haiku 5.5 (~9x cheaper per
   check) could become the free edition's model (change `config.HAIKU_MODEL`, the website cost model and WEBSITE_BRIEF together).
3. Legal review of Privacy/Terms; the About page story.
4. Then: merge, tag `v1.0.0` (release first), deploy the site.

## Agent work queued (rough priority)

- **GUI monitor loop has no unit test.** The 2026-12-12 cap fix in `gui.py` was checked only by `py_compile`. Pull the per-check
  logic (`run_check` -> status/cost/cap decision) out of `MonitorApp._monitor_loop` into a plain function in `core/` and test it like
  `cli.py` (`tests/test_cli_cap.py`).
- `server/app.py` (legacy, unreachable) still keeps its own price table; delete it or point it at `ai/client.price_for` if the legacy
  editions are ever revived.
- Measure real tokens per check on the 5.5 models (needs a key) and replace the "est." labels in `gui.py` `MODELS`.
- Website: re-check `docs/WEBSITE_BRIEF.md` claims after any app change (the cost estimator uses Haiku 4.5 numbers).

## Done this session (2026-12-12), newest first

- The 5.x models work: replies read by block type (`reply_text`), refusals raise `ModelRefused`, effort low (`model_options`); 5.5 in the dev picker.
- Current Claude models priced (`PRICING`, `LONG_PROMPT_PRICING`); `room/analyzer.py` uses the same table.
- `cli.py` stops at the spending limit; `gui.py` checks the limit after a failed check too.
- `settings.json` repaired on load (wrong types), atomic writes for settings/status, `inf` cap rejected.
- Unknown model costs the dearest known price, not $0.
