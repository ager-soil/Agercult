const abFileInput = document.getElementById("abFileInput");
const abDropzone = document.getElementById("abDropzone");
const abPreviewWrap = document.getElementById("abPreviewWrap");
const abAnalyzeBtn = document.getElementById("abAnalyzeBtn");
const abCropSelect = document.getElementById("abCropSelect");
const abResultCard = document.getElementById("abResultCard");
const abHistoryList = document.getElementById("abHistoryList");

let abSelectedFile = null;

if (abDropzone) {

    abDropzone.addEventListener("click", () => abFileInput.click());

    abFileInput.addEventListener("change", () => {

        const file = abFileInput.files[0];
        if (!file) return;

        abSelectedFile = file;
        abAnalyzeBtn.disabled = false;

        const reader = new FileReader();
        reader.onload = () => {
            abPreviewWrap.innerHTML = `<img src="${reader.result}" alt="Selected crop photo">`;
        };
        reader.readAsDataURL(file);
    });
}

const SEVERITY_LABELS = {
    none: "✅ Healthy",
    low: "🟡 Low Severity",
    medium: "🟠 Medium Severity",
    high: "🔴 High Severity"
};

function renderDiagnosisCard(diagnosis, thumbnail) {

    const listItems = (arr) => (arr && arr.length)
        ? `<ul>${arr.map(item => `<li>${item}</li>`).join("")}</ul>`
        : "<p class='ab-empty'>None noted.</p>";

    abResultCard.style.display = "block";
    abResultCard.innerHTML = `
        <div class="ab-result-header">
            ${thumbnail ? `<img src="${thumbnail}" alt="Scanned photo">` : ""}
            <div>
                <h3>${diagnosis.diagnosis}</h3>
                <span class="ab-severity">${SEVERITY_LABELS[diagnosis.severity] || diagnosis.severity}</span>
                <span class="ab-confidence">Confidence: ${diagnosis.confidence}%</span>
            </div>
        </div>

        <h4>Symptoms</h4>
        ${listItems(diagnosis.symptoms)}

        <h4>Organic Treatment</h4>
        ${listItems(diagnosis.organicTreatment)}

        <h4>Chemical Treatment</h4>
        ${listItems(diagnosis.chemicalTreatment)}

        <h4>Prevention</h4>
        ${listItems(diagnosis.prevention)}

        ${diagnosis.notes ? `<p class="ab-notes">${diagnosis.notes}</p>` : ""}
    `;
}

if (abAnalyzeBtn) {

    abAnalyzeBtn.addEventListener("click", async () => {

        if (!abSelectedFile) return;

        abAnalyzeBtn.disabled = true;
        abAnalyzeBtn.textContent = "Analyzing...";

        const formData = new FormData();
        formData.append("image", abSelectedFile);
        formData.append("crop", abCropSelect.value);

        try {

            const response = await apiFetch("/api/agerbot/scan", {
                method: "POST",
                body: formData
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (data.code === "NO_GEMINI_KEY") {
                    document.getElementById("abGeminiWarning").style.display = "block";
                } else {
                    alert(data.message || "Analysis failed");
                }
                return;
            }

            renderDiagnosisCard(data.scan.diagnosis, data.scan.thumbnail);
            loadAgerbotHistory();

        } catch (err) {
            console.error(err);
            alert("Analysis failed");
        } finally {
            abAnalyzeBtn.disabled = false;
            abAnalyzeBtn.textContent = "Analyze Photo";
        }
    });
}

async function loadAgerbotHistory() {

    if (!abHistoryList) return;

    try {

        const { ok, data } = await apiJson("/api/agerbot/history");

        if (!ok) return;

        if (!data.scans.length) {
            abHistoryList.innerHTML = "<p class='ab-empty'>No scans yet.</p>";
            return;
        }

        abHistoryList.innerHTML = data.scans.map(scan => `
            <div class="ab-history-item">
                <img src="${scan.thumbnail}" alt="Scan thumbnail">
                <div>
                    <strong>${scan.diagnosis.diagnosis}</strong>
                    <span>${SEVERITY_LABELS[scan.diagnosis.severity] || scan.diagnosis.severity}</span>
                    <small>${new Date(scan.created_at).toLocaleString()}</small>
                </div>
            </div>
        `).join("");

    } catch (err) {
        console.error(err);
    }
}

document.addEventListener("DOMContentLoaded", loadAgerbotHistory);
