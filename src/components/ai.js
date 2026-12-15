import { h, icon } from "../ui/dom.js";
import { t } from "../i18n/index.js";
import { getKeyStatus } from "../services/gemini.js";
import { link } from "../router.js";

export function aiErrorMessage(err) {
    const map = {
        NO_GEMINI_KEY: "ai.errNoKey", GEMINI_LOCKED: "ai.errLocked", GEMINI_BAD_PIN: "ai.errBadPin",
        GEMINI_TIMEOUT: "ai.errTimeout", GEMINI_NETWORK: "ai.errNetwork", GEMINI_BAD_KEY: "ai.errBadKey",
        GEMINI_EMPTY_RESPONSE: "ai.errEmpty"
    };
    if (err?.code && map[err.code]) return t(map[err.code]);
    return `${t("ai.errGeneric")} ${err?.message ? `(${err.message})` : ""}`;
}

/** Banner shown when no Gemini key is configured on this device. */
export async function keyNotice() {
    const s = await getKeyStatus();
    if (s.isSet) return null;
    return h("div", { class: "banner banner-warning" }, icon("KeyRound", { size: 18 }),
        h("span", {}, t("ai.needKey"), " ", h("a", { class: "link", href: link("/settings?section=ai") }, t("ai.addKeyLink"))));
}
