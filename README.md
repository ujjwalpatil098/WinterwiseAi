# WinterWise AI

> Your Intelligent Winter Companion — built for Indian winters across cities, towns, and small villages.

WinterWise AI helps people across India turn live winter weather data into practical decisions—what layers to wear, how to prepare a home or trip, what health and heating precautions to take, and where to travel in winter. Built for a hackathon by two students.

- **Live app:** [https://winterwise.amplify.app](https://winterwise.amplify.app)
- **Demo video:** [https://youtu.be/LO_JkAhFPjA](https://youtu.be/LO_JkAhFPjA)
- **Code:** [https://github.com/ujjwalpatil098/WinterwiseAi](https://github.com/ujjwalpatil098/WinterwiseAi)
- **Team:** Ujjwal Jagdish Patil (cloud and backend engineer) and Vijaya Kishor Patil (project lead, frontend and UI/UX)
- Built for AWS Winter Hacks 2026.

---

## Features

- **Home (`/`)**: All-India winter overview featuring live Nashik default conditions, geolocation support, the 4 coldest and 2 warmest Indian cities from our 13-city network, quick links to every tool, and a date-based winter tip of the day.
- **Winter Weather (`/weather`)**: Live weather, feels-like temperature, 24-hour outlook, 10-day forecast, rule-based *Winter Impact Summary*, measured feels-like Cold Advisory (linking to IMD), village/taluka/city search across India, and a 13-city *Winter across India* grid.
- **Live Weather Radar (`/radar`)**: Interactive MapLibre map centered on India with RainViewer past precipitation radar (IST timestamps, playback, opacity, legend), OpenFreeMap basemap, zoom-based LGD State/District/Taluka highlighting, and point weather lookup.
- **Winter Preparation (`/preparation`)**: Rule-based clothing layers (including woollen socks for cool/cold weather), winter essentials, and a `localStorage`-persisted packing checklist for 1–14 day Indian trips.
- **Winter Lifestyle (`/lifestyle`)**: Weather-adaptive home preparation infographics, indoor comfort, daily routine, seasonal activities, energy-saving tips, and an interactive Home Readiness Checklist with animated original SVG scenes.
- **Winter Wellness (`/wellness`)**: Weather-adaptive hydration, skin care, warm meals, indoor exercise, cold safety, and indoor heating / carbon monoxide safety backed by verified NHS public health links and animated SVG scenes.
- **Winter Travel (`/travel`)**: 10 Indian winter destinations with verified Wikimedia Commons photos, a strict 3-step Trip Finder, lazy-loaded interactive destination map with live temperature pins and straight-line distance from user, slide-in detail drawer, side-by-side compare (up to 3), and packing list prefill.
- **AI Assistant (`/assistant`)**: Weather-grounded winter chat sending live current, hourly, and 7-day forecast context, with sanitized Markdown rendering, copy/regenerate/stop/new-chat controls, and dynamic topic-based follow-ups.
- **Authentication & Account (`/login`, `/account`)**: Sign up, email verification, sign in, password reset, and protected account management (saved places, travel plans, checklists, preferences, opt-in chat history, notification preferences, and "Delete my data").
- **About Us (`/about`)**: Project story, architecture transparency, data credits, and team details.

---

## Architecture & AWS Services

WinterWise AI uses a serverless AWS architecture paired with open weather and mapping APIs:

- **AWS Amplify**: Hosts and builds the React + Vite frontend at `https://winterwise.amplify.app`.
- **Amazon Cognito**: Handles user sign-up, email verification, sign-in, password reset, and JWT token issuance.
- **Amazon API Gateway (Two HTTP APIs)**:
  - **Account HTTP API** (`GET`, `PUT`, `DELETE /account`) protected by a Cognito JWT authorizer.
  - **Assistant HTTP API** (`POST /assistant`) for AI chat requests.
- **AWS Lambda (Two Python Functions)**:
  - `backend/account/handler.py` — Reads the verified user ID strictly from JWT `claims.sub`, validates input, and stores/deletes user data in DynamoDB.
  - `backend/assistant/handler.py` — Grounds chat replies in supplied Open-Meteo weather context; in the deployed environment, the assistant Lambda calls a hosted open-weight model through the **Groq API**, with the Groq API key stored only as a Lambda environment variable.
- **Amazon DynamoDB**: Stores saved places, travel plans, checklists, preferences, notification settings, and opt-in chat history keyed by `userId`.

---

## Running Locally

### Frontend

```bash
cd frontend
npm install
npm run dev
```

To lint and build for production:

```bash
cd frontend
npm run lint
npm run build
```

### Backend Unit Tests (Mocked)

```bash
cd backend/account
python -m unittest discover -v

cd ../assistant
python -m unittest discover -v
```

---

## Environment Variable Names

Do not commit secret values. Configure these environment variable names in `.env.local` (for local testing) or in AWS Amplify / AWS Lambda configuration:

**Frontend (`frontend/`)**
- `VITE_AI_API_URL`
- `VITE_COGNITO_USER_POOL_ID`
- `VITE_COGNITO_CLIENT_ID`
- `VITE_COGNITO_REGION`
- `VITE_ACCOUNT_API_URL`

**Assistant Lambda (`backend/assistant/`)**
- `GROQ_API_KEY`
- `GROQ_MODEL`
- `ALLOWED_ORIGIN`

**Account Lambda (`backend/account/`)**
- `ACCOUNT_TABLE_NAME`
- `ALLOWED_ORIGIN`

---

## Data Sources & Credits

- **Weather & Forecasts**: [Open-Meteo](https://open-meteo.com/)
- **Indian Village / Place Search & Reverse Geocoding**: [OpenStreetMap Nominatim](https://www.openstreetmap.org/copyright) (`© OpenStreetMap contributors`)
- **Precipitation Radar**: [RainViewer](https://www.rainviewer.com/api.html) (past radar frames only)
- **Vector Basemaps**: [OpenFreeMap](https://openfreemap.org/)
- **Administrative Boundaries**: LGD via India Geodata (for regional orientation only)
- **Public Health References**: [NHS Winter Health & Safety Guidance](https://www.nhs.uk/live-well/seasonal-health/keep-warm-keep-well/)
- **Destination Photos**: Verified Wikimedia Commons contributors (authors, licenses, and source links listed in `frontend/public/travel/credits.json` and shown on `/travel`)

---

## Limitations

- **Not Official Warnings or Medical Advice**: Cold advisories, lifestyle tips, and wellness guidance are general information and rule-based estimates—always check official [IMD](https://mausam.imd.gov.in/) warnings before travelling, and call **112** or seek medical care for emergencies.
- **Map Boundaries**: Basemap administrative lines are hidden and LGD overlays are community-compiled; WinterWise AI does not present an official Survey of India map.
- **Radar Scope**: RainViewer provides past precipitation radar (up to zoom level 7) and regional coverage; no colour may mean no rain or no radar coverage.
- **Notifications**: Notification preferences in `/account` are saved for future support; automated push/email notifications are not sent yet.
- **Local Fallback Mode**: When `VITE_AI_API_URL` or Cognito/Account environment variables are not configured locally, `/assistant`, `/login`, and `/account` run in a clearly labelled in-memory demo mode.

---

## AI Coding Tools Disclosure

Google Antigravity, Claude and ChatGPT were used as AI coding tools during the development of this project. The team reviewed and tested the results.
