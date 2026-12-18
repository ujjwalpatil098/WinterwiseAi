import json
import os
import unittest
from unittest.mock import MagicMock, patch

import handler


class TestAccountLambdaHandler(unittest.TestCase):
    def setUp(self):
        self.env_patch = patch.dict(
            os.environ,
            {
                "ACCOUNT_TABLE_NAME": "WinterWiseAccounts",
                "ALLOWED_ORIGIN": "https://winterwise.example.com",
            },
            clear=False,
        )
        self.env_patch.start()

    def tearDown(self):
        self.env_patch.stop()

    def _make_event(self, method="GET", body=None, sub="user-sub-123"):
        event = {
            "requestContext": {
                "http": {"method": method},
                "authorizer": {"jwt": {"claims": {"sub": sub}}} if sub else {},
            }
        }
        if body is not None:
            event["body"] = json.dumps(body) if isinstance(body, dict) else body
        return event

    def test_options_preflight(self):
        resp = handler.lambda_handler(self._make_event(method="OPTIONS", sub=None), None)
        self.assertEqual(resp["statusCode"], 204)
        self.assertEqual(
            resp["headers"]["Access-Control-Allow-Origin"],
            "https://winterwise.example.com",
        )

    def test_missing_jwt_sub_returns_401(self):
        resp = handler.lambda_handler(self._make_event(method="GET", sub=None), None)
        self.assertEqual(resp["statusCode"], 401)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "UNAUTHORIZED")

    def test_get_uses_verified_sub_not_request_user_id(self):
        mock_table = MagicMock()
        mock_table.get_item.return_value = {
            "Item": {"userId": "verified-sub", "account": {"profile": {"displayName": "Asha"}}}
        }
        event = self._make_event(method="GET", sub="verified-sub")
        event["queryStringParameters"] = {"userId": "attacker-id"}

        with patch.object(handler, "get_dynamodb_table", return_value=mock_table):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 200)
        mock_table.get_item.assert_called_once_with(Key={"userId": "verified-sub"})

    def test_put_validates_and_saves_without_logging_personal_data(self):
        mock_table = MagicMock()
        secret_email = "secret-user-email@example.com"
        secret_name = "SecretDisplayName99"
        event = self._make_event(
            method="PUT",
            sub="verified-sub",
            body={
                "account": {
                    "profile": {
                        "displayName": secret_name,
                        "email": secret_email,
                        "homeRegion": "Maharashtra",
                    },
                    "savedPlaces": [
                        {
                            "id": "p1",
                            "name": "Nashik",
                            "state": "Maharashtra",
                            "latitude": 20.0,
                            "longitude": 73.8,
                        }
                    ],
                    "preferences": {"saveChatHistory": False},
                    "chatHistory": [{"id": "c1", "summary": "private chat"}],
                }
            },
        )

        with (
            patch.object(handler, "get_dynamodb_table", return_value=mock_table),
            self.assertLogs(handler.logger, level="INFO") as captured_logs,
        ):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 200)
        body = json.loads(resp["body"])
        # Opt-in is False so chatHistory must be empty
        self.assertEqual(body["account"]["chatHistory"], [])
        mock_table.put_item.assert_called_once()
        joined_logs = "\n".join(captured_logs.output)
        self.assertNotIn(secret_email, joined_logs)
        self.assertNotIn(secret_name, joined_logs)
        self.assertNotIn("verified-sub", joined_logs)

    def test_put_rejects_oversized_places_list(self):
        mock_table = MagicMock()
        too_many_places = [
            {"id": f"p{i}", "name": f"Place {i}"}
            for i in range(handler.MAX_SAVED_PLACES + 1)
        ]
        event = self._make_event(
            method="PUT",
            sub="verified-sub",
            body={"account": {"savedPlaces": too_many_places}},
        )

        with patch.object(handler, "get_dynamodb_table", return_value=mock_table):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 400)
        body = json.loads(resp["body"])
        self.assertEqual(body["error"]["code"], "INVALID_INPUT")
        mock_table.put_item.assert_not_called()

    def test_delete_removes_user_record(self):
        mock_table = MagicMock()
        event = self._make_event(method="DELETE", sub="verified-sub")

        with patch.object(handler, "get_dynamodb_table", return_value=mock_table):
            resp = handler.lambda_handler(event, None)

        self.assertEqual(resp["statusCode"], 200)
        self.assertEqual(json.loads(resp["body"]), {"deleted": True})
        mock_table.delete_item.assert_called_once_with(Key={"userId": "verified-sub"})


if __name__ == "__main__":
    unittest.main()
