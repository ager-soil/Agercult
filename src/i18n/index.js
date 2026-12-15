// AgerCult internationalisation: i18next + Intl, 23 Indian languages,
// lazy-loaded locale bundles, RTL layout, per-script fonts and voice input.

import i18next from "i18next";
import en from "../locales/en-IN.json";

export const LANGUAGES = [
    ["en-IN", "English", "English"], ["as-IN", "অসমীয়া", "Assamese"], ["bn-IN", "বাংলা", "Bengali"],
    ["brx-IN", "बड़ो", "Bodo"], ["doi-IN", "डोगरी", "Dogri"], ["gu-IN", "ગુજરાતી", "Gujarati"],
    ["hi-IN", "हिन्दी", "Hindi"], ["kn-IN", "ಕನ್ನಡ", "Kannada"], ["ks-IN", "کٲشُر", "Kashmiri"],
    ["kok-IN", "कोंकणी", "Konkani"], ["mai-IN", "मैथिली", "Maithili"], ["ml-IN", "മലയാളം", "Malayalam"],
    ["mni-IN", "মৈতৈলোন্", "Manipuri (Meitei)"], ["mr-IN", "मराठी", "Marathi"], ["ne-IN", "नेपाली", "Nepali"],
    ["or-IN", "ଓଡ଼ିଆ", "Odia"], ["pa-IN", "ਪੰਜਾਬੀ", "Punjabi"], ["sa-IN", "संस्कृतम्", "Sanskrit"],
    ["sat-IN", "ᱥᱟᱱᱛᱟᱲᱤ", "Santali"], ["sd-IN", "سنڌي", "Sindhi"], ["ta-IN", "தமிழ்", "Tamil"],
    ["te-IN", "తెలుగు", "Telugu"], ["ur-IN", "اردو", "Urdu"]
];
export const LANGUAGE_CODES = LANGUAGES.map(l => l[0]);
const NAMES = Object.fromEntries(LANGUAGES.map(([c, n, e]) => [c, { native: n, english: e }]));
const RTL = new Set(["ur-IN", "sd-IN", "ks-IN"]);
const STORAGE_KEY = "agercult-language";

// Script → font stylesheet loader (bundled with the app, so it works offline).
const SCRIPT_FONTS = {
    deva: () => Promise.all([import("@fontsource/noto-sans-devanagari/devanagari-400.css"), import("@fontsource/noto-sans-devanagari/devanagari-600.css")]),
    beng: () => Promise.all([import("@fontsource/noto-sans-bengali/bengali-400.css"), import("@fontsource/noto-sans-bengali/bengali-600.css")]),
    gujr: () => Promise.all([import("@fontsource/noto-sans-gujarati/gujarati-400.css"), import("@fontsource/noto-sans-gujarati/gujarati-600.css")]),
    guru: () => Promise.all([import("@fontsource/noto-sans-gurmukhi/gurmukhi-400.css"), import("@fontsource/noto-sans-gurmukhi/gurmukhi-600.css")]),
    orya: () => Promise.all([import("@fontsource/noto-sans-oriya/oriya-400.css"), import("@fontsource/noto-sans-oriya/oriya-600.css")]),
    taml: () => Promise.all([import("@fontsource/noto-sans-tamil/tamil-400.css"), import("@fontsource/noto-sans-tamil/tamil-600.css")]),
    telu: () => Promise.all([import("@fontsource/noto-sans-telugu/telugu-400.css"), import("@fontsource/noto-sans-telugu/telugu-600.css")]),
    knda: () => Promise.all([import("@fontsource/noto-sans-kannada/kannada-400.css"), import("@fontsource/noto-sans-kannada/kannada-600.css")]),
    mlym: () => Promise.all([import("@fontsource/noto-sans-malayalam/malayalam-400.css"), import("@fontsource/noto-sans-malayalam/malayalam-600.css")]),
    olck: () => import("@fontsource/noto-sans-ol-chiki/ol-chiki-400.css"),
    nastaliq: () => Promise.all([import("@fontsource/noto-nastaliq-urdu/arabic-400.css"), import("@fontsource/noto-nastaliq-urdu/arabic-600.css")]),
    naskh: () => Promise.all([import("@fontsource/noto-naskh-arabic/arabic-400.css"), import("@fontsource/noto-naskh-arabic/arabic-600.css")])
};
const SCRIPT_OF = {
    "hi-IN": "deva", "mr-IN": "deva", "ne-IN": "deva", "sa-IN": "deva", "kok-IN": "deva", "mai-IN": "deva", "doi-IN": "deva", "brx-IN": "deva",
    "bn-IN": "beng", "as-IN": "beng", "mni-IN": "beng", "gu-IN": "gujr", "pa-IN": "guru", "or-IN": "orya", "ta-IN": "taml",
    "te-IN": "telu", "kn-IN": "knda", "ml-IN": "mlym", "sat-IN": "olck", "ur-IN": "nastaliq", "ks-IN": "nastaliq", "sd-IN": "naskh"
};

