/* =========================
   REGISTER
========================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = document.getElementById("registerName").value;
        const email = document.getElementById("registerEmail").value;
        const password = document.getElementById("registerPassword").value;
        const role = document.getElementById("registerRole").value;

        try {

            const { ok, data } = await apiJson("/register", {
                method: "POST",
                body: JSON.stringify({ name, email, password, role })
            });

            alert(data.message || (ok ? "Registration successful!" : "Registration failed."));

            if (ok) registerForm.reset();

        } catch (error) {
            console.error(error);
            alert("Registration failed.");
        }
    });
}

/* =========================
   LOGIN
========================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        try {

            const { ok, data } = await apiJson("/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            });

            if (!ok) {
                alert(data.message || "Invalid email or password");
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            showDashboard(data.user);

        } catch (error) {
            console.error(error);
            alert("Login failed.");
        }
    });
}

/* =========================
   SHOW DASHBOARD
========================= */

function showDashboard(user) {

    document.querySelector(".hero").style.display = "none";
    document.getElementById("authSection").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    if (typeof renderProfile === "function") {
        renderProfile(user);
    }

    if (typeof refreshGeminiStatus === "function") {
        refreshGeminiStatus();
    }

    if (typeof loadVirtuFarmState === "function") {
        loadVirtuFarmState();
    }

    if (typeof loadAgerbotHistory === "function") {
        loadAgerbotHistory();
    }

    if (typeof loadExpertHistory === "function") {
        loadExpertHistory();
    }
}

/* =========================
   LOGOUT
========================= */

document.addEventListener("click", (e) => {

    if (e.target.id === "logoutBtn") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        location.reload();
    }
});

/* =========================
   AUTO LOGIN
========================= */

window.addEventListener("load", () => {

    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
        showDashboard(JSON.parse(user));
    }
});
