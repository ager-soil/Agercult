// Create / edit a crop cycle (crop, variety, dates, method) and generate its calendar.
import { h, icon, mount, options } from "../ui/dom.js";
import { t, fmtDay, fmtNum } from "../i18n/index.js";
import { db, now } from "../db.js";
import { store, emit } from "../store.js";
import { navigate } from "../router.js";
import { pageHeader, cropOptions, cropName, linkBtn } from "../components/common.js";
import { field, emptyState, toast, confirmDialog } from "../components/feedback.js";
import { getCrop } from "../engine/crops.js";
import { generateActivities } from "../engine/calendar.js";
import { todayISO, addDays, parseISODate } from "../engine/dates.js";
import { convertArea } from "../engine/yield.js";
import { cycleStartDate } from "../engine/stages.js";
import { PLAYBOOK } from "../data/playbook_data.js";

export const SEASONS = ["kharif", "rabi", "zaid", "perennial"];

export function suggestSeason(iso, crop) {
    if (crop?.perennial) return "perennial";
    const m = parseISODate(iso).getMonth() + 1;
    if (m >= 6 && m <= 9) return "kharif";
    if (m >= 10 || m === 1) return "rabi";
    return "zaid";
}

export async function render(ctx) {
    const editing = ctx.params.id ? await db.cycles.get(Number(ctx.params.id)) : null;
    const farmId = editing?.farmId ?? (Number(ctx.query.farm) || store.farmId);
    const farm = farmId ? await db.farms.get(farmId) : null;
    if (!farm) return h("div", { class: "page" }, emptyState("Tractor", t("dash.noFarmTitle"), t("dash.noFarmText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    const fields = await db.fields.where("farmId").equals(farm.id).toArray();
    const initialCrop = editing?.crop || ctx.query.crop || "";

    const f = {
        crop: h("select", { class: "input input-lg", required: true }, cropOptions(initialCrop, { placeholder: t("cycle.chooseCrop") })),
        variety: h("input", { class: "input", maxlength: 80, value: editing?.variety || "", placeholder: t("cycle.varietyHint") }),
        growingMethod: h("select", { class: "input" }, options([
            ["soil", t("farm.soilBased")], ["hydroponics", t("farm.hydroponics")], ["aeroponics", t("farm.aeroponics")],
            ["substrate", t("farm.substrate")], ["mixed", t("farm.mixed")]
        ], editing?.growingMethod || farm.growingMethod || "soil")),
        hydroponicSystem: h("select", { class: "input" }, options([
            ["dwc", t("farm.dwc")], ["nft", t("farm.nft")], ["ebbFlow", t("farm.ebbFlow")], ["drip", t("farm.drip")],
            ["wick", t("farm.wick")], ["other", t("farm.other")]
        ], editing?.hydroponicSystem || farm.hydroponicSystem || "dwc")),
        plot: h("select", { class: "input" }, options(fields.map(x => [x.id, x.name]), editing?.fieldId ?? (Number(ctx.query.field) || fields[0]?.id))),
        method: h("select", { class: "input" }, options(["sown", "transplanted", "perennial"].map(k => [k, t(`method.${k}`)]), editing?.method || "sown")),
        sowing: h("input", { class: "input", type: "date", required: true, value: editing?.sowingDate || todayISO() }),
        transplant: h("input", { class: "input", type: "date", value: editing?.transplantDate || "" }),
        season: h("select", { class: "input" }, options(SEASONS.map(k => [k, t(`season.${k}`)]), editing?.season || suggestSeason(todayISO()))),
        area: h("input", { class: "input", type: "number", min: 0, step: "any", value: editing?.areaSqm ? String(round3(convertArea(editing.areaSqm, "sqm", "acre"))) : "" }),
        notes: h("textarea", { class: "input", rows: 2, maxlength: 1000 }, editing?.notes || ""),
        generate: h("input", { type: "checkbox", checked: !editing })
    };
    const transplantField = field(t("cycle.transplantDate"), f.transplant);
    const hydroponicSystemField = field(t("farm.hydroponicSystem"), f.hydroponicSystem);
    hydroponicSystemField.hidden = f.growingMethod.value !== "hydroponics";
    f.growingMethod.addEventListener("change", () => {
        hydroponicSystemField.hidden = f.growingMethod.value !== "hydroponics";
    });
    const sowingLabel = h("span", {});
    const preview = h("div", { class: "cycle-preview" });
    const playbookHint = h("div", {});

    const update = () => {
        const crop = getCrop(f.crop.value);
        const isTp = f.method.value === "transplanted";
        transplantField.hidden = !isTp;
        f.transplant.required = isTp;
        sowingLabel.textContent = t(f.method.value === "perennial" ? "cycle.seasonStart" : isTp ? "cycle.nurserySowing" : "cycle.sowingDate");
        if (isTp && !f.transplant.value) f.transplant.value = addDays(f.sowing.value, crop?.key === "rice" ? 25 : 30);
        if (!editing) f.season.value = suggestSeason(f.sowing.value, crop);
        const plotSel = fields.find(x => x.id === Number(f.plot.value));
        if (!f.area.value && plotSel?.areaSqm) f.area.placeholder = String(round3(convertArea(plotSel.areaSqm, "sqm", "acre")));
        if (!crop) { mount(preview, ""); mount(playbookHint, ""); return; }
        const cycle = { sowingDate: f.sowing.value, transplantDate: f.transplant.value, method: f.method.value };
        const acts = generateActivities(crop, cycle);
        mount(preview,
            h("div", { class: "preview-row" }, icon("CalendarDays", { size: 18 }), t("cycle.previewDuration", { days: fmtNum(crop.duration) })),
            h("div", { class: "preview-row" }, icon("Wheat", { size: 18 }), t("cycle.expectedHarvest"), ": ", h("strong", {}, fmtDay(addDays(cycleStartDate(cycle), crop.duration)))),
            h("div", { class: "preview-row" }, icon("ClipboardList", { size: 18 }), t("cycle.previewTasks", { count: fmtNum(acts.length) })),
            h("div", { class: "stage-strip" }, crop.stages.map(s => h("span", { class: "stage-chip" }, t(`stages.${s.key}`)))));
        const pb = PLAYBOOK[crop.key];
        mount(playbookHint, pb ? h("details", { class: "pb-hint" }, h("summary", {}, icon("BookOpen", { size: 16 }), t("cycle.playbookTips")),
            h("p", {}, h("strong", {}, t("playbook.soil"), ": "), pb.soil), h("p", {}, h("strong", {}, t("playbook.climate"), ": "), pb.climate)) : "");
        if (!editing && crop.defaultMethod !== f.method.dataset.lastDefault) {
            f.method.dataset.lastDefault = crop.defaultMethod;
            f.method.value = crop.defaultMethod;
            return update();
        }
    };
    [f.crop, f.method, f.sowing, f.transplant, f.plot].forEach(el => el.addEventListener("change", update));
    update();

    const form = h("form", {
        class: "form-grid",
        onsubmit: async e => {
            e.preventDefault();
            const crop = getCrop(f.crop.value);
            if (!crop) return;
            const plot = fields.find(x => x.id === Number(f.plot.value));
            const areaSqm = f.area.value ? Math.round(convertArea(Number(f.area.value), "acre", "sqm")) : (plot?.areaSqm || 0);
            const rec = {
                farmId: farm.id, fieldId: Number(f.plot.value), crop: crop.key, variety: f.variety.value.trim(),
                method: f.method.value, growingMethod: f.growingMethod.value,
                hydroponicSystem: f.growingMethod.value === "hydroponics" ? f.hydroponicSystem.value : null,
                sowingDate: f.sowing.value,
                transplantDate: f.method.value === "transplanted" ? f.transplant.value : null,
                season: f.season.value, areaSqm, notes: f.notes.value.trim(), updatedAt: now()
            };
            if (rec.transplantDate && rec.transplantDate < rec.sowingDate) { toast(t("cycle.transplantBeforeSowing"), "error"); return; }
            let id;
            if (editing) {
                await db.cycles.update(editing.id, rec);
                id = editing.id;
                const datesChanged = editing.sowingDate !== rec.sowingDate || editing.transplantDate !== rec.transplantDate || editing.crop !== rec.crop || editing.method !== rec.method;
                if (f.generate.checked || (datesChanged && await confirmDialog(t("cycle.regenerateConfirm")))) {
                    await db.activities.where("cycleId").equals(id).filter(a => a.source === "template" && a.status === "scheduled").delete();
                    await addActivities(crop, { ...editing, ...rec, id }, todayISO());
                }
            } else {
                id = await db.cycles.add({ ...rec, status: "active", createdAt: now() });
                if (f.generate.checked) await addActivities(crop, { ...rec, id });
            }
            toast(t("cycle.saved"), "success");
            emit("datachange");
            navigate(`/cycles/${id}`);
        }
    },
        h("section", { class: "card" },
            field(t("cycle.crop"), f.crop),
            playbookHint,
            h("div", { class: "row-2" }, field(t("cycle.variety"), f.variety), field(t("cycle.plot"), f.plot)),
            h("div", { class: "row-2" }, field(t("farm.growingMethod"), f.growingMethod), hydroponicSystemField),
            h("div", { class: "row-2" }, field(t("cycle.method"), f.method), field(t("cycle.season"), f.season)),
            h("div", { class: "row-2" }, h("label", { class: "field" }, h("span", { class: "field-label" }, sowingLabel), f.sowing), transplantField),
            field(t("cycle.areaAcres"), f.area, t("cycle.areaHint")),
            field(t("cycle.notes"), f.notes),
            h("label", { class: "check" }, f.generate, h("span", {}, editing ? t("cycle.regenerate") : t("cycle.generate")))),
        h("section", { class: "card preview-card" }, h("h2", {}, icon("Sparkles", { size: 18 }), " ", t("cycle.preview")), preview),
        h("div", { class: "form-actions" },
            h("a", { class: "btn btn-ghost", href: editing ? `#/cycles/${editing.id}` : `#/farms/${farm.id}?tab=crops` }, t("common.cancel")),
            h("button", { type: "submit", class: "btn btn-primary btn-lg" }, icon("Check", { size: 18 }), t(editing ? "common.save" : "cycle.create"))));

    return h("div", { class: "page page-narrow" },
        pageHeader(editing ? t("cycle.editTitle", { crop: cropName(editing.crop) }) : t("cycle.newTitle"), farm.name),
        form);
}

const round3 = v => Math.round(v * 1000) / 1000;

async function addActivities(crop, cycle, fromDate = null) {
    const items = generateActivities(crop, cycle).filter(a => !fromDate || a.dueDate >= fromDate).map(a => ({ ...a, farmId: cycle.farmId, cycleId: cycle.id, createdAt: now() }));
    await db.activities.bulkAdd(items);
}
