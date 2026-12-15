// Expert consultation: streaming AI chat that knows the farm, crops and weather.
import { h, icon, mount } from "../ui/dom.js";
import { t, aiLanguageName, attachVoice } from "../i18n/index.js";
import { db } from "../db.js";
import { currentFarm } from "../store.js";
import { pageHeader, btn, cropName } from "../components/common.js";
import { confirmDialog } from "../components/feedback.js";
import { renderMarkdown } from "../components/markdown.js";
import { streamText, EXPERT_SYSTEM_PROMPT } from "../services/gemini.js";
import { aiErrorMessage, keyNotice } from "../components/ai.js";
import { farmIntel } from "../services/intel.js";

export { aiErrorMessage };

async function farmContext() {
    const farm = await currentFarm();
    if (!farm) return "";
    let lines = [`Farm "${farm.name}" at ${farm.address || "unknown place"} (lat ${farm.lat ?? "?"}, lon ${farm.lon ?? "?"}).`,
        `Area ${farm.area ?? "?"} ${farm.areaUnit || ""}; soil ${farm.soilType || "unknown"}${farm.soil?.ph ? `, pH ${farm.soil.ph.toFixed(1)}` : ""}; irrigation ${farm.irrigation || "unknown"}.`];
    try {
        const { forecast, cycles, advisories } = await farmIntel(farm, { notifyNew: false });
        if (cycles.length) lines.push("Active crops: " + cycles.map(c => `${c.crop.name}${c.cycle.variety ? ` (${c.cycle.variety})` : ""}, ${c.cycle.method} on ${c.cycle.sowingDate}, stage ${c.stage.stageKey}, ~${Math.round(c.stage.progress * 100)}% to maturity`).join("; ") + ".");
        if (forecast?.daily?.length) lines.push("Next 3 days: " + forecast.daily.slice(0, 3).map(d => `${d.date} max ${d.tmax}°C min ${d.tmin}°C rain ${d.rain}mm (${d.rainProb}%) wind ${d.windMax}km/h`).join("; ") + ".");
        if (advisories.length) lines.push("Current advisories: " + advisories.slice(0, 5).map(a => a.rule).join(", ") + ".");
    } catch { /* offline: skip weather */ }
    return lines.join("\n");
}

export async function render(ctx) {
    const notice = await keyNotice();
    const farm = await currentFarm();
    const win = h("div", { class: "chat-window", "aria-live": "polite" });
    const input = h("textarea", { class: "input chat-input", rows: 1, maxlength: 4000, placeholder: t("expert.placeholder") });
    const mic = h("button", { type: "button", class: "icon-btn mic-btn", "aria-label": t("voice.input"), title: t("voice.input") }, icon("Mic"));
    attachVoice(input, mic);
    const sendBtn = h("button", { type: "submit", class: "btn btn-primary send-btn", "aria-label": t("expert.send") }, icon("Send", { size: 18 }));
    const useContext = h("input", { type: "checkbox", checked: !!farm });
    let busy = false;
    let controller = null;
    ctx.onCleanup(() => controller?.abort());

    const scroll = () => requestAnimationFrame(() => { win.scrollTop = win.scrollHeight; });
    const bubble = (role, text) => {
        const b = h("div", { class: `bubble bubble-${role}` });
        if (role === "assistant") mount(b, renderMarkdown(text)); else b.textContent = text;
        win.appendChild(h("div", { class: `bubble-row row-${role}` }, role === "assistant" ? h("span", { class: "bot-avatar" }, icon("Sprout", { size: 16 })) : null, b));
        scroll();
        return b;
    };
    const suggestions = () => h("div", { class: "suggestions" }, ["expert.s1", "expert.s2", "expert.s3", "expert.s4"].map(k =>
        h("button", { type: "button", class: "chip chip-btn", onclick: () => { input.value = t(k); send(); } }, t(k))));

    const load = async () => {
        const msgs = await db.chat.orderBy("id").reverse().limit(100).toArray();
        win.replaceChildren();
        bubble("assistant", t("expert.welcome"));
        msgs.reverse().forEach(m => bubble(m.role, m.content));
        if (!msgs.length) win.appendChild(suggestions());
    };

    async function send() {
        const message = input.value.trim();
        if (!message || busy) return;
        busy = true;
        sendBtn.disabled = true;
        input.value = "";
        win.querySelector(".suggestions")?.remove();
        bubble("user", message);
        const out = bubble("assistant", "");
        out.classList.add("typing");
        mount(out, h("span", { class: "dots" }, h("i"), h("i"), h("i")));
        try {
            const history = (await db.chat.orderBy("id").reverse().limit(20).toArray()).reverse().map(m => ({ role: m.role, content: m.content }));
            const context = useContext.checked ? await farmContext() : "";
            controller = new AbortController();
            const reply = await streamText({
                systemInstruction: `${EXPERT_SYSTEM_PROMPT}\nRespond in ${aiLanguageName()}. Use clear, locally understandable agricultural language. Keep crop names, measurements and chemical names unambiguous. Use Markdown bullets where helpful.${context ? `\n\nFarmer's context (use it when relevant):\n${context}` : ""}`,
                messages: [...history, { role: "user", content: message }],
                signal: controller.signal,
                onChunk: text => { out.classList.remove("typing"); mount(out, renderMarkdown(text)); scroll(); }
            });
            await db.chat.bulkAdd([
                { role: "user", content: message, createdAt: new Date().toISOString() },
                { role: "assistant", content: reply, createdAt: new Date().toISOString() }
            ]);
        } catch (err) {
            out.classList.remove("typing");
            out.classList.add("bubble-error");
            out.textContent = aiErrorMessage(err);
        } finally {
            busy = false;
            sendBtn.disabled = false;
            input.focus();
        }
    }

    input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
    input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = `${Math.min(160, input.scrollHeight)}px`; });
    const draft = sessionStorage.getItem("expertDraft");
    if (draft) { input.value = draft; sessionStorage.removeItem("expertDraft"); }
    load();

    return h("div", { class: "page page-chat" },
        pageHeader(t("expert.title"), t("expert.subtitle"),
            btn(t("expert.clear"), async () => {
                if (await confirmDialog(t("expert.clearConfirm"), { danger: true })) { await db.chat.clear(); load(); }
            }, { iconName: "Eraser", cls: "btn btn-ghost" })),
        notice,
        h("section", { class: "card chat-card" },
            farm ? h("label", { class: "context-toggle" }, useContext, icon("MapPin", { size: 14 }), h("span", {}, t("expert.useContext", { farm: farm.name }))) : null,
            win,
            h("form", { class: "chat-form", onsubmit: e => { e.preventDefault(); send(); } }, input, mic, sendBtn)),
        h("p", { class: "small muted" }, t("ai.disclaimer")));
}
