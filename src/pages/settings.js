import { h, icon, mount, options, whenConnected } from "../ui/dom.js";
import { t, getLanguage, languageName, missingKeys, addTranslations, englishFlat, aiLanguageName, fmtNum } from "../i18n/index.js";
import { db, saveProfile, getSetting, setSetting, wipeAll } from "../db.js";
import { store, emit } from "../store.js";
import { pageHeader, btn } from "../components/common.js";
import { field, toast, confirmDialog, promptDialog } from "../components/feedback.js";
import { openLanguagePicker } from "../components/shell.js";
import { getKeyStatus, saveKey, removeKey, saveModel, generateText, generateJSON, DEFAULT_MODEL, lockKey } from "../services/gemini.js";
import { aiErrorMessage } from "../components/ai.js";
import { exportBackup, importBackup } from "../services/backup.js";
import { notificationPermission, requestNotifications, notify } from "../services/notify.js";
import { AREA_UNITS } from "../engine/yield.js";

export async function render(ctx) {
    const p = store.profile || {};
    const prof = {
        name: h("input", { class: "input", value: p.name || "", maxlength: 80, required: true }),
        role: h("select", { class: "input" }, options(["farmer", "expert", "cooperative"].map(r => [r, t(`roles.${r}`)]), p.role)),
        phone: h("input", { class: "input", type: "tel", value: p.phone || "", maxlength: 20 }),
        experience: h("input", { class: "input", type: "number", min: 0, max: 80, value: p.experience ?? "" })
    };
    const profileCard = h("section", { class: "card" },
        h("h2", {}, icon("User", { size: 20 }), " ", t("settings.profile")),
        h("form", {
            class: "form-grid", onsubmit: async e => {
                e.preventDefault();
                await saveProfile({ ...p, name: prof.name.value.trim(), role: prof.role.value, phone: prof.phone.value.trim(), experience: prof.experience.value === "" ? null : Number(prof.experience.value) });
                store.profile = await db.profile.get("me");
                toast(t("settings.saved"), "success");
                emit("profilechange");
            }
        },
            h("div", { class: "row-2" }, field(t("onboarding.name"), prof.name), field(t("onboarding.role"), prof.role)),
            h("div", { class: "row-2" }, field(t("settings.phone"), prof.phone), field(t("settings.experience"), prof.experience)),
            h("div", { class: "form-actions" }, h("button", { class: "btn btn-primary", type: "submit" }, t("common.save")))));

    // Preferences
    const theme = await getSetting("theme", "auto");
    const areaUnit = await getSetting("areaUnit", "acre");
    const unitSel = h("select", { class: "input", onchange: async e => { await setSetting("areaUnit", e.target.value); toast(t("settings.saved"), "success"); } },
        options(Object.keys(AREA_UNITS).map(u => [u, t(`units.${u}`)]), areaUnit));
    const missing = missingKeys();
    const prefsCard = h("section", { class: "card" },
        h("h2", {}, icon("Languages", { size: 20 }), " ", t("settings.preferences")),
        h("div", { class: "setting-row" },
            h("div", {}, h("strong", {}, t("settings.language")), h("small", { class: "muted" }, `${languageName().native} — ${languageName().english}`)),
            btn(t("settings.change"), openLanguagePicker, { cls: "btn btn-sm" })),
        missing.length ? h("div", { class: "setting-row" },
            h("div", {}, h("strong", {}, t("settings.missingTranslations", { n: fmtNum(missing.length) })), h("small", { class: "muted" }, t("settings.missingHint"))),
            btn(t("settings.fillWithAi"), async e => {
                e.currentTarget.disabled = true;
                try { await fillMissing(missing); toast(t("settings.saved"), "success"); ctx.rerender(); }
                catch (err) { toast(aiErrorMessage(err), "error"); e.currentTarget.disabled = false; }
            }, { iconName: "Sparkles", cls: "btn btn-sm" })) : null,
        h("div", { class: "setting-row" },
            h("div", {}, h("strong", {}, t("settings.theme"))),
            h("div", { class: "segmented" }, ["auto", "light", "dark"].map(k => h("button", {
                type: "button", class: k === theme ? "active" : "",
                onclick: async () => { await setSetting("theme", k); emit("themechange"); emit("profilechange"); }
            }, t(`settings.theme_${k}`))))),
        h("div", { class: "setting-row" }, h("div", {}, h("strong", {}, t("settings.areaUnit")), h("small", { class: "muted" }, t("units.bighaNote"))), unitSel));

    // AI configuration
    const aiStatus = h("div", { class: "ai-status" });
    const keyInput = h("input", { class: "input", type: "password", autocomplete: "off", placeholder: t("ai.keyPlaceholder") });
    const modelInput = h("input", { class: "input", placeholder: DEFAULT_MODEL });
    const usePin = h("input", { type: "checkbox" });
    const pinInput = h("input", { class: "input", type: "password", inputmode: "numeric", minlength: 4, maxlength: 12, placeholder: t("ai.pinPlaceholder"), hidden: true });
    usePin.addEventListener("change", () => { pinInput.hidden = !usePin.checked; });
    const refreshAi = async () => {
        const s = await getKeyStatus();
        modelInput.value = s.isSet ? s.model : "";
        mount(aiStatus, s.isSet
            ? h("div", { class: "banner banner-success" }, icon("CircleCheck", { size: 18 }), h("span", {}, t("ai.configured", { last4: s.last4, model: s.model })), s.pinProtected ? h("span", { class: "pill" }, icon("Lock", { size: 12 }), t("ai.pinOn")) : null)
            : h("div", { class: "banner banner-warning" }, icon("KeyRound", { size: 18 }), h("span", {}, t("ai.notConfigured"))));
    };
    refreshAi();
    const aiCard = h("section", { class: "card", id: "ai" },
        h("h2", {}, icon("KeyRound", { size: 20 }), " ", t("ai.title")),
        h("p", { class: "muted" }, t("ai.hint"), " ", h("a", { class: "link", href: "https://aistudio.google.com/apikey", target: "_blank", rel: "noopener noreferrer" }, "Google AI Studio ↗")),
        aiStatus,
        h("form", {
            class: "form-grid", onsubmit: async e => {
                e.preventDefault();
                const k = keyInput.value.trim();
                if (!k) {
                    if ((await getKeyStatus()).isSet) { await saveModel(modelInput.value); toast(t("settings.saved"), "success"); refreshAi(); }
                    else toast(t("ai.pasteFirst"), "warning");
                    return;
                }
                if (usePin.checked && pinInput.value.length < 4) { toast(t("ai.pinTooShort"), "warning"); return; }
                await saveKey(k, { model: modelInput.value, pin: usePin.checked ? pinInput.value : null });
                keyInput.value = ""; pinInput.value = "";
                toast(t("ai.saved"), "success");
                refreshAi();
            }
        },
            field(t("ai.key"), keyInput, t("ai.keyStorage")),
            field(t("ai.model"), modelInput),
            h("label", { class: "check" }, usePin, h("span", {}, t("ai.protectPin"))), pinInput,
            h("div", { class: "form-actions" },
                btn(t("ai.test"), async e => {
                    const b = e.currentTarget; b.disabled = true;
                    try { const r = await generateText({ messages: [{ role: "user", content: "Reply with the single word OK." }] }); toast(`${t("ai.testOk")} (${r.trim().slice(0, 20)})`, "success"); }
                    catch (err) { toast(aiErrorMessage(err), "error"); }
                    finally { b.disabled = false; }
                }, { iconName: "Sparkles", cls: "btn btn-ghost" }),
                btn(t("ai.remove"), async () => { if (await confirmDialog(t("ai.removeConfirm"), { danger: true })) { await removeKey(); lockKey(); refreshAi(); } }, { iconName: "Trash2", cls: "btn btn-danger-ghost" }),
                h("button", { class: "btn btn-primary", type: "submit" }, t("ai.save")))));

    // Notifications
    const notifState = h("small", { class: "muted" }, t(`notify.perm_${notificationPermission()}`));
    const notifCard = h("section", { class: "card" },
        h("h2", {}, icon("Bell", { size: 20 }), " ", t("notify.title")),
        h("p", { class: "muted" }, t("notify.hint")),
        h("div", { class: "setting-row" }, h("div", {}, h("strong", {}, t("notify.status")), notifState),
            h("div", { class: "row-actions" },
                btn(t("notify.enable"), async () => { const r = await requestNotifications(); notifState.textContent = t(`notify.perm_${r}`); }, { cls: "btn btn-sm btn-primary" }),
                btn(t("notify.test"), async () => { if (!(await notify("AgerCult", t("notify.testBody"), "test"))) toast(t("notify.perm_denied"), "warning"); }, { cls: "btn btn-sm" }))));

    // Data
    const storageInfo = h("small", { class: "muted" });
    if (navigator.storage?.estimate) navigator.storage.estimate().then(async est => {
        const persisted = await navigator.storage.persisted?.();
        storageInfo.textContent = t("settings.storageUsed", { mb: fmtNum((est.usage || 0) / 1048576, { maximumFractionDigits: 1 }) }) + (persisted ? ` · ${t("settings.persistent")}` : "");
    });
    const restoreInput = h("input", { type: "file", accept: "application/json,.json", hidden: true });
    restoreInput.addEventListener("change", async () => {
        const file = restoreInput.files[0];
        if (!file || !(await confirmDialog(t("settings.restoreConfirm"), { danger: true }))) return;
        try {
            await importBackup(file);
            toast(t("settings.restoreDone"), "success");
            setTimeout(() => location.reload(), 600);
        } catch (err) { console.error(err); toast(t("settings.restoreFailed"), "error"); }
    });
    const dataCard = h("section", { class: "card" },
        h("h2", {}, icon("Layers", { size: 20 }), " ", t("settings.data")),
        h("p", { class: "muted" }, t("settings.dataHint")),
        h("div", { class: "setting-row" }, h("div", {}, h("strong", {}, t("settings.storage")), storageInfo),
            navigator.storage?.persist ? btn(t("settings.keepSafe"), async () => {
                const ok = await navigator.storage.persist();
                toast(ok ? t("settings.persistent") : t("settings.persistDenied"), ok ? "success" : "warning");
            }, { cls: "btn btn-sm" }) : null),
        h("div", { class: "row-actions" },
            btn(t("settings.export"), async () => { await exportBackup(); toast(t("settings.exported"), "success"); }, { iconName: "Download", cls: "btn btn-primary" }),
            btn(t("settings.import"), () => restoreInput.click(), { iconName: "Upload", cls: "btn" }), restoreInput),
        h("hr"),
        h("div", { class: "setting-row danger-zone" },
            h("div", {}, h("strong", {}, t("settings.deleteAll")), h("small", { class: "muted" }, t("settings.deleteAllHint"))),
            btn(t("settings.deleteAll"), async () => {
                if (!(await confirmDialog(t("settings.deleteAllConfirm"), { danger: true, okLabel: t("common.delete") }))) return;
                const typed = await promptDialog(t("settings.typeDelete"));
                if (typed !== "DELETE") { toast(t("settings.deleteCancelled"), "info"); return; }
                await wipeAll();
                localStorage.clear();
                location.hash = "";
                location.reload();
            }, { iconName: "Trash2", cls: "btn btn-danger" })));

    const about = h("section", { class: "card" },
        h("h2", {}, icon("Info", { size: 20 }), " ", t("settings.about")),
        h("p", {}, `AgerCult v${__APP_VERSION__} · ${t("settings.aboutText")}`),
        h("ul", { class: "credits" },
            [["Open-Meteo", "https://open-meteo.com", "weather"], ["OpenStreetMap / Nominatim", "https://www.openstreetmap.org/copyright", "maps"],
             ["Esri World Imagery", "https://www.esri.com", "imagery"], ["ISRIC SoilGrids", "https://soilgrids.org", "soil"],
             ["Google Gemini", "https://ai.google.dev", "ai"]].map(([n, u, k]) => h("li", {}, h("a", { class: "link", href: u, target: "_blank", rel: "noopener noreferrer" }, n), " — ", t(`credits.${k}`)))));

    if (ctx.query.section === "ai") whenConnected(aiCard, el => { el.scrollIntoView({ behavior: "smooth" }); el.classList.add("flash"); keyInput.focus({ preventScroll: true }); });
    return h("div", { class: "page page-narrow" }, pageHeader(t("settings.title")), profileCard, prefsCard, aiCard, notifCard, dataCard, about);
}

/** Translate missing UI strings for the current language with Gemini and cache them. */
async function fillMissing(keys) {
    const en = englishFlat();
    const code = getLanguage();
    const out = {};
    for (let i = 0; i < keys.length; i += 120) {
        const chunk = Object.fromEntries(keys.slice(i, i + 120).map(k => [k, en[k]]));
        const res = await generateJSON({
            systemInstruction: "You localise a farming app's UI strings. Keep {{placeholders}} unchanged. Return JSON with identical keys.",
            prompt: `Translate these UI strings into ${aiLanguageName()}:\n${JSON.stringify(chunk)}`
        });
        for (const k of Object.keys(chunk)) if (typeof res?.[k] === "string") out[k] = res[k];
    }
    const existing = (await db.aiCache.get(`i18n:${code}`))?.value || {};
    await db.aiCache.put({ key: `i18n:${code}`, value: { ...existing, ...out } });
    addTranslations(code, out);
}
