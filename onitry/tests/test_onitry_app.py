"""The packaged app's self-test: the keyring check that `Onitry --selftest` runs on the CI Macs."""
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


if __name__ == "__main__":
    unittest.main()
