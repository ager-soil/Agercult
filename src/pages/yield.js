// Yield tracking and farm performance.
import { h, icon, mount, options, whenConnected } from "../ui/dom.js";
import { t, fmtNum, fmtMoney, fmtDay } from "../i18n/index.js";
import { db } from "../db.js";
import { store } from "../store.js";
import { pageHeader, btn, cropName, kpi, linkBtn } from "../components/common.js";
import { emptyState } from "../components/feedback.js";
import { summarizeCycle, costBreakdown } from "../engine/yield.js";
import { cycleStartDate } from "../engine/stages.js";
import { getDailySeries } from "../services/weather.js";
import { navigate, link } from "../router.js";

export async function loadPerformance(farmId) {
    const [farms, cycles, logs, harvests, fields] = await Promise.all([
        db.farms.toArray(), db.cycles.toArray(), db.logs.toArray(), db.harvests.toArray(), db.fields.toArray()
    ]);
    const inScope = x => !farmId || x.farmId === farmId;
    const fieldMap = Object.fromEntries(fields.map(f => [f.id, f]));
    const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
    const rows = cycles.filter(inScope).map(c => {
        const cl = logs.filter(l => l.cycleId === c.id);
        const ch = harvests.filter(x => x.cycleId === c.id);
        return { cycle: c, farm: farmMap[c.farmId], field: fieldMap[c.fieldId], logs: cl, harvests: ch,
                 sum: summarizeCycle({ areaSqm: c.areaSqm || fieldMap[c.fieldId]?.areaSqm || 0, logs: cl, harvests: ch }) };
    }).sort((a, b) => a.cycle.sowingDate.localeCompare(b.cycle.sowingDate));
    const scopeLogs = logs.filter(inScope);
    const scopeHarvests = harvests.filter(inScope);
    return { rows, total: summarizeCycle({ logs: scopeLogs, harvests: scopeHarvests }), breakdown: costBreakdown(scopeLogs), farm: farmId ? farmMap[farmId] : null };
}

export const cycleLabel = c => `${cropName(c.crop)} ${c.sowingDate.slice(0, 4)}${c.season ? ` ${t(`season.${c.season}`)}` : ""}`;

