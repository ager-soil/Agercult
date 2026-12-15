// AgerBot AI — pest & disease detection from a crop photo (Gemini Vision, in-browser).
import { h, icon, mount } from "../ui/dom.js";
import { t, fmtDay, aiLanguageName, fmtNum } from "../i18n/index.js";
import { db } from "../db.js";
import { store } from "../store.js";
import { navigate } from "../router.js";
import { pageHeader, cropOptions, cropName, btn } from "../components/common.js";
import { field, emptyState, toast } from "../components/feedback.js";
import { compressImage, blobToDataUrl, openLogForm } from "../components/forms.js";
import { generateVision, parseAgerbotResponse, AGERBOT_SYSTEM_PROMPT } from "../services/gemini.js";
import { aiErrorMessage, keyNotice } from "../components/ai.js";

const SEVERITY = { none: ["CircleCheck", "success"], low: ["Info", "info"], medium: ["TriangleAlert", "warning"], high: ["ShieldAlert", "danger"] };

const safeText = (v, fb = "") => (typeof v === "string" ? v : fb);
const safeList = v => (Array.isArray(v) ? v.filter(x => typeof x === "string").slice(0, 20) : []);

export function normalizeDiagnosis(input) {
    const d = input && typeof input === "object" ? input : {};
    return {
        diagnosis: safeText(d.diagnosis, t("agerbot.noDiagnosis")),
        severity: ["none", "low", "medium", "high"].includes(d.severity) ? d.severity : "none",
        confidence: Number.isFinite(Number(d.confidence)) ? Math.max(0, Math.min(100, Number(d.confidence))) : 0,
        symptoms: safeList(d.symptoms), organicTreatment: safeList(d.organicTreatment),
        chemicalTreatment: safeList(d.chemicalTreatment), prevention: safeList(d.prevention), notes: safeText(d.notes)
    };
}

function diagnosisCard(raw, imgUrl, crop) {
    const d = normalizeDiagnosis(raw);
    const [ic, tone] = SEVERITY[d.severity];
    const list = (title, items, iconName) => h("div", { class: "dx-block" },
        h("h4", {}, icon(iconName, { size: 16 }), title),
        items.length ? h("ul", {}, items.map(x => h("li", {}, x))) : h("p", { class: "muted small" }, t("agerbot.noneNoted")));
    return h("article", { class: `card dx-card dx-${tone}` },
        h("div", { class: "dx-head" },
            imgUrl ? h("img", { src: imgUrl, alt: t("agerbot.photoAlt") }) : null,
            h("div", {},
                h("h2", {}, d.diagnosis),
                h("div", { class: "dx-meta" },
                    h("span", { class: `pill pill-${tone}` }, icon(ic, { size: 14 }), t(`agerbot.sev_${d.severity}`)),
                    h("span", { class: "confidence" }, h("span", { class: "conf-bar" }, h("span", { style: { width: `${d.confidence}%` } })), t("agerbot.confidence", { n: fmtNum(d.confidence, { maximumFractionDigits: 0 }) }))),
                crop ? h("p", { class: "muted small" }, cropName(crop)) : null)),
        h("div", { class: "dx-grid" },
            list(t("agerbot.symptoms"), d.symptoms, "Bug"),
            list(t("agerbot.organic"), d.organicTreatment, "Leaf"),
            list(t("agerbot.chemical"), d.chemicalTreatment, "SprayCan"),
            list(t("agerbot.prevention"), d.prevention, "ShieldAlert")),
        d.notes ? h("p", { class: "dx-notes" }, d.notes) : null,
        h("p", { class: "small muted" }, t("agerbot.disclaimer")),
        h("div", { class: "row-actions" },
            btn(t("agerbot.askFollowUp"), () => {
                sessionStorage.setItem("expertDraft", t("agerbot.followUpPrompt", { diagnosis: d.diagnosis, crop: crop ? cropName(crop) : "" }));
                navigate("/expert");
            }, { iconName: "MessagesSquare", cls: "btn" }),
            store.farmId ? btn(t("agerbot.logScouting"), () => openLogForm({ farmId: store.farmId, type: "pestScouting", log: null }).then(() => {}), { iconName: "ClipboardList", cls: "btn btn-ghost" }) : null));
}

