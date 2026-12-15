// Units, yield and farm-performance math.

// Square metres per unit. Bigha and katha vary by state; the West Bengal /
// Assam values are used here and labelled as such in the UI.
export const AREA_UNITS = { acre: 4046.8564, hectare: 10000, bigha: 1337.8, katha: 66.89, guntha: 101.17, sqm: 1 };
export const QTY_UNITS = { kg: 1, quintal: 100, tonne: 1000, maund: 37.3242 };

export function convertArea(value, from, to) {
    if (!Number.isFinite(value) || !AREA_UNITS[from] || !AREA_UNITS[to]) return null;
    return value * AREA_UNITS[from] / AREA_UNITS[to];
}

export function toKg(qty, unit) {
    return Number.isFinite(qty) && QTY_UNITS[unit] ? qty * QTY_UNITS[unit] : 0;
}

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/**
 * @param areaSqm  cultivated area of the cycle in square metres
 * @param logs     [{ cost, labourCost }]
 * @param harvests [{ quantity, unit, price (per unit), revenue? }]
 */
export function summarizeCycle({ areaSqm = 0, logs = [], harvests = [] }) {
    const inputCost = logs.reduce((s, l) => s + num(l.cost), 0);
    const labourCost = logs.reduce((s, l) => s + num(l.labourCost), 0);
    const cost = inputCost + labourCost;
    const totalKg = harvests.reduce((s, h) => s + toKg(num(h.quantity), h.unit), 0);
    const revenue = harvests.reduce((s, h) => s + (h.revenue != null && h.revenue !== "" ? num(h.revenue) : num(h.quantity) * num(h.price)), 0);
    const ha = areaSqm / AREA_UNITS.hectare;
    const acres = areaSqm / AREA_UNITS.acre;
    return {
        inputCost, labourCost, cost, revenue, totalKg,
        profit: revenue - cost,
        yieldKgPerHa: ha > 0 ? totalKg / ha : null,
        yieldKgPerAcre: acres > 0 ? totalKg / acres : null,
        costPerKg: totalKg > 0 ? cost / totalKg : null,
        roi: cost > 0 ? (revenue - cost) / cost : null
    };
}

export function costBreakdown(logs = []) {
    const by = {};
    for (const l of logs) {
        const c = num(l.cost) + num(l.labourCost);
        if (!c) continue;
        by[l.type || "other"] = (by[l.type || "other"] || 0) + c;
    }
    return by;
}
