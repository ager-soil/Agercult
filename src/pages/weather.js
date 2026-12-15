// Weather, agro-meteorology and advisories for the selected farm.
import { h, icon, mount, whenConnected } from "../ui/dom.js";
import { t, fmtNum, fmtDay, fmtTime, translateParams, aiLanguageName } from "../i18n/index.js";
import { db } from "../db.js";
import { currentFarm } from "../store.js";
import { pageHeader, btn, advisoryCard, weatherNow, weatherIcon, linkBtn, staleNote, cropName } from "../components/common.js";
import { emptyState, skeleton, openModal } from "../components/feedback.js";
import { farmIntel } from "../services/intel.js";
import { streamText } from "../services/gemini.js";
import { weatherInfo } from "../services/weather.js";
import { refreshBadges } from "../components/shell.js";
import { renderMarkdown } from "../components/markdown.js";
import { aiErrorMessage } from "../components/ai.js";

/** AI narrative for an advisory, streamed in the user's language. */
export function explainAdvisory(a, farm, cycles = []) {
    const out = h("div", { class: "md ai-answer" }, h("p", { class: "muted" }, icon("Sparkles", { size: 16, cls: "pulse" }), " ", t("ai.thinking")));
    const crops = cycles.map(c => `${c.crop.name} (${c.stage?.stageKey || "planned"}, variety ${c.cycle?.variety || "n/a"})`).join("; ") || "none recorded";
    const p = translateParams(a.params);
    const prompt = `Farm: ${farm.name}, location ${farm.address || `${farm.lat},${farm.lon}`}. Soil: ${farm.soilType || "unknown"}. Irrigation: ${farm.irrigation || "unknown"}.
Active crops and stages: ${crops}.
Advisory triggered by the weather engine: "${t(`advice.${a.rule}.title`)}" — ${t(`advice.${a.rule}.body`, p)}
Raw parameters: ${JSON.stringify(a.params)}.
Explain to the farmer in 4-6 short bullet points what this means for their crops and exactly what to do (timing, quantities where safe, what to avoid). Respond in ${aiLanguageName()}.`;
    openModal({ title: t(`advice.${a.rule}.title`), build: () => [out, h("p", { class: "small muted" }, t("ai.disclaimer"))] });
    streamText({
        systemInstruction: "You are AgerBot, a practical Indian agronomy advisor. Be concise, safe and specific. Use simple words.",
        messages: [{ role: "user", content: prompt }],
        onChunk: text => mount(out, renderMarkdown(text))
    }).catch(err => mount(out, h("p", { class: "error-text" }, aiErrorMessage(err))));
}

