import { describe, it, expect } from "vitest";
import { buildAdvisories, sprayWindow, fungalRisk, irrigationRules } from "../../src/engine/advisory.js";
import { getCrop } from "../../src/engine/crops.js";
import { addDays } from "../../src/engine/dates.js";

const NOW = new Date(2026, 6, 10, 7, 0); // 2026-07-10 07:00 local
const TODAY = "2026-07-10";

function makeForecast({ daily = {}, hourly = {} } = {}) {
    const days = Array.from({ length: 7 }, (_, i) => ({
        date: addDays(TODAY, i), tmax: 32, tmin: 24, rain: 0, rainProb: 5, windMax: 8, gustMax: 15, et0: 5,
        ...(daily[i] || {})
    }));
    const hours = [];
    for (let d = 0; d < 4; d++) {
        for (let h = 0; h < 24; h++) {
            const time = `${addDays(TODAY, d)}T${String(h).padStart(2, "0")}:00`;
            const base = { time, temp: 28, rh: 60, rain: 0, rainProb: 5, wind: 8, gust: 12 };
            const o = typeof hourly === "function" ? hourly(d, h) : {};
            hours.push({ ...base, ...o });
        }
    }
    return { daily: days, hourly: hours };
}

const riceCycle = (stageKey, kc = 1.2, progress = 0.5) => ({
    id: 1, crop: getCrop("rice"), stage: { status: progress >= 1 ? "mature" : "growing", stageKey, kc, progress }
});

describe("advisory rules", () => {
    it("flags IMD heavy and very heavy rain", () => {
        const f = makeForecast({ daily: { 1: { rain: 80 }, 2: { rain: 130 } } });
        const rules = buildAdvisories({ forecast: f, cycles: [], now: NOW }).map(a => a.rule);
        expect(rules).toContain("heavyRain");
        expect(rules).toContain("veryHeavyRain");
    });

    it("finds a calm, dry spray window in daylight", () => {
        const [a] = sprayWindow(makeForecast(), `${TODAY}T07:00`, TODAY);
        expect(a.rule).toBe("sprayWindow");
        expect(a.params.start).toBe("07:00");
    });

    it("reports no spray window when windy for 3 days", () => {
        const f = makeForecast({ hourly: () => ({ wind: 25 }) });
        expect(sprayWindow(f, `${TODAY}T07:00`, TODAY)[0].rule).toBe("noSprayWindow");
    });

    it("detects prolonged leaf wetness as fungal risk", () => {
        const f = makeForecast({ hourly: (d, h) => (d === 1 ? { rh: 95, temp: 24 } : {}) });
        const [a] = fungalRisk(f, `${TODAY}T07:00`, TODAY, [riceCycle("tillering")]);
        expect(a.rule).toBe("fungalRisk");
        expect(a.params.hours).toBe(24);
        expect(a.severity).toBe("danger");
    });

    it("recommends irrigation when crop ET exceeds rain, and skipping when rain covers it", () => {
        const dry = irrigationRules(makeForecast(), TODAY, [riceCycle("flowering")]);
        expect(dry[0].rule).toBe("irrigationNeeded");
        expect(dry[0].severity).toBe("warning");
        const wet = irrigationRules(makeForecast({ daily: { 0: { rain: 30 } } }), TODAY, [riceCycle("tillering", 1.1)]);
        expect(wet[0].rule).toBe("skipIrrigation");
    });

    it("warns of heat stress at sensitive stage and frost", () => {
        const f = makeForecast({ daily: { 1: { tmax: 37 }, 2: { tmin: 1 } } });
        const rules = buildAdvisories({ forecast: f, cycles: [riceCycle("flowering")], now: NOW });
        expect(rules.find(r => r.rule === "heatStress").params.crop).toBe("rice");
        expect(rules[0].severity).toBe("danger");
        expect(rules.map(r => r.rule)).toContain("frost");
    });

    it("suggests harvest timing for mature crops", () => {
        const dry = buildAdvisories({ forecast: makeForecast(), cycles: [riceCycle("maturity", .9, 1)], now: NOW });
        expect(dry.map(r => r.rule)).toContain("harvestWindow");
        const wet = buildAdvisories({ forecast: makeForecast({ daily: { 2: { rain: 20 } } }), cycles: [riceCycle("maturity", .9, 1)], now: NOW });
        expect(wet.map(r => r.rule)).toContain("harvestBeforeRain");
    });

    it("flags lodging risk for cereals in strong wind", () => {
        const f = makeForecast({ daily: { 1: { gustMax: 65 } } });
        const rules = buildAdvisories({ forecast: f, cycles: [riceCycle("grainFilling")], now: NOW }).map(r => r.rule);
        expect(rules).toContain("strongWind");
        expect(rules).toContain("lodgingRisk");
    });

    it("produces unique ids", () => {
        const list = buildAdvisories({ forecast: makeForecast({ daily: { 1: { rain: 80 } } }), cycles: [riceCycle("flowering")], now: NOW });
        expect(new Set(list.map(a => a.id)).size).toBe(list.length);
    });
});
