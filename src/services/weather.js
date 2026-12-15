// Open-Meteo (free, no API key): forecast, recent history and agro variables.
import { cachedJson, fetchJson } from "./http.js";
import { db } from "../db.js";
import { addDays, daysBetween, todayISO } from "../engine/dates.js";

const FORECAST = "https://api.open-meteo.com/v1/forecast";
const ARCHIVE = "https://archive-api.open-meteo.com/v1/archive";
const HOUR = 3600000;

const r2 = v => Math.round(Number(v) * 100) / 100;

function zip(block, rename) {
    if (!block || !block.time) return [];
    return block.time.map((time, i) => {
        const row = { time };
        for (const [src, dst] of Object.entries(rename)) row[dst] = block[src]?.[i] ?? null;
        return row;
    });
}

export async function getForecast(lat, lon, { force = false } = {}) {
    const key = `fc:${r2(lat)},${r2(lon)}`;
    const params = new URLSearchParams({
        latitude: r2(lat), longitude: r2(lon), timezone: "auto", forecast_days: "7",
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day",
        hourly: "temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code,soil_moisture_0_to_1cm,soil_moisture_3_to_9cm,soil_temperature_6cm",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,et0_fao_evapotranspiration,sunrise,sunset,uv_index_max"
    });
    const loader = async () => {
        const raw = await fetchJson(`${FORECAST}?${params}`);
        return {
            timezone: raw.timezone,
            current: raw.current ? {
                temp: raw.current.temperature_2m, rh: raw.current.relative_humidity_2m, feels: raw.current.apparent_temperature,
                rain: raw.current.precipitation, code: raw.current.weather_code, wind: raw.current.wind_speed_10m,
                windDir: raw.current.wind_direction_10m, isDay: raw.current.is_day === 1, time: raw.current.time
            } : null,
            hourly: zip(raw.hourly, {
                temperature_2m: "temp", relative_humidity_2m: "rh", precipitation: "rain", precipitation_probability: "rainProb",
                wind_speed_10m: "wind", wind_gusts_10m: "gust", weather_code: "code", soil_moisture_0_to_1cm: "sm0",
                soil_moisture_3_to_9cm: "sm3", soil_temperature_6cm: "soilTemp"
            }),
            daily: zip(raw.daily, {
                weather_code: "code", temperature_2m_max: "tmax", temperature_2m_min: "tmin", precipitation_sum: "rain",
                precipitation_probability_max: "rainProb", wind_speed_10m_max: "windMax", wind_gusts_10m_max: "gustMax",
                et0_fao_evapotranspiration: "et0", sunrise: "sunrise", sunset: "sunset", uv_index_max: "uv"
            }).map(d => ({ ...d, date: d.time }))
        };
    };
    if (force) await db.weatherCache.delete(key);
    return cachedJson(key, HOUR, loader);
}

function dailyRows(raw) {
    return zip(raw.daily, { temperature_2m_max: "tmax", temperature_2m_min: "tmin", precipitation_sum: "rain" })
        .map(d => ({ date: d.time, tmax: d.tmax, tmin: d.tmin, rain: d.rain }));
}

/** Daily temperatures from startISO to 7 days ahead, for GDD accumulation. */
export async function getDailySeries(lat, lon, startISO) {
    const today = todayISO();
    const back = Math.max(0, daysBetween(startISO, today));
    const key = `ds:${r2(lat)},${r2(lon)}:${startISO}:${today}`;
    return cachedJson(key, 6 * HOUR, async () => {
        const common = { latitude: r2(lat), longitude: r2(lon), timezone: "auto", daily: "temperature_2m_max,temperature_2m_min,precipitation_sum" };
        if (back <= 90) {
            const raw = await fetchJson(`${FORECAST}?${new URLSearchParams({ ...common, past_days: String(Math.min(92, back + 1)), forecast_days: "7" })}`);
            return { days: dailyRows(raw) };
        }
        const archiveEnd = addDays(today, -6);
        const [arch, fc] = await Promise.all([
            fetchJson(`${ARCHIVE}?${new URLSearchParams({ ...common, start_date: startISO, end_date: archiveEnd })}`, { timeout: 25000 }),
            fetchJson(`${FORECAST}?${new URLSearchParams({ ...common, past_days: "7", forecast_days: "7" })}`)
        ]);
        const byDate = new Map(dailyRows(arch).map(d => [d.date, d]));
        for (const d of dailyRows(fc)) if (d.tmax !== null) byDate.set(d.date, d);
        return { days: [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)) };
    });
}

// WMO weather interpretation codes → translation key + Lucide icon name.
export function weatherInfo(code, isDay = true) {
    const c = Number(code);
    if (c === 0) return { key: "wx.clear", icon: isDay ? "Sun" : "Moon" };
    if (c === 1) return { key: "wx.mainlyClear", icon: isDay ? "SunMedium" : "MoonStar" };
    if (c === 2) return { key: "wx.partlyCloudy", icon: isDay ? "CloudSun" : "CloudMoon" };
    if (c === 3) return { key: "wx.overcast", icon: "Cloud" };
    if (c === 45 || c === 48) return { key: "wx.fog", icon: "CloudFog" };
    if (c >= 51 && c <= 57) return { key: "wx.drizzle", icon: "CloudDrizzle" };
    if (c === 65 || c === 67) return { key: "wx.heavyRain", icon: "CloudRainWind" };
    if (c >= 61 && c <= 67) return { key: "wx.rain", icon: "CloudRain" };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { key: "wx.snow", icon: "CloudSnow" };
    if (c >= 80 && c <= 82) return { key: "wx.showers", icon: "CloudRain" };
    if (c >= 95) return { key: "wx.thunderstorm", icon: "CloudLightning" };
    return { key: "wx.unknown", icon: "Cloud" };
}
