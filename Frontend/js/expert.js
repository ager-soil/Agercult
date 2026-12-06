const expChatWindow = document.getElementById("expChatWindow");
const expInput = document.getElementById("expInput");
const expSendBtn = document.getElementById("expSendBtn");

function scrollExpertChatToLatest() {
    if (!expChatWindow) return;

    // Wait until the browser has laid out newly added or updated bubbles.
    window.requestAnimationFrame(() => {
        expChatWindow.scrollTop = expChatWindow.scrollHeight;
    });
}

function appendChatBubble(role, text) {

    const bubble = document.createElement("div");
    bubble.className = `exp-bubble ${role === "user" ? "exp-user" : "exp-bot"}`;
    bubble.textContent = text;

    expChatWindow.appendChild(bubble);
    scrollExpertChatToLatest();

    return bubble;
}

async function loadExpertHistory() {

    if (!expChatWindow) return;

    try {

        const { ok, data } = await apiJson("/api/expert/history");

        if (!ok || !data.messages.length) return;

        expChatWindow.innerHTML = "";
        data.messages.forEach(m => appendChatBubble(m.role, m.content));
        // Keep the newest saved exchange in view after the complete history renders.
        scrollExpertChatToLatest();

    } catch (err) {
        console.error(err);
    }
}

async function sendExpertMessage() {

    const message = expInput.value.trim();
    if (!message || expSendBtn.disabled) return;

    appendChatBubble("user", message);
    expInput.value = "";
    expSendBtn.disabled = true;

    const thinkingBubble = appendChatBubble("assistant", "AgerBot Expert is thinking…");
    const controller = new AbortController();
    const requestTimeout = window.setTimeout(() => controller.abort(), 55000);

    try {
        const { ok, data } = await apiJson("/api/expert/chat", {
            method: "POST",
            signal: controller.signal,
            body: JSON.stringify({
                message,
                language: window.AgerCultI18n?.getLanguage() || "en-IN"
            })
        });

        if (!ok) {
            if (data.code === "NO_GEMINI_KEY") {
                thinkingBubble.innerHTML = `⚠️ Add your Gemini API key in <a href="#" id="expInlineSettingsLink">Settings</a> first.`;
                const warning = document.getElementById("expGeminiWarning");
                if (warning) warning.style.display = "block";
            } else {
                thinkingBubble.textContent = data.message || "AgerBot could not complete that request.";
                scrollExpertChatToLatest();
            }
            return;
        }

        thinkingBubble.textContent = data.reply || "AgerBot returned an empty reply.";
        scrollExpertChatToLatest();
    } catch (err) {
        console.error("Expert Chat request failed:", err);
        thinkingBubble.textContent = err.name === "AbortError"
            ? "This request took too long. Please try again. If it keeps happening, check the server log and Gemini API status."
            : "Could not reach the AgerCult server. Check your connection and try again.";
        scrollExpertChatToLatest();
    } finally {
        window.clearTimeout(requestTimeout);
        expSendBtn.disabled = false;
    }
}

const speechButton = document.getElementById("speechButton");
const expertMessage = document.getElementById("expInput");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function setMicrophoneState(listening) {
    if (!speechButton) return;
    speechButton.classList.toggle("listening", listening);
    speechButton.setAttribute("aria-pressed", String(listening));
    speechButton.setAttribute("aria-label", listening ? "Stop voice input" : "Start voice input");
    speechButton.title = listening ? "Stop voice input" : "Start voice input";
}

if (speechButton && !SpeechRecognition) {
    speechButton.disabled = true;
    speechButton.title = "Speech recognition is not supported in this browser";
    speechButton.setAttribute("aria-label", "Speech recognition is not supported in this browser");
} else if (speechButton && SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    let isListening = false;

    recognition.onstart = () => {
        setMicrophoneState(true);
    };

    recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        expertMessage.value = transcript;
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== "no-speech" && event.error !== "aborted") {
            isListening = false;
            setMicrophoneState(false);
            speechButton.title = `Voice input error: ${event.error}`;
        }
    };

    recognition.onend = () => {
        if (!isListening) {
            setMicrophoneState(false);
            return;
        }

        // Some browsers end a recognition session after a pause even in
        // continuous mode. Keep the session active until the user presses Stop.
        window.setTimeout(() => {
            if (!isListening) return;
            try {
                recognition.start();
            } catch (error) {
                console.error("Could not resume speech recognition:", error);
                isListening = false;
                setMicrophoneState(false);
            }
        }, 150);
    };

    speechButton.addEventListener("click", () => {
        if (isListening) {
            isListening = false;
            recognition.stop();
            setMicrophoneState(false);
            return;
        }

        try {
            recognition.lang = window.AgerCultI18n?.recognitionLanguage() || "en-IN";
            isListening = true;
            recognition.start();
            speechButton.title = "Listening… Click to stop";
        } catch (error) {
            console.error("Could not start speech recognition:", error);
            isListening = false;
            setMicrophoneState(false);
        }
    });
}

if (expSendBtn) {

    expSendBtn.addEventListener("click", sendExpertMessage);

    expInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") sendExpertMessage();
    });
}

document.addEventListener("click", (e) => {
    if (e.target.id === "expInlineSettingsLink") {
        e.preventDefault();
        goToPage("settingsPage");
        if (typeof loadSettingsForm === "function") loadSettingsForm();
    }
});

document.addEventListener("agercult:pagechange", (event) => {
    if (event.detail?.pageId === "expertsPage") {
        scrollExpertChatToLatest();
    }
});

document.addEventListener("DOMContentLoaded", loadExpertHistory);