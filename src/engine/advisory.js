// Weather-aware farm advisory engine.
// Pure rules over a normalized forecast (see services/weather.js) plus the
// current stage of each active crop cycle. Each advisory carries a rule id
// and parameters; the UI turns them into translated text.
//
// forecast = {
//   daily:  [{ date, tmax, tmin, rain, rainProb, windMax, gustMax, et0 }],
//   hourly: [{ time: "YYYY-MM-DDTHH:MM", temp, rh, rain, rainProb, wind, gust }]
// }
// cycles = [{ id, crop (catalog entry), stage (estimateStage result) }]

export const SEVERITY_ORDER = { danger: 0, warning: 1, info: 2 };

const IMD_HEAVY = 64.5;        // mm/day, India Meteorological Department "heavy rain"
const IMD_VERY_HEAVY = 115.6;  // mm/day, "very heavy rain"
const SPRAY_MAX_WIND = 15;     // km/h
const SPRAY_HOURS = 4;         // consecutive suitable hours needed
const FUNGAL_RH = 90;
const FUNGAL_HOURS = 10;
const LODGING_STAGES = new Set(["heading", "flowering", "grainFilling", "maturity", "ripening", "grandGrowth"]);

function adv(rule, severity, date, params = {}, cycleId = null) {
    const scope = cycleId ? `c${cycleId}` : "farm";
    return { id: `${rule}:${scope}:${date}`, rule, severity, date, params, cycleId };
}

function upcomingDaily(forecast, today, n = 7) {
    return (forecast?.daily || []).filter(d => d.date >= today).slice(0, n);
}

function upcomingHourly(forecast, nowIso, hours = 72) {
    return (forecast?.hourly || []).filter(h => h.time >= nowIso).slice(0, hours);
}

export function rainRules(forecast, today) {
    const out = [];
    for (const d of upcomingDaily(forecast, today, 5)) {
        if (d.rain >= IMD_VERY_HEAVY) out.push(adv("veryHeavyRain", "danger", d.date, { date: d.date, mm: Math.round(d.rain) }));
        else if (d.rain >= IMD_HEAVY) out.push(adv("heavyRain", "warning", d.date, { date: d.date, mm: Math.round(d.rain) }));
    }
    return out;
}

export function sprayWindow(forecast, nowIso, today) {
    const hours = upcomingHourly(forecast, nowIso, 72);
    if (!hours.length) return [];
    const ok = (h, i) => {
        const hr = Number(h.time.slice(11, 13));
        if (hr < 6 || hr > 18) return false;
        if (h.wind >= SPRAY_MAX_WIND || (h.rain ?? 0) > 0 || (h.rainProb ?? 0) >= 40) return false;
        // Needs ~6 rain-free hours after application for the spray to dry and stay effective.
        return hours.slice(i, i + 6).every(x => (x.rain ?? 0) === 0 && (x.rainProb ?? 0) < 50);
    };
    let run = 0;
    for (let i = 0; i < hours.length; i++) {
        run = ok(hours[i], i) ? run + 1 : 0;
        if (run >= SPRAY_HOURS) {
            const start = hours[i - run + 1].time;
            // Extend the window while conditions hold.
            let j = i;
            while (j + 1 < hours.length && ok(hours[j + 1], j + 1)) j++;
            const end = hours[j].time;
            return [adv("sprayWindow", "info", start.slice(0, 10), {
                date: start.slice(0, 10), start: start.slice(11, 16), end: `${String(Number(end.slice(11, 13)) + 1).padStart(2, "0")}:00`
            })];
        }
    }
    return [adv("noSprayWindow", "warning", today, { date: today })];
}

export function temperatureRules(forecast, today, cycles) {
    const out = [];
    const days = upcomingDaily(forecast, today, 5);
    for (const d of days) {
        if (d.tmin <= 2) out.push(adv("frost", "danger", d.date, { date: d.date, temp: Math.round(d.tmin) }));
        if (d.tmax >= 42) out.push(adv("heatwave", "danger", d.date, { date: d.date, temp: Math.round(d.tmax) }));
    }
    for (const c of cycles) {
        if (!c.stage || c.stage.status === "planned") continue;
        const sensitive = c.crop.sensitive.includes(c.stage.stageKey);
        const hot = days.find(d => d.tmax >= c.crop.heatMax);
        if (hot && (sensitive || hot.tmax >= c.crop.heatMax + 3)) {
            out.push(adv("heatStress", hot.tmax >= c.crop.heatMax + 3 ? "danger" : "warning", hot.date,
                { date: hot.date, temp: Math.round(hot.tmax), crop: c.crop.key, stage: c.stage.stageKey }, c.id));
        }
        const cold = days.find(d => d.tmin < c.crop.coldMin && d.tmin > 2);
        if (cold) {
            out.push(adv("coldStress", sensitive ? "warning" : "info", cold.date,
                { date: cold.date, temp: Math.round(cold.tmin), crop: c.crop.key, stage: c.stage.stageKey }, c.id));
        }
    }
    return out;
}

