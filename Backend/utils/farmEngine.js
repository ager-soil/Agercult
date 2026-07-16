const CROPS = {
    rice: { name: "Rice", growthDays: 16, waterDecay: 18, fertilizerDecay: 10, pestRisk: 0.25 },
    wheat: { name: "Wheat", growthDays: 14, waterDecay: 12, fertilizerDecay: 10, pestRisk: 0.15 },
    tomato: { name: "Tomato", growthDays: 18, waterDecay: 14, fertilizerDecay: 12, pestRisk: 0.30 },
    potato: { name: "Potato", growthDays: 15, waterDecay: 12, fertilizerDecay: 10, pestRisk: 0.20 },
    maize: { name: "Maize", growthDays: 17, waterDecay: 14, fertilizerDecay: 11, pestRisk: 0.22 }
};

const WEATHER_OPTIONS = [
    { type: "sunny", weight: 30 },
    { type: "cloudy", weight: 20 },
    { type: "rainy", weight: 20 },
    { type: "drought", weight: 12 },
    { type: "storm", weight: 10 },
    { type: "pest_outbreak", weight: 8 }
];

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rollWeather() {
    const total = WEATHER_OPTIONS.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * total;

    for (const option of WEATHER_OPTIONS) {
        if (roll < option.weight) return option.type;
        roll -= option.weight;
    }

    return "sunny";
}

function getCropConfig(crop) {
    return CROPS[crop] || null;
}

function growthStageFor(day, growthDays) {
    const ratio = day / growthDays;

    if (ratio >= 1) return "mature";
    if (ratio >= 0.8) return "maturing";
    if (ratio >= 0.55) return "flowering";
    if (ratio >= 0.25) return "vegetative";
    return "seedling";
}

function applyAction(sim, action) {

    const config = getCropConfig(sim.crop);
    let water_level = sim.water_level;
    let fertilizer_level = sim.fertilizer_level;
    let pest_level = sim.pest_level;

    if (action === "water") {
        water_level = clamp(water_level + 30, 0, 100);
        return { water_level, message: "You irrigated the field." };
    }

    if (action === "fertilize") {
        fertilizer_level = clamp(fertilizer_level + 30, 0, 100);
        return { fertilizer_level, message: "You applied fertilizer." };
    }

    if (action === "treatPest") {
        pest_level = clamp(pest_level - 40, 0, 100);
        return { pest_level, message: "You treated the crop for pests." };
    }

    throw new Error("Unknown action: " + action);
}

function advanceDay(sim) {

    const config = getCropConfig(sim.crop);
    if (!config) throw new Error("Unknown crop: " + sim.crop);

    const day = sim.day + 1;
    const weather = rollWeather();

    let waterDelta = -config.waterDecay;
    let fertilizerDelta = -config.fertilizerDecay;
    let pestDelta = Math.random() < config.pestRisk ? randInt(8, 20) : -5;
    let healthDelta = 0;

    const events = [`Weather: ${weather}.`];

    if (weather === "rainy") {
        waterDelta += 25;
        events.push("Rain topped up soil moisture.");
    } else if (weather === "drought") {
        waterDelta -= 15;
        events.push("Drought dried the soil faster than usual.");
    } else if (weather === "storm") {
        healthDelta -= 10;
        events.push("A storm stressed the crop.");
    } else if (weather === "pest_outbreak") {
        pestDelta += 15;
        events.push("A pest outbreak appeared in the field!");
    }

    const water_level = clamp(sim.water_level + waterDelta, 0, 100);
    const fertilizer_level = clamp(sim.fertilizer_level + fertilizerDelta, 0, 100);
    const pest_level = clamp(sim.pest_level + pestDelta, 0, 100);

    if (water_level < 30) {
        healthDelta -= 8;
        events.push("Water stress is hurting the crop.");
    }
    if (water_level > 92) {
        healthDelta -= 3;
        events.push("Overwatering is a slight concern.");
    }
    if (fertilizer_level < 20) {
        healthDelta -= 5;
        events.push("Low soil nutrients are slowing growth.");
    }
    if (pest_level > 50) {
        healthDelta -= 10;
        events.push("Pests are damaging the crop — treat soon.");
    }
    if (water_level >= 50 && water_level <= 85 && fertilizer_level > 40 && pest_level < 30) {
        healthDelta += 4;
        events.push("Good management is paying off.");
    }

    const health = clamp(sim.health + healthDelta, 0, 100);
    const growth_stage = growthStageFor(day, config.growthDays);
    const status = health <= 0 ? "failed" : (growth_stage === "mature" ? "ready" : "growing");

    return {
        day,
        weather,
        water_level,
        fertilizer_level,
        pest_level,
        health,
        growth_stage,
        status,
        message: events.join(" ")
    };
}

function harvest(sim) {

    const config = getCropConfig(sim.crop);
    if (!config) throw new Error("Unknown crop: " + sim.crop);

    const pestPenalty = sim.pest_level * 0.3;
    const maturityBonus = sim.day >= config.growthDays ? 10 : 0;
    const luck = randInt(-5, 5);

    const yield_score = Math.round(
        clamp(sim.health - pestPenalty + maturityBonus + luck, 0, 100)
    );

    return { yield_score, status: "harvested" };
}

module.exports = {
    CROPS,
    getCropConfig,
    growthStageFor,
    applyAction,
    advanceDay,
    harvest
};
