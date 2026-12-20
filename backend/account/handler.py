import json
import logging
import os
from decimal import Decimal

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

MAX_PAYLOAD_BYTES = 24576
MAX_SAVED_PLACES = 20
MAX_TRAVEL_PLANS = 20
MAX_CHECKLIST_ITEMS = 50
MAX_CHAT_HISTORY = 30
MAX_TEXT_LEN = 200


def get_dynamodb_table(table_name):
    import boto3

    resource = boto3.resource("dynamodb")
    return resource.Table(table_name)


def _cors_headers(allowed_origin):
    origin = allowed_origin or "*"
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
    }


def _json_default(value):
    # DynamoDB returns every number as Decimal; convert back for JSON output.
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() else float(value)
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable")


def _json_response(status_code, body, allowed_origin):
    return {
        "statusCode": status_code,
        "headers": _cors_headers(allowed_origin),
        "body": json.dumps(body, default=_json_default),
    }


def _error_response(status_code, code, message, allowed_origin):
    return _json_response(
        status_code,
        {"error": {"code": code, "message": message}},
        allowed_origin,
    )


def _extract_verified_user_id(event):
    claims = (
        (event.get("requestContext") or {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    if not isinstance(claims, dict):
        return None
    sub = claims.get("sub")
    if isinstance(sub, str) and sub.strip():
        return sub.strip()
    return None


def _default_account():
    return {
        "profile": {"displayName": "", "email": "", "homeRegion": ""},
        "savedPlaces": [],
        "savedTravelPlans": [],
        "preparationChecklist": [],
        "lifestyleChecklist": [],
        "preferences": {
            "temperatureUnit": "C",
            "defaultActivity": "sightseeing",
            "saveChatHistory": False,
        },
        "chatHistory": [],
        "notifications": {
            "coldWaveAlerts": False,
            "fogAdvisories": False,
            "weeklyDigest": False,
        },
    }


def _clean_str(value, max_len=MAX_TEXT_LEN):
    if value is None:
        return ""
    if not isinstance(value, str):
        raise ValueError("Expected string value.")
    return value.strip()[:max_len]


def _to_decimal(value):
    # DynamoDB (boto3) rejects Python floats, so numbers must be stored as Decimal.
    if value is None:
        return None
    number = float(value)
    if number != number or number in (float("inf"), float("-inf")):
        raise ValueError("Coordinates must be finite numbers.")
    return Decimal(str(number))


def _validate_account_payload(event):
    raw_body = event.get("body")
    if raw_body is None or raw_body == "":
        raise ValueError("Request body is required.")

    if event.get("isBase64Encoded"):
        import base64

        raw_body = base64.b64decode(raw_body).decode("utf-8")

    if isinstance(raw_body, str) and len(raw_body.encode("utf-8")) > MAX_PAYLOAD_BYTES:
        raise ValueError("Payload exceeds maximum allowed size.")

    try:
        parsed = json.loads(raw_body) if isinstance(raw_body, str) else raw_body
    except (TypeError, json.JSONDecodeError) as exc:
        raise ValueError("Request body must be valid JSON.") from exc

    if not isinstance(parsed, dict) or not isinstance(parsed.get("account"), dict):
        raise ValueError("Request body must contain an 'account' object.")

    acc = parsed["account"]

    profile_in = acc.get("profile") or {}
    if not isinstance(profile_in, dict):
        raise ValueError("'profile' must be an object.")

    places_in = acc.get("savedPlaces", [])
    if not isinstance(places_in, list) or len(places_in) > MAX_SAVED_PLACES:
        raise ValueError(f"'savedPlaces' must be a list of at most {MAX_SAVED_PLACES} items.")

    plans_in = acc.get("savedTravelPlans", [])
    if not isinstance(plans_in, list) or len(plans_in) > MAX_TRAVEL_PLANS:
        raise ValueError(f"'savedTravelPlans' must be a list of at most {MAX_TRAVEL_PLANS} items.")

    prep_in = acc.get("preparationChecklist", [])
    if not isinstance(prep_in, list) or len(prep_in) > MAX_CHECKLIST_ITEMS:
        raise ValueError("'preparationChecklist' exceeds size limit.")

    life_in = acc.get("lifestyleChecklist", [])
    if not isinstance(life_in, list) or len(life_in) > MAX_CHECKLIST_ITEMS:
        raise ValueError("'lifestyleChecklist' exceeds size limit.")

    prefs_in = acc.get("preferences") or {}
    if not isinstance(prefs_in, dict):
        raise ValueError("'preferences' must be an object.")

    chat_in = acc.get("chatHistory", [])
    if not isinstance(chat_in, list) or len(chat_in) > MAX_CHAT_HISTORY:
        raise ValueError(f"'chatHistory' must be a list of at most {MAX_CHAT_HISTORY} items.")

    notif_in = acc.get("notifications") or {}
    if not isinstance(notif_in, dict):
        raise ValueError("'notifications' must be an object.")

    save_chat = bool(prefs_in.get("saveChatHistory", False))
    sanitized_chat = []
    if save_chat:
        for item in chat_in:
            if not isinstance(item, dict):
                raise ValueError("Each chatHistory entry must be an object.")
            sanitized_chat.append(
                {
                    "id": _clean_str(str(item.get("id", "")), 64),
                    "summary": _clean_str(item.get("summary", ""), 300),
                }
            )

    sanitized_places = []
    for p in places_in:
        if not isinstance(p, dict):
            raise ValueError("Each savedPlaces entry must be an object.")
        sanitized_places.append(
            {
                "id": _clean_str(str(p.get("id", "")), 80),
                "name": _clean_str(p.get("name", ""), 100),
                "taluka": _clean_str(p.get("taluka", ""), 100),
                "district": _clean_str(p.get("district", ""), 100),
                "state": _clean_str(p.get("state", ""), 100),
                "latitude": _to_decimal(p.get("latitude")),
                "longitude": _to_decimal(p.get("longitude")),
            }
        )

    sanitized_plans = []
    for pl in plans_in:
        if not isinstance(pl, dict):
            raise ValueError("Each savedTravelPlans entry must be an object.")
        sanitized_plans.append(
            {
                "id": _clean_str(str(pl.get("id", "")), 80),
                "destinationId": _clean_str(pl.get("destinationId", ""), 60),
                "name": _clean_str(pl.get("name", ""), 100),
                "state": _clean_str(pl.get("state", ""), 100),
                "days": int(pl.get("days", 4)),
                "notes": _clean_str(pl.get("notes", ""), 200),
            }
        )

    return {
        "profile": {
            "displayName": _clean_str(profile_in.get("displayName", ""), 100),
            "email": _clean_str(profile_in.get("email", ""), 150),
            "homeRegion": _clean_str(profile_in.get("homeRegion", ""), 100),
        },
        "savedPlaces": sanitized_places,
        "savedTravelPlans": sanitized_plans,
        "preparationChecklist": [_clean_str(str(x), 80) for x in prep_in],
        "lifestyleChecklist": [_clean_str(str(x), 80) for x in life_in],
        "preferences": {
            "temperatureUnit": "F" if prefs_in.get("temperatureUnit") == "F" else "C",
            "defaultActivity": _clean_str(prefs_in.get("defaultActivity", "sightseeing"), 40)
            or "sightseeing",
            "saveChatHistory": save_chat,
        },
        "chatHistory": sanitized_chat,
        "notifications": {
            "coldWaveAlerts": bool(notif_in.get("coldWaveAlerts", False)),
            "fogAdvisories": bool(notif_in.get("fogAdvisories", False)),
            "weeklyDigest": bool(notif_in.get("weeklyDigest", False)),
        },
    }


def lambda_handler(event, context):
    allowed_origin = os.environ.get("ALLOWED_ORIGIN", "").strip()
    table_name = os.environ.get("ACCOUNT_TABLE_NAME", "").strip()

    method = (
        (event.get("requestContext") or {})
        .get("http", {})
        .get("method")
        or event.get("httpMethod")
        or "GET"
    ).upper()

    if method == "OPTIONS":
        return {
            "statusCode": 204,
            "headers": _cors_headers(allowed_origin),
            "body": "",
        }

    if not table_name:
        logger.error("Missing ACCOUNT_TABLE_NAME configuration.")
        return _error_response(
            500,
            "SERVER_MISCONFIGURED",
            "Account service is not configured.",
            allowed_origin,
        )

    user_id = _extract_verified_user_id(event)
    if not user_id:
        logger.info("Unauthorized request: missing verified JWT subject claim.")
        return _error_response(
            401,
            "UNAUTHORIZED",
            "Authentication required.",
            allowed_origin,
        )

    try:
        table = get_dynamodb_table(table_name)

        if method == "GET":
            res = table.get_item(Key={"userId": user_id})
            item = res.get("Item")
            account = item.get("account") if isinstance(item, dict) and isinstance(item.get("account"), dict) else _default_account()
            logger.info("Account retrieved successfully.")
            return _json_response(200, {"account": account}, allowed_origin)

        if method == "PUT":
            try:
                account = _validate_account_payload(event)
            except (ValueError, TypeError) as exc:
                logger.info("Account validation failed.")
                return _error_response(400, "INVALID_INPUT", str(exc), allowed_origin)

            table.put_item(Item={"userId": user_id, "account": account})
            logger.info("Account saved successfully.")
            return _json_response(200, {"account": account}, allowed_origin)

        if method == "DELETE":
            table.delete_item(Key={"userId": user_id})
            logger.info("Account data deleted successfully.")
            return _json_response(200, {"deleted": True}, allowed_origin)

        return _error_response(
            405,
            "METHOD_NOT_ALLOWED",
            "Method not allowed.",
            allowed_origin,
        )
    except Exception as exc:
        logger.error("Account database operation failed: %s", type(exc).__name__)
        return _error_response(
            502,
            "UPSTREAM_ERROR",
            "Account service is temporarily unavailable.",
            allowed_origin,
        )
