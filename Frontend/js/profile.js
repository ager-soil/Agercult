function renderProfile(user) {

    document.getElementById("profileName").textContent = user.name || "User";
    document.getElementById("profileRole").textContent = user.role || "Farmer";
    document.getElementById("profileEmail").textContent = user.email || "";
    document.getElementById("profileAccountType").textContent = `${(user.role || "Farmer")} Account`;

    loadProfileDetails();
}

async function loadProfileDetails() {

    try {

        const { ok, data } = await apiJson("/api/settings/profile");

        if (!ok || !data.profile) return;

        const p = data.profile;

        document.getElementById("profileLocation").textContent = p.location || "Not added";
        document.getElementById("profileFarmSize").textContent = p.farm_size || "Not added";
        document.getElementById("profileMainCrop").textContent = p.main_crop || "Not added";
        document.getElementById("profileSoilType").textContent = p.soil_type || "Not added";
        document.getElementById("profileIrrigation").textContent = p.irrigation || "Not added";
        document.getElementById("profileExperience").textContent = p.experience || "Not added";
        document.getElementById("profilePhone").textContent = p.phone || "Not added";
        document.getElementById("profileAccountType").textContent = `${(p.role || "Farmer")} Account`;

        if (p.created_at) {
            const date = new Date(p.created_at);
            document.getElementById("profileMemberSince").textContent =
                date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        }

    } catch (err) {
        console.error(err);
    }
}
