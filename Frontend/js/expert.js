const expChatWindow = document.getElementById("expChatWindow");
const expInput = document.getElementById("expInput");
const expSendBtn = document.getElementById("expSendBtn");

function appendChatBubble(role, text) {

    const bubble = document.createElement("div");
    bubble.className = `exp-bubble ${role === "user" ? "exp-user" : "exp-bot"}`;
    bubble.textContent = text;

    expChatWindow.appendChild(bubble);
    expChatWindow.scrollTop = expChatWindow.scrollHeight;

    return bubble;
}

async function loadExpertHistory() {

    if (!expChatWindow) return;

    try {

        const { ok, data } = await apiJson("/api/expert/history");

        if (!ok || !data.messages.length) return;

        expChatWindow.innerHTML = "";
        data.messages.forEach(m => appendChatBubble(m.role, m.content));

    } catch (err) {
        console.error(err);
    }
}

async function sendExpertMessage() {

    const message = expInput.value.trim();
    if (!message) return;

    appendChatBubble("user", message);
    expInput.value = "";
    expSendBtn.disabled = true;

    const thinkingBubble = appendChatBubble("assistant", "AgerBot Expert is typing...");

    try {

        const { ok, data } = await apiJson("/api/expert/chat", {
            method: "POST",
            body: JSON.stringify({ message })
        });

        if (!ok) {
            if (data.code === "NO_GEMINI_KEY") {
                thinkingBubble.innerHTML = `⚠️ Add your Gemini API key in <a href="#" id="expInlineSettingsLink">Settings</a> first.`;
                document.getElementById("expGeminiWarning").style.display = "block";
            } else {
                thinkingBubble.textContent = data.message || "Something went wrong.";
            }
            return;
        }

        thinkingBubble.textContent = data.reply;

    } catch (err) {
        console.error(err);
        thinkingBubble.textContent = "Something went wrong.";
    } finally {
        expSendBtn.disabled = false;
    }
}

const speechButton = document.getElementById("speechButton");
const expertMessage = document.getElementById("expInput");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  speechButton.disabled = true;
  speechButton.title = "Speech recognition is not supported in this browser";
} else {

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    speechButton.textContent = "⏹️";
    speechButton.title = "Stop speaking";
    speechButton.classList.add("listening");
  };

  recognition.onresult = (event) => {

    let transcript = "";

    for (
      let i = event.resultIndex;
      i < event.results.length;
      i++
    ) {
      transcript += event.results[i][0].transcript;
    }

    expertMessage.value = transcript;
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
  };

  recognition.onend = function () {

    console.log("Speech recognition session ended");

    // If the user has NOT pressed stop,
    // automatically start a new recognition session.
    if (isListening) {

        setTimeout(() => {

            try {
                recognition.start();

                console.log(
                    "Agerbot AI Expert: microphone restarted"
                );

            } catch (error) {

                console.log(
                    "Could not restart speech recognition:",
                    error
                );
            }

        }, 300);

    } else {

        speechButton.textContent = "🎙️";
        speechButton.title = "Speak";
        speechButton.classList.remove("listening");
    }
};

  speechButton.addEventListener("click", () => {

    if (speechButton.classList.contains("listening")) {
      recognition.stop();
    } else {
      recognition.start();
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

document.addEventListener("DOMContentLoaded", loadExpertHistory);