export async function render(ctx) {
    const farm = await currentFarm();
    if (!farm) return h("div", { class: "page" }, pageHeader(t("weather.title")), emptyState("CloudSun", t("dash.noFarmTitle"), t("dash.noFarmText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    if (farm.lat == null) return h("div", { class: "page" }, pageHeader(t("weather.title"), farm.name), emptyState("MapPin", t("farm.noLocation"), t("weather.needLocation"), linkBtn(`/farms/${farm.id}/edit`, t("farm.addLocation"), "LocateFixed")));

    const nowBox = h("div", {}, skeleton(2));
    const agroBox = h("div", { class: "agro-grid" }, skeleton(2));
    const chartEl = h("div", { class: "chart chart-tall" });
    const dailyBox = h("div", { class: "daily-list" }, skeleton(3));
    const adviceBox = h("div", { class: "advice-list" }, skeleton(3));
    const historyBox = h("div", {});

    const load = async (force = false) => {
        try {
            const { forecast, advisories, cycles } = await farmIntel(farm, { force, notifyNew: false });
            mount(nowBox, weatherNow(forecast), staleNote(forecast));
            const nowIso = new Date().toISOString().slice(0, 13);
            const hourNow = forecast.hourly.find(x => x.time.slice(0, 13) >= nowIso.slice(0, 13)) || forecast.hourly[0];
            const d0 = forecast.daily[0];
            const spray = advisories.find(a => a.rule === "sprayWindow");
            mount(agroBox,
                agro("Droplets", t("agro.soilMoistureTop"), hourNow?.sm0 != null ? `${fmtNum(hourNow.sm0 * 100, { maximumFractionDigits: 0 })}%` : "—", t("agro.soilMoistureHint")),
                agro("Waves", t("agro.soilMoistureRoot"), hourNow?.sm3 != null ? `${fmtNum(hourNow.sm3 * 100, { maximumFractionDigits: 0 })}%` : "—", "3–9 cm"),
                agro("Thermometer", t("agro.soilTemp"), hourNow?.soilTemp != null ? `${fmtNum(hourNow.soilTemp)}°C` : "—", "6 cm"),
                agro("Sun", t("agro.et0"), d0?.et0 != null ? `${fmtNum(d0.et0)} mm` : "—", t("agro.et0Hint")),
                agro("SprayCan", t("agro.spray"), spray ? `${spray.params.date === d0?.date ? t("common.today") : fmtDay(spray.params.date)} ${fmtTime(spray.params.start)}–${fmtTime(spray.params.end)}` : t("agro.noSpray"), t("agro.sprayHint")),
                agro("Flame", t("agro.uv"), d0?.uv != null ? fmtNum(d0.uv) : "—", ""));
            mount(dailyBox, forecast.daily.map((d, i) => h("div", { class: "daily-row" },
                h("span", { class: "daily-name" }, i === 0 ? t("common.today") : fmtDay(d.date)),
                weatherIcon(d.code, true, 26),
                h("span", { class: "daily-desc" }, t(weatherInfo(d.code).key)),
                h("span", { class: "daily-temp" }, h("strong", {}, `${fmtNum(d.tmax, { maximumFractionDigits: 0 })}°`), " / ", `${fmtNum(d.tmin, { maximumFractionDigits: 0 })}°`),
                h("span", { class: "daily-rain" }, icon("CloudRain", { size: 14 }), `${fmtNum(d.rain ?? 0)} mm · ${fmtNum(d.rainProb ?? 0, { maximumFractionDigits: 0 })}%`),
                h("span", { class: "daily-wind hide-sm" }, icon("Wind", { size: 14 }), `${fmtNum(d.windMax, { maximumFractionDigits: 0 })} km/h`),
                h("span", { class: "daily-et hide-sm" }, "ET₀ ", `${fmtNum(d.et0)} mm`))));
            mount(adviceBox, advisories.length ? advisories.map(a => advisoryCard(a, { onExplain: x => explainAdvisory(x, farm, cycles) }))
                : h("p", { class: "muted" }, icon("CircleCheck", { size: 16 }), " ", t("dash.noAdvice")));
            drawHourly(forecast);
            await db.alerts.where("farmId").equals(farm.id).modify({ read: 1 });
            refreshBadges();
            renderHistory();
        } catch (err) {
            console.error(err);
            mount(nowBox, h("p", { class: "error-text" }, icon("WifiOff", { size: 16 }), " ", t("weather.unavailable")));
            mount(agroBox, ""); mount(dailyBox, ""); mount(adviceBox, "");
        }
    };

    async function renderHistory() {
        const alerts = (await db.alerts.where("farmId").equals(farm.id).toArray()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
        mount(historyBox, alerts.length ? h("ul", { class: "alert-history" }, alerts.map(a => h("li", { class: `sev-${a.severity}` },
            h("span", { class: `pill pill-${a.severity}` }, t(`severity.${a.severity}`)), " ",
            h("strong", {}, t(`advice.${a.rule}.title`)), h("span", { class: "muted" }, ` · ${fmtDay(a.date)}`), a.params?.crop ? h("span", { class: "muted" }, ` · ${cropName(a.params.crop)}`) : null)))
            : h("p", { class: "muted" }, t("weather.noAlertHistory")));
    }

    function drawHourly(forecast) {
        whenConnected(chartEl, async () => {
            const { makeChart, axisStyle, css } = await import("../components/charts.js");
            const nowKey = new Date();
            const hours = forecast.hourly.filter(x => new Date(x.time) >= new Date(nowKey.getTime() - 3600000)).slice(0, 48);
            chartEl.replaceChildren();
            makeChart(chartEl, {
                xAxis: { type: "category", data: hours.map(x => x.time.slice(11, 16) === "00:00" ? fmtDay(x.time.slice(0, 10)) : fmtTime(x.time.slice(11, 16))), ...axisStyle(), axisLabel: { ...axisStyle().axisLabel, interval: 5 } },
                yAxis: [
                    { type: "value", name: "°C", ...axisStyle() },
                    { type: "value", name: "%", max: 100, ...axisStyle(), splitLine: { show: false } }
                ],
                series: [
                    { name: t("weather.temperature"), type: "line", smooth: true, showSymbol: false, data: hours.map(x => x.temp), lineStyle: { width: 3, color: css("--amber") }, itemStyle: { color: css("--amber") }, areaStyle: { opacity: 0.12, color: css("--amber") } },
                    { name: t("weather.humidity"), type: "line", smooth: true, showSymbol: false, yAxisIndex: 1, data: hours.map(x => x.rh), lineStyle: { width: 2, type: "dashed", color: css("--teal") }, itemStyle: { color: css("--teal") } },
                    { name: t("weather.rainChance"), type: "bar", yAxisIndex: 1, data: hours.map(x => x.rainProb), itemStyle: { color: css("--sky"), opacity: 0.6, borderRadius: [3, 3, 0, 0] } }
                ]
            }, ctx.onCleanup);
        });
    }

    load();
    return h("div", { class: "page" },
        pageHeader(t("weather.title"), farm.name + (farm.address ? ` · ${farm.address}` : ""),
            btn(t("common.refresh"), () => load(true), { iconName: "RefreshCw", cls: "btn btn-ghost" })),
        h("div", { class: "grid-2" },
            h("section", { class: "card" }, h("h2", {}, t("weather.now")), nowBox),
            h("section", { class: "card" }, h("h2", {}, t("agro.title")), agroBox),
            h("section", { class: "card span-2" }, h("h2", {}, t("dash.advisories")), adviceBox),
            h("section", { class: "card span-2" }, h("h2", {}, t("weather.next48")), chartEl),
            h("section", { class: "card span-2" }, h("h2", {}, t("dash.forecast")), dailyBox),
            h("section", { class: "card span-2" }, h("h2", {}, t("weather.alertHistory")), historyBox)),
        h("p", { class: "small muted attribution" }, t("weather.attribution")));
}

function agro(ic, label, value, hint) {
    return h("div", { class: "agro" }, h("div", { class: "agro-icon" }, icon(ic, { size: 18 })),
        h("div", {}, h("span", { class: "agro-label" }, label), h("strong", { class: "agro-value" }, value), hint ? h("small", { class: "muted" }, hint) : null));
}

