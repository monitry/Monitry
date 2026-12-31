"""Fail the build if anything inside Onitry.app needs a newer macOS than the app says it supports.

    python packaging/check_min_macos.py dist/Onitry.app

Every Mach-O file (the executable, Python, Tk, each compiled extension) records the oldest macOS it runs on ("minos").
The app's Info.plist promises LSMinimumSystemVersion. If one library's minos is higher, the app opens on an older Mac
and then fails when that library loads. That happened once: OpenCV's and numpy's current wheels need macOS 15 and 14,
and the bundle said 11.0 (found 2026-12-31 in the CI logs; Full Focus no longer uses either).

Prints the highest minos per file (the ten highest), then exits 1 if any is above LSMinimumSystemVersion. Uses `otool`
(Xcode command line tools, present on GitHub's macOS runners). The parsing is unit-tested on any OS
(tests/test_check_min_macos.py)."""
import os
import plistlib
import re
import subprocess
import sys

# first four bytes of a Mach-O file: thin 32/64-bit in both byte orders, and fat (universal) binaries
MACHO_MAGICS = {
    bytes.fromhex("feedface"), bytes.fromhex("cefaedfe"),
    bytes.fromhex("feedfacf"), bytes.fromhex("cffaedfe"),
    bytes.fromhex("cafebabe"), bytes.fromhex("bebafeca"),
}


def version_tuple(text: str) -> tuple[int, ...]:
    """'11.0' -> (11, 0); '10.13.4' -> (10, 13, 4). Trailing zeros don't matter when comparing ((11,) == (11, 0))."""
    parts = [int(p) for p in text.strip().split(".") if p.strip() != ""]
    while len(parts) > 1 and parts[-1] == 0:
        parts.pop()
    return tuple(parts)


def parse_minos(otool_output: str) -> list[str]:
    """The minimum macOS versions in `otool -l` output: `minos X.Y` under LC_BUILD_VERSION (platform 1 = macOS), and
    `version X.Y` under LC_VERSION_MIN_MACOSX (older binaries). Other platforms' commands are ignored."""
    found = []
    cmd = None
    platform = None
    for raw in otool_output.splitlines():
        line = raw.strip()
        m = re.match(r"cmd (\S+)", line)
        if m:
            cmd = m.group(1)
            platform = None
            continue
        if cmd == "LC_BUILD_VERSION":
            m = re.match(r"platform (\S+)", line)
            if m:
                platform = m.group(1)
                continue
            m = re.match(r"minos (\S+)", line)
            if m and platform in ("1", "MACOS", "macos"):
                found.append(m.group(1))
        elif cmd == "LC_VERSION_MIN_MACOSX":
            m = re.match(r"version (\S+)", line)
            if m:
                found.append(m.group(1))
    return found


def is_macho(path: str) -> bool:
    try:
        with open(path, "rb") as f:
            return f.read(4) in MACHO_MAGICS
    except OSError:
        return False


def declared_minimum(app: str) -> str:
    with open(os.path.join(app, "Contents", "Info.plist"), "rb") as f:
        return str(plistlib.load(f).get("LSMinimumSystemVersion", "0"))


def scan(app: str) -> list[tuple[tuple[int, ...], str, str]]:
    """(version, version text, path) for every Mach-O file in the bundle."""
    out = []
    for folder, _dirs, files in os.walk(app):
        for name in files:
            path = os.path.join(folder, name)
            if os.path.islink(path) or not is_macho(path):
                continue
            result = subprocess.run(["otool", "-l", path], capture_output=True, text=True, check=False)
            versions = parse_minos(result.stdout)
            if versions:
                top = max(versions, key=version_tuple)
                out.append((version_tuple(top), top, os.path.relpath(path, app)))
    return out


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2
    app = argv[1]
    declared = declared_minimum(app)
    found = sorted(scan(app), reverse=True)
    if not found:
        print("no Mach-O files with a minimum macOS version found; is otool installed?")
        return 1
    print(f"LSMinimumSystemVersion: {declared}; Mach-O files checked: {len(found)}")
    print("highest minimum macOS versions in the bundle:")
    for _v, text, path in found[:10]:
        print(f"  {text:>8}  {path}")
    too_new = [(text, path) for v, text, path in found if v > version_tuple(declared)]
    if too_new:
        print(f"FAIL: {len(too_new)} file(s) need a newer macOS than {declared}:")
        for text, path in too_new:
            print(f"  {text}  {path}")
        return 1
    print(f"ok: everything runs on macOS {declared} or later (the newest requirement is {found[0][1]})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
