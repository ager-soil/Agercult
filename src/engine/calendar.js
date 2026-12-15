// Crop calendar: generates scheduled farming activities from category
// templates relative to the cycle start (sowing or transplanting date).

import { addDays } from "./dates.js";
import { cycleStartDate, typicalStageDay } from "./stages.js";

export const ACTIVITY_TYPES = [
    "landPrep", "nursery", "seedTreatment", "sowing", "transplanting", "basalFertilizer", "topDressing",
    "irrigation", "weeding", "pestScouting", "spraying", "earthingUp", "staking", "thinning", "pruning",
    "mulching", "manure", "harvest", "soilTest", "marketing", "other"
];

// t: activity type; d: day offset; s: stage key (+ o offset); every/from: recurring
const TEMPLATES = {
    cereal: [
        { t: "landPrep", d: -10 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 },
        { t: "weeding", d: 20 }, { t: "topDressing", s: "tillering", o: 5 }, { t: "irrigation", s: "tillering" },
        { t: "weeding", d: 40 }, { t: "topDressing", s: "booting" }, { t: "irrigation", s: "flowering" },
        { t: "irrigation", s: "grainFilling" }, { t: "pestScouting", every: 14, from: 14 }, { t: "harvest", s: "maturity", o: 5 }
    ],
    pulse: [
        { t: "landPrep", d: -7 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 25 },
        { t: "irrigation", s: "flowering" }, { t: "irrigation", s: "podding" }, { t: "pestScouting", every: 14, from: 14 },
        { t: "harvest", s: "maturity", o: 5 }
    ],
    vegetable: [
        { t: "landPrep", d: -7 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 20 },
        { t: "staking", d: 25, stakeOnly: true }, { t: "topDressing", d: 30 }, { t: "topDressing", s: "flowering" },
        { t: "weeding", d: 45 }, { t: "irrigation", s: "fruiting" }, { t: "pestScouting", every: 10, from: 10 },
        { t: "harvest", s: "maturity" }
    ],
    cole: [
        { t: "landPrep", d: -7 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 20 },
        { t: "topDressing", d: 30 }, { t: "earthingUp", d: 30 }, { t: "irrigation", s: "heading" },
        { t: "pestScouting", every: 10, from: 10 }, { t: "harvest", s: "maturity" }
    ],
    leafy: [
        { t: "landPrep", d: -5 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 15 },
        { t: "topDressing", d: 20 }, { t: "harvest", s: "maturity" }
    ],
    root: [
        { t: "landPrep", d: -7 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 20 },
        { t: "earthingUp", d: 28 }, { t: "topDressing", d: 30 }, { t: "irrigation", s: "tuberBulking" },
        { t: "pestScouting", every: 14, from: 14 }, { t: "harvest", s: "maturity", o: 5 }
    ],
    bulb: [
        { t: "landPrep", d: -7 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 20 },
        { t: "topDressing", d: 30 }, { t: "topDressing", d: 45 }, { t: "weeding", d: 45 }, { t: "irrigation", s: "bulbing" },
        { t: "pestScouting", every: 14, from: 14 }, { t: "harvest", s: "maturity", o: 5 }
    ],
    fibre: [
        { t: "landPrep", d: -10 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "thinning", d: 20 },
        { t: "weeding", d: 25 }, { t: "topDressing", d: 30 }, { t: "earthingUp", d: 45 }, { t: "topDressing", d: 60 },
        { t: "irrigation", s: "flowering" }, { t: "pestScouting", every: 14, from: 14 }, { t: "harvest", s: "maturity" }
    ],
    cash: [
        { t: "landPrep", d: -15 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "weeding", d: 30 },
        { t: "topDressing", d: 45 }, { t: "topDressing", d: 90 }, { t: "earthingUp", d: 90 }, { t: "earthingUp", d: 120 },
        { t: "irrigation", s: "grandGrowth" }, { t: "pestScouting", every: 30, from: 30 }, { t: "harvest", s: "maturity" }
    ],
    rhizome: [
        { t: "landPrep", d: -10 }, { t: "establish", d: 0 }, { t: "basalFertilizer", d: 0 }, { t: "mulching", d: 3 },
        { t: "weeding", d: 45 }, { t: "topDressing", d: 45 }, { t: "earthingUp", d: 60 }, { t: "weeding", d: 90 },
        { t: "topDressing", d: 90 }, { t: "pestScouting", every: 30, from: 30 }, { t: "harvest", s: "maturity", o: 10 }
    ],
    perennial: [
        { t: "manure", d: 0 }, { t: "pruning", d: 15 }, { t: "irrigation", s: "flowering" },
        { t: "topDressing", s: "flowering" }, { t: "spraying", s: "fruitDevelopment" },
        { t: "pestScouting", every: 30, from: 30 }, { t: "harvest", s: "maturity" }
    ]
};

const TEMPLATE_FOR = {
    cereal: "cereal", pulse: "pulse", oilseed: "pulse", seedSpice: "pulse", fibre: "fibre", cash: "cash",
    vegetable: "vegetable", cole: "cole", leafy: "leafy", root: "root", bulb: "bulb", rhizome: "rhizome",
    fruitTree: "perennial", plantation: "perennial"
};

export function generateActivities(crop, cycle) {
    const start = cycleStartDate(cycle);
    const method = cycle.method || crop.defaultMethod;
    const template = TEMPLATES[TEMPLATE_FOR[crop.category]] || TEMPLATES.vegetable;
    const harvestDay = typicalStageDay(crop, "maturity") ?? crop.duration;
    const items = [];

    const push = (type, day, stage) => items.push({
        type, dueDate: addDays(start, day), stage: stage || null, status: "scheduled", source: "template"
    });

    // Rice-style crops raised in a nursery before transplanting.
    if (method === "transplanted") push("nursery", crop.category === "bulb" ? -45 : crop.key === "rice" ? -25 : -30);
    if (method === "sown" && ["cereal", "pulse", "oilseed", "seedSpice"].includes(crop.category)) push("seedTreatment", -1);

    for (const step of template) {
        if (step.stakeOnly && !crop.stake) continue;
        if (step.every) {
            for (let d = step.from; d < harvestDay; d += step.every) push(step.t, d);
            continue;
        }
        const type = step.t === "establish" ? (method === "transplanted" ? "transplanting" : "sowing") : step.t;
        if (step.s) {
            const sd = typicalStageDay(crop, step.s);
            if (sd === null) continue;
            push(type, sd + (step.o || 0), step.s);
        } else {
            push(type, step.d);
        }
    }
    // Perennial "season" cycles start mid-life: no sowing/transplanting step is added by the template.
    return items.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

// Minimal RFC 5545 export so tasks can be added to phone calendars.
export function toICS(events, { prodId = "-//AgerCult//PlotCrop//EN" } = {}) {
    const esc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:${prodId}`, "CALSCALE:GREGORIAN"];
    for (const e of events) {
        const d = e.date.replace(/-/g, "");
        const next = addDays(e.date, 1).replace(/-/g, "");
        lines.push("BEGIN:VEVENT", `UID:${e.uid}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
            `SUMMARY:${esc(e.title)}`, ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []), "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
}
