# Instructions for Claude and other agents working in this repo

One repo, one folder per product (since 2026-12-27; before that the extensions were `Craig47313/ChromeExtensionTest`):

| Folder | Product | Agent docs |
| --- | --- | --- |
| `inkwell/`, `timecheck/`, `shared/`, `tests/` (JS), `scripts/*.js`, `scripts/sync-shared.sh` | the Chrome extensions | `docs/extensions/` |
| `onitry/`, `classwatch/`, `website/`, `scripts/dev_env.sh` | the Onitry app, ClassWatch, the website, the launch | `docs/` |

## Documentation rule (permanent)

**Every change that adds, changes or removes behaviour must update the agent documentation in the same session, before
you finish**, in the docs folder for the code you changed (table above; both if you touched both). Write it for the next
agent, not for an end user: what has been done, and the specifics of how things work. (End-user text lives in the
READMEs, `timecheck/docs.html`, `inkwell/guide.html` and the website under `website/`; don't confuse the two.)

What to update, and how (the same files exist in `docs/` and `docs/extensions/`):

1. **`PROGRESS.md`**: add a dated entry at the top (newest first). Say what was done and why, which files, how it was
   verified (exact commands and result, e.g. "71 unit tests pass, e2e `calc` 8/8"), what was **not** verified
   (anything needing a real Mac, a real API key, or a person), known issues, and what is left. Entries are history:
   never delete or rewrite old ones; correct a wrong statement by adding a note under it. Old entries use the paths
   of their time (before 2026-12-27, Inkwell's files were at the extensions repo's root, the Python app at this repo's).
2. **`ARCHITECTURE.md`**: the current truth about how things work. If you change an internal (a storage key, a
   message type, a config value, a data file, an endpoint, an algorithm, a build step, an invariant), change this file
   so it matches the code. Stale architecture notes are worse than none.
3. **`DECISIONS.md`**: when you choose between approaches, record the choice, the reason, and what you rejected.
4. Be **specific**: file paths, function names, storage keys, config keys, endpoints, constants, commands, numbers,
   gotchas and how you found them. Short precise facts beat paragraphs. No marketing.
5. Be **honest**: mark what you did not test or could not verify. Don't write that something works unless you ran it.
6. Read `ARCHITECTURE.md` and the top of `PROGRESS.md` **before** you start, so you build on what exists.
7. Commit the docs with the code they describe.

Also: `PLAN.md` in each docs folder is the current work plan (update it as tasks start and finish); `docs/LAUNCH.md`
is the launch plan and its status; `docs/WEBSITE_BRIEF.md` is the verified-facts brief for website copy;
`docs/extensions/STORE.md` is the Chrome Web Store listing. Update them when the facts they hold change.

Research-only tasks need no docs change unless you learned something a future agent would otherwise have to rediscover.

## Hard constraints

Extensions:

- **Never change the `"key"` in `timecheck/manifest.json`.** It fixes Timecheck's extension ID
  (`dadagbofodnllhcohbhmjkdolklihcgn`); Inkwell's `externally_connectable` and the Onitry native host depend on it.
- **Never rename storage keys.** Timecheck uses `pl:*` keys, Inkwell uses `note:<id>` and `settings`. Renaming loses
  user data. Adding new keys is fine (document them in `docs/extensions/ARCHITECTURE.md`).
- `shared/` is the single source for files used by both extensions. Edit `shared/`, run `sh scripts/sync-shared.sh`,
  commit the copies. `tests/shared.test.js` fails if a copy drifts.
- Each extension folder (`inkwell/`, `timecheck/`) has exactly one `manifest.json` and nothing outside it is loaded.
  Don't put an extension's files at the repo root.
- Don't add network calls or analytics to the extensions. Everything stays on the user's machine.

Onitry:

- **Onitry is free and bring-your-own-key.** Don't reintroduce prices, plans, a license check, accounts or calls to an
  Onitry server in the default flow. The paid designs (`byok`, `managed`, `onitry/server/`, `onitry/core/license.py`,
  `onitry/core/auth.py`) are legacy and unreachable unless `ONITRY_ENABLE_LEGACY_EDITIONS=1`.
- **Never write a screenshot to disk.** Capture, encode and send from memory only. No keylogging.
- **Website claims must be true in the code.** Check `docs/WEBSITE_BRIEF.md` rules before editing `website/src`.

Everything:

- Don't open a pull request unless the user asks. Develop on the branch you were given and push to it.
- Never commit secrets, `data/`, `node_modules/`, or build output (`build/`, `dist/`, `onitry/dist/`).

## How to check your work

```bash
# extensions
node --test tests/*.test.js timecheck/tests/planner.test.js   # unit tests, fast, no browser
node tests/e2e/run.js [name-filter]                           # both extensions in real Chromium (Playwright)

# Onitry, ClassWatch (sh scripts/dev_env.sh makes .venv first; see docs/ARCHITECTURE.md "Testing")
(cd onitry && ../.venv/bin/python -m unittest discover -s tests)
(cd classwatch && ../.venv/bin/python -m unittest discover -s tests)
.venv/bin/ruff check .

# website
cd website && npx vite build --outDir /tmp/site-check --emptyOutDir   # the site builds
node --test website/tests/*.test.js                                   # the website's cost model
```

Run the extension unit tests after every extension change and the matching e2e file for UI changes (details and
pitfalls in `docs/extensions/ARCHITECTURE.md`, "Testing"). The Mac app is built and smoke-tested by
`.github/workflows/build-mac.yml` on real Macs; read the results with the GitHub Actions tools. The GUI cannot be run on
Linux (no tkinter, no macOS APIs).
