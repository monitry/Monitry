# Onitry

The Onitry Mac app. This folder (`onitry/`) is one part of the repo; see the [repo README](../README.md) for the rest
(Inkwell, Timecheck, ClassWatch, the website).

Two AI-powered focus-monitoring products, one site (`../website/`), built on shared `core/` logic (this folder):

- **Full Focus** — watches your own screen (`gui.py`/`menubar.py`/`cli.py`).
  Interrupts you with popups when you drift off task.
- **ClassWatch** — points a camera at a room instead (`../classwatch/room_cli.py`). A
  passive observer with no popups — finds every laptop/monitor in view and
  builds a per-screen activity log.

This README mostly covers **Full Focus**, the app with most of the setup steps. ClassWatch's setup/usage is in
[`../classwatch/README.md`](../classwatch/README.md) and `room_cli.py --help`.

## Download the Mac app

Each version is on the repository's **Releases** page: `Onitry-apple-silicon.dmg` (M-series Macs) and `Onitry-intel.dmg`,
with `SHA256SUMS.txt`. Open the `.dmg`, drag Onitry to Applications. The app is not notarized by Apple, so macOS refuses
the first open: Control-click → Open (macOS 14 and earlier), or System Settings → Privacy & Security → Open Anyway
(macOS 15 and later). The release notes (`packaging/RELEASE_NOTES.md`) and the website's Docs page have the rest.

The app is built by `.github/workflows/build-mac.yml` on GitHub's Macs. Every build also checks that nothing in the
bundle needs a newer macOS than it says (`packaging/check_min_macos.py`) and that the Keychain works
(`Onitry --selftest`). A version tag (`v1.0.0`) makes a draft release; publish it on GitHub after testing the files.

## Free, bring your own key

Onitry is free. You bring your own Anthropic API key (saved in the macOS Keychain, or set `ANTHROPIC_API_KEY`).
There is no license, subscription or account, and Onitry never contacts an Onitry server: only Anthropic is called,
using your key. Set a monthly spending limit in the Anthropic console.

`config.EDITION` (env var `ONITRY_EDITION`) picks the mode:

| Edition | Model | Key | Status |
| --- | --- | --- | --- |
| `free` (default) | Haiku 4.5 | your own | the product |
| `dev` | any | your own | everything unlocked, for development and testing |
| `byok`, `managed` | n/a | n/a | legacy paid designs, not offered; ignored unless `ONITRY_ENABLE_LEGACY_EDITIONS=1` (see `server/README.md`) |

```bash
python gui.py
```

## Entry points

Run these in this folder (`cd onitry`):

```bash
conda run -n opencv-env python menubar.py     # menu bar app (spawns gui.py)
conda run -n opencv-env python gui.py         # tkinter GUI standalone
conda run -n opencv-env python cli.py "task"  # terminal only, no GUI
```

ClassWatch's entry point (`../classwatch/room_cli.py`) needs the heavier
`../classwatch/requirements-room.txt` (pulls in `ultralytics`/torch for screen detection).

## Project layout

- `gui.py` / `menubar.py` / `cli.py` — **Full Focus**, the personal desktop
  app (watches your own screen via `mss`), in its three flavors
- `../classwatch/` — **ClassWatch**, the camera-based room monitor (its own folder; it imports this folder's
  `config`, `core` and `ai`).
- `core/` — logic shared across entry points: adaptive check interval,
  session-log I/O, persisted settings; `auth.py`/`license.py` are legacy and unused by the free edition
- `ai/client.py` — talks to Claude directly with your key
- `capture/screen.py` — `mss`-based screenshot capture for Full Focus
- `alerts/notifier.py` — macOS notification/TTS
- `server/` — LEGACY, not used by the free edition: the FastAPI backend of the old paid `managed`/`byok` designs
  (Stripe, Google sign-in, usage caps). Never deployed; see `server/README.md`.
- `native_host/` — lets the Timecheck extension start Onitry; `BRIDGE.md` — the local bridge to Timecheck
- `packaging/` — the Mac app build (`sh packaging/build_mac.sh`)
- `tests/` — stdlib `unittest`, no real network/API calls (everything mocked)

Files the app writes when run from a checkout (settings, logs, the pairing code) go in the repo root's `data/` folder,
shared with ClassWatch (`core/paths.py`, `REPO_ROOT`).

## Development

In this folder:

```bash
pip install -r requirements.txt          # base app (Full Focus)
pip install -r requirements-dev.txt      # + ruff/pytest for local dev
pip install -r ../classwatch/requirements-room.txt   # + ClassWatch (adds ultralytics/torch)

python -m unittest discover -s tests
ruff check ..                            # the lint settings are in the repo root's pyproject.toml
```

Or from the repo root, one command for a venv with everything the tests need on Linux or macOS: `sh scripts/dev_env.sh`.

macOS only (relies on `osascript`/`say` for alerts, and `mss` for
screen capture in the personal-app editions).
