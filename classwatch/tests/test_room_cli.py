"""room_cli.py --help works without an API key (moved from onitry/tests/test_apikey.py)."""
import os
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # classwatch/


class RoomCliTests(unittest.TestCase):
    def test_room_cli_help_works_without_a_key(self):
        env = {k: v for k, v in os.environ.items() if k != "ANTHROPIC_API_KEY"}
        out = subprocess.run([sys.executable, "room_cli.py", "--help"], cwd=ROOT, env=env, capture_output=True, text=True, timeout=60)
        # `--help` must not demand a key. (If a heavy dependency is missing in this environment the import fails first;
        # that is a different problem and is reported as such.)
        if "ModuleNotFoundError" in out.stderr:
            self.skipTest("room_cli dependencies are not installed here: " + out.stderr.strip().splitlines()[-1])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("--camera", out.stdout)
        self.assertNotIn("no Anthropic API key", out.stdout)


if __name__ == "__main__":
    unittest.main()
