"""The Screen Recording permission check: asks CoreGraphics on a Mac, answers None everywhere else, never raises."""
import ctypes
import unittest
from unittest import mock

from capture import permission


class FakeLib:
    """Stands in for the CoreGraphics library."""

    def __init__(self, answers):
        self._answers = answers

    def __getattr__(self, name):
        if name not in self._answers:
            raise AttributeError(name)  # what ctypes does for a missing symbol (macOS before 10.15)

        def fn():
            return self._answers[name]

        return fn


class PermissionTests(unittest.TestCase):
    def test_off_macos_it_cannot_tell(self):
        with mock.patch.object(permission.sys, "platform", "linux"):
            self.assertIsNone(permission.screen_recording_granted())
            self.assertIsNone(permission.request_screen_recording())

    def test_granted_and_denied(self):
        with mock.patch.object(permission.sys, "platform", "darwin"):
            for answer in (True, False):
                lib = FakeLib({"CGPreflightScreenCaptureAccess": answer})
                with mock.patch.object(ctypes, "CDLL", return_value=lib):
                    self.assertIs(permission.screen_recording_granted(), answer)

    def test_request_asks_the_request_function(self):
        with mock.patch.object(permission.sys, "platform", "darwin"):
            lib = FakeLib({"CGRequestScreenCaptureAccess": False})
            with mock.patch.object(ctypes, "CDLL", return_value=lib):
                self.assertIs(permission.request_screen_recording(), False)

    def test_an_old_macos_without_the_call_cannot_tell(self):
        with mock.patch.object(permission.sys, "platform", "darwin"):
            with mock.patch.object(ctypes, "CDLL", return_value=FakeLib({})):
                self.assertIsNone(permission.screen_recording_granted())

    def test_a_missing_framework_cannot_tell(self):
        with mock.patch.object(permission.sys, "platform", "darwin"):
            with mock.patch.object(ctypes, "CDLL", side_effect=OSError("no such framework")):
                self.assertIsNone(permission.screen_recording_granted())

    def test_the_settings_link_points_at_screen_recording(self):
        self.assertIn("Privacy_ScreenCapture", permission.SETTINGS_URL)
        with mock.patch.object(permission.subprocess, "Popen") as popen:
            permission.open_settings()
        self.assertEqual(popen.call_args[0][0], ["open", permission.SETTINGS_URL])


if __name__ == "__main__":
    unittest.main()
