// Printable season report (browser print → "Save as PDF" keeps Indic scripts intact).
import { h, icon } from "../ui/dom.js";
import { t, fmtNum, fmtMoney, fmtDay } from "../i18n/index.js";
import { db } from "../db.js";
import { store } from "../store.js";
import { btn, kpi } from "../components/common.js";
import { loadPerformance, cycleTable } from "./yield.js";
import { todayISO } from "../engine/dates.js";
import { cropName } from "../components/common.js";

export async function render(ctx) {
    const farmId = ctx.query.farm === "all" ? null : Number(ctx.query.farm) || store.farmId;
    const data = await loadPerformance(farmId);
    const farm = data.farm;
    const logs = (await db.logs.toArray()).filter(l => !farmId || l.farmId === farmId).sort((a, b) => a.date.localeCompare(b.date));
    const cycles = Object.fromEntries((await db.cycles.toArray()).map(c => [c.id, c]));
    const { total } = data;
    return h("div", { class: "page report" },
        h("div", { class: "no-print report-bar" },
            h("a", { class: "btn btn-ghost", href: "#/yield" }, t("common.back")),
            btn(t("yield.print"), () => window.print(), { iconName: "Printer", cls: "btn btn-primary" })),
        h("header", { class: "report-head" },
            h("div", { class: "brand" }, h("span", { class: "brand-logo" }, icon("Sprout", { size: 22 })), h("span", { class: "brand-text" }, "AgerCult")),
            h("h1", {}, t("report.title")),
            h("p", {}, farm ? `${farm.name}${farm.address ? ` — ${farm.address}` : ""}` : t("calendar.scope_all")),
            h("p", { class: "muted" }, t("report.generated", { date: fmtDay(todayISO()), name: store.profile?.name || "" }))),
        farm ? h("section", { class: "report-section" }, h("h2", {}, t("farm.profile")),
            h("dl", { class: "info-list" },
                h("dt", {}, t("farm.area")), h("dd", {}, farm.area ? `${fmtNum(farm.area)} ${t(`units.${farm.areaUnit}`)}` : "—"),
                h("dt", {}, t("farm.soilType")), h("dd", {}, farm.soilType ? t(`soil.${farm.soilType}`) : "—"),
                h("dt", {}, t("farm.irrigation")), h("dd", {}, farm.irrigation ? t(`irrigation.${farm.irrigation}`) : "—"),
                h("dt", {}, t("farm.coordinates")), h("dd", {}, farm.lat != null ? `${farm.lat.toFixed(4)}, ${farm.lon.toFixed(4)}` : "—"))) : null,
        h("section", { class: "report-section" }, h("h2", {}, t("yield.performance")),
            h("div", { class: "kpis" },
                kpi(t("yield.harvested"), `${fmtNum(total.totalKg / 100)} ${t("units.quintal")}`, "Wheat"),
                kpi(t("yield.revenue"), fmtMoney(total.revenue), "Coins"),
                kpi(t("yield.cost"), fmtMoney(total.cost), "Scale"),
                kpi(t("yield.profit"), fmtMoney(total.profit), "ChartColumn"))),
        h("section", { class: "report-section" }, h("h2", {}, t("yield.table")), cycleTable(data.rows)),
        h("section", { class: "report-section" }, h("h2", {}, t("log.history")),
            logs.length ? h("table", { class: "table" },
                h("thead", {}, h("tr", {}, [t("log.date"), t("log.type"), t("log.cycle"), t("log.product"), t("log.quantity"), t("yield.cost"), t("log.notes")].map(x => h("th", {}, x)))),
                h("tbody", {}, logs.map(l => h("tr", {},
                    h("td", {}, fmtDay(l.date)), h("td", {}, t(`activity.${l.type}`)), h("td", {}, cycles[l.cycleId] ? cropName(cycles[l.cycleId].crop) : "—"),
                    h("td", {}, l.product || "—"), h("td", {}, l.quantity ? `${fmtNum(l.quantity)} ${t(`units.${l.unit}`)}` : "—"),
                    h("td", {}, (l.cost || l.labourCost) ? fmtMoney((Number(l.cost) || 0) + (Number(l.labourCost) || 0)) : "—"),
                    h("td", {}, l.notes || "")))))
                : h("p", { class: "muted" }, t("log.empty"))),
        h("footer", { class: "report-foot muted small" }, t("report.footer")));
}
