// Renders PWA icons from public/favicon.svg with headless Chromium (Playwright).
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const svg = readFileSync(new URL("../public/favicon.svg", import.meta.url), "utf8");
const out = p => new URL(`../public/icons/${p}`, import.meta.url).pathname;
const browser = await chromium.launch();
const page = await browser.newPage();
async function render(file, size, { maskable = false, mono = false } = {}) {
    const inner = maskable ? Math.round(size * 0.72) : size;
    const bg = maskable ? "#15803d" : "transparent";
    let art = svg;
    if (mono) art = svg.replace(/fill="url\(#g\)"/, 'fill="none"').replace(/#dcfce7|#facc15/g, "#fff");
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg}">
        <div style="width:${inner}px;height:${inner}px">${art.replace("<svg ", `<svg width="${inner}" height="${inner}" `)}</div></body></html>`);
    await page.screenshot({ path: out(file), omitBackground: !maskable });
}
await render("icon-192.png", 192);
await render("icon-512.png", 512);
await render("maskable-512.png", 512, { maskable: true });
await render("apple-touch-icon.png", 180, { maskable: true });
await render("badge-96.png", 96, { mono: true });
await browser.close();
console.log("icons written");
