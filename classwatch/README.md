# ClassWatch (experimental)

Points a camera at a room, finds every laptop and monitor screen in view, follows each one from photo to photo, and
builds a per-screen activity log. It is a passive observer: no popups or speech, unlike Onitry's Full Focus.

ClassWatch uses Onitry's shared code (`config`, `core`, `ai` in [`../onitry/`](../onitry/)). Importing the `room`
package puts `../onitry` on Python's path, so run it from this folder of a full checkout.

```bash
pip install -r requirements-room.txt   # includes ../onitry/requirements.txt, adds ultralytics (and torch)
python room_cli.py --help
python room_cli.py --task "working on the lab assignment" --interval 20
python -m unittest discover -s tests
```

It needs a camera and an Anthropic API key (the same Keychain entry or `ANTHROPIC_API_KEY` as Onitry). Its files go in
the repo root's `data/room/`. `ultralytics` is AGPL-3.0.
