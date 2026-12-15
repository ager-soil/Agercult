import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/pages.css";
import "./styles/print.css";

import { registerSW } from "virtual:pwa-register";
import { initI18n, onLanguageChange, t } from "./i18n/index.js";
import { loadStore, store, on } from "./store.js";
import { getSetting } from "./db.js";
import { parseHash, match } from "./router.js";
import { renderShell, updateShellActive, refreshBadges } from "./components/shell.js";
import { mount, h } from "./ui/dom.js";
import { registerPinPrompt } from "./services/gemini.js";
import { promptDialog, toast } from "./components/feedback.js";
import { farmIntel, notifyDueTasks } from "./services/intel.js";
import { db } from "./db.js";

let cleanup = [];
let renderToken = 0;

async function applyTheme() {
    const theme = await getSetting("theme", "auto");
    const dark = theme === "dark" || (theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0f1a14" : "#15803d");
}

export async function renderRoute() {
    const token = ++renderToken;
    cleanup.forEach(fn => { try { fn(); } catch { /* ignore */ } });
    cleanup = [];
    const view = document.getElementById("view");
    const { path, query } = parseHash();

    let mod, params = {};
    if (!store.profile) {
        mod = await import("./pages/onboarding.js");
    } else {
        const found = match(path);
        if (!found) { mount(view, h("div", { class: "page" }, h("h1", {}, t("common.notFound")))); return; }
        params = found.params;
        mod = await found.route.load();
    }
    if (token !== renderToken) return;
    document.body.classList.toggle("onboarding", !store.profile);
    updateShellActive(path);

    const ctx = { params, query, onCleanup: fn => cleanup.push(fn), rerender: renderRoute };
    const swap = async () => {
        try {
            const node = await mod.render(ctx);
            if (token !== renderToken) return;
            mount(view, node);
            view.focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
            mod.afterMount?.(ctx);
        } catch (err) {
            console.error(err);
            mount(view, h("div", { class: "page" }, h("div", { class: "card error-card" }, h("h2", {}, t("common.error")), h("p", {}, String(err.message || err)))));
        }
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const vt = document.startViewTransition(swap);
        // A newer navigation may skip this transition; that is expected, not an error.
        for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) p?.catch(() => {});
    } else {
        await swap();
    }
}

async function backgroundRefresh() {
    if (!store.profile) return;
    try {
        const farms = await db.farms.toArray();
        for (const farm of farms) await farmIntel(farm, { notifyNew: true });
        await notifyDueTasks();
        refreshBadges();
    } catch (err) {
        console.warn("Background refresh failed", err);
    }
}

async function boot() {
    await initI18n();
    await loadStore();
    await applyTheme();
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
    registerPinPrompt(() => promptDialog(t("ai.enterPin"), { type: "password", placeholder: "••••" }));

    renderShell();
    document.getElementById("drawerScrim").addEventListener("click", () => document.body.classList.remove("drawer-open"));
    document.getElementById("skipLink").addEventListener("click", () => document.getElementById("view").focus());
    window.addEventListener("hashchange", renderRoute);
    onLanguageChange(() => { renderShell(); renderRoute(); });
    on("farmchange", () => { renderShell(); renderRoute(); });
    on("profilechange", () => { renderShell(); renderRoute(); });
    on("themechange", applyTheme);
    on("datachange", refreshBadges);

    window.addEventListener("offline", () => document.body.classList.add("is-offline"));
    window.addEventListener("online", () => { document.body.classList.remove("is-offline"); backgroundRefresh(); });
    if (!navigator.onLine) document.body.classList.add("is-offline");

    await renderRoute();
    document.getElementById("splash")?.remove();

    setTimeout(backgroundRefresh, 1500);
    setInterval(backgroundRefresh, 30 * 60 * 1000);

    registerSW({
        immediate: true,
        onNeedRefresh() { toast(t("app.updateReady"), "info", 8000); },
        onOfflineReady() { toast(t("app.offlineReady"), "success"); }
    });
}

boot();
