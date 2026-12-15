import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url)));

// GitHub Pages project sites are served from /<repo>/. Override with BASE_PATH
// (e.g. BASE_PATH=/ for a custom domain or user site).
const base = process.env.BASE_PATH || "/Agercult/";

const CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://server.arcgisonline.com https://tile.openstreetmap.org",
    "font-src 'self' data:",
    "connect-src 'self' https://api.open-meteo.com https://archive-api.open-meteo.com https://geocoding-api.open-meteo.com https://nominatim.openstreetmap.org https://rest.isric.org https://generativelanguage.googleapis.com",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'"
].join("; ");

/** Adds a strict Content-Security-Policy to the production build only (dev needs HMR). */
const cspPlugin = () => ({
    name: "agercult-csp",
    apply: "build",
    transformIndexHtml(html) {
        return html.replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}">`);
    }
});

export default defineConfig({
    base,
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    build: {
        target: "es2022",
        chunkSizeWarningLimit: 900,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.endsWith("/locales/en-IN.json")) return "i18n-en";
                    if (id.includes("echarts") || id.includes("zrender")) return "charts";
                    if (id.includes("@fullcalendar")) return "calendar";
                    // Geoman reads the global L, so it must load after map.js sets window.L.
                    if (id.includes("leaflet-geoman")) return "geoman";
                    if (id.includes("leaflet") || id.includes("@turf")) return "map";
                }
            }
        }
    },
    plugins: [
        cspPlugin(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.svg", "icons/*.png"],
            manifest: {
                name: "AgerCult — PlotCrop",
                short_name: "AgerCult",
                description: "Farm management, crop calendars, weather-aware advice and AI crop doctor in 23 Indian languages.",
                lang: "en-IN",
                dir: "auto",
                theme_color: "#15803d",
                background_color: "#f6f8f3",
                display: "standalone",
                orientation: "any",
                start_url: base,
                scope: base,
                categories: ["productivity", "utilities", "education"],
                icons: [
                    { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
                    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
                    { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
                ],
                shortcuts: [
                    { name: "Log activity", short_name: "Log", url: `${base}#/logs` },
                    { name: "Calendar", url: `${base}#/calendar` },
                    { name: "AgerBot scan", short_name: "Scan", url: `${base}#/agerbot` }
                ]
            },
            workbox: {
                // App shell + code are precached; fonts and locale chunks are cached on first use.
                globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest}"],
                globIgnores: ["**/*-IN-*.js"],
                maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
                navigateFallback: `${base}index.html`,
                runtimeCaching: [
                    {
                        urlPattern: ({ url }) => url.pathname.endsWith(".woff2") || /-IN-[\w-]+\.js$/.test(url.pathname),
                        handler: "CacheFirst",
                        options: { cacheName: "agercult-lazy", expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 365 } }
                    },
                    {
                        urlPattern: ({ url }) => url.hostname === "server.arcgisonline.com" || url.hostname === "tile.openstreetmap.org",
                        handler: "CacheFirst",
                        options: { cacheName: "agercult-tiles", expiration: { maxEntries: 1500, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [0, 200] } }
                    },
                    {
                        urlPattern: ({ url }) => url.hostname.endsWith("open-meteo.com"),
                        handler: "NetworkFirst",
                        options: { cacheName: "agercult-weather", networkTimeoutSeconds: 8, expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 3 } }
                    }
                ]
            },
            devOptions: { enabled: false }
        })
    ],
    test: {
        include: ["tests/engine/**/*.test.js"],
        environment: "node"
    }
});
