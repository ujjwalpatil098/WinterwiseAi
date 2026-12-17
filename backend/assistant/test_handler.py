import json
import os
import unittest
from unittest.mock import MagicMock, patch

import handler


class TestAssistantLambdaHandler(unittest.TestCase):
    def setUp(self):
        self.env_patch = patch.dict(
            os.environ,
            {
                "BEDROCK_MODEL_ID": "anthropic.claude-3-haiku-20240307-v1:0",
                "BEDROCK_REGION": "ap-south-1",
                "ALLOWED_ORIGIN": "https://winterwise.example.com",
            },
            clear=False,
        )
        self.env_patch.start()

    def tearDown(self):
        self.env_patch.stop()

    def _make_event(self, body, method="POST"):
        return {
            "requestContext": {"http": {"method": method}},
            "body": json.dumps(body) if isinstance(body, dict) else body,
        }

    def test_options_preflight(self):
        resp = handler.lambda_handler(self._make_event(None, method="OPTIONS"), None)
        self.assertEqual(resp["statusCode"], 204)
        self.assertEqual(
            resp["headers"]["Access-Control-Allow-Origin"],
            "https://winterwise.example.com",
        )

    def test_valid_request_calls_bedrock_converse(self):
        mock_client = MagicMock()
        mock_client.converse.return_value = {
            "output": {
                "message": {
                    "content": [{"text": "Wear a light jacket in Nashik today."}]
                }
            }
        }

        event = self._make_event(
            {
                "message": "What should I wear today?",
                "history": [{"role": "user", "content": "Hi"}],
                "page": "/assistant",
                "location": {"name": "Nashik", "country": "India"},
                "weather": {"current": {"temperature": 22}},
            }
        )

        with patch.object(handler, "get_bedrock_client", return_value=mock_client):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 200)
        body = json.loads(resp["body"])
        self.assertEqual(body["reply"], "Wear a light jacket in Nashik today.")
        mock_client.converse.assert_called_once()
        call_kwargs = mock_client.converse.call_args.kwargs
        self.assertEqual(
            call_kwargs["modelId"], "anthropic.claude-3-haiku-20240307-v1:0"
        )
        self.assertEqual(
            call_kwargs["inferenceConfig"]["maxTokens"], handler.MAX_OUTPUT_TOKENS
        )

    def test_rejects_empty_message(self):
        resp = handler.lambda_handler(self._make_event({"message": "   "}), None)
        self.assertEqual(resp["statusCode"], 400)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "INVALID_INPUT")

    def test_rejects_oversized_message(self):
        resp = handler.lambda_handler(
            self._make_event({"message": "a" * (handler.MAX_MESSAGE_CHARS + 1)}),
            None,
        )
        self.assertEqual(resp["statusCode"], 400)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "INVALID_INPUT")

    def test_rejects_oversized_history(self):
        too_many = [
            {"role": "user", "content": "hi"}
            for _ in range(handler.MAX_HISTORY_TURNS + 1)
        ]
        resp = handler.lambda_handler(
            self._make_event({"message": "Hello", "history": too_many}),
            None,
        )
        self.assertEqual(resp["statusCode"], 400)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "INVALID_INPUT")

    def test_bedrock_error_returns_safe_message_without_logging_chat(self):
        mock_client = MagicMock()
        mock_client.converse.side_effect = RuntimeError("sensitive internal detail")

        secret_user_text = "UNIQUE_USER_CHAT_TEXT_12345"
        event = self._make_event({"message": secret_user_text})

        with (
            patch.object(handler, "get_bedrock_client", return_value=mock_client),
            self.assertLogs(handler.logger, level="INFO") as captured_logs,
        ):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 502)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "UPSTREAM_ERROR")
        self.assertNotIn("sensitive internal detail", body["error"]["message"])
        joined_logs = "\n".join(captured_logs.output)
        self.assertNotIn(secret_user_text, joined_logs)


if __name__ == "__main__":
    unittest.main()
