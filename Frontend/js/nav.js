function goToPage(pageId) {

    document.querySelectorAll(".page-section").forEach(page => {
        page.style.display = "none";
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    const target = document.getElementById(pageId);
    if (target) target.style.display = "block";

    document.dispatchEvent(new CustomEvent("agercult:pagechange", { detail: { pageId } }));

    const navBtn = document.querySelector(`.nav-btn[data-page="${pageId}"]`);
    if (navBtn) navBtn.classList.add("active");
}

document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.addEventListener("click", () => {
            goToPage(button.dataset.page);
        });
    });
});

/* =========================
   SETTINGS BUTTON
========================= */

document.addEventListener("click", (e) => {

    if (e.target.id === "settingsBtn" || e.target.id === "abSettingsLink" || e.target.id === "expSettingsLink") {

        e.preventDefault();
        goToPage("settingsPage");

        if (typeof loadSettingsForm === "function") {
            loadSettingsForm();
        }
    }
});
