// End-to-end smoke test of the built app (vite preview at /Agercult/).
// External APIs are mocked so the run is deterministic and works offline.
import { test, expect } from "@playwright/test";

const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

function forecastBody(url) {
    const now = new Date();
    const past = Number(url.searchParams.get("past_days") || 0);
    const days = Array.from({ length: past + 7 }, (_, i) => iso(addDays(now, i - past)));
    const hourly = days.slice(past, past + 4).flatMap(d => Array.from({ length: 24 }, (_, h) => `${d}T${pad(h)}:00`));
    return {
        timezone: "Asia/Kolkata",
        current: { time: `${iso(now)}T${pad(now.getHours())}:00`, temperature_2m: 31, relative_humidity_2m: 72, apparent_temperature: 35, precipitation: 0, weather_code: 2, wind_speed_10m: 9, wind_direction_10m: 180, is_day: 1 },
        hourly: {
            time: hourly,
            temperature_2m: hourly.map((_, i) => 26 + (i % 24 > 6 && i % 24 < 18 ? 6 : 0)),
            relative_humidity_2m: hourly.map((_, i) => (i > 24 && i < 48 ? 95 : 65)),
            precipitation: hourly.map(() => 0), precipitation_probability: hourly.map(() => 5),
            wind_speed_10m: hourly.map(() => 8), wind_gusts_10m: hourly.map(() => 14), weather_code: hourly.map(() => 1),
            soil_moisture_0_to_1cm: hourly.map(() => 0.28), soil_moisture_3_to_9cm: hourly.map(() => 0.31), soil_temperature_6cm: hourly.map(() => 27)
        },
        daily: {
            time: days,
            weather_code: days.map(() => 2), temperature_2m_max: days.map(() => 33), temperature_2m_min: days.map(() => 24),
            precipitation_sum: days.map((_, i) => (i === past + 2 ? 80 : 0)), precipitation_probability_max: days.map(() => 20),
            wind_speed_10m_max: days.map(() => 12), wind_gusts_10m_max: days.map(() => 25), et0_fao_evapotranspiration: days.map(() => 5.5),
            sunrise: days.map(d => `${d}T05:40`), sunset: days.map(d => `${d}T17:55`), uv_index_max: days.map(() => 8)
        }
    };
}

