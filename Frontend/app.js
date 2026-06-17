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