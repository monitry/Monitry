"""The terminal version stops at the same spending limit as the window."""
import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from unittest import mock

import cli
import config
from core import check as core_check


class CliCapTests(unittest.TestCase):
    def run_cli(self, settings, costs, check):
        """Run cli.run with a fake check; returns (printed text, number of checks made)."""
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "settings.json")
            with open(path, "w") as f:
                json.dump(settings, f)
            calls = []

            def fake_check(task, context, *rest):
                calls.append(1)
                return check()

            costs_iter = iter(costs)
            last = [0.0]

            def fake_cost():
                try:
                    last[0] = next(costs_iter)
                except StopIteration:
                    pass
                return last[0]

            out = io.StringIO()
            with mock.patch.object(config, "SETTINGS_FILE", path), \
                    mock.patch.object(config, "CONTEXT_FILE", os.path.join(tmp, "context.txt")), \
                    mock.patch.object(core_check, "run_check", fake_check), \
                    mock.patch.object(core_check, "session_cost", fake_cost), \
                    mock.patch.object(cli.idle, "get_idle_seconds", return_value=0.0), \
                    mock.patch.object(cli.time, "sleep"), \
                    redirect_stdout(out):
                cli.run("write the essay")  # ends by itself at the cap; a broken cap would hang here
            return out.getvalue(), len(calls)

    def test_stops_when_the_estimated_cost_reaches_the_cap(self):
        out, checks = self.run_cli({"session_cost_cap": 1.0}, [0.4, 0.9, 1.2], lambda: {"onTask": True, "activity": "writing"})
        self.assertEqual(checks, 3)
        self.assertIn("spending limit", out)

    def test_a_failed_check_still_counts_toward_the_cap(self):
        def bad():
            raise ValueError("not json")

        out, checks = self.run_cli({"session_cost_cap": 0.5}, [0.3, 0.6], bad)
        self.assertEqual(checks, 2)
        self.assertIn("spending limit", out)
        self.assertIn("Error during check: not json", out)

    def test_off_task_alerts_and_logs(self):
        alerts = []
        with mock.patch.object(cli.notifier, "alert_off_task", lambda task, reminder, interrupt: alerts.append((reminder, interrupt))):
            out, checks = self.run_cli(
                {"session_cost_cap": 0.5}, [0.1, 0.6],
                lambda: {"onTask": False, "activity": "video site", "reminder": "Back to the essay", "interrupt": True},
            )
        self.assertEqual(checks, 2)
        self.assertEqual(alerts, [("Back to the essay", True)] * 2)
        self.assertIn("OFF TASK: video site", out)
        self.assertIn("Reminder: Back to the essay", out)

    def test_a_failing_notification_does_not_end_the_session(self):
        def broken(*a):
            raise OSError("no notifier")

        with mock.patch.object(cli.notifier, "alert_off_task", broken):
            out, checks = self.run_cli({"session_cost_cap": 0.5}, [0.1, 0.2, 0.6], lambda: {"onTask": False, "activity": "x", "reminder": "r"})
        self.assertEqual(checks, 3)
        self.assertIn("Error after the check: no notifier", out)


if __name__ == "__main__":
    unittest.main()
