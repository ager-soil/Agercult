// Crop calendar: all scheduled and completed farm activities.
import { Calendar } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import { h, icon, whenConnected, download } from "../ui/dom.js";
import { t, getLanguage, isRTL, fmtDay } from "../i18n/index.js";
import { db } from "../db.js";
import { store, on } from "../store.js";
import { pageHeader, btn, cropName, stageName, ACTIVITY_ICON } from "../components/common.js";
import { openModal, emptyState, toast } from "../components/feedback.js";
import { openActivityForm, completeActivity } from "../components/forms.js";
import { toICS } from "../engine/calendar.js";
import { todayISO } from "../engine/dates.js";
import { link } from "../router.js";

const TYPE_COLOR = {
    irrigation: "var(--sky)", topDressing: "var(--lime)", basalFertilizer: "var(--lime)", manure: "var(--lime)",
    pestScouting: "var(--violet)", spraying: "var(--rose)", harvest: "var(--amber)", weeding: "var(--teal)",
    sowing: "var(--brand)", transplanting: "var(--brand)", nursery: "var(--brand)"
};

async function loadEvents(scope) {
    const farms = Object.fromEntries((await db.farms.toArray()).map(f => [f.id, f]));
    const cycles = Object.fromEntries((await db.cycles.toArray()).map(c => [c.id, c]));
    const acts = scope === "all" ? await db.activities.toArray() : await db.activities.where("farmId").equals(store.farmId ?? -1).toArray();
    const today = todayISO();
    return acts.filter(a => a.status !== "skipped").map(a => {
        const c = cycles[a.cycleId];
        const overdue = a.status === "scheduled" && a.dueDate < today;
        return {
            id: String(a.id),
            title: `${t(`activity.${a.type}`)}${c ? ` · ${cropName(c.crop)}` : ""}${scope === "all" && farms[a.farmId] ? ` (${farms[a.farmId].name})` : ""}`,
            start: a.status === "done" && a.doneDate ? a.doneDate : a.dueDate,
            allDay: true,
            classNames: [`ev-${a.status}`, overdue ? "ev-overdue" : ""],
            backgroundColor: overdue ? "var(--danger)" : TYPE_COLOR[a.type] || "var(--slate)",
            borderColor: "transparent",
            editable: a.status === "scheduled",
            extendedProps: { activity: a, cycle: c, farm: farms[a.farmId] }
        };
    });
}

function showActivity(a, cycle, farm, refresh) {
    return openModal({
        title: t(`activity.${a.type}`),
        sheet: false,
        build: close => [
            h("div", { class: "ev-detail" },
                h("div", { class: "task-icon lg" }, icon(ACTIVITY_ICON[a.type] || "ClipboardList", { size: 24 })),
                h("dl", { class: "info-list" },
                    h("dt", {}, t("task.due")), h("dd", {}, fmtDay(a.dueDate)),
                    h("dt", {}, t("task.status")), h("dd", {}, t(`task.status_${a.status}`)),
                    farm ? [h("dt", {}, t("nav.farms")), h("dd", {}, farm.name)] : null,
                    cycle ? [h("dt", {}, t("log.cycle")), h("dd", {}, h("a", { class: "link", href: link(`/cycles/${cycle.id}`), onclick: () => close() }, cropName(cycle.crop)))] : null,
                    a.stage ? [h("dt", {}, t("cycle.currentStage")), h("dd", {}, stageName(a.stage))] : null,
                    a.notes ? [h("dt", {}, t("log.notes")), h("dd", {}, a.notes)] : null)),
            h("div", { class: "modal-actions" },
                a.status === "scheduled" ? h("button", { class: "btn btn-ghost", onclick: async () => { await db.activities.update(a.id, { status: "skipped" }); close(); refresh(); } }, t("task.skip")) : null,
                h("button", { class: "btn", onclick: async () => { close(); if (await openActivityForm({ farmId: a.farmId, activity: a })) refresh(); } }, icon("Pencil", { size: 16 }), t("common.edit")),
                a.status === "scheduled" ? h("button", { class: "btn btn-primary", onclick: async () => { close(); if (await completeActivity(a)) refresh(); } }, icon("Check", { size: 16 }), t("task.markDone")) : null)
        ]
    });
}

