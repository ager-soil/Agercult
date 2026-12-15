// Crop Playbook: 100 crops with guidance, agronomy facts, AI translation and Q&A.
import { h, icon, mount } from "../ui/dom.js";
import { t, getLanguage, aiLanguageName, attachVoice, fmtNum, getLanguage as lang } from "../i18n/index.js";
import { db } from "../db.js";
import { PLAYBOOK } from "../data/playbook_data.js";
import { CROPS, CATEGORIES, getCrop } from "../engine/crops.js";
import { pageHeader, cropName, linkBtn, btn } from "../components/common.js";
import { emptyState } from "../components/feedback.js";
import { generateJSON, streamText, EXPERT_SYSTEM_PROMPT } from "../services/gemini.js";
import { renderMarkdown } from "../components/markdown.js";
import { aiErrorMessage } from "../components/ai.js";
import { link } from "../router.js";

const FIELDS = ["soil", "climate", "nutrition", "management"];

export async function render(ctx) {
    return ctx.params.crop ? detail(ctx.params.crop) : list(ctx);
}

function list(ctx) {
    let cat = ctx.query.cat || "";
    const search = h("input", { class: "input", type: "search", placeholder: t("playbook.search") });
    const grid = h("div", { class: "pb-grid" });
    const collator = new Intl.Collator(getLanguage());
    const draw = () => {
        const q = search.value.trim().toLowerCase();
        const items = Object.values(CROPS)
            .filter(c => !cat || c.category === cat)
            .filter(c => !q || cropName(c.key).toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
            .sort((a, b) => collator.compare(cropName(a.key), cropName(b.key)));
        mount(grid, items.length ? items.map(c => h("a", { class: `pb-tile cat-${c.category}`, href: link(`/playbook/${c.key}`) },
            h("span", { class: "pb-tile-icon" }, icon(c.perennial ? "Trees" : c.category === "cereal" ? "Wheat" : c.category === "vegetable" ? "Flower2" : "Sprout", { size: 22 })),
            h("strong", {}, cropName(c.key)),
            h("small", {}, `${t(`category.${c.category}`)} · ${t("playbook.daysN", { n: fmtNum(c.duration) })}`)))
            : emptyState("Search", t("playbook.noMatch"), ""));
    };
    const chips = h("div", { class: "chips chips-scroll" },
        ["", ...CATEGORIES].map(k => h("button", {
            type: "button", class: `chip chip-btn ${k === cat ? "active" : ""}`, onclick: e => {
                cat = k;
                chips.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === e.currentTarget));
                draw();
            }
        }, k ? t(`category.${k}`) : t("playbook.all"))));
    search.addEventListener("input", draw);
    draw();
    return h("div", { class: "page" },
        pageHeader(t("playbook.title"), t("playbook.subtitle", { n: fmtNum(Object.keys(CROPS).length) })),
        h("div", { class: "search-wrap search-lg" }, icon("Search", { size: 18 }), search),
        chips, grid);
}