export async function render() {
    const notice = await keyNotice();
    const cropSel = h("select", { class: "input" }, cropOptions("", { placeholder: t("agerbot.cropOptional") }));
    const fileInput = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", capture: "environment", hidden: true });
    const preview = h("div", { class: "dz-preview" }, icon("Camera", { size: 40 }), h("strong", {}, t("agerbot.dropTitle")), h("small", { class: "muted" }, t("agerbot.dropHint")));
    const dropzone = h("button", { type: "button", class: "dropzone", onclick: () => fileInput.click() }, preview);
    const analyzeBtn = h("button", { type: "button", class: "btn btn-primary btn-lg btn-block", disabled: true }, icon("ScanLine", { size: 18 }), t("agerbot.analyze"));
    const result = h("div", {});
    const historyBox = h("div", { class: "scan-history" });
    let selected = null, selectedUrl = null;

    const choose = async file => {
        if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) { toast(t("agerbot.badFile"), "error"); return; }
        if (file.size > 15 * 1024 * 1024) { toast(t("agerbot.tooLarge"), "error"); return; }
        try { selected = await compressImage(file, 1600, 0.85); } catch { selected = file; }
        if (selectedUrl) URL.revokeObjectURL(selectedUrl);
        selectedUrl = URL.createObjectURL(selected);
        mount(preview, h("img", { src: selectedUrl, alt: t("agerbot.photoAlt") }));
        analyzeBtn.disabled = false;
    };
    fileInput.addEventListener("change", () => choose(fileInput.files[0]));
    dropzone.addEventListener("dragover", e => { e.preventDefault(); dropzone.classList.add("drag"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
    dropzone.addEventListener("drop", e => { e.preventDefault(); dropzone.classList.remove("drag"); choose(e.dataTransfer.files[0]); });

    analyzeBtn.addEventListener("click", async () => {
        if (!selected) return;
        analyzeBtn.disabled = true;
        dropzone.classList.add("scanning");
        mount(result, h("div", { class: "card scanning-card" }, icon("Sparkles", { size: 20, cls: "pulse" }), " ", t("agerbot.analyzing")));
        try {
            const dataUrl = await blobToDataUrl(selected);
            const crop = cropSel.value;
            const raw = await generateVision({
                systemInstruction: `${AGERBOT_SYSTEM_PROMPT}\nWrite all farmer-facing text in ${aiLanguageName()}. Preserve the exact JSON structure and English severity enum values.`,
                prompt: crop ? `The farmer says this is a ${cropName(crop)} (${crop}) plant. Analyze the attached photo for pests or disease.` : "Analyze the attached crop photo for pests or disease.",
                imageBase64: dataUrl.split(",")[1],
                mimeType: selected.type || "image/webp"
            });
            const diagnosis = parseAgerbotResponse(raw);
            const thumb = await compressImage(selected, 320, 0.7).catch(() => null);
            await db.scans.add({ crop, diagnosis, thumb, createdAt: new Date().toISOString() });
            mount(result, diagnosisCard(diagnosis, selectedUrl, crop));
            renderHistory();
        } catch (err) {
            mount(result, h("div", { class: "card error-card" }, icon("TriangleAlert", { size: 18 }), " ", aiErrorMessage(err)));
        } finally {
            analyzeBtn.disabled = false;
            dropzone.classList.remove("scanning");
        }
    });

    async function renderHistory() {
        const scans = await db.scans.orderBy("createdAt").reverse().limit(20).toArray();
        if (!scans.length) { mount(historyBox, h("p", { class: "muted" }, t("agerbot.noScans"))); return; }
        mount(historyBox, scans.map(s => {
            const d = normalizeDiagnosis(s.diagnosis);
            const url = s.thumb ? URL.createObjectURL(s.thumb) : null;
            return h("button", { type: "button", class: "scan-item", onclick: () => { mount(result, diagnosisCard(s.diagnosis, url, s.crop)); result.scrollIntoView({ behavior: "smooth" }); } },
                url ? h("img", { src: url, alt: "" }) : h("span", { class: "scan-ph" }, icon("Leaf")),
                h("span", { class: "scan-text" }, h("strong", {}, d.diagnosis), h("small", {}, [s.crop ? cropName(s.crop) : null, fmtDay(s.createdAt.slice(0, 10))].filter(Boolean).join(" · "))),
                h("span", { class: `dot dot-${SEVERITY[d.severity][1]}` }));
        }));
    }
    renderHistory();

    return h("div", { class: "page" },
        pageHeader(t("agerbot.title"), t("agerbot.subtitle")),
        notice,
        h("div", { class: "grid-2 agerbot-layout" },
            h("section", { class: "card" }, field(t("agerbot.crop"), cropSel), dropzone, fileInput, analyzeBtn),
            h("section", { class: "card" }, h("h2", {}, t("agerbot.history")), historyBox),
            h("div", { class: "span-2" }, result)));
}
