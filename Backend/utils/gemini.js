const DEFAULT_MODEL = "gemini-3.5-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_TIMEOUT_MS = 45000;

class GeminiError extends Error {
    constructor(message, code = "GEMINI_ERROR") {
        super(message);
        this.name = "GeminiError";
        this.code = code;
    }
}

async function callGemini(apiKey, model, contents, systemInstruction) {
    const url = `${API_BASE}/${model || DEFAULT_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
        contents,
        ...(systemInstruction
            ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
            : {})
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: controller.signal
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            const message = data?.error?.message || `Gemini API error (${response.status})`;
            throw new GeminiError(message, "GEMINI_API_ERROR");
        }

        const text = data?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("") || "";
        if (!text) {
            throw new GeminiError("Gemini returned an empty response", "GEMINI_EMPTY_RESPONSE");
        }

        return text;
    } catch (error) {
        if (error instanceof GeminiError) throw error;
        if (error.name === "AbortError") {
            throw new GeminiError("Gemini did not respond within 45 seconds. Please try again.", "GEMINI_TIMEOUT");
        }
        throw new GeminiError("Could not reach Gemini API: " + error.message, "GEMINI_NETWORK");
    } finally {
        clearTimeout(timeout);
    }
}

async function generateText({ apiKey, model, systemInstruction, messages }) {
    const contents = messages.map(message => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }]
    }));

    return callGemini(apiKey, model, contents, systemInstruction);
}

async function generateVision({ apiKey, model, systemInstruction, prompt, imageBase64, mimeType }) {
    const contents = [{
        role: "user",
        parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: imageBase64 } }
        ]
    }];

    return callGemini(apiKey, model, contents, systemInstruction);
}

module.exports = { generateText, generateVision, GeminiError, DEFAULT_MODEL };
