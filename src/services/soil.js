// ISRIC SoilGrids v2 (free, no key): topsoil properties at a point.
import { fetchJson } from "./http.js";
import { textureClass, phClass } from "../engine/soil.js";

export async function fetchSoil(lat, lon) {
    const params = new URLSearchParams({ lon: lon.toFixed(4), lat: lat.toFixed(4), value: "mean" });
    for (const p of ["phh2o", "clay", "sand", "silt", "soc", "nitrogen", "cec"]) params.append("property", p);
    for (const d of ["0-5cm", "5-15cm"]) params.append("depth", d);
    const data = await fetchJson(`https://rest.isric.org/soilgrids/v2.0/properties/query?${params}`, { timeout: 15000 });
    const out = {};
    for (const layer of data?.properties?.layers || []) {
        const factor = layer.unit_measure?.d_factor || 1;
        const vals = (layer.depths || []).map(d => d.values?.mean).filter(v => Number.isFinite(v));
        if (!vals.length) continue;
        out[layer.name] = vals.reduce((a, b) => a + b, 0) / vals.length / factor;
    }
    if (!Object.keys(out).length) return null;
    // clay/sand/silt come back in g/kg → percent
    const pct = v => (Number.isFinite(v) ? v / 10 : null);
    const soil = {
        ph: out.phh2o ?? null,
        clay: pct(out.clay), sand: pct(out.sand), silt: pct(out.silt),
        soc: out.soc ?? null,           // g/kg
        nitrogen: out.nitrogen ?? null, // g/kg
        cec: out.cec ?? null,           // cmol(c)/kg
        source: "SoilGrids 2.0 (ISRIC)",
        fetchedAt: new Date().toISOString()
    };
    soil.texture = textureClass(soil.sand, soil.silt, soil.clay);
    soil.phClass = phClass(soil.ph);
    return soil;
}
