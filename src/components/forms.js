// Modal forms: activity log, harvest record, scheduled activity.
import { h, icon, options } from "../ui/dom.js";
import { t, attachVoice } from "../i18n/index.js";
import { db, now } from "../db.js";
import { ACTIVITY_TYPES } from "../engine/calendar.js";
import { QTY_UNITS } from "../engine/yield.js";
import { todayISO } from "../engine/dates.js";
import { openModal, toast, field } from "./feedback.js";
import { cropName } from "./common.js";
import { emit } from "../store.js";

const INPUT_UNITS = ["kg", "g", "l", "ml", "bag", "packet", "hour", "unit"];
const num = v => (v === "" || v === null || v === undefined ? null : Number(v));

export async function compressImage(file, maxDim = 1280, quality = 0.8) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise(r => canvas.toBlob(r, "image/webp", quality));
    return blob || new Promise(r => canvas.toBlob(r, "image/jpeg", quality));
}

export function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function cycleChoices(farmId) {
    const [fields, cycles] = await Promise.all([
        db.fields.where("farmId").equals(farmId).toArray(),
        db.cycles.where("farmId").equals(farmId).toArray()
    ]);
    return { fields, cycles };
}

function micInput(input) {
    const mic = h("button", { type: "button", class: "icon-btn mic-btn", "aria-label": t("voice.input"), title: t("voice.input") }, icon("Mic", { size: 18 }));
    attachVoice(input, mic);
    return h("div", { class: "input-with-btn" }, input, mic);
}

export async function openLogForm({ farmId, cycleId = null, fieldId = null, type = "other", activityId = null, log = null }) {
    const { fields, cycles } = await cycleChoices(farmId);
    const data = log || { date: todayISO(), type, cycleId, fieldId: fieldId ?? cycles.find(c => c.id === cycleId)?.fieldId ?? fields[0]?.id ?? null };
    let photo = log?.photo || null;

    return openModal({
        title: log ? t("log.edit") : t("log.add"),
        build: close => {
            const f = {
                date: h("input", { type: "date", class: "input", value: data.date, required: true, max: "2100-12-31" }),
                type: h("select", { class: "input" }, options(ACTIVITY_TYPES.map(k => [k, t(`activity.${k}`)]), data.type)),
                field: h("select", { class: "input" }, options(fields.map(x => [x.id, x.name]), data.fieldId)),
                cycle: h("select", { class: "input" }, h("option", { value: "" }, t("log.noCycle")),
                    options(cycles.map(c => [c.id, `${cropName(c.crop)}${c.variety ? ` · ${c.variety}` : ""}${c.status === "closed" ? ` (${t("cycle.closed")})` : ""}`]), data.cycleId)),
                product: h("input", { class: "input", value: data.product || "", placeholder: t("log.productHint"), maxlength: 120 }),
                qty: h("input", { class: "input", type: "number", step: "any", min: 0, value: data.quantity ?? "" }),
                unit: h("select", { class: "input" }, options(INPUT_UNITS.map(u => [u, t(`units.${u}`)]), data.unit || "kg")),
                cost: h("input", { class: "input", type: "number", step: "any", min: 0, value: data.cost ?? "", placeholder: "₹" }),
                labour: h("input", { class: "input", type: "number", step: "any", min: 0, value: data.labourCost ?? "", placeholder: "₹" }),
                notes: h("textarea", { class: "input", rows: 3, maxlength: 2000, placeholder: t("log.notesHint") }, data.notes || ""),
                photo: h("input", { type: "file", accept: "image/*", capture: "environment", class: "input" })
            };
            const preview = h("div", { class: "photo-preview" });
            const showPreview = async blob => { preview.replaceChildren(blob ? h("img", { src: URL.createObjectURL(blob), alt: "" }) : ""); };
            showPreview(photo);
            f.photo.addEventListener("change", async () => {
                const file = f.photo.files[0];
                if (!file) return;
                try { photo = await compressImage(file); } catch { photo = file; }
                showPreview(photo);
            });
            f.cycle.addEventListener("change", () => {
                const c = cycles.find(x => x.id === Number(f.cycle.value));
                if (c) f.field.value = c.fieldId;
            });
            const form = h("form", {
                class: "form-grid",
                onsubmit: async e => {
                    e.preventDefault();
                    const record = {
                        farmId, date: f.date.value, type: f.type.value,
                        fieldId: num(f.field.value), cycleId: num(f.cycle.value),
                        product: f.product.value.trim(), quantity: num(f.qty.value), unit: f.unit.value,
                        cost: num(f.cost.value), labourCost: num(f.labour.value), notes: f.notes.value.trim(),
                        photo, updatedAt: now()
                    };
                    if (log) await db.logs.update(log.id, record);
                    else {
                        await db.logs.add({ ...record, createdAt: now() });
                        if (activityId) await db.activities.update(activityId, { status: "done", doneDate: record.date });
                    }
                    toast(t("log.saved"), "success");
                    emit("datachange");
                    close(true);
                }
            },
                h("div", { class: "row-2" }, field(t("log.date"), f.date), field(t("log.type"), f.type)),
                h("div", { class: "row-2" }, field(t("log.plot"), f.field), field(t("log.cycle"), f.cycle)),
                field(t("log.product"), f.product),
                h("div", { class: "row-2" }, field(t("log.quantity"), f.qty), field(t("log.unit"), f.unit)),
                h("div", { class: "row-2" }, field(t("log.inputCost"), f.cost), field(t("log.labourCost"), f.labour)),
                field(t("log.notes"), micInput(f.notes)),
                field(t("log.photo"), f.photo), preview,
                h("div", { class: "modal-actions" },
                    h("button", { type: "button", class: "btn btn-ghost", onclick: () => close(false) }, t("common.cancel")),
                    h("button", { type: "submit", class: "btn btn-primary" }, icon("Check", { size: 18 }), t("common.save"))));
            return form;
        }
    });
}

