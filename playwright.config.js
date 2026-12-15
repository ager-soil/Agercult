import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "tests/e2e",
    timeout: 90000,
    retries: 0,
    use: {
        baseURL: "http://localhost:4173/Agercult/",
        trace: "retain-on-failure",
        geolocation: { latitude: 22.5726, longitude: 88.3639 },
        permissions: ["geolocation"]
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] } }
    ],
    webServer: { command: "npm run preview -- --port 4173 --strictPort", port: 4173, reuseExistingServer: true, timeout: 60000 }
});
