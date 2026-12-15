// Growing degree days (modified average method with base and upper cutoff).

export function dailyGdd(tmax, tmin, base, cap = 35) {
    if (!Number.isFinite(tmax) || !Number.isFinite(tmin)) return null;
    const hi = Math.min(Math.max(tmax, base), cap);
    const lo = Math.min(Math.max(tmin, base), cap);
    return Math.max(0, (hi + lo) / 2 - base);
}

// days: [{ date: "YYYY-MM-DD", tmax, tmin }] (sorted). Returns totals between
// startISO (inclusive) and endISO (inclusive).
export function accumulateGdd(days, { base, cap }, startISO, endISO) {
    let total = 0, counted = 0;
    for (const d of days) {
        if (d.date < startISO || d.date > endISO) continue;
        const g = dailyGdd(d.tmax, d.tmin, base, cap);
        if (g === null) continue;
        total += g;
        counted += 1;
    }
    return { total, counted };
}