const loaders = import.meta.glob("../locales/*.json", { import: "default" });
const loaded = new Set(["en-IN"]);
const listeners = new Set();

function storedLanguage() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function detectLanguage() {
    const saved = storedLanguage();
    if (saved && LANGUAGE_CODES.includes(saved)) return saved;
    for (const nav of navigator.languages || [navigator.language || ""]) {
        const base = String(nav).split("-")[0].toLowerCase();
        const match = LANGUAGE_CODES.find(c => c.split("-")[0] === base);
        if (match) return match;
    }
    return "en-IN";
}

async function loadBundle(code) {
    if (loaded.has(code)) return;
    const loader = loaders[`../locales/${code}.json`];
    if (!loader) return;
    const data = await loader();
    i18next.addResourceBundle(code, "translation", data, true, true);
    loaded.add(code);
}

async function loadFont(code) {
    const script = SCRIPT_OF[code];
    document.documentElement.dataset.script = script || "latn";
    if (script && SCRIPT_FONTS[script]) {
        try { await SCRIPT_FONTS[script](); } catch (e) { console.warn("Font load failed", e); }
    }
}

export async function initI18n() {
    await i18next.init({
        lng: "en-IN",
        fallbackLng: "en-IN",
        supportedLngs: LANGUAGE_CODES,
        load: "currentOnly",
        resources: { "en-IN": { translation: en } },
        interpolation: { escapeValue: false }, // all output goes through textContent
        returnNull: false
    });
    await setLanguage(detectLanguage(), { silent: true });
}

export async function setLanguage(code, { silent = false } = {}) {
    if (!LANGUAGE_CODES.includes(code)) code = "en-IN";
    await Promise.all([loadBundle(code), loadFont(code)]);
    await applyCachedAiTranslations(code);
    await i18next.changeLanguage(code);
    try { localStorage.setItem(STORAGE_KEY, code); } catch { /* private mode */ }
    const root = document.documentElement;
    root.lang = code.split("-")[0];
    root.dir = RTL.has(code) ? "rtl" : "ltr";
    if (!silent) listeners.forEach(fn => fn(code));
}

async function applyCachedAiTranslations(code) {
    if (code === "en-IN") return;
    try {
        const { db } = await import("../db.js");
        const cached = await db.aiCache.get(`i18n:${code}`);
        if (cached?.value) addTranslations(code, cached.value);
    } catch { /* storage unavailable */ }
}

export function onLanguageChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export const t = (key, params) => i18next.t(key, params);
export const exists = key => i18next.exists(key);
export const getLanguage = () => i18next.language || "en-IN";
export const isRTL = () => RTL.has(getLanguage());
export const languageName = (code = getLanguage()) => NAMES[code] || NAMES["en-IN"];
export const aiLanguageName = () => languageName().english;