export function irrigationRules(forecast, today, cycles) {
    const out = [];
    const days = upcomingDaily(forecast, today, 3);
    if (days.length < 2) return out;
    const et0 = days.reduce((s, d) => s + (d.et0 || 0), 0);
    const rain = days.reduce((s, d) => s + (d.rain || 0), 0);
    const effectiveRain = rain * 0.8;
    for (const c of cycles) {
        if (!c.stage || c.stage.status !== "growing") continue;
        const cropEt = et0 * (c.stage.kc ?? 1);
        const deficit = cropEt - effectiveRain;
        const params = { crop: c.crop.key, stage: c.stage.stageKey, mm: Math.round(Math.abs(deficit)), et: Math.round(cropEt), rain: Math.round(rain) };
        if (deficit >= 12) out.push(adv("irrigationNeeded", c.crop.sensitive.includes(c.stage.stageKey) ? "warning" : "info", today, params, c.id));
        else if (rain >= 10 && deficit <= 0) out.push(adv("skipIrrigation", "info", today, params, c.id));
    }
    return out;
}

export function fungalRisk(forecast, nowIso, today, cycles) {
    if (!cycles.some(c => c.stage && c.stage.status !== "planned")) return [];
    const hours = upcomingHourly(forecast, nowIso, 72);
    let run = 0, best = 0, bestStart = null, runStart = null;
    for (const h of hours) {
        const wet = h.rh >= FUNGAL_RH && h.temp >= 15 && h.temp <= 30;
        if (wet) { if (!run) runStart = h.time; run++; } else run = 0;
        if (run > best) { best = run; bestStart = runStart; }
    }
    if (best < FUNGAL_HOURS) return [];
    const date = bestStart.slice(0, 10);
    return [adv("fungalRisk", best >= 18 ? "danger" : "warning", date, { date, hours: best })];
}

export function windRules(forecast, today, cycles) {
    const out = [];
    for (const d of upcomingDaily(forecast, today, 3)) {
        const gust = d.gustMax ?? d.windMax;
        if (gust >= 50) {
            out.push(adv("strongWind", gust >= 70 ? "danger" : "warning", d.date, { date: d.date, kmh: Math.round(gust) }));
            for (const c of cycles) {
                if (c.stage && LODGING_STAGES.has(c.stage.stageKey) && ["cereal", "cash", "fruitTree"].includes(c.crop.category)) {
                    out.push(adv("lodgingRisk", "warning", d.date, { date: d.date, crop: c.crop.key, kmh: Math.round(gust) }, c.id));
                }
            }
            break;
        }
    }
    return out;
}

export function harvestRules(forecast, today, cycles) {
    const out = [];
    const days = upcomingDaily(forecast, today, 4);
    for (const c of cycles) {
        if (!c.stage || c.stage.progress < 0.95) continue;
        const wetDay = days.find(d => d.rain >= 5);
        if (!wetDay) out.push(adv("harvestWindow", "info", today, { crop: c.crop.key, date: today }, c.id));
        else out.push(adv("harvestBeforeRain", "warning", wetDay.date, { crop: c.crop.key, date: wetDay.date }, c.id));
    }
    return out;
}

export function buildAdvisories({ forecast, cycles = [], now = new Date() }) {
    if (!forecast || !forecast.daily?.length) return [];
    const pad = n => String(n).padStart(2, "0");
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const nowIso = `${today}T${pad(now.getHours())}:00`;
    const all = [
        ...rainRules(forecast, today),
        ...temperatureRules(forecast, today, cycles),
        ...irrigationRules(forecast, today, cycles),
        ...fungalRisk(forecast, nowIso, today, cycles),
        ...windRules(forecast, today, cycles),
        ...harvestRules(forecast, today, cycles),
        ...sprayWindow(forecast, nowIso, today)
    ];
    const seen = new Set();
    return all
        .filter(a => (seen.has(a.id) ? false : seen.add(a.id)))
        .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.date.localeCompare(b.date));
}
