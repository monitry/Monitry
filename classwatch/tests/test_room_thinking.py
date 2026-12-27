"""ClassWatch's analyzer reads replies from models that think by default (moved from onitry/tests/test_client_thinking.py)."""
import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from room import analyzer  # first: puts ../onitry on sys.path

# isort: split
import config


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
