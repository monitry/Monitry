import os
import shutil
import tempfile
import unittest

from core import settings


class TestSettings(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.mkdtemp()
        self.path = os.path.join(self.tmpdir, "settings.json")

    def tearDown(self):
        shutil.rmtree(self.tmpdir, ignore_errors=True)

    def test_load_missing_file_returns_defaults(self):
        loaded = settings.load(self.path)
        self.assertEqual(loaded, dict(settings.DEFAULTS))

    def test_save_then_load_roundtrips(self):
        settings.save(self.path, {"jpeg_quality": 40})
        loaded = settings.load(self.path)
        self.assertEqual(loaded["jpeg_quality"], 40)

    def test_save_merges_instead_of_clobbering(self):
        # One "screen" saves quality, a different one later saves model —
        # the second save must not wipe out the first screen's key.
        settings.save(self.path, {"jpeg_quality": 40})
        settings.save(self.path, {"model_label": "Haiku"})
        loaded = settings.load(self.path)
        self.assertEqual(loaded["jpeg_quality"], 40)
        self.assertEqual(loaded["model_label"], "Haiku")

    def test_save_overwrites_only_the_given_key(self):
        settings.save(self.path, {"jpeg_quality": 40, "model_label": "Haiku"})
        settings.save(self.path, {"jpeg_quality": 90})
        loaded = settings.load(self.path)
        self.assertEqual(loaded["jpeg_quality"], 90)
        self.assertEqual(loaded["model_label"], "Haiku")

    def test_relative_path_with_no_directory_component(self):
        # Regression test: os.path.dirname("settings.json") == "", and
        # os.makedirs("", exist_ok=True) raises FileNotFoundError — save() must
        # not blindly call makedirs on an empty directory component.
        orig_cwd = os.getcwd()
        try:
            os.chdir(self.tmpdir)
            settings.save("settings.json", {"jpeg_quality": 40})
            self.assertTrue(os.path.exists("settings.json"))
        finally:
            os.chdir(orig_cwd)

    def _write(self, data: bytes):
        with open(self.path, "wb") as f:
            f.write(data)

    def test_corrupt_files_fall_back_to_defaults(self):
        for junk in (b"", b"{not json", b"[]", b"[1, 2]", b"3", b'"text"', b"null", b"\xff\xfe\x00bad utf8"):
            self._write(junk)
            self.assertEqual(settings.load(self.path), dict(settings.DEFAULTS), junk)

    def test_save_over_a_corrupt_file_recovers(self):
        self._write(b"[1, 2]")
        settings.save(self.path, {"session_cost_cap": 3})
        self.assertEqual(settings.load(self.path)["session_cost_cap"], 3)

    def test_save_leaves_no_temp_file_and_replaces_atomically(self):
        settings.save(self.path, {"jpeg_quality": 40})
        settings.save(self.path, {"jpeg_quality": 41})
        self.assertEqual(sorted(os.listdir(self.tmpdir)), ["settings.json"])

    def test_failed_write_keeps_the_old_file(self):
        settings.save(self.path, {"jpeg_quality": 40})

        class Boom:
            pass  # not JSON serialisable: json.dump fails halfway through writing the temp file

        with self.assertRaises(TypeError):
            settings.save(self.path, {"bad": Boom()})
        self.assertEqual(settings.load(self.path)["jpeg_quality"], 40)
        self.assertEqual(sorted(os.listdir(self.tmpdir)), ["settings.json"], "no temp file left behind")

    def test_wrong_types_are_repaired_not_passed_on(self):
        self._write(b'{"jpeg_quality": "high", "grace_period_seconds": -5, "task_history": "abc", "model_label": "Haiku"}')
        loaded = settings.load(self.path)
        self.assertEqual(loaded["jpeg_quality"], settings.DEFAULTS["jpeg_quality"])
        self.assertNotIn("grace_period_seconds", loaded)  # the app's own default applies
        self.assertEqual(loaded["task_history"], [])
        self.assertEqual(loaded["model_label"], "Haiku", "keys it doesn't know about are left alone")

    def test_good_values_survive(self):
        self._write(b'{"jpeg_quality": 60.0, "grace_period_seconds": 30, "task_history": ["a", 3, "b"]}')
        loaded = settings.load(self.path)
        self.assertEqual((loaded["jpeg_quality"], loaded["grace_period_seconds"]), (60, 30))
        self.assertEqual(loaded["task_history"], ["a", "b"])

    def test_bool_is_not_a_number(self):
        self._write(b'{"jpeg_quality": true}')
        self.assertEqual(settings.load(self.path)["jpeg_quality"], settings.DEFAULTS["jpeg_quality"])


if __name__ == "__main__":
    unittest.main()
