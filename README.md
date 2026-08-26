# 🌱 AgerCult

Smart agriculture platform for farmers, experts and cooperatives — profiles, crop
guidance, a farm simulation game, and Gemini-powered AI tools for pest/disease
detection and instant expert advice.

## Features

1. **Profile (Home)** — farmer profile and farm details (location, size, soil,
   irrigation, experience), editable from Settings.
2. **Crop Playbooks** — soil/climate/nutrition/management guidance for Rice,
   Wheat, Tomato, Potato and Maize, plus an "Ask AgerBot AI" box for follow-up
   questions.
3. **VirtuFarm (Farm Simulation)** — pick a crop and run a simulated growing
   season: water, fertilize and treat pests day by day, handle random weather
   events, and harvest for a yield score.
4. **AgerBot AI (Pest & Disease Detection)** — upload or capture a photo of a
   leaf/stem/fruit; Gemini Vision returns a diagnosis, severity, symptoms, and
   organic/chemical treatment recommendations. Scan history is saved per user.
5. **Expert Consultation** — instant AI chat with a Gemini-powered "AgerBot
   Expert Advisor" persona, similar to an on-demand expert consultation
   service. Conversation history is saved per user.

Each user brings their own **Gemini API key**, entered from **Settings → AI
Configuration** after logging in. The key is AES-256-GCM encrypted before
being stored and is never shown again after saving.

## Quick Start

```bash
npm run setup   # installs dependencies + creates .env with generated secrets
npm start       # starts the server on http://localhost:3000
```

Then open **http://localhost:3000** and log in with the demo account:

- Email: `demo@agriconnect.com`
- Password: `123456`

(The demo account is created automatically the first time the server runs.)

To use AgerBot AI or Expert Consultation, log in, go to **Settings → AI
Configuration**, and paste a Gemini API key from
[Google AI Studio](https://aistudio.google.com/apikey).

### Manual setup (if you don't want to use `npm run setup`)

```bash
npm install
cp .env.example .env
# edit .env and set JWT_SECRET (and optionally ENCRYPTION_SECRET) to a long random string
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
| `JWT_SECRET`         | yes      | Signs login session tokens                                  |
| `ENCRYPTION_SECRET`  | no       | Encrypts stored Gemini keys (falls back to `JWT_SECRET`)     |

Gemini API keys are **not** set via `.env` — each user adds their own from the
Settings page.

## Tech Stack

Express, SQLite (`sqlite3`), JWT auth, `multer` for image uploads, and the
Gemini REST API called directly via Node's built-in `fetch` (no SDK
dependency, requires Node 18+).

## Troubleshooting

- **"Add your Gemini API key" warning** — go to Settings → AI Configuration
  and save a key; AgerBot AI, Expert Consultation and "Ask AI" all need it.
- **Login/scan/chat suddenly logs you out** — your session token expired
  (tokens last 7 days); just log in again.
- **Database resets** — `Backend/database.sqlite` is a local SQLite file
  (gitignored); delete it to start fresh, it's recreated automatically on the
  next server start along with the demo account.

## Future features additions

1. **PlotCrop** — A graphical dashboard for farm management
2. **Multi-lingual support**
3. **Subscription (PlotCrop and Expert)**
