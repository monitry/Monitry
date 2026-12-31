# PyInstaller recipe for Onitry.app (Full Focus). Build with: pyinstaller packaging/onitry.spec --noconfirm
# Run from the repo root. packaging/build_mac.sh does the whole thing, including the icon and the .dmg.
import os

from PyInstaller.utils.hooks import copy_metadata

ROOT = os.path.abspath(os.path.join(SPECPATH, ".."))
# CI passes the tag (v1.0.0); a bundle version is numbers only, so drop the "v".
VERSION = os.environ.get("ONITRY_VERSION", "1.0.0").strip().lstrip("vV") or "1.0.0"

block_cipher = None

a = Analysis(
    [os.path.join(ROOT, "onitry_app.py")],
    pathex=[ROOT],
    binaries=[],
    # keyring finds its backends through its package metadata (entry points); without it in the bundle it falls back
    # to keyring.backends.fail and Set Key fails. `Onitry --selftest` checks for that.
    datas=copy_metadata("keyring"),
    hiddenimports=[
        # keyring picks its backend at runtime, so PyInstaller cannot see it
        "keyring.backends.macOS",
        "keyring.backends.fail",
        # the app imports these lazily or through other modules
        "core.edition", "core.paths", "core.license", "core.auth", "core.bridge", "core.idle",
        "ai.review", "ai.client", "alerts.notifier", "capture.screen",
    ],
    hookspath=[],
    runtime_hooks=[],
    # not part of Full Focus: the menu bar app (rumps) and ClassWatch's heavy dependencies (OpenCV and numpy too since
    # 2026-12-31: the screenshot is Pillow's job now, and their wheels need macOS 14/15)
    # mss.linux / mss.windows: the other platforms' screen-capture backends. mss.linux looks up libX11 and libxcb with
    # ctypes.util.find_library, so PyInstaller bundled the runner's Homebrew copies (built for macOS 14, never loaded
    # here) and check_min_macos.py failed the build. mss only imports the backend of the platform it runs on.
    excludes=["rumps", "ultralytics", "torch", "torchvision", "matplotlib", "pytest", "IPython", "cv2", "numpy",
              "mss.linux", "mss.windows"],
    noarchive=False,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="Onitry",
    debug=False,
    strip=False,
    upx=False,
    console=False,
)
coll = COLLECT(exe, a.binaries, a.datas, strip=False, upx=False, name="Onitry")

app = BUNDLE(
    coll,
    name="Onitry.app",
    icon=os.path.join(ROOT, "packaging", "Onitry.icns"),
    bundle_identifier="app.onitry.focus",
    info_plist={
        "CFBundleName": "Onitry",
        "CFBundleDisplayName": "Onitry",
        "CFBundleShortVersionString": VERSION,
        "CFBundleVersion": VERSION,
        "NSHighResolutionCapable": True,
        "LSMinimumSystemVersion": "11.0",
        # shown if macOS asks whether Onitry may control System Events (the focus reminder uses it)
        "NSAppleEventsUsageDescription": "Onitry uses this to bring its focus reminder to the front.",
    },
)
