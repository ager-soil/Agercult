const vfStartSection = document.getElementById("virtufarmStart");
const vfDashboard = document.getElementById("virtufarmDashboard");
const vfCropSelect = document.getElementById("vfCropSelect");
const vfStartBtn = document.getElementById("vfStartBtn");
const vfRestartBtn = document.getElementById("vfRestartBtn");
const vfResult = document.getElementById("vfResult");
const vfHarvestBtn = document.getElementById("vfHarvestBtn");

const WEATHER_EMOJI = {
    sunny: "☀️ sunny",
    cloudy: "☁️ cloudy",
    rainy: "🌧️ rainy",
    drought: "🌵 drought",
    storm: "⛈️ storm",
    pest_outbreak: "🐛 pest outbreak"
};

const CROP_NAMES = {
    rice: "Rice", wheat: "Wheat", tomato: "Tomato", potato: "Potato", maize: "Maize"
};

function renderVirtuFarm(sim, logs) {

    if (!sim || sim.status === "harvested" || sim.status === "failed") {

        vfStartSection.style.display = "block";
        vfDashboard.style.display = "none";

        if (sim && sim.status === "harvested") {
            vfResult.style.display = "block";
            vfResult.innerHTML = `<strong>🌾 Last harvest yield score: ${sim.yield_score}/100</strong>`;
            vfStartSection.prepend(vfResult);
        } else if (sim && sim.status === "failed") {
            vfResult.style.display = "block";
            vfResult.innerHTML = `<strong>💀 Your last crop failed. Try managing water/pests more closely.</strong>`;
            vfStartSection.prepend(vfResult);
        }

        return;
    }

    vfStartSection.style.display = "none";
    vfDashboard.style.display = "block";
    vfResult.style.display = "none";

    document.getElementById("vfCropName").textContent = CROP_NAMES[sim.crop] || sim.crop;
    document.getElementById("vfDay").textContent = sim.day;
    document.getElementById("vfWeatherBadge").textContent = WEATHER_EMOJI[sim.weather] || sim.weather;
    document.getElementById("vfGrowthStage").textContent = sim.growth_stage;

    document.getElementById("vfWaterBar").style.width = `${sim.water_level}%`;
    document.getElementById("vfFertilizerBar").style.width = `${sim.fertilizer_level}%`;
    document.getElementById("vfHealthBar").style.width = `${sim.health}%`;
    document.getElementById("vfPestBar").style.width = `${sim.pest_level}%`;

    vfHarvestBtn.disabled = sim.status !== "ready";
    vfHarvestBtn.textContent = sim.status === "ready" ? "🌾 Harvest (Ready!)" : "🌾 Harvest";

    const logList = document.getElementById("vfLogList");
    logList.innerHTML = (logs || []).map(log =>
        `<li><strong>Day ${log.day}:</strong> ${log.message}</li>`
    ).join("");
}

async function loadVirtuFarmState() {

    try {

        const { ok, data } = await apiJson("/api/virtufarm/state");
        if (!ok) return;

        renderVirtuFarm(data.simulation, data.logs);

    } catch (err) {
        console.error(err);
    }
}

if (vfStartBtn) {

    vfStartBtn.addEventListener("click", async () => {

        const crop = vfCropSelect.value;
        if (!crop) {
            alert("Please select a crop first");
            return;
        }

        vfStartBtn.disabled = true;

        try {

            const { ok, data } = await apiJson("/api/virtufarm/start", {
                method: "POST",
                body: JSON.stringify({ crop })
            });

            if (!ok) {
                alert(data.message || "Failed to start simulation");
                return;
            }

            renderVirtuFarm(data.simulation, []);

        } catch (err) {
            console.error(err);
            alert("Failed to start simulation");
        } finally {
            vfStartBtn.disabled = false;
        }
    });
}

if (vfRestartBtn) {
    vfRestartBtn.addEventListener("click", () => {
        vfStartSection.style.display = "block";
        vfDashboard.style.display = "none";
    });
}

document.querySelectorAll(".vf-actions button[data-action]").forEach(button => {

    button.addEventListener("click", async () => {

        const action = button.dataset.action;

        document.querySelectorAll(".vf-actions button").forEach(b => b.disabled = true);

        try {

            const { ok, data } = await apiJson("/api/virtufarm/action", {
                method: "POST",
                body: JSON.stringify({ action })
            });

            if (!ok) {
                alert(data.message || "Action failed");
                return;
            }

            renderVirtuFarm(data.simulation, data.logs);

            if (action === "harvest") {
                vfResult.style.display = "block";
                vfResult.innerHTML = `<strong>🌾 Harvest complete! Yield score: ${data.simulation.yield_score}/100</strong>`;
                vfDashboard.appendChild(vfResult);
            }

        } catch (err) {
            console.error(err);
            alert("Action failed");
        } finally {
            document.querySelectorAll(".vf-actions button").forEach(b => b.disabled = false);
            if (vfHarvestBtn) vfHarvestBtn.disabled = vfHarvestBtn.textContent.indexOf("Ready") === -1;
        }
    });
});

document.addEventListener("DOMContentLoaded", loadVirtuFarmState);