export async function openHarvestForm({ cycle, harvest = null }) {
    return openModal({
        title: harvest ? t("harvest.edit") : t("harvest.add"),
        build: close => {
            const f = {
                date: h("input", { type: "date", class: "input", value: harvest?.date || todayISO(), required: true }),
                qty: h("input", { type: "number", class: "input", step: "any", min: 0, required: true, value: harvest?.quantity ?? "" }),
                unit: h("select", { class: "input" }, options(Object.keys(QTY_UNITS).map(u => [u, t(`units.${u}`)]), harvest?.unit || "quintal")),
                grade: h("input", { class: "input", value: harvest?.grade || "", maxlength: 60, placeholder: t("harvest.gradeHint") }),
                price: h("input", { type: "number", class: "input", step: "any", min: 0, value: harvest?.price ?? "", placeholder: "₹" }),
                revenue: h("input", { type: "number", class: "input", step: "any", min: 0, value: harvest?.revenue ?? "", placeholder: "₹" }),
                buyer: h("input", { class: "input", value: harvest?.buyer || "", maxlength: 120, placeholder: t("harvest.buyerHint") }),
                closeCycle: h("input", { type: "checkbox", checked: !harvest && cycle.status !== "closed" })
            };
            const autoRevenue = () => {
                const q = Number(f.qty.value), p = Number(f.price.value);
                if (q && p) f.revenue.placeholder = `₹ ${Math.round(q * p)}`;
            };
            f.qty.addEventListener("input", autoRevenue);
            f.price.addEventListener("input", autoRevenue);
            return h("form", {
                class: "form-grid",
                onsubmit: async e => {
                    e.preventDefault();
                    const q = num(f.qty.value), p = num(f.price.value);
                    const record = {
                        farmId: cycle.farmId, cycleId: cycle.id, fieldId: cycle.fieldId, crop: cycle.crop,
                        date: f.date.value, quantity: q, unit: f.unit.value, grade: f.grade.value.trim(),
                        price: p, revenue: num(f.revenue.value) ?? (q && p ? q * p : null), buyer: f.buyer.value.trim(), updatedAt: now()
                    };
                    if (harvest) await db.harvests.update(harvest.id, record);
                    else await db.harvests.add({ ...record, createdAt: now() });
                    if (!harvest && f.closeCycle.checked) {
                        await db.cycles.update(cycle.id, { status: "closed", closedDate: record.date });
                        await db.activities.where("cycleId").equals(cycle.id).filter(a => a.status === "scheduled" && a.type === "harvest").modify({ status: "done", doneDate: record.date });
                    }
                    toast(t("harvest.saved"), "success");
                    emit("datachange");
                    close(true);
                }
            },
                h("div", { class: "row-2" }, field(t("harvest.date"), f.date), field(t("harvest.grade"), f.grade)),
                h("div", { class: "row-2" }, field(t("harvest.quantity"), f.qty), field(t("harvest.unit"), f.unit)),
                h("div", { class: "row-2" }, field(t("harvest.price"), f.price, t("harvest.priceHint")), field(t("harvest.revenue"), f.revenue, t("harvest.revenueHint"))),
                field(t("harvest.buyer"), f.buyer),
                harvest ? null : h("label", { class: "check" }, f.closeCycle, h("span", {}, t("harvest.closeCycle"))),
                h("div", { class: "modal-actions" },
                    h("button", { type: "button", class: "btn btn-ghost", onclick: () => close(false) }, t("common.cancel")),
                    h("button", { type: "submit", class: "btn btn-primary" }, icon("Wheat", { size: 18 }), t("common.save"))));
        }
    });
}

