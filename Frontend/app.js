const API_URL = "http://localhost:3000";

/* =========================
   REGISTER
========================= */

document
.getElementById("registerForm")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name =
        document.getElementById("registerName").value;

    const email =
        document.getElementById("registerEmail").value;

    const password =
        document.getElementById("registerPassword").value;

    const role =
        document.getElementById("registerRole").value;

    try {

        const response = await fetch(
            `${API_URL}/register`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role
                })
            }
        );

        const data = await response.json();

        alert(data.message);

    } catch (error) {

        console.error(error);

        alert("Registration failed");

    }

});

/* =========================
   LOGIN
========================= */

document
.getElementById("loginForm")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email =
        document.getElementById("loginEmail").value;

    const password =
        document.getElementById("loginPassword").value;

    try {

        const response = await fetch(
            `${API_URL}/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        if (!data.success) {
            alert(data.message);
            return;
        }

        localStorage.setItem(
            "token",
            data.token
        );

        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        showDashboard();

    } catch (error) {

        console.error(error);

        alert("Login failed");

    }

});

/* =========================
   DASHBOARD
========================= */

function showDashboard() {

    const user =
        JSON.parse(
            localStorage.getItem("user")
        );

    document.getElementById(
        "authSection"
    ).style.display = "none";

    document.querySelector(".hero").style.display = "none";

    document.getElementById(
        "dashboard"
    ).style.display = "block";

    document.getElementById(
    "profileName"
).textContent =
    user.name;

document.getElementById(
    "profileRole"
).textContent =
    user.role;

document.getElementById(
    "profileEmail"
).textContent =
    user.email;
}

/* =========================
   AUTO LOGIN
========================= */

window.addEventListener(
    "load",
    () => {

        const token =
            localStorage.getItem("token");

        if (token) {
            showDashboard();
        }

    }
);

/* =========================
   LOGOUT
========================= */

document
.getElementById("logoutBtn")
.addEventListener("click", () => {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    location.reload();

});