// ---------- Intl formatting ----------
function intlLocale() {
    const code = getLanguage();
    try { return Intl.DateTimeFormat.supportedLocalesOf([code]).length ? code : "en-IN"; } catch { return "en-IN"; }
}

export function fmtDate(iso, opts = { day: "numeric", month: "short", year: "numeric" }) {
    if (!iso) return "—";
    const d = iso.length <= 10 ? new Date(`${iso}T00:00:00`) : new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat(intlLocale(), opts).format(d);
}

export const fmtDay = iso => fmtDate(iso, { weekday: "short", day: "numeric", month: "short" });
export const fmtWeekday = iso => fmtDate(iso, { weekday: "short" });

export function fmtTime(hhmm) {
    const [h, m] = String(hhmm).split(":").map(Number);
    const d = new Date(2000, 0, 1, h || 0, m || 0);
    return new Intl.DateTimeFormat(intlLocale(), { hour: "numeric", minute: "2-digit" }).format(d);
}

export function fmtNum(n, opts = { maximumFractionDigits: 1 }) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return "—";
    return new Intl.NumberFormat(intlLocale(), opts).format(Number(n));
}

export function fmtMoney(n, currency = "INR") {
    if (!Number.isFinite(Number(n))) return "—";
    return new Intl.NumberFormat(intlLocale(), { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(n));
}

export function fmtRelativeDays(days) {
    try {
        return new Intl.RelativeTimeFormat(intlLocale(), { numeric: "auto" }).format(days, "day");
    } catch {
        return `${days}`;
    }
}

// Translate an advisory/notification produced by the engine.
export function translateParams(params = {}) {
    const out = { ...params };
    if (params.crop) out.crop = t(`crops.${params.crop}`);
    if (params.stage) out.stage = t(`stages.${params.stage}`);
    if (params.date) out.date = fmtDay(params.date);
    if (params.start) out.start = fmtTime(params.start);
    if (params.end) out.end = fmtTime(params.end);
    for (const k of ["mm", "temp", "hours", "kmh", "et", "rain"]) if (params[k] !== undefined) out[k] = fmtNum(params[k], { maximumFractionDigits: 0 });
    return out;
}

// ---------- Voice input (Web Speech API) ----------
export function attachVoice(input, button) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
        button.disabled = true;
        button.title = t("voice.unsupported");
        return;
    }
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    let listening = false;
    recognition.onstart = () => { listening = true; button.classList.add("listening"); button.setAttribute("aria-pressed", "true"); };
    recognition.onresult = e => {
        let value = "";
        for (let i = e.resultIndex; i < e.results.length; i++) value += e.results[i][0].transcript;
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    recognition.onerror = () => { button.title = t("voice.error"); };
    recognition.onend = () => { listening = false; button.classList.remove("listening"); button.setAttribute("aria-pressed", "false"); };
    button.addEventListener("click", () => {
        try {
            if (listening) recognition.stop();
            else { recognition.lang = getLanguage(); recognition.start(); }
        } catch { button.title = t("voice.error"); }
    });
}

// ---------- AI gap-fill for untranslated keys ----------
function flatten(obj, prefix = "", out = {}) {
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object") flatten(v, key, out); else out[key] = v;
    }
    return out;
}

export function missingKeys(code = getLanguage()) {
    if (code === "en-IN") return [];
    const bundle = i18next.getResourceBundle(code, "translation") || {};
    const have = flatten(bundle);
    return Object.keys(flatten(en)).filter(k => !have[k]);
}

export function addTranslations(code, flat) {
    const nested = {};
    for (const [key, value] of Object.entries(flat)) {
        const parts = key.split(".");
        let node = nested;
        parts.slice(0, -1).forEach(p => { node = node[p] = node[p] || {}; });
        node[parts.at(-1)] = value;
    }
    // Never overwrite curated translations with machine-filled ones.
    i18next.addResourceBundle(code, "translation", nested, true, false);
}

export const englishFlat = () => flatten(en);
