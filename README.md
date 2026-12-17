# AgerCult — PlotCrop

A smart-farming web app for farmers, experts and cooperatives. It runs entirely in the browser: no server and no account. It works offline once loaded, can be installed on a phone, and is available in 23 Indian languages. It is hosted on GitHub Pages.

## What's in this release

### 1. PlotCrop (replaces VirtuFarm)

| Feature | How it works |
|---|---|
| **Multiple farms, each with its own profile** | Farms have their own area, soil, irrigation, ownership, plots, crops and records. A farm switcher sits in the top bar. |
| **Location-aware farm setup** | A consent dialog appears first. After that, the farm can be placed from the device GPS, a place search, or a tap on the map, and the address is filled in automatically. Soil texture, pH and organic carbon are estimated from ISRIC SoilGrids. Plot boundaries can be drawn on satellite imagery, and their area is calculated. |
| **Crop records and growth stage** | Each crop record holds the crop (112 crops), variety, season, method, sowing or nursery date and transplanting date. **The growth stage is estimated automatically** from growing degree days, using real temperatures since sowing from Open-Meteo history and forecast. The app also predicts the next stage and the harvest date, and the stage can be set manually instead. |
| **Crop calendars and scheduled activities** | Tasks are generated for the crop type and timed to its growth stages. The calendar has month, week and list views, and tasks can be dragged to new dates. Tasks can be marked done or skipped, exported to the phone calendar (`.ics`), and trigger reminders. |
| **Activity logs and field-operation history** | Each record holds inputs, quantities, input and labour cost, notes (voice input available) and a photo (compressed in the browser). Records can be filtered and exported to CSV. |
| **Weather-aware advice and alerts** | A rules engine reads the forecast and each crop's stage and produces advice on: heavy rain (IMD thresholds), spray windows, irrigation need (ET₀ × crop coefficient for the stage, minus rain), heat, cold and frost, fungal-disease risk, wind and lodging, and harvest timing. Alerts are stored, shown as a badge, and can be pushed as notifications. The **Explain with AgerBot** button produces an AI explanation in the user's language. |
| **Yield tracking and farm performance** | Harvests feed yield per acre, cost, revenue, profit and return on cost. Charts compare seasons, show the cost breakdown and set rainfall against yield. A printable season report can be saved as a PDF, and Indic scripts print correctly. |

### 2. Multi-language support

- **23 languages**: English plus Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu and Urdu. Every string is translated, including crop names, growth stages, activities, advice and units.
- Right-to-left layout for Urdu, Sindhi and Kashmiri.
- Bundled Noto fonts for each script (including Ol Chiki and Nastaliq), loaded only when needed.
- Dates, numbers and money are formatted with `Intl` for the chosen language.
- Voice input and the AI replies use the chosen language.
- `npm run check:i18n` makes the CI build fail if any language is missing a string or changes a `{{placeholder}}`.
- If a string is ever missing, **Settings → Translate with AI** fills it and caches the result on the device.

### Existing features, now running in the browser

- **AgerBot AI** diagnoses pests and diseases from a photo using Gemini Vision.
- **Expert chat** streams its replies and knows the farm, its crops and the current weather.
- **Crop playbook** covers 112 crops, with AI translation of the guidance and AI questions and answers.

## Architecture

```
index.html, src/main.js       app shell, hash router (GitHub Pages has no SPA fallback)
src/engine/                   pure, unit-tested logic: crops (GDD phenology, Kc), stages, calendar, advisory, yield, soil
src/services/                 Open-Meteo, Nominatim, SoilGrids, Gemini (browser), notifications, backup, PIN crypto
src/pages/, src/components/   UI (vanilla JS + a tiny XSS-safe DOM builder)
src/locales/*.json            23 language files (lazy-loaded)
src/db.js                     IndexedDB via Dexie (replaces SQLite)
```

**Data and privacy.** Farm records are stored in the browser's IndexedDB; Agercult does not currently require an application account or its own application server. Some optional features contact third-party services. For example, AgerBot can send a selected crop photo to Google's Gemini API, and Expert Chat can send farm context (such as farm name, location, coordinates, soil, crops and crop dates) when the context option is enabled. Review the relevant feature notices before sharing farm information. Moving to another device works through **Settings → Export or restore backup**. Backups are JSON files that may contain farm records and photos; they are not encrypted by the app and should be stored securely. The Gemini key is excluded from exported backups.

**Gemini key.** Each user supplies their own key under **Settings → AI configuration**. The key is kept in the browser's local storage (IndexedDB). PIN protection uses PBKDF2 and AES-GCM; without PIN protection, the key is not encrypted by this feature. The key is sent to `generativelanguage.googleapis.com` when Gemini features are used.

**Security.**
- The production build includes a Content Security Policy that restricts script sources and API connections.
- AI-generated Markdown is sanitised with DOMPurify; ordinary application values are inserted as text.
- Security is a shared responsibility: keep the browser and device updated, protect device access, use PIN protection for the Gemini key, and keep exported backups private.
- See [SECURITY.md](SECURITY.md) for vulnerability reporting and security guidance.

### Free APIs and libraries (no API keys)

| Purpose | Source |
|---|---|
| Forecast, history, soil moisture, ET₀ | [Open-Meteo](https://open-meteo.com) (CC BY 4.0) |
| Place search / reverse geocoding | Open-Meteo Geocoding, [Nominatim](https://nominatim.org) (≤1 request/second, cached) |
| Soil properties | [ISRIC SoilGrids v2](https://soilgrids.org) |
| Maps and satellite imagery | Leaflet + Geoman, OpenStreetMap, Esri World Imagery |
| Area, charts, calendar | Turf.js, Apache ECharts, FullCalendar |
| Storage, i18n, PWA | Dexie, i18next, vite-plugin-pwa (Workbox) |

## Develop

```bash
npm install
npm run dev          # http://localhost:5173/Agercult/
npm test             # engine unit tests (Vitest)
npm run check:i18n   # translation completeness
npm run build && npm run preview
npm run e2e          # Playwright smoke test against the preview build (npx playwright install chromium first)
LIVE=1 npx playwright test live --project=desktop   # optional: hit the real Open-Meteo / Nominatim / SoilGrids APIs
```

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` runs the tests, checks the translations, builds, and deploys every push to `main`.

**One-time setup (repository admin):** go to **Settings → Pages → Build and deployment → Source: GitHub Actions**. For a **private** repository, Pages requires a paid GitHub plan (Pro, Team or Enterprise).

The site is served at `https://<owner>.github.io/<repo>/`. The workflow sets the base path from the repository name automatically. For a custom domain, build with `BASE_PATH=/`.

## Notes

- Growth-stage, irrigation and alert thresholds are planning approximations, not variety-specific recommendations. Always follow local agriculture-department advice and product labels.
- The translations were produced with AI assistance. A native-speaker review is recommended before launch, especially for Bodo, Dogri, Manipuri, Santali, Kashmiri and Sanskrit.
- Bigha and katha use the West Bengal / Assam sizes.
