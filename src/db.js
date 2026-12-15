// Local-first data store (IndexedDB via Dexie). Replaces the old SQLite backend.
import Dexie from "dexie";

export const db = new Dexie("agercult");

db.version(1).stores({
    profile: "id",
    settings: "key",
    farms: "++id, name, createdAt",
    fields: "++id, farmId",
    cycles: "++id, farmId, fieldId, crop, status, sowingDate",
    activities: "++id, farmId, cycleId, dueDate, status, type",
    logs: "++id, farmId, fieldId, cycleId, date, type",
    harvests: "++id, farmId, cycleId, date",
    alerts: "id, farmId, severity, date, read",
    scans: "++id, createdAt",
    chat: "++id, createdAt",
    weatherCache: "key, fetchedAt",
    aiCache: "key"
});

export const now = () => new Date().toISOString();

// ---------- settings ----------
export async function getSetting(key, fallback = null) {
    const row = await db.settings.get(key);
    return row ? row.value : fallback;
}
export function setSetting(key, value) {
    return db.settings.put({ key, value });
}

// ---------- profile ----------
export const getProfile = () => db.profile.get("me");
export function saveProfile(profile) {
    return db.profile.put({ ...profile, id: "me", updatedAt: now() });
}

// ---------- farms ----------
export async function createFarm(farm) {
    return db.transaction("rw", db.farms, db.fields, async () => {
        const id = await db.farms.add({ ...farm, createdAt: now(), updatedAt: now() });
        // Every farm starts with one plot covering the whole farm; users can draw more.
        await db.fields.add({ farmId: id, name: farm.defaultPlotName || "Plot 1", areaSqm: farm.areaSqm || 0, geometry: null, createdAt: now() });
        return id;
    });
}

export async function deleteFarm(id) {
    return db.transaction("rw", [db.farms, db.fields, db.cycles, db.activities, db.logs, db.harvests, db.alerts], async () => {
        await Promise.all([
            db.fields.where("farmId").equals(id).delete(),
            db.cycles.where("farmId").equals(id).delete(),
            db.activities.where("farmId").equals(id).delete(),
            db.logs.where("farmId").equals(id).delete(),
            db.harvests.where("farmId").equals(id).delete(),
            db.alerts.where("farmId").equals(id).delete()
        ]);
        await db.farms.delete(id);
    });
}

export async function deleteField(id) {
    const cycles = await db.cycles.where("fieldId").equals(id).primaryKeys();
    return db.transaction("rw", [db.fields, db.cycles, db.activities, db.logs, db.harvests], async () => {
        for (const c of cycles) await deleteCycleTx(c);
        await db.logs.where("fieldId").equals(id).delete();
        await db.fields.delete(id);
    });
}

async function deleteCycleTx(id) {
    await db.activities.where("cycleId").equals(id).delete();
    await db.logs.where("cycleId").equals(id).delete();
    await db.harvests.where("cycleId").equals(id).delete();
    await db.cycles.delete(id);
}

export function deleteCycle(id) {
    return db.transaction("rw", [db.cycles, db.activities, db.logs, db.harvests], () => deleteCycleTx(id));
}

export async function wipeAll() {
    await db.delete();
    await db.open();
}