async function mockApis(page) {
    await page.route(/api\.open-meteo\.com|archive-api\.open-meteo\.com/, route =>
        route.fulfill({ json: forecastBody(new URL(route.request().url())) }));
    await page.route(/geocoding-api\.open-meteo\.com/, route => route.fulfill({ json: { results: [{ name: "Bardhaman", latitude: 23.24, longitude: 87.86, admin1: "West Bengal", admin2: "Purba Bardhaman", country: "India" }] } }));
    await page.route(/nominatim\.openstreetmap\.org/, route => route.fulfill({ json: { display_name: "Kolkata, West Bengal, India", address: { city: "Kolkata", state_district: "Kolkata", state: "West Bengal", country: "India" } } }));
    await page.route(/rest\.isric\.org/, route => route.fulfill({ json: { properties: { layers: [
        { name: "phh2o", unit_measure: { d_factor: 10 }, depths: [{ values: { mean: 68 } }, { values: { mean: 70 } }] },
        { name: "clay", unit_measure: { d_factor: 10 }, depths: [{ values: { mean: 2200 } }] },
        { name: "sand", unit_measure: { d_factor: 10 }, depths: [{ values: { mean: 3800 } }] },
        { name: "silt", unit_measure: { d_factor: 10 }, depths: [{ values: { mean: 4000 } }] },
        { name: "soc", unit_measure: { d_factor: 10 }, depths: [{ values: { mean: 120 } }] }
    ] } } }));
    await page.route(/arcgisonline\.com|tile\.openstreetmap\.org/, route => route.fulfill({ body: PNG, contentType: "image/png" }));
    await page.route(/generativelanguage\.googleapis\.com/, route => {
        const url = route.request().url();
        if (url.includes("streamGenerateContent")) {
            const chunk = t => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\n\n`;
            return route.fulfill({ status: 200, contentType: "text/event-stream", body: chunk("**Apply potash** now ") + chunk("and keep 5 cm standing water.") });
        }
        const body = JSON.parse(route.request().postData() || "{}");
        const isVision = JSON.stringify(body).includes("inline_data");
        const text = isVision
            ? JSON.stringify({ diagnosis: "Rice blast", confidence: 87, severity: "medium", symptoms: ["Diamond-shaped lesions"], organicTreatment: ["Pseudomonas spray"], chemicalTreatment: ["Tricyclazole 75 WP"], prevention: ["Balanced nitrogen"], notes: "Common in humid weather." })
            : "OK";
        return route.fulfill({ json: { candidates: [{ content: { parts: [{ text }] } }] } });
    });
}

test.describe("AgerCult PlotCrop", () => {
    test.use({ serviceWorkers: "block" });

    test("onboarding → farm → crop → calendar → records → yield → AI → languages", async ({ page }, info) => {
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        page.on("console", m => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
        await mockApis(page);
        const mobile = info.project.name === "mobile";

        // Onboarding
        await page.goto("./");
        await expect(page.getByRole("heading", { name: "Choose your language" })).toBeVisible();
        await page.getByLabel("Your name").fill("Asha Devi");
        await page.getByRole("button", { name: "Get started" }).click();

        // Farm with device location (consent first)
        await expect(page.getByRole("heading", { name: "New farm" })).toBeVisible();
        await page.getByRole("button", { name: "Use my location" }).click();
        await page.getByRole("button", { name: "Allow" }).click();
        await expect(page.getByLabel("Village / address")).toHaveValue(/Kolkata/);
        await expect(page.getByText("Soil estimate")).toBeVisible();
        await page.getByRole("button", { name: "Use as soil type" }).click();
        await page.getByLabel("Farm name").fill("River Field");
        await page.getByLabel("Total area").fill("2");
        await page.getByRole("button", { name: "Create farm" }).click();
        await expect(page.getByRole("heading", { name: "River Field" })).toBeVisible();

        // Second farm via place search
        await page.goto("./#/farms/new");
        await page.getByPlaceholder("Search village, town or district").fill("Bard");
        await page.getByRole("button", { name: /Bardhaman/ }).click();
        await page.getByLabel("Farm name").fill("Hill Plot");
        await page.getByRole("button", { name: "Create farm" }).click();
        await expect(page.getByRole("heading", { name: "Hill Plot" })).toBeVisible();
        await page.goto("./#/farms");
        await expect(page.locator(".farm-card")).toHaveCount(2);
        await page.locator(".farm-card", { hasText: "River Field" }).getByRole("button", { name: "Make current" }).click();

        // Crop cycle: rice transplanted 40 days ago
        const farmId = await page.evaluate(async () => {
            const req = indexedDB.open("agercult");
            const db = await new Promise(r => { req.onsuccess = () => r(req.result); });
            return new Promise(r => { const q = db.transaction("farms").objectStore("farms").getAll(); q.onsuccess = () => r(q.result.find(f => f.name === "River Field").id); });
        });
        await page.goto(`./#/cycles/new?farm=${farmId}`);
        await page.getByRole("combobox", { name: "Crop", exact: true }).selectOption("rice");
        await expect(page.getByLabel("Method")).toHaveValue("transplanted");
        await page.locator('input[type="date"]').first().fill(iso(addDays(new Date(), -65)));
        await page.getByLabel("Transplanting date").fill(iso(addDays(new Date(), -40)));
        await page.getByLabel("Variety").fill("Swarna");
        await page.getByRole("button", { name: "Start crop" }).click();
        await expect(page.locator(".stage-hero .stage-ring")).toBeVisible();
        await expect(page.locator(".stage-hero h2")).toHaveText(/Tillering|Booting/);
        await expect(page.locator(".tl-stage")).toHaveCount(6);

        // Log an activity with cost
        await page.getByRole("button", { name: "Log activity" }).first().click();
        await page.locator("dialog").getByLabel("Activity").selectOption("topDressing");
        await page.locator("dialog").getByLabel("Input / product").fill("Urea");
        await page.locator("dialog").getByLabel("Input cost (₹)").fill("1800");
        await page.locator("dialog").getByRole("button", { name: "Save" }).click();
        await expect(page.getByText("Record saved")).toBeVisible();

        // Harvest
        await page.getByRole("button", { name: "Record harvest" }).click();
        await page.locator("dialog").getByLabel("Quantity", { exact: true }).fill("40");
        await page.locator("dialog").getByLabel("Price per unit (₹)").fill("2200");
        await page.locator("dialog").getByRole("button", { name: "Save" }).click();
        await expect(page.getByText("Harvest saved")).toBeVisible();

        // Calendar has generated tasks
        await page.goto("./#/calendar");
        await expect(page.locator(".fc-event, .fc-list-event").first()).toBeVisible();

        // Dashboard advisories (heavy rain mocked on day +2, fungal risk tomorrow)
        await page.goto("./#/");
        await expect(page.getByText("Heavy rain expected").first()).toBeVisible();

        // Yield charts
        await page.goto("./#/yield");
        await expect(page.locator(".chart canvas").first()).toBeVisible();
        await expect(page.locator(".kpi-value").first()).toContainText("40");

        // Records CSV export
        await page.goto("./#/logs");
        await expect(page.locator(".log-item")).toHaveCount(1);
        const csv = page.waitForEvent("download");
        await page.getByRole("button", { name: "Export CSV" }).click();
        expect((await csv).suggestedFilename()).toMatch(/\.csv$/);

        // AI: save a key, scan a photo, chat with streaming reply
        await page.goto("./#/settings?section=ai");
        await page.getByLabel("Gemini API key").fill("AIza-test-key-1234");
        await page.getByRole("button", { name: "Save key" }).click();
        await expect(page.getByText(/Key ••••1234 saved/)).toBeVisible();

        await page.goto("./#/agerbot");
        await expect(page.getByRole("heading", { level: 1, name: /AgerBot/ })).toBeVisible();
        await page.locator('input[type="file"][accept^="image"]').setInputFiles({ name: "leaf.png", mimeType: "image/png", buffer: PNG });
        await page.getByRole("button", { name: "Analyze photo" }).click();
        await expect(page.getByRole("heading", { name: "Rice blast" })).toBeVisible();

        await page.goto("./#/expert");
        await page.getByPlaceholder("Type your question…").fill("What now?");
        await page.getByRole("button", { name: "Send" }).click();
        await expect(page.locator(".bubble-assistant").last()).toContainText("keep 5 cm standing water");

        // Backup export
        await page.goto("./#/settings");
        const backup = page.waitForEvent("download");
        await page.getByRole("button", { name: "Export backup" }).click();
        expect((await backup).suggestedFilename()).toMatch(/agercult-backup-.*\.json/);

        // Languages: Hindi then Urdu (RTL)
        await page.getByRole("button", { name: "Language" }).first().click();
        await page.locator(".lang-tile", { hasText: "Hindi" }).click();
        await expect(page.locator("html")).toHaveAttribute("lang", "hi");
        await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Settings");
        await page.locator(".lang-btn").first().click();
        await page.locator(".lang-tile", { hasText: "Urdu" }).click();
        await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
        if (!mobile) await expect(page.locator(".sidenav")).toBeVisible();

        expect(errors, errors.join("\n")).toEqual([]);
    });

    test("draw a plot boundary on the map", async ({ page }) => {
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        page.on("console", m => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
        await mockApis(page);
        await page.goto("./");
        await page.getByLabel("Your name").fill("Ravi");
        await page.getByRole("button", { name: "Get started" }).click();
        await page.getByPlaceholder("Search village, town or district").fill("Bard");
        await page.getByRole("button", { name: /Bardhaman/ }).click();
        await page.getByLabel("Farm name").fill("Map Farm");
        await page.getByRole("button", { name: "Create farm" }).click();
        await expect(page.getByRole("heading", { name: "Map Farm" })).toBeVisible();

        await page.getByRole("tab", { name: "Plots & map" }).click();
        await page.locator(".leaflet-pm-icon-rectangle").click();
        const box = await page.locator(".leaflet-container").boundingBox();
        const at = f => [box.x + box.width * f, box.y + box.height * f];
        await page.mouse.click(...at(0.35));
        await page.mouse.move(...at(0.6), { steps: 5 });
        await page.mouse.click(...at(0.6));
        await page.locator("dialog input").fill("North plot");
        await page.locator("dialog").getByRole("button", { name: "OK" }).click();
        await expect(page.getByText(/Plot saved — .+ acres/)).toBeVisible();
        await expect(page.getByText("North plot")).toBeVisible();
        expect(errors, errors.join("\n")).toEqual([]);
    });
});

test("app shell loads offline after first visit (service worker)", async ({ page, context }) => {
    await page.goto("./");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await expect(page.locator("#view")).not.toBeEmpty();
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Choose your language" })).toBeVisible();
    await context.setOffline(false);
});
