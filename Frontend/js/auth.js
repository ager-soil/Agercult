/* =========================
   UNIFIED AUTHENTICATION CARD
========================= */

const authSection = document.getElementById("authSection");
const authCards = authSection ? authSection.querySelectorAll(".auth-card") : [];

if (authCards.length >= 2) {
    const registerCard = authCards[0];
    const loginCard = authCards[1];
    const registerHeading = registerCard.querySelector("h2");
    const loginHeading = loginCard.querySelector("h2");
    const registerFormElement = registerCard.querySelector("#registerForm");
    const loginFormElement = loginCard.querySelector("#loginForm");

    // Keep both existing forms and their IDs, but place them inside one card.
    registerCard.classList.add("unified-auth-card");
    registerCard.append(loginHeading, loginFormElement);
    loginCard.remove();

    const registerSwitch = document.createElement("p");
    registerSwitch.className = "auth-switch";
    registerSwitch.innerHTML = 'Already have an account? <button type="button" id="showLoginBtn">Login</button>';

    const loginSwitch = document.createElement("p");
    loginSwitch.className = "auth-switch";
    loginSwitch.innerHTML = 'Don\'t have an account? <button type="button" id="showRegisterBtn">Create account</button>';

    registerCard.append(registerSwitch, loginSwitch);

    const authFrame = document.querySelector(".auth-frame");

    function setAuthMode(mode) {
        const isLogin = mode === "login";
        authFrame?.classList.toggle("register-mode", !isLogin);
        registerHeading.hidden = isLogin;
        registerFormElement.hidden = isLogin;
        registerSwitch.hidden = isLogin;
        loginHeading.hidden = !isLogin;
        loginFormElement.hidden = !isLogin;
        loginSwitch.hidden = !isLogin;
    }

    document.getElementById("showLoginBtn").addEventListener("click", () => setAuthMode("login"));
    document.getElementById("showRegisterBtn").addEventListener("click", () => setAuthMode("register"));

    // Start with Login; users can switch to account creation from the same card.
    setAuthMode("login");
}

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
    document.querySelector(".auth-shell").style.display = "none";
    document.querySelector(".hero").style.display = "none";
    document.getElementById("authSection").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    if (typeof renderProfile === "function") renderProfile(user);
    if (typeof refreshGeminiStatus === "function") refreshGeminiStatus();
    if (typeof loadVirtuFarmState === "function") loadVirtuFarmState();
    if (typeof loadAgerbotHistory === "function") loadAgerbotHistory();
    if (typeof loadExpertHistory === "function") loadExpertHistory();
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

    if (token && user) showDashboard(JSON.parse(user));
});
