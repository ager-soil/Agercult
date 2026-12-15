import { describe, it, expect } from "vitest";
import { CROPS, CROP_KEYS, getCrop } from "../../src/engine/crops.js";
import { dailyGdd, accumulateGdd } from "../../src/engine/gdd.js";
import { estimateStage, typicalStageDay } from "../../src/engine/stages.js";
import { generateActivities, toICS, ACTIVITY_TYPES } from "../../src/engine/calendar.js";
import { addDays, daysBetween, isValidISODate } from "../../src/engine/dates.js";
import { summarizeCycle, convertArea, costBreakdown } from "../../src/engine/yield.js";
import { textureClass } from "../../src/engine/soil.js";

const series = (start, n, tmax, tmin) => Array.from({ length: n }, (_, i) => ({ date: addDays(start, i), tmax, tmin }));

describe("dates", () => {
    it("adds days across month and year boundaries", () => {
        expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
        expect(daysBetween("2026-02-27", "2026-03-01")).toBe(2);
        expect(isValidISODate("2026-02-30")).toBe(false);
    });
});

describe("crop catalog", () => {
    it("covers all 100 playbook crops with monotonic stages", () => {
        expect(CROP_KEYS.length).toBe(100);
        for (const c of Object.values(CROPS)) {
            expect(c.stages[0].gdd).toBe(0);
            for (let i = 1; i < c.stages.length; i++) expect(c.stages[i].gdd).toBeGreaterThan(c.stages[i - 1].gdd);
            expect(c.maturityGdd).toBeGreaterThanOrEqual(c.stages.at(-1).gdd);
            expect(c.duration).toBeGreaterThan(0);
        }
    });
});

describe("gdd", () => {
    it("clamps to base and cap", () => {
        expect(dailyGdd(30, 20, 10, 35)).toBe(15);
        expect(dailyGdd(40, 20, 10, 30)).toBe(15);
        expect(dailyGdd(8, 2, 10, 30)).toBe(0);
        expect(dailyGdd(undefined, 2, 10)).toBeNull();
    });
    it("accumulates within the window only", () => {
        const days = series("2026-06-01", 10, 30, 20);
        expect(accumulateGdd(days, { base: 10, cap: 35 }, "2026-06-03", "2026-06-05")).toEqual({ total: 45, counted: 3 });
    });
});

describe("stage estimation", () => {
    const rice = getCrop("rice");
    const cycle = { sowingDate: "2026-06-01", transplantDate: "2026-06-25", method: "transplanted" };

    it("reports planned cycles", () => {
        const s = estimateStage(rice, cycle, "2026-06-20", []);
        expect(s.status).toBe("planned");
        expect(s.startsIn).toBe(5);
    });

    it("uses GDD when temperatures are available", () => {
        // 15 GDD/day from transplanting -> day 30 ≈ 465 GDD => tillering (>=250, <800)
        const days = series("2026-06-25", 40, 30, 20);
        const s = estimateStage(rice, cycle, "2026-07-25", days);
        expect(s.method).toBe("gdd");
        expect(s.stageKey).toBe("tillering");
        expect(s.nextStageKey).toBe("booting");
        expect(s.daysToNext).toBeGreaterThan(0);
    });

    it("falls back to calendar days and honours manual override", () => {
        const s = estimateStage(rice, { ...cycle, stageOverride: "flowering" }, "2026-07-25", []);
        expect(s.method).toBe("manual");
        expect(s.stageKey).toBe("flowering");
    });

    it("detects maturity", () => {
        const days = series("2026-06-25", 140, 32, 24);
        const s = estimateStage(rice, cycle, "2026-11-01", days);
        expect(s.status).toBe("mature");
        expect(s.stageKey).toBe("maturity");
    });
});

describe("crop calendar", () => {
    it("generates nursery, transplanting and harvest for rice", () => {
        const rice = getCrop("rice");
        const acts = generateActivities(rice, { sowingDate: "2026-06-01", transplantDate: "2026-06-25", method: "transplanted" });
        const types = acts.map(a => a.type);
        expect(types).toContain("nursery");
        expect(types).toContain("transplanting");
        expect(types).not.toContain("sowing");
        expect(types.at(-1)).toBe("harvest");
        expect(acts.find(a => a.type === "transplanting").dueDate).toBe("2026-06-25");
        for (const a of acts) expect(ACTIVITY_TYPES).toContain(a.type);
    });
    it("works for every crop", () => {
        for (const c of Object.values(CROPS)) {
            const acts = generateActivities(c, { sowingDate: "2026-01-01", method: c.defaultMethod });
            expect(acts.length).toBeGreaterThan(3);
            expect(acts.some(a => a.type === "harvest")).toBe(true);
            for (const a of acts) expect(isValidISODate(a.dueDate)).toBe(true);
        }
    });
    it("stage day helper", () => {
        expect(typicalStageDay(getCrop("wheat"), "flowering")).toBeGreaterThan(50);
    });
    it("exports ICS", () => {
        const ics = toICS([{ uid: "a@x", date: "2026-06-25", title: "Transplant; rice, plot 1" }]);
        expect(ics).toContain("DTSTART;VALUE=DATE:20260625");
        expect(ics).toContain("SUMMARY:Transplant\\; rice\\, plot 1");
    });
});

describe("yield", () => {
    it("summarizes cost, revenue and yield per area", () => {
        const s = summarizeCycle({
            areaSqm: 10000,
            logs: [{ type: "topDressing", cost: 2000, labourCost: 500 }, { type: "spraying", cost: 1500 }],
            harvests: [{ quantity: 40, unit: "quintal", price: 2200 }]
        });
        expect(s.totalKg).toBe(4000);
        expect(s.yieldKgPerHa).toBe(4000);
        expect(s.cost).toBe(4000);
        expect(s.revenue).toBe(88000);
        expect(s.profit).toBe(84000);
        expect(s.costPerKg).toBe(1);
        expect(costBreakdown([{ type: "spraying", cost: 10 }, { type: "spraying", labourCost: 5 }])).toEqual({ spraying: 15 });
    });
    it("converts areas", () => {
        expect(convertArea(1, "hectare", "acre")).toBeCloseTo(2.471, 3);
    });
});

describe("soil", () => {
    it("classifies textures", () => {
        expect(textureClass(40, 40, 20)).toBe("loam");
        expect(textureClass(10, 30, 60)).toBe("clay");
        expect(textureClass(90, 5, 5)).toBe("sand");
        expect(textureClass(65, 20, 15)).toBe("sandyLoam");
    });
});