export async function render(ctx) {
    if (!(await db.farms.count())) return h("div", { class: "page" }, pageHeader(t("calendar.title")), emptyState("CalendarDays", t("dash.noFarmTitle"), t("dash.noFarmText")));
    let scope = ctx.query.scope === "all" ? "all" : "farm";
    const calEl = h("div", { class: "calendar-host" });
    let calendar;
    const refresh = async () => { if (!calendar) return; calendar.removeAllEvents(); calendar.addEventSource(await loadEvents(scope)); };

    const scopeToggle = h("div", { class: "segmented" },
        ["farm", "all"].map(k => h("button", {
            type: "button", class: k === scope ? "active" : "", onclick: e => {
                scope = k;
                scopeToggle.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === e.currentTarget));
                refresh();
            }
        }, t(`calendar.scope_${k}`))));

    whenConnected(calEl, async () => {
        const mobile = matchMedia("(max-width: 720px)").matches;
        const code = getLanguage();
        const locale = {
            code, direction: isRTL() ? "rtl" : "ltr", firstDay: 1,
            buttonText: { today: t("common.today"), month: t("calendar.month"), week: t("calendar.week"), list: t("calendar.list"), prev: "‹", next: "›" },
            allDayText: t("calendar.allDay"), noEventsText: t("calendar.noEvents"), moreLinkText: n => `+${n}`
        };
        calendar = new Calendar(calEl, {
            plugins: [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin],
            locales: [locale], locale: code, direction: locale.direction,
            initialView: mobile ? "listMonth" : "dayGridMonth",
            headerToolbar: { left: "prev,next today", center: "title", right: mobile ? "listMonth,dayGridMonth" : "dayGridMonth,timeGridWeek,listMonth" },
            height: "auto", dayMaxEvents: 3, editable: true, eventStartEditable: true, eventDurationEditable: false,
            events: await loadEvents(scope),
            eventClick: info => { const { activity, cycle, farm } = info.event.extendedProps; showActivity(activity, cycle, farm, refresh); },
            dateClick: async info => { if (store.farmId && await openActivityForm({ farmId: store.farmId, date: info.dateStr })) refresh(); },
            eventDrop: async info => {
                const a = info.event.extendedProps.activity;
                const d = info.event.startStr.slice(0, 10);
                await db.activities.update(a.id, { dueDate: d });
                toast(t("task.rescheduled", { date: fmtDay(d) }), "success");
                refresh();
            },
            eventContent: arg => ({ domNodes: [h("span", { class: "ev-title" }, arg.event.extendedProps.activity.status === "done" ? "✓ " : "", arg.event.title)] })
        });
        calendar.render();
        ctx.onCleanup(() => calendar.destroy());
        ctx.onCleanup(on("datachange", async () => { calendar.removeAllEvents(); calendar.addEventSource(await loadEvents(scope)); }));
    });

    const exportIcs = async () => {
        const events = (await loadEvents(scope)).filter(e => e.extendedProps.activity.status === "scheduled")
            .map(e => ({ uid: `act-${e.id}@agercult`, date: e.start, title: e.title, description: e.extendedProps.activity.notes || "" }));
        download("agercult-tasks.ics", toICS(events), "text/calendar");
    };

    return h("div", { class: "page" },
        pageHeader(t("calendar.title"), t("calendar.subtitle"),
            scopeToggle,
            btn(t("task.add"), async () => { if (store.farmId && await openActivityForm({ farmId: store.farmId })) refresh(); }, { iconName: "Plus", cls: "btn btn-primary" }),
            btn(t("calendar.exportIcs"), exportIcs, { iconName: "Download", cls: "btn btn-ghost" })),
        h("section", { class: "card" }, calEl));
}
