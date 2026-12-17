// Agronomy catalog for PlotCrop.
// Every playbook crop gets phenology (growing-degree-day stage thresholds),
// crop coefficients (Kc, FAO-56 style) and weather sensitivity thresholds.
// Category profiles give sensible defaults; major Indian crops override them
// with crop-specific values. Values are planning approximations, not
// variety-specific recommendations.

import { PLAYBOOK } from "../data/playbook_data.js";

// stages: [stageKey, fraction of maturity GDD at which the stage starts, Kc]
const CATEGORY = {
    cereal:     { base: 10, cap: 35, duration: 120, heatMax: 35, coldMin: 5,  sensitive: ["flowering", "booting"],
                  stages: [["germination", 0, .4], ["tillering", .12, .8], ["booting", .45, 1.15], ["flowering", .6, 1.2], ["grainFilling", .7, 1.0], ["maturity", .95, .5]] },
    pulse:      { base: 8,  cap: 32, duration: 110, heatMax: 35, coldMin: 3,  sensitive: ["flowering", "podding"],
                  stages: [["germination", 0, .4], ["vegetative", .1, .7], ["flowering", .45, 1.05], ["podding", .6, 1.0], ["maturity", .92, .4]] },
    oilseed:    { base: 8,  cap: 33, duration: 110, heatMax: 36, coldMin: 3,  sensitive: ["flowering", "podding"],
                  stages: [["germination", 0, .35], ["vegetative", .1, .7], ["flowering", .42, 1.1], ["podding", .58, 1.05], ["maturity", .92, .35]] },
    seedSpice:  { base: 6,  cap: 30, duration: 110, heatMax: 32, coldMin: 2,  sensitive: ["flowering"],
                  stages: [["germination", 0, .4], ["vegetative", .12, .75], ["flowering", .5, 1.0], ["grainFilling", .65, .9], ["maturity", .92, .4]] },
    fibre:      { base: 15.5, cap: 38, duration: 160, heatMax: 40, coldMin: 12, sensitive: ["flowering", "bollFormation"],
                  stages: [["germination", 0, .35], ["vegetative", .08, .75], ["flowering", .38, 1.15], ["bollFormation", .55, 1.2], ["maturity", .9, .7]] },
    cash:       { base: 12, cap: 38, duration: 330, heatMax: 40, coldMin: 8,  sensitive: ["tillering"],
                  stages: [["germination", 0, .4], ["tillering", .08, .8], ["grandGrowth", .3, 1.25], ["ripening", .82, .75], ["maturity", .97, .7]] },
    vegetable:  { base: 10, cap: 35, duration: 110, heatMax: 35, coldMin: 10, sensitive: ["flowering", "fruiting"],
                  stages: [["seedling", 0, .6], ["vegetative", .15, .8], ["flowering", .4, 1.05], ["fruiting", .55, 1.05], ["maturity", .9, .85]] },
    cole:       { base: 4,  cap: 28, duration: 90,  heatMax: 30, coldMin: 0,  sensitive: ["heading"],
                  stages: [["seedling", 0, .7], ["vegetative", .2, .85], ["heading", .6, 1.05], ["maturity", .92, .95]] },
    leafy:      { base: 5,  cap: 30, duration: 50,  heatMax: 32, coldMin: 1,  sensitive: [],
                  stages: [["germination", 0, .5], ["vegetative", .2, .9], ["maturity", .85, .95]] },
    root:       { base: 5,  cap: 30, duration: 90,  heatMax: 30, coldMin: 1,  sensitive: ["tuberBulking"],
                  stages: [["germination", 0, .5], ["vegetative", .15, .8], ["tuberBulking", .45, 1.05], ["maturity", .9, .9]] },
    bulb:       { base: 6,  cap: 30, duration: 120, heatMax: 35, coldMin: 1,  sensitive: ["bulbing"],
                  stages: [["seedling", 0, .7], ["vegetative", .18, .85], ["bulbing", .55, 1.05], ["maturity", .9, .75]] },
    rhizome:    { base: 12, cap: 35, duration: 240, heatMax: 37, coldMin: 10, sensitive: ["tuberBulking"],
                  stages: [["germination", 0, .5], ["vegetative", .12, .85], ["tuberBulking", .5, 1.05], ["maturity", .93, .8]] },
    fruitTree:  { base: 10, cap: 38, duration: 365, heatMax: 42, coldMin: 3,  sensitive: ["flowering"], perennial: true,
                  stages: [["vegetative", 0, .7], ["flowering", .35, .85], ["fruitDevelopment", .5, .95], ["maturity", .82, .85]] },
    plantation: { base: 12, cap: 36, duration: 365, heatMax: 38, coldMin: 8,  sensitive: ["flowering"], perennial: true,
                  stages: [["vegetative", 0, .9], ["flowering", .3, .95], ["fruitDevelopment", .45, 1.0], ["maturity", .8, .95]] },
    flower:     { base: 8, cap: 32, duration: 120, heatMax: 35, coldMin: 5, sensitive: ["flowering"],
                  stages: [["seedling", 0, .6], ["vegetative", .18, .85], ["flowering", .55, 1.05], ["maturity", .92, .8]] },
    floweringPerennial: { base: 10, cap: 35, duration: 240, heatMax: 38, coldMin: 5, sensitive: ["flowering"], perennial: true,
                  stages: [["vegetative", 0, .75], ["flowering", .4, 1.05], ["maturity", .95, .7]] },
    ornamental: { base: 10, cap: 34, duration: 365, heatMax: 38, coldMin: 8, sensitive: [], perennial: true,
                  stages: [["vegetative", 0, .75], ["maturity", .95, .7]] }
};

