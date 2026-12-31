"""The screenshot each check sends. Captured, scaled and JPEG-encoded in memory; nothing is written to disk.

Pillow does the colour conversion, scaling and encoding (until 2026-12-31 OpenCV and numpy did; their current wheels need
macOS 14/15, which made the packaged app fail on older Macs, see docs/DECISIONS.md)."""
import base64
import io

import mss
from PIL import Image


def grab_screenshot(max_width: int = 1280, quality: int = 75) -> str:
    """Capture the primary screen and return it as a base64-encoded JPEG string."""
    with mss.MSS() as sct:  # mss >= 10.2 (mss.mss() is deprecated there)
        monitor = sct.monitors[1]  # primary monitor ([0] is all displays together)
        raw = sct.grab(monitor)
        # mss hands over BGRA pixels; "BGRX" reads them as RGB and drops the alpha byte
        img = Image.frombytes("RGB", raw.size, raw.bgra, "raw", "BGRX")

    w, h = img.size
    if w > max_width:
        scale = max_width / w
        # BOX averages the pixels each output pixel covers, like OpenCV's INTER_AREA that this replaced
        img = img.resize((max_width, int(h * scale)), Image.Resampling.BOX)

    buf = io.BytesIO()
    try:
        img.save(buf, format="JPEG", quality=quality)
    except (OSError, ValueError) as exc:
        raise ValueError("Failed to JPEG-encode screenshot") from exc
    return base64.b64encode(buf.getvalue()).decode("utf-8")
