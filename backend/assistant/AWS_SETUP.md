# WinterWise AI Assistant — AWS Setup Guide

This directory contains the Python AWS Lambda handler (`handler.py`) for the
Amazon API Gateway HTTP API `POST /assistant` endpoint.

In the deployed architecture, the assistant Lambda calls a hosted open-weight
model through the **Groq API**, with the Groq API key stored only as a Lambda
environment variable (never in frontend code or git).

## 1. Environment Variables (Names Only)

Configure these environment variables on the Lambda function:

- `GROQ_API_KEY` — Groq API key stored as a Lambda environment variable
- `GROQ_MODEL` — Hosted open-weight model identifier on Groq
- `ALLOWED_ORIGIN` — Exact frontend origin for CORS (e.g., `https://winterwise.amplify.app`)

## 2. Least-Privilege IAM Policy

Because the Lambda calls the Groq API over HTTPS rather than an AWS model
service, it only requires `AWSLambdaBasicExecutionRole` to write logs to
Amazon CloudWatch Logs (do not log user chat text or personal data).

## 3. Lambda Timeout & Memory

- **Runtime**: Python 3.12
- **Handler**: `handler.lambda_handler`
- **Timeout**: `15 seconds`
- **Memory**: `256 MB`

## 4. API Gateway HTTP API (CORS & Throttling)

1. Create an **HTTP API** in Amazon API Gateway with route `POST /assistant`
   integrated with this Lambda function (Payload format `2.0`).
2. **CORS**:
   - **Allow-Origins**: `https://winterwise.amplify.app` (matching `ALLOWED_ORIGIN`)
   - **Allow-Methods**: `POST, OPTIONS`
   - **Allow-Headers**: `Content-Type`
3. **Throttling** (Stage default route settings):
   - Set **Rate limit** (e.g., `5` requests/second) and **Burst limit** (e.g., `10`)
     to protect API quota and hackathon budget.

## 5. Deployment Steps

> **Note:** Whenever `backend/assistant/handler.py` is updated, re-zip and
> redeploy the Lambda function so changes take effect on AWS.

1. Zip `handler.py`:
   ```bash
   cd backend/assistant
   zip function.zip handler.py
   ```
2. Upload `function.zip` to your AWS Lambda function.
3. Set `GROQ_API_KEY`, `GROQ_MODEL`, and `ALLOWED_ORIGIN` in Lambda
   Configuration → Environment variables.
4. Set the API Gateway invoke URL (including `/assistant`) as
   `VITE_AI_API_URL` in AWS Amplify environment variables (or `frontend/.env.local`
   for local testing).
