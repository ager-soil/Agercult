// Farm intelligence: combines crop cycles, real weather and the engines into
// growth-stage estimates, advisories and persisted alerts.
import { db, getSetting, setSetting } from "../db.js";
import { getCrop } from "../engine/crops.js";
import { estimateStage, cycleStartDate } from "../engine/stages.js";
import { buildAdvisories, SEVERITY_ORDER } from "../engine/advisory.js";
import { todayISO, addDays } from "../engine/dates.js";
import { getForecast, getDailySeries } from "./weather.js";
import { notify } from "./notify.js";
import { t, translateParams } from "../i18n/index.js";

export async function stageFor(cycle, farm) {
    const crop = getCrop(cycle.crop);
    if (!crop) return null;
    let days = [];
    if (farm?.lat != null && cycle.status !== "closed") {
        try { days = (await getDailySeries(farm.lat, farm.lon, cycleStartDate(cycle))).days || []; }
        catch (e) { console.warn("Temperature history unavailable", e); }
    }
    return { crop, est: estimateStage(crop, cycle, todayISO(), days) };
}

export async function activeCycles(farmId) {
    const all = await db.cycles.where("farmId").equals(farmId).toArray();
    return all.filter(c => c.status !== "closed");
}

/** Forecast + advisories for a farm. Stores new alerts and notifies on them. */
export async function farmIntel(farm, { force = false, notifyNew = true } = {}) {
    if (!farm || farm.lat == null) return { forecast: null, advisories: [], cycles: [] };
    const forecast = await getForecast(farm.lat, farm.lon, { force });
    const cycles = await activeCycles(farm.id);
    const enriched = (await Promise.all(cycles.map(async c => {
        const s = await stageFor(c, farm);
        return s ? { id: c.id, cycle: c, crop: s.crop, stage: s.est } : null;
    }))).filter(Boolean);
    const advisories = buildAdvisories({ forecast, cycles: enriched });
    await persistAlerts(farm, advisories, notifyNew);
    return { forecast, advisories, cycles: enriched };
}

async function persistAlerts(farm, advisories, notifyNew) {
    const today = todayISO();
    const fresh = [];
    for (const a of advisories) {
        const id = `${farm.id}:${a.id}`;
        const existing = await db.alerts.get(id);
        if (!existing) {
            await db.alerts.put({ ...a, id, farmId: farm.id, read: 0, createdAt: new Date().toISOString() });
            if (a.severity !== "info") fresh.push(a);
        }
    }
    // Prune alerts for past dates (keep a week of history).
    const cutoff = addDays(today, -7);
    const old = await db.alerts.where("farmId").equals(farm.id).filter(x => x.date < cutoff).primaryKeys();
    await db.alerts.bulkDelete(old);
    if (notifyNew) {
        for (const a of fresh.slice(0, 3)) {
            await notify(`${farm.name}: ${t(`advice.${a.rule}.title`)}`, t(`advice.${a.rule}.body`, translateParams(a.params)), a.id);
        }
    }
}

export async function unreadAlertCount() {
    return db.alerts.where("read").equals(0).count();
}

export function sortAdvisories(list) {
    return [...list].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.date.localeCompare(b.date));
}

/** Notify once a day about tasks due today or overdue. */
export async function notifyDueTasks() {
    const today = todayISO();
    if ((await getSetting("taskNotifyDate")) === today) return;
    const due = await db.activities.where("dueDate").belowOrEqual(today).filter(a => a.status === "scheduled").count();
    if (due > 0) await notify(t("notify.tasksTitle"), t("notify.tasksBody", { count: due }), `tasks-${today}`);
    await setSetting("taskNotifyDate", today);
}