const CATEGORY_OF = {
    cereal: "rice wheat maize sorghum barley oats",
    pulse: "chickpea pigeonpea lentil cowpea rajma",
    oilseed: "soybean groundnut mustard sesame sunflower safflower castor linseed niger",
    seedSpice: "cumin coriander fenugreek",
    fibre: "cotton jute",
    cash: "sugarcane",
    vegetable: "tomato chilli brinjal okra cucumber pumpkin capsicum watermelon muskmelon",
    cole: "cauliflower cabbage broccoli",
    leafy: "spinach amaranth lettuce celery",
    root: "potato radish carrot beetroot turnip colocasia yam",
    bulb: "onion garlic",
    rhizome: "turmeric ginger",
    fruitTree: "banana mango guava pomegranate grapes litchi jackfruit papaya pineapple apple pear peach plum ber aonla sapota drumstick",
    plantation: "tea coffee coconut rubber cocoa arecanut cashew cardamom",
    flower: "lily marigold gerbera rose dwarfPetunia tulip",
    floweringPerennial: "aparajita nightQueen jasmine",
    ornamental: "pothos snakePlant monstera"
};

const DURATION = {
    rice: 115, wheat: 125, maize: 100, sorghum: 110, barley: 120, oats: 110,
    chickpea: 110, pigeonpea: 170, lentil: 110, cowpea: 85, rajma: 110,
    soybean: 100, groundnut: 115, mustard: 120, sesame: 90, sunflower: 95, safflower: 130, castor: 160, linseed: 130, niger: 110,
    cumin: 120, coriander: 100, fenugreek: 95, cotton: 165, jute: 120, sugarcane: 330,
    tomato: 120, chilli: 150, brinjal: 140, okra: 90, cucumber: 65, pumpkin: 110, capsicum: 130, watermelon: 90, muskmelon: 85,
    lily: 150, marigold: 75, gerbera: 150, rose: 180, dwarfPetunia: 100, aparajita: 180, nightQueen: 240, tulip: 120, jasmine: 240, pothos: 365, snakePlant: 365, monstera: 365,
    cauliflower: 90, cabbage: 90, broccoli: 85, spinach: 45, amaranth: 40, lettuce: 55, celery: 120,
    potato: 100, radish: 45, carrot: 90, beetroot: 70, turnip: 60, colocasia: 180, yam: 240,
    onion: 120, garlic: 140, turmeric: 250, ginger: 240, banana: 330, papaya: 300, pineapple: 450
};

