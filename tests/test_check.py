import unittest
from unittest.mock import patch

from core import check


class TestRunCheck(unittest.TestCase):
    @patch("core.check.ai_client.analyze")
    @patch("core.check.screen.grab_screenshot")
    def test_captures_screenshot_and_forwards_to_analyze(self, mock_grab, mock_analyze):
        mock_grab.return_value = "fakebase64"
        mock_analyze.return_value = {"onTask": True}

        result = check.run_check("write code", "recent activity", max_width=800, quality=60, elapsed_seconds=12.5)

        mock_grab.assert_called_once_with(800, 60)
        mock_analyze.assert_called_once_with("write code", "fakebase64", "recent activity", 12.5)
        self.assertEqual(result, {"onTask": True})

    @patch("core.check.ai_client.analyze")
    @patch("core.check.screen.grab_screenshot")
    def test_defaults_match_documented_values(self, mock_grab, mock_analyze):
        mock_grab.return_value = "b64"
        mock_analyze.return_value = {}

        check.run_check("task", "context")

        mock_grab.assert_called_once_with(1280, 75)


class TestSessionHelpers(unittest.TestCase):
    @patch("core.check.ai_client.reset_session")
    def test_reset_session_delegates(self, mock_reset):
        check.reset_session()
        mock_reset.assert_called_once_with()

    @patch("core.check.ai_client.session_cost")
    def test_session_cost_delegates(self, mock_cost):
        mock_cost.return_value = 3.14
        self.assertEqual(check.session_cost(), 3.14)


if __name__ == "__main__":
    unittest.main()


class TestPerformCheck(unittest.TestCase):
    """The window's per-check decision (gui.py _monitor_loop delegates to it): outcome and spending limit."""

    @patch("core.check.session_cost", return_value=0.5)
    @patch("core.check.run_check")
    def test_on_task(self, mock_run, _cost):
        mock_run.return_value = {"onTask": True, "activity": "writing", "reminder": "", "interrupt": False}
        out = check.perform_check("essay", "ctx", cap=3.0, max_width=800, quality=60, elapsed_seconds=7.0)
        mock_run.assert_called_once_with("essay", "ctx", 800, 60, 7.0)
        self.assertEqual((out.on_task, out.activity, out.reminder, out.interrupt), (True, "writing", "", False))
        self.assertEqual(out.cost, 0.5)
        self.assertFalse(out.over_budget)
        self.assertEqual(out.error, "")

    @patch("core.check.session_cost", return_value=3.2)
    @patch("core.check.run_check")
    def test_off_task_with_interrupt_over_the_cap(self, mock_run, _cost):
        mock_run.return_value = {"onTask": False, "activity": "YouTube", "reminder": "Back to the essay", "interrupt": True}
        out = check.perform_check("essay", "", cap=3.0)
        self.assertEqual((out.on_task, out.reminder, out.interrupt), (False, "Back to the essay", True))
        self.assertTrue(out.over_budget)

    @patch("core.check.session_cost", return_value=0.1)
    @patch("core.check.run_check")
    def test_missing_fields_take_safe_defaults(self, mock_run, _cost):
        mock_run.return_value = {"reminder": None}
        out = check.perform_check("essay", "", cap=None)
        self.assertEqual((out.on_task, out.activity, out.reminder, out.interrupt, out.over_budget), (True, "unknown", "", False, False))

    @patch("core.check.session_cost", return_value=3.5)
    @patch("core.check.run_check", side_effect=ValueError("Expecting value: line 1 column 1"))
    def test_a_failed_check_still_counts_toward_the_cap(self, _run, _cost):
        out = check.perform_check("essay", "", cap=3.0)
        self.assertIsNone(out.on_task)
        self.assertEqual(out.activity, "error")
        self.assertIn("Expecting value", out.error)
        self.assertTrue(out.over_budget, "a reply that couldn't be parsed was still paid for")

    @patch("core.check.run_check")
    def test_daily_limit_goes_to_the_caller(self, mock_run):
        from ai.client import DailyLimitReached

        mock_run.side_effect = DailyLimitReached("used up")
        with self.assertRaises(DailyLimitReached):
            check.perform_check("essay", "", cap=3.0)
