import base64
import io
import unittest
from unittest.mock import MagicMock, patch

from mss.screenshot import ScreenShot
from PIL import Image

from capture import screen

# one BGRA pixel, as mss hands them over: blue 0x10, green 0x80, red 0xF0, alpha 0xFF
_PIXEL = bytes([0x10, 0x80, 0xF0, 0xFF])


def _fake_mss(width, height, pixel=_PIXEL):
    """mss.mss() as a context manager whose grab() returns a real mss ScreenShot of one colour."""
    mock_sct = MagicMock()
    mock_sct.monitors = [None, {"left": 0, "top": 0, "width": width, "height": height}]
    mock_sct.grab.return_value = ScreenShot.from_size(bytearray(pixel * (width * height)), width, height)
    mock_cm = MagicMock()
    mock_cm.__enter__.return_value = mock_sct
    mock_cm.__exit__.return_value = False
    return mock_cm


def _decode(result: str) -> Image.Image:
    return Image.open(io.BytesIO(base64.b64decode(result)))


class TestGrabScreenshot(unittest.TestCase):
    @patch("capture.screen.mss.mss")
    def test_returns_valid_base64_jpeg(self, mock_mss):
        mock_mss.return_value = _fake_mss(200, 100)
        result = screen.grab_screenshot()
        # A real JPEG file starts with the 0xFFD8 magic bytes.
        decoded = base64.b64decode(result)
        self.assertEqual(decoded[:2], b"\xff\xd8")
        self.assertEqual(_decode(result).format, "JPEG")

    @patch("capture.screen.mss.mss")
    def test_captures_the_primary_monitor_not_the_virtual_bounding_box(self, mock_mss):
        # sct.monitors[0] is the union of every display; [1] is the actual primary
        # monitor — grabbing [0] on a multi-monitor setup would capture everything.
        mock_cm = _fake_mss(200, 100)
        mock_mss.return_value = mock_cm
        screen.grab_screenshot()
        called_monitor = mock_cm.__enter__.return_value.grab.call_args.args[0]
        self.assertEqual(called_monitor, {"left": 0, "top": 0, "width": 200, "height": 100})

    @patch("capture.screen.mss.mss")
    def test_colours_survive_the_bgra_to_rgb_conversion(self, mock_mss):
        # a swapped channel order would turn this orange into blue
        mock_mss.return_value = _fake_mss(64, 32)
        img = _decode(screen.grab_screenshot()).convert("RGB")
        r, g, b = img.getpixel((32, 16))
        self.assertAlmostEqual(r, 0xF0, delta=12)
        self.assertAlmostEqual(g, 0x80, delta=12)
        self.assertAlmostEqual(b, 0x10, delta=12)

    @patch("capture.screen.mss.mss")
    def test_downscales_when_wider_than_max_width(self, mock_mss):
        mock_mss.return_value = _fake_mss(2560, 1440)
        img = _decode(screen.grab_screenshot(max_width=800, quality=75))
        self.assertEqual(img.size, (800, round(1440 * 800 / 2560)))

    @patch("capture.screen.mss.mss")
    def test_retina_screen_halves_to_the_default_width(self, mock_mss):
        # a 1440x900 Retina display is 2880x1800 physical pixels; the default sends 1280 wide
        mock_mss.return_value = _fake_mss(2880, 1800)
        img = _decode(screen.grab_screenshot())
        self.assertEqual(img.size, (1280, 800))

    @patch("capture.screen.mss.mss")
    def test_no_downscale_when_narrower_than_max_width(self, mock_mss):
        mock_mss.return_value = _fake_mss(200, 100)
        img = _decode(screen.grab_screenshot(max_width=1280, quality=75))
        self.assertEqual(img.size, (200, 100))

    @patch("capture.screen.mss.mss")
    def test_lower_quality_gives_a_smaller_file(self, mock_mss):
        # a noisy picture, so the quality setting actually changes the size
        width, height = 320, 200
        noisy = bytearray()
        for i in range(width * height):
            v = (i * 2654435761) & 0xFF
            noisy += bytes([v, (v * 7) & 0xFF, (v * 13) & 0xFF, 0xFF])
        sct = MagicMock()
        sct.monitors = [None, {"left": 0, "top": 0, "width": width, "height": height}]
        sct.grab.return_value = ScreenShot.from_size(noisy, width, height)
        cm = MagicMock()
        cm.__enter__.return_value = sct
        cm.__exit__.return_value = False
        mock_mss.return_value = cm
        high = len(base64.b64decode(screen.grab_screenshot(quality=90)))
        low = len(base64.b64decode(screen.grab_screenshot(quality=20)))
        self.assertLess(low, high)

    @patch("capture.screen.Image.Image.save", side_effect=OSError("encoder error"))
    @patch("capture.screen.mss.mss")
    def test_raises_if_jpeg_encoding_fails(self, mock_mss, _mock_save):
        mock_mss.return_value = _fake_mss(200, 100)
        with self.assertRaises(ValueError):
            screen.grab_screenshot()

    def test_needs_neither_opencv_nor_numpy(self):
        # the packaged app no longer bundles them (their wheels need a newer macOS than the app's minimum)
        with open(screen.__file__, encoding="utf-8") as f:
            source = f.read()
        self.assertNotIn("import cv2", source)
        self.assertNotIn("import numpy", source)


if __name__ == "__main__":
    unittest.main()
