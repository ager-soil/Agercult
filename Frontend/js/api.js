const API_URL = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
    ? "http://localhost:3000"
    : window.location.origin;

function authHeaders() {
    const token = localStorage.getItem("token");
    return token ? { "Authorization": `Bearer ${token}` } : {};
}

async function apiFetch(path, options = {}) {

    const hadToken = !!localStorage.getItem("token");
    const headers = { ...(options.headers || {}), ...authHeaders() };

    const response = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (response.status === 401 && hadToken) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        location.reload();
        throw new Error("Session expired");
    }

    return response;
}

async function apiJson(path, options = {}) {

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    const response = await apiFetch(path, { ...options, headers });
    const data = await response.json().catch(() => ({}));

    return { ok: response.ok, status: response.status, data };
}
