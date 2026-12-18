# WinterWise AI Assistant — AWS Setup Guide

This directory contains the Python AWS Lambda handler (`handler.py`) for the
API Gateway HTTP API `POST /assistant` endpoint using the Amazon Bedrock
Converse API.

## 1. Environment Variables

Configure these environment variables on the Lambda function (see `.env.example`):

- `BEDROCK_MODEL_ID`: Bedrock model ID (e.g., `anthropic.claude-3-haiku-20240307-v1:0`).
- `BEDROCK_REGION`: AWS region where the model is enabled (e.g., `ap-south-1`).
- `ALLOWED_ORIGIN`: Exact frontend origin for CORS (avoid `*` in production).

## 2. Least-Privilege IAM Policy

Attach a custom IAM policy to the Lambda execution role that grants only
CloudWatch Logs write access and `bedrock:InvokeModel` for the specific model ARN:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowBedrockConverseOnConfiguredModel",
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": "arn:aws:bedrock:ap-south-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0"
    }
  ]
}
```

Also attach `AWSLambdaBasicExecutionRole` for Lambda CloudWatch logging.

## 3. Lambda Timeout & Memory

- **Runtime**: Python 3.12 (includes `boto3`).
- **Handler**: `handler.lambda_handler`
- **Timeout**: `15 seconds` (Bedrock Converse responses typically finish in 1–5s).
- **Memory**: `256 MB`.

## 4. API Gateway HTTP API (CORS & Throttling)

1. Create an **HTTP API** in Amazon API Gateway with route `POST /assistant`
   integrated with this Lambda function (Payload format `2.0`).
2. **CORS**:
   - **Allow-Origins**: Your exact frontend domain (matching `ALLOWED_ORIGIN`).
   - **Allow-Methods**: `POST, OPTIONS`
   - **Allow-Headers**: `Content-Type`
3. **Throttling** (Stage default route settings):
   - Set **Rate limit** (e.g., `5` requests/second) and **Burst limit** (e.g., `10`)
     to protect your Bedrock quota and hackathon budget.

## 5. Deployment Steps

> **Note:** When `backend/assistant/handler.py` is updated (including system prompt or context updates), re-zip and redeploy the Lambda function for the changes to take effect on AWS.

1. Zip `handler.py`:
   ```bash
   cd backend/assistant
   zip function.zip handler.py
   ```
2. Upload `function.zip` to your Lambda function in the AWS Console (or CI/CD).
3. Set `BEDROCK_MODEL_ID`, `BEDROCK_REGION`, and `ALLOWED_ORIGIN` in Lambda
   Configuration → Environment variables.
4. Copy the API Gateway invoke URL (including `/assistant`) into
   `frontend/.env.local` as `VITE_AI_API_URL` and rebuild the frontend.
