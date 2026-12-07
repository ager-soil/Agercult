const cropData = window.AGERCULT_PLAYBOOK_DATA;


const cropSelect = document.getElementById("cropSelect");
const cropInfo = document.getElementById("cropInfo");
const cropAskAi = document.getElementById("cropAskAi");
const cropAskBtn = document.getElementById("cropAskBtn");
const cropAskAnswer = document.getElementById("cropAskAnswer");

if (cropSelect) {
    const placeholderOption = cropSelect.querySelector('option[value=""]');
    cropSelect.replaceChildren();

    if (placeholderOption) {
        cropSelect.appendChild(placeholderOption);
    } else {
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select Crop";
        cropSelect.appendChild(placeholder);
    }

    // Add every available crop; the native dropdown scrolls when the list exceeds the visible area.
    Object.entries(cropData).forEach(([cropKey, crop]) => {
        const option = document.createElement("option");
        option.value = cropKey;
        option.textContent = crop.name;
        cropSelect.appendChild(option);
    });

    cropSelect.addEventListener("change", () => {

        const selectedCrop = cropSelect.value;

        if (!selectedCrop) {
            cropInfo.innerHTML = "Please select a crop to view guidance.";
            cropAskAi.style.display = "none";
            return;
        }

        const crop = cropData[selectedCrop];

        cropInfo.innerHTML = `
            <h3>${crop.name} Guidance</h3>
            <p><strong>Soil:</strong> ${crop.soil}</p>
            <p><strong>Climate:</strong> ${crop.climate}</p>
            <p><strong>Nutrition:</strong> ${crop.nutrition}</p>
            <p><strong>Management:</strong> ${crop.management}</p>
        `;

        cropAskAi.style.display = "block";
        cropAskAnswer.textContent = "";
    });
}

if (cropAskBtn) {

    cropAskBtn.addEventListener("click", async () => {

        const question = document.getElementById("cropAskInput").value.trim();
        const crop = cropData[cropSelect.value];

        if (!question || !crop) return;

        cropAskBtn.disabled = true;
        cropAskAnswer.textContent = "Thinking...";

        try {

            const { ok, data } = await apiJson("/api/expert/chat", {
                method: "POST",
                body: JSON.stringify({
                    message: `Regarding my ${crop.name} crop: ${question}`,
                    language: window.AgerCultI18n?.getLanguage() || "en-IN"
                })
            });

            if (!ok) {
                if (data.code === "NO_GEMINI_KEY") {
                    cropAskAnswer.innerHTML = `⚠️ Add your Gemini API key in <a href="#" id="cropAskSettingsLink">Settings</a> first.`;
                } else {
                    cropAskAnswer.textContent = data.message || "Something went wrong.";
                }
                return;
            }

            cropAskAnswer.textContent = data.reply;

        } catch (err) {
            console.error(err);
            cropAskAnswer.textContent = "Something went wrong.";
        } finally {
            cropAskBtn.disabled = false;
        }
    });
}

document.addEventListener("click", (e) => {
    if (e.target.id === "cropAskSettingsLink") {
        e.preventDefault();
        goToPage("settingsPage");
        if (typeof loadSettingsForm === "function") loadSettingsForm();
    }
});
