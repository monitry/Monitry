"""packaging/check_min_macos.py: reading the minimum macOS version out of `otool -l` output (the CI Macs run the rest)."""
import os
import plistlib
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "packaging"))

import check_min_macos as cmm  # noqa: E402

# trimmed `otool -l` output of a modern binary: LC_BUILD_VERSION, whose tool line also says "version"
BUILD_VERSION = """\
Load command 9
      cmd LC_BUILD_VERSION
  cmdsize 32
 platform 1
    minos 15.0
      sdk 15.2
   ntools 1
     tool 3
  version 1115.7.3
Load command 10
      cmd LC_SOURCE_VERSION
  cmdsize 16
  version 0.0
"""

# an older binary: LC_VERSION_MIN_MACOSX
VERSION_MIN = """\
Load command 8
      cmd LC_VERSION_MIN_MACOSX
  cmdsize 16
  version 10.9
      sdk 10.14
"""

# an iOS build-version command must not count as macOS
OTHER_PLATFORM = """\
      cmd LC_BUILD_VERSION
  cmdsize 32
 platform 2
    minos 17.0
      sdk 17.0
"""


class TestParse(unittest.TestCase):
    def test_build_version(self):
        self.assertEqual(cmm.parse_minos(BUILD_VERSION), ["15.0"])

    def test_tool_and_source_versions_are_not_minimums(self):
        self.assertNotIn("1115.7.3", cmm.parse_minos(BUILD_VERSION))
        self.assertNotIn("0.0", cmm.parse_minos(BUILD_VERSION))

    def test_version_min_macosx(self):
        self.assertEqual(cmm.parse_minos(VERSION_MIN), ["10.9"])

    def test_platform_name_form(self):
        self.assertEqual(cmm.parse_minos(BUILD_VERSION.replace("platform 1", "platform MACOS")), ["15.0"])

    def test_other_platforms_are_ignored(self):
        self.assertEqual(cmm.parse_minos(OTHER_PLATFORM), [])

    def test_both_kinds_in_one_file(self):
        self.assertEqual(sorted(cmm.parse_minos(VERSION_MIN + BUILD_VERSION)), ["10.9", "15.0"])


class TestVersions(unittest.TestCase):
    def test_compare(self):
        self.assertGreater(cmm.version_tuple("15.0"), cmm.version_tuple("11.0"))
        self.assertGreater(cmm.version_tuple("10.13"), cmm.version_tuple("10.9"))
        self.assertEqual(cmm.version_tuple("11"), cmm.version_tuple("11.0.0"))
        self.assertLess(cmm.version_tuple("10.15.7"), cmm.version_tuple("11.0"))


class TestBundle(unittest.TestCase):
    def test_declared_minimum_and_macho_detection(self):
        with tempfile.TemporaryDirectory() as app:
            os.makedirs(os.path.join(app, "Contents", "MacOS"))
            with open(os.path.join(app, "Contents", "Info.plist"), "wb") as f:
                plistlib.dump({"LSMinimumSystemVersion": "11.0"}, f)
            binary = os.path.join(app, "Contents", "MacOS", "Onitry")
            with open(binary, "wb") as f:
                f.write(bytes.fromhex("cffaedfe") + b"\0" * 28)  # 64-bit little-endian Mach-O header start
            text = os.path.join(app, "Contents", "readme.txt")
            with open(text, "w") as f:
                f.write("not a binary")
            self.assertEqual(cmm.declared_minimum(app), "11.0")
            self.assertTrue(cmm.is_macho(binary))
            self.assertFalse(cmm.is_macho(text))


if __name__ == "__main__":
    unittest.main()
