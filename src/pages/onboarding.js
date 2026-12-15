// First run: language, name and role. Replaces the old register/login screens:
// all data stays on this device.
import { h, icon, options } from "../ui/dom.js";
import { t, LANGUAGES, getLanguage, setLanguage } from "../i18n/index.js";
import { saveProfile, db } from "../db.js";
import { store, emit } from "../store.js";
import { navigate } from "../router.js";
import { field } from "../components/feedback.js";
import { importBackup } from "../services/backup.js";
import { toast } from "../components/feedback.js";

export async function render() {
    const name = h("input", { class: "input input-lg", required: true, maxlength: 80, autocomplete: "name", placeholder: t("onboarding.namePlaceholder") });
    const role = h("select", { class: "input input-lg" }, options(["farmer", "expert", "cooperative"].map(r => [r, t(`roles.${r}`)]), "farmer"));
    const restore = h("input", { type: "file", accept: "application/json,.json", hidden: true });
    restore.addEventListener("change", async () => {
        const file = restore.files[0];
        if (!file) return;
        try {
            await importBackup(file);
            store.profile = await db.profile.get("me");
            toast(t("settings.restoreDone"), "success");
            emit("profilechange");
        } catch (err) {
            toast(t("settings.restoreFailed"), "error");
        }
    });

    const form = h("form", {
        class: "onb-form",
        onsubmit: async e => {
            e.preventDefault();
            const profile = { name: name.value.trim(), role: role.value, createdAt: new Date().toISOString() };
            if (!profile.name) return;
            await saveProfile(profile);
            store.profile = await db.profile.get("me");
            navigate("/farms/new", { replace: true });
            emit("profilechange");
        }
    },
        field(t("onboarding.name"), name),
        field(t("onboarding.role"), role),
        h("button", { class: "btn btn-primary btn-lg btn-block", type: "submit" }, t("onboarding.start"), icon("ChevronRight", { size: 18, cls: "flip-rtl" })),
        h("p", { class: "onb-privacy" }, icon("Lock", { size: 14 }), " ", t("onboarding.privacy")),
        h("button", { type: "button", class: "link-btn", onclick: () => restore.click() }, icon("Upload", { size: 14 }), t("onboarding.restore")),
        restore);

    return h("div", { class: "onb" },
        h("section", { class: "onb-hero" },
            h("div", { class: "onb-orbs", "aria-hidden": "true" }, h("span"), h("span"), h("span")),
            h("div", { class: "brand brand-xl" }, h("span", { class: "brand-logo" }, icon("Sprout", { size: 30 })), h("span", { class: "brand-text" }, "AgerCult")),
            h("h1", { class: "display" }, t("onboarding.headline1"), h("br"), h("em", {}, t("onboarding.headline2"))),
            h("p", { class: "onb-tagline" }, t("app.tagline")),
            h("ul", { class: "onb-features" },
                [["Tractor", "onboarding.f1"], ["CloudSun", "onboarding.f2"], ["CalendarDays", "onboarding.f3"], ["ScanLine", "onboarding.f4"]]
                    .map(([ic, k]) => h("li", {}, icon(ic, { size: 18 }), t(k))))),
        h("section", { class: "onb-panel card" },
            h("h2", {}, t("onboarding.chooseLanguage")),
            h("div", { class: "lang-grid compact" }, LANGUAGES.map(([code, native, english]) =>
                h("button", {
                    type: "button", class: `lang-tile ${code === getLanguage() ? "active" : ""}`, lang: code.split("-")[0],
                    onclick: () => setLanguage(code)
                }, h("strong", {}, native), h("small", {}, english)))),
            h("h2", {}, t("onboarding.aboutYou")),
            form));
}
