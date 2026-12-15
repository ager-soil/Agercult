import { h, icon, options } from "../ui/dom.js";
import { t, fmtNum, fmtDay, fmtWeekday, fmtTime, translateParams, getLanguage } from "../i18n/index.js";
import { CROP_KEYS } from "../engine/crops.js";
import { weatherInfo } from "../services/weather.js";
import { link } from "../router.js";

export const cropName = key => t(`crops.${key}`);
export const stageName = key => (key ? t(`stages.${key}`) : t("cycle.planned"));

export function pageHeader(title, subtitle, ...actions) {
    return h("header", { class: "page-header" },
        h("div", {}, h("h1", {}, title), subtitle ? h("p", { class: "page-sub" }, subtitle) : null),
        actions.length ? h("div", { class: "page-actions" }, actions) : null);
}

export function linkBtn(href, label, iconName, cls = "btn btn-primary") {
    return h("a", { href: link(href), class: cls }, iconName ? icon(iconName, { size: 18 }) : null, h("span", {}, label));
}

export function btn(label, onclick, { iconName, cls = "btn", type = "button", ...rest } = {}) {
    return h("button", { type, class: cls, onclick, ...rest }, iconName ? icon(iconName, { size: 18 }) : null, label ? h("span", {}, label) : null);
}

export function cropOptions(selected, { placeholder } = {}) {
    const collator = new Intl.Collator(getLanguage());
    const list = CROP_KEYS.map(k => [k, cropName(k)]).sort((a, b) => collator.compare(a[1], b[1]));
    return [placeholder ? h("option", { value: "" }, placeholder) : null, ...options(list, selected)];
}

const SEV_ICON = { danger: "ShieldAlert", warning: "TriangleAlert", info: "Info" };
const RULE_ICON = {
    veryHeavyRain: "CloudRainWind", heavyRain: "CloudRain", sprayWindow: "SprayCan", noSprayWindow: "Wind",
    frost: "Snowflake", heatwave: "Flame", heatStress: "Thermometer", coldStress: "Snowflake",
    irrigationNeeded: "Droplets", skipIrrigation: "CloudRain", fungalRisk: "Bug", strongWind: "Wind",
    lodgingRisk: "Wheat", harvestWindow: "Wheat", harvestBeforeRain: "Clock"
};

export function advisoryCard(a, { onExplain } = {}) {
    const p = translateParams(a.params);
    return h("article", { class: `advice advice-${a.severity}` },
        h("div", { class: "advice-icon" }, icon(RULE_ICON[a.rule] || SEV_ICON[a.severity], { size: 20 })),
        h("div", { class: "advice-body" },
            h("div", { class: "advice-head" },
                h("strong", {}, t(`advice.${a.rule}.title`)),
                h("span", { class: `pill pill-${a.severity}` }, t(`severity.${a.severity}`))),
            h("p", {}, t(`advice.${a.rule}.body`, p)),
            onExplain ? h("button", { type: "button", class: "link-btn", onclick: () => onExplain(a) }, icon("Sparkles", { size: 14 }), t("advice.explain")) : null));
}

export function weatherIcon(code, isDay = true, size = 28) {
    const info = weatherInfo(code, isDay);
    return h("span", { class: `wx-icon wx-${info.icon}`, title: t(info.key) }, icon(info.icon, { size }));
}

export function forecastStrip(daily = []) {
    return h("div", { class: "forecast-strip" }, daily.slice(0, 7).map((d, i) =>
        h("div", { class: "fc-day" },
            h("span", { class: "fc-name" }, i === 0 ? t("common.today") : fmtWeekday(d.date)),
            weatherIcon(d.code, true, 26),
            h("span", { class: "fc-temp" }, h("strong", {}, `${fmtNum(d.tmax, { maximumFractionDigits: 0 })}°`), " ", h("small", {}, `${fmtNum(d.tmin, { maximumFractionDigits: 0 })}°`)),
            h("span", { class: "fc-rain" }, icon("Droplets", { size: 12 }), `${fmtNum(d.rain ?? 0)} mm`))));
}

export function weatherNow(forecast) {
    const c = forecast?.current;
    if (!c) return null;
    const info = weatherInfo(c.code, c.isDay);
    const today = forecast.daily?.[0];
    return h("div", { class: "wx-now" },
        weatherIcon(c.code, c.isDay, 56),
        h("div", {},
            h("div", { class: "wx-temp" }, `${fmtNum(c.temp, { maximumFractionDigits: 0 })}°C`),
            h("div", { class: "wx-desc" }, t(info.key)),
            h("div", { class: "wx-meta" },
                h("span", {}, icon("Droplets", { size: 14 }), `${fmtNum(c.rh, { maximumFractionDigits: 0 })}%`),
                h("span", {}, icon("Wind", { size: 14 }), `${fmtNum(c.wind, { maximumFractionDigits: 0 })} km/h`),
                today ? h("span", {}, icon("CloudRain", { size: 14 }), `${fmtNum(today.rainProb ?? 0, { maximumFractionDigits: 0 })}%`) : null,
                today?.sunrise ? h("span", {}, icon("Sunrise", { size: 14 }), fmtTime(today.sunrise.slice(11, 16))) : null,
                today?.sunset ? h("span", {}, icon("Sunset", { size: 14 }), fmtTime(today.sunset.slice(11, 16))) : null)));
}

export function staleNote(forecast) {
    if (!forecast?.stale) return null;
    return h("p", { class: "muted small" }, icon("WifiOff", { size: 14 }), " ", t("weather.stale", { time: fmtDay(new Date(forecast.fetchedAt).toISOString().slice(0, 10)) }));
}

export function kpi(label, value, iconName, tone = "") {
    return h("div", { class: `kpi ${tone}` }, h("div", { class: "kpi-icon" }, icon(iconName, { size: 20 })), h("div", {}, h("span", { class: "kpi-label" }, label), h("strong", { class: "kpi-value" }, value)));
}

export const ACTIVITY_ICON = {
    landPrep: "Tractor", nursery: "Sprout", seedTreatment: "Sparkles", sowing: "Sprout", transplanting: "Sprout",
    basalFertilizer: "Leaf", topDressing: "Leaf", irrigation: "Droplets", weeding: "Scissors", pestScouting: "Bug",
    spraying: "SprayCan", earthingUp: "Shovel", staking: "Trees", thinning: "Scissors", pruning: "Scissors",
    mulching: "Layers", manure: "Leaf", harvest: "Wheat", soilTest: "Mountain", marketing: "Coins", other: "ClipboardList"
};
