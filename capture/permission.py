"""Is Onitry allowed to see the screen? (macOS Screen Recording permission.)

Without the permission macOS does not fail: it hands back only the desktop picture and the app's own windows, so the AI
describes an empty desktop and every check is wasted money. These helpers ask macOS first, through CoreGraphics:

* ``CGPreflightScreenCaptureAccess()``  True/False, never shows anything (macOS 10.15+)
* ``CGRequestScreenCaptureAccess()``    shows macOS's own prompt the first time, and adds the app to the Screen Recording list

Everything returns ``None`` ("can't tell") off macOS or on a macOS too old to have the call, and callers must then carry on
as if allowed. The permission belongs to the app that runs Python: Onitry.app, or the terminal when run from source.
"""
import ctypes
import subprocess
import sys

SETTINGS_URL = "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture"
_COREGRAPHICS = "/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics"


def _call(name: str) -> bool | None:
    if sys.platform != "darwin":
        return None
    try:
        fn = getattr(ctypes.CDLL(_COREGRAPHICS), name)  # AttributeError before macOS 10.15
        fn.restype = ctypes.c_bool
        fn.argtypes = []
        return bool(fn())
    except (OSError, AttributeError):
        return None


def screen_recording_granted() -> bool | None:
    """True or False if macOS says, None if it can't be asked. Shows nothing to the user."""
    return _call("CGPreflightScreenCaptureAccess")


def request_screen_recording() -> bool | None:
    """Ask macOS to show its permission prompt (only the first time it is asked; later calls just answer)."""
    return _call("CGRequestScreenCaptureAccess")


def open_settings() -> None:
    """Open System Settings on the Screen Recording page."""
    subprocess.Popen(["open", SETTINGS_URL], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
