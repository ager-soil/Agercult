// Farm activity logs and field-operation history.
import { h, icon, mount, options, download } from "../ui/dom.js";
import { t, fmtDay, fmtDate, fmtNum, fmtMoney } from "../i18n/index.js";
import { db } from "../db.js";
import { store, on } from "../store.js";
import { pageHeader, btn, cropName, ACTIVITY_ICON, linkBtn } from "../components/common.js";
import { emptyState, confirmDialog, toast } from "../components/feedback.js";
import { openLogForm } from "../components/forms.js";
import { ACTIVITY_TYPES } from "../engine/calendar.js";

export async function render(ctx) {
    const farms = await db.farms.toArray();
    if (!farms.length) return h("div", { class: "page" }, pageHeader(t("log.title")), emptyState("ClipboardList", t("dash.noFarmTitle"), t("dash.noFarmText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
    const state = { farm: ctx.query.farm ? Number(ctx.query.farm) : store.farmId ?? "", type: "", q: "" };

    const farmSel = h("select", { class: "input input-sm", "aria-label": t("nav.farms") }, h("option", { value: "" }, t("calendar.scope_all")), options(farms.map(f => [f.id, f.name]), state.farm));
    const typeSel = h("select", { class: "input input-sm", "aria-label": t("log.type") }, h("option", { value: "" }, t("log.allTypes")), options(ACTIVITY_TYPES.map(k => [k, t(`activity.${k}`)]), ""));
    const search = h("input", { class: "input input-sm", type: "search", placeholder: t("common.search") });
    const list = h("div", { class: "log-list" });
    const totals = h("div", { class: "log-totals" });
    let current = [];

    const load = async () => {
        state.farm = farmSel.value ? Number(farmSel.value) : "";
        state.type = typeSel.value;
        state.q = search.value.trim().toLowerCase();
        const [logs, cycles, fields] = await Promise.all([db.logs.toArray(), db.cycles.toArray(), db.fields.toArray()]);
        const cycleMap = Object.fromEntries(cycles.map(c => [c.id, c]));
        const fieldMap = Object.fromEntries(fields.map(f => [f.id, f]));
        current = logs
            .filter(l => !state.farm || l.farmId === state.farm)
            .filter(l => !state.type || l.type === state.type)
            .filter(l => !state.q || [l.product, l.notes, t(`activity.${l.type}`), cycleMap[l.cycleId] ? cropName(cycleMap[l.cycleId].crop) : ""].join(" ").toLowerCase().includes(state.q))
            .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
            .map(l => ({ ...l, cycle: cycleMap[l.cycleId], field: fieldMap[l.fieldId], farm: farmMap[l.farmId] }));
        const cost = current.reduce((s, l) => s + (Number(l.cost) || 0) + (Number(l.labourCost) || 0), 0);
        mount(totals, h("span", {}, t("log.count", { count: fmtNum(current.length) })), h("span", {}, t("log.totalCost"), ": ", h("strong", {}, fmtMoney(cost))));
        if (!current.length) { mount(list, emptyState("ClipboardList", t("log.emptyTitle"), t("log.emptyText"))); return; }
        let lastMonth = "";
        mount(list, current.map(l => {
            const month = l.date.slice(0, 7);
            const head = month !== lastMonth ? h("h3", { class: "month-head" }, fmtDate(`${month}-01`, { month: "long", year: "numeric" })) : null;
            lastMonth = month;
            return [head, h("article", { class: "log-item" },
                h("div", { class: "task-icon" }, icon(ACTIVITY_ICON[l.type] || "ClipboardList", { size: 18 })),
                h("div", { class: "grow" },
                    h("div", { class: "log-head" }, h("strong", {}, t(`activity.${l.type}`)), h("span", { class: "muted small" }, fmtDay(l.date))),
                    h("div", { class: "small muted" }, [l.farm?.name, l.field?.name, l.cycle ? cropName(l.cycle.crop) : null].filter(Boolean).join(" · ")),
                    (l.product || l.quantity) ? h("div", { class: "small" }, [l.product, l.quantity ? `${fmtNum(l.quantity)} ${t(`units.${l.unit}`)}` : null].filter(Boolean).join(" — ")) : null,
                    l.notes ? h("p", { class: "small" }, l.notes) : null,
                    l.photo ? h("img", { class: "log-photo", src: URL.createObjectURL(l.photo), alt: "", loading: "lazy" }) : null),
                h("div", { class: "log-side" },
                    (l.cost || l.labourCost) ? h("strong", {}, fmtMoney((Number(l.cost) || 0) + (Number(l.labourCost) || 0))) : null,
                    h("div", { class: "row-actions" },
                        h("button", { class: "icon-btn", "aria-label": t("common.edit"), onclick: () => openLogForm({ farmId: l.farmId, log: l }) }, icon("Pencil", { size: 16 })),
                        h("button", {
                            class: "icon-btn danger", "aria-label": t("common.delete"), onclick: async () => {
                                if (await confirmDialog(t("log.deleteConfirm"), { danger: true })) { await db.logs.delete(l.id); toast(t("log.deleted"), "success"); load(); }
                            }
                        }, icon("Trash2", { size: 16 })))))];
        }));
    };
    [farmSel, typeSel].forEach(el => el.addEventListener("change", load));
    search.addEventListener("input", load);
    ctx.onCleanup(on("datachange", load));
    load();

    const exportCsv = () => {
        const cols = ["date", "farm", "plot", "crop", "type", "product", "quantity", "unit", "cost", "labourCost", "notes"];
        const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const rows = current.map(l => [l.date, l.farm?.name, l.field?.name, l.cycle ? cropName(l.cycle.crop) : "", t(`activity.${l.type}`), l.product, l.quantity, l.unit, l.cost, l.labourCost, l.notes].map(esc).join(","));
        download(`agercult-records-${new Date().toISOString().slice(0, 10)}.csv`, "﻿" + [cols.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    };

    return h("div", { class: "page" },
        pageHeader(t("log.title"), t("log.subtitle"),
            btn(t("log.add"), () => openLogForm({ farmId: state.farm || store.farmId || farms[0].id }), { iconName: "Plus", cls: "btn btn-primary" }),
            btn(t("common.exportCsv"), exportCsv, { iconName: "Download", cls: "btn btn-ghost" })),
        h("div", { class: "filters" }, farmSel, typeSel, h("div", { class: "search-wrap" }, icon("Search", { size: 16 }), search)),
        totals, list);
}
