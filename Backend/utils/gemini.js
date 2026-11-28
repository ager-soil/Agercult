const DEFAULT_MODEL = "gemini-3.5-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

class GeminiError extends Error {\n    constructor(message, code = "GEMINI_ERROR") {\n        super(message);\n        this.name = "GeminiError";\n        this.code = code;\n    }\n}\n\nconst GEMINI_TIMEOUT_MS = 45000;

async function callGemini(apiKey, model, contents, systemInstruction) {

    const url = `${API_BASE}/${model || DEFAULT_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
        contents,
        ...(systemInstruction
            ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
            : {})
    };

    let response;

    try {
        response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
    } catch (networkErr) {
        throw new GeminiError("Could not reach Gemini API: " + networkErr.message);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = data?.error?.message || `Gemini API error (${response.status})`;
        throw new GeminiError(message);
    }

    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";

    if (!text) {
        throw new GeminiError("Gemini returned an empty response");
    }

    return text;
}

async function generateText({ apiKey, model, systemInstruction, messages }) {

    const contents = messages.map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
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
