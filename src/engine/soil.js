// USDA soil texture class from sand/silt/clay percentages.
export function textureClass(sand, silt, clay) {
    if (![sand, silt, clay].every(Number.isFinite)) return null;
    const total = sand + silt + clay;
    if (total <= 0) return null;
    sand = sand * 100 / total; silt = silt * 100 / total; clay = clay * 100 / total;
    if (silt + 1.5 * clay < 15) return "sand";
    if (silt + 1.5 * clay >= 15 && silt + 2 * clay < 30) return "loamySand";
    if ((clay >= 7 && clay < 20 && sand > 52 && silt + 2 * clay >= 30) || (clay < 7 && silt < 50 && silt + 2 * clay >= 30)) return "sandyLoam";
    if (clay >= 7 && clay < 27 && silt >= 28 && silt < 50 && sand <= 52) return "loam";
    if ((silt >= 50 && clay >= 12 && clay < 27) || (silt >= 50 && silt < 80 && clay < 12)) return "siltLoam";
    if (silt >= 80 && clay < 12) return "silt";
    if (clay >= 20 && clay < 35 && silt < 28 && sand > 45) return "sandyClayLoam";
    if (clay >= 27 && clay < 40 && sand > 20 && sand <= 45) return "clayLoam";
    if (clay >= 27 && clay < 40 && sand <= 20) return "siltyClayLoam";
    if (clay >= 35 && sand > 45) return "sandyClay";
    if (clay >= 40 && silt >= 40) return "siltyClay";
    return "clay";
}

export const TEXTURE_KEYS = ["sand", "loamySand", "sandyLoam", "loam", "siltLoam", "silt", "sandyClayLoam", "clayLoam", "siltyClayLoam", "sandyClay", "siltyClay", "clay"];

export function phClass(ph) {
    if (!Number.isFinite(ph)) return null;
    if (ph < 5.5) return "strongAcid";
    if (ph < 6.5) return "acidic";
    if (ph <= 7.5) return "neutral";
    if (ph <= 8.5) return "alkaline";
    return "strongAlkaline";
}
