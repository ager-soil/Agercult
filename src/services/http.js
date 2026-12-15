import { db } from "../db.js";

export class HttpError extends Error {
    constructor(message, status) { super(message); this.status = status; }
}

export async function fetchJson(url, { timeout = 15000, headers = {}, ...opts } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const res = await fetch(url, { ...opts, headers, signal: opts.signal || controller.signal });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new HttpError(data?.reason || data?.error?.message || `HTTP ${res.status}`, res.status);
        return data;
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Network-first with IndexedDB cache: returns fresh data when the cached copy
 * is older than ttlMs, and falls back to the stale copy when offline.
 */
export async function cachedJson(key, ttlMs, loader) {
    const cached = await db.weatherCache.get(key);
    if (cached && Date.now() - cached.fetchedAt < ttlMs) return { ...cached.data, fetchedAt: cached.fetchedAt, stale: false };
    try {
        const data = await loader();
        await db.weatherCache.put({ key, fetchedAt: Date.now(), data });
        return { ...data, fetchedAt: Date.now(), stale: false };
    } catch (err) {
        if (cached) return { ...cached.data, fetchedAt: cached.fetchedAt, stale: true };
        throw err;
    }
}