// Crop-specific overrides: explicit GDD thresholds from the cycle start date.
const OVERRIDES = {
    rice: { base: 10, cap: 35, maturityGdd: 1750, defaultMethod: "transplanted", heatMax: 35, coldMin: 15,
            stages: [["seedling", 0, 1.05], ["tillering", 250, 1.1], ["booting", 800, 1.2], ["flowering", 1050, 1.2], ["grainFilling", 1250, 1.0], ["maturity", 1700, .9]] },
    wheat: { base: 0, cap: 30, maturityGdd: 2000, heatMax: 32, coldMin: 2,
             stages: [["germination", 0, .4], ["tillering", 350, .8], ["jointing", 750, 1.1], ["booting", 1050, 1.15], ["heading", 1200, 1.15], ["flowering", 1300, 1.15], ["grainFilling", 1450, .9], ["maturity", 1950, .4]],
             sensitive: ["flowering", "grainFilling", "heading"] },
    maize: { base: 10, cap: 30, maturityGdd: 1500, heatMax: 35, coldMin: 8,
             stages: [["germination", 0, .4], ["vegetative", 120, .8], ["flowering", 750, 1.2], ["grainFilling", 900, 1.15], ["maturity", 1450, .6]] },
    tomato: { base: 10, cap: 32, maturityGdd: 1400, defaultMethod: "transplanted", heatMax: 34, coldMin: 10, stake: true,
              stages: [["seedling", 0, .6], ["vegetative", 200, .8], ["flowering", 500, 1.15], ["fruiting", 750, 1.15], ["ripening", 1100, .9], ["maturity", 1350, .8]] },
    potato: { base: 7, cap: 29, maturityGdd: 1150, heatMax: 29, coldMin: 2,
              stages: [["emergence", 0, .5], ["vegetative", 250, .8], ["tuberInitiation", 450, 1.15], ["tuberBulking", 650, 1.15], ["maturity", 1100, .75]] },
    chickpea: { base: 5, cap: 30, maturityGdd: 1500 },
    pigeonpea: { base: 10, cap: 35, maturityGdd: 2600 },
    mustard: { base: 5, cap: 30, maturityGdd: 1450, coldMin: 3 },
    cotton: { base: 15.5, cap: 38, maturityGdd: 1800 },
    sugarcane: { base: 12, cap: 38, maturityGdd: 4300 },
    soybean: { base: 10, cap: 34, maturityGdd: 1400 },
    groundnut: { base: 10, cap: 35, maturityGdd: 1500 },
    onion: { base: 6, cap: 30, maturityGdd: 1500, defaultMethod: "transplanted" },
    chilli: { defaultMethod: "transplanted" }, brinjal: { defaultMethod: "transplanted" },
    capsicum: { defaultMethod: "transplanted" }, cauliflower: { defaultMethod: "transplanted" },
    cabbage: { defaultMethod: "transplanted" }, broccoli: { defaultMethod: "transplanted" },
    cucumber: { stake: true }, pumpkin: { stake: true }
};

// Typical net daily GDD used to convert a duration into a maturity GDD target.
function typicalDailyGdd(base) {
    return Math.max(6, 26 - base);
}

function buildCrop(key) {
    const category = Object.keys(CATEGORY_OF).find(c => CATEGORY_OF[c].split(" ").includes(key)) || "vegetable";
    const profile = CATEGORY[category];
    const o = OVERRIDES[key] || {};
    const base = o.base ?? profile.base;
    const duration = DURATION[key] ?? profile.duration;
    const maturityGdd = o.maturityGdd ?? Math.round(duration * typicalDailyGdd(base));
    let stages;
    if (o.stages) {
        stages = o.stages.map(([k, gdd, kc]) => ({ key: k, gdd, kc }));
    } else {
        stages = profile.stages.map(([k, frac, kc]) => ({ key: k, gdd: Math.round(frac * maturityGdd), kc }));
    }
    return {
        key,
        category,
        name: PLAYBOOK[key]?.name || key,
        base,
        cap: o.cap ?? profile.cap,
        duration,
        maturityGdd,
        stages,
        heatMax: o.heatMax ?? profile.heatMax,
        coldMin: o.coldMin ?? profile.coldMin,
        sensitive: o.sensitive ?? profile.sensitive,
        perennial: !!profile.perennial,
        stake: !!o.stake,
        defaultMethod: o.defaultMethod || (profile.perennial ? "perennial" : "sown")
    };
}

export const CROPS = Object.fromEntries(Object.keys(PLAYBOOK).map(k => [k, buildCrop(k)]));
export const CROP_KEYS = Object.keys(CROPS);
export const STAGE_KEYS = [...new Set(Object.values(CROPS).flatMap(c => c.stages.map(s => s.key)))];
export const CATEGORIES = Object.keys(CATEGORY);

export function getCrop(key) {
    return CROPS[key] || null;
}

export function stageKc(crop, stageKey) {
    const s = crop.stages.find(x => x.key === stageKey);
    return s ? s.kc : 1;
}
