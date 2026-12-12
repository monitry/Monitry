"""Models that think by default (the Claude 5 family): replies can start with thinking blocks, can be refusals, and the
thinking counts toward max_tokens. ai/client.py reads replies by block type and asks these models for low effort."""

import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import config
from ai import client
from room import analyzer

ANSWER = {"onTask": True, "interrupt": False, "activity": "coding", "reminder": "", "notes": ""}


def _reply(blocks, stop_reason="end_turn", input_tokens=2000, output_tokens=300):
    return SimpleNamespace(
        content=blocks,
        stop_reason=stop_reason,
        usage=SimpleNamespace(input_tokens=input_tokens, output_tokens=output_tokens),
    )


def _thinking():
    return SimpleNamespace(type="thinking", thinking="", signature="sig")  # display "omitted": empty text


def _text(t):
    return SimpleNamespace(type="text", text=t)


class TestReplyText(unittest.TestCase):
    def test_skips_thinking_blocks_and_joins_text(self):
        self.assertEqual(client.reply_text(_reply([_thinking(), _text('{"a": '), _text("1}")])), '{"a": 1}')

    def test_old_style_blocks_without_a_type_still_read(self):
        self.assertEqual(client.reply_text(SimpleNamespace(content=[SimpleNamespace(text=" hi ")])), "hi")

    def test_refusal_raises(self):
        with self.assertRaises(client.ModelRefused):
            client.reply_text(_reply([], stop_reason="refusal"))

    def test_out_of_tokens_before_any_text_raises(self):
        with self.assertRaisesRegex(ValueError, "no answer"):
            client.reply_text(_reply([_thinking()], stop_reason="max_tokens"))


class TestModelOptions(unittest.TestCase):
    def test_models_that_think_by_default_get_low_effort_and_room(self):
        for model in ("claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5", "claude-sonnet-5", "claude-opus-5", "claude-fable-5-2"):
            self.assertEqual(client.model_options(model, 512), {"max_tokens": 2048, "output_config": {"effort": "low"}}, model)

    def test_older_models_are_unchanged(self):
        for model in ("claude-haiku-4-5-20251001", "claude-sonnet-4-6", "claude-opus-4-8", "", None):
            self.assertEqual(client.model_options(model, 512), {"max_tokens": 512}, model)


class TestAnalyzeWithThinkingModel(unittest.TestCase):
    def setUp(self):
        self._model = config.MODEL
        client.reset_session()

    def tearDown(self):
        config.MODEL = self._model
        client.reset_session()

    @patch("ai.client._create_with_retry")
    def test_sonnet_5_5_reply_starting_with_thinking_parses_and_is_charged(self, mock_create):
        config.MODEL = "claude-sonnet-5-5"
        mock_create.return_value = _reply([_thinking(), _text(json.dumps(ANSWER))], input_tokens=2000, output_tokens=300)
        result = client.analyze("write code", "b64", "")
        self.assertEqual(result["activity"], "coding")
        kwargs = mock_create.call_args.kwargs
        self.assertEqual(kwargs["output_config"], {"effort": "low"})
        self.assertEqual(kwargs["max_tokens"], 2048)
        # thinking is billed as output: 2000 in at $2/M + 300 out at $10/M
        self.assertAlmostEqual(client.session_cost(), 2000 * 2 / 1e6 + 300 * 10 / 1e6)

    @patch("ai.client._create_with_retry")
    def test_haiku_4_5_request_has_no_effort(self, mock_create):
        config.MODEL = "claude-haiku-4-5-20251001"
        mock_create.return_value = _reply([_text(json.dumps(ANSWER))])
        client.analyze("write code", "b64", "")
        self.assertNotIn("output_config", mock_create.call_args.kwargs)
        self.assertEqual(mock_create.call_args.kwargs["max_tokens"], config.MAX_TOKENS_PER_RESPONSE)

    @patch("ai.client._create_with_retry")
    def test_refusal_is_an_error_but_still_counted(self, mock_create):
        config.MODEL = "claude-haiku-5-5"
        mock_create.return_value = _reply([], stop_reason="refusal", input_tokens=1000, output_tokens=0)
        with self.assertRaises(client.ModelRefused):
            client.analyze("write code", "b64", "")
        self.assertGreater(client.session_cost(), 0, "the spending limit sees the refused call too")


class TestRoomAnalyzerReadsByType(unittest.TestCase):
    def setUp(self):
        self._model = config.HAIKU_MODEL
        analyzer.reset_session()

    def tearDown(self):
        config.HAIKU_MODEL = self._model
        analyzer.reset_session()

    @patch("room.analyzer._create_with_retry")
    def test_thinking_block_first(self, mock_create):
        config.HAIKU_MODEL = "claude-haiku-5-5"
        mock_create.return_value = _reply([_thinking(), _text(json.dumps({"activity": "slides", "onTask": True, "notes": ""}))])
        result = analyzer.analyze_screen("screen-1", "b64", context="", task="study")
        self.assertEqual(result["activity"], "slides")
        self.assertEqual(mock_create.call_args.kwargs["output_config"], {"effort": "low"})


if __name__ == "__main__":
    unittest.main()
