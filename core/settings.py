import json
import os

DEFAULTS = {
    "jpeg_quality": 75,
}


def load(path: str) -> dict:
    """Load persisted settings, filling in defaults for anything missing/unreadable."""
    settings = dict(DEFAULTS)
    if os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        except (OSError, ValueError):  # unreadable, not UTF-8, or not JSON (JSONDecodeError is a ValueError)
            return settings
        if isinstance(data, dict):  # a file holding a list or a number is as good as no file
            settings.update(data)
    return settings


def save(path: str, settings: dict) -> None:
    """Merge ``settings`` into whatever is already on disk and write it back.

    Callers only need to pass the keys they're updating — this avoids one
    caller's save() clobbering keys another part of the app owns.
    """
    merged = load(path)
    merged.update(settings)
    directory = os.path.dirname(path)
    if directory:
        os.makedirs(directory, exist_ok=True)
    # Write a temporary file and swap it in, so a crash or a full disk mid-write can't leave half a
    # settings.json behind (which would lose the spending limit and everything else in it).
    tmp = f"{path}.tmp"
    try:
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(merged, f)
        os.replace(tmp, path)
    except BaseException:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise
