// Location services: device geolocation (only after explicit consent),
// Open-Meteo geocoding search and Nominatim reverse geocoding.
import { fetchJson } from "./http.js";
import { db } from "../db.js";

export function getDevicePosition() {
    return new Promise((resolve, reject) => {
        if (!("geolocation" in navigator)) return reject(Object.assign(new Error("unsupported"), { code: "UNSUPPORTED" }));
        navigator.geolocation.getCurrentPosition(
            pos => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy }),
            err => reject(Object.assign(new Error(err.message), { code: err.code === 1 ? "DENIED" : "UNAVAILABLE" })),
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
        );
    });
}

export async function searchPlaces(query, lang = "en") {
    const q = query.trim();
    if (q.length < 2) return [];
    const params = new URLSearchParams({ name: q, count: "8", language: lang, format: "json" });
    const data = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
    return (data.results || []).map(r => ({
        lat: r.latitude, lon: r.longitude, name: r.name,
        label: [r.name, r.admin2, r.admin1, r.country].filter(Boolean).join(", "),
        elevation: r.elevation
    }));
}

// Nominatim usage policy: max 1 request per second, cache results.
let lastNominatim = 0;
let chain = Promise.resolve();

export function reverseGeocode(lat, lon, lang = "en") {
    const key = `rev:${lang}:${lat.toFixed(4)},${lon.toFixed(4)}`;
    chain = chain.then(async () => {
        const cached = await db.aiCache.get(key);
        if (cached) return cached.value;
        const wait = 1100 - (Date.now() - lastNominatim);
        if (wait > 0) await new Promise(r => setTimeout(r, wait));
        lastNominatim = Date.now();
        const params = new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lon), zoom: "14", "accept-language": lang });
        const data = await fetchJson(`https://nominatim.openstreetmap.org/reverse?${params}`, { timeout: 12000 });
        const a = data.address || {};
        const value = {
            label: data.display_name || "",
            locality: a.village || a.town || a.city || a.suburb || a.hamlet || "",
            district: a.state_district || a.county || "",
            state: a.state || "",
            country: a.country || "",
            postcode: a.postcode || ""
        };
        value.short = [value.locality, value.district, value.state].filter(Boolean).join(", ") || value.label;
        await db.aiCache.put({ key, value });
        return value;
    }).catch(err => { console.warn("Reverse geocoding failed", err); return null; });
    return chain;
}
