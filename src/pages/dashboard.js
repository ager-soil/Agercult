import { h, icon, mount } from "../ui/dom.js";
import { t, fmtDay, fmtRelativeDays, fmtNum } from "../i18n/index.js";
import { db } from "../db.js";
import { store, currentFarm, on } from "../store.js";
import { todayISO, daysBetween, addDays } from "../engine/dates.js";
import { farmIntel } from "../services/intel.js";
import { stageRing } from "../components/stage-ring.js";
import { advisoryCard, forecastStrip, weatherNow, cropName, stageName, linkBtn, ACTIVITY_ICON, staleNote } from "../components/common.js";
import { emptyState, skeleton } from "../components/feedback.js";
import { completeActivity, openLogForm } from "../components/forms.js";
import { explainAdvisory } from "./weather.js";
import { link } from "../router.js";

function greeting() {
    const hr = new Date().getHours();
    return t(hr < 12 ? "dash.morning" : hr < 17 ? "dash.afternoon" : "dash.evening", { name: store.profile.name.split(" ")[0] });
}

export async function render(ctx) {
    const farm = await currentFarm();
    if (!farm) {
        return h("div", { class: "page" },
            h("section", { class: "hero-card" },
                h("h1", { class: "display" }, greeting()),
                h("p", {}, t("dash.noFarmIntro"))),
            emptyState("Tractor", t("dash.noFarmTitle"), t("dash.noFarmText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    }

    const heroWx = h("div", { class: "hero-wx" }, skeleton(2));
    const advicesBox = h("div", { class: "advice-list" }, skeleton(3));
    const cropsBox = h("div", { class: "crop-cards" }, skeleton(2));
    const fcBox = h("div", {}, skeleton(1));

    const tasksBox = h("div", { class: "task-list" });
    const renderTasks = async () => {
        const today = todayISO();
        const tasks = (await db.activities.where("farmId").equals(farm.id).filter(a => a.status === "scheduled" && a.dueDate <= addDays(today, 3)).sortBy("dueDate")).slice(0, 8);
        const cycles = Object.fromEntries((await db.cycles.where("farmId").equals(farm.id).toArray()).map(c => [c.id, c]));
        if (!tasks.length) { mount(tasksBox, h("p", { class: "muted" }, icon("CircleCheck", { size: 16 }), " ", t("dash.noTasks"))); return; }
        mount(tasksBox, tasks.map(a => {
            const overdue = a.dueDate < today;
            const rel = daysBetween(today, a.dueDate);
            return h("div", { class: `task ${overdue ? "overdue" : ""}` },
                h("button", { class: "task-check", "aria-label": t("task.markDone"), onclick: async () => { if (await completeActivity(a)) renderTasks(); } }, icon("Circle", { size: 22 })),
                h("div", { class: "task-icon" }, icon(ACTIVITY_ICON[a.type] || "ClipboardList", { size: 18 })),
                h("div", { class: "task-body" },
                    h("strong", {}, t(`activity.${a.type}`)),
                    h("small", {}, [cycles[a.cycleId] ? cropName(cycles[a.cycleId].crop) : null, a.stage ? stageName(a.stage) : null].filter(Boolean).join(" · "))),
                h("span", { class: `task-due ${overdue ? "pill pill-danger" : rel === 0 ? "pill pill-warning" : "pill"}` }, overdue ? t("task.overdue") : fmtRelativeDays(rel)));
        }));
    };
    renderTasks();
    ctx.onCleanup(on("datachange", renderTasks));

    farmIntel(farm, { notifyNew: false }).then(({ forecast, advisories, cycles }) => {
        mount(heroWx, forecast ? [weatherNow(forecast), staleNote(forecast)] : h("p", { class: "muted" }, t("farm.noLocation")));
        mount(fcBox, forecast ? forecastStrip(forecast.daily) : "");
        mount(advicesBox, advisories.length
            ? advisories.slice(0, 5).map(a => advisoryCard(a, { onExplain: x => explainAdvisory(x, farm, cycles) }))
            : h("p", { class: "muted" }, icon("CircleCheck", { size: 16 }), " ", t("dash.noAdvice")));
        mount(cropsBox, cycles.length ? cycles.map(({ cycle, crop, stage }) =>
            h("a", { class: "crop-card", href: link(`/cycles/${cycle.id}`) },
                stageRing(crop, stage, { size: 96 }),
                h("div", { class: "crop-card-body" },
                    h("h3", {}, cropName(crop.key), cycle.variety ? h("small", {}, ` · ${cycle.variety}`) : null),
                    h("span", { class: "stage-chip" }, stageName(stage.stageKey)),
                    stage.status === "planned"
                        ? h("p", { class: "small muted" }, t("cycle.startsIn", { when: fmtRelativeDays(stage.startsIn) }))
                        : stage.nextStageKey
                            ? h("p", { class: "small muted" }, t("cycle.nextStage", { stage: stageName(stage.nextStageKey), when: fmtRelativeDays(stage.daysToNext) }))
                            : h("p", { class: "small muted" }, t("cycle.readyHarvest")),
                    h("p", { class: "small" }, icon("Wheat", { size: 14 }), " ", t("cycle.expectedHarvest"), ": ", h("strong", {}, fmtDay(stage.expectedHarvest))))))
            : emptyState("Sprout", t("dash.noCropsTitle"), t("dash.noCropsText"), linkBtn(`/cycles/new?farm=${farm.id}`, t("cycle.add"), "Plus")));
    }).catch(err => {
        console.error(err);
        mount(heroWx, h("p", { class: "muted" }, icon("WifiOff", { size: 16 }), " ", t("weather.unavailable")));
        mount(advicesBox, "");
        mount(fcBox, "");
        db.cycles.where("farmId").equals(farm.id).count().then(n => mount(cropsBox, n ? h("a", { href: link(`/farms/${farm.id}`), class: "btn" }, t("farm.open")) : emptyState("Sprout", t("dash.noCropsTitle"), t("dash.noCropsText"), linkBtn(`/cycles/new?farm=${farm.id}`, t("cycle.add"), "Plus"))));
    });

    const [fields, logsCount] = await Promise.all([db.fields.where("farmId").equals(farm.id).toArray(), db.logs.where("farmId").equals(farm.id).count()]);
    const totalArea = fields.reduce((s, f) => s + (f.areaSqm || 0), 0);

    return h("div", { class: "page dash" },
        h("section", { class: "hero-card" },
            h("div", { class: "hero-left" },
                h("p", { class: "eyebrow" }, fmtDay(todayISO())),
                h("h1", { class: "display" }, greeting()),
                h("p", { class: "hero-farm" }, icon("MapPin", { size: 16 }), " ", farm.name, farm.address ? h("span", { class: "muted" }, ` · ${farm.address}`) : null),
                h("div", { class: "hero-stats" },
                    h("span", {}, h("strong", {}, fmtNum(fields.length)), " ", t("dash.plots")),
                    h("span", {}, h("strong", {}, fmtNum(totalArea / 4046.8564, { maximumFractionDigits: 2 })), " ", t("units.acre")),
                    h("span", {}, h("strong", {}, fmtNum(logsCount)), " ", t("dash.records")))),
            heroWx),
        h("div", { class: "quick-actions" },
            h("button", { class: "qa", onclick: () => openLogForm({ farmId: farm.id }) }, icon("ClipboardList"), t("dash.qaLog")),
            linkBtn(`/cycles/new?farm=${farm.id}`, t("dash.qaCrop"), "Sprout", "qa"),
            linkBtn("/agerbot", t("dash.qaScan"), "ScanLine", "qa"),
            linkBtn("/expert", t("dash.qaAsk"), "MessagesSquare", "qa")),
        h("div", { class: "dash-grid" },
            h("section", { class: "card span-2" }, h("div", { class: "card-head" }, h("h2", {}, t("dash.cropsInField")), h("a", { href: link(`/farms/${farm.id}`), class: "link" }, t("common.viewAll"))), cropsBox),
            h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", {}, t("dash.tasks")), h("a", { href: link("/calendar"), class: "link" }, t("nav.calendar"))), tasksBox),
            h("section", { class: "card span-2" }, h("div", { class: "card-head" }, h("h2", {}, t("dash.advisories")), h("a", { href: link("/weather"), class: "link" }, t("common.viewAll"))), advicesBox),
            h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", {}, t("dash.forecast"))), fcBox)));
}