export async function render(ctx) {
    if (!(await db.farms.count())) return h("div", { class: "page" }, pageHeader(t("yield.title")), emptyState("ChartColumn", t("dash.noFarmTitle"), t("dash.noFarmText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    const farms = await db.farms.toArray();
    const scope = ctx.query.farm === "all" ? null : Number(ctx.query.farm) || store.farmId;
    const data = await loadPerformance(scope);
    const scopeSel = h("select", { class: "input input-sm", "aria-label": t("nav.farms"), onchange: e => navigate(`/yield?farm=${e.target.value}`) },
        h("option", { value: "all" }, t("calendar.scope_all")), options(farms.map(f => [f.id, f.name]), scope ?? "all"));

    const header = pageHeader(t("yield.title"), t("yield.subtitle"), scopeSel,
        btn(t("yield.printReport"), () => navigate(`/report?farm=${scope ?? "all"}`), { iconName: "Printer", cls: "btn btn-primary" }));

    if (!data.rows.length) return h("div", { class: "page" }, header, emptyState("Wheat", t("yield.emptyTitle"), t("yield.emptyText"), linkBtn(`/cycles/new${scope ? `?farm=${scope}` : ""}`, t("cycle.add"), "Plus")));

    const { total } = data;
    const yieldChart = h("div", { class: "chart" });
    const costChart = h("div", { class: "chart" });
    const moneyChart = h("div", { class: "chart" });
    const rainChart = h("div", { class: "chart" });
    const harvested = data.rows.filter(r => r.sum.totalKg > 0);

    whenConnected(yieldChart, async () => {
        const { makeChart, axisStyle, css } = await import("../components/charts.js");
        if (harvested.length) {
            makeChart(yieldChart, {
                xAxis: { type: "category", data: harvested.map(r => cycleLabel(r.cycle)), ...axisStyle(), axisLabel: { ...axisStyle().axisLabel, rotate: harvested.length > 4 ? 30 : 0 } },
                yAxis: { type: "value", name: `${t("units.quintal")}/${t("units.acre")}`, ...axisStyle() },
                tooltip: { trigger: "axis", valueFormatter: v => fmtNum(v) },
                series: [{ name: t("yield.perAcre"), type: "bar", data: harvested.map(r => r.sum.yieldKgPerAcre != null ? Math.round(r.sum.yieldKgPerAcre) / 100 : 0), itemStyle: { borderRadius: [6, 6, 0, 0], color: css("--brand") }, barMaxWidth: 48 }]
            }, ctx.onCleanup);
        } else mount(yieldChart, h("p", { class: "muted" }, t("yield.noHarvests")));

        const entries = Object.entries(data.breakdown).sort((a, b) => b[1] - a[1]);
        if (entries.length) {
            makeChart(costChart, {
                tooltip: { trigger: "item", valueFormatter: v => fmtMoney(v) },
                legend: { type: "scroll", bottom: 0, top: "auto" },
                series: [{ type: "pie", radius: ["45%", "72%"], center: ["50%", "45%"], itemStyle: { borderRadius: 6, borderColor: css("--surface"), borderWidth: 2 },
                    label: { show: false }, data: entries.map(([k, v]) => ({ name: t(`activity.${k}`), value: Math.round(v) })) }]
            }, ctx.onCleanup);
        } else mount(costChart, h("p", { class: "muted" }, t("yield.noCosts")));

        makeChart(moneyChart, {
            xAxis: { type: "category", data: data.rows.map(r => cycleLabel(r.cycle)), ...axisStyle() },
            yAxis: { type: "value", ...axisStyle(), axisLabel: { ...axisStyle().axisLabel, formatter: v => fmtNum(v, { notation: "compact" }) } },
            tooltip: { trigger: "axis", valueFormatter: v => fmtMoney(v) },
            series: [
                { name: t("yield.cost"), type: "bar", data: data.rows.map(r => Math.round(r.sum.cost)), itemStyle: { color: css("--rose"), borderRadius: [4, 4, 0, 0] }, barMaxWidth: 32 },
                { name: t("yield.revenue"), type: "bar", data: data.rows.map(r => Math.round(r.sum.revenue)), itemStyle: { color: css("--brand"), borderRadius: [4, 4, 0, 0] }, barMaxWidth: 32 },
                { name: t("yield.profit"), type: "line", data: data.rows.map(r => Math.round(r.sum.profit)), itemStyle: { color: css("--amber") }, lineStyle: { width: 3 } }
            ]
        }, ctx.onCleanup);

        // Season rainfall vs yield (from Open-Meteo history)
        const withLoc = harvested.filter(r => r.farm?.lat != null);
        if (!withLoc.length) { mount(rainChart, h("p", { class: "muted" }, t("yield.noRainData"))); return; }
        mount(rainChart, h("p", { class: "muted" }, icon("RefreshCw", { size: 14, cls: "spin" }), " ", t("common.loading")));
        const points = [];
        for (const r of withLoc) {
            try {
                const start = cycleStartDate(r.cycle);
                const end = r.cycle.closedDate || r.harvests.at(-1)?.date;
                const { days } = await getDailySeries(r.farm.lat, r.farm.lon, start);
                const rain = days.filter(d => d.date >= start && (!end || d.date <= end)).reduce((s, d) => s + (d.rain || 0), 0);
                points.push({ label: cycleLabel(r.cycle), rain: Math.round(rain), yieldQ: Math.round(r.sum.yieldKgPerAcre || 0) / 100 });
            } catch { /* skip */ }
        }
        rainChart.replaceChildren();
        makeChart(rainChart, {
            xAxis: { type: "category", data: points.map(p => p.label), ...axisStyle() },
            yAxis: [{ type: "value", name: "mm", ...axisStyle() }, { type: "value", name: `${t("units.quintal")}/${t("units.acre")}`, ...axisStyle(), splitLine: { show: false } }],
            series: [
                { name: t("yield.seasonRain"), type: "bar", data: points.map(p => p.rain), itemStyle: { color: css("--sky"), borderRadius: [4, 4, 0, 0] }, barMaxWidth: 40 },
                { name: t("yield.perAcre"), type: "line", yAxisIndex: 1, data: points.map(p => p.yieldQ), itemStyle: { color: css("--brand") }, lineStyle: { width: 3 } }
            ]
        }, ctx.onCleanup);
    });

    return h("div", { class: "page" }, header,
        h("div", { class: "kpis kpis-hero" },
            kpi(t("yield.harvested"), `${fmtNum(total.totalKg / 100)} ${t("units.quintal")}`, "Wheat"),
            kpi(t("yield.revenue"), fmtMoney(total.revenue), "Coins"),
            kpi(t("yield.cost"), fmtMoney(total.cost), "Scale"),
            kpi(t("yield.profit"), fmtMoney(total.profit), "ChartColumn", total.profit >= 0 ? "good" : "bad"),
            kpi(t("yield.roi"), total.roi != null ? fmtNum(total.roi, { style: "percent", maximumFractionDigits: 0 }) : "—", "Sparkles")),
        h("div", { class: "grid-2" },
            h("section", { class: "card" }, h("h2", {}, t("yield.yieldByCycle")), yieldChart),
            h("section", { class: "card" }, h("h2", {}, t("yield.costBreakdown")), costChart),
            h("section", { class: "card" }, h("h2", {}, t("yield.moneyByCycle")), moneyChart),
            h("section", { class: "card" }, h("h2", {}, t("yield.rainVsYield")), rainChart),
            h("section", { class: "card span-2" }, h("h2", {}, t("yield.table")), cycleTable(data.rows))));
}

export function cycleTable(rows) {
    return h("div", { class: "table-wrap" }, h("table", { class: "table" },
        h("thead", {}, h("tr", {}, [t("log.cycle"), t("cycle.plot"), t("cycle.sowingDate"), t("yield.harvested"), t("yield.perAcre"), t("yield.cost"), t("yield.revenue"), t("yield.profit")].map(x => h("th", {}, x)))),
        h("tbody", {}, rows.map(r => h("tr", {},
            h("td", {}, h("a", { class: "link", href: link(`/cycles/${r.cycle.id}`) }, cycleLabel(r.cycle)), r.cycle.variety ? h("small", { class: "muted" }, ` ${r.cycle.variety}`) : null),
            h("td", {}, [r.farm?.name, r.field?.name].filter(Boolean).join(" · ")),
            h("td", {}, fmtDay(r.cycle.sowingDate)),
            h("td", {}, r.sum.totalKg ? `${fmtNum(r.sum.totalKg / 100)} ${t("units.quintal")}` : "—"),
            h("td", {}, r.sum.yieldKgPerAcre != null && r.sum.totalKg ? `${fmtNum(r.sum.yieldKgPerAcre / 100)} ${t("units.quintal")}` : "—"),
            h("td", {}, fmtMoney(r.sum.cost)),
            h("td", {}, fmtMoney(r.sum.revenue)),
            h("td", { class: r.sum.profit >= 0 ? "good" : "bad" }, fmtMoney(r.sum.profit)))))));
}
