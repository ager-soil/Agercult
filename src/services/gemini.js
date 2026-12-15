// Browser Gemini client (ported from Backend/utils/gemini.js).
// The user's own key is kept on this device (optionally PIN-encrypted) and is
// sent only to generativelanguage.googleapis.com.
import { getSetting, setSetting } from "../db.js";
import { encryptWithPin, decryptWithPin } from "./crypto.js";

export const DEFAULT_MODEL = "gemini-3.5-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const TIMEOUT_MS = 45000;

export class GeminiError extends Error {
    constructor(message, code = "GEMINI_ERROR") {
        super(message);
        this.name = "GeminiError";
        this.code = code;
    }
}

// ---------- key storage ----------
let unlockedKey = null;
let pinPrompt = null; // async () => pin | null, registered by the UI

export function registerPinPrompt(fn) { pinPrompt = fn; }

export async function getKeyStatus() {
    const cfg = await getSetting("gemini", null);
    return {
        isSet: !!cfg,
        last4: cfg?.last4 || "",
        model: cfg?.model || DEFAULT_MODEL,
        pinProtected: cfg?.mode === "pin",
        unlocked: cfg?.mode !== "pin" || !!unlockedKey
    };
}

export async function saveKey(apiKey, { model, pin } = {}) {
    const key = apiKey.trim();
    const base = { model: model?.trim() || DEFAULT_MODEL, last4: key.slice(-4) };
    if (pin) {
        await setSetting("gemini", { ...base, mode: "pin", payload: await encryptWithPin(key, pin) });
        unlockedKey = key;
    } else {
        await setSetting("gemini", { ...base, mode: "plain", key });
        unlockedKey = null;
    }
}

export async function saveModel(model) {
    const cfg = await getSetting("gemini", null);
    if (cfg) await setSetting("gemini", { ...cfg, model: model?.trim() || DEFAULT_MODEL });
}

export async function removeKey() {
    unlockedKey = null;
    await setSetting("gemini", null);
}

export function lockKey() { unlockedKey = null; }

async function credentials() {
    const cfg = await getSetting("gemini", null);
    if (!cfg) throw new GeminiError("No Gemini API key configured", "NO_GEMINI_KEY");
    const model = cfg.model || DEFAULT_MODEL;
    if (cfg.mode === "plain") return { apiKey: cfg.key, model };
    if (unlockedKey) return { apiKey: unlockedKey, model };
    const pin = pinPrompt ? await pinPrompt() : null;
    if (!pin) throw new GeminiError("Gemini key is locked", "GEMINI_LOCKED");
    try {
        unlockedKey = await decryptWithPin(cfg.payload, pin);
    } catch {
        throw new GeminiError("Wrong PIN", "GEMINI_BAD_PIN");
    }
    return { apiKey: unlockedKey, model };
}

// ---------- requests ----------
function buildBody(contents, systemInstruction, generationConfig) {
    return {
        contents,
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
        ...(generationConfig ? { generationConfig } : {})
    };
}

async function post(url, apiKey, body, signal) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    signal?.addEventListener("abort", () => controller.abort());
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify(body),
            signal: controller.signal
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            const code = res.status === 400 && /api key/i.test(data?.error?.message || "") ? "GEMINI_BAD_KEY" : "GEMINI_API_ERROR";
            throw new GeminiError(data?.error?.message || `Gemini API error (${res.status})`, code);
        }
        return res;
    } catch (error) {
        if (error instanceof GeminiError) throw error;
        if (error.name === "AbortError") throw new GeminiError("Gemini did not respond in time. Please try again.", "GEMINI_TIMEOUT");
        throw new GeminiError("Could not reach Gemini: " + error.message, "GEMINI_NETWORK");
    } finally {
        clearTimeout(timer);
    }
}

const textOf = data => data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";

async function callGemini(contents, systemInstruction, generationConfig, signal) {
    const { apiKey, model } = await credentials();
    const res = await post(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, apiKey, buildBody(contents, systemInstruction, generationConfig), signal);
    const text = textOf(await res.json().catch(() => ({})));
    if (!text) throw new GeminiError("Gemini returned an empty response", "GEMINI_EMPTY_RESPONSE");
    return text;
}

const toContents = messages => messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));

export function generateText({ systemInstruction, messages, signal }) {
    return callGemini(toContents(messages), systemInstruction, null, signal);
}

export async function generateJSON({ systemInstruction, prompt, signal }) {
    const raw = await callGemini([{ role: "user", parts: [{ text: prompt }] }], systemInstruction, { responseMimeType: "application/json" }, signal);
    return parseJsonLoose(raw);
}

/** Streams a reply via server-sent events; onChunk receives the accumulated text. */
export async function streamText({ systemInstruction, messages, onChunk, signal }) {
    const { apiKey, model } = await credentials();
    const res = await post(`${API_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, apiKey, buildBody(toContents(messages), systemInstruction), signal);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "", full = "";
    for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, idx).trim();
            buffer = buffer.slice(idx + 1);
            if (!line.startsWith("data:")) continue;
            try {
                const chunk = textOf(JSON.parse(line.slice(5)));
                if (chunk) { full += chunk; onChunk?.(full); }
            } catch { /* partial line */ }
        }
    }
    if (!full) throw new GeminiError("Gemini returned an empty response", "GEMINI_EMPTY_RESPONSE");
    return full;
}

export function generateVision({ systemInstruction, prompt, imageBase64, mimeType, signal }) {
    const contents = [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }];
    return callGemini(contents, systemInstruction, { responseMimeType: "application/json" }, signal);
}

export function parseJsonLoose(rawText) {
    const cleaned = String(rawText).trim().replace(/^```json/i, "").replace(/^```/, "").replace(/```$/, "").trim();
    try { return JSON.parse(cleaned); } catch { return null; }
}

// ---------- prompts (from Backend/server.js) ----------
export const AGERBOT_SYSTEM_PROMPT = `You are AgerBot AI, a plant pathology and entomology expert for farmers.
You will be given a photo of a crop leaf, stem or fruit. Identify any pest damage or disease.
Respond with ONLY a single valid JSON object (no markdown fences, no extra text) matching this shape:
{
  "diagnosis": string (name of the disease/pest, or "Healthy" if no issue is visible),
  "confidence": number (0-100),
  "severity": "none" | "low" | "medium" | "high",
  "symptoms": string[],
  "organicTreatment": string[],
  "chemicalTreatment": string[],
  "prevention": string[],
  "notes": string (short additional context)
}`;

export const EXPERT_SYSTEM_PROMPT = `You are "AgerBot Expert Advisor", a warm, experienced agricultural consultant
available for instant chat with farmers, similar to an on-demand expert consultation service.
Give practical, safe, actionable advice on crops, soil, irrigation, pests, weather planning and farm
management. Keep replies concise (a few short paragraphs or a bullet list). If asked something unrelated
to agriculture, politely steer the conversation back to farming topics.`;

export function parseAgerbotResponse(rawText) {
    return parseJsonLoose(rawText) || {
        diagnosis: "Unable to parse AI response", confidence: 0, severity: "none",
        symptoms: [], organicTreatment: [], chemicalTreatment: [], prevention: [], notes: String(rawText)
    };
}
