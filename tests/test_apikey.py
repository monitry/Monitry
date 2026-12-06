"""The API key lookup shared by the terminal tools, and the default model."""
import os
import subprocess
import sys
import unittest
from unittest import mock

import config
from core import apikey

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class ResolveTests(unittest.TestCase):
    def test_keychain_wins_over_the_environment(self):
        with mock.patch.object(apikey, "stored_key", return_value="sk-from-keychain"), \
                mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "sk-from-env"}):
            self.assertEqual(apikey.resolve(), "sk-from-keychain")

    def test_the_environment_is_used_when_nothing_is_saved(self):
        with mock.patch.object(apikey, "stored_key", return_value=""), \
                mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "  sk-from-env  "}):
            self.assertEqual(apikey.resolve(), "sk-from-env")

    def test_no_key_anywhere(self):
        env = {k: v for k, v in os.environ.items() if k != "ANTHROPIC_API_KEY"}
        with mock.patch.object(apikey, "stored_key", return_value=""), mock.patch.dict(os.environ, env, clear=True):
            self.assertEqual(apikey.resolve(), "")

    def test_an_unreadable_keychain_is_not_an_error(self):
        fake = mock.MagicMock()
        fake.get_password.side_effect = RuntimeError("keychain locked")
        with mock.patch.dict(sys.modules, {"keyring": fake}):
            self.assertEqual(apikey.stored_key(), "")

    def test_reads_the_same_item_the_app_writes(self):
        fake = mock.MagicMock()
        fake.get_password.return_value = "sk-saved"
        with mock.patch.dict(sys.modules, {"keyring": fake}):
            self.assertEqual(apikey.stored_key(), "sk-saved")
        fake.get_password.assert_called_once_with("onitry", "anthropic_api_key")  # gui.py's KEYCHAIN_SERVICE / KEYCHAIN_USER


class TerminalToolsTests(unittest.TestCase):
    def test_cli_uses_a_saved_key_and_sets_config(self):
        import cli

        with mock.patch.object(apikey, "resolve", return_value="sk-test"), mock.patch.object(config, "ANTHROPIC_API_KEY", ""):
            cli.check_api_key()
            self.assertEqual(config.ANTHROPIC_API_KEY, "sk-test")

    def test_cli_stops_with_help_when_there_is_no_key(self):
        import cli

        with mock.patch.object(apikey, "resolve", return_value=""), self.assertRaises(SystemExit) as ctx:
            cli.check_api_key()
        self.assertEqual(ctx.exception.code, 1)

    def test_room_cli_help_works_without_a_key(self):
        env = {k: v for k, v in os.environ.items() if k != "ANTHROPIC_API_KEY"}
        env["PYTHONPATH"] = ROOT
        out = subprocess.run([sys.executable, "room_cli.py", "--help"], cwd=ROOT, env=env, capture_output=True, text=True, timeout=60)
        # `--help` must not demand a key. (If a heavy dependency is missing in this environment the import fails first;
        # that is a different problem and is reported as such.)
        if "ModuleNotFoundError" in out.stderr:
            self.skipTest("room_cli dependencies are not installed here: " + out.stderr.strip().splitlines()[-1])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("--camera", out.stdout)
        self.assertNotIn("no Anthropic API key", out.stdout)


class DefaultModelTests(unittest.TestCase):
    def run_config(self, extra_env):
        env = {k: v for k, v in os.environ.items() if k not in ("ONITRY_MODEL",)}
        env.update(extra_env)
        out = subprocess.run([sys.executable, "-c", "import config; print(config.MODEL)"], cwd=ROOT, env=env, capture_output=True, text=True)
        self.assertEqual(out.returncode, 0, out.stderr)
        return out.stdout.strip()

    def test_the_default_is_haiku(self):
        self.assertEqual(self.run_config({}), "claude-haiku-4-5-20251001")
        self.assertEqual(config.HAIKU_MODEL, "claude-haiku-4-5-20251001")

    def test_onitry_model_overrides_it_for_the_terminal(self):
        self.assertEqual(self.run_config({"ONITRY_MODEL": "claude-sonnet-4-6"}), "claude-sonnet-4-6")

    def test_a_blank_override_keeps_haiku(self):
        self.assertEqual(self.run_config({"ONITRY_MODEL": "  "}), "claude-haiku-4-5-20251001")


if __name__ == "__main__":
    unittest.main()
