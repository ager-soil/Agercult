import { h, icon, mount, options, whenConnected } from "../ui/dom.js";
import { t, fmtDay, fmtNum, fmtMoney, fmtRelativeDays } from "../i18n/index.js";
import { db, deleteCycle } from "../db.js";
import { emit, on } from "../store.js";
import { navigate, link } from "../router.js";
import { pageHeader, linkBtn, btn, cropName, stageName, ACTIVITY_ICON, kpi } from "../components/common.js";
import { confirmDialog, emptyState, skeleton, toast } from "../components/feedback.js";
import { stageRing } from "../components/stage-ring.js";
import { openLogForm, openHarvestForm, openActivityForm, completeActivity } from "../components/forms.js";
import { getCrop } from "../engine/crops.js";
import { estimateStage, cycleStartDate } from "../engine/stages.js";
import { dailyGdd } from "../engine/gdd.js";
import { summarizeCycle } from "../engine/yield.js";
import { todayISO, addDays } from "../engine/dates.js";
import { getDailySeries } from "../services/weather.js";

export async function render(ctx) {
    const id = Number(ctx.params.id);
    const cycle = await db.cycles.get(id);
    if (!cycle) return emptyState("Sprout", t("cycle.notFound"), "", linkBtn("/farms", t("nav.farms")));
    const crop = getCrop(cycle.crop);
    const farm = await db.farms.get(cycle.farmId);
    const plot = await db.fields.get(cycle.fieldId);
    const start = cycleStartDate(cycle);
    const today = todayISO();

    let days = [];
    const stageBox = h("div", { class: "stage-hero" }, skeleton(3));
    const timeline = h("div", { class: "stage-timeline" });
    const chartEl = h("div", { class: "chart" });

    const renderStage = () => {
        const est = estimateStage(crop, cycle, today, days);
        const override = h("select", { class: "input input-sm", "aria-label": t("cycle.overrideStage") },
            h("option", { value: "" }, t("cycle.autoStage")), options(crop.stages.map(s => [s.key, t(`stages.${s.key}`)]), cycle.stageOverride || ""));
        override.addEventListener("change", async () => {
            cycle.stageOverride = override.value || null;
            await db.cycles.update(cycle.id, { stageOverride: cycle.stageOverride });
            renderStage();
        });
        mount(stageBox,
            stageRing(crop, est, { size: 150 }),
            h("div", { class: "stage-info" },
                h("p", { class: "eyebrow" }, t("cycle.currentStage")),
                h("h2", { class: "display" }, stageName(est.stageKey)),
                est.status === "planned"
                    ? h("p", {}, t("cycle.startsIn", { when: fmtRelativeDays(est.startsIn) }))
                    : est.nextStageKey ? h("p", {}, t("cycle.nextStage", { stage: stageName(est.nextStageKey), when: fmtRelativeDays(est.daysToNext) })) : h("p", {}, t("cycle.readyHarvest")),
                h("div", { class: "stage-facts" },
                    h("span", {}, icon("Thermometer", { size: 14 }), t("cycle.gddValue", { gdd: fmtNum(est.gdd, { maximumFractionDigits: 0 }), total: fmtNum(crop.maturityGdd) })),
                    h("span", {}, icon("Gauge", { size: 14 }), t("cycle.gddRate", { rate: fmtNum(est.rate) })),
                    h("span", {}, icon("CalendarDays", { size: 14 }), t("cycle.dayN", { n: fmtNum(Math.max(0, est.elapsedDays)) })),
                    h("span", {}, icon("Wheat", { size: 14 }), t("cycle.expectedHarvest"), ": ", h("strong", {}, fmtDay(est.expectedHarvest)))),
                h("div", { class: "stage-method" },
                    h("span", { class: `pill ${est.method === "gdd" ? "pill-success" : ""}` }, t(`cycle.method_${est.method}`)),
                    override)));
        // Timeline with estimated stage dates
        const rate = est.rate || crop.maturityGdd / crop.duration;
        mount(timeline, crop.stages.map((s, i) => {
            const date = s.gdd <= est.gdd ? addDays(start, Math.round(s.gdd / (crop.maturityGdd / crop.duration))) : addDays(today, Math.ceil((s.gdd - est.gdd) / rate));
            const state = i < est.stageIndex ? "done" : i === est.stageIndex ? "current" : "todo";
            return h("div", { class: `tl-stage ${state}` }, h("span", { class: "tl-node" }), h("strong", {}, t(`stages.${s.key}`)), h("small", {}, `~${fmtDay(date)}`));
        }));
        return est;
    };
    renderStage();

    if (farm?.lat != null && cycle.status !== "closed") {
        getDailySeries(farm.lat, farm.lon, start).then(res => {
            days = res.days || [];
            renderStage();
            drawChart();
        }).catch(() => mount(chartEl, h("p", { class: "muted" }, t("weather.unavailable"))));
    } else {
        mount(chartEl, h("p", { class: "muted" }, farm?.lat == null ? t("farm.noLocation") : t("cycle.closedNoChart")));
    }

    function drawChart() {
        whenConnected(chartEl, async () => {
            const { makeChart, axisStyle, css } = await import("../components/charts.js");
            let cum = 0;
            const series = [], forecast = [];
            for (const d of days.filter(x => x.date >= start)) {
                const g = dailyGdd(d.tmax, d.tmin, crop.base, crop.cap);
                if (g === null) continue;
                cum += g;
                (d.date <= today ? series : forecast).push([d.date, Math.round(cum)]);
            }
            if (series.length) forecast.unshift(series.at(-1));
            makeChart(chartEl, {
                xAxis: { type: "time", ...axisStyle() },
                yAxis: { type: "value", name: "GDD °C·d", max: v => Math.max(v.max, crop.maturityGdd) * 1.05, ...axisStyle() },
                tooltip: { trigger: "axis", valueFormatter: v => fmtNum(v, { maximumFractionDigits: 0 }) },
                legend: { show: true, top: 0 },
                series: [
                    { name: t("cycle.gddObserved"), type: "line", showSymbol: false, data: series, areaStyle: { opacity: 0.15 }, lineStyle: { width: 3 },
                      markLine: { symbol: "none", label: { formatter: p => p.name, position: "insideStartTop", color: css("--text-muted") }, lineStyle: { type: "dashed", color: css("--amber") },
                        data: crop.stages.slice(1).map(s => ({ yAxis: s.gdd, name: t(`stages.${s.key}`) })) } },
                    { name: t("cycle.gddForecast"), type: "line", showSymbol: false, data: forecast, lineStyle: { type: "dotted", width: 3 } }
                ]
            }, ctx.onCleanup);
        });
    }

    // Tasks, logs, harvests
    const tasksBox = h("div", { class: "task-list" });
    const logsBox = h("div", {});
    const harvestBox = h("div", {});
    const kpiBox = h("div", { class: "kpis" });

    async function renderLists() {
        const [acts, logs, harvests] = await Promise.all([
            db.activities.where("cycleId").equals(cycle.id).sortBy("dueDate"),
            db.logs.where("cycleId").equals(cycle.id).reverse().sortBy("date"),
            db.harvests.where("cycleId").equals(cycle.id).sortBy("date")
        ]);
        const upcoming = acts.filter(a => a.status === "scheduled");
        mount(tasksBox, upcoming.length ? upcoming.slice(0, 12).map(a => h("div", { class: `task ${a.dueDate < today ? "overdue" : ""}` },
            h("button", { class: "task-check", "aria-label": t("task.markDone"), onclick: async () => { if (await completeActivity(a)) renderLists(); } }, icon("Circle", { size: 22 })),
            h("div", { class: "task-icon" }, icon(ACTIVITY_ICON[a.type] || "ClipboardList", { size: 18 })),
            h("div", { class: "task-body" }, h("strong", {}, t(`activity.${a.type}`)), h("small", {}, [a.stage ? stageName(a.stage) : null, a.notes].filter(Boolean).join(" · "))),
            h("button", { class: "task-due pill", onclick: async () => { if (await openActivityForm({ farmId: cycle.farmId, activity: a })) renderLists(); } }, fmtDay(a.dueDate))))
            : h("p", { class: "muted" }, t("dash.noTasks")));

        mount(logsBox, logs.length ? h("ol", { class: "timeline" }, logs.map(l => h("li", {},
            h("span", { class: "tl-dot" }, icon(ACTIVITY_ICON[l.type] || "ClipboardList", { size: 14 })),
            h("div", { class: "grow" },
                h("button", { class: "link-btn strong", onclick: async () => { if (await openLogForm({ farmId: cycle.farmId, log: l })) renderLists(); } }, t(`activity.${l.type}`)),
                h("div", { class: "small muted" }, fmtDay(l.date), l.product ? ` · ${l.product}` : "", l.quantity ? ` · ${fmtNum(l.quantity)} ${t(`units.${l.unit}`)}` : "",
                    (l.cost || l.labourCost) ? ` · ${fmtMoney((l.cost || 0) + (l.labourCost || 0))}` : ""),
                l.notes ? h("p", { class: "small" }, l.notes) : null,
                l.photo ? h("img", { class: "log-photo", src: URL.createObjectURL(l.photo), alt: "" }) : null))))
            : h("p", { class: "muted" }, t("log.empty")));

        mount(harvestBox, harvests.length ? h("table", { class: "table" },
            h("thead", {}, h("tr", {}, [t("harvest.date"), t("harvest.quantity"), t("harvest.price"), t("harvest.revenue"), ""].map(x => h("th", {}, x)))),
            h("tbody", {}, harvests.map(hv => h("tr", {},
                h("td", {}, fmtDay(hv.date)), h("td", {}, `${fmtNum(hv.quantity)} ${t(`units.${hv.unit}`)}`),
                h("td", {}, hv.price ? fmtMoney(hv.price) : "—"), h("td", {}, fmtMoney(hv.revenue ?? (hv.quantity * hv.price || 0))),
                h("td", {}, h("button", { class: "icon-btn", "aria-label": t("common.edit"), onclick: async () => { if (await openHarvestForm({ cycle, harvest: hv })) renderLists(); } }, icon("Pencil", { size: 16 })),
                    h("button", { class: "icon-btn danger", "aria-label": t("common.delete"), onclick: async () => { if (await confirmDialog(t("harvest.deleteConfirm"), { danger: true })) { await db.harvests.delete(hv.id); renderLists(); } } }, icon("Trash2", { size: 16 })))))))
            : h("p", { class: "muted" }, t("harvest.empty")));

        const sum = summarizeCycle({ areaSqm: cycle.areaSqm || plot?.areaSqm || 0, logs, harvests });
        mount(kpiBox,
            kpi(t("yield.harvested"), `${fmtNum(sum.totalKg / 100)} ${t("units.quintal")}`, "Wheat"),
            kpi(t("yield.perAcre"), sum.yieldKgPerAcre != null ? `${fmtNum(sum.yieldKgPerAcre / 100)} ${t("units.quintal")}` : "—", "Scale"),
            kpi(t("yield.cost"), fmtMoney(sum.cost), "Coins"),
            kpi(t("yield.revenue"), fmtMoney(sum.revenue), "ChartColumn"),
            kpi(t("yield.profit"), fmtMoney(sum.profit), "Sparkles", sum.profit >= 0 ? "good" : "bad"));
    }
    renderLists();
    ctx.onCleanup(on("datachange", renderLists));

    const closed = cycle.status === "closed";
    const header = pageHeader(
        `${cropName(cycle.crop)}${cycle.variety ? ` · ${cycle.variety}` : ""}`,
        [farm?.name, plot?.name, t(`season.${cycle.season || "kharif"}`), `${t(`method.${cycle.method || "sown"}`)} ${fmtDay(start)}`, `Growing: ${{soil:"Soil-based",hydroponics:"Hydroponics",aeroponics:"Aeroponics",substrate:"Substrate-based",mixed:"Mixed"}[cycle.growingMethod || farm?.growingMethod || "soil"]}`, cycle.hydroponicSystem ? `System: ${cycle.hydroponicSystem.toUpperCase()}` : null].filter(Boolean).join(" · "),
        btn(t("log.add"), () => openLogForm({ farmId: cycle.farmId, cycleId: cycle.id }), { iconName: "ClipboardList", cls: "btn btn-primary" }),
        btn(t("harvest.add"), () => openHarvestForm({ cycle }).then(ok => ok && ctx.rerender()), { iconName: "Wheat", cls: "btn" }),
        linkBtn(`/cycles/${cycle.id}/edit`, t("common.edit"), "Pencil", "btn btn-ghost"),
        btn(closed ? t("cycle.reopen") : t("cycle.close"), async () => {
            await db.cycles.update(cycle.id, closed ? { status: "active", closedDate: null } : { status: "closed", closedDate: today });
            emit("datachange"); ctx.rerender();
        }, { iconName: closed ? "RefreshCw" : "CircleCheck", cls: "btn btn-ghost" }),
        btn("", async () => {
            if (!(await confirmDialog(t("cycle.deleteConfirm"), { danger: true, okLabel: t("common.delete") }))) return;
            await deleteCycle(cycle.id);
            toast(t("cycle.deleted"), "success");
            emit("datachange");
            navigate(`/farms/${cycle.farmId}?tab=crops`);
        }, { iconName: "Trash2", cls: "btn btn-danger-ghost", "aria-label": t("common.delete") }));

    return h("div", { class: "page" }, header,
        closed ? h("div", { class: "banner" }, icon("CircleCheck", { size: 18 }), t("cycle.closedOn", { date: fmtDay(cycle.closedDate) })) : null,
        h("section", { class: "card" }, stageBox, timeline),
        h("div", { class: "grid-2" },
            h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", {}, t("cycle.gddTitle")), h("small", { class: "muted" }, t("cycle.gddHelp", { base: fmtNum(crop.base) }))), chartEl),
            h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", {}, t("cycle.tasks")),
                btn("", () => openActivityForm({ farmId: cycle.farmId, cycleId: cycle.id }).then(ok => ok && renderLists()), { iconName: "Plus", cls: "icon-btn", "aria-label": t("task.add") })), tasksBox),
            h("section", { class: "card span-2" }, h("h2", {}, t("yield.performance")), kpiBox),
            h("section", { class: "card" }, h("h2", {}, t("log.history")), logsBox),
            h("section", { class: "card" }, h("h2", {}, t("harvest.title")), harvestBox)));
}
