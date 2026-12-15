// Growth-stage estimation from accumulated growing degree days, with a
// calendar-day fallback when temperature history is unavailable.

import { accumulateGdd, dailyGdd } from "./gdd.js";
import { addDays, daysBetween } from "./dates.js";

export function cycleStartDate(cycle) {
    if (cycle.method === "transplanted" && cycle.transplantDate) return cycle.transplantDate;
    return cycle.sowingDate;
}

function stageIndexForGdd(crop, gdd) {
    let idx = 0;
    crop.stages.forEach((s, i) => { if (gdd >= s.gdd) idx = i; });
    return idx;
}

/**
 * @param crop   catalog entry from crops.js
 * @param cycle  { sowingDate, transplantDate?, method, stageOverride? }
 * @param today  "YYYY-MM-DD"
 * @param days   [{date, tmax, tmin}] observed + forecast daily temperatures
 */
export function estimateStage(crop, cycle, today, days = []) {
    const start = cycleStartDate(cycle);
    const elapsed = daysBetween(start, today);
    const typicalRate = crop.maturityGdd / crop.duration;

    if (elapsed < 0) {
        return { status: "planned", startsIn: -elapsed, stageIndex: -1, stageKey: null, gdd: 0, progress: 0,
                 method: "days", rate: typicalRate, nextStageKey: crop.stages[0].key, daysToNext: -elapsed,
                 expectedHarvest: addDays(start, crop.duration), elapsedDays: elapsed };
    }

    const observed = days.filter(d => d.date >= start && d.date <= today);
    const { total, counted } = accumulateGdd(observed, crop, start, today);
    const coverage = elapsed > 0 ? counted / (elapsed + 1) : 1;

    // Recent rate: average of the last 7 observed days, else upcoming forecast days.
    const recent = observed.slice(-7).map(d => dailyGdd(d.tmax, d.tmin, crop.base, crop.cap)).filter(v => v !== null);
    const upcoming = days.filter(d => d.date > today).slice(0, 7).map(d => dailyGdd(d.tmax, d.tmin, crop.base, crop.cap)).filter(v => v !== null);
    const sample = recent.length >= 3 ? recent : upcoming.length ? upcoming : [];
    const rate = sample.length ? Math.max(1, sample.reduce((a, b) => a + b, 0) / sample.length) : typicalRate;

    let gdd, method;
    if (counted > 0 && coverage >= 0.7) {
        gdd = total + Math.max(0, elapsed + 1 - counted) * rate;
        method = "gdd";
    } else {
        gdd = Math.max(0, elapsed) * typicalRate;
        method = "days";
    }

    let stageIndex = stageIndexForGdd(crop, gdd);
    if (cycle.stageOverride) {
        const forced = crop.stages.findIndex(s => s.key === cycle.stageOverride);
        if (forced >= 0) { stageIndex = forced; method = "manual"; }
    }

    const stage = crop.stages[stageIndex];
    const next = crop.stages[stageIndex + 1] || null;
    const remainingToMaturity = Math.max(0, crop.maturityGdd - gdd);
    const daysToNext = next ? Math.max(0, Math.ceil((next.gdd - gdd) / rate)) : null;

    return {
        status: gdd >= crop.maturityGdd ? "mature" : "growing",
        stageIndex,
        stageKey: stage.key,
        kc: stage.kc,
        gdd: Math.round(gdd),
        progress: Math.min(1, gdd / crop.maturityGdd),
        method,
        rate: Math.round(rate * 10) / 10,
        nextStageKey: next ? next.key : null,
        daysToNext,
        expectedHarvest: addDays(today, Math.ceil(remainingToMaturity / rate)),
        elapsedDays: elapsed
    };
}

// Typical day offset (from cycle start) at which a stage begins.
export function typicalStageDay(crop, stageKey) {
    const s = crop.stages.find(x => x.key === stageKey);
    if (!s) return null;
    return Math.round(s.gdd / (crop.maturityGdd / crop.duration));
}
