// App chrome: top bar (brand, farm switcher, language, theme, alerts),
// side navigation (desktop / drawer) and bottom navigation (mobile).
import { h, icon, mount, options } from "../ui/dom.js";
import { t, LANGUAGES, getLanguage, setLanguage } from "../i18n/index.js";
import { db, getSetting, setSetting } from "../db.js";
import { store, setCurrentFarm, emit } from "../store.js";
import { link, navigate } from "../router.js";
import { openModal } from "./feedback.js";
import { unreadAlertCount } from "../services/intel.js";

const NAV = [
    { group: "nav.groupPlotCrop", items: [
        { path: "/", icon: "House", key: "nav.dashboard" },
        { path: "/farms", icon: "Tractor", key: "nav.farms" },
        { path: "/calendar", icon: "CalendarDays", key: "nav.calendar" },
        { path: "/weather", icon: "CloudSun", key: "nav.weather" },
        { path: "/logs", icon: "ClipboardList", key: "nav.logs" },
        { path: "/yield", icon: "ChartColumn", key: "nav.yield" }
    ] },
    { group: "nav.groupKnowledge", items: [
        { path: "/playbook", icon: "BookOpen", key: "nav.playbook" }
    ] },
    { group: "nav.groupAi", items: [
        { path: "/agerbot", icon: "ScanLine", key: "nav.agerbot" },
        { path: "/expert", icon: "MessagesSquare", key: "nav.expert" }
    ] }
];
const BOTTOM = ["/", "/farms", "/calendar", "/playbook"];

export function openLanguagePicker() {
    return openModal({
        title: t("settings.language"),
        wide: true,
        build: close => h("div", { class: "lang-grid" }, LANGUAGES.map(([code, native, english]) =>
            h("button", {
                type: "button", class: `lang-tile ${code === getLanguage() ? "active" : ""}`, lang: code.split("-")[0],
                onclick: async () => { close(); await setLanguage(code); }
            }, h("strong", {}, native), h("small", {}, english))))
    });
}

function brand() {
    return h("a", { href: link("/"), class: "brand" },
        h("span", { class: "brand-logo" }, icon("Sprout", { size: 22 })),
        h("span", { class: "brand-text" }, "AgerCult"));
}

async function farmSwitcher() {
    const farms = await db.farms.orderBy("createdAt").toArray();
    if (!farms.length) return h("a", { href: link("/farms/new"), class: "btn btn-sm btn-primary" }, icon("Plus", { size: 16 }), t("farm.add"));
    const sel = h("select", { class: "farm-select", "aria-label": t("farm.switch"), onchange: e => setCurrentFarm(Number(e.target.value)) },
        options(farms.map(f => [f.id, f.name]), store.farmId));
    return h("div", { class: "farm-switch" }, icon("MapPin", { size: 16 }), sel);
}

export async function renderShell() {
    const top = document.getElementById("topbar");
    const side = document.getElementById("sidenav");
    const bottom = document.getElementById("bottomnav");
    document.getElementById("skipLink").textContent = t("app.skip");
    if (!store.profile) { top.replaceChildren(); side.replaceChildren(); bottom.replaceChildren(); return; }

    const theme = await getSetting("theme", "auto");
    const nextTheme = { auto: "light", light: "dark", dark: "auto" }[theme];
    mount(top,
        h("button", { class: "icon-btn only-mobile", "aria-label": t("nav.menu"), onclick: () => document.body.classList.toggle("drawer-open") }, icon("Menu")),
        brand(),
        h("div", { class: "topbar-center" }, await farmSwitcher()),
        h("div", { class: "topbar-actions" },
            h("span", { class: "offline-pill", title: t("app.offline") }, icon("WifiOff", { size: 16 }), h("span", { class: "hide-sm" }, t("app.offline"))),
            h("button", { class: "icon-btn lang-btn", "aria-label": t("settings.language"), title: t("settings.language"), onclick: openLanguagePicker }, icon("Languages")),
            h("button", {
                class: "icon-btn", "aria-label": t(`settings.theme_${theme}`), title: t(`settings.theme_${theme}`),
                onclick: async () => { await setSetting("theme", nextTheme); emit("themechange"); renderShell(); }
            }, icon(theme === "dark" ? "Moon" : theme === "light" ? "Sun" : "SunMedium")),
            h("a", { class: "icon-btn bell", href: link("/weather"), "aria-label": t("nav.alerts"), title: t("nav.alerts") }, icon("Bell"), h("span", { class: "badge", id: "alertBadge", hidden: true }))
        ));

    mount(side,
        h("div", { class: "sidenav-head only-mobile" }, brand(), h("button", { class: "icon-btn", "aria-label": t("common.close"), onclick: () => document.body.classList.remove("drawer-open") }, icon("X"))),
        NAV.map(g => h("div", { class: "nav-group" },
            h("div", { class: "nav-group-title" }, `${t(g.group)}${g.group === "nav.groupAi" ? " (Coming Soon)" : ""}`),
            g.items.map(it => h("a", { href: link(it.path), class: "nav-link", dataset: { path: it.path }, onclick: () => document.body.classList.remove("drawer-open") },
                icon(it.icon), h("span", {}, t(it.key)))))),
        h("div", { class: "sidenav-foot" },
            h("div", { class: "sidenav-profile" },
                h("div", { class: "avatar" }, (store.profile.name || "?").trim().charAt(0).toUpperCase()),
                h("div", { class: "sidenav-profile-info" }, h("strong", {}, store.profile.name), h("small", {}, t(`roles.${store.profile.role || "farmer"}`)))),
            h("a", {
                href: link("/settings"), class: "sidenav-settings-link", "aria-label": t("nav.settings"),
                onclick: () => document.body.classList.remove("drawer-open")
            }, icon("Settings"), h("span", {}, t("nav.settings")))));

    const flat = NAV.flatMap(g => g.items);
    mount(bottom,
        BOTTOM.map(p => flat.find(i => i.path === p)).map(it =>
            h("a", { href: link(it.path), class: "bottom-link", dataset: { path: it.path } }, icon(it.icon), h("span", {}, it.path === "/playbook" ? t(it.key).replace(/^Crop\s+/i, "") : t(it.key)))),
        h("button", { class: "bottom-link", type: "button", onclick: () => document.body.classList.add("drawer-open") }, icon("Menu"), h("span", {}, t("nav.more"))));

    updateShellActive(location.hash.replace(/^#/, "").split("?")[0] || "/");
    refreshBadges();
}

export function updateShellActive(path) {
    const section = "/" + (path.split("/")[1] || "");
    const resolved = section === "/cycles" ? "/farms" : section === "/report" ? "/yield" : section;
    document.querySelectorAll("[data-path]").forEach(a => a.classList.toggle("active", a.dataset.path === resolved));
}

export async function refreshBadges() {
    const badge = document.getElementById("alertBadge");
    if (!badge) return;
    const n = await unreadAlertCount();
    badge.hidden = n === 0;
    badge.textContent = n > 9 ? "9+" : String(n);
}

export { navigate };
