"""The packaged app's self-tests that the CI Macs run: the keyring check (`--selftest`) and `--selftest-capture`."""
import base64
import contextlib
import io
import os
import tempfile
import unittest
from unittest import mock

import onitry_app


def _backend(module: str, **attrs):
    """An object whose class lives in `module`, like the ones keyring.get_keyring() returns."""
    cls = type("Keyring", (), {"__module__": module})
    obj = cls()
    for k, v in attrs.items():
        setattr(obj, k, v)
    return obj


class TestKeyringProblem(unittest.TestCase):
    def test_macos_backend_is_fine(self):
        self.assertIsNone(onitry_app.keyring_problem(_backend("keyring.backends.macOS")))

    def test_fail_backend_is_a_problem(self):
        # same class name as the macOS backend, so only the module tells them apart
        problem = onitry_app.keyring_problem(_backend("keyring.backends.fail"))
        self.assertIn("no usable keyring backend", problem)
        self.assertIn("keyring.backends.fail", problem)

    def test_empty_chainer_is_a_problem(self):
        self.assertIsNotNone(onitry_app.keyring_problem(_backend("keyring.backends.chainer", backends=[])))

    def test_chainer_with_a_backend_is_fine(self):
        inner = _backend("keyring.backends.macOS")
        self.assertIsNone(onitry_app.keyring_problem(_backend("keyring.backends.chainer", backends=[inner])))

    def test_selftest_reports_a_fail_backend(self):
        # the real selftest, with keyring.get_keyring() swapped for the fallback backend and the data folder in a temp dir
        out = io.StringIO()
        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.dict(os.environ, {"ONITRY_DATA_DIR": tmp}), \
                mock.patch("keyring.get_keyring", return_value=_backend("keyring.backends.fail")), \
                contextlib.redirect_stdout(out):
            code = onitry_app.selftest()
        self.assertEqual(code, 1)
        self.assertIn("keyring backend: keyring.backends.fail.Keyring", out.getvalue())
        self.assertIn("keyring: no usable keyring backend", out.getvalue())


def _jpeg_b64(width=64, height=40, fmt="JPEG"):
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (width, height), (240, 128, 16)).save(buf, format=fmt)
    return base64.b64encode(buf.getvalue()).decode()


class TestSelftestCapture(unittest.TestCase):
    def _run(self, **patch_kwargs):
        out = io.StringIO()
        with mock.patch("capture.screen.grab_screenshot", **patch_kwargs), contextlib.redirect_stdout(out):
            code = onitry_app.selftest_capture()
        return code, out.getvalue()

    def test_a_decodable_jpeg_passes(self):
        code, out = self._run(return_value=_jpeg_b64(64, 40))
        self.assertEqual(code, 0)
        self.assertIn("selftest-capture ok: 64x40 JPEG", out)

    def test_a_capture_error_fails(self):
        code, out = self._run(side_effect=RuntimeError("CoreGraphics.CGWindowListCreateImage() failed."))
        self.assertEqual(code, 1)
        self.assertIn("selftest-capture FAILED: RuntimeError", out)

    def test_something_other_than_a_jpeg_fails(self):
        code, out = self._run(return_value=_jpeg_b64(fmt="PNG"))
        self.assertEqual(code, 1)
        self.assertIn("not a JPEG", out)

    def test_garbage_fails(self):
        code, _ = self._run(return_value=base64.b64encode(b"not an image").decode())
        self.assertEqual(code, 1)

    def test_writes_nothing_to_disk(self):
        # the hard rule: a screenshot is never written to disk. The self-test's own code must not save the picture it
        # checks: run it in an empty folder and check the folder stays empty (grab_screenshot itself is faked here).
        with tempfile.TemporaryDirectory() as tmp:
            cwd = os.getcwd()
            os.chdir(tmp)
            try:
                code, _ = self._run(return_value=_jpeg_b64())
            finally:
                os.chdir(cwd)
            self.assertEqual(code, 0)
            self.assertEqual(os.listdir(tmp), [])


if __name__ == "__main__":
    unittest.main()
