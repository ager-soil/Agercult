// Opt-in check against the real free APIs (Open-Meteo, Nominatim, SoilGrids) and the
// production CSP. Skipped by default; run with: LIVE=1 npx playwright test live --project=desktop
import { test, expect } from "@playwright/test";

test.skip(!process.env.LIVE, "set LIVE=1 to hit the real APIs");
test.use({ serviceWorkers: "block" });

test("real place search, reverse geocode, soil and weather", async ({ page }) => {
    test.setTimeout(120000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });

    await page.goto("./");
    await page.getByLabel("Your name").fill("Live Check");
    await page.getByRole("button", { name: "Get started" }).click();

    // Real GPS path (Playwright geolocation = Kolkata): Nominatim + SoilGrids.
    await page.getByRole("button", { name: "Use my location" }).click();
    await page.getByRole("button", { name: "Allow" }).click();
    await expect(page.getByLabel("Village / address")).toHaveValue(/Kolkata|West Bengal/, { timeout: 20000 });
    console.log("live: address =", await page.getByLabel("Village / address").inputValue());
    console.log("live: soil card =", await page.getByText("Soil estimate").isVisible().catch(() => false));
    await page.getByLabel("Farm name").fill("Live Farm");
    await page.getByRole("button", { name: "Create farm" }).click();
    await expect(page.getByRole("heading", { name: "Live Farm" })).toBeVisible();

    // Real Open-Meteo forecast.
    await page.goto("./#/weather");
    await expect(page.locator(".daily-row").first()).toBeVisible({ timeout: 20000 });
    expect(await page.locator(".daily-row").count()).toBeGreaterThanOrEqual(7);
    console.log("live:", await page.locator(".daily-row").first().innerText());

    // Real Open-Meteo geocoding.
    await page.goto("./#/farms/new");
    await page.getByPlaceholder("Search village, town or district").fill("Bardhaman");
    await expect(page.getByRole("button", { name: /Bardhaman|Barddhaman|Burdwan/ }).first()).toBeVisible({ timeout: 20000 });

    // SoilGrids is best effort and often slow; report rather than fail on it.
    expect(errors.filter(e => !/soilgrids|isric/i.test(e)), errors.join("\n")).toEqual([]);
});
