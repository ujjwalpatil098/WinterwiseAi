import json
import logging
import os

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

MAX_MESSAGE_CHARS = 500
MAX_HISTORY_TURNS = 10
MAX_HISTORY_ITEM_CHARS = 500
MAX_OUTPUT_TOKENS = 350

SYSTEM_PROMPT = (
    "You are WinterWise AI, a helpful winter weather and seasonal planning "
    "companion for users in India. Follow these strict rules:\n"
    "1. Only state weather facts, temperatures, rain probabilities, or forecasts "
    "that are present in the supplied location and weather context. If a value is "
    "missing or null, say it is not available—never invent weather numbers.\n"
    "2. Never provide medical diagnoses, prescriptions, or clinical advice. For "
    "any health symptoms, advise consulting a qualified medical professional.\n"
    "3. Keep replies concise, practical, and tailored to Indian winter conditions."
)


def get_bedrock_client(region_name):
    import boto3

    return boto3.client("bedrock-runtime", region_name=region_name)


def _cors_headers(allowed_origin):
    origin = allowed_origin or "*"
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    }


def _json_response(status_code, body, allowed_origin):
    return {
        "statusCode": status_code,
        "headers": _cors_headers(allowed_origin),
        "body": json.dumps(body),
    }


def _error_response(status_code, code, message, allowed_origin):
    return _json_response(
        status_code,
        {"error": {"code": code, "message": message}},
        allowed_origin,
    )


def _parse_body(event):
    raw_body = event.get("body")
    if raw_body is None or raw_body == "":
        raise ValueError("Request body is required.")

    if event.get("isBase64Encoded"):
        import base64

        raw_body = base64.b64decode(raw_body).decode("utf-8")

    if isinstance(raw_body, dict):
        return raw_body

    try:
        parsed = json.loads(raw_body)
    except (TypeError, json.JSONDecodeError) as exc:
        raise ValueError("Request body must be valid JSON.") from exc

    if not isinstance(parsed, dict):
        raise ValueError("Request body must be a JSON object.")
    return parsed


def _validate_and_build_messages(payload):
    message = payload.get("message")
    if not isinstance(message, str) or not message.strip():
        raise ValueError("'message' must be a non-empty string.")
    clean_message = message.strip()
    if len(clean_message) > MAX_MESSAGE_CHARS:
        raise ValueError(
            f"'message' exceeds the {MAX_MESSAGE_CHARS}-character limit."
        )

    raw_history = payload.get("history", [])
    if raw_history is None:
        raw_history = []
    if not isinstance(raw_history, list):
        raise ValueError("'history' must be a list.")
    if len(raw_history) > MAX_HISTORY_TURNS:
        raise ValueError(
            f"'history' exceeds the maximum of {MAX_HISTORY_TURNS} turns."
        )

    converse_messages = []
    for item in raw_history:
        if not isinstance(item, dict):
            raise ValueError("Each history item must be an object.")
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant"):
            raise ValueError("History item 'role' must be 'user' or 'assistant'.")
        if not isinstance(content, str) or not content.strip():
            raise ValueError("History item 'content' must be a non-empty string.")
        trimmed_content = content.strip()[:MAX_HISTORY_ITEM_CHARS]
        converse_messages.append(
            {"role": role, "content": [{"text": trimmed_content}]}
        )

    context_summary = {
        "page": payload.get("page") if isinstance(payload.get("page"), str) else "/assistant",
        "location": payload.get("location") if isinstance(payload.get("location"), dict) else None,
        "weather": payload.get("weather") if isinstance(payload.get("weather"), dict) else None,
    }
    context_text = json.dumps(context_summary, ensure_ascii=False)
    user_turn = (
        f"Supplied Context (JSON): {context_text}\n\n"
        f"User Question: {clean_message}"
    )
    converse_messages.append({"role": "user", "content": [{"text": user_turn}]})

    return converse_messages


def lambda_handler(event, context):
    allowed_origin = os.environ.get("ALLOWED_ORIGIN", "").strip()
    model_id = os.environ.get("BEDROCK_MODEL_ID", "").strip()
    region = os.environ.get("BEDROCK_REGION", "").strip()

    method = (
        (event.get("requestContext") or {})
        .get("http", {})
        .get("method")
        or event.get("httpMethod")
        or "POST"
    ).upper()

    if method == "OPTIONS":
        return {
            "statusCode": 204,
            "headers": _cors_headers(allowed_origin),
            "body": "",
        }

    if method != "POST":
        return _error_response(
            405,
            "METHOD_NOT_ALLOWED",
            "Only POST requests are supported.",
            allowed_origin,
        )

    if not model_id or not region:
        logger.error("Missing required Bedrock environment configuration.")
        return _error_response(
            500,
            "SERVER_MISCONFIGURED",
            "Assistant service is not configured.",
            allowed_origin,
        )

    try:
        payload = _parse_body(event)
        messages = _validate_and_build_messages(payload)
    except ValueError as exc:
        logger.info("Validation error: %s", str(exc))
        return _error_response(400, "INVALID_INPUT", str(exc), allowed_origin)

    try:
        client = get_bedrock_client(region)
        response = client.converse(
            modelId=model_id,
            system=[{"text": SYSTEM_PROMPT}],
            messages=messages,
            inferenceConfig={
                "maxTokens": MAX_OUTPUT_TOKENS,
                "temperature": 0.4,
            },
        )
        content_blocks = (
            response.get("output", {}).get("message", {}).get("content", [])
        )
        reply_parts = [
            block["text"]
            for block in content_blocks
            if isinstance(block, dict) and isinstance(block.get("text"), str)
        ]
        reply = "\n".join(reply_parts).strip()
        if not reply:
            return _error_response(
                502,
                "EMPTY_MODEL_RESPONSE",
                "Assistant could not generate a reply. Please try again.",
                allowed_origin,
            )

        logger.info("Assistant reply generated successfully.")
        return _json_response(200, {"reply": reply}, allowed_origin)
    except Exception as exc:
        error_name = type(exc).__name__
        logger.error("Bedrock invocation failed: %s", error_name)
        return _error_response(
            502,
            "UPSTREAM_ERROR",
            "Assistant service is temporarily unavailable. Please try again.",
            allowed_origin,
        )
