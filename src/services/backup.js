// Full local backup / restore (JSON, photos included as base64).
import { exportDB, importInto } from "dexie-export-import";
import { db } from "../db.js";

export async function exportBackup() {
    const blob = await exportDB(db, {
        prettyJson: false,
        // Never export the Gemini key or caches.
        filter: (table, value) => !(table === "settings" && value?.key === "gemini") && !["weatherCache"].includes(table)
    });
    const stamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `agercult-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export async function importBackup(file) {
    const key = await db.settings.get("gemini");
    await importInto(db, file, { clearTablesBeforeImport: true, acceptVersionDiff: true, acceptNameDiff: false });
    if (key) await db.settings.put(key); // keep this device's own key
}
