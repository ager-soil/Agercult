# 🌱 AgerCult

Smart agriculture platform for farmers, experts and cooperatives — profiles, crop
guidance, and Gemini-powered AI tools for pest/disease detection and instant expert advice.

## Features

1. **Profile (Home)** — farmer profile and farm details (location, size, soil,
   irrigation, experience), editable from Settings.
2. **Crop Playbooks** — soil/climate/nutrition/management guidance for Rice,
   Wheat, Tomato, Potato and Maize, plus an "Ask AgerBot AI" box for follow-up
   questions.
4. **AgerBot AI (Pest & Disease Detection)** — upload or capture a photo of a
   leaf/stem/fruit; Gemini Vision returns a diagnosis, severity, symptoms, and
   organic/chemical treatment recommendations. Scan history is saved per user.
5. **Expert Consultation** — instant AI chat with a Gemini-powered "AgerBot
   Expert Advisor" persona, similar to an on-demand expert consultation
   service. Conversation history is saved per user.

Each user brings their own **Gemini API key**, entered from **Settings → AI
Configuration** after logging in. The key is AES-256-GCM encrypted before
being stored and is never shown again after saving. Keep `ENCRYPTION_SECRET`
backed up securely: changing it makes previously stored keys unreadable.

## Quick Start

```bash
npm run setup   # installs dependencies + creates .env with generated secrets
npm start       # starts the server on http://localhost:3000
```

Then open **http://localhost:3000** and create a new account. New passwords must be at least 12 characters long. The application no longer creates or advertises a shared demo account.

To use AgerBot AI or Expert Consultation, log in, go to **Settings → AI
Configuration**, and paste a Gemini API key from
[Google AI Studio](https://aistudio.google.com/apikey).

### Manual setup (if you don't want to use `npm run setup`)

```bash
npm install
cp .env.example .env
# edit .env and set BOTH secrets to separate random values of at least 32 bytes
npm start
```

## Project Structure

```
Backend/
  server.js            Express app + all API routes
  db.js                SQLite connection + schema/migrations
  middleware/auth.js    JWT auth middleware
  utils/crypto.js       AES-256-GCM encrypt/decrypt for stored Gemini keys
  utils/gemini.js        Gemini REST API wrapper (text + vision)
  utils/farmEngine.js    VirtuFarm crop parameters + simulation logic
Frontend/
  index.html            App shell (auth screens + dashboard pages)
  style.css              Styling
  js/                    One file per feature (api, auth, nav, profile,
                          settings, cropPlaybook, agerbot, expert, virtufarm)
```

No build step — the frontend is plain HTML/CSS/JS served statically by
Express.

## Environment Variables (`.env`)

| Variable            | Required | Description                                              |
|----------------------|----------|------------------------------------------------------------|
| `PORT`               | no       | Server port (default `3000`)                               |
| `CORS_ORIGINS`       | no       | Comma-separated allowlist for additional frontend origins   |
| `JWT_SECRET`         | yes      | Signs short-lived login session tokens                       |
| `ENCRYPTION_SECRET`  | yes      | Separate key used to encrypt stored Gemini API keys           |

Gemini API keys are **not** set via `.env` — each user adds their own from the
Settings page.

## Tech Stack

Express, SQLite (`sqlite3`), JWT auth, `multer` for image uploads, and the
Gemini REST API called directly via Node's built-in `fetch` (no SDK
dependency, requires Node 18+).

## Troubleshooting

- **"Add your Gemini API key" warning** — go to Settings → AI Configuration
  and save a key; AgerBot AI, Expert Consultation and "Ask AI" all need it.
- **Login/scan/chat suddenly logs you out** — session tokens expire after one hour; log in again.
- **Database resets** — `Backend/database.sqlite` is a local SQLite file (gitignored); deleting it resets local user and application data.

## Security notes

- Registration roles are allowlisted and passwords require at least 12 characters.
- Login, registration and AI endpoints have request rate limits.
- CORS allows same-origin requests and explicitly configured additional origins only.
- Uploads are size-limited and checked against JPEG, PNG and WebP file signatures.
- AI-generated diagnosis text is rendered as text, not interpreted as HTML.
- Account deletion removes the account and its associated scans, chat history and farm simulation records.

## Future features additions

1. **PlotCrop** — A graphical dashboard for farm management
2. **Subscription (PlotCrop and Expert)**
