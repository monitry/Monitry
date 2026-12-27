"""The per-session spending limit: parsing what the user types, reading it back, and when it trips."""
import unittest

from core import budget


class CapFromSettingsTests(unittest.TestCase):
    def test_the_default_applies_when_nothing_is_saved(self):
        self.assertEqual(budget.cap_from_settings({}), budget.DEFAULT_CAP)
        self.assertEqual(budget.DEFAULT_CAP, 3.0)

    def test_a_saved_amount_is_used(self):
        self.assertEqual(budget.cap_from_settings({"session_cost_cap": 1.5}), 1.5)
        self.assertEqual(budget.cap_from_settings({"session_cost_cap": "2.25"}), 2.25)

    def test_zero_means_no_limit(self):
        self.assertIsNone(budget.cap_from_settings({"session_cost_cap": 0}))
        self.assertIsNone(budget.cap_from_settings({"session_cost_cap": 0.0}))

    def test_junk_falls_back_to_the_default_never_to_no_limit(self):
        for junk in (None, "abc", -4, float("nan"), float("inf"), "Infinity", [], {}):
            self.assertEqual(budget.cap_from_settings({"session_cost_cap": junk}), budget.DEFAULT_CAP, repr(junk))


class ParseTests(unittest.TestCase):
    def test_plain_numbers_and_dollar_signs(self):
        self.assertEqual(budget.parse("3"), 3.0)
        self.assertEqual(budget.parse("$2.50"), 2.5)
        self.assertEqual(budget.parse(" 1,000 "), 1000.0)
        self.assertEqual(budget.parse("0.015"), round(0.015, 2))

    def test_ways_of_saying_no_limit(self):
        for text in ("", "0", "off", "None", "NEVER", "no limit", "  "):
            self.assertEqual(budget.parse(text), 0.0, repr(text))

    def test_bad_input_says_what_to_type(self):
        for text in ("abc", "-3", "nan", "inf", "3 dollars", "0.001"):
            with self.assertRaises(ValueError, msg=repr(text)) as ctx:
                budget.parse(text)
            self.assertIn("0", str(ctx.exception))

    def test_what_is_typed_survives_a_round_trip_through_settings(self):
        for text in ("3", "0.50", "12.5", "0"):
            stored = budget.parse(text)
            cap = budget.cap_from_settings({budget.KEY: stored})
            self.assertEqual(budget.parse(budget.format_cap(cap)), stored)


class ExceededTests(unittest.TestCase):
    def test_trips_at_the_limit_not_before(self):
        self.assertFalse(budget.exceeded(2.99, 3.0))
        self.assertTrue(budget.exceeded(3.0, 3.0))
        self.assertTrue(budget.exceeded(3.01, 3.0))

    def test_no_limit_never_trips(self):
        self.assertFalse(budget.exceeded(10_000.0, None))

    def test_a_fresh_session_never_trips(self):
        self.assertFalse(budget.exceeded(0.0, 3.0))
        self.assertFalse(budget.exceeded(0.0, 0.01))


class FormatTests(unittest.TestCase):
    def test_format(self):
        self.assertEqual(budget.format_cap(3.0), "3.00")
        self.assertEqual(budget.format_cap(0.5), "0.50")
        self.assertEqual(budget.format_cap(None), "0")


if __name__ == "__main__":
    unittest.main()
