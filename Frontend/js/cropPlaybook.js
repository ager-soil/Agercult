const cropData = {
    rice: {
        name: "Rice",
        soil: "Clay or clay-loam soil with good water retention.",
        climate: "Warm and humid climate with plenty of water.",
        nutrition: "Requires nitrogen, phosphorus and potassium. Nitrogen is important during vegetative growth.",
        management: "Maintain proper water level, control weeds early and monitor pests regularly."
    },
    wheat: {
        name: "Wheat",
        soil: "Well-drained loamy soil with good fertility.",
        climate: "Cool climate during growth and dry weather during harvest.",
        nutrition: "Balanced NPK fertilizer is important, especially nitrogen during early growth.",
        management: "Avoid waterlogging, manage weeds and monitor rust diseases."
    },
    tomato: {
        name: "Tomato",
        soil: "Well-drained sandy loam soil rich in organic matter.",
        climate: "Warm climate with moderate temperature.",
        nutrition: "Needs good potassium and calcium support for fruit development.",
        management: "Use staking, avoid overwatering and watch for leaf curl and blight."
    },
    potato: {
        name: "Potato",
        soil: "Loose, well-drained sandy loam soil.",
        climate: "Cool climate is best for tuber formation.",
        nutrition: "Requires potassium-rich nutrition with balanced nitrogen.",
        management: "Earthing up, disease-free seed tubers and proper irrigation are important."
    },
    maize: {
        name: "Maize",
        soil: "Well-drained fertile loam soil.",
        climate: "Warm climate with good sunlight.",
        nutrition: "Requires nitrogen, phosphorus and potassium, especially nitrogen.",
        management: "Proper spacing, weed control and timely irrigation improve yield."
    }
};

const cropSelect = document.getElementById("cropSelect");
const cropInfo = document.getElementById("cropInfo");
const cropAskAi = document.getElementById("cropAskAi");
const cropAskBtn = document.getElementById("cropAskBtn");
const cropAskAnswer = document.getElementById("cropAskAnswer");

if (cropSelect) {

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
                    message: `Regarding my ${crop.name} crop: ${question}`,\n                    language: window.AgerCultI18n?.getLanguage() || "en-IN"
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
