#!/usr/bin/env node
// Verifies translations:
//  1. every key the code uses (static t("...") calls and dynamic families
//     generated from the engines) exists in en-IN.json;
//  2. every locale has exactly the English key set, non-empty strings and the
//     same {{placeholders}}.
// Usage: node scripts/check-i18n.mjs [--allow-missing]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const allowMissing = process.argv.includes("--allow-missing");
const { CROP_KEYS, STAGE_KEYS, CATEGORIES } = await import(join(root, "src/engine/crops.js"));
const { ACTIVITY_TYPES } = await import(join(root, "src/engine/calendar.js"));
const { TEXTURE_KEYS } = await import(join(root, "src/engine/soil.js"));
const { AREA_UNITS, QTY_UNITS } = await import(join(root, "src/engine/yield.js"));

const flatten = (obj, prefix = "", out = {}) => {
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object") flatten(v, key, out); else out[key] = v;
    }
    return out;
};
const placeholders = s => [...String(s).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map(m => m[1]).sort().join(",");

const localesDir = join(root, "src/locales");
const en = flatten(JSON.parse(readFileSync(join(localesDir, "en-IN.json"), "utf8")));
const errors = [];

// ---- 1. keys used by the code ----
const walk = dir => readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : [];
});
const used = new Set();
for (const file of walk(join(root, "src"))) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) used.add(m[1]);
}
const RULES = ["veryHeavyRain", "heavyRain", "sprayWindow", "noSprayWindow", "frost", "heatwave", "heatStress", "coldStress",
    "irrigationNeeded", "skipIrrigation", "fungalRisk", "strongWind", "lodgingRisk", "harvestWindow", "harvestBeforeRain"];
const families = {
    crops: CROP_KEYS, stages: STAGE_KEYS, category: CATEGORIES, activity: ACTIVITY_TYPES, soil: TEXTURE_KEYS,
    units: [...Object.keys(AREA_UNITS), ...Object.keys(QTY_UNITS), "g", "l", "ml", "bag", "packet", "hour", "unit"],
    severity: ["danger", "warning", "info"], roles: ["farmer", "expert", "cooperative"],
    season: ["kharif", "rabi", "zaid", "perennial"], method: ["sown", "transplanted", "perennial"],
    irrigation: ["rainfed", "canal", "borewell", "openWell", "drip", "sprinkler", "pond", "river"],
    ownership: ["owned", "leased", "shared", "community"], farmTabs: ["overview", "plots", "crops", "history"],
    wx: ["clear", "mainlyClear", "partlyCloudy", "overcast", "fog", "drizzle", "rain", "heavyRain", "snow", "showers", "thunderstorm", "unknown"],
    credits: ["weather", "maps", "imagery", "soil", "ai"], playbook: ["soil", "climate", "nutrition", "management"]
};
for (const [ns, keys] of Object.entries(families)) for (const k of keys) used.add(`${ns}.${k}`);
for (const r of RULES) { used.add(`advice.${r}.title`); used.add(`advice.${r}.body`); }
for (const k of ["strongAcid", "acidic", "neutral", "alkaline", "strongAlkaline"]) used.add(`soil.ph_${k}`);
for (const k of ["gdd", "days", "manual"]) used.add(`cycle.method_${k}`);
for (const k of ["none", "low", "medium", "high"]) used.add(`agerbot.sev_${k}`);
for (const k of ["scheduled", "done", "skipped"]) used.add(`task.status_${k}`);
for (const k of ["granted", "denied", "default", "unsupported"]) used.add(`notify.perm_${k}`);
for (const k of ["auto", "light", "dark"]) used.add(`settings.theme_${k}`);
for (const k of ["farm", "all"]) used.add(`calendar.scope_${k}`);
for (const k of ["morning", "afternoon", "evening"]) used.add(`dash.${k}`);
for (const k of ["s1", "s2", "s3", "s4"]) used.add(`expert.${k}`);
for (const k of ["f1", "f2", "f3", "f4"]) used.add(`onboarding.${k}`);
for (const k of ["groupPlotCrop", "groupAi", "groupKnowledge", "dashboard", "farms", "calendar", "weather", "logs", "yield", "agerbot", "expert", "playbook", "settings"]) used.add(`nav.${k}`);

for (const key of used) if (!(key in en)) errors.push(`en-IN: missing key used by code: ${key}`);

// ---- 2. locales ----
const files = readdirSync(localesDir).filter(f => f.endsWith(".json") && f !== "en-IN.json");
const summary = [];
for (const file of files) {
    const code = file.replace(".json", "");
    let data;
    try { data = flatten(JSON.parse(readFileSync(join(localesDir, file), "utf8"))); }
    catch (e) { errors.push(`${code}: invalid JSON (${e.message})`); continue; }
    let missing = 0, bad = 0;
    for (const [key, value] of Object.entries(en)) {
        if (!(key in data)) { missing++; if (!allowMissing) errors.push(`${code}: missing ${key}`); continue; }
        if (typeof data[key] !== "string" || !data[key].trim()) { bad++; errors.push(`${code}: empty ${key}`); continue; }
        if (placeholders(data[key]) !== placeholders(value)) { bad++; errors.push(`${code}: placeholder mismatch in ${key}: "${data[key]}"`); }
    }
    for (const key of Object.keys(data)) if (!(key in en)) errors.push(`${code}: unknown key ${key}`);
    summary.push(`${code.padEnd(7)} ${Object.keys(en).length - missing}/${Object.keys(en).length}${bad ? `  (${bad} problems)` : ""}`);
}

console.log(`English keys: ${Object.keys(en).length}; keys referenced by code: ${used.size}`);
console.log(summary.join("\n"));
if (errors.length) {
    console.error(`\n${errors.length} problem(s):\n` + errors.slice(0, 60).join("\n") + (errors.length > 60 ? `\n… and ${errors.length - 60} more` : ""));
    process.exit(1);
}
console.log(`\nAll ${files.length + 1} locales complete ✔`);