export async function openActivityForm({ farmId, cycleId = null, activity = null, date = null }) {
    const { cycles } = await cycleChoices(farmId);
    return openModal({
        title: activity ? t("task.edit") : t("task.add"),
        build: close => {
            const f = {
                type: h("select", { class: "input" }, options(ACTIVITY_TYPES.map(k => [k, t(`activity.${k}`)]), activity?.type || "other")),
                date: h("input", { type: "date", class: "input", required: true, value: activity?.dueDate || date || todayISO() }),
                cycle: h("select", { class: "input" }, h("option", { value: "" }, t("log.noCycle")),
                    options(cycles.filter(c => c.status !== "closed").map(c => [c.id, cropName(c.crop)]), activity?.cycleId ?? cycleId)),
                notes: h("textarea", { class: "input", rows: 2, maxlength: 500 }, activity?.notes || "")
            };
            return h("form", {
                class: "form-grid",
                onsubmit: async e => {
                    e.preventDefault();
                    const rec = { farmId, type: f.type.value, dueDate: f.date.value, cycleId: num(f.cycle.value), notes: f.notes.value.trim() };
                    if (activity) await db.activities.update(activity.id, rec);
                    else await db.activities.add({ ...rec, status: "scheduled", source: "manual", createdAt: now() });
                    toast(t("task.saved"), "success");
                    emit("datachange");
                    close(true);
                }
            },
                h("div", { class: "row-2" }, field(t("task.type"), f.type), field(t("task.due"), f.date)),
                field(t("log.cycle"), f.cycle),
                field(t("log.notes"), f.notes),
                h("div", { class: "modal-actions" },
                    activity ? h("button", {
                        type: "button", class: "btn btn-danger-ghost", onclick: async () => {
                            await db.activities.delete(activity.id); emit("datachange"); close(true);
                        }
                    }, icon("Trash2", { size: 18 }), t("common.delete")) : null,
                    h("button", { type: "button", class: "btn btn-ghost", onclick: () => close(false) }, t("common.cancel")),
                    h("button", { type: "submit", class: "btn btn-primary" }, t("common.save"))));
        }
    });
}

/** "Mark done" for a scheduled activity: optionally capture a full log. */
export async function completeActivity(activity) {
    const saved = await openLogForm({ farmId: activity.farmId, cycleId: activity.cycleId, type: activity.type, activityId: activity.id });
    return !!saved;
}
