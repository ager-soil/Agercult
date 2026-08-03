async function loadSettingsForm() {

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    document.getElementById("settingsName").value = user.name || "";
    document.getElementById("settingsEmail").value = user.email || "";

    try {

        const { ok, data } = await apiJson("/api/settings/profile");

        if (ok && data.profile) {
            const p = data.profile;
            document.getElementById("settingsLocation").value = p.location || "";
            document.getElementById("settingsFarmSize").value = p.farm_size || "";
            document.getElementById("settingsMainCrop").value = p.main_crop || "";
            document.getElementById("settingsSoilType").value = p.soil_type || "";
            document.getElementById("settingsIrrigation").value = p.irrigation || "";
            document.getElementById("settingsExperience").value = p.experience || "";
            document.getElementById("settingsPhone").value = p.phone || "";
        }

    } catch (err) {
        console.error(err);
    }

    refreshGeminiStatus();
}

const saveBtn = document.getElementById("saveSettingsBtn");

if (saveBtn) {

    saveBtn.addEventListener("click", async () => {

        const payload = {
            name: document.getElementById("settingsName").value,
            location: document.getElementById("settingsLocation").value,
            farm_size: document.getElementById("settingsFarmSize").value,
            main_crop: document.getElementById("settingsMainCrop").value,
            soil_type: document.getElementById("settingsSoilType").value,
            irrigation: document.getElementById("settingsIrrigation").value,
            experience: document.getElementById("settingsExperience").value,
            phone: document.getElementById("settingsPhone").value
        };

        try {

            const { ok, data } = await apiJson("/api/settings/profile", {
                method: "POST",
                body: JSON.stringify(payload)
            });

            if (!ok) {
                alert(data.message || "Failed to save settings");
                return;
            }

            const user = JSON.parse(localStorage.getItem("user") || "{}");
            user.name = payload.name;
            localStorage.setItem("user", JSON.stringify(user));

            renderProfile(user);
            goToPage("homePage");

            alert("Settings updated!");

        } catch (err) {
            console.error(err);
            alert("Failed to save settings");
        }
    });
}

/* =========================
   GEMINI API KEY CONFIG
========================= */

async function refreshGeminiStatus() {

    const statusEl = document.getElementById("geminiKeyStatus");
    if (!statusEl) return;

    try {

        const { ok, data } = await apiJson("/api/settings/gemini-key");

        if (!ok) return;

        if (data.isSet) {
            statusEl.textContent = `✅ Key configured (••••${data.last4}) — model: ${data.model}`;
            statusEl.className = "gemini-status gemini-status-ok";
        } else {
            statusEl.textContent = "❌ Not configured — AgerBot AI and Expert Chat need a key";
            statusEl.className = "gemini-status gemini-status-missing";
        }

        document.getElementById("settingsGeminiModel").placeholder = `Model (default: ${data.model})`;

        window.__geminiIsSet = data.isSet;
        document.querySelectorAll(".ai-warning").forEach(el => {
            el.style.display = data.isSet ? "none" : "block";
        });

    } catch (err) {
        console.error(err);
    }
}

const saveGeminiBtn = document.getElementById("saveGeminiKeyBtn");

if (saveGeminiBtn) {

    saveGeminiBtn.addEventListener("click", async () => {

        const apiKey = document.getElementById("settingsGeminiKey").value.trim();
        const model = document.getElementById("settingsGeminiModel").value.trim();

        if (!apiKey) {
            alert("Please paste a Gemini API key first");
            return;
        }

        try {

            const { ok, data } = await apiJson("/api/settings/gemini-key", {
                method: "POST",
                body: JSON.stringify({ apiKey, model: model || undefined })
            });

            if (!ok) {
                alert(data.message || "Failed to save Gemini key");
                return;
            }

            document.getElementById("settingsGeminiKey").value = "";
            refreshGeminiStatus();
            alert("Gemini API key saved!");

        } catch (err) {
            console.error(err);
            alert("Failed to save Gemini key");
        }
    });
}

const removeGeminiBtn = document.getElementById("removeGeminiKeyBtn");

if (removeGeminiBtn) {

    removeGeminiBtn.addEventListener("click", async () => {

        if (!confirm("Remove your saved Gemini API key?")) return;

        try {

            const { ok, data } = await apiJson("/api/settings/gemini-key", {
                method: "POST",
                body: JSON.stringify({ apiKey: "" })
            });

            if (!ok) {
                alert(data.message || "Failed to remove Gemini key");
                return;
            }

            refreshGeminiStatus();
            alert("Gemini API key removed");

        } catch (err) {
            console.error(err);
            alert("Failed to remove Gemini key");
        }
    });
}

/* =========================
   DELETE ACCOUNT
========================= */

const deleteAccountBtn =
    document.getElementById("deleteAccountBtn");

if (deleteAccountBtn) {

    deleteAccountBtn.addEventListener("click", async () => {

        const firstConfirmation = confirm(
            "Are you sure you want to permanently delete your account? This action cannot be undone."
        );

        if (!firstConfirmation) {
            return;
        }

        const confirmationText = prompt(
            'Type DELETE to confirm permanent account deletion.'
        );

        if (confirmationText !== "DELETE") {
            alert("Account deletion cancelled.");
            return;
        }

        const originalButtonText =
            deleteAccountBtn.textContent;

        deleteAccountBtn.disabled = true;
        deleteAccountBtn.textContent = "Deleting Account...";

        try {

            const { ok, data } = await apiJson(
                "/api/account",
                {
                    method: "DELETE"
                }
            );

            if (!ok) {
                alert(
                    data.message ||
                    "Failed to delete account"
                );

                deleteAccountBtn.disabled = false;
                deleteAccountBtn.textContent =
                    originalButtonText;

                return;
            }

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            alert(
                data.message ||
                "Your account has been permanently deleted."
            );

            window.location.href = "index.html";

        } catch (err) {

            console.error(err);

            alert(
                "Failed to delete the account. Please try again."
            );

            deleteAccountBtn.disabled = false;
            deleteAccountBtn.textContent =
                originalButtonText;
        }

    });
}