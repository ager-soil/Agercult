const API_URL = "http://localhost:5000";

/* =========================
   REGISTER
========================= */

const registerForm =
    document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async (e) => {

            e.preventDefault();

            const name =
                document.getElementById(
                    "registerName"
                ).value;

            const email =
                document.getElementById(
                    "registerEmail"
                ).value;

            const password =
                document.getElementById(
                    "registerPassword"
                ).value;

            const role =
                document.getElementById(
                    "registerRole"
                ).value;

            try {

                const response =
                    await fetch(
                        `${API_URL}/register`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type":
                                    "application/json"
                            },
                            body: JSON.stringify({
                                name,
                                email,
                                password,
                                role
                            })
                        }
                    );

                const data =
                    await response.json();

                alert(
                    data.message ||
                    "Registration successful!"
                );

                registerForm.reset();

            } catch (error) {

                console.error(error);

                alert(
                    "Registration failed."
                );

            }

        }
    );

}

/* =========================
   LOGIN
========================= */

const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async (e) => {

            e.preventDefault();

            const email =
                document.getElementById(
                    "loginEmail"
                ).value;

            const password =
                document.getElementById(
                    "loginPassword"
                ).value;

            try {

                const response =
                    await fetch(
                        `http://localhost:3000/login`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type":
                                    "application/json"
                            },
                            body: JSON.stringify({
                                email,
                                password
                            })
                        }
                    );

                const data =
                    await response.json();

                if (!response.ok) {

                    alert(
                        data.message ||
                        "Invalid email or password"
                    );

                    return;

                }

                localStorage.setItem(
                    "token",
                    data.token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );

                showDashboard(
                    data.user
                );

            } catch (error) {

                console.error(error);

                alert(
                    "Login failed."
                );

            }

        }
    );

}

/* =========================
   SHOW DASHBOARD
========================= */

function showDashboard(user) {

    document.querySelector(
        ".hero"
    ).style.display = "none";

    document.getElementById(
        "authSection"
    ).style.display = "none";

    document.getElementById(
        "dashboard"
    ).style.display = "block";

    document.getElementById(
        "profileName"
    ).textContent =
        user.name || "User";

    document.getElementById(
        "profileRole"
    ).textContent =
        user.role || "Farmer";

    document.getElementById(
        "profileEmail"
    ).textContent =
        user.email || "";

}

/* =========================
   LOGOUT
========================= */

document.addEventListener(
    "click",
    (e) => {

        if (
            e.target.id ===
            "logoutBtn"
        ) {

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );

            location.reload();

        }

    }
);

/* =========================
   AUTO LOGIN
========================= */

window.addEventListener(
    "load",
    () => {

        const token =
            localStorage.getItem(
                "token"
            );

        const user =
            localStorage.getItem(
                "user"
            );

        if (
            token &&
            user
        ) {

            showDashboard(
                JSON.parse(user)
            );

        }

    }
);

/* =========================
   NAVBAR PAGE SWITCHING
========================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const navButtons =
            document.querySelectorAll(
                ".nav-btn"
            );

        const pages =
            document.querySelectorAll(
                ".page-section"
            );

        navButtons.forEach(
            (button) => {

                button.addEventListener(
                    "click",
                    () => {

                        pages.forEach(
                            (page) => {

                                page.style.display =
                                    "none";

                            }
                        );

                        navButtons.forEach(
                            (btn) => {

                                btn.classList.remove(
                                    "active"
                                );

                            }
                        );

                        const pageId =
                            button.dataset.page;

                        document.getElementById(
                            pageId
                        ).style.display =
                            "block";

                        button.classList.add(
                            "active"
                        );

                    }
                );

            }
        );

    }
);

/* =========================
   SETTINGS BUTTON
========================= */

document.addEventListener(
    "click",
    (e) => {

        if (
            e.target.id ===
            "settingsBtn"
        ) {

            document
                .querySelectorAll(
                    ".page-section"
                )
                .forEach(page => {

                    page.style.display =
                        "none";

                });

            document
                .querySelectorAll(
                    ".nav-btn"
                )
                .forEach(btn => {

                    btn.classList.remove(
                        "active"
                    );

                });

            document.getElementById(
                "settingsPage"
            ).style.display =
                "block";

            const user =
                JSON.parse(
                    localStorage.getItem(
                        "user"
                    )
                );

            document.getElementById(
                "settingsName"
            ).value =
                user.name || "";

            document.getElementById(
                "settingsEmail"
            ).value =
                user.email || "";

        }

    }
);

const saveBtn =
    document.getElementById(
        "saveSettingsBtn"
    );

if (saveBtn) {

    saveBtn.addEventListener(
        "click",
        () => {

            const user =
                JSON.parse(
                    localStorage.getItem(
                        "user"
                    )
                );

            user.name =
                document.getElementById(
                    "settingsName"
                ).value;

            user.email =
                document.getElementById(
                    "settingsEmail"
                ).value;

            localStorage.setItem(
                "user",
                JSON.stringify(user)
            );

            showDashboard(user);

            alert(
                "Settings updated!"
            );

        }
    );

}

/* =========================
   CROP PLAYBOOK
========================= */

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

const cropSelect =
    document.getElementById("cropSelect");

const cropInfo =
    document.getElementById("cropInfo");

if (cropSelect) {

    cropSelect.addEventListener("change", () => {

        const selectedCrop =
            cropSelect.value;

        if (!selectedCrop) {
            cropInfo.innerHTML =
                "Please select a crop to view guidance.";
            return;
        }

        const crop =
            cropData[selectedCrop];

        cropInfo.innerHTML = `
            <h3>${crop.name} Guidance</h3>

            <p><strong>Soil:</strong> ${crop.soil}</p>

            <p><strong>Climate:</strong> ${crop.climate}</p>

            <p><strong>Nutrition:</strong> ${crop.nutrition}</p>

            <p><strong>Management:</strong> ${crop.management}</p>
        `;

    });

}