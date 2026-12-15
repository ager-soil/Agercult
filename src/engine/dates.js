// Local-calendar date helpers. Dates are stored as "YYYY-MM-DD" strings so they
// never shift across time zones.

const pad = n => String(n).padStart(2, "0");

export function toISODate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(now = new Date()) {
    return toISODate(now);
}

export function parseISODate(iso) {
    const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso, days) {
    const d = parseISODate(iso);
    d.setDate(d.getDate() + Math.round(days));
    return toISODate(d);
}

export function daysBetween(fromISO, toISO) {
    const a = parseISODate(fromISO), b = parseISODate(toISO);
    return Math.round((b - a) / 86400000);
}

export function isValidISODate(iso) {
    if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    return toISODate(parseISODate(iso)) === iso;
}