async function detail(key) {
    const crop = getCrop(key);
    const pb = PLAYBOOK[key];
    if (!crop || !pb) return emptyState("BookOpen", t("playbook.noMatch"), "", linkBtn("/playbook", t("playbook.title")));
    const code = lang();
    const guide = h("div", { class: "pb-guide" });
    const showGuide = data => mount(guide, FIELDS.map(f => h("div", { class: "pb-row" },
        h("div", { class: "pb-row-icon" }, icon({ soil: "Mountain", climate: "CloudSun", nutrition: "Leaf", management: "ClipboardList" }[f], { size: 20 })),
        h("div", {}, h("h3", {}, t(`playbook.${f}`)), h("p", {}, data[f])))));
    const cached = code !== "en-IN" ? await db.aiCache.get(`pb:${code}:${key}`) : null;
    showGuide(cached?.value || pb);
    const translateBox = h("div", {});
    if (code !== "en-IN" && !cached) {
        mount(translateBox, h("div", { class: "banner" }, icon("Languages", { size: 18 }), h("span", {}, t("playbook.englishOnly")),
            btn(t("playbook.translate"), async e => {
                const b = e.currentTarget;
                b.disabled = true;
                try {
                    const data = await generateJSON({
                        systemInstruction: "You translate agricultural guidance for Indian farmers. Keep meaning exact, use simple everyday words, keep crop/chemical names recognisable. Return JSON with the same keys.",
                        prompt: `Translate the values of this JSON into ${aiLanguageName()}:\n${JSON.stringify(Object.fromEntries(FIELDS.map(f => [f, pb[f]])))}`
                    });
                    if (!data || FIELDS.some(f => typeof data[f] !== "string")) throw new Error("bad translation");
                    await db.aiCache.put({ key: `pb:${code}:${key}`, value: data });
                    showGuide(data);
                    mount(translateBox, h("p", { class: "small muted" }, icon("Sparkles", { size: 14 }), " ", t("playbook.aiTranslated")));
                } catch (err) {
                    b.disabled = false;
                    mount(translateBox, h("p", { class: "error-text" }, aiErrorMessage(err)));
                }
            }, { iconName: "Sparkles", cls: "btn btn-sm" })));
    } else if (cached) mount(translateBox, h("p", { class: "small muted" }, icon("Sparkles", { size: 14 }), " ", t("playbook.aiTranslated")));

    // Ask AI
    const q = h("input", { class: "input", placeholder: t("playbook.askPlaceholder"), maxlength: 500 });
    const mic = h("button", { type: "button", class: "icon-btn mic-btn", "aria-label": t("voice.input") }, icon("Mic"));
    attachVoice(q, mic);
    const answer = h("div", { class: "md ai-answer" });
    const ask = async () => {
        const question = q.value.trim();
        if (!question) return;
        mount(answer, h("p", { class: "muted" }, icon("Sparkles", { size: 16, cls: "pulse" }), " ", t("ai.thinking")));
        try {
            await streamText({
                systemInstruction: `${EXPERT_SYSTEM_PROMPT}\nRespond in ${aiLanguageName()}.`,
                messages: [{ role: "user", content: `Regarding my ${crop.name} crop: ${question}` }],
                onChunk: text => mount(answer, renderMarkdown(text))
            });
        } catch (err) { mount(answer, h("p", { class: "error-text" }, aiErrorMessage(err))); }
    };

    return h("div", { class: "page" },
        h("a", { class: "back-link", href: link("/playbook") }, "‹ ", t("playbook.title")),
        pageHeader(cropName(key), `${t(`category.${crop.category}`)}${code !== "en-IN" ? ` · ${crop.name}` : ""}`,
            linkBtn(`/cycles/new?crop=${key}`, t("playbook.plan"), "Sprout")),
        translateBox,
        h("div", { class: "grid-2" },
            h("section", { class: "card span-2" }, guide),
            h("section", { class: "card" }, h("h2", {}, t("playbook.agronomy")),
                h("dl", { class: "info-list" },
                    h("dt", {}, t("playbook.duration")), h("dd", {}, t("playbook.daysN", { n: fmtNum(crop.duration) })),
                    h("dt", {}, t("playbook.baseTemp")), h("dd", {}, `${fmtNum(crop.base)}°C`),
                    h("dt", {}, t("playbook.gddToMaturity")), h("dd", {}, `${fmtNum(crop.maturityGdd)} °C·d`),
                    h("dt", {}, t("playbook.heatLimit")), h("dd", {}, `${fmtNum(crop.heatMax)}°C`),
                    h("dt", {}, t("playbook.sensitive")), h("dd", {}, crop.sensitive.map(s => t(`stages.${s}`)).join(", ") || "—"))),
            h("section", { class: "card" }, h("h2", {}, t("playbook.stages")),
                h("ol", { class: "stage-list" }, crop.stages.map(s => h("li", {},
                    h("strong", {}, t(`stages.${s.key}`)), h("span", { class: "muted small" }, ` · ${fmtNum(s.gdd)} °C·d · Kc ${fmtNum(s.kc, { maximumFractionDigits: 2 })}`))))),
            h("section", { class: "card span-2" }, h("h2", {}, icon("Sparkles", { size: 18 }), " ", t("playbook.ask", { crop: cropName(key) })),
                h("form", { class: "ask-row", onsubmit: e => { e.preventDefault(); ask(); } }, q, mic, h("button", { class: "btn btn-primary", type: "submit" }, t("playbook.askBtn"))),
                answer)));
}
