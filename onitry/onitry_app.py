"""Entry point of the packaged macOS app (the thing the Onitry icon runs).

    Onitry.app            opens the Full Focus window
    Onitry --selftest     imports everything the app needs and exits 0 (used by CI to check a build)
    Onitry --selftest-gui builds the window and the permission dialog, then exits 0 (CI; needs a screen)

From a checkout you can still run `python gui.py` or `python menubar.py` as before.
"""
import multiprocessing
import sys


def keyring_problem(backend) -> str | None:
    """None if `backend` (what keyring.get_keyring() returned) can store the API key, else why it can't.

    When keyring finds no backend it falls back to keyring.backends.fail.Keyring, whose class name is "Keyring", the same
    as the macOS backend's, so the module is what tells them apart. In a frozen app this happens if the backends' entry
    points (keyring's package metadata) were not bundled; Set Key would then fail for every user."""
    module = type(backend).__module__
    if module.startswith("keyring.backends.fail"):
        return f"no usable keyring backend ({module})"
    if module.startswith("keyring.backends.chainer") and not getattr(backend, "backends", None):
        return f"no usable keyring backend ({module} with nothing in it)"
    return None


def selftest() -> int:
    """Import every module the window needs, without opening one. Exits non-zero with the reason on failure."""
    problems = []
    for name in ("tkinter", "httpx", "anthropic", "keyring", "mss", "PIL.Image", "config", "gui", "core.paths", "core.budget", "capture.screen", "capture.permission"):
        try:
            __import__(name)
        except Exception as exc:  # report every failure, not just the first
            problems.append(f"{name}: {exc}")
    try:
        import keyring

        backend = keyring.get_keyring()
        print(f"keyring backend: {type(backend).__module__}.{type(backend).__name__}")
        problem = keyring_problem(backend)
        if problem:
            problems.append(f"keyring: {problem}")
    except Exception as exc:
        problems.append(f"keyring backend: {exc}")
    try:
        import os

        from core import paths

        folder = paths.data_dir(paths.REPO_ROOT)
        os.makedirs(folder, exist_ok=True)
        probe = os.path.join(folder, ".selftest")
        with open(probe, "w") as f:
            f.write("ok")
        os.remove(probe)
        print(f"data folder: {folder}")
    except Exception as exc:
        problems.append(f"data folder: {exc}")
    if problems:
        print("selftest FAILED")
        for p in problems:
            print("  ", p)
        return 1
    print("selftest ok")
    return 0


def selftest_gui() -> int:
    """Build the real window and the Screen Recording dialog (the code a person would only reach by clicking), then quit.
    Catches runtime errors in dialog code that no import check can see."""
    import tkinter as tk

    import gui
    from capture import permission

    root = tk.Tk()
    app = gui.FullFocusApp(root)
    root.update()
    for dialog in (app._show_permission_dialog(), app._show_budget_dialog(3.0, 3.0)):
        root.update()
        dialog.destroy()
        root.update()
    print("screen recording permission:", {True: "granted", False: "not granted", None: "unknown"}[permission.screen_recording_granted()])
    root.destroy()
    print("selftest-gui ok")
    return 0


def main() -> int:
    multiprocessing.freeze_support()  # needed in a frozen app before anything else
    if "--selftest" in sys.argv:
        return selftest()
    if "--selftest-gui" in sys.argv:
        return selftest_gui()
    import gui

    gui.main()
    return 0


if __name__ == "__main__":
    sys.exit(main())
