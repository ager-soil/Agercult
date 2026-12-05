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
    },
    chickpea: {
        name: "Chickpea (Gram)",
        soil: "Well-drained loam to clay-loam soil; avoid waterlogged fields.",
        climate: "Cool, relatively dry growing conditions are generally suitable.",
        nutrition: "Use balanced nutrition; avoid excessive nitrogen and consider phosphorus based on soil testing.",
        management: "Use healthy seed, manage weeds early and monitor pod borer and wilt."
    },
    pigeonpea: {
        name: "Pigeon Pea (Tur)",
        soil: "Well-drained loam or sandy-loam soil; tolerates a range of soil types.",
        climate: "Warm conditions and a moderate growing-season water supply.",
        nutrition: "Support with phosphorus and other nutrients according to soil testing; avoid excess nitrogen.",
        management: "Provide suitable spacing, control weeds during early growth and monitor pod borer and wilt."
    },
    greenGram: {
        name: "Green Gram (Moong)",
        soil: "Well-drained sandy-loam to loam soil.",
        climate: "Warm conditions; prolonged waterlogging and heavy rain can damage the crop.",
        nutrition: "Use healthy inoculated seed where recommended and apply nutrients based on soil testing.",
        management: "Ensure good drainage, control weeds early and monitor yellow mosaic disease and whiteflies."
    },
    lentil: {
        name: "Lentil (Masoor)",
        soil: "Well-drained loam to clay-loam soil.",
        climate: "Cool, dry conditions during crop development and maturity.",
        nutrition: "Use balanced nutrition with phosphorus and other nutrients guided by soil testing.",
        management: "Avoid waterlogging, use clean seed and monitor rust, wilt and pod borer."
    },
    soybean: {
        name: "Soybean",
        soil: "Well-drained fertile loam soil with good organic matter.",
        climate: "Warm growing conditions with adequate moisture and no prolonged waterlogging.",
        nutrition: "Use appropriate seed inoculation where recommended and base fertiliser on soil testing.",
        management: "Sow at the recommended time, maintain plant population and monitor rust, girdle beetle and defoliators."
    },
    groundnut: {
        name: "Groundnut",
        soil: "Loose, well-drained sandy-loam soil that allows good peg penetration.",
        climate: "Warm conditions with adequate moisture, especially during flowering and pod formation.",
        nutrition: "Calcium is important for pod development; apply gypsum and other nutrients according to local recommendations.",
        management: "Maintain a friable soil surface, avoid waterlogging and monitor leaf spots and soil pests."
    },
    mustard: {
        name: "Mustard",
        soil: "Well-drained loam to sandy-loam soil.",
        climate: "Cool, dry weather is generally suitable for flowering and seed development.",
        nutrition: "Requires balanced NPK and sulphur; use soil-test-based fertiliser recommendations.",
        management: "Maintain timely sowing, control weeds early and monitor aphids and Alternaria blight."
    },
    cotton: {
        name: "Cotton",
        soil: "Deep, well-drained black or other suitable loamy soils.",
        climate: "Warm, frost-free growing season with adequate sunlight.",
        nutrition: "Needs balanced nitrogen, phosphorus and potassium; avoid excessive nitrogen and follow soil testing.",
        management: "Use locally recommended varieties, monitor sucking pests and bollworms, and follow integrated pest management."
    },
    sugarcane: {
        name: "Sugarcane",
        soil: "Deep, fertile, well-drained loam to clay-loam soil.",
        climate: "Warm, sunny conditions with a long growing season and adequate water.",
        nutrition: "Requires substantial nutrients, particularly nitrogen and potassium, applied in locally recommended splits.",
        management: "Use healthy setts, earth up as recommended, manage weeds and monitor borers and red rot."
    },
    jute: {
        name: "Jute",
        soil: "Fertile alluvial loam or clay-loam soil with good drainage.",
        climate: "Warm, humid conditions with well-distributed rainfall.",
        nutrition: "Apply balanced nutrients based on soil testing and local recommendations.",
        management: "Maintain suitable plant spacing, thin crowded seedlings, control weeds and harvest at the recommended stage for fibre quality."
    },
    onion: {
        name: "Onion",
        soil: "Loose, fertile, well-drained sandy-loam soil.",
        climate: "Mild conditions during vegetative growth and relatively dry weather during bulb maturity.",
        nutrition: "Requires balanced nutrition; avoid excessive late nitrogen and follow soil-test-based sulphur recommendations.",
        management: "Maintain even moisture, avoid waterlogging and monitor thrips, purple blotch and basal rot."
    },
    chilli: {
        name: "Chilli",
        soil: "Well-drained fertile loam or sandy-loam soil rich in organic matter.",
        climate: "Warm conditions with moderate moisture and good sunlight.",
        nutrition: "Use balanced NPK and organic matter; adjust fertiliser to soil tests and crop stage.",
        management: "Avoid waterlogging, use healthy seedlings and monitor thrips, mites, fruit borers and leaf curl."
    },
    brinjal: {
        name: "Brinjal (Eggplant)",
        soil: "Well-drained fertile loam soil rich in organic matter.",
        climate: "Warm conditions with a relatively long frost-free growing period.",
        nutrition: "Requires balanced nutrition with adequate potassium during fruiting.",
        management: "Stake plants if needed, remove infested shoots and fruits, and monitor shoot and fruit borer."
    },
    okra: {
        name: "Okra (Lady's Finger)",
        soil: "Well-drained loam or sandy-loam soil.",
        climate: "Warm conditions; the crop is sensitive to frost.",
        nutrition: "Apply balanced nutrients based on soil testing; avoid excessive nitrogen that encourages leafy growth.",
        management: "Maintain spacing, harvest tender pods regularly and monitor yellow vein mosaic disease and fruit borers."
    },
    cauliflower: {
        name: "Cauliflower",
        soil: "Fertile, well-drained loam soil with good moisture-holding capacity.",
        climate: "Cool conditions; choose varieties suited to the local season and temperature.",
        nutrition: "Needs balanced nutrition and adequate boron and molybdenum where soil deficiency is identified.",
        management: "Maintain even moisture, avoid heat stress during curd formation and monitor diamondback moth and black rot."
    },
    cabbage: {
        name: "Cabbage",
        soil: "Fertile, well-drained loam soil rich in organic matter.",
        climate: "Cool, mild conditions are best for head formation.",
        nutrition: "Requires balanced NPK and adequate boron where deficiency occurs.",
        management: "Maintain consistent soil moisture, avoid overcrowding and monitor diamondback moth, aphids and black rot."
    },
    cucumber: {
        name: "Cucumber",
        soil: "Well-drained sandy-loam soil rich in organic matter.",
        climate: "Warm conditions with good sunlight and protection from frost.",
        nutrition: "Use balanced nutrition with adequate potassium during fruit development.",
        management: "Provide support for climbing types, maintain even moisture and monitor downy mildew, powdery mildew and fruit flies."
    },
    banana: {
        name: "Banana",
        soil: "Deep, fertile, well-drained loam soil with good organic matter.",
        climate: "Warm, humid tropical conditions with protection from strong winds.",
        nutrition: "Requires regular, balanced nutrition, especially potassium; base rates on soil and plant condition.",
        management: "Maintain drainage, remove unwanted suckers, support heavy bunches and monitor wilt and leaf diseases."
    },
    mango: {
        name: "Mango",
        soil: "Deep, well-drained loam soil; avoid sites with prolonged waterlogging.",
        climate: "Tropical and subtropical conditions with a relatively dry period that supports flowering.",
        nutrition: "Apply organic matter and balanced fertiliser according to tree age, soil testing and local recommendations.",
        management: "Prune carefully, maintain orchard sanitation and monitor mango hopper, fruit fly and powdery mildew."
    },
    turmeric: {
        name: "Turmeric",
        soil: "Loose, fertile, well-drained loam rich in organic matter.",
        climate: "Warm, humid conditions with adequate rainfall or irrigation.",
        nutrition: "Requires organic matter and balanced nutrients; adjust fertiliser to soil testing and local guidance.",
        management: "Use healthy rhizomes, mulch where suitable, maintain drainage and monitor rhizome rot and leaf spot."
    }
};

const cropSelect = document.getElementById("cropSelect");
const cropInfo = document.getElementById("cropInfo");
const cropAskAi = document.getElementById("cropAskAi");
const cropAskBtn = document.getElementById("cropAskBtn");
const cropAskAnswer = document.getElementById("cropAskAnswer");

if (cropSelect) {
    // Build the Playbook dropdown from cropData so new crops appear automatically.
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
