// Hash router (GitHub Pages has no SPA fallback, so routes live after "#").
const ROUTES = [
    ["/", () => import("./pages/dashboard.js")],
    ["/farms", () => import("./pages/farms.js")],
    ["/farms/new", () => import("./pages/farm-form.js")],
    ["/farms/:id", () => import("./pages/farm-detail.js")],
    ["/farms/:id/edit", () => import("./pages/farm-form.js")],
    ["/cycles/new", () => import("./pages/cycle-form.js")],
    ["/cycles/:id", () => import("./pages/cycle-detail.js")],
    ["/cycles/:id/edit", () => import("./pages/cycle-form.js")],
    ["/calendar", () => import("./pages/calendar.js")],
    ["/weather", () => import("./pages/weather.js")],
    ["/logs", () => import("./pages/logs.js")],
    ["/yield", () => import("./pages/yield.js")],
    ["/report", () => import("./pages/report.js")],
    ["/agerbot", () => import("./pages/agerbot.js")],
    ["/expert", () => import("./pages/expert.js")],
    ["/playbook", () => import("./pages/playbook.js")],
    ["/playbook/:crop", () => import("./pages/playbook.js")],
    ["/settings", () => import("./pages/settings.js")]
].map(([pattern, load]) => {
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "$");
    return { pattern, re, keys, load };
});

export function parseHash() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs = ""] = raw.split("?");
    return { path: path || "/", query: Object.fromEntries(new URLSearchParams(qs)) };
}

export function match(path) {
    for (const r of ROUTES) {
        const m = path.match(r.re);
        if (m) return { route: r, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
    }
    return null;
}

export function navigate(path, { replace = false } = {}) {
    const target = `#${path}`;
    if (replace) history.replaceState(null, "", target);
    else location.hash = path;
    if (replace || location.hash === target) window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export const link = path => `#${path}`;
