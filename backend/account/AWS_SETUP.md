# WinterWise Account & Auth — AWS Setup Guide

This directory contains the Python AWS Lambda handler (`handler.py`) for the
API Gateway HTTP API `/account` endpoint (`GET`, `PUT`, `DELETE`) backed by
Amazon DynamoDB and protected by an Amazon Cognito JWT authorizer.

## 1. Amazon Cognito User Pool

1. Create a **Cognito User Pool** in your preferred AWS region (e.g. `ap-south-1`).
2. **Sign-in options**: Enable **Email** (`email` required attribute; optional `name`).
3. **Password policy**: Minimum length `8`, require uppercase, lowercase, numbers, and symbols.
4. **App client**: Create a **Public client** (no client secret) for the browser SPA.
5. Note down:
   - `User pool ID` → `VITE_COGNITO_USER_POOL_ID`
   - `App client ID` → `VITE_COGNITO_CLIENT_ID`
   - `AWS Region` → `VITE_COGNITO_REGION`

## 2. Amazon DynamoDB Table

1. Create a table named `WinterWiseAccounts` (or set `ACCOUNT_TABLE_NAME`).
2. **Partition key**: `userId` (`String`). No sort key needed.
3. **Capacity mode**: **On-demand** (pay-per-request) to keep hackathon costs near zero.

## 3. Least-Privilege IAM Policy for Lambda

Attach `AWSLambdaBasicExecutionRole` (for CloudWatch Logs) plus a custom inline
policy granting access **only** to this table:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowAccountTableCRUD",
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:ap-south-1:YOUR_ACCOUNT_ID:table/WinterWiseAccounts"
    }
  ]
}
```

## 4. API Gateway HTTP API, JWT Authorizer, CORS & Throttling

1. Create an **HTTP API** in Amazon API Gateway with routes:
   - `GET /account`
   - `PUT /account`
   - `DELETE /account`
   all integrated with this Lambda (`handler.lambda_handler`, Payload format `2.0`).
2. **JWT Authorizer**:
   - **Issuer URL**: `https://cognito-idp.<REGION>.amazonaws.com/<USER_POOL_ID>`
   - **Audience**: `<APP_CLIENT_ID>`
   - Attach this JWT authorizer to `GET`, `PUT`, and `DELETE /account`.
3. **CORS**:
   - **Allow-Origins**: Your exact frontend origin (matching `ALLOWED_ORIGIN`).
   - **Allow-Methods**: `GET, PUT, DELETE, OPTIONS`
   - **Allow-Headers**: `Content-Type, Authorization`
4. **Throttling**:
   - On the stage default route settings, set **Rate limit** (e.g. `10` req/s)
     and **Burst limit** (e.g. `20`).

## 5. AWS Budget Alert

1. Open **AWS Billing and Cost Management → Budgets → Create budget**.
2. Choose **Zero spend budget** (or a monthly cost budget of `$1`–`$5`) with an
   email alert threshold at `50%` and `100%` so unexpected traffic or misconfigurations
   notify you immediately.

## 6. Deployment Steps

1. Zip `handler.py`:
   ```bash
   cd backend/account
   zip function.zip handler.py
   ```
2. Upload `function.zip` to AWS Lambda (`Python 3.12`, timeout `10s`, `256 MB`).
3. Set `ACCOUNT_TABLE_NAME` and `ALLOWED_ORIGIN` in Lambda environment variables.
4. Copy the API Gateway `/account` URL and Cognito values into `frontend/.env.local`
   (see `frontend/.env.example`) and rebuild the frontend